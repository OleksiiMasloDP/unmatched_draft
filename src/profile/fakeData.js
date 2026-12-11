import { authDemo } from "../cloud/client.js";

const KEY = "fakeData";

const readFlag = () => {
  if (!authDemo) return false;
  try {
    const param = new URLSearchParams(window.location.search).get("fakedata");
    if (param === "1") localStorage.setItem(KEY, "1");
    if (param === "0") localStorage.removeItem(KEY);
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

export const fakeData = readFlag();

const DAY = 86400000;

const foes = [
  { id: "demo-0", nick: "Kraken" },
  { id: "demo-1", nick: "NightFox" },
  { id: "demo-2", nick: "Valkyra" },
  { id: "demo-3", nick: "IronMoth" },
  { id: "demo-4", nick: "Sable" },
  { id: "demo-5", nick: "Rook" },
  { id: "demo-6", nick: "Marlowe" },
  { id: "missing-player", nick: "" },
];

const heroes = [
  "alice",
  "moon_knight",
  "black_panther",
  "bigfoot",
  "achilles",
  "bruce_lee",
  "beowulf",
  "blackbeard",
];

const maps = ["sherwood-forest", "soho", "mcminnville", "hells-kitchen", ""];

const onlinePattern = [1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0];
const draftPattern = [1, 0, 1, 1, 0, 1, 0];

const bump = (map, key, win) => {
  const row = map[key] || { played: 0, wins: 0 };
  row.played += 1;
  if (win) row.wins += 1;
  map[key] = row;
};

const kindOf = () => ({
  games: 0,
  wins: 0,
  losses: 0,
  dealt: 0,
  healed: 0,
  curStreak: 0,
  bestStreak: 0,
  perHero: {},
});

const monthsAgo = (count) => {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - count);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const fakeTiers = [
  ["p1", 1],
  ["p2", 2],
  ["p3", 3],
  ["top10", 7],
  ["top20", 14],
  ["top50", 38],
  ["top100", 81],
];

const fakeRating = () => ({
  season: monthsAgo(0),
  r: 1284,
  games: 9,
  wins: 6,
  cal: 10,
  peak: 1312,
  hist: Object.fromEntries(
    fakeTiers.map((_, index) => [
      monthsAgo(index + 1),
      { r: 1400 - index * 40, games: 20, wins: 12 },
    ]),
  ),
  badges: fakeTiers.map(([tier, place], index) => ({
    season: monthsAgo(index + 1),
    tier,
    place,
  })),
  checked: fakeTiers.map((_, index) => monthsAgo(index + 1)),
});

export const fakeMatchStats = () => {
  const now = Date.now();
  const rows = [];
  onlinePattern.forEach((win, index) => {
    const foe = foes[index % foes.length];
    rows.push({
      mode: "online",
      win: Boolean(win),
      hero: heroes[index % 4],
      enemy: heroes[(index * 3 + 2) % heroes.length],
      foeId: foe.id,
      foeNick: foe.nick,
      ranked: index % 3 !== 2,
      rDelta:
        index % 3 === 2 ? null : win ? 9 + (index % 14) : -(8 + (index % 11)),
      map: maps[index % maps.length],
      first: index % 3 === 0 ? null : index % 2 === 0,
      turns: 6 + ((index * 7) % 22),
      hpLeft: win ? 1 + ((index * 5) % 14) : 0,
      foeHpLeft: index % 4 === 3 ? null : win ? 0 : 1 + ((index * 3) % 9),
      dealt: 8 + ((index * 11) % 20),
      healed: (index * 3) % 7,
    });
  });
  draftPattern.forEach((win, index) => {
    rows.push({
      mode: "packDraft",
      win: Boolean(win),
      hero: heroes[(index + 4) % heroes.length],
      enemy: heroes[(index + 1) % heroes.length],
      foeId: "",
      foeNick: "",
      map: maps[(index + 2) % maps.length],
      first: index % 2 === 0,
      turns: 9 + index * 2,
      hpLeft: win ? 3 + index : 0,
      foeHpLeft: win ? 0 : 2 + index,
      dealt: 10 + index * 3,
      healed: index % 3,
    });
  });
  const order = [];
  const online = rows.filter((row) => row.mode === "online");
  const draft = rows.filter((row) => row.mode === "packDraft");
  while (online.length || draft.length) {
    if (online.length) order.push(online.shift());
    if (online.length) order.push(online.shift());
    if (draft.length) order.push(draft.shift());
  }

  const stats = {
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
    flawless: 3,
    comebacks: 2,
    quickWins: 4,
    marathons: 1,
    night: 1,
    bestDealt: 0,
    bestHealed: 0,
    runs: 9,
    runsWon: 2,
    runWins: 31,
    perHero: {},
    perMode: {},
    foes: {},
    kinds: { players: kindOf(), modes: kindOf() },
    modeHeroes: {},
    botGames: 12,
    rogueSplit: true,
    botSplit: true,
    xpBonus: 140,
    rating: fakeRating(),
    history: [],
  };

  [...order].reverse().forEach((row, index) => {
    const at = now - (order.length - index) * DAY * 0.7;
    const kind = stats.kinds[row.mode === "online" ? "players" : "modes"];
    stats.games += 1;
    stats[row.win ? "wins" : "losses"] += 1;
    stats.dealt += row.dealt;
    stats.healed += row.healed;
    stats.taken += 20 - row.hpLeft;
    stats.turns += row.turns;
    stats.curStreak = row.win ? stats.curStreak + 1 : 0;
    stats.bestStreak = Math.max(stats.bestStreak, stats.curStreak);
    stats.bestDealt = Math.max(stats.bestDealt, row.dealt);
    stats.bestHealed = Math.max(stats.bestHealed, row.healed);
    kind.games += 1;
    kind[row.win ? "wins" : "losses"] += 1;
    kind.dealt += row.dealt;
    kind.healed += row.healed;
    kind.curStreak = row.win ? kind.curStreak + 1 : 0;
    kind.bestStreak = Math.max(kind.bestStreak, kind.curStreak);
    bump(kind.perHero, row.hero, row.win);
    bump(stats.perHero, row.hero, row.win);
    bump(stats.perMode, row.mode, row.win);
    if (row.mode === "online") {
      stats.onlineGames += 1;
      if (row.win) stats.onlineWins += 1;
      if (row.foeId) {
        const have = stats.foes[row.foeId] || {
          id: row.foeId,
          nick: row.foeNick,
          played: 0,
          wins: 0,
        };
        have.played += 1;
        if (row.win) have.wins += 1;
        stats.foes[row.foeId] = have;
      }
    } else {
      if (!stats.modeHeroes.packDraft) stats.modeHeroes.packDraft = {};
      bump(stats.modeHeroes.packDraft, row.hero, row.win);
    }
    stats.history.unshift({ ...row, id: at, at: Math.round(at) });
  });
  return stats;
};

const rogueHeroes = [
  "ms-marvel",
  "spider-man",
  "tomoe-gozen",
  "winter-soldier",
  "doctor-strange",
  "blackbeard",
  "black-panther",
];

export const fakeRogueHistory = () => {
  const now = Date.now();
  return [3, 7, 1, 10, 4, 10, 2, 5, 0].map((wins, index) => ({
    hero: rogueHeroes[index % rogueHeroes.length],
    wins,
    victory: wins >= 10,
    deck: 12 + wins * 2,
    date: now - index * DAY * 1.5,
  }));
};

export const fakeLeague = () => ({
  username: "demo_league",
  rating: 1545,
  deviation: 153,
  ratedMatches: 5,
  importedAt: Date.now() - DAY * 3,
  fighters: [
    { name: "Alice", key: "alice", wins: 16, losses: 12, games: 28 },
    { name: "Achilles", key: "achilles", wins: 14, losses: 7, games: 21 },
    { name: "Bigfoot", key: "bigfoot", wins: 9, losses: 11, games: 20 },
    { name: "Unknown Fighter", key: "", wins: 3, losses: 2, games: 5 },
  ],
});

export const fakeChat = [
  { own: false, text: "gl hf!" },
  { own: true, text: "you too :)" },
  {
    own: false,
    text: "Wait, does the scheme let me move before or after the attack? I always forget how this one resolves.",
  },
  { own: true, text: "Before. Then you attack." },
  { own: false, text: "ok thx" },
  {
    own: false,
    text: "https://example.com/a-very-long-link-without-spaces-to-check-wrapping-in-the-chat-panel",
  },
];

export const fakeReplies = ["nice move", "hmm", "ok", "gg", "👍"];
