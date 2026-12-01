const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
};
globalThis.window = globalThis;
globalThis.location = { search: "", hostname: "localhost", href: "" };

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
const games = Number(args.games || 20);
const configA = JSON.parse(args.a || "{}");
const configB = JSON.parse(args.b || "{}");
const shared = JSON.parse(args.shared || '{"budget":250,"lethalBudget":150}');
const maxTurns = Number(args.turns || 60);
const heroPool = (
  args.heroes ? args.heroes.split(",") : Object.keys(botProfiles)
).filter((id) => everyHero.some((hero) => hero.id === id));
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
const quiet = console.log;
console.warn = () => {};

const play = (heroA, heroB, mapId, seatOfA) => {
  const seatOfB = seatOfA === "p1" ? "p2" : "p1";
  engine.resetGame();
  engine.setMap(mapId);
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
  let same = 0;
  let sig = "";
  let level = 0;
  while (game.phase !== "over" && steps++ < 20000) {
    if (game.turnNo > maxTurns) break;
    if (game.phase === "startpick") {
      for (const seat of ["p1", "p2"]) {
        game.bot = seat;
        bots[seat].step();
      }
      continue;
    }
    if (game.phase === "mulligan") {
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
  return { winner: game.winner === seatOfA ? "a" : "b", turns: game.turnNo };
};

const score = { a: 0, b: 0, draw: 0, error: 0 };
const started = Date.now();
for (let i = 0; i < games; i++) {
  const pair = i % 2 === 0 ? null : score.last;
  const heroA = pair ? pair.heroB : pick(heroPool);
  let heroB = pair ? pair.heroA : pick(heroPool);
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
  }),
);
process.exit(0);
