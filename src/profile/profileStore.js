import { reactive, watch } from "vue";
import { user } from "../cloud/useAuth.js";
import { notifyChanged, registerSyncable } from "../cloud/sync.js";
import { portraitUrls } from "../components/authAssets.js";
import "./cardArt.css";
import "./avatarFrames.css";
import { artFrames } from "./cardArt.js";
import { libFrames } from "./libFrames/index.js";
import { migrateShowcase } from "./achievements.js";

const prefix = "profile:";
const MAIN_KEY = "unmatched_profile";
const IMG_KEY = "unmatched_profile_img";
const imageFields = ["avatarImg", "bannerImg", "cardImg"];

export const heroKeys = portraitUrls.map((url) =>
  url.split("/").pop().replace(".webp", ""),
);

export const heroName = (key) =>
  key
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export const heroImage = (key) =>
  portraitUrls[Math.max(0, heroKeys.indexOf(key))];

export const frames = [
  { id: "iron" },
  { id: "bronze" },
  { id: "silver" },
  { id: "gold" },
  { id: "ruby" },
  { id: "amethyst" },
  { id: "sapphire" },
  { id: "emerald" },
  { id: "frost" },
  { id: "flame" },
  { id: "toxic" },
  { id: "blood" },
  { id: "shadow" },
  { id: "sunset" },
  { id: "ocean" },
  { id: "neon" },
  { id: "aurora" },
  { id: "royal" },
];

export const titles = [
  { id: "newcomer", lvl: 1 },
  { id: "duelist", lvl: 3 },
  { id: "tactician", lvl: 6 },
  { id: "wanderer", lvl: 8 },
  { id: "warlord", lvl: 12 },
  { id: "legend", lvl: 18 },
];

export const cardFrames = [...libFrames, ...artFrames];

export const cardEffects = [
  { id: "none", lvl: 1 },
  { id: "shine", lvl: 1 },
  { id: "pulse", lvl: 1 },
  { id: "sparkles", lvl: 1 },
  { id: "snow", lvl: 1 },
  { id: "embers", lvl: 1 },
  { id: "rain", lvl: 1 },
  { id: "fireflies", lvl: 1 },
  { id: "confetti", lvl: 1 },
  { id: "lightning", lvl: 1 },
  { id: "aurora", lvl: 1 },
  { id: "fog", lvl: 1 },
  { id: "shock", lvl: 1 },
  { id: "scan", lvl: 1 },
  { id: "glitch", lvl: 1 },
  { id: "matrix", lvl: 1 },
  { id: "holo", lvl: 1 },
  { id: "tilt", lvl: 1 },
  { id: "bubbles", lvl: 1 },
  { id: "stars", lvl: 1 },
  { id: "petals", lvl: 1 },
  { id: "leaves", lvl: 1 },
  { id: "hearts", lvl: 1 },
  { id: "bats", lvl: 1 },
  { id: "ash", lvl: 1 },
  { id: "meteors", lvl: 1 },
  { id: "coins", lvl: 1 },
  { id: "runes", lvl: 1 },
  { id: "flames", lvl: 1 },
  { id: "ripple", lvl: 1 },
  { id: "rainbow", lvl: 1 },
  { id: "spotlight", lvl: 1 },
  { id: "sunrays", lvl: 1 },
  { id: "plasma", lvl: 1 },
  { id: "vignette", lvl: 1 },
  { id: "prism", lvl: 1 },
  { id: "static", lvl: 1 },
  { id: "feathers", lvl: 1 },
  { id: "lanterns", lvl: 1 },
  { id: "diamonds", lvl: 1 },
  { id: "pixels", lvl: 1 },
  { id: "orbit", lvl: 1 },
  { id: "neonpulse", lvl: 1 },
  { id: "waves", lvl: 1 },
  { id: "sparklers", lvl: 1 },
];

