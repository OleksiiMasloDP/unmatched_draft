import { reactive, watch } from "vue";
import { user } from "../cloud/useAuth.js";
import { notifyChanged, registerSyncable } from "../cloud/sync.js";

const prefix = "matchstats:";
const STORE_KEY = "unmatched_matchstats";
const historyLimit = 60;

export const empty = () => ({
  games: 0,
  wins: 0,
  losses: 0,
  dealt: 0,
  healed: 0,
  taken: 0,
  turns: 0,
  curStreak: 0,
  bestStreak: 0,
  onlineGames: 0,
  onlineWins: 0,
  flawless: 0,
  comebacks: 0,
  quickWins: 0,
  marathons: 0,
  night: 0,
  bestDealt: 0,
  bestHealed: 0,
  runs: 0,
  runsWon: 0,
  runWins: 0,
  perHero: {},
  perMode: {},
  foes: {},
  kinds: {},
  modeHeroes: {},
  history: [],
});

export const kindOfMode = (mode) =>
  mode === "online"
    ? "players"
    : mode === "packDraft" || mode === "roguelike"
      ? "modes"
      : "bots";

const emptyKind = () => ({
  games: 0,
  wins: 0,
  losses: 0,
  dealt: 0,
  healed: 0,
  curStreak: 0,
  bestStreak: 0,
  perHero: {},
});

const fillKinds = (target) => {
  const kinds = target.kinds || {};
  const fresh = !target.kinds || !Object.keys(target.kinds).length;
  for (const key of ["players", "bots", "modes"])
    kinds[key] = { ...emptyKind(), ...(kinds[key] || {}) };
  if (fresh) {
    for (const [mode, row] of Object.entries(target.perMode || {})) {
      const kind = kinds[kindOfMode(mode)];
      kind.games += row.played;
      kind.wins += row.wins;
      kind.losses += row.played - row.wins;
    }
    if (!target.onlineGames) {
      kinds.bots.perHero = JSON.parse(JSON.stringify(target.perHero || {}));
      kinds.bots.dealt = target.dealt || 0;
      kinds.bots.healed = target.healed || 0;
    }
  }
  target.kinds = kinds;
};

const backfillFromHistory = (target) => {
  const history = target.history || [];
  if (!target.foes || !Object.keys(target.foes).length) {
    const foes = {};
    history.forEach((row) => {
      if (row.mode !== "online" || !(row.foeId || row.foeNick)) return;
      const key = row.foeId || "n:" + row.foeNick;
      const have = foes[key] || {
        id: row.foeId || "",
        nick: row.foeNick || "",
        played: 0,
        wins: 0,
      };
      have.played += 1;
      if (row.win) have.wins += 1;
      foes[key] = have;
    });
    target.foes = foes;
  }
  for (const kindName of ["players", "bots", "modes"]) {
    const kind = target.kinds[kindName];
    if (kind.bestStreak || kind.curStreak) continue;
    const rows = history.filter((row) => kindOfMode(row.mode) === kindName);
    let running = 0;
    let best = 0;
    [...rows].reverse().forEach((row) => {
      running = row.win ? running + 1 : 0;
      best = Math.max(best, running);
    });
    kind.curStreak = running;
    kind.bestStreak = best;
  }
};

const trackFoe = (s, info, win) => {
  if (info.mode !== "online" || !(info.foeId || info.foeNick)) return;
  const key = info.foeId || "n:" + info.foeNick;
  const have = s.foes[key] || {
    id: info.foeId || "",
    nick: info.foeNick || "",
    played: 0,
    wins: 0,
  };
  have.played += 1;
  if (win) have.wins += 1;
  if (info.foeNick) have.nick = info.foeNick;
  s.foes[key] = have;
  const keys = Object.keys(s.foes);
  if (keys.length > 80) {
    keys
      .sort((a, b) => s.foes[b].played - s.foes[a].played)
      .slice(60)
      .forEach((drop) => delete s.foes[drop]);
  }
};

const trackStreak = (kind, win) => {
  kind.curStreak = win ? (kind.curStreak || 0) + 1 : 0;
  kind.bestStreak = Math.max(kind.bestStreak || 0, kind.curStreak);
};

export const matchStats = reactive(empty());

let loadedFor = null;

const read = (id) => {
  try {
    const current = JSON.parse(localStorage.getItem(STORE_KEY));
    if (current && current.owner === id) return current;
    return JSON.parse(localStorage.getItem(prefix + id));
  } catch {
    return null;
  }
};

const listeners = new Set();

