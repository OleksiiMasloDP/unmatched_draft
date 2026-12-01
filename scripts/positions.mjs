import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const [input, limit = "150"] = process.argv.slice(2);
const root = new URL("..", import.meta.url).pathname;
const lines = readFileSync(input, "utf8").split("\n").filter(Boolean);
const items = lines
  .map((line) => JSON.parse(line))
  .filter((item) => item.scores?.length >= 2)
  .slice(0, Number(limit))
  .map((item, index) => ({ id: `p${index + 1}`, ...item }));
for (const item of items) {
  for (const side of Object.values(item.players)) {
    side.sidekicks = side.sidekicks.filter((kid) => kid.space && !kid.down);
  }
}
mkdirSync(`${root}scripts/data`, { recursive: true });
writeFileSync(
  `${root}scripts/data/positions.jsonl`,
  items.map((item) => JSON.stringify(item)).join("\n") + "\n",
);
writeFileSync(
  `${root}src/botPositions.json`,
  JSON.stringify(items.map(({ snapshot, ...rest }) => rest)),
);
console.log(items.length);
