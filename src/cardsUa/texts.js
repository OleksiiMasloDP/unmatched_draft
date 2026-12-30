import { UA_HEROES, UA_ANY, uaNames } from "./names.js";
import { UA_TITLES } from "./titles.js";
import edits from "./edits.json";
import layouts from "./layout.json";

const BOOST = /^ПОЛІПШЕННЯ ЦІЄЮ КАРТОЮ\s*:\s*/i;

const capFirst = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export const cardKey = (image) =>
  decodeURIComponent(String(image || "").split("?")[0]);

export function layoutFor(image) {
  return layouts[cardKey(image)] || null;
}

export function editFor(image, local = {}) {
  const key = cardKey(image);
  const saved = edits[key] || {};
  const mine = local[key] || {};
  return {
    ...saved,
    ...mine,
    tune: { ...(saved.tune || {}), ...(mine.tune || {}) },
  };
}

export function defaultTexts(card, count = 0) {
  const hero = UA_HEROES[card.heroId] || {};
  const raw = uaNames(card.text?.ua || "", card.heroId);
  const lines = raw.split("\n");
  const pill = lines.find((line) => BOOST.test(line));
  const body = lines
    .filter((line) => !BOOST.test(line))
    .join("\n")
    .trim();
  const who = card.kind || "hero";
  const label = card.member
    ? uaNames(card.member, card.heroId)
    : who === "any"
      ? UA_ANY
      : who === "sidekick"
        ? hero.side || hero.label
        : hero.label || hero.name;
  return {
    title: UA_TITLES[card.name] || card.name,
    body,
    pill: pill ? capFirst(pill.replace(BOOST, "")) : "",
    label: label || "",
    footer: hero.footer || hero.name || "",
    count: count ? `x${count}` : "",
  };
}

const KEYWORDS =
  "Негайно|Після бою|Під час бою|Перед боєм|Постійно|Рядок|Винахід|Місія|Воскресла|Після гри|Хитрість|Виберіть одне";
const AFTER_KEYWORD = new RegExp(
  `(^|[^\\p{L}])(${KEYWORDS})(\\s*:\\s*)(\\p{Ll})`,
  "gu",
);
const CELLS = /([Кк])літин(к[аиуі]|ок|ці|кою|ками|ках)/g;
const toCells = (all, k, end) => `${k}омір${end}`;

const OWN_CELLS = ["tomoe-gozen"];

const SWAPS = [
  [/Одразу:/g, "Негайно:"],
  [/Лісовика/g, "Лєшого"],
  [/Лісовик/g, "Лєший"],
  [/Лєшего/g, "Лєшого"],
  [/[Сс]упротивник/g, (word) => (word[0] === "С" ? "Суперник" : "суперник")],
  [/RED ROOM/g, "ЧЕРВОНА КІМНАТА"],
  [/JEET KUNE DO/g, "ДЖИТ КУН ДО"],
  [/\[Dark Віллоу\]/g, "[Темна Віллоу]"],
  [/карту HORROR/g, "карту «О ЖАХ!»"],
  [/"eat me"/g, "«з'їж мене»"],
  [/"go fish"/g, "«іди рибу лови»"],
  [/[ \t]{2,}/g, " "],
  [/ +([,.;:!?])/g, "$1"],
];

const DEFAULT_SWAPS = [
  [/виграли бій/g, "перемогли в бою"],
  [/виграє бій/g, "переможе в бою"],
];

export function tidyUa(text, edited = false, heroId = "") {
  if (typeof text !== "string" || !text) return text;
  let out = text;
  if (!edited)
    for (const [from, to] of DEFAULT_SWAPS) out = out.replace(from, to);
  if (!edited || !OWN_CELLS.includes(heroId)) out = out.replace(CELLS, toCells);
  for (const [from, to] of SWAPS) out = out.replace(from, to);
  out = out.replace(
    AFTER_KEYWORD,
    (all, lead, word, gap, letter) => lead + word + gap + letter.toUpperCase(),
  );
  return out.replace(
    /(^|\n)(\s*[-–•]\s+)([а-яіїєґ])/gu,
    (all, lead, dash, letter) =>
      /[ыэёъ]/.test(letter) ? all : lead + dash + letter.toUpperCase(),
  );
}

export function textsFor(card, local = {}, count = 0) {
  const base = defaultTexts(card, count);
  const edit = editFor(card.image, local);
  const out = { ...base };
  for (const key of Object.keys(base)) {
    const edited = typeof edit[key] === "string";
    if (edited) out[key] = edit[key];
    out[key] = tidyUa(out[key], edited, card.heroId);
  }
  return {
    texts: out,
    tune: edit.tune || {},
    patches: Array.isArray(edit.patches) ? edit.patches : [],
  };
}
