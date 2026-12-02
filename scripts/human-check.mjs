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
const { useGame, takeLastAction } = await import(
  `${root}src/composables/useGame.js`
);
const { useBot } = await import(`${root}src/composables/useBot.js`);
const { getCard } = await import(`${root}src/gameDecks.js`);

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((item) => item.replace(/^--/, "").split("="))
    .map(([key, ...rest]) => [key, rest.join("=")]),
);
const weights = JSON.parse(args.w || "{}");
const moves = args.file
  .split(",")
  .flatMap((path) => JSON.parse(readFileSync(path, "utf8")));

const engine = useGame();
const { game } = engine;
const bots = { p1: useBot({ manual: true }), p2: useBot({ manual: true }) };
const load = (move) => {
  engine.importBattle(move.snapshot);
  engine.restore(move.snapshot);
  game.botLevel = "normal";
  game.weights = { all: { budget: 250, lethalBudget: 150, ...weights } };
  game.bot = move.seat;
};

const table = {};
const misses = [];
let same = 0;
let cards = 0;
let cardSame = 0;
for (const move of moves) {
  load(move);
  const found = bots[move.seat].propose(move.seat);
  let pick = found?.found?.action;
  if (!pick) {
    load(move);
    takeLastAction();
    bots[move.seat].step();
    pick = takeLastAction() ?? "other";
  }
  if (pick === move.action) same += 1;
  table[`${move.action}->${pick}`] =
    (table[`${move.action}->${pick}`] || 0) + 1;
  const hand = game.players[move.seat].hand.length;
  const foe = move.seat === "p1" ? "p2" : "p1";
  if (pick !== move.action) {
    misses.push(
      `${move.at} human=${move.action} bot=${pick} hand=${hand} hp=${game.players[move.seat].hp}/${game.players[foe].hp} ${game.players[move.seat].heroId}>${game.players[foe].heroId}`,
    );
  }
  if (!move.card) continue;
  load(move);
  engine.doAttack();
  let botCard = null;
  for (let guard = 0; game.prompt && guard < 30; guard++) {
    const prompt = game.prompt;
    if (prompt.player !== move.seat) break;
    const reply = bots[move.seat].preview(move.seat)?.reply;
    if (prompt.title === "promptAttackCard") {
      botCard = getCard(Array.isArray(reply) ? reply[0] : null)?.key ?? null;
      break;
    }
    engine.answerPrompt(reply);
  }
  cards += 1;
  if (botCard === move.card) cardSame += 1;
  else misses.push(`${move.at} card human=${move.card} bot=${botCard}`);
}
console.log(
  JSON.stringify({
    moves: moves.length,
    same,
    rate: Number((same / Math.max(moves.length, 1)).toFixed(3)),
    cards,
    cardSame,
    table,
  }),
);
if (args.verbose) console.log(misses.join("\n"));
process.exit(0);
