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
const trained = JSON.parse(readFileSync(`${root}src/botTrained.json`, "utf8"));

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((item) => item.replace(/^--/, "").split("="))
    .map(([key, ...rest]) => [key, rest.join("=")]),
);
const weights = JSON.parse(args.w || "{}");
const runs = Number(args.runs || 1);

const engine = useGame();
const { game } = engine;
const bots = { p1: useBot({ manual: true }), p2: useBot({ manual: true }) };
const positions = readFileSync(`${root}scripts/data/positions.jsonl`, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

const table = {};
let same = 0;
let total = 0;
const misses = [];
const reasons = {};
const whyMisses = [];
for (const pos of positions) {
  const human = trained.answers[`pos:${pos.id}`];
  if (!human || human === "skip") continue;
  const votes = {};
  for (let i = 0; i < runs; i++) {
    engine.importBattle(pos.snapshot);
    engine.restore(pos.snapshot);
    game.botLevel = "normal";
    game.weights = { all: { budget: 250, lethalBudget: 150, ...weights } };
    game.bot = pos.seat;
    const found = bots[pos.seat].propose(pos.seat);
    const pick = found?.found?.action ?? "other";
    votes[pick] = (votes[pick] || 0) + 1;
  }
  const pick = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
  total += 1;
  if (pick === human) same += 1;
  else misses.push(`${pos.id} human=${human} bot=${pick}`);
  const key = `${human}->${pick}`;
  table[key] = (table[key] || 0) + 1;
  const why = trained.answers[`why:pos:${pos.id}`];
  if (why) {
    reasons[why] = reasons[why] || { n: 0, same: 0, bot: {} };
    reasons[why].n += 1;
    if (pick === human) reasons[why].same += 1;
    else {
      reasons[why].bot[pick] = (reasons[why].bot[pick] || 0) + 1;
      whyMisses.push(`${pos.id} why=${why} human=${human} bot=${pick}`);
    }
  }
}
console.log(JSON.stringify(reasons));
console.log(
  JSON.stringify({ total, same, rate: Number((same / total).toFixed(3)) }),
);
let cardTotal = 0;
let cardSame = 0;
const cardMisses = [];
for (const pos of positions) {
  const human = trained.answers[`poscard:${pos.id}`];
  if (!human || human === "skip") continue;
  engine.importBattle(pos.snapshot);
  engine.restore(pos.snapshot);
  game.botLevel = "normal";
  game.weights = { all: { budget: 150, lethalBudget: 100, ...weights } };
  game.bot = pos.seat;
  engine.doAttack();
  let pick = null;
  let guard = 0;
  while (game.prompt && guard++ < 30) {
    const prompt = game.prompt;
    if (prompt.player !== pos.seat) break;
    const reply = bots[pos.seat].preview(pos.seat)?.reply;
    if (prompt.title === "promptAttackCard") {
      const id = Array.isArray(reply) ? reply[0] : null;
      pick = id ? getCard(id)?.key : null;
      break;
    }
    engine.answerPrompt(reply);
  }
  cardTotal += 1;
  if (pick === human) cardSame += 1;
  else cardMisses.push(`${pos.id} human=${human} bot=${pick}`);
}
console.log(
  JSON.stringify({
    cards: cardTotal,
    same: cardSame,
    rate: Number((cardSame / Math.max(cardTotal, 1)).toFixed(3)),
  }),
);
if (args.verbose) console.log(cardMisses.join("\n"));
console.log(JSON.stringify(table));
if (args.verbose) console.log(misses.join("\n"));
if (args.why) console.log(whyMisses.join("\n"));
process.exit(0);
