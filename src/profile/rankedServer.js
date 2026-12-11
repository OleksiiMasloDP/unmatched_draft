import { authDemo, cloudEnabled, getClient } from "../cloud/client.js";

export const serverRanked = cloudEnabled && !authDemo;

const call = async (name, args) => {
  const client = await getClient();
  if (!client) return null;
  const { data, error } = await client.rpc(name, args);
  if (error) throw error;
  return data;
};

const CLAIM_AFTER_MS = 190000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function reportRanked({ matchId, foeId, win, nick }) {
  const started = Date.now();
  let result = await call("report_ranked", {
    p_match: matchId,
    p_foe: foeId,
    p_win: win,
    p_nick: nick || "",
  });
  for (
    let step = 0;
    result && result.status === "pending" && step < 90;
    step++
  ) {
    await wait(3000);
    result =
      win && Date.now() - started > CLAIM_AFTER_MS
        ? await call("ranked_claim", { p_match: matchId })
        : await call("ranked_result", { p_match: matchId });
  }
  return result;
}

export async function voidRanked(matchId, foeId) {
  try {
    await call("ranked_void", { p_match: matchId, p_foe: foeId });
  } catch {
    return;
  }
}

export async function rankedToday(foeId) {
  try {
    return Number(await call("ranked_today", { p_foe: foeId })) || 0;
  } catch {
    return 0;
  }
}

export async function closeSeason() {
  try {
    await call("close_season", {});
  } catch {
    return;
  }
}

const toRating = (row) => ({
  season: row.season,
  r: row.r,
  games: row.games,
  wins: row.wins,
  cal: row.cal,
  peak: row.peak,
  hist: row.hist || {},
  badges: row.badges || [],
});

export async function loadRatingRows() {
  const client = await getClient();
  if (!client) return [];
  const { data, error } = await client
    .from("ratings")
    .select("user_id,nick,season,r,games,wins,cal,peak,hist,badges")
    .limit(5000);
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.user_id,
    nick: row.nick,
    rating: toRating(row),
  }));
}

export async function loadRatingOf(id) {
  const client = await getClient();
  if (!client) return null;
  const { data, error } = await client
    .from("ratings")
    .select("user_id,nick,season,r,games,wins,cal,peak,hist,badges")
    .eq("user_id", id)
    .maybeSingle();
  if (error || !data) return null;
  return toRating(data);
}
