import { achievementPool, poolCats } from "./achievementPool";
import { achievementIdeas } from "./achievementIdeas";
import { savedPicks } from "./achievementPicks";
import { portraitUrls } from "../components/authAssets.js";

const titleNames = {
  win1: { en: "Initiate", ua: "Посвячений" },
  winRanked1: { en: "Rated Debutant", ua: "Рейтинговий дебютант" },
  winForfeit: { en: "Fearsome", ua: "Грізний" },
  game1: { en: "Arena Newcomer", ua: "Новачок арени" },
  loss10: { en: "Student", ua: "Учень" },
  loss100: { en: "Unbreakable", ua: "Незламний" },
  dayGames5: { en: "Regular", ua: "Завсідник" },
  dayGames15: { en: "Sleepless", ua: "Безсонний" },
  rematch: { en: "Relentless", ua: "Невгамовний" },
  revenge: { en: "Avenger", ua: "Месник" },
  streak3: { en: "Hat-Tricker", ua: "Автор хет-трику" },
  streak7: { en: "Rampager", ua: "Шаленець" },
  streak15: { en: "Godlike", ua: "Богоподібний" },
  calibrated: { en: "Contender", ua: "Претендент" },
  seasonTop10: { en: "Top Tenner", ua: "Один із десятки" },
  seasonPodium: { en: "Medalist", ua: "Призер" },
  seasonFirst3: { en: "Dynast", ua: "Засновник династії" },
  dailyCap: { en: "Grudge Holder", ua: "Принциповий" },
  dealt10000: { en: "Cataclysmic", ua: "Нищівний" },
  hit10: { en: "One-Punch Fighter", ua: "Боєць одного удару" },
  oneShot: { en: "Executioner", ua: "Кат" },
  effectDamage50: { en: "Saboteur", ua: "Диверсант" },
  comeback: { en: "Comeback King", ua: "Король камбеків" },
  noDefense: { en: "Fearless", ua: "Безстрашний" },
  kidDown1: { en: "Skirmisher", ua: "Застрільник" },
  kidDown250: { en: "Crowd Tamer", ua: "Приборкувач натовпу" },
  kidFinisher: { en: "Wingman", ua: "Напарник" },
  boosts1000: { en: "Overclocked", ua: "Розігнаний" },
  handFull: { en: "Card Hoarder", ua: "Збирач карт" },
  exhaust: { en: "Exhausted", ua: "Виснажений" },
  discard50: { en: "Disarmer", ua: "Роззброювач" },
  cancel20: { en: "Spoiler", ua: "Руйнівник планів" },
  mulligan: { en: "Skeptic", ua: "Скептик" },
  mulliganWin: { en: "Reborn", ua: "Відроджений" },
  lastCard: { en: "Last-Card Hero", ua: "Герой останньої карти" },
  heroesAll: { en: "Thousand-Faced", ua: "Тисячоликий" },
  main10: { en: "Mainer", ua: "Мейнер" },
  main50: { en: "Signature Player", ua: "Фірмовий гравець" },
  main150: { en: "Hero's Shadow", ua: "Тінь героя" },
  melee20: { en: "Close-Quarters Fighter", ua: "Рукопашник" },
  homeMap25: { en: "Homeguard", ua: "Господар своєї землі" },
  quick8: { en: "Swift", ua: "Стрімкий" },
  quick6: { en: "Lightning-Fast", ua: "Блискавичний" },
  quick4: { en: "Speedrunner", ua: "Спідранер" },
  days7: { en: "Ritualist", ua: "Ритуаліст" },
  days30: { en: "Devoted", ua: "Відданий" },
  months12: { en: "War Veteran", ua: "Ветеран війни" },
  challenge1: { en: "Challenger", ua: "Задирака" },
  run1: { en: "Adventurer", ua: "Шукач пригод" },
  rich: { en: "Treasure Keeper", ua: "Скарбник" },
  noRestWin: { en: "Restless", ua: "Невтомний" },
  robbed: { en: "Easy Mark", ua: "Легка здобич" },
  allRare: { en: "Collector", ua: "Колекціонер" },
  allEpic: { en: "Grand Collector", ua: "Великий колекціонер" },
  level25: { en: "Seasoned", ua: "Досвідчений" },
  level50: { en: "Paragon", ua: "Взірець" },
  fun_unlucky: { en: "Unlucky", ua: "Невдаха" },
  fun_leet: { en: "Hacker", ua: "Хакер" },
  fun_rollercoaster: { en: "Thrill Seeker", ua: "Шукач гострих відчуттів" },
  fun_lastMinute: { en: "Buzzer Beater", ua: "Майстер останньої секунди" },
  fun_firstStrike: { en: "First Striker", ua: "Перший у бою" },
  fun_ouch: { en: "Punching Bag", ua: "Груша для биття" },
  fun_schemeTurn: { en: "Grand Schemer", ua: "Великий комбінатор" },
  fun_noMulligan: { en: "Straight Shooter", ua: "Прямолінійний" },
  fun_random10: { en: "Gambler", ua: "Азартний" },
  fun_lossCollector: { en: "Experimenter", ua: "Експериментатор" },
  fun_mapsDay: { en: "Tourist", ua: "Турист" },
  fun_coldRevenge: { en: "Cold-Blooded", ua: "Холоднокровний" },
  fun_ironDay: { en: "Iron-Willed", ua: "Залізний" },
  fun_epic: { en: "Saga Hero", ua: "Герой саги" },
  fun_midnight: { en: "Witcher", ua: "Відьмак" },
};

