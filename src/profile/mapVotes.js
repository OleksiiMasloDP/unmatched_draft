import { reactive } from "vue";

const KEY = "mapVotes_v1";

export const marks = ["good", "neutral", "bad", "unknown"];

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

export const mapVotes = reactive(read());

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(mapVotes));
  } catch {
    return;
  }
};

export const baseMark = (map, hero) => {
  if ((map.favoredBy || []).includes(hero)) return "good";
  if ((map.disfavoredBy || []).includes(hero)) return "bad";
  if ((map.neutralTo || []).includes(hero)) return "neutral";
  return "unknown";
};

export const getMark = (map, hero) =>
  mapVotes[hero]?.[map.name] ?? baseMark(map, hero);

export const setMark = (map, hero, mark) => {
  if (!mapVotes[hero]) mapVotes[hero] = {};
  mapVotes[hero][map.name] = mark;
  save();
};

export const resetHero = (hero) => {
  delete mapVotes[hero];
  save();
};

export const editedCount = (hero) => Object.keys(mapVotes[hero] || {}).length;

export const exportRows = (maps) =>
  Object.keys(mapVotes)
    .filter((hero) => editedCount(hero))
    .sort((a, b) => a.localeCompare(b))
    .map((hero) => {
      const row = { hero, good: [], neutral: [], bad: [], unknown: [] };
      for (const map of maps) row[getMark(map, hero)].push(map.name);
      row.changed = Object.keys(mapVotes[hero]).sort();
      return row;
    });
