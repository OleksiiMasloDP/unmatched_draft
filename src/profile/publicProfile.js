const heroRows = (map) =>
  Object.entries(map || {})
    .map(([key, row]) => ({ key, played: row.played, wins: row.wins }))
    .sort((a, b) => b.played - a.played);

const kindData = (kind) => ({
  games: kind.games,
  wins: kind.wins,
  losses: kind.losses,
  dealt: kind.dealt,
  curStreak: kind.curStreak || 0,
  bestStreak: kind.bestStreak || 0,
  heroes: heroRows(kind.perHero),
});

const foeRows = (map) =>
  Object.values(map || {})
    .filter((row) => row.id)
    .map((row) => ({
      id: row.id,
      nick: row.nick,
      played: row.played,
      wins: row.wins,
    }))
    .sort((a, b) => b.played - a.played || b.wins - a.wins);

export const buildStatsData = (stats, league) => ({
  players: { ...kindData(stats.kinds.players), foes: foeRows(stats.foes) },
  modes: kindData(stats.kinds.modes),
  league: league
    ? {
        username: league.username,
        rating: league.rating,
        deviation: league.deviation,
        ratedMatches: league.ratedMatches,
        importedAt: league.importedAt,
        fighters: league.fighters,
      }
    : null,
});

export const buildCard = (profile, level, done, data) => ({
  frame: profile.frame,
  favHero: profile.favHero,
  cardHero: profile.cardHero || "",
  cardFrame: profile.cardFrame,
  cardEffect: profile.cardEffect,
  cardMotion: profile.cardMotion,
  showcase: profile.showcase,
  avatarImg: profile.avatarImg || "",
  bannerImg: profile.bannerImg || "",
  bannerStyle: profile.bannerStyle || "",
  cardImg: profile.cardImg || "",
  leaguePrimary: profile.leaguePrimary,
  leagueMerge: profile.leagueMerge,
  level,
  done,
  data: profile.showStats ? data : null,
});

export const leagueTotals = (league) =>
  league
    ? league.fighters.reduce(
        (sum, row) => ({
          games: sum.games + row.games,
          wins: sum.wins + row.wins,
          losses: sum.losses + row.losses,
        }),
        { games: 0, wins: 0, losses: 0 },
      )
    : { games: 0, wins: 0, losses: 0 };

export const mainTotals = (data, primary, merge) => {
  const own = {
    games: data.players.games + data.modes.games,
    wins: data.players.wins + data.modes.wins,
  };
  const league = leagueTotals(data.league);
  if (primary && data.league) return league;
  if (merge && data.league)
    return { games: own.games + league.games, wins: own.wins + league.wins };
  return own;
};
