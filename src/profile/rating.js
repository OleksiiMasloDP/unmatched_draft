export const BASE_RATING = 1000;
export const CALIBRATION_GAMES = 10;
export const SEASON_MIN_GAMES = 5;
export const MIN_RATING = 100;
const HIST_LIMIT = 24;

export const PODIUM_FIELD = 4;

export const plateTiers = [
  { id: "p1", upTo: 1, field: PODIUM_FIELD },
  { id: "p2", upTo: 2, field: PODIUM_FIELD },
  { id: "p3", upTo: 3, field: PODIUM_FIELD },
  { id: "top10", upTo: 10, field: 20 },
  { id: "top20", upTo: 20, field: 40 },
  { id: "top50", upTo: 50, field: 100 },
  { id: "top100", upTo: 100, field: 200 },
];

export const tierOf = (place, field) =>
  place > 0
    ? plateTiers.find((tier) => place <= tier.upTo && field >= tier.field)
        ?.id || ""
    : "";

export const openTiers = (field) =>
  plateTiers.filter((tier) => field >= tier.field).map((tier) => tier.id);

export const SEASON_ZONE = "Europe/Kiev";
export const DAILY_PAIR_LIMIT = 3;

const zoneFormat = (() => {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: SEASON_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return null;
  }
})();

const zoneParts = (time) => {
  const date = new Date(time);
  if (!zoneFormat)
    return {
      year: String(date.getUTCFullYear()),
      month: String(date.getUTCMonth() + 1).padStart(2, "0"),
      day: String(date.getUTCDate()).padStart(2, "0"),
    };
  return Object.fromEntries(
    zoneFormat
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
};

export const seasonKey = (time = Date.now()) => {
  const parts = zoneParts(time);
  return `${parts.year}-${parts.month}`;
};

export const dayKey = (time = Date.now()) => {
  const parts = zoneParts(time);
  return `${parts.year}-${parts.month}-${parts.day}`;
};

export const prevSeasonKey = (time = Date.now()) => {
  const [year, month] = seasonKey(time).split("-").map(Number);
  return month === 1
    ? `${year - 1}-12`
    : `${year}-${String(month - 1).padStart(2, "0")}`;
};

export const rankedTodayWith = (history, foeId, now = Date.now()) => {
  const today = dayKey(now);
  return (history || []).filter(
    (row) =>
      row.ranked &&
      row.foeId === foeId &&
      row.rDelta != null &&
      dayKey(row.at) === today,
  ).length;
};

export const emptyRating = () => ({
  season: seasonKey(),
  r: BASE_RATING,
  games: 0,
  wins: 0,
  cal: 0,
  peak: 0,
  hist: {},
  badges: [],
  checked: [],
});

export const isCalibrated = (rating) =>
  Boolean(rating) && (rating.cal || 0) >= CALIBRATION_GAMES;

const num = (value, fallback) =>
  Number.isFinite(Number(value)) ? Number(value) : fallback;

export const normalizeRating = (raw) => {
  const base = emptyRating();
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base,
    season: typeof raw.season === "string" ? raw.season : base.season,
    r: num(raw.r, BASE_RATING),
    games: num(raw.games, 0),
    wins: num(raw.wins, 0),
    cal: num(raw.cal, 0),
    peak: num(raw.peak, 0),
    hist: raw.hist && typeof raw.hist === "object" ? { ...raw.hist } : {},
    badges: Array.isArray(raw.badges) ? [...raw.badges] : [],
    checked: Array.isArray(raw.checked) ? [...raw.checked] : [],
  };
};

export const rollSeason = (rating, now = Date.now()) => {
  const current = seasonKey(now);
  if (rating.season === current) return false;
  if (rating.games > 0 && isCalibrated(rating))
    rating.hist[rating.season] = {
      r: rating.r,
      games: rating.games,
      wins: rating.wins,
    };
  const keys = Object.keys(rating.hist).sort();
  keys.slice(0, Math.max(0, keys.length - HIST_LIMIT)).forEach((key) => {
    delete rating.hist[key];
  });
  if (isCalibrated(rating))
    rating.r = Math.round(BASE_RATING + (rating.r - BASE_RATING) / 2);
  rating.season = current;
  rating.games = 0;
  rating.wins = 0;
  return true;
};

