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
const { readFileSync, writeFileSync } = await import("node:fs");
const { useGame } = await import(`${root}src/composables/useGame.js`);
const { useBot } = await import(`${root}src/composables/useBot.js`);
const { getCard } = await import(`${root}src/gameDecks.js`);

const engine = useGame();
const { game } = engine;
const bots = { p1: useBot({ manual: true }), p2: useBot({ manual: true }) };
const file = `${root}scripts/data/positions.jsonl`;
const positions = readFileSync(file, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

const load = (pos) => {
  engine.importBattle(pos.snapshot);
  engine.restore(pos.snapshot);
  game.botLevel = "normal";
  game.weights = { all: { budget: 150, lethalBudget: 100 } };
  game.bot = pos.seat;
};

for (const pos of positions) {
  if (pos.available && pos.schemeCards !== undefined) continue;
  load(pos);
  const available = engine.availableActions(true);
  pos.available = ["attack", "scheme", "maneuver"].filter(
    (name) => available[name],
  );
  pos.schemeCards = [];
  pos.botScheme = null;
  if (available.scheme) {
    engine.doScheme();
    const prompt = game.prompt;
    if (prompt?.title === "promptSchemeCard" && prompt.player === pos.seat) {
      const seen = new Set();
      pos.schemeCards = prompt.options.filter((id) => {
        const key = getCard(id)?.key;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      const reply = bots[pos.seat].preview(pos.seat)?.reply;
      const pick = Array.isArray(reply) ? reply[0] : null;
      pos.botScheme = pick ? getCard(pick)?.key : null;
    }
    load(pos);
  }
  pos.attackCards = [];
  pos.botCard = null;
  pos.attacker = null;
  if (!available.attack) continue;
  engine.doAttack();
  let guard = 0;
  while (game.prompt && guard++ < 30) {
    const prompt = game.prompt;
    if (prompt.player !== pos.seat) break;
    const reply = bots[pos.seat].preview(pos.seat)?.reply;
    if (prompt.title === "promptAttackCard") {
      pos.attacker = engine.attackingFighter(pos.seat);
      const seen = new Set();
      pos.attackCards = prompt.options.filter((id) => {
        const key = getCard(id)?.key;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      const pick = Array.isArray(reply) ? reply[0] : null;
      pos.botCard = pick ? getCard(pick)?.key : null;
      break;
    }
    engine.answerPrompt(reply);
  }
}
writeFileSync(
  file,
  positions.map((item) => JSON.stringify(item)).join("\n") + "\n",
);
writeFileSync(
  `${root}src/botPositions.json`,
  JSON.stringify(positions.map(({ snapshot, ...rest }) => rest)),
);
const withCards = positions.filter((pos) => pos.attackCards.length >= 2);
console.log(
  positions.length,
  withCards.length,
  positions.filter((pos) => pos.schemeCards.length >= 2).length,
);
process.exit(0);
