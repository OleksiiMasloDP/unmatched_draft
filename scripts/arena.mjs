const fixedSeed = process.argv.find((item) => item.startsWith("--fixed="));
if (fixedSeed) {
  let state = Number(fixedSeed.split("=")[1]) >>> 0 || 1;
  Math.random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
};
globalThis.window = globalThis;
globalThis.location = { search: "", hostname: "localhost", href: "" };

const root = new URL("..", import.meta.url).pathname;
const { writeFileSync, appendFileSync } = await import("node:fs");
const { useGame } = await import(`${root}src/composables/useGame.js`);
const { useBot, botDiag, botCoach } = await import(
  `${root}src/composables/useBot.js`
);
const { gameMaps } = await import(`${root}src/gameMaps.js`);
const { botProfiles } = await import(`${root}src/botProfiles.js`);
const { buildAllCards, buildCustomCards, everyHero } = await import(
  `${root}src/packDraftData.js`
);

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((item) => item.replace(/^--/, "").split("="))
    .map(([key, ...rest]) => [key, rest.join("=")]),
);
const games = Number(args.games || 20);
let configA = JSON.parse(args.a || "{}");
let configB = JSON.parse(args.b || "{}");
const shared = JSON.parse(args.shared || '{"budget":250,"lethalBudget":150}');
const maxTurns = Number(args.turns || 60);
const blunderAt = Number(args.blunderAt || 8);
const heroPool = (
  args.heroes ? args.heroes.split(",") : Object.keys(botProfiles)
).filter((id) => everyHero.some((hero) => hero.id === id));
const foePool = args.foes
  ? (args.foes === "all"
      ? Object.keys(botProfiles)
      : args.foes.split(",")
    ).filter((id) => everyHero.some((hero) => hero.id === id))
  : heroPool;
const mapPool = args.maps ? args.maps.split(",") : gameMaps.map((m) => m.id);

const engine = useGame();
const { game } = engine;
const bots = { p1: useBot({ manual: true }), p2: useBot({ manual: true }) };
const cards = [...buildAllCards(), ...buildCustomCards()];
const deckOf = (id, name) => ({
  id: name,
  name,
  heroId: id,
  cardIds: cards.filter((card) => card.heroId === id).map((card) => card.id),
});
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const coached = {};
const quiet = console.log;
console.warn = () => {};

const compact = (seat) => {
  const out = {};
  for (const side of ["p1", "p2"]) {
    const state = game.players[side];
    if (!state) continue;
    out[side] = {
      heroId: state.heroId,
      hp: state.hp,
      maxHp: state.maxHp,
      space: state.space,
      hidden: state.hidden,
      identity: state.identity,
      sidekicks: (state.sidekicks || [])
        .filter((kid) => kid.space && !kid.down)
        .map((kid) => ({
          id: kid.id,
          name: kid.name,
          hp: kid.hp,
          maxHp: kid.maxHp,
          space: kid.space,
          down: kid.down,
          image: kid.image,
          unplaced: kid.unplaced,
        })),
      hand: side === seat ? [...state.hand] : null,
      handCount: state.hand.length,
      deckCount: state.deck.length,
    };
  }
  return out;
};

const keepPositions = (seen, heroA, heroB) => {
  const loser = game.winner === "p1" ? "p2" : "p1";
  const late = seen
    .filter((item) => item.seat === loser)
    .filter((item) => item.turn >= game.turnNo - 6)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);
  for (const item of late) {
    appendFileSync(
      args.positions,
      JSON.stringify({ ...item, heroes: [heroA, heroB] }) + "\n",
    );
  }
};

