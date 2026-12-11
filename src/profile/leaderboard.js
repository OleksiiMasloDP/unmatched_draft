import { ref, watch } from "vue";
import { authDemo, cloudEnabled, getClient } from "../cloud/client.js";
import { user } from "../cloud/useAuth.js";
import {
  matchStats,
  onStatsChange,
  persistStats,
  refreshServerRating,
} from "./matchStats.js";
import {
  closeSeason,
  loadRatingOf,
  loadRatingRows,
  serverRanked,
} from "./rankedServer.js";
import {
  awardPlates,
  isCalibrated,
  publicRating,
  seasonKey,
  standings,
} from "./rating.js";
import { fakeData } from "./fakeData.js";
import { profile, heroKeys } from "./profileStore.js";
import { achievementDefs, buildAchievements, levelOf } from "./achievements.js";
import { tabletop } from "./tabletop.js";
import { buildCard, buildStatsData } from "./publicProfile.js";

const TABLE = "leaderboard";
const COLUMNS = "user_id,nick,avatar,title,level,ach,stats,heroes";

const fromRow = (row) => ({
  id: row.user_id,
  nick: row.nick,
  avatar: row.avatar,
  title: row.title,
  level: row.level,
  ach: row.ach,
  stats: { ...summary(matchStats), ...row.stats },
  heroes: row.heroes || {},
  rating: serverRanked ? null : row.stats?.rating || null,
  card: row.card || null,
});

const pct = (stats) =>
  stats.games >= 10 ? Math.round((stats.wins / stats.games) * 100) : 0;

export const categories = [
  { id: "wins", icon: "trophy", value: (r) => r.stats.wins },
  { id: "games", icon: "crossedSwords", value: (r) => r.stats.games },
  { id: "winrate", icon: "scales", value: (r) => pct(r.stats), suffix: "%" },
  { id: "dealt", icon: "swordWound", value: (r) => r.stats.dealt },
  { id: "healed", icon: "firstAidKit", value: (r) => r.stats.healed },
  { id: "bestStreak", icon: "boltSpellCast", value: (r) => r.stats.bestStreak },
  { id: "bestDealt", icon: "punch", value: (r) => r.stats.bestDealt },
  { id: "flawless", icon: "padlock", value: (r) => r.stats.flawless },
  { id: "onlineWins", icon: "shakingHands", value: (r) => r.stats.onlineWins },
  { id: "runsWon", icon: "campfire", value: (r) => r.stats.runsWon },
  { id: "achievements", icon: "laurels", value: (r) => r.ach },
  { id: "level", icon: "crownedSkull", value: (r) => r.level },
  {
    id: "rating",
    icon: "laurels",
    value: (r) =>
      r.rating && isCalibrated(r.rating) && r.rating.season === seasonKey()
        ? r.rating.r
        : 0,
  },
  {
    id: "hero",
    icon: "ninjaMask",
    value: (r, hero) => r.heroes?.[hero]?.wins || 0,
  },
];

const summary = (stats) => ({
  games: stats.games,
  wins: stats.wins,
  losses: stats.losses,
  dealt: stats.dealt,
  healed: stats.healed,
  bestStreak: stats.bestStreak,
  bestDealt: stats.bestDealt,
  bestHealed: stats.bestHealed,
  flawless: stats.flawless,
  onlineWins: stats.onlineWins,
  runsWon: stats.runsWon,
  runs: stats.runs,
});

export const ownRow = () => {
  if (!user.value) return null;
  const done = buildAchievements(matchStats);
  const lvl = levelOf(matchStats, done);
  const card = buildCard(
    profile,
    lvl,
    done.filter((item) => item.done).map((item) => item.id),
    buildStatsData(matchStats, tabletop.current),
  );
  return {
    card,
    id: user.value.id,
    nick: profile.nick || "Player",
    avatar: profile.avatar,
    title: profile.title,
    level: lvl.level,
    ach: done.filter((item) => item.done).length,
    stats: summary(matchStats),
    rating: JSON.parse(JSON.stringify(publicRating(matchStats.rating))),
    heroes: JSON.parse(JSON.stringify(matchStats.perHero)),
  };
};