const rename = (def) =>
  titleNames[def.id]
    ? { ...def, name: { ...def.name, ...titleNames[def.id] } }
    : def;

const merge = (base) => {
  const e = savedPicks.edits[base.id];
  if (!e) return base;
  return {
    ...base,
    ...e,
    name: { ...base.name, ...(e.name || {}) },
    desc: { ...base.desc, ...(e.desc || {}) },
  };
};

export const achievementDefs = [...achievementPool, ...achievementIdeas]
  .filter((base) => savedPicks.decisions[base.id] === "yes")
  .map(merge)
  .map(rename);

export const achievementCats = Object.keys(poolCats).filter((cat) =>
  achievementDefs.some((def) => def.cat === cat),
);
export const catName = (cat, lang) =>
  (poolCats[cat] || {})[lang === "ua" ? "ua" : "en"] || cat;

export const achName = (item, lang) =>
  item.name[lang === "ua" ? "ua" : "en"] || item.name.en;
export const achText = (item, lang) =>
  String(item.desc[lang === "ua" ? "ua" : "en"] || item.desc.en)
    .replace(/\{n\}/g, item.goal)
    .trim();

const legacy = {
  firstBlood: "win1",
  hundredWins: "win100",
  marathoner: "game150",
  streak3: "streak3",
  streak7: "streak7",
  destroyer: "dealt1000",
  healer: "healed300",
  phoenix: "healed1000",
  medic: "healed50",
  comeback: "comeback",
  nightOwl: "night",
  explorer: "heroes5",
  collector: "heroes5",
  master: "main10",
  onlineDebut: "win1",
  firstRun: "run1",
  runWinner: "runWon1",
};
const known = new Set(achievementDefs.map((def) => def.id));
export const migrateShowcase = (list) => {
  const out = [];
  for (const id of list || []) {
    const next = known.has(id) ? id : legacy[id];
    if (next && !out.includes(next)) out.push(next);
  }
  return out.slice(0, 3);
};

const heroesPlayed = (s) => Object.keys(s.perHero || {}).length;
const bestHero = (s) =>
  Math.max(0, ...Object.values(s.perHero || {}).map((row) => row.wins));
const heroLosses = (s) =>
  Object.values(s.perHero || {}).filter((row) => row.played > row.wins).length;
