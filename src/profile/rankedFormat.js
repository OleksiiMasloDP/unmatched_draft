import { getHero, testDecks } from "../gameDecks.js";
import { gameMaps } from "../gameMaps.js";
import characters from "../../public/characters.json";
import { seasonKey } from "./rating.js";

export const POOL_SIZE = 17;
export const MAP_POOL_SIZE = 6;
export const PICK_SECONDS = 45;
export const CHOICE_SECONDS = 60;
export const LEAVE_SECONDS = 60;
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

const RANKED_EXCLUDED = new Set(["deadpool"]);

const rankedHeroes = () =>
  [...new Set(testDecks.map((deck) => deck.heroId))]
    .filter((id) => !RANKED_EXCLUDED.has(id))
    .map((id) => getHero(id))
    .filter((hero) => hero && hero.image)
    .map((hero) => ({ id: hero.id, name: hero.name, image: hero.image }))
    .sort((a, b) => a.id.localeCompare(b.id));

const clean = (text) =>
  String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const eloIndex = (() => {
  const byImage = new Map();
  const byName = new Map();
  (characters.characters || []).forEach((item) => {
    if (!item.elo) return;
    if (item.image) byImage.set(item.image, item.elo);
    byName.set(clean(item.name), item.elo);
  });
  return (hero) =>
    byImage.get(hero.image) ?? byName.get(clean(hero.name)) ?? null;
})();

export const POOL_TIERS = [4, 5, 4, 4];

export const heroElo = (hero) => eloIndex(hero);

export const seasonPool = (season = seasonKey()) => {
  const random = seeded(`ranked-pool:${season}`);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const all = rankedHeroes();
  const rated = all
    .map((hero) => ({ ...hero, elo: eloIndex(hero) }))
    .filter((hero) => hero.elo)
    .sort((a, b) => b.elo - a.elo || a.id.localeCompare(b.id));
  if (rated.length < POOL_SIZE) return shuffle(all).slice(0, POOL_SIZE);
  const size = Math.ceil(rated.length / POOL_TIERS.length);
  const picks = POOL_TIERS.flatMap((count, index) =>
    shuffle(rated.slice(index * size, (index + 1) * size)).slice(0, count),
  );
  return shuffle(picks);
};

export const seasonMaps = (season = seasonKey()) => {
  const random = seeded(`ranked-maps:${season}`);
  const list = gameMaps
    .filter((map) => map.image && map.name)
    .filter((map) => !map.rankedFrom || map.rankedFrom <= season)
    .map((map) => ({ id: map.id, name: map.name, image: map.image }))
    .sort((a, b) => a.id.localeCompare(b.id));
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, MAP_POOL_SIZE);
};

export const deckForHero = (heroId) =>
  testDecks.find((deck) => deck.heroId === heroId) || null;

export const draftTurns = (first) => {
  const second = first === "p1" ? "p2" : "p1";
  return DRAFT_ORDER.map((count, index) => ({
    who: index % 2 === 0 ? first : second,
    count,
  }));
};

export const randomOf = (list) => list[Math.floor(Math.random() * list.length)];
