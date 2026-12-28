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

export function textsFor(card, local = {}, count = 0) {
  const base = defaultTexts(card, count);
  const edit = editFor(card.image, local);
  const out = { ...base };
  for (const key of Object.keys(base)) {
    if (typeof edit[key] === "string") out[key] = edit[key];
  }
  return {
    texts: out,
    tune: edit.tune || {},
    patches: Array.isArray(edit.patches) ? edit.patches : [],
  };
}
