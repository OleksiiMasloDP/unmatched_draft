import { reactive } from "vue";
import { buildAchievements } from "./achievements.js";

export const achievementQueue = reactive([]);

const keyOf = (owner) => `achSeen:${owner}`;

const readSeen = (owner) => {
  try {
    const raw = localStorage.getItem(keyOf(owner));
    return raw ? new Set(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

const writeSeen = (owner, ids) => {
  try {
    localStorage.setItem(keyOf(owner), JSON.stringify([...ids]));
  } catch {
    return;
  }
};

const doneIds = (stats) =>
  buildAchievements(stats)
    .filter((item) => item.done)
    .map((item) => item.id);

export const seedAchievements = (stats, owner) => {
  if (!owner) return;
  const seen = readSeen(owner) || new Set();
  doneIds(stats).forEach((id) => seen.add(id));
  writeSeen(owner, seen);
};

export const announceAchievements = (stats, owner) => {
  if (!owner) return;
  const seen = readSeen(owner);
  const list = buildAchievements(stats).filter((item) => item.done);
  if (!seen) {
    writeSeen(
      owner,
      list.map((item) => item.id),
    );
    return;
  }
  const fresh = list.filter((item) => !seen.has(item.id));
  if (!fresh.length) return;
  fresh.forEach((item) => seen.add(item.id));
  writeSeen(owner, seen);
  achievementQueue.push(...fresh);
};

export const dismissAchievement = () => {
  achievementQueue.shift();
};
