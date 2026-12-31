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
const seconds = Number(args.seconds || 300);
const weights = (args.w || "0.35").split(",").map(Number);
const samples = Number(args.samples || 200);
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
const other = (seat) => (seat === "p1" ? "p2" : "p1");
const deckOf = (id) => ({
  id,
  name: id,
  heroId: id,
  cardIds: cards.filter((card) => card.heroId === id).map((card) => card.id),
});

const totals = Object.fromEntries([1, ...weights].map((w) => [w, [0, 0]]));
let positions = 0;

const measure = (seat) => {
  const foe = other(seat);
  const snap = engine.snapshot();
  if (!snap) return;
  const real = [...game.players[foe].hand];
  if (!real.length) return;
  positions += 1;
  for (const weight of [1, ...weights]) {
    game.weights = { all: { skipRead: weight === 1 ? 0 : weight } };
    let hits = 0;
    for (let i = 0; i < samples; i++) {
      engine.restore(snap);
      bots[seat].redeal(seat);
      const left = [...real];
      for (const id of game.players[foe].hand) {
        const at = left.indexOf(id);
        if (at >= 0) {
          hits += 1;
          left.splice(at, 1);
        }
      }
    }
    totals[weight][0] += hits / samples / real.length;
    totals[weight][1] += 1;
  }
  engine.restore(snap);
  game.weights = { all: { trials: 20 } };
};

while (Date.now() - started < seconds * 1000) {
  const a = pick(heroes);
  let b = pick(heroes);
  while (b === a) b = pick(heroes);
  engine.resetGame();
  game.mapId = pick(gameMaps).id;
  engine.startGame(deckOf(a), deckOf(b));
  game.botLevel = "normal";
  game.weights = { all: { trials: 20 } };
  for (let step = 0; step < 4000 && game.phase !== "over"; step++) {
    if (game.turnNo > 50) break;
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
    if (!game.prompt && game.skips?.[other(seat)]) measure(seat);
    try {
      bots[seat].step();
    } catch {
      break;
    }
  }
}
console.log("positions", positions);
for (const [weight, [sum, count]] of Object.entries(totals)) {
  console.log(
    `weight ${weight}: real cards dealt ${((sum / Math.max(1, count)) * 100).toFixed(2)}%`,
  );
}
process.exit(0);