const play = (heroA, heroB, mapId, seatOfA) => {
  const seatOfB = seatOfA === "p1" ? "p2" : "p1";
  engine.resetGame();
  game.mapId = mapId;
  const decks = {
    [seatOfA]: deckOf(heroA, "a"),
    [seatOfB]: deckOf(heroB, "b"),
  };
  engine.startGame(decks.p1, decks.p2);
  game.botLevel = "normal";
  game.weights = {
    [seatOfA]: { ...shared, ...configA },
    [seatOfB]: { ...shared, ...configB },
  };
  for (const seat of ["p1", "p2"]) {
    game.bot = seat;
    bots[seat].step();
  }
  engine.continueMulligan();
  let steps = 0;
  let perTurn = 0;
  let lastTurn = "";
  const seen = [];
  const samples = [];
  const blunders = [];
  let watching = null;
  let same = 0;
  let sig = "";
  let level = 0;
  while (game.phase !== "over" && steps++ < 20000) {
    if (game.turnNo > maxTurns) break;
    if (
      game.phase === "kidpick" ||
      game.phase === "gearpick" ||
      game.phase === "startpick"
    ) {
      for (const seat of ["p1", "p2"]) {
        game.bot = seat;
        bots[seat].step();
      }
      continue;
    }
    if (game.phase === "mulligan") {
      for (const seat of ["p1", "p2"]) {
        game.bot = seat;
        bots[seat].step();
      }
      engine.continueMulligan();
      continue;
    }
    if (game.phase !== "play") break;
    if (game.prompt && !game.prompt.player) {
      engine.answerPrompt();
      continue;
    }
    const seat = game.prompt?.player || game.turn;
    game.bot = seat;
    if (args.coach) {
      botCoach.on = true;
      const ask = botCoach.ask;
      if (ask) {
        const list = [...ask.options, ...(ask.none ? [null] : [])];
        const value = pick(list);
        coached[ask.title] = (coached[ask.title] || 0) + 1;
        botCoach.reply = {
          key: ask.key,
          value: ask.kind === "card" ? (value ? [value] : []) : value,
          bot: ask.kind === "action" ? ask.bot : null,
        };
        botCoach.ask = null;
        continue;
      }
    }
    if (args.watch) {
      writeFileSync(
        args.watch,
        JSON.stringify({
          heroA,
          heroB,
          mapId,
          seat,
          turn: game.turnNo,
          actions: game.actions,
          prompt: game.prompt
            ? { title: game.prompt.title, kind: game.prompt.kind }
            : null,
          hands: { p1: game.players.p1?.hand, p2: game.players.p2?.hand },
          trace: botDiag.trace.slice(-15),
        }),
      );
    }
    const turnKey = `${game.turnNo}`;
    perTurn = turnKey === lastTurn ? perTurn + 1 : 0;
    lastTurn = turnKey;
    if (perTurn > 300) {
      perTurn = 0;
      level += 1;
      bots[seat].unstick(seat, Math.max(2, level));
      continue;
    }
    if (args.features && !game.prompt && game.turn === seat) {
      for (const side of ["p1", "p2"]) {
        samples.push({ side, turn: game.turnNo, f: bots[side].features(side) });
      }
    }
    if (watching && !game.prompt) {
      const key = `${game.turnNo}:${game.actions}:${game.turn}`;
      if (key !== watching.key) {
        watching.after = bots[watching.seat].evaluate(watching.seat);
        watching.drop = Number((watching.before - watching.after).toFixed(2));
        if (watching.drop >= blunderAt) blunders.push(watching);
        watching = null;
      }
    }
    if (args.blunders && !watching && !game.prompt && game.turn === seat) {
      const snap = engine.snapshot();
      const found = snap ? bots[seat].propose(seat) : null;
      if (engine.snapshot() !== snap) continue;
      const scores = found?.found?.scores;
      if (snap && scores && scores.length >= 2) {
        watching = {
          key: `${game.turnNo}:${game.actions}:${game.turn}`,
          seat,
          turn: game.turnNo,
          actions: game.actions,
          mapId: game.mapId,
          players: compact(seat),
          bot: found.found.action,
          scores: scores.map(([action, value]) => [
            action,
            Number(value.toFixed(2)),
          ]),
          before: bots[seat].evaluate(seat),
          snapshot: snap,
        };
      }
    }
    if (args.positions && !game.prompt && game.turn === seat) {
      const before = engine.snapshot();
      const found = before ? bots[seat].propose(seat) : null;
      if (engine.snapshot() !== before) continue;
      const scores = found?.found?.scores;
      if (scores && scores.length >= 2) {
        seen.push({
          seat,
          turn: game.turnNo,
          actions: game.actions,
          mapId: game.mapId,
          players: compact(seat),
          bot: found.found.action,
          scores: scores.map(([action, value]) => [
            action,
            Number(value.toFixed(2)),
          ]),
          snapshot: before,
        });
      }
    }
    try {
      bots[seat].step();
    } catch (error) {
      return { error: String(error?.message || error) };
    }
    const now = JSON.stringify([
      game.turnNo,
      game.turn,
      game.actions,
      game.log?.length,
      game.prompt?.title,
    ]);
    same = now === sig ? same + 1 : 0;
    sig = now;
    if (same > 6) {
      level += 1;
      bots[seat].unstick(seat, level);
      same = 0;
    } else if (!same) level = 0;
  }
  if (game.phase !== "over") return { draw: true, turns: game.turnNo };
  if (args.positions) keepPositions(seen, heroA, heroB);
  if (args.blunders) {
    const worst = blunders.sort((x, y) => y.drop - x.drop).slice(0, 2);
    for (const item of worst) {
      const { key, before, after, ...rest } = item;
      appendFileSync(
        args.blunders,
        JSON.stringify({ ...rest, blunder: true, heroes: [heroA, heroB] }) +
          "\n",
      );
    }
  }
  if (args.features) {
    for (const item of samples) {
      appendFileSync(
        args.features,
        JSON.stringify({
          f: item.f,
          win: game.winner === item.side ? 1 : 0,
          turn: item.turn,
          end: game.turnNo,
        }) + "\n",
      );
    }
  }
  return { winner: game.winner === seatOfA ? "a" : "b", turns: game.turnNo };
};

