import { getHero, testDecks } from "../gameDecks.js";
import { seasonKey } from "./rating.js";

export const POOL_SIZE = 17;
export const DRAFT_ORDER = [1, 2, 2, 2, 1];

const seeded = (text) => {
  let a = 0;
  for (const char of text) a = (Math.imul(a, 31) + char.charCodeAt(0)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const rankedHeroes = () =>
  [...new Set(testDecks.map((deck) => deck.heroId))]
    .map((id) => getHero(id))
    .filter((hero) => hero && hero.image)
    .map((hero) => ({ id: hero.id, name: hero.name, image: hero.image }))
    .sort((a, b) => a.id.localeCompare(b.id));

export const seasonPool = (season = seasonKey()) => {
  const random = seeded(`ranked-pool:${season}`);
  const list = rankedHeroes();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, POOL_SIZE);
};

export const draftTurns = (first) => {
  const second = first === "me" ? "foe" : "me";
  return DRAFT_ORDER.map((count, index) => ({
    who: index % 2 === 0 ? first : second,
    count,
  }));
};

export const randomOf = (list) => list[Math.floor(Math.random() * list.length)];
