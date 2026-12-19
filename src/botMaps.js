import { getHero } from "./gameDecks.js";

const HERO_NAMES = {
  "little-red": ["Little Red Riding Hood"],
  "dr-jill-trent": ["Jill Trent"],
  "ancient-leshen": ["Leshen"],
  shakespeare: ["William Shakespeare"],
  "oda-nobunaga": ["Oda Nabunaga"],
};

const MAP_NAMES = { "The White House": "White House" };

const namesOf = (heroId) => [
  getHero(heroId)?.name,
  ...(HERO_NAMES[heroId] || []),
];

export const mapMark = (rating, heroId) => {
  const names = namesOf(heroId);
  const listed = (list) => names.some((name) => (list || []).includes(name));
  if (listed(rating?.favoredBy)) return 1;
  if (listed(rating?.disfavoredBy)) return -1;
  return 0;
};

export const bestBotMaps = (maps, ratings, heroId, foeId) => {
  const byName = new Map(ratings.map((item) => [item.name, item]));
  const scored = maps.map((map) => {
    const rating = byName.get(MAP_NAMES[map.name] || map.name);
    return {
      map,
      score: mapMark(rating, heroId) - mapMark(rating, foeId),
    };
  });
  const top = Math.max(...scored.map((item) => item.score));
  return scored.filter((item) => item.score === top).map((item) => item.map);
};

let loading = null;

export const loadMapRatings = () => {
  loading ??= fetch(`${import.meta.env.BASE_URL}maps.json`)
    .then((response) => (response.ok ? response.json() : []))
    .catch(() => []);
  return loading;
};
