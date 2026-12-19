import { reactive, ref } from "vue";
import { recordRun } from "../profile/matchStats.js";
import { getCard, getHero } from "../gameDecks.js";
import { gameMaps } from "../gameMaps.js";
import {
  buildAllCards,
  buildCustomCards,
  packDraftHeroes,
} from "../packDraftData.js";
import { generateMap } from "../rogueMap.js";
import {
  BASE_DECK,
  HERO_CHOICES,
  MIN_DECK,
  PACK_COUNT,
  PACK_SIZE,
  REROLL_PRICE,
  SUPPLIES_GOLD,
  DICE_PRICE,
  BATTLE_GOLD,
  bonusGold,
  REWARD_CHOICES,
  START_GOLD,
  cardPrice,
  events,
  heroEvents,
  OLD_BOSSES,
  bosses,
  themes,
} from "../rogueData.js";
import {
  ASHES_HP,
  ASHES_LOSS,
  ASHES_STEPS,
  BOSS_CUT,
  CHAOS_GOLD,
  FLAME_HP,
  FLAME_STEPS,
  FORESEEN_COUNT,
  LIFE_FIGHTS,
  VOID_HP,
  SACRIFICE_CHOICES,
  TEARS_CHOICES,
  TEARS_GOLD,
  TEARS_LOSS,
  addTrail,
  breakNode,
  breakTargets,
  chaosNodes,
  fallTargets,
  restsNear,
  shuffleNodes,
  crossTargets,
  cutNode,
  cutTargets,
  elitesNear,
  ensureOracle,
  gesturePrice,
  gestures,
  hiddenAhead,
  nextFights,
  swapNodes,
  trailTargets,
} from "../rogue/oracle.js";
import { useGame } from "./useGame.js";
import { notifyChanged, registerSyncable } from "../cloud/sync.js";

const STORAGE_KEY = "unmatched-rogue-run-v2";

const allCards = buildAllCards();
const bossCards = buildCustomCards();

const mulberry32 = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const pickMany = (list, count) => {
  const pool = [...list];
  const result = [];
  while (pool.length && result.length < count) {
    result.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return result;
};

const emptyRun = () => ({
  phase: "idle",
  level: 1,
  bossId: null,
  heroOptions: [],
  heroId: null,
  deck: [],
  gold: 0,
  map: [],
  pos: null,
  visited: [],
  node: null,
  wins: 0,
  enemy: null,
  rewards: [],
  packs: [],
  packChosen: null,
  shop: null,
  event: null,
  rest: null,
  hp: null,
  maxHp: null,
  victory: false,
  best: 0,
  battleSave: null,
  seenEvents: [],
  omen: { foe: 1, first: "" },
  oracle: null,
  prophecies: [],
  fates: [],
  foreseen: [],
  bossCut: false,
  lead: 0,
  ward: false,
});

const teamSize = (heroId) => {
  const found = getHero(heroId);
  return found?.team ? 1 + (found.sidekick?.count || 0) : 1;
};

const maxHpOf = (heroId) => getHero(heroId).hp * teamSize(heroId);

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.phase) {
      const loaded = { ...emptyRun(), ...saved };
      if (!saved.bossId && loaded.map.length) {
        loaded.bossId = OLD_BOSSES[saved.bossIdx || 0] || OLD_BOSSES[0];
        if (saved.bossIdx === undefined) loaded.level = 1;
      }
      delete loaded.bossIdx;
      if (loaded.phase === "level") loaded.phase = "map";
      if (loaded.phase === "over") return { ...emptyRun(), best: loaded.best };
      if (loaded.heroId && loaded.deck.length && loaded.hp == null) {
        loaded.maxHp = maxHpOf(loaded.heroId);
        loaded.hp = loaded.maxHp;
      } else if (
        loaded.heroId &&
        loaded.deck.length &&
        loaded.maxHp === getHero(loaded.heroId).hp &&
        teamSize(loaded.heroId) > 1
      ) {
        const size = teamSize(loaded.heroId);
        loaded.maxHp *= size;
        loaded.hp *= size;
      }
      if (Array.isArray(loaded.oracle?.taken)) {
        loaded.oracle = null;
        loaded.phase = "map";
      }
      if (loaded.map.length) {
        ensureOracle(
          loaded.map,
          loaded.visited,
          loaded.phase === "map" ? loaded.pos : loaded.node || loaded.pos,
          mulberry32(loaded.map.flat().length),
        );
      }
      return loaded;
    }
  } catch {
    return emptyRun();
  }
  return emptyRun();
}

const HISTORY_KEY = "unmatched-rogue-history";

function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

const history = reactive(loadHistory());
export const rogueHistory = history;

const run = reactive(load());
const mapFx = ref(null);
let sandbox = false;