export const onStatsChange = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const loadFor = (account) => {
  loadedFor = account ? account.id : null;
  const saved = account ? read(account.id) : null;
  Object.assign(matchStats, empty(), saved || {});
  delete matchStats.owner;
  fillKinds(matchStats);
  backfillFromHistory(matchStats);
  if (account && saved && !localStorage.getItem(STORE_KEY)) save();
};

watch(user, loadFor, { immediate: true });

registerSyncable({
  name: "matchStats",
  docKey: "matchStats",
  storageKey: STORE_KEY,
  toRemote: (raw) => (raw ? JSON.parse(raw) : null),
  fromRemote: (value) => (value == null ? null : JSON.stringify(value)),
  apply: () => loadFor(user.value),
});

function save() {
  if (!loadedFor) return;
  try {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ ...matchStats, owner: loadedFor }),
    );
  } catch {
    return;
  }
  notifyChanged("matchStats");
  listeners.forEach((listener) => listener());
}

export const heroKeyOf = (id) => String(id || "").replace(/-/g, "_");

const bump = (map, key, win) => {
  const row = map[key] || { played: 0, wins: 0 };
  row.played += 1;
  if (win) row.wins += 1;
  map[key] = row;
};

const modeHeroes = (s, mode, hero, win) => {
  if (mode !== "packDraft" && mode !== "roguelike") return;
  if (!s.modeHeroes[mode]) s.modeHeroes[mode] = {};
  bump(s.modeHeroes[mode], heroKeyOf(hero), win);
};

export function recordMatch(info) {
  if (!loadedFor) return false;
  const win = Boolean(info.win);
  const s = matchStats;
  s.games += 1;
  if (win) s.wins += 1;
  else s.losses += 1;
  s.dealt += info.dealt;
  s.healed += info.healed;
  s.taken += info.taken;
  s.turns += info.turns;
  s.curStreak = win ? s.curStreak + 1 : 0;
  s.bestStreak = Math.max(s.bestStreak, s.curStreak);
  s.bestDealt = Math.max(s.bestDealt, info.dealt);
  s.bestHealed = Math.max(s.bestHealed, info.healed);
  if (info.mode === "online") {
    s.onlineGames += 1;
    if (win) s.onlineWins += 1;
  }
  if (win && info.taken === 0) s.flawless += 1;
  if (win && info.hpLeft > 0 && info.hpLeft <= 2) s.comebacks += 1;
  if (win && info.turns <= 8) s.quickWins += 1;
  if (info.turns >= 25) s.marathons += 1;
  const hour = new Date().getHours();
  if (hour < 5) s.night += 1;
  bump(s.perHero, heroKeyOf(info.hero), win);
  bump(s.perMode, info.mode, win);
  const kind = s.kinds[kindOfMode(info.mode)];
  kind.games += 1;
  if (win) kind.wins += 1;
  else kind.losses += 1;
  trackStreak(kind, win);
  trackFoe(s, info, win);
  kind.dealt += info.dealt;
  kind.healed += info.healed;
  bump(kind.perHero, heroKeyOf(info.hero), win);
  modeHeroes(s, info.mode, info.hero, win);
  s.history.unshift({
    id: Date.now(),
    hero: heroKeyOf(info.hero),
    enemy: heroKeyOf(info.enemy),
    mode: info.mode,
    win,
    turns: info.turns,
    hpLeft: info.hpLeft,
    foeHpLeft: info.foeHpLeft ?? null,
    map: info.map || "",
    first: typeof info.first === "boolean" ? info.first : null,
    foeId: info.foeId || "",
    foeNick: info.foeNick || "",
    dealt: info.dealt,
    healed: info.healed,
    at: Date.now(),
  });
  s.history.splice(historyLimit);
  save();
  return true;
}

export function recordRun({ hero, wins, victory }) {
  if (!loadedFor) return false;
  const s = matchStats;
  s.runs += 1;
  if (victory) s.runsWon += 1;
  s.runWins += wins || 0;
  bump(s.perMode, "roguelike", victory);
  const kind = s.kinds.modes;
  kind.games += 1;
  if (victory) kind.wins += 1;
  else kind.losses += 1;
  trackStreak(kind, Boolean(victory));
  bump(kind.perHero, heroKeyOf(hero), victory);
  modeHeroes(s, "roguelike", hero, victory);
  s.history.unshift({
    id: Date.now(),
    hero: heroKeyOf(hero),
    enemy: "",
    mode: "roguelike",
    win: Boolean(victory),
    turns: wins || 0,
    hpLeft: 0,
    dealt: 0,
    healed: 0,
    at: Date.now(),
  });
  s.history.splice(historyLimit);
  save();
  return true;
}

export const resetStats = () => {
  Object.assign(matchStats, empty());
  fillKinds(matchStats);
  backfillFromHistory(matchStats);
  save();
};