export const expectedScore = (mine, theirs) =>
  1 / (1 + 10 ** ((theirs - mine) / 400));

export const foeRatingOf = (foe) => {
  const value = Number(foe?.r);
  return Number.isFinite(value) && value > 0 ? value : BASE_RATING;
};

export const kFactor = (rating) => (isCalibrated(rating) ? 24 : 64);

const foeCalibrated = (foeCal) =>
  !Number.isFinite(Number(foeCal)) || Number(foeCal) >= CALIBRATION_GAMES;

const lossScale = (rating, foeCal) =>
  isCalibrated(rating) && !foeCalibrated(foeCal) ? 0.5 : 1;

export const stakeFor = (rating, foeRating, foeCal) => {
  const mine = normalizeRating(rating);
  const k = kFactor(mine);
  const expected = expectedScore(mine.r, foeRating);
  return {
    win: Math.round(k * (1 - expected)),
    loss: Math.round(k * expected * lossScale(mine, foeCal)),
  };
};

export const applyRated = (rating, win, foeRating, foeCal) => {
  const before = rating.r;
  const calibrating = !isCalibrated(rating);
  const k = calibrating ? 64 : 24;
  const expected = expectedScore(before, foeRating);
  const delta = win
    ? Math.round(k * (1 - expected))
    : -Math.round(k * expected * lossScale(rating, foeCal));
  rating.r = Math.max(MIN_RATING, before + delta);
  rating.games += 1;
  if (win) rating.wins += 1;
  if (calibrating) rating.cal = (rating.cal || 0) + 1;
  if (isCalibrated(rating)) rating.peak = Math.max(rating.peak || 0, rating.r);
  return {
    delta: rating.r - before,
    r: rating.r,
    calibrating: !isCalibrated(rating),
    justCalibrated: calibrating && isCalibrated(rating),
    cal: Math.min(rating.cal, CALIBRATION_GAMES),
  };
};

const entryFor = (rating, season) => {
  if (!rating || typeof rating !== "object") return null;
  if (rating.season === season)
    return isCalibrated(rating)
      ? { r: rating.r, games: rating.games, wins: rating.wins }
      : null;
  return rating.hist?.[season] || null;
};

export const standings = (rows, season) =>
  rows
    .map((row) => ({ row, entry: entryFor(row.rating, season) }))
    .filter(
      ({ entry }) =>
        entry && Number(entry.games) >= SEASON_MIN_GAMES && entry.r > 0,
    )
    .sort(
      (a, b) =>
        b.entry.r - a.entry.r ||
        b.entry.games - a.entry.games ||
        String(a.row.nick).localeCompare(String(b.row.nick)),
    )
    .map(({ row, entry }, index) => ({ ...row, entry, place: index + 1 }));

export const placeIn = (rows, season, id) =>
  standings(rows, season).find((row) => row.id === id)?.place || 0;

export const awardPlates = (rating, rows, id, now = Date.now()) => {
  const current = seasonKey(now);
  let changed = false;
  Object.keys(rating.hist || {})
    .filter((season) => season < current && !rating.checked.includes(season))
    .forEach((season) => {
      const table = standings(rows, season);
      const place = table.find((row) => row.id === id)?.place || 0;
      const tier = tierOf(place, table.length);
      if (tier && !rating.badges.some((badge) => badge.season === season))
        rating.badges.push({ season, tier, place, field: table.length });
      rating.checked.push(season);
      changed = true;
    });
  if (changed) rating.badges.sort((a, b) => (a.season < b.season ? 1 : -1));
  return changed;
};

export const publicRating = (rating) => ({
  season: rating.season,
  r: rating.r,
  games: rating.games,
  wins: rating.wins,
  cal: rating.cal,
  peak: rating.peak,
  hist: rating.hist,
  badges: rating.badges,
});