export const readImage = (file, { width, height }) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.max(width / img.width, height / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas
          .getContext("2d")
          .drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const defaults = (account) => ({
  nick: account && account.email ? account.email.split("@")[0] : "Player",
  avatar: "sinbad",
  frame: "gold",
  title: "newcomer",
  favHero: "sinbad",
  cardHero: "",
  showcase: ["win1", "heroes5", "run1"],
  avatarImg: "",
  bannerImg: "",
  bannerStyle: "midnight",
  cardImg: "",
  cardFrame: "art-filigree",
  callMe: [],
  cardEffect: "shine",
  cardMotion: true,
  showStats: true,
  showHistory: true,
  leaguePrimary: false,
  leagueMerge: false,
});

export const profile = reactive(defaults(null));

let loadedFor = null;
let loadedStr = "";

const readJson = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const ownedBy = (data, id) => (data && data.owner === id ? data : null);

function persist() {
  const main = { owner: loadedFor };
  const img = { owner: loadedFor };
  for (const key of Object.keys(profile)) {
    if (imageFields.includes(key)) img[key] = profile[key];
    else main[key] = profile[key];
  }
  try {
    localStorage.setItem(MAIN_KEY, JSON.stringify(main));
    localStorage.setItem(IMG_KEY, JSON.stringify(img));
    return true;
  } catch {
    return false;
  }
}

const load = (account) => {
  const base = defaults(account);
  loadedFor = account ? account.id : null;
  let saved = null;
  if (account) {
    const main = ownedBy(readJson(MAIN_KEY), account.id);
    const img = ownedBy(readJson(IMG_KEY), account.id);
    const legacy = !main ? readJson(prefix + account.id) : null;
    saved = { ...(legacy || {}), ...(main || {}), ...(img || {}) };
    delete saved.owner;
  }
  Object.assign(profile, base, saved || {});
  profile.showcase = migrateShowcase(profile.showcase);
  delete profile.cardArt;
  if (!cardFrames.some((item) => item.id === profile.cardFrame))
    profile.cardFrame = base.cardFrame;
  loadedStr = JSON.stringify(profile);
  if (account && !localStorage.getItem(MAIN_KEY)) persist();
};

watch(
  user,
  (account) => {
    load(account);
  },
  { immediate: true },
);

watch(
  profile,
  () => {
    if (!loadedFor) return;
    const current = JSON.stringify(profile);
    if (current === loadedStr) return;
    loadedStr = current;
    if (!persist()) return;
    notifyChanged("profile");
    notifyChanged("profileImages");
  },
  { deep: true },
);

const passRaw = (raw) => (raw ? JSON.parse(raw) : null);
const toRaw = (value) => (value == null ? null : JSON.stringify(value));

registerSyncable({
  name: "profile",
  docKey: "profile",
  storageKey: MAIN_KEY,
  toRemote: passRaw,
  fromRemote: toRaw,
  apply: () => load(user.value),
});

registerSyncable({
  name: "profileImages",
  docKey: "profileImages",
  storageKey: IMG_KEY,
  toRemote: passRaw,
  fromRemote: toRaw,
  apply: () => load(user.value),
});

const hash = (text) => {
  let value = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
};

const rng = (seed) => {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const modes = ["online", "packDraft"];

export const buildHistory = (id) => {
  const random = rng(hash(`history${id}`));
  const now = Date.now();
  return Array.from({ length: 28 }, (_, index) => {
    const hero = heroKeys[Math.floor(random() * heroKeys.length)];
    let enemy = heroKeys[Math.floor(random() * heroKeys.length)];
    if (enemy === hero) enemy = heroKeys[(heroKeys.indexOf(hero) + 1) % 18];
    return {
      id: index,
      hero,
      enemy,
      mode: modes[Math.floor(random() * modes.length)],
      win: random() < 0.58,
      turns: 6 + Math.floor(random() * 14),
      hpLeft: Math.floor(random() * 12),
      at: now - index * (3600000 * (3 + Math.floor(random() * 20))),
    };
  });
};

const achievementDefs = [
  { id: "firstBlood", icon: "crossedSwords", rarity: "common", goal: 1 },
  { id: "tenWins", icon: "trophy", rarity: "common", goal: 10 },
  { id: "fiftyWins", icon: "laurels", rarity: "rare", goal: 50 },
  { id: "voyager", icon: "treasureMap", rarity: "common", goal: 3 },
  { id: "roguelike", icon: "campfire", rarity: "rare", goal: 5 },
  { id: "bossSlayer", icon: "crownedSkull", rarity: "epic", goal: 3 },
  { id: "streak", icon: "boltSpellCast", rarity: "rare", goal: 5 },
  { id: "allHeroes", icon: "ninjaMask", rarity: "epic", goal: 18 },
  { id: "rich", icon: "coinsPile", rarity: "rare", goal: 500 },
  { id: "flawless", icon: "heartPlus", rarity: "epic", goal: 1 },
  { id: "bookworm", icon: "bookPile", rarity: "common", goal: 20 },
  { id: "sidekick", icon: "shakingHands", rarity: "rare", goal: 25 },
  { id: "nightOwl", icon: "ghost", rarity: "common", goal: 10 },
  { id: "unmatched", icon: "castle", rarity: "legendary", goal: 100 },
];

export const buildAchievements = (id) => {
  const random = rng(hash(`ach${id}`));
  return achievementDefs.map((def) => {
    const progress = Math.min(def.goal, Math.floor(random() * def.goal * 1.15));
    return {
      ...def,
      progress,
      done: progress >= def.goal,
    };
  });
};

export const buildStats = (id) => {
  const history = buildHistory(id);
  const random = rng(hash(`stats${id}`));
  const games = 90 + Math.floor(random() * 120);
  const wins = Math.floor(games * (0.5 + random() * 0.15));
  const perHero = heroKeys
    .slice(0, 10)
    .map((hero) => {
      const played = 3 + Math.floor(random() * 28);
      return {
        hero,
        played,
        wins: Math.floor(played * (0.35 + random() * 0.5)),
      };
    })
    .sort((a, b) => b.played - a.played);
  const perMode = modes.map((mode) => {
    const played = 4 + Math.floor(random() * 60);
    return { mode, played, wins: Math.floor(played * (0.4 + random() * 0.4)) };
  });
  return {
    games,
    wins,
    losses: games - wins,
    bestStreak: 3 + Math.floor(random() * 9),
    curStreak: history.findIndex((entry) => !entry.win),
    runs: 5 + Math.floor(random() * 25),
    runsWon: 1 + Math.floor(random() * 6),
    hours: 12 + Math.floor(random() * 90),
    damage: 1800 + Math.floor(random() * 6000),
    perHero,
    perMode,
  };
};

export const levelOf = (stats, achievements) => {
  const xp =
    stats.wins * 40 +
    stats.losses * 15 +
    achievements.filter((item) => item.done).length * 120;
  let level = 1;
  let need = 200;
  let left = xp;
  while (left >= need) {
    left -= need;
    level += 1;
    need = 200 + (level - 1) * 100;
  }
  return { level, xp: left, need, total: xp };
};