const seeded = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const splitRandom = (seed) => {
  const table = seeded(seed);
  const search = seeded(seed ^ 0x2545f491);
  return () => (engine.isSimulating() ? search() : table());
};

const points = (result) =>
  result.error || result.draw ? 0.5 : result.winner === "a" ? 1 : 0;

const duel = (seed) => {
  const choose = seeded(Math.imul(seed ^ 0x5bd1e995, 2654435761));
  choose();
  const pickWith = (list) => list[Math.floor(choose() * list.length)];
  const first = args.focus || pickWith(heroPool);
  let second = pickWith(foePool);
  while (second === first) second = pickWith(foePool);
  const mapId = pickWith(mapPool);
  Math.random = splitRandom(seed);
  const one = play(first, second, mapId, "p1");
  Math.random = splitRandom(seed);
  const two = play(second, first, mapId, "p2");
  return {
    seed,
    first,
    second,
    mapId,
    a: points(one) + points(two),
    one: one.error ? "error" : one.draw ? "draw" : one.winner,
    two: two.error ? "error" : two.draw ? "draw" : two.winner,
  };
};

if (args.serve) {
  const { createInterface } = await import("node:readline");
  const lines = createInterface({ input: process.stdin });
  for await (const line of lines) {
    if (!line.trim()) continue;
    const job = JSON.parse(line);
    configA = job.a || {};
    configB = job.b || {};
    let total = 0;
    for (let k = 0; k < job.pairs; k++) total += duel(job.seed + k).a;
    quiet(JSON.stringify({ job: job.id, total, pairs: job.pairs }));
  }
  process.exit(0);
}

if (args.stats) {
  const { playouts } = await import(`${root}src/composables/botSearch.js`);
  process.on("exit", () => quiet("PLAYOUTS", JSON.stringify(playouts)));
}

if (args.duplicate) {
  const base = Number(args.seed || 1) * 1000003;
  for (let k = 0; k < games; k++) {
    quiet(JSON.stringify({ pair: k, ...duel(base + k) }));
  }
  process.exit(0);
}

const score = { a: 0, b: 0, draw: 0, error: 0 };
const started = Date.now();
for (let i = 0; i < games; i++) {
  const pair = i % 2 === 0 ? null : score.last;
  const heroA = args.heroA || (pair ? pair.heroB : pick(heroPool));
  let heroB = args.heroA ? pick(heroPool) : pair ? pair.heroA : pick(heroPool);
  while (!pair && heroB === heroA) heroB = pick(heroPool);
  const mapId = pair ? pair.mapId : pick(mapPool);
  const seatOfA = i % 4 < 2 ? "p1" : "p2";
  const result = play(heroA, heroB, mapId, seatOfA);
  score.last = { heroA, heroB, mapId };
  if (result.error) score.error += 1;
  else if (result.draw) score.draw += 1;
  else score[result.winner] += 1;
  if (args.verbose) {
    quiet(JSON.stringify({ i, heroA, heroB, mapId, seatOfA, ...result }));
  }
}
const decided = score.a + score.b;
const rate = decided ? score.a / decided : 0.5;
const se = decided ? Math.sqrt((rate * (1 - rate)) / decided) : 0;
quiet(
  JSON.stringify({
    games,
    a: score.a,
    b: score.b,
    draw: score.draw,
    error: score.error,
    rateA: Number(rate.toFixed(3)),
    se: Number(se.toFixed(3)),
    seconds: Math.round((Date.now() - started) / 1000),
    ms: Date.now() - started,
    cpu: Math.round(process.cpuUsage().user / 1000),
    playouts: (await import(`${root}src/composables/botSearch.js`)).playouts
      .count,
    ...(args.coach ? { coached } : {}),
  }),
);
process.exit(0);
