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
}
console.log(
  JSON.stringify({ total, same, rate: Number((same / total).toFixed(3)) }),
);
console.log(JSON.stringify(table));
if (args.verbose) console.log(misses.join("\n"));
process.exit(0);
