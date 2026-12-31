const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
};
globalThis.window = globalThis;
globalThis.location = { search: "", hostname: "localhost", href: "" };
console.warn = () => {};

const root = new URL("..", import.meta.url).pathname;
const { readFileSync } = await import("node:fs");
const { useGame } = await import(`${root}src/composables/useGame.js`);
const { useBot } = await import(`${root}src/composables/useBot.js`);
const { getCard } = await import(`${root}src/gameDecks.js`);

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((item) => item.replace(/^--/, "").split("="))
    .map(([key, ...rest]) => [key, rest.join("=")]),
);
const limit = Number(args.limit || 60);
const weights = {
  trials: Number(args.trials || 60),
  lethalBudget: 1e9,
  ...JSON.parse(args.w || "{}"),
};
const engine = useGame();
const { game } = engine;
const bots = { p1: useBot({ manual: true }), p2: useBot({ manual: true }) };
const other = (seat) => (seat === "p1" ? "p2" : "p1");
const positions = readFileSync(`${root}scripts/data/positions.jsonl`, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const mix = (list, random) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const load = (pos, change = null, seed = 1) => {
  for (const bot of Object.values(bots)) bot.forget();
  engine.importBattle(pos.snapshot);
  engine.restore(pos.snapshot);
  game.botLevel = "normal";
  game.weights = { all: weights };
  game.bot = pos.seat;
  change?.(game.players[pos.seat], game.players[other(pos.seat)]);
  Math.random = seeded(seed);
};
const swapHidden = (seed) => (me, foe) => {
  const size = foe.hand.length;
  const pool = mix([...foe.hand, ...foe.deck], seeded(seed));
  foe.hand = pool.slice(0, size);
  foe.deck = pool.slice(size);
};
const plan = (pos) => {
  const found = bots[pos.seat].propose(pos.seat)?.found;
  if (!found) return null;
  return JSON.stringify([
    found.action,
    [...(found.overrides || [])],
    (found.scores || []).map(([name, value]) => [name, value.toFixed(4)]),
  ]);
};
const runUntil = (seat, stop, steps = 200) => {
  for (let i = 0; i < steps && game.phase === "play"; i++) {
    if (stop()) return true;
    if (game.prompt && !game.prompt.player) {
      engine.answerPrompt();
      continue;
    }
    const now = game.prompt?.player || game.turn;
    game.bot = now;
    bots[now].step();
  }
  return stop();
};

const report = {};
const note = (name, ok, text) => {
  report[name] = report[name] || { ok: 0, bad: 0, list: [] };
  if (ok) report[name].ok += 1;
  else {
    report[name].bad += 1;
    if (report[name].list.length < Number(args.show || 5))
      report[name].list.push(text);
  }
};
const heroesOf = (pos) =>
  `${pos.id} ${pos.players[pos.seat].heroId} vs ${pos.players[other(pos.seat)].heroId}`;
const only = args.only ? args.only.split(",") : null;
const wants = (name) => !only || only.includes(name);

if (wants("peek")) {
  for (const pos of positions.slice(0, limit)) {
    load(pos);
    const first = plan(pos);
    load(pos);
    const again = plan(pos);
    note("repeat", first === again, `${heroesOf(pos)} ${first} / ${again}`);
    let same = true;
    let text = "";
    for (const seed of [11, 12]) {
      load(pos, swapHidden(seed));
      const next = plan(pos);
      if (next !== first) {
        same = false;
        text = `${heroesOf(pos)} ${first} / ${next}`;
      }
    }
    note("peek", same, text);
  }
}

if (wants("facedown")) {
  for (const pos of positions.slice(0, limit * 3)) {
    const seat = other(pos.seat);
    load(pos);
    if (!engine.availableActions(true).attack) continue;
    engine.doAttack();
    const ready = runUntil(
      pos.seat,
      () =>
        game.prompt?.title === "promptDefenseCard" &&
        game.prompt.player === seat,
      20,
    );
    if (!ready || game.combat.revealed[pos.seat]) continue;
    if (game.players[seat].heroId === "spider-man") continue;
    const foe = game.players[pos.seat];
    const real = game.combat.cardIds[pos.seat];
    const others = [...foe.hand, ...foe.deck].filter((id) =>
      ["attack", "versatile"].includes(getCard(id)?.type),
    );
    const ask = () => {
      Math.random = seeded(3);
      return JSON.stringify(bots[seat].preview(seat)?.reply);
    };
    const first = ask();
    let same = true;
    let text = "";
    for (const id of others.slice(0, 6)) {
      const hand = [...foe.hand];
      const deck = [...foe.deck];
      game.combat.cardIds[pos.seat] = id;
      foe.hand = foe.hand.map((item) => (item === id ? real : item));
      foe.deck = foe.deck.map((item) => (item === id ? real : item));
      const next = ask();
      game.combat.cardIds[pos.seat] = real;
      foe.hand = hand;
      foe.deck = deck;
      if (next !== first) {
        same = false;
        text = `${heroesOf(pos)} ${real}:${first} ${id}:${next}`;
      }
    }
    note("facedown", same, text);
  }
}

if (wants("sign")) {
  for (const pos of positions.slice(0, limit * 4)) {
    const seat = pos.seat;
    const foe = other(seat);
    load(pos, (me, them) => {
      me.hp = me.maxHp;
      them.hp = 1;
    });
    const mine = bots[seat].evaluate(seat);
    const theirs = bots[foe].evaluate(foe);
    note("sign", mine > theirs, `${heroesOf(pos)} ${mine} ${theirs}`);
  }
}

if (wants("kill")) {
  let count = 0;
  for (const pos of positions) {
    if (count >= 25) break;
    const seat = pos.seat;
    const foe = other(seat);
    load(pos, (me, them) => {
      them.deck = [...them.deck, ...them.hand];
      them.hand = [];
      them.hp = 1;
    });
    if (!game.players[foe].space || game.players[foe].hidden) continue;
    if (game.players[foe].heroId === "raptors") continue;
    const top = game.players[seat].hand
      .map(getCard)
      .filter(
        (card) =>
          ["attack", "versatile"].includes(card?.type) &&
          card.kind === "any" &&
          card.value >= 2,
      );
    if (!top.length || !engine.availableActions(true).attack) continue;
    const near = engine.attackTargets?.(seat);
    if (near && !near.includes(game.players[foe].space)) continue;
    const sharing = (() => {
      const map = engine.map?.value ?? engine.map;
      const spaces = new Map(
        (map?.spaces || []).map((item) => [item.id, item]),
      );
      const a = spaces.get(game.players[seat].space);
      const b = spaces.get(game.players[foe].space);
      return Boolean(a && b && a.links.includes(b.id));
    })();
    if (!near && !sharing) continue;
    if (args.id && pos.id !== args.id) continue;
    count += 1;
    const turn = game.turnNo;
    runUntil(seat, () => game.turnNo !== turn || game.phase !== "play");
    if (args.id) {
      for (const line of game.log.slice(-12)) {
        console.log(line.key, JSON.stringify(line.params || line));
      }
    }
    note(
      "kill",
      game.phase === "over" && game.winner === seat,
      `${heroesOf(pos)} actions ${pos.actions}`,
    );
  }
}

if (wants("save")) {
  let count = 0;
  for (const pos of positions) {
    if (count >= 25) break;
    const seat = other(pos.seat);
    load(pos);
    if (!engine.availableActions(true).attack) continue;
    engine.doAttack();
    const ready = runUntil(
      pos.seat,
      () =>
        game.prompt?.title === "promptDefenseCard" &&
        game.prompt.player === seat,
      20,
    );
    if (!ready || game.combat.fighters[seat] !== "hero") continue;
    const coming = getCard(game.combat.cardIds[pos.seat]);
    const guards = game.prompt.options.map(getCard);
    if (!guards.length || !((coming?.value ?? 0) >= 3)) continue;
    count += 1;
    game.players[seat].hp = 2;
    const reply = bots[seat].preview(seat)?.reply;
    const best = Math.max(...guards.map((card) => card.value ?? 0));
    const used = reply?.length ? getCard(reply[0]) : null;
    note(
      "save",
      Boolean(used) &&
        ((used.value ?? 0) >= best - 1 || /cancel/i.test(used.text?.en || "")),
      `${heroesOf(pos)} used ${used?.key}(${used?.value}) best ${best}`,
    );
  }
}

for (const [name, row] of Object.entries(report)) {
  console.log(`${name}: ${row.ok} ok, ${row.bad} bad`);
  for (const line of row.list) console.log(`  ${line.slice(0, 420)}`);
}
process.exit(0);