registerSyncable({
  name: "rogue",
  docKey: "rogue",
  storageKey: STORAGE_KEY,
  toRemote: (raw) => (raw ? JSON.parse(raw) : null),
  fromRemote: (value) => (value == null ? null : JSON.stringify(value)),
  apply: () => {
    if (sandbox) return;
    if (run.phase === "battle" && useGame().game.phase === "play") return;
    for (const key of Object.keys(run)) delete run[key];
    Object.assign(run, load());
  },
});

registerSyncable({
  name: "rogueHistory",
  docKey: "rogueHistory",
  storageKey: HISTORY_KEY,
  toRemote: (raw) => (raw ? JSON.parse(raw) : null),
  fromRemote: (value) => JSON.stringify(Array.isArray(value) ? value : []),
  apply: () => {
    history.splice(0, history.length, ...loadHistory());
  },
});

function save() {
  if (sandbox) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(run));
    notifyChanged("rogue");
  } catch {
    return;
  }
}

const baseId = (id) => (id.endsWith("+") ? id.slice(0, -1) : id);

const nodeById = (id) => run.map.flat().find((node) => node.id === id) || null;

const kindOf = (node) => (node.type === "mystery" ? node.secret : node.type);

const depthOf = (node) => (node.row * 10) / (run.map.length - 2);

const hpScale = (node) =>
  Math.min(1, 0.5 + 0.05 * depthOf(node)) + (run.level - 1) * 0.25 - 0.1;

const foeScale = (node) => {
  const kind = kindOf(node);
  const omen = run.omen?.foe || 1;
  if (kind === "boss") return (1.15 + (run.level - 1) * 0.25) * omen;
  if (kind === "elite") return hpScale(node) * 1.5 * omen;
  return hpScale(node) * omen;
};

const botLevelFor = (node) => {
  const kind = kindOf(node);
  if (kind === "boss") return "hard";
  const order = ["easy", "normal", "hard"];
  const base =
    (depthOf(node) <= 2 ? 0 : depthOf(node) <= 6 ? 1 : 2) + run.level - 1;
  return order[Math.min(2, base + (kind === "elite" ? 1 : 0))];
};

function ownedKeys() {
  return new Set(run.deck.map((id) => getCard(id)?.key));
}

function freshPool(extra = new Set()) {
  const owned = new Set(run.deck.map(baseId));
  const seen = new Set();
  return allCards.filter((card) => {
    if (owned.has(card.id) || extra.has(card.id) || seen.has(card.id)) {
      return false;
    }
    seen.add(card.id);
    return true;
  });
}

function uniqueByKey(cards) {
  const seen = new Set();
  return cards.filter((card) => {
    if (seen.has(card.key)) return false;
    seen.add(card.key);
    return true;
  });
}

function makeRewards() {
  const keys = ownedKeys();
  const pool = uniqueByKey(freshPool()).filter((card) => !keys.has(card.key));
  run.rewards = pickMany(pool, REWARD_CHOICES).map((card) => card.id);
}

function makePacks() {
  const used = new Set();
  const packs = [];
  for (const theme of pickMany(themes, themes.length)) {
    if (packs.length >= PACK_COUNT) break;
    const pool = uniqueByKey(freshPool(used)).filter((card) =>
      theme.test(card),
    );
    if (pool.length < PACK_SIZE) continue;
    const cards = pickMany(pool, PACK_SIZE).map((card) => card.id);
    cards.forEach((id) => used.add(id));
    packs.push({ id: theme.id, cards });
  }
  run.packs = packs;
}

const randomMapId = () =>
  gameMaps[Math.floor(Math.random() * gameMaps.length)].id;

function randomFoe(except = []) {
  const heroes = packDraftHeroes.filter(
    (item) =>
      item.id !== run.heroId &&
      item.id !== run.bossId &&
      !except.includes(item.id),
  );
  return heroes[Math.floor(Math.random() * heroes.length)].id;
}

const pickBoss = () =>
  pickMany(
    bosses.filter((id) => id !== run.heroId),
    1,
  )[0];

const bossCutNow = () => (run.bossCut ? BOSS_CUT : 0);

function makeEnemy(node) {
  const kind = kindOf(node);
  const seen = kind === "boss" ? null : run.foreseen.shift();
  const hero =
    kind === "boss"
      ? getHero(run.bossId)
      : getHero(seen?.heroId || randomFoe());
  const pool = [...allCards, ...bossCards]
    .filter((card) => card.heroId === hero.id)
    .map((card) => card.id);
  const wanted = Math.max(
    BASE_DECK +
      4 +
      Math.round(depthOf(node)) +
      (run.level - 1) * 2 +
      (kind === "elite" ? 2 : 0),
    run.deck.length + 2,
  );
  const size = Math.min(pool.length, kind === "boss" ? pool.length : wanted);
  run.enemy = {
    heroId: hero.id,
    cardIds: pickMany(pool, size),
    kind,
    mapId: seen?.mapId || randomMapId(),
  };
}

