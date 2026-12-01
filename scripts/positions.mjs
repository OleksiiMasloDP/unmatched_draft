import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const [input, limit = "150"] = process.argv.slice(2);
const root = new URL("..", import.meta.url).pathname;
const store = `${root}scripts/data/positions.jsonl`;
const read = (path) =>
  readFileSync(path, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
const old = existsSync(store) ? read(store) : [];
let next = old.reduce(
  (top, item) => Math.max(top, Number(item.id.slice(1))),
  0,
);
const fresh = read(input)
  .filter((item) => item.scores?.length >= 2)
  .slice(0, Number(limit))
  .map((item) => ({ id: `p${++next}`, ...item }));
for (const item of fresh) {
  for (const side of Object.values(item.players)) {
    side.sidekicks = side.sidekicks.filter((kid) => kid.space && !kid.down);
  }
}
const items = [...old, ...fresh];
mkdirSync(`${root}scripts/data`, { recursive: true });
writeFileSync(
  store,
  items.map((item) => JSON.stringify(item)).join("\n") + "\n",
);
writeFileSync(
  `${root}src/botPositions.json`,
  JSON.stringify(items.map(({ snapshot, ...rest }) => rest)),
);
console.log(old.length, fresh.length, items.length);