const pvpRows = (s) => s.history || [];
const dayKey = (at) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};
const groupBy = (rows, key) => {
  const out = {};
  rows.forEach((row) => {
    const k = key(row);
    (out[k] = out[k] || []).push(row);
  });
  return Object.values(out);
};
const maxOf = (list) => Math.max(0, ...list);
const countRows = (s, test) => pvpRows(s).filter(test).length;
const anyRow = (s, test, goal) => (pvpRows(s).some(test) ? goal : 0);
const hourOf = (row) => new Date(row.at).getHours();
const timed = (s) => pvpRows(s).filter((row) => row.at);
const perDay = (s) => groupBy(timed(s), (row) => dayKey(row.at));
const chrono = (s) => [...pvpRows(s)].reverse();
const longestRun = (rows, test, same) => {
  let best = 0;
  let run = 0;
  let prev = null;
  rows.forEach((row) => {
    if (!test(row)) run = 0;
    else if (same && run > 0 && !same(prev, row)) run = 1;
    else run += 1;
    prev = row;
    best = Math.max(best, run);
  });
  return best;
};
const dayStreak = (s) => {
  const days = [
    ...new Set(
      timed(s).map((row) => {
        const d = new Date(row.at);
        return Math.floor(
          Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
        );
      }),
    ),
  ].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  days.forEach((day, index) => {
    run = index && day === days[index - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
};
const rating = (s) => s.rating || {};
const pastSeasons = (s) => Object.values(rating(s).hist || {});
const rankedWins = (s) =>
  (rating(s).wins || 0) +
  pastSeasons(s).reduce((sum, row) => sum + (row.wins || 0), 0);
const rankedGames = (s) =>
  (rating(s).games || 0) +
  pastSeasons(s).reduce((sum, row) => sum + (row.games || 0), 0);
const bestElo = (s) =>
  maxOf([
    rating(s).cal >= 10 ? rating(s).r || 0 : 0,
    rating(s).peak || 0,
    ...pastSeasons(s).map((row) => row.r || 0),
  ]);
const badgeCount = (s, upTo) =>
  (rating(s).badges || []).filter((badge) => badge.place <= upTo).length;
const mode = (s, key) => (s.perMode || {})[key] || { played: 0, wins: 0 };
const sameFoe = (a, b) => a.foeId && a.foeId === b.foeId;
const pairs = (s, test) => {
  const rows = chrono(s);
  let count = 0;
  for (let i = 1; i < rows.length; i += 1)
    if (sameFoe(rows[i - 1], rows[i]) && test(rows[i - 1], rows[i])) count += 1;
  return count;
};

const trackers = {
  win1: (s) => s.wins,
  win25: (s) => s.wins,
  win100: (s) => s.wins,
  win500: (s) => s.wins,
  win1000: (s) => s.wins,
  winRanked1: rankedWins,
  winRanked50: rankedWins,
  winForfeit: (s) => countRows(s, (row) => row.win && row.forfeit),
  game1: (s) => s.onlineGames,
  game150: (s) => s.games,
  game500: (s) => s.games,
  game1000: (s) => s.games,
  loss10: (s) => s.losses,
  loss100: (s) => s.losses,
  dayGames5: (s) => maxOf(perDay(s).map((rows) => rows.length)),
  dayGames15: (s) => maxOf(perDay(s).map((rows) => rows.length)),
  rematch: (s) => pairs(s, () => true),
  revenge: (s) => pairs(s, (a, b) => !a.win && b.win),
  streak3: (s) => s.bestStreak,
  streak7: (s) => s.bestStreak,
  streak15: (s) => s.bestStreak,
  streak25: (s) => s.bestStreak,
  heroStreak5: (s) =>
    longestRun(
      chrono(s),
      (row) => row.win,
      (a, b) => a.hero === b.hero,
    ),
  calibrated: (s) => (pastSeasons(s).length ? 10 : rating(s).cal || 0),
  rankedGame100: rankedGames,
  elo1200: bestElo,
  elo1500: bestElo,
  elo1700: bestElo,
  seasonTop10: (s, def) => (badgeCount(s, 10) ? def.goal : 0),
  seasonPodium: (s, def) => (badgeCount(s, 3) ? def.goal : 0),
  seasonFirst: (s) => badgeCount(s, 1),
  seasonFirst3: (s) => badgeCount(s, 1),
  seasonPodium5: (s) => badgeCount(s, 3),
  dailyCap: (s) =>
    maxOf(
      groupBy(
        timed(s).filter((row) => row.ranked && row.foeId),
        (row) => dayKey(row.at) + row.foeId,
      ).map((rows) => rows.length),
    ),
  dealt500: (s) => s.dealt,
  dealt1000: (s) => s.dealt,
  dealt3000: (s) => s.dealt,
  dealt10000: (s) => s.dealt,
  comeback: (s) => countRows(s, (row) => row.win && row.hpLeft === 1),
  healed50: (s) => s.healed,
  healed300: (s) => s.healed,
  healed1000: (s) => s.healed,
  healed3000: (s) => s.healed,
  gameHealed20: (s) => s.bestHealed,
  heroes5: heroesPlayed,
  heroesAll: (s, def) =>
    heroesPlayed(s) >= portraitUrls.length ? def.goal : 0,
  main10: bestHero,
  main50: bestHero,
  main150: bestHero,
  maps15: (s) =>
    new Set(
      timed(s)
        .map((row) => row.map)
        .filter(Boolean),
    ).size,
  homeMap25: (s) =>
    maxOf(
      groupBy(
        pvpRows(s).filter((row) => row.win && row.map),
        (row) => row.map,
      ).map((rows) => rows.length),
    ),
  nemesis10: (s) => maxOf(Object.values(s.foes || {}).map((row) => row.played)),
  quick8: (s, def) =>
    anyRow(
      s,
      (row) => row.win && row.turns > 0 && row.turns <= def.goal,
      def.goal,
    ),
  quick6: (s, def) =>
    anyRow(
      s,
      (row) => row.win && row.turns > 0 && row.turns <= def.goal,
      def.goal,
    ),
  quick4: (s, def) =>
    anyRow(
      s,
      (row) => row.win && row.turns > 0 && row.turns <= def.goal,
      def.goal,
    ),
  night: (s) => s.night,
  morning: (s) =>
    countRows(s, (row) => row.at && hourOf(row) >= 5 && hourOf(row) < 8),
  weekend20: (s) =>
    countRows(s, (row) => row.at && [0, 6].includes(new Date(row.at).getDay())),
  days7: dayStreak,
  days30: dayStreak,
  months12: (s) =>
    new Set(
      timed(s).map((row) => {
        const d = new Date(row.at);
        return `${d.getFullYear()}-${d.getMonth()}`;
      }),
    ).size,
  run1: (s) => s.runs,
  runWon1: (s) => s.runsWon,
  runWon10: (s) => s.runsWon,
  runWon25: (s) => s.runsWon,
  pack1: (s) => mode(s, "packDraft").played,
  pack25: (s) => mode(s, "packDraft").played,
  packWin10: (s) => mode(s, "packDraft").wins,
  fun_unlucky: (s) => longestRun(chrono(s), (row) => !row.win),
  fun_leet: (s, def) => (rating(s).r === def.goal ? def.goal : 0),
  fun_lossCollector: heroLosses,
  fun_mapsDay: (s) =>
    maxOf(
      perDay(s).map(
        (rows) =>
          new Set(rows.filter((row) => row.win && row.map).map((r) => r.map))
            .size,
      ),
    ),
  fun_ironDay: (s) =>
    maxOf(
      perDay(s).map((rows) => (rows.every((row) => row.win) ? rows.length : 0)),
    ),
  fun_midnight: (s) =>
    countRows(s, (row) => {
      if (!row.win || !row.at) return false;
      const d = new Date(row.at);
      return d.getHours() === 0 && d.getMinutes() === 0;
    }),
};

const derived = {
  allRare: (list) =>
    list.filter((item) => item.rarity === "rare").every((item) => item.done),
  allEpic: (list) =>
    list
      .filter((item) => item.rarity === "epic" && item.id !== "allEpic")
      .every((item) => item.done),
};
const levelBased = { level25: true, level50: true };

export const isTracked = (id) =>
  Boolean(trackers[id] || derived[id] || levelBased[id]);

const toItem = (def, value, best) => {
  const progress = Math.min(
    def.goal,
    Math.max(Math.floor(Number(value) || 0), best || 0),
  );
  return {
    id: def.id,
    cat: def.cat,
    icon: def.icon,
    rarity: def.rarity,
    goal: def.goal,
    xp: def.xp,
    name: def.name,
    desc: def.desc,
    tracked: isTracked(def.id),
    progress,
    done: progress >= def.goal,
  };
};

export const buildAchievements = (stats) => {
  const best = stats.achBest || {};
  const list = achievementDefs.map((def) => {
    const track = trackers[def.id];
    return toItem(def, track ? track(stats, def) : 0, best[def.id]);
  });
  const byId = Object.fromEntries(list.map((item) => [item.id, item]));
  for (const id of Object.keys(derived)) {
    const item = byId[id];
    if (!item || item.done) continue;
    const def = achievementDefs.find((row) => row.id === id);
    Object.assign(
      item,
      toItem(def, derived[id](list) ? def.goal : 0, best[id]),
    );
  }
  const base = levelOf(stats, list).level;
  for (const id of Object.keys(levelBased)) {
    const item = byId[id];
    if (!item || item.done) continue;
    const def = achievementDefs.find((row) => row.id === id);
    Object.assign(item, toItem(def, base, best[id]));
  }
  return list;
};

export const rememberAchievements = (stats) => {
  const best = { ...(stats.achBest || {}) };
  let changed = false;
  buildAchievements(stats).forEach((item) => {
    if (item.progress > (best[item.id] || 0)) {
      best[item.id] = item.progress;
      changed = true;
    }
  });
  if (changed) stats.achBest = best;
  return changed;
};

export const achXpRange = () => {
  const values = achievementDefs.map((def) => def.xp);
  return [Math.min(...values), Math.max(...values)];
};

export const xpWeights = {
  online: 1,
  packDraft: 1 / 25,
};

export const botGameXp = 5;
export const rogueRunXp = 10;

export const MAX_LEVEL = 50;
export const achievementXp = 120;

export const levelOf = (stats, achievements) => {
  const modes = Object.entries(stats.perMode || {});
  const played = modes.reduce(
    (sum, [mode, row]) =>
      sum +
      (row.wins * 40 + (row.played - row.wins) * 15) * (xpWeights[mode] ?? 0),
    0,
  );
  const xp = Math.round(
    played +
      (stats.botGames || 0) * botGameXp +
      (stats.runs || 0) * rogueRunXp +
      (stats.xpBonus || 0) +
      achievements
        .filter((item) => item.done)
        .reduce((sum, item) => sum + (item.xp ?? achievementXp), 0),
  );
  let level = 1;
  let need = 200;
  let left = Math.max(0, xp);
  while (left >= need && level < MAX_LEVEL) {
    left -= need;
    level += 1;
    need = 200 + (level - 1) * 100;
  }
  if (level >= MAX_LEVEL)
    return { level, xp: need, need, total: xp, max: true };
  return { level, xp: left, need, total: xp, max: false };
};