function makeShop() {
  const keys = ownedKeys();
  const pool = uniqueByKey(freshPool()).filter((card) => !keys.has(card.key));
  run.shop = {
    cards: pickMany(pool, 5).map((card) => ({
      id: card.id,
      price: cardPrice(card),
      sold: false,
    })),
  };
}

function eventPool() {
  const keys = ownedKeys();
  return uniqueByKey(freshPool()).filter((card) => !keys.has(card.key));
}

export function useRogue() {
  const engine = useGame();
  const { game } = engine;

  const heroCards = (heroId) =>
    allCards.filter((card) => card.heroId === heroId);

  const reachable = () => {
    if (!run.map.length) return [];
    if (!run.pos) return run.map[0].map((node) => node.id);
    return nodeById(run.pos)?.next || [];
  };

  function endRun(victory) {
    if (sandbox) return;
    run.best = Math.max(run.best, run.wins);
    const finished = run.heroId;
    if (finished) {
      recordRun({ wins: run.wins, victory });
      history.unshift({
        hero: run.heroId,
        wins: run.wins,
        victory,
        deck: run.deck.length,
        date: Date.now(),
      });
      history.splice(100);
    }
    Object.assign(run, emptyRun(), { best: run.best });
    save();
    if (!finished) return;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      notifyChanged("rogueHistory");
    } catch {
      return;
    }
  }

  function startRun() {
    const best = run.best;
    Object.assign(run, emptyRun(), { best });
    run.phase = "hero";
    run.heroOptions = pickMany(
      packDraftHeroes.map((hero) => hero.id),
      HERO_CHOICES,
    );
    save();
  }

  function pickHero(heroId) {
    if (run.phase !== "hero" || !run.heroOptions.includes(heroId)) return;
    run.heroId = heroId;
    run.phase = "deck";
    save();
  }

  function confirmDeck(cardIds) {
    if (run.phase !== "deck" || cardIds.length !== BASE_DECK) return;
    run.deck = [...cardIds];
    run.gold = START_GOLD;
    run.maxHp = maxHpOf(run.heroId);
    run.hp = run.maxHp;
    run.map = generateMap(mulberry32(Math.floor(Math.random() * 2 ** 31)));
    run.pos = null;
    run.visited = [];
    run.wins = 0;
    run.level = 1;
    run.bossId = pickBoss();
    run.seenEvents = [];
    run.oracle = null;
    run.prophecies = [];
    run.fates = [];
    run.foreseen = [];
    run.phase = "map";
    save();
  }

  function startLevel() {
    if (run.phase !== "level") return;
    run.phase = "map";
    save();
  }

  function finishNode() {
    if (run.node && !run.visited.includes(run.node)) {
      run.visited.push(run.node);
    }
    run.pos = run.node;
    run.enemy = null;
    run.rewards = [];
    run.packs = [];
    run.packChosen = null;
    run.shop = null;
    run.event = null;
    run.rest = null;
    run.oracle = null;
    ageProphecies();
    run.phase = run.fates.length ? "fate" : "map";
    if (run.phase === "fate") openFate();
    save();
  }

  function enterNode(id) {
    if (run.phase !== "map" || !reachable().includes(id)) return;
    const node = nodeById(id);
    run.node = id;
    const kind = kindOf(node);
    if (kind === "fight" || kind === "elite" || kind === "boss") {
      makeEnemy(node);
      run.phase = "encounter";
    } else if (kind === "rest") {
      run.rest = { mode: "choose" };
      run.phase = "rest";
    } else if (kind === "shop") {
      makeShop();
      run.phase = "shop";
    } else if (kind === "oracle") {
      openOracle();
      run.phase = "oracle";
    } else {
      startEvent();
      run.phase = "event";
    }
    save();
  }

  function startBattle() {
    if (run.phase !== "encounter" || !run.enemy) return false;
    const node = nodeById(run.node);
    engine.startRogueBattle(
      {
        name: getHero(run.heroId).name,
        heroId: run.heroId,
        cardIds: run.deck,
      },
      {
        name: getHero(run.enemy.heroId).name,
        heroId: run.enemy.heroId,
        cardIds: run.enemy.cardIds,
      },
      {
        mapId: run.enemy.mapId,
        scale: 1,
        heroHp: run.hp,
        heroMaxHp: run.maxHp,
        foeScale: foeScale(node),
        boss: run.enemy.kind === "boss" ? { cut: bossCutNow() } : null,
        botLevel: botLevelFor(node),
        first:
          run.omen?.first ||
          (run.lead > 0 || Math.random() < 0.5 ? "p1" : "p2"),
      },
    );
    run.phase = "battle";
    run.battleSave = null;
    snapshotBattle();
    save();
    return true;
  }

  function snapshotBattle() {
    if (run.phase !== "battle") return;
    const saved = engine.exportBattle();
    if (!saved) return;
    run.battleSave = saved;
    save();
  }

  function resumeBattle() {
    if (run.phase !== "battle") return;
    if (run.battleSave && engine.importBattle(run.battleSave)) return;
    run.phase = run.enemy ? "encounter" : "map";
    save();
  }

  function returnFromVoid() {
    run.ward = false;
    run.lead = Math.max(0, run.lead - 1);
    run.omen = { foe: 1, first: "" };
    run.hp = Math.min(run.maxHp, VOID_HP);
    run.enemy = null;
    run.node = run.pos;
    if (hasProphecy("tears")) settleProphecy("tears", false);
    run.fates.unshift(newFate("void", true));
    openFate();
    run.phase = "fate";
  }

  function syncBattle() {
    if (run.phase !== "battle") return;
    if (game.phase === "over" && game.winner) {
      run.battleSave = null;
      if (game.winner === "p1") {
        const mine = game.players.p1;
        const hpBefore = run.hp;
        const members = getHero(run.heroId)?.team
          ? [mine, ...mine.sidekicks.filter((kid) => !kid.down)]
          : [mine];
        run.hp = Math.max(
          1,
          Math.min(
            run.maxHp,
            members.reduce((sum, item) => sum + Math.max(0, item.hp), 0),
          ),
        );
        const kind = run.enemy?.kind || "fight";
        judgeBattle(kind, hpBefore - run.hp);
        run.wins += 1;
        run.omen = { foe: 1, first: "" };
        run.lead = Math.max(0, run.lead - 1);
        run.gold += BATTLE_GOLD[kind] ?? BATTLE_GOLD.fight;
        if (kind === "boss") {
          endRun(true);
        } else if (kind === "fight") {
          makeRewards();
          run.phase = "reward";
        } else {
          makePacks();
          run.phase = "packs";
        }
      } else if (run.ward) {
        returnFromVoid();
      } else {
        endRun(false);
      }
      save();
      return;
    }
    if (game.phase === "setup" || !game.players.p1) {
      endRun(false);
      save();
    }
  }

  function pickReward(cardId) {
    if (run.phase !== "reward" || !run.rewards.includes(cardId)) return;
    run.deck.push(cardId);
    finishNode();
  }

  function pickPack(packId) {
    if (run.phase !== "packs" || run.packChosen) return [];
    const pack = run.packs.find((item) => item.id === packId);
    if (!pack) return [];
    run.deck.push(...pack.cards);
    run.packChosen = packId;
    save();
    return pack.cards;
  }

  function leavePacks() {
    if (run.phase === "packs") finishNode();
  }

  const hasProphecy = (id) => run.prophecies.some((item) => item.id === id);

  const gestureChecks = {
    trail: () => trailTargets(run.map, run.node).length > 0,
    cross: () => crossTargets(run.map, run.node).length > 0,
    cut: () => cutTargets(run.map, run.node).length > 0,
    eye: () => hiddenAhead(run.map, run.node).length > 0,
    foe: () => !run.foreseen.length,
    tears: () => !hasProphecy("tears"),
    flame: () =>
      !hasProphecy("flame") && elitesNear(run.map, run.node).length > 0,
    fall: () => fallTargets(run.map, run.node).length > 0,
    break: () => breakTargets(run.map, run.node).length > 0,
    chaos: () =>
      new Set(chaosNodes(run.map, run.node).map((node) => node.type)).size > 1,
    boss: () => !run.bossCut,
    ashes: () =>
      !hasProphecy("ashes") && restsNear(run.map, run.node).length > 0,
    sacrifice: () => run.deck.length > 0,
    life: () => !run.lead,
    void: () => !run.ward,
  };

  const gestureFits = (id) => gestureChecks[id]();

  function pickWeighted(ids) {
    const weightOf = (id) => gestures[id].weight || 1;
    let roll = Math.random() * ids.reduce((sum, id) => sum + weightOf(id), 0);
    return ids.filter((id) => (roll -= weightOf(id)) < 0).slice(0, 1);
  }

  function openOracle() {
    const ids = Object.keys(gestures).filter(gestureFits);
    const offers = ["path", "vision", "prophecy", "deal"].flatMap((kind) =>
      pickWeighted(ids.filter((id) => gestures[id].kind === kind)),
    );
    run.oracle = {
      offers,
      paid: false,
      active: null,
      first: null,
      options: [],
      given: null,
      swapped: false,
    };
  }

  function gestureState(id) {
    if (!gestureFits(id)) return "empty";
    if (run.hp <= gesturePrice(id)) return "weak";
    return "open";
  }

  function payGesture() {
    run.hp -= gesturePrice(run.oracle.active);
    run.oracle.paid = true;
  }

  function finishGesture(effect) {
    mapFx.value = {
      id: run.oracle.active,
      from: run.node,
      price: gesturePrice(run.oracle.active),
      before: null,
      ids: [],
      ...effect,
    };
    finishNode();
  }

  const mapCopy = () => JSON.parse(JSON.stringify(run.map));

  function chooseGesture(id) {
    if (run.phase !== "oracle" || run.oracle.active) return;
    if (!run.oracle.offers.includes(id) || gestureState(id) !== "open") return;
    run.oracle.active = id;
    if (id === "eye") {
      payGesture();
      const before = mapCopy();
      const hidden = hiddenAhead(run.map, run.node);
      hidden.forEach((node) => {
        node.known = true;
      });
      finishGesture({ before, ids: hidden.map((node) => node.id) });
    } else if (["tears", "flame", "ashes"].includes(id)) {
      payGesture();
      const spots = { tears: nextFights, flame: elitesNear, ashes: restsNear };
      const steps = { tears: 0, flame: FLAME_STEPS, ashes: ASHES_STEPS };
      const ids = spots[id](run.map, run.node);
      run.prophecies.push({ id, left: steps[id] + 1 });
      finishGesture({ ids });
    } else if (id === "chaos") {
      payGesture();
      const before = mapCopy();
      const nodes = chaosNodes(run.map, run.node);
      shuffleNodes(run.map, nodes, Math.random);
      run.gold += CHAOS_GOLD;
      finishGesture({ before, ids: nodes.map((node) => node.id) });
    } else if (id === "boss") {
      payGesture();
      run.bossCut = true;
      finishGesture({ ids: [run.map.at(-1)[0].id] });
    } else if (id === "life") {
      payGesture();
      run.lead = LIFE_FIGHTS;
      finishGesture({ ids: nextFights(run.map, run.node) });
    } else if (id === "void") {
      payGesture();
      run.ward = true;
      finishGesture({ ids: [run.node] });
    } else if (id === "foe") {
      payGesture();
      const first = randomFoe();
      const foes = [first, randomFoe([first])].slice(0, FORESEEN_COUNT);
      run.foreseen = foes.map((heroId) => ({ heroId, mapId: randomMapId() }));
    }
    save();
  }

  function gestureTargets() {
    const { active: id, first } = run.oracle || {};
    if (id === "trail") return trailTargets(run.map, run.node);
    if (id === "fall") return fallTargets(run.map, run.node);
    if (id === "break") return breakTargets(run.map, run.node);
    if (id === "cut") return cutTargets(run.map, run.node);
    if (id === "cross") {
      const list = crossTargets(run.map, run.node, first);
      return first ? [first, ...list] : list;
    }
    return [];
  }

  function pickGestureNode(nodeId) {
    if (run.phase !== "oracle" || !gestureTargets().includes(nodeId)) return;
    const { active: id, first } = run.oracle;
    if (id === "cross" && (!first || first === nodeId)) {
      run.oracle.first = first ? null : nodeId;
      save();
      return;
    }
    payGesture();
    const before = mapCopy();
    if (id === "trail" || id === "fall") addTrail(run.map, run.node, nodeId);
    else if (id === "cut") cutNode(run.map, nodeId);
    else if (id === "break") breakNode(run.map, nodeId);
    else swapNodes(run.map, first, nodeId);
    finishGesture({ before, ids: first ? [first, nodeId] : [nodeId] });
  }

  function cancelGesture() {
    if (run.phase !== "oracle" || run.oracle.paid) return;
    run.oracle.active = null;
    run.oracle.first = null;
    save();
  }

  function swapForeseen(index) {
    if (run.oracle?.active !== "foe" || run.oracle.swapped) return;
    const item = run.foreseen[index];
    if (!item) return;
    item.heroId = randomFoe(run.foreseen.map((foe) => foe.heroId));
    run.oracle.swapped = true;
    save();
  }

  function keepForeseen() {
    if (run.oracle?.active !== "foe") return;
    finishGesture({ heroes: run.foreseen.map((foe) => foe.heroId) });
  }

  function cardsLike(cardId) {
    const type = getCard(cardId)?.type;
    const keys = ownedKeys();
    return pickMany(
      uniqueByKey(freshPool()).filter(
        (card) => card.type === type && !keys.has(card.key),
      ),
      SACRIFICE_CHOICES,
    ).map((card) => card.id);
  }

  function giveCard(cardId) {
    if (run.oracle?.active !== "sacrifice" || run.oracle.given) return;
    const index = run.deck.indexOf(cardId);
    if (index < 0) return;
    const options = cardsLike(cardId);
    if (!options.length) return;
    payGesture();
    run.deck.splice(index, 1);
    run.oracle.given = cardId;
    run.oracle.options = options;
    save();
  }

  function takeGift(cardId) {
    if (run.oracle?.active !== "sacrifice") return;
    if (!run.oracle.options.includes(cardId)) return;
    run.deck.push(cardId);
    finishGesture({ cards: [run.oracle.given, cardId] });
  }

  function clearMapFx() {
    mapFx.value = null;
  }

  const newFate = (id, kept) => ({
    id,
    kept,
    lost: 0,
    options: [],
    packs: [],
    got: null,
  });

  function settleProphecy(id, kept) {
    run.prophecies = run.prophecies.filter((item) => item.id !== id);
    run.fates.push(newFate(id, kept));
  }

  function judgeBattle(kind, lost) {
    if (hasProphecy("tears")) settleProphecy("tears", lost <= TEARS_LOSS);
    if (kind === "elite" && hasProphecy("flame")) {
      settleProphecy("flame", true);
    }
  }

  function ageProphecies() {
    const rested = nodeById(run.pos)?.type === "rest";
    for (const item of [...run.prophecies]) {
      if (item.id === "tears") continue;
      item.left -= 1;
      if (item.id === "ashes" && rested) settleProphecy("ashes", false);
      else if (item.left <= 0) settleProphecy(item.id, item.id === "ashes");
    }
  }

  function openFate() {
    const fate = run.fates[0];
    if (fate.kept && fate.id === "tears") {
      const keys = ownedKeys();
      fate.options = pickMany(
        uniqueByKey(freshPool()).filter((card) => !keys.has(card.key)),
        TEARS_CHOICES,
      ).map((card) => card.id);
    } else if (fate.kept && fate.id === "ashes") {
      run.maxHp += ASHES_HP;
      run.hp += ASHES_HP;
    } else if (fate.kept && fate.id === "flame") {
      makePacks();
      fate.packs = run.packs;
      run.packs = [];
    } else if (fate.id === "tears") {
      fate.lost = Math.min(run.gold, TEARS_GOLD);
      run.gold -= fate.lost;
    } else if (fate.id === "flame" || fate.id === "ashes") {
      const price = fate.id === "flame" ? FLAME_HP : ASHES_LOSS;
      fate.lost = Math.min(run.hp - 1, price);
      run.hp -= fate.lost;
    }
  }

  function openSandbox(heroId) {
    sandbox = true;
    mapFx.value = null;
    Object.assign(run, emptyRun(), {
      phase: "map",
      heroId,
      bossId: pickBoss(),
      deck: heroCards(heroId)
        .slice(0, BASE_DECK)
        .map((card) => card.id),
      gold: START_GOLD,
      hp: maxHpOf(heroId),
      maxHp: maxHpOf(heroId),
      map: generateMap(Math.random),
    });
  }

  function closeSandbox() {
    if (!sandbox) return;
    sandbox = false;
    mapFx.value = null;
    Object.assign(run, emptyRun(), load());
  }

  function sandboxOracle(nodeId, offers = null) {
    if (!sandbox) return;
    Object.assign(run, {
      hp: run.maxHp,
      node: nodeId,
      prophecies: [],
      foreseen: [],
      fates: [],
      bossCut: false,
      lead: 0,
      ward: false,
      phase: "oracle",
    });
    openOracle();
    if (offers) run.oracle.offers = [...offers];
  }

  function sandboxFate(id, kept) {
    if (!sandbox) return;
    Object.assign(run, {
      hp: id === "void" ? VOID_HP : run.maxHp,
      gold: START_GOLD,
      oracle: null,
      fates: [],
    });
    settleProphecy(id, kept);
    openFate();
    run.phase = "fate";
  }

  function pickFate(id) {
    const fate = run.fates[0];
    if (run.phase !== "fate" || !fate?.kept || fate.got) return;
    const pack = fate.packs.find((item) => item.id === id);
    if (pack) run.deck.push(...pack.cards);
    else if (fate.options.includes(id)) run.deck.push(id);
    else return;
    fate.got = id;
    save();
  }

  function leaveFate() {
    const fate = run.fates[0];
    if (run.phase !== "fate") return;
    if (fate?.kept && !fate.got && (fate.options.length || fate.packs.length)) {
      return;
    }
    run.fates.shift();
    if (run.fates.length) openFate();
    else run.phase = "map";
    save();
  }

  const healAmount = () => Math.ceil((run.maxHp || 0) * 0.25);

  function canRestHeal() {
    return run.phase === "rest" && run.hp < run.maxHp;
  }

  function restHeal() {
    if (!canRestHeal()) return;
    run.hp = Math.min(run.maxHp, run.hp + healAmount());
    finishNode();
  }

  function restSupplies() {
    if (run.phase !== "rest" || run.rest?.mode !== "choose") return;
    run.gold += SUPPLIES_GOLD;
    finishNode();
  }

  const canRestDice = () =>
    run.phase === "rest" &&
    run.rest?.mode === "choose" &&
    run.gold >= DICE_PRICE;

  function restDice() {
    if (!canRestDice()) return;
    run.gold -= DICE_PRICE;
    const roll = () => 1 + Math.floor(Math.random() * 20);
    let mine = roll();
    let theirs = roll();
    while (mine === theirs) {
      mine = roll();
      theirs = roll();
    }
    const win = mine > theirs;
    const keys = ownedKeys();
    const pool = uniqueByKey(freshPool()).filter((card) => !keys.has(card.key));
    const options = pickMany(pool, win ? REWARD_CHOICES : 1).map(
      (card) => card.id,
    );
    if (!win && options.length) run.deck.push(options[0]);
    run.rest = {
      mode: "dice",
      mine,
      theirs,
      win,
      options: win ? options : [],
      got: win ? null : options[0] || null,
    };
    save();
  }

  function restDicePick(cardId) {
    if (run.phase !== "rest" || run.rest?.mode !== "dice") return;
    if (!run.rest.win || run.rest.got) return;
    if (!run.rest.options.includes(cardId)) return;
    run.deck.push(cardId);
    run.rest.got = cardId;
    save();
  }

  function removeCard(cardId) {
    const index = run.deck.indexOf(cardId);
    if (index < 0 || run.deck.length <= MIN_DECK) return false;
    run.deck.splice(index, 1);
    return true;
  }

  function buy(index) {
    if (run.phase !== "shop") return;
    const item = run.shop.cards[index];
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price;
    item.sold = true;
    run.deck.push(item.id);
    save();
  }

  function rerollShop() {
    if (run.phase !== "shop") return;
    if (run.gold < REROLL_PRICE) return;
    run.gold -= REROLL_PRICE;
    makeShop();
    save();
  }

  const eventData = () => {
    if (!run.event) return null;
    return (
      [...events, ...heroEvents].find((item) => item.id === run.event.id) ||
      null
    );
  };

  function eventFits(item) {
    if (item.hero && item.hero === run.heroId) return false;
    if (item.meet && item.meet !== run.heroId) return false;
    const hasKid = Boolean(getHero(run.heroId)?.sidekick);
    if (item.sidekick === true && !hasKid) return false;
    if (item.sidekick === false && hasKid) return false;
    return true;
  }

  function startEvent() {
    const all = [...events, ...heroEvents].filter(eventFits);
    const seen = run.seenEvents || [];
    const fresh = all.filter((item) => !seen.includes(item.id));
    const list = fresh.length ? fresh : all;
    const total = list.reduce((sum, item) => sum + (item.weight || 1), 0);
    let roll = Math.random() * total;
    const pick = list.find((item) => (roll -= item.weight || 1) < 0) || list[0];
    run.seenEvents = [...seen, pick.id];
    run.event = {
      id: pick.id,
      hero: pick.hero || null,
      step: "choose",
      hp: 0,
      result: null,
      options: [],
      cards: [],
      gold: 0,
      removed: null,
    };
  }

  function eventCardFor(kind) {
    const keys = ownedKeys();
    const fresh = uniqueByKey(freshPool()).filter(
      (card) => !keys.has(card.key),
    );
    const pool = eventPool(fresh, kind);
    const [card] = pickMany(pool.length ? pool : fresh, 1);
    return card || null;
  }

  function eventPool(fresh, kind) {
    const own = fresh.filter((card) => card.heroId === run.heroId);
    if (kind === "own") return own;
    if (kind === "ally") {
      return fresh.filter((card) => card.heroId === run.event.hero);
    }
    if (kind === "sidekick") {
      const kid = own.filter((card) => card.kind === "sidekick");
      return kid.length ? kid : own;
    }
    return fresh;
  }

  function applyOutcome(outcome) {
    const before = run.gold;
    run.gold = Math.max(0, run.gold + bonusGold(outcome.gold || 0));
    run.event.gold += run.gold - before;
    if (outcome.health) {
      const hpBefore = run.hp;
      run.hp = Math.max(1, Math.min(run.maxHp, run.hp + outcome.health));
      const healed = run.hp - hpBefore;
      run.event.hp = (run.event.hp || 0) + healed;
      if (outcome.health > healed && outcome.health > 0) {
        const bonus = (outcome.health - healed) * 8;
        run.gold += bonus;
        run.event.gold += bonus;
      }
    }
    if (outcome.maxHp) {
      const size = teamSize(run.heroId);
      const maxBefore = run.maxHp;
      run.maxHp = Math.max(size, run.maxHp + outcome.maxHp * size);
      const change = run.maxHp - maxBefore;
      run.event.maxHp = change;
      run.hp = Math.max(1, Math.min(run.maxHp, run.hp + Math.max(0, change)));
    }
    if (outcome.foe) {
      const foe = (run.omen?.foe || 1) * (outcome.foe > 0 ? 1.15 : 0.85);
      run.omen = {
        ...run.omen,
        foe: Math.max(0.7, Math.min(1.35, foe)),
      };
      run.event.foe = outcome.foe;
    }
    if (outcome.first) {
      run.omen = { foe: 1, ...run.omen, first: outcome.first };
      run.event.first = outcome.first;
    }
    if (outcome.lose) {
      const [lost] = pickMany(run.deck, 1);
      if (removeCard(lost)) run.event.removed = lost;
    }
    if (outcome.card) {
      const card = eventCardFor(outcome.card);
      if (card) {
        run.deck.push(card.id);
        run.event.cards.push(card.id);
      }
    }
    run.event.result = outcome.text || { en: "", ua: "" };
    run.event.step = "result";
  }

  function chooseEvent(index) {
    if (run.phase !== "event" || run.event.step !== "choose") return;
    const choice = eventData()?.choices[index];
    if (!choice || run.gold < (choice.cost || 0)) return;
    if (choice.remove && run.deck.length <= MIN_DECK) return;
    const before = run.gold;
    run.gold -= choice.cost || 0;
    run.event.gold -= before - run.gold;
    run.event.choice = index;
    if (choice.outcomes) {
      const total = choice.outcomes.reduce((sum, item) => sum + item.w, 0);
      let roll = Math.random() * total;
      const outcome =
        choice.outcomes.find((item) => (roll -= item.w) < 0) ||
        choice.outcomes[0];
      applyOutcome(outcome);
    } else if (choice.pick || choice.pickAlly || choice.pickSidekick) {
      const kind = choice.pickAlly
        ? "ally"
        : choice.pickSidekick
          ? "sidekick"
          : "any";
      const count = choice.pick || choice.pickAlly || choice.pickSidekick;
      const keys = ownedKeys();
      const fresh = uniqueByKey(freshPool()).filter(
        (card) => !keys.has(card.key),
      );
      const pool = eventPool(fresh, kind);
      run.event.options = pickMany(pool.length ? pool : fresh, count).map(
        (card) => card.id,
      );
      run.event.step = "pickCard";
    } else if (choice.remove) {
      run.event.step = "pickRemove";
    }
    save();
  }

  function eventPick(cardId) {
    if (run.phase !== "event") return;
    const step = run.event.step;
    const choice = eventData()?.choices[run.event.choice];
    if (step === "pickCard" && run.event.options.includes(cardId)) {
      run.deck.push(cardId);
      run.event.cards = [cardId];
      run.event.result = {
        en: "You take the card.",
        ua: "Ти береш карту.",
      };
    } else if (step === "pickRemove") {
      removeCard(cardId);
      run.event.removed = cardId;
      const before = run.gold;
      run.gold += bonusGold(choice?.gold || 0);
      run.event.gold += run.gold - before;
      run.event.result = choice?.text || { en: "Done.", ua: "Готово." };
    } else {
      return;
    }
    run.event.step = "result";
    save();
  }

  function skipEventPick() {
    if (run.phase !== "event") return;
    run.event.result = { en: "You walk away.", ua: "Ти йдеш геть." };
    run.event.step = "result";
    save();
  }

  function leave() {
    if (["shop", "event", "rest"].includes(run.phase)) finishNode();
  }

  function abandon() {
    endRun(false);
    save();
  }

  function reset() {
    const best = run.best;
    Object.assign(run, emptyRun(), { best });
    save();
  }

  return {
    run,
    history,
    eventData,
    heroCards,
    getCard,
    reachable,
    nodeById,
    kindOf,
    hpScale,
    foeScale,
    bossCutNow,
    botLevelFor,
    constants: { BASE_DECK, MIN_DECK, REROLL_PRICE, SUPPLIES_GOLD, DICE_PRICE },
    startRun,
    pickHero,
    confirmDeck,
    enterNode,
    startBattle,
    syncBattle,
    resumeBattle,
    snapshotBattle,
    startLevel,
    pickReward,
    pickPack,
    leavePacks,
    restHeal,
    restSupplies,
    restDice,
    restDicePick,
    canRestDice,
    canRestHeal,
    healAmount,
    buy,
    rerollShop,
    chooseEvent,
    eventPick,
    skipEventPick,
    gestureState,
    chooseGesture,
    gestureTargets,
    pickGestureNode,
    cancelGesture,
    keepForeseen,
    mapFx,
    clearMapFx,
    openSandbox,
    closeSandbox,
    sandboxOracle,
    sandboxFate,
    swapForeseen,
    giveCard,
    takeGift,
    pickFate,
    leaveFate,
    leave,
    abandon,
    reset,
  };
}
