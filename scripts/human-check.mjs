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
const records = args.file
  .split(",")
  .flatMap((path) => JSON.parse(readFileSync(path, "utf8")));
const moves = records.filter((item) => !item.coach);
const lessons = records.filter((item) => item.coach);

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
const keyOf = (value) => {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) return value.length ? keyOf(value[0]) : null;
  if (typeof value === "object") {
    return value.boost ? `boost:${keyOf(value.boost)}` : JSON.stringify(value);
  }
  return getCard(value)?.key ?? value;
};
const loadView = (move) => {
  const snap = JSON.parse(move.snapshot);
  if (!snap.view) {
    load(move);
    return null;
  }
  engine.resetGame();
  for (const key of Object.keys(snap.game)) game[key] = snap.game[key];
  engine.importBattle(move.snapshot);
  game.prompt = snap.prompt;
  game.botLevel = "normal";
  game.weights = { all: { budget: 250, lethalBudget: 150, ...weights } };
  game.bot = move.seat;
  return snap.prompt;
};
const coach = { total: 0, same: 0, fixed: 0, broken: 0, table: {} };
for (const lesson of lessons) {
  const prompt = loadView(lesson);
  let pick = null;
  if (prompt) {
    const reply = bots[lesson.seat].preview(lesson.seat)?.reply;
    if (lesson.title === "promptManeuverBoost") pick = keyOf(reply?.boost);
    else pick = keyOf(reply);
  } else {
    pick = bots[lesson.seat].propose(lesson.seat)?.found?.action ?? null;
    if (!pick) {
      load(lesson);
      takeLastAction();
      bots[lesson.seat].step();
      pick = takeLastAction() ?? "other";
    }
  }
  const agree = pick === keyOf(lesson.human);
  const row = (coach.table[lesson.title] ??= [0, 0]);
  coach.total += 1;
  row[1] += 1;
  if (agree) {
    coach.same += 1;
    row[0] += 1;
    if (!lesson.same) coach.fixed += 1;
  } else {
    if (lesson.same) coach.broken += 1;
    misses.push(
      `coach ${lesson.at} T${lesson.turn} a${lesson.actions} ${lesson.title} human=${keyOf(lesson.human)} bot=${pick} then=${keyOf(lesson.bot)} why=${lesson.why || ""}`,
    );
  }
}
game.prompt = null;
console.log(
  JSON.stringify({
    coach,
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
