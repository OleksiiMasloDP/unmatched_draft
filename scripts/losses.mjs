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
const { appendFileSync } = await import("node:fs");
const { useGame } = await import(`${root}src/composables/useGame.js`);
const { useBot } = await import(`${root}src/composables/useBot.js`);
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
const small = { trials: 40, lethalBudget: 60 };
const big = { trials: 600, deals: 48, contestWide: 40, lethalBudget: 400 };
const out = args.out;
const seconds = Number(args.seconds || 500);
const started = Date.now();
const engine = useGame();
const { game } = engine;
const bots = { p1: useBot({ manual: true }), p2: useBot({ manual: true }) };
const cards = [...buildAllCards(), ...buildCustomCards()];
const heroes = Object.keys(botProfiles).filter((id) =>
  everyHero.some((hero) => hero.id === id),
);
let seed = Number(args.seed || 1) * 7919;
const random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
Math.random = random;
const pick = (list) => list[Math.floor(random() * list.length)];
const deckOf = (id) => ({
  id,
  name: id,
  heroId: id,
  cardIds: cards.filter((card) => card.heroId === id).map((card) => card.id),
});
const planKey = (found) =>
  found ? JSON.stringify([found.action, [...(found.overrides || [])]]) : "none";
const firstKey = (found) => {
  if (!found) return "none";
  const list = [...(found.overrides || [])].sort((a, b) => a[0] - b[0]);
  return JSON.stringify([found.action, list[0]?.[1]?.value ?? null]);
};
const solve = (seat, snap, weights) => {
  engine.restore(snap);
  game.weights = { all: weights };
  game.bot = seat;
  bots[seat].forget();
  return bots[seat].propose(seat)?.found ?? null;
};

const playGame = () => {
  const a = pick(heroes);
  let b = pick(heroes);
  while (b === a) b = pick(heroes);
  engine.resetGame();
  game.mapId = pick(gameMaps).id;
  engine.startGame(deckOf(a), deckOf(b));
  game.botLevel = "normal";
  game.weights = { all: small };
  for (const seat of ["p1", "p2"]) {
    game.bot = seat;
    bots[seat].step();
  }
  engine.continueMulligan();
  const moments = [];
  for (let step = 0; step < 6000 && game.phase !== "over"; step++) {
    if (game.turnNo > 60) return null;
    if (game.phase !== "play") {
      for (const seat of ["p1", "p2"]) {
        game.bot = seat;
        bots[seat].step();
      }
      if (game.phase === "mulligan") engine.continueMulligan();
      continue;
    }
    if (game.prompt && !game.prompt.player) {
      engine.answerPrompt();
      continue;
    }
    const seat = game.prompt?.player || game.turn;
    game.bot = seat;
    if (!game.prompt) {
      const snap = engine.snapshot();
      if (snap) moments.push({ seat, turn: game.turnNo, snap });
    }
    try {
      bots[seat].step();
    } catch {
      return null;
    }
  }
  if (game.phase !== "over") return null;
  return { winner: game.winner, moments, heroes: [a, b], map: game.mapId };
};

while (Date.now() - started < seconds * 1000) {
  const result = playGame();
  if (!result) continue;
  const loser = result.winner === "p1" ? "p2" : "p1";
  const last = result.moments.filter(
    (item) => item.seat === loser && item.turn >= game.turnNo - 8,
  );
  const chosen = [...last].sort(() => random() - 0.5).slice(0, 4);
  for (const moment of chosen) {
    if (Date.now() - started > seconds * 1000) break;
    const keep = Math.random;
    const saved = seed;
    Math.random = random;
    const fast = solve(moment.seat, moment.snap, small);
    const deep = solve(moment.seat, moment.snap, big);
    const again = solve(moment.seat, moment.snap, big);
    const fast2 = solve(moment.seat, moment.snap, small);
    seed = saved;
    Math.random = keep;
    const field = (fast?.field || []).map((row) =>
      JSON.stringify([row[0], row[1]]),
    );
    appendFileSync(
      out,
      JSON.stringify({
        heroes: result.heroes,
        map: result.map,
        seat: moment.seat,
        turn: moment.turn,
        fast: planKey(fast),
        deep: planKey(deep),
        fastFirst: firstKey(fast),
        deepFirst: firstKey(deep),
        againFirst: firstKey(again),
        fast2First: firstKey(fast2),
        listed: field.includes(planKey(deep)),
        listedFirst: (fast?.field || []).some(
          (row) =>
            firstKey({ action: row[0], overrides: new Map(row[1]) }) ===
            firstKey(deep),
        ),
        fastKind: fast ? JSON.parse(firstKey(fast))[0] : null,
        deepField: (deep?.field || []).map((row) => [
          firstKey({ action: row[0], overrides: new Map(row[1]) }),
          row[2],
        ]),
        againField: (again?.field || []).map((row) => [
          firstKey({ action: row[0], overrides: new Map(row[1]) }),
          row[2],
        ]),
        fastScores: fast?.scores,
        deepScores: deep?.scores,
      }) + "\n",
    );
  }
}
process.exit(0);
