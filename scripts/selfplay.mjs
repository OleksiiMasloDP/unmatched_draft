const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
};
globalThis.window = globalThis;
globalThis.location = { search: "", hostname: "localhost", href: "" };
console.warn = () => {};
const say = console.log;
console.log = () => {};

const root = new URL("..", import.meta.url).pathname;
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
const weights = JSON.parse(args.w || "{}");
const explore = Number(args.explore ?? 0.25);
const exploreTurns = Number(args.exploreTurns ?? 2);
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
const ACTS = {
  attack: () => engine.doAttack(),
  scheme: () => engine.doScheme(),
  maneuver: () => engine.doManeuver(),
};

const playGame = (index) => {
  const a = pick(heroes);
  let b = pick(heroes);
  while (b === a) b = pick(heroes);
  engine.resetGame();
  game.mapId = pick(gameMaps).id;
  engine.startGame(deckOf(a), deckOf(b));
  game.botLevel = "normal";
  game.weights = { all: weights };
  for (const seat of ["p1", "p2"]) {
    game.bot = seat;
    bots[seat].step();
  }
  engine.continueMulligan();
  const positions = [];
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
    try {
      if (!game.prompt) {
        const open = Object.keys(ACTS).filter(
          (name) => engine.availableActions(true)[name],
        );
        if (
          game.turnNo <= exploreTurns &&
          open.length > 1 &&
          random() < explore
        ) {
          ACTS[pick(open)]();
          continue;
        }
        const f = bots[seat].features(seat);
        const found = bots[seat].propose(seat)?.found;
        positions.push({
          seat,
          turn: game.turnNo,
          actions: game.actions,
          f,
          move: found?.action ?? null,
          field: (found?.field || []).map((row) => [
            row[0],
            row[1].map(([at, item]) => [at, item.value]),
            Math.round(row[2] * 1000) / 1000,
            row[3],
          ]),
        });
      }
      bots[seat].step();
    } catch {
      return null;
    }
  }
  if (game.phase !== "over") return null;
  return {
    game: index,
    heroes: [a, b],
    map: game.mapId,
    winner: game.winner,
    turns: game.turnNo,
    positions,
  };
};

const started = Date.now();
const seconds = Number(args.seconds || 1e9);
for (let i = 0; i < Number(args.games || 1e9); i++) {
  if (Date.now() - started > seconds * 1000) break;
  const result = playGame(i);
  if (result) say(JSON.stringify(result));
}
process.exit(0);