const names = [
  "Kraken",
  "NightFox",
  "Valkyra",
  "IronMoth",
  "Sable",
  "Rook",
  "Marlowe",
  "Ember",
  "Quill",
  "Brandt",
  "Nyx",
  "Tatsu",
  "Odette",
  "Hex",
  "Mirage",
  "Bishop",
  "Cinder",
  "Lynx",
  "Orion",
  "Wraith",
  "Zephyr",
  "Pike",
  "Raven",
  "Dagger",
];

const rngOf = (seed) => {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const demoCard = (index, stats, heroes, level) => ({
  bio: "",
  frame: "gold",
  banner: "dusk",
  favHero: heroKeys[index % heroKeys.length],
  cardFrame: "art-filigree",
  cardEffect: "shine",
  showcase: [],
  leaguePrimary: false,
  leagueMerge: false,
  level: { level, xp: 80, need: 200 + (level - 1) * 100 },
  done: [],
  data: {
    players: {
      games: stats.games,
      wins: stats.wins,
      losses: stats.losses,
      dealt: stats.dealt,
      heroes: Object.entries(heroes).map(([key, row]) => ({
        key,
        played: row.played,
        wins: row.wins,
      })),
    },
    modes: {
      games: 0,
      wins: 0,
      losses: 0,
      dealt: 0,
      heroes: [],
      runs: stats.runs,
      runsWon: stats.runsWon,
      sub: {
        packDraft: { played: 0, wins: 0, heroes: [] },
        roguelike: { played: 0, wins: 0, heroes: [] },
      },
    },
    league: null,
  },
});

const demoRows = () =>
  names.map((nick, index) => {
    const random = rngOf(index * 7919 + 13);
    const games = 12 + Math.floor(random() * 260);
    const wins = Math.floor(games * (0.3 + random() * 0.45));
    const heroes = {};
    let left = games;
    heroKeys.slice(0, 12).forEach((hero) => {
      const played = Math.min(left, Math.floor(random() * (games / 4)));
      left -= played;
      if (played)
        heroes[hero] = { played, wins: Math.floor(played * random()) };
    });
    const stats = {
      games,
      wins,
      losses: games - wins,
      dealt: Math.floor(games * (9 + random() * 14)),
      healed: Math.floor(games * (2 + random() * 9)),
      bestStreak: 2 + Math.floor(random() * 11),
      bestDealt: 12 + Math.floor(random() * 30),
      bestHealed: 6 + Math.floor(random() * 16),
      flawless: Math.floor(random() * 9),
      onlineWins: Math.floor(wins * random() * 0.6),
      runsWon: Math.floor(random() * 12),
      runs: 10 + Math.floor(random() * 30),
    };
    const prev = (() => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - 1);
      return seasonKey(date.getTime());
    })();
    const rating = {
      season: seasonKey(),
      r: 820 + Math.floor(random() * 700),
      games: 6 + (index % 9) * 3,
      wins: 3 + (index % 9),
      cal: 10,
      peak: 0,
      hist: {
        [prev]: { r: 800 + Math.floor(random() * 700), games: 12, wins: 6 },
      },
      badges: [],
    };
    return {
      id: `demo-${index}`,
      nick,
      rating,
      avatar: heroKeys[index % heroKeys.length],
      title: "duelist",
      level: 1 + Math.floor(wins / 8),
      ach: Math.min(achievementDefs.length, Math.floor(wins / 3)),
      stats,
      heroes,
      card: demoCard(index, stats, heroes, 1 + Math.floor(wins / 8)),
    };
  });

export const board = ref([]);

export const ratingRows = ref([]);

async function checkPlates() {
  if (!user.value || fakeData) return;
  if (serverRanked) {
    await closeSeason();
    await refreshServerRating();
    return;
  }
  if (awardPlates(matchStats.rating, board.value, user.value.id))
    persistStats();
}

const extraNames = [
  "Ash",
  "Bolt",
  "Crow",
  "Dune",
  "Echo",
  "Frost",
  "Gale",
  "Haze",
  "Iris",
  "Jinx",
  "Knot",
  "Lark",
];

