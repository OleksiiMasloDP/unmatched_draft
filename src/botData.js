import base from "./botData.json";
import trained from "./botTrained.json";
import { trainer, trainerData } from "./botTrainer.js";

export const BOT_DATA_KEY = "unmatched-bot-data";

export const typeDefaults = {
  attack: 5,
  defense: 5,
  versatile: 6,
  scheme: 5,
};

export const heroSettingKeys = [
  "style",
  "aggro",
  "heroFocus",
  "kidFear",
  "boostHand",
  "refill",
  "fatigue",
  "vsRanged",
  "vsMelee",
  "vsKids",
  "foeEmpty",
];

export const useContexts = [
  "attack",
  "defense",
  "scheme",
  "boostAttack",
  "boostDefense",
  "boostManeuver",
];

export const kidDefaults = { importance: 5, block: 0 };

const empty = () => ({
  version: 1,
  types: {},
  cards: {},
  sidekicks: {},
  heroes: {},
  matchups: {},
  lessons: [],
});

export const cardDefaults = {
  lean: 5,
  timing: 5,
  cancelCare: 0,
  who: 5,
  boostWill: 5,
};

const normalizeCards = (cards = {}) => {
  const out = {};
  for (const [id, entry] of Object.entries(cards)) {
    const next = { ...entry };
    if (next.hold && next.timing === undefined) next.timing = 0;
    if (next.fodder && next.boostWill === undefined) next.boostWill = 9;
    delete next.hold;
    delete next.fodder;
    out[id] = next;
  }
  return out;
};

const lessonKey = (lesson) =>
  lesson.kind === "use"
    ? [lesson.hero, lesson.title, lesson.card].join("|")
    : [lesson.hero, lesson.title, lesson.better, lesson.worse].sort().join("|");

const uniqueLessons = (list) => {
  const seen = new Map();
  for (const lesson of list) seen.set(lessonKey(lesson), lesson);
  return [...seen.values()];
};

const mergeByKey = (first = {}, second = {}) => {
  const out = { ...first };
  for (const [key, value] of Object.entries(second)) {
    out[key] = { ...(first[key] || {}), ...value };
  }
  return out;
};

const merge = (first, second) => ({
  version: 1,
  types: { ...first.types, ...second.types },
  cards: mergeByKey(first.cards, normalizeCards(second.cards)),
  sidekicks: mergeByKey(first.sidekicks, second.sidekicks),
  heroes: mergeByKey(first.heroes, second.heroes),
  matchups: mergeByKey(first.matchups, second.matchups),
  lessons: uniqueLessons([...(first.lessons || []), ...(second.lessons || [])]),
});

export function readStored() {
  try {
    const raw = localStorage.getItem(BOT_DATA_KEY);
    return raw ? merge(empty(), JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

const loaded = new Map();

const storedKey = () => {
  try {
    return localStorage.getItem(BOT_DATA_KEY) || "";
  } catch {
    return "";
  }
};

export function loadBotData({ taught = true } = {}) {
  const key = `${storedKey()}|${JSON.stringify([trainer.sent, trainer.answers])}`;
  const hit = loaded.get(taught);
  if (hit?.key === key) return hit.data;
  const data = buildBotData(taught);
  loaded.set(taught, { key, data });
  return data;
}

function buildBotData(taught) {
  const start = merge(empty(), base);
  const learned = taught
    ? merge(start, trainerData(trained.answers || {}))
    : start;
  return merge(merge(learned, readStored() || empty()), trainerData());
}

export function matchupInfo(heroId, foeId, data = loadBotData()) {
  return data.matchups[`${heroId}|${foeId}`] || {};
}

export const cardId = (card) => `${card.heroId}:${card.key}`;

const PRIMARY = {
  attack: ["attack"],
  defense: ["defense"],
  versatile: ["attack", "defense"],
};
const withPrimary = (type, uses) => [
  ...new Set([...(PRIMARY[type] || []), ...uses]),
];

export function cardInfo(card, data = loadBotData()) {
  const own = data.cards[cardId(card)] || {};
  const fallback = data.types[card.type] ?? typeDefaults[card.type] ?? 5;
  return {
    importance: own.importance ?? fallback,
    lean: own.lean ?? cardDefaults.lean,
    timing: own.timing ?? cardDefaults.timing,
    cancelCare: own.cancelCare ?? cardDefaults.cancelCare,
    who: own.who ?? cardDefaults.who,
    boostWill: own.boostWill ?? cardDefaults.boostWill,
    uses: Array.isArray(own.uses) ? withPrimary(card.type, own.uses) : null,
    hold: (own.timing ?? cardDefaults.timing) <= 1,
    fodder: (own.boostWill ?? cardDefaults.boostWill) >= 8,
  };
}

export function kidInfo(heroId, data = loadBotData()) {
  return { ...kidDefaults, ...(data.sidekicks[heroId] || {}) };
}

export function heroInfo(heroId, data = loadBotData()) {
  return data.heroes[heroId] || {};
}
