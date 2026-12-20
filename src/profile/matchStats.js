import { reactive, ref, watch } from "vue";
import { user } from "../cloud/useAuth.js";
import { notifyChanged, registerSyncable } from "../cloud/sync.js";
import {
  CALIBRATION_GAMES,
  DAILY_PAIR_LIMIT,
  applyRated,
  emptyRating,
  rankedTodayWith,
  foeRatingOf,
  normalizeRating,
  rollSeason,
} from "./rating.js";
import { loadRatingOf, reportRanked, serverRanked } from "./rankedServer.js";
import { rememberAchievements } from "./achievements.js";
import { announceAchievements, seedAchievements } from "./achievementAlerts.js";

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
  botGames: 0,
  rogueSplit: true,
  botSplit: true,
  xpBonus: 0,
  achBest: {},
  rating: emptyRating(),
  history: [],
});

export const onlineXp = { win: 40, loss: 15 };

export const kindOfMode = (mode) =>
  mode === "online"
    ? "players"
    : mode === "packDraft" || mode === "roguelike"
      ? "modes"
      : null;

export const emptyKind = () => ({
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
      const kind = kinds[kindOfMode(mode) || "bots"];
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

const dropBotsFromStats = (target) => {
  const bots = target.kinds.bots;
  delete target.kinds.bots;
  if (target.botSplit) return;
  const sub = (key, value) => {
    target[key] = Math.max(0, (target[key] || 0) - (value || 0));
  };
  sub("games", bots.games);
  sub("wins", bots.wins);
  sub("losses", bots.losses);
  sub("dealt", bots.dealt);
  sub("healed", bots.healed);
  for (const [key, row] of Object.entries(bots.perHero || {})) {
    const have = target.perHero[key];
    if (!have) continue;
    have.played -= row.played;
    have.wins -= row.wins;
    if (have.played <= 0) delete target.perHero[key];
  }
  const botMode = (target.perMode || {}).bot;
  target.botGames = (target.botGames || 0) + (botMode ? botMode.played : 0);
  delete target.perMode.bot;
  target.history = (target.history || []).filter(
    (row) => kindOfMode(row.mode) !== null,
  );
  const kinds = Object.values(target.kinds);
  target.bestStreak = Math.max(0, ...kinds.map((kind) => kind.bestStreak || 0));
  const last = target.history[0];
  target.curStreak = last ? target.kinds[kindOfMode(last.mode)].curStreak : 0;
  target.botSplit = true;
};

const dropRogueFromStats = (target) => {
  if (target.rogueSplit) return;
  const rogue = (target.perMode || {}).roguelike;
  const heroes = (target.modeHeroes || {}).roguelike || {};
  const modes = target.kinds.modes;
  if (rogue) {
    modes.games = Math.max(0, modes.games - rogue.played);
    modes.wins = Math.max(0, modes.wins - rogue.wins);
    modes.losses = Math.max(0, modes.losses - (rogue.played - rogue.wins));
  }
  for (const [key, row] of Object.entries(heroes)) {
    const have = modes.perHero[key];
    if (!have) continue;
    have.played -= row.played;
    have.wins -= row.wins;
    if (have.played <= 0) delete modes.perHero[key];
  }
  delete target.perMode.roguelike;
  delete target.modeHeroes.roguelike;
  target.history = (target.history || []).filter(
    (row) => row.mode !== "roguelike",
  );
  target.rogueSplit = true;
};

const backfillFromHistory = (target) => {
  const history = target.history || [];
  if (!target.foes || !Object.keys(target.foes).length) {
    const foes = {};
    history.forEach((row) => {
      if (row.mode !== "online" || !row.foeId) return;
      const key = row.foeId;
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
  for (const kindName of ["players", "modes"]) {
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
  if (info.mode !== "online" || !info.foeId) return;
  const key = info.foeId;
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

const playedListeners = new Set();

export const onPlayed = (listener) => {
  playedListeners.add(listener);
  return () => playedListeners.delete(listener);
};

const loadFor = (account) => {
  loadedFor = account ? account.id : null;
  const saved = account ? read(account.id) : null;
  Object.assign(matchStats, empty(), saved || {});
  if (saved && !saved.rogueSplit) matchStats.rogueSplit = false;
  if (saved && !saved.botSplit) matchStats.botSplit = false;
  delete matchStats.owner;
  fillKinds(matchStats);
  dropRogueFromStats(matchStats);
  dropBotsFromStats(matchStats);
  backfillFromHistory(matchStats);
  matchStats.rating = normalizeRating(matchStats.rating);
  const rolled = rollSeason(matchStats.rating);
  seedAchievements(matchStats, loadedFor);
  if (account && saved && (rolled || !localStorage.getItem(STORE_KEY))) save();
};

watch(user, loadFor, { immediate: true });
watch(
  user,
  (account) => {
    if (account) refreshServerRating();
  },
  { immediate: true },
);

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
  rememberAchievements(matchStats);
  announceAchievements(matchStats, loadedFor);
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

export const lastRated = ref(null);

const rateOnline = (s, info, win) => {
  const xp = win ? onlineXp.win : onlineXp.loss;
  if (info.mode !== "online") return null;
  if (!info.ranked || !info.foeId || !info.matchId)
    return { ranked: false, xp };
  if (rankedTodayWith(s.history, info.foeId) >= DAILY_PAIR_LIMIT)
    return { ranked: false, limited: true, xp };
  if (serverRanked) return { ranked: true, pending: true, xp };
  rollSeason(s.rating);
  const foeR = foeRatingOf(info.foeRating);
  const before = s.rating.r;
  return {
    ...applyRated(s.rating, win, foeR, info.foeRating?.cal),
    ranked: true,
    xp,
    before,
    foeR,
  };
};

export async function refreshServerRating() {
  if (!serverRanked || !loadedFor) return;
  const owner = loadedFor;
  try {
    const remote = await loadRatingOf(owner);
    if (owner !== loadedFor) return;
    matchStats.rating = normalizeRating(remote || emptyRating());
    rollSeason(matchStats.rating);
    save();
  } catch {
    return;
  }
}

const settleServer = async (info, win, entryId, rated) => {
  const owner = loadedFor;
  let result = null;
  try {
    result = await reportRanked({
      matchId: info.matchId,
      foeId: info.foeId,
      win,
      nick: info.myNick,
    });
  } catch {
    result = null;
  }
  if (owner !== loadedFor) return;
  const status = result?.status || "error";
  const applied = status === "applied";
  const row = matchStats.history.find((item) => item.id === entryId);
  if (row) {
    row.rDelta = applied ? result.delta : null;
    row.ranked = applied || status === "pending";
    row.rStatus = status;
  }
  if (lastRated.value === rated)
    lastRated.value = applied
      ? {
          ...rated,
          pending: false,
          delta: result.delta,
          r: result.r,
          before: result.before,
          cal: Math.min(result.cal, CALIBRATION_GAMES),
          calibrating: result.cal < CALIBRATION_GAMES,
        }
      : { ...rated, pending: false, failed: status };
  save();
  await refreshServerRating();
};

export function recordMatch(info) {
  lastRated.value = null;
  if (!loadedFor) return false;
  playedListeners.forEach((listener) => listener(info));
  const win = Boolean(info.win);
  const s = matchStats;
  const kind = s.kinds[kindOfMode(info.mode)];
  if (!kind) {
    s.botGames = (s.botGames || 0) + 1;
    save();
    return true;
  }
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
  if (info.hero) bump(s.perHero, heroKeyOf(info.hero), win);
  bump(s.perMode, info.mode, win);
  kind.games += 1;
  if (win) kind.wins += 1;
  else kind.losses += 1;
  trackStreak(kind, win);
  trackFoe(s, info, win);
  const rated = rateOnline(s, info, win);
  lastRated.value = rated;
  const entryId = Date.now();
  kind.dealt += info.dealt;
  kind.healed += info.healed;
  if (info.hero) {
    bump(kind.perHero, heroKeyOf(info.hero), win);
    modeHeroes(s, info.mode, info.hero, win);
  }
  s.history.unshift({
    id: entryId,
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
    ranked: Boolean(rated && rated.ranked),
    forfeit: Boolean(info.forfeit),
    rDelta: rated && rated.ranked && !rated.pending ? rated.delta : null,
    matchId: info.matchId || "",
    dealt: info.dealt,
    healed: info.healed,
    at: Date.now(),
  });
  s.history.splice(historyLimit);
  save();
  if (rated && rated.pending) settleServer(info, win, entryId, rated);
  return true;
}

export function recordRun({ victory, wins }) {
  if (!loadedFor) return false;
  playedListeners.forEach((listener) => listener({ mode: "roguelike" }));
  const s = matchStats;
  s.runs += 1;
  if (victory) s.runsWon += 1;
  s.runWins += wins || 0;
  save();
  return true;
}

export const resetStats = () => {
  const rating = matchStats.rating;
  Object.assign(matchStats, empty(), { rating });
  fillKinds(matchStats);
  dropBotsFromStats(matchStats);
  backfillFromHistory(matchStats);
  save();
};

export const persistStats = () => save();