const demoRatingRows = () =>
  Array.from({ length: 236 }, (_, index) => {
    const random = rngOf(index * 104729 + 7);
    const games = 1 + Math.floor(random() * 40);
    const wins = Math.floor(games * (0.25 + random() * 0.5));
    return {
      id: `demo-x-${index}`,
      nick: `${extraNames[index % extraNames.length]}${100 + index}`,
      avatar: heroKeys[(index * 7) % heroKeys.length],
      rating: {
        season: seasonKey(),
        r: 700 + Math.floor(random() * 650),
        games,
        wins,
        cal: random() < 0.85 ? 10 : Math.floor(random() * 10),
        peak: 0,
        hist: {},
        badges: [],
      },
    };
  });

async function loadRatings() {
  if (!serverRanked) {
    ratingRows.value = fakeData
      ? [...board.value, ...demoRatingRows()]
      : board.value;
    return;
  }
  try {
    const rows = await loadRatingRows();
    const avatars = new Map(board.value.map((row) => [row.id, row.avatar]));
    ratingRows.value = rows.map((row) => ({
      ...row,
      avatar: avatars.get(row.id) || "",
    }));
    const byId = new Map(rows.map((row) => [row.id, row.rating]));
    board.value = board.value.map((row) => ({
      ...row,
      rating: byId.get(row.id) || null,
    }));
  } catch {
    ratingRows.value = [];
  }
}

export const seasonBoard = (season = seasonKey()) =>
  standings(ratingRows.value, season);
export const boardState = ref("idle");

export async function loadBoard() {
  boardState.value = "loading";
  const mine = ownRow();
  if (authDemo || !cloudEnabled) {
    board.value = [...demoRows(), ...(mine ? [mine] : [])];
    await loadRatings();
    boardState.value = "ready";
    checkPlates();
    return;
  }
  try {
    const client = await getClient();
    const { data, error } = await client
      .from(TABLE)
      .select(COLUMNS)
      .order("level", { ascending: false })
      .limit(500);
    if (error) throw error;
    const list = data;
    const rows = list.map(fromRow);
    const others = mine ? rows.filter((row) => row.id !== mine.id) : rows;
    board.value = mine && mine.stats.games ? [...others, mine] : others;
    await loadRatings();
    boardState.value = "ready";
    checkPlates();
  } catch {
    board.value = mine && mine.stats.games ? [mine] : [];
    boardState.value = "error";
  }
}

let pushTimer = null;

async function pushNow() {
  const row = ownRow();
  if (!row || !row.stats.games || authDemo || !cloudEnabled) return;
  try {
    const client = await getClient();
    const record = {
      user_id: row.id,
      nick: row.nick,
      avatar: row.avatar,
      title: row.title,
      level: row.level,
      ach: row.ach,
      stats: serverRanked ? row.stats : { ...row.stats, rating: row.rating },
      heroes: row.heroes,
      updated_at: new Date().toISOString(),
    };
    const { error } = await client
      .from(TABLE)
      .upsert({ ...record, card: row.card });
    if (error) await client.from(TABLE).upsert(record);
  } catch {
    return;
  }
}

const schedulePush = () => {
  clearTimeout(pushTimer);
  pushTimer = setTimeout(pushNow, 2000);
};

onStatsChange(schedulePush);

export async function loadPlayer(id) {
  const mine = ownRow();
  if (mine && mine.id === id) return mine;
  if (authDemo || !cloudEnabled) {
    if (id.startsWith("demo-x-")) {
      const extra = demoRatingRows().find((row) => row.id === id);
      const base = demoRows()[Number(id.slice(7)) % names.length];
      return extra ? { ...base, ...extra, card: base.card } : null;
    }
    return demoRows().find((row) => row.id === id) || null;
  }
  try {
    const client = await getClient();
    let result = await client
      .from(TABLE)
      .select(`${COLUMNS},card`)
      .eq("user_id", id)
      .maybeSingle();
    if (result.error)
      result = await client
        .from(TABLE)
        .select(COLUMNS)
        .eq("user_id", id)
        .maybeSingle();
    if (!result.data) return null;
    const found = fromRow(result.data);
    if (serverRanked) found.rating = await loadRatingOf(id);
    return found;
  } catch {
    return null;
  }
}
watch(
  () => (user.value ? JSON.stringify(ownRow()) : ""),
  (value) => {
    if (value) schedulePush();
  },
);
