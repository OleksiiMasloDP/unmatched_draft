import { ref, watch } from "vue";
import { cloudEnabled, getClient } from "../cloud/client.js";
import { user } from "../cloud/useAuth.js";
import {
  empty,
  emptyKind,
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
import { profile } from "./profileStore.js";
import { buildAchievements, levelOf } from "./achievements.js";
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
  card: visibleCard(row.card),
});

const visibleCard = (card) =>
  card && card.imagesHidden
    ? { ...card, avatarImg: "", bannerImg: "", cardImg: "" }
    : card || null;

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

export const blankRow = (id, { nick, avatar }) => {
  const stats = empty();
  stats.kinds = {
    players: emptyKind(),
    bots: emptyKind(),
    modes: emptyKind(),
  };
  const lvl = levelOf(stats, buildAchievements(stats));
  return {
    id,
    nick: nick || "Player",
    avatar: avatar || "sinbad",
    title: "newcomer",
    level: lvl.level,
    ach: 0,
    stats: summary(stats),
    rating: null,
    heroes: {},
    card: buildCard(
      { frame: "gold", cardFrame: "gold", showcase: [], showStats: true },
      lvl,
      [],
      buildStatsData(stats, null),
    ),
  };
};

export const board = ref([]);

export const ratingRows = ref([]);

async function checkPlates() {
  if (!user.value) return;
  if (serverRanked) {
    await closeSeason();
    await refreshServerRating();
    return;
  }
  if (awardPlates(matchStats.rating, board.value, user.value.id))
    persistStats();
}

async function loadRatings() {
  if (!serverRanked) {
    ratingRows.value = board.value;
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
  if (!cloudEnabled) {
    board.value = mine && mine.stats.games ? [mine] : [];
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
  if (!row || !cloudEnabled) return;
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
    if (!row.stats.games) {
      await client
        .from(TABLE)
        .upsert(
          { ...record, card: row.card },
          { onConflict: "user_id", ignoreDuplicates: true },
        );
      return;
    }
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
  if (!cloudEnabled) return null;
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
