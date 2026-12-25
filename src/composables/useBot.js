import { centreOf } from "../mapCentre";
import { botDiag } from "../botDiag.js";
import { BOT_STYLES } from "../botStyles";
import { archetypeLean, archetypeOf } from "../botArchetypes";
import { tempoOf } from "../botTempo";
import { guideCard } from "../botGuides";
import { onBeforeUnmount, onMounted, reactive, toRaw } from "vue";
import { getMap } from "../gameMaps.js";
import { isPinnedLink } from "../rexPins.js";
import { getCard, getHero } from "../gameDecks.js";
import { botProfiles } from "../botProfiles.js";
import {
  cardId,
  cardInfo,
  heroInfo,
  heroSettingKeys,
  kidInfo,
  loadBotData,
  matchupInfo,
} from "../botData.js";
import { mapView, useGame } from "./useGame.js";
import { createSearch, validReply, DEFAULT_WEIGHTS } from "./botSearch.js";

const TICK = 650;
const SLICE = 60;
const REST = 20;
export const botPace = { hold: false, die: false };
export const botCoach = reactive({
  on: false,
  ask: null,
  reply: null,
  pick: null,
  boostDone: null,
  all: true,
});
const COACH_MINOR = ["promptBoost", "promptAttackWith"];
const DOOM_TOP = 5;
const COACH_BOARD = ["promptMoveSpace", "promptMoveSidekick", "promptMoveWith"];
const COACH_KEEP = [
  "promptAttackCard",
  "promptSchemeCard",
  "promptAttackWith",
  "promptAttackTarget",
];
const COACH_PROMPTS = [
  "promptAttackCard",
  "promptDefenseCard",
  "promptSchemeCard",
  "promptBoost",
  "promptAttackWith",
  "promptAttackTarget",
];
const other = (seat) => (seat === "p1" ? "p2" : "p1");
const isAttackCard = (card) =>
  card && card.type !== "defense" && card.type !== "scheme" && card.value;
const isDefenseCard = (card) =>
  card && card.type !== "attack" && card.type !== "scheme";
const cardPower = (card) => (card.value ?? 0) + (card.boost ?? 0) * 0.35;
let currentStore = loadBotData();
const leanOf = (card) =>
  card.type === "versatile" ? cardInfo(card, currentStore).lean - 5 : 0;
const attackPower = (card) =>
  cardPower(card) - (card.type === "versatile" ? 0.3 : 0) + leanOf(card) * 0.15;
const defensePower = (card) =>
  cardPower(card) - (card.type === "versatile" ? 0.3 : 0) - leanOf(card) * 0.15;
const FOE_TARGET = /^(each|any|all|one|an?|the|that|opposing|up to)\b/;
const damageParts = (card) => {
  if (!card || card.type !== "scheme") return [];
  const parts = [];
  for (const sentence of (card.text?.en || "").toLowerCase().split(".")) {
    for (const found of sentence.matchAll(/deal (\d+) damage to ([^.]*)/g)) {
      if (!FOE_TARGET.test(found[2])) continue;
      parts.push({ n: Number(found[1]), target: found[2], sentence });
    }
  }
  return parts;
};
const schemeDamage = (card) =>
  damageParts(card).reduce((best, part) => Math.max(best, part.n), 0);
const HEAL = /recover|heal|regain/i;
const BOLD_AGGRO = 1.5;
const RIDE_STEPS = 4;
const RIDER_RULED = [
  "promptHellCycle",
  "promptPenanceSpend",
  "promptDevilSpend",
];
const FOE_DISCARDS = ["promptChooseFoeDiscard", "promptConfrontPick"];
const KID_HEROES = ["dr-jill-trent", "black-panther"];

const noneDrawn = (total, kept, draws) => {
  let chance = 1;
  for (let i = 0; i < draws; i++) {
    if (kept - i <= 0) return 0;
    chance *= (kept - i) / (total - i);
  }
  return chance;
};
const chanceOfAny = (total, hits, draws) =>
  total && draws > 0
    ? 1 - noneDrawn(total, total - hits, Math.min(draws, total))
    : 0;
const expectedMax = (values, draws) => {
  const total = values.length;
  const count = Math.min(draws, total);
  if (!total || count <= 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  let result = 0;
  let before = 0;
  let i = 0;
  while (i < total) {
    let j = i;
    while (j < total && sorted[j] === sorted[i]) j++;
    const upTo = noneDrawn(total, j, count);
    result += sorted[i] * (upTo - before);
    before = upTo;
    i = j;
  }
  return result;
};
const beliefCache = new Map();

const graphCache = new Map();
const reachCache = new Map();
const distCache = new Map();
const rangeCache = new Map();

function graphOf(mapId, doors = []) {
  if (doors.length) return { byId: mapView(mapId, doors).spaceById };
  if (!graphCache.has(mapId)) {
    const map = getMap(mapId);
    graphCache.set(mapId, {
      map,
      byId: new Map(map.spaces.map((space) => [space.id, space])),
    });
  }
  return graphCache.get(mapId);
}

const LEVEL_WEIGHTS = {
  normal: { budget: 1500, samples: 3 },
  hard: { budget: 1600, samples: 5 },
};

export { botDiag };

const brain = { worker: null, broken: false, asked: 0, waiting: new Map() };

const remoteBrain = () => {
  if (brain.broken || typeof document === "undefined") return null;
  if (globalThis.botWorker) return null;
  if (typeof Worker === "undefined") return null;
  if (brain.worker) return brain.worker;
  try {
    brain.worker = new Worker(new URL("../botWorker.js", import.meta.url), {
      type: "module",
    });
    brain.worker.onmessage = ({ data }) => {
      const reply = brain.waiting.get(data.id);
      brain.waiting.delete(data.id);
      if (data.error) botDiag.error = `worker: ${data.error}`;
      reply?.(data.error ? undefined : data.found);
    };
    brain.worker.onerror = () => {
      brain.broken = true;
      for (const reply of brain.waiting.values()) reply(undefined);
      brain.waiting.clear();
    };
  } catch {
    brain.broken = true;
    return null;
  }
  return brain.worker;
};

const plain = (value) => (value ? JSON.parse(JSON.stringify(value)) : value);

const storedCopy = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export function useBot(options = {}) {
  const engine = useGame();
  const manual = Boolean(options.manual);
  const trace = (text) => {
    botDiag.trace.push(`${engine.game.turnNo}:${engine.game.actions} ${text}`);
    if (botDiag.trace.length > 40) botDiag.trace.shift();
  };
  const { game } = engine;
  let timer = null;
  let thinking = null;
  let instant = false;
  let dry = false;
  let pending = null;
  let signature = "";
  let repeats = 0;
  let lastTarget = null;
  let idle = 0;
  let profile = {};
  let store = loadBotData();
  const guideOn = (seat) => weightsOf(seat).guide !== false;
  const ownerOf = (card) =>
    ["p1", "p2"].find((seat) => game.players[seat]?.heroId === card?.heroId);
  const rate = (card) => {
    const base = cardInfo(card, store);
    const extra = guideCard(card);
    if (!extra) return base;
    const owner = ownerOf(card);
    if (!owner || !guideOn(owner) || weightsOf(owner).guideCards === false)
      return base;
    const merged = { ...base, ...extra };
    merged.hold = merged.timing <= 1;
    merged.fodder = merged.boostWill >= 8;
    return merged;
  };
  const patroclusUp = (seat) =>
    game.players[seat]?.heroId === "achilles" &&
    (game.players[seat].sidekicks || []).some((kid) => !kid.down);
  const achillesGuide = (seat) =>
    game.players[seat]?.heroId === "achilles" && guideOn(seat);
  const guidePart = (seat, name) =>
    achillesGuide(seat) && weightsOf(seat)[name] !== false;
  const achillesBias = (card, bot) => {
    if (!guidePart(bot, "guideBias") || card.heroId !== "achilles") return 0;
    const alive = patroclusUp(bot);
    const kind = fighterKind(bot);
    const asAttacker = game.combat?.attacker === bot;
    let bias = 0;
    if (asAttacker) {
      if (alive && card.key === "brothers-in-arms") bias += 3;
      if (alive && card.key === "battle-frenzy") bias -= 1.5;
      if (
        kind &&
        kind !== "hero" &&
        ["test-for-weakness", "skirmish"].includes(card.key)
      )
        bias -= 3;
      if (
        card.type === "versatile" &&
        handOf(bot).filter(fitDefense).length <= 2
      )
        bias -= 1;
    } else {
      if (!alive && card.key === "under-achilles-helm") bias -= 4;
      if (kind === "hero" && !alive && card.key === "skirmish") bias += 1.5;
    }
    return bias;
  };

  const styleOf = () => profile.style ?? BOT_STYLES.NEUTRAL;

  const usesAllowed = (card, context) => {
    if (!card) return true;
    const uses = rate(card).uses;
    return !uses || uses.includes(context);
  };
  const houdiniOn = (bot) =>
    game.players[bot]?.heroId === "harry-houdini" &&
    weightsOf(bot).houdiniPlan !== false;
  const HOUDINI_MOVE_BOOSTS = [
    "set-the-stage",
    "and-the-beautiful-bess",
    "vanishing-act",
    "all-part-of-the-show",
    "flourish",
  ];
  const houdiniBehind = (bot) =>
    handOf(bot).length < (game.players[other(bot)]?.hand?.length || 0);
  const houdiniMoveBoost = (bot, ids) => {
    const cards = ids.map(getCard).filter(Boolean);
    const hurt =
      (game.players[bot].maxHp ?? 99) - (game.players[bot].hp ?? 0) >= 2;
    const rank = (card) => {
      const at = HOUDINI_MOVE_BOOSTS.indexOf(card.key);
      if (at < 0) return 99;
      if (
        card.key === "set-the-stage" &&
        !game.players[other(bot)]?.hand?.length
      ) {
        return 3.5;
      }
      if (card.key === "all-part-of-the-show" && hurt) return 1.5;
      return at;
    };
    return (
      cards
        .filter((card) => rank(card) < 99)
        .sort((x, y) => rank(x) - rank(y))[0] || null
    );
  };
  const houdiniFix = (prompt, reply, bot) => {
    if (!houdiniOn(bot) || weightsOf(bot).houdini3 === false) return reply;
    const title = prompt.title;
    const options = prompt.options || [];
    if (
      prompt.boostOptions?.length &&
      game.turn === bot &&
      /^promptMove(With|Space|Sidekick)$|^promptManeuverDone$/.test(title)
    ) {
      const prep = houdiniPrep(bot, prompt.boostOptions);
      if (prep) return { boost: prep.id };
      if (reply?.boost) {
        const pick = houdiniMoveBoost(bot, prompt.boostOptions);
        if (pick) return { boost: pick.id };
        return answer({ ...prompt, boostOptions: [] }, bot);
      }
      return reply;
    }
    if (title === "promptAttackCard" && Array.isArray(reply) && reply.length) {
      const chosen = getCard(reply[0]);
      const pool = options.map(getCard).filter(Boolean);
      const find = (key) => pool.find((card) => card.key === key);
      const foeHand = game.players[other(bot)]?.hand?.length || 0;
      if (
        chosen?.key === "the-big-reveal" &&
        foeHand &&
        find("for-my-next-trick")
      ) {
        return [find("for-my-next-trick").id];
      }
      if (chosen?.key === "flourish" && foeHand && find("sleight-of-hand")) {
        return [find("sleight-of-hand").id];
      }
      const bess = pool.filter((card) => card.key === "and-the-beautiful-bess");
      if (chosen?.key === "flourish" && bess.length >= 2) return [bess[0].id];
    }
    return reply;
  };
  const revealGuard = (bot) => {
    const combat = game.combat;
    const seat = other(bot);
    if (!combat?.cardIds?.[seat]) return 0;
    const card = foeCombatCard(bot);
    if (!card) return foeAverageAttack(seat);
    const live = engine.liveValue?.(seat, card.id);
    return live ?? (card.value ?? 0) + (combat.boostTotal?.[seat] ?? 0);
  };
  const revealBoost = (options, bot) => {
    const combat = game.combat;
    const used = combat.boostLists?.[bot] || [];
    const pool = options.filter(
      (card) => card.key !== "set-the-stage" && (card.boost ?? 0) > 0,
    );
    if (!pool.length) return null;
    const byBoost = [...pool].sort((x, y) => (y.boost ?? 0) - (x.boost ?? 0));
    const trick = pool.find((card) => card.key === "misdirection");
    const open = !combat.cardIds?.[other(bot)];
    if (open) return byBoost[0];
    const value =
      engine.liveValue?.(bot, combat.cardIds[bot]) ??
      2 + (combat.boostTotal?.[bot] ?? 0);
    const guard = revealGuard(bot);
    if (!used.length) {
      const top = (byBoost[0]?.boost ?? 0) + (byBoost[1]?.boost ?? 0);
      if (value + top <= guard) return trick || null;
      if (trick) {
        const rest = byBoost.find((card) => card !== trick);
        if (value + (trick.boost ?? 0) + (rest?.boost ?? 0) > guard)
          return trick;
      }
      return byBoost[0];
    }
    const trickOnly =
      used.length === 1 &&
      getCard(used[0])?.key === "misdirection" &&
      value + (byBoost[0]?.boost ?? 0) <= guard;
    if (trickOnly) return null;
    return byBoost[0];
  };
  const sleightChoice = (bot) => {
    const combat = game.combat;
    if (!combat || combat.attacker !== bot) return null;
    const hand = handOf(bot).filter(fitAttack);
    if (!hand.length) return null;
    const boosts = handOf(bot)
      .filter((card) => card.key !== "set-the-stage")
      .map((card) => card.boost ?? 0)
      .sort((x, y) => y - x);
    const reach = (card) =>
      (card.value ?? 0) +
      (card.key === "the-big-reveal"
        ? (boosts[0] ?? 0) + (boosts[1] ?? 0)
        : ["flourish", "an-illusion-of-my-own-design", "grand-escape"].includes(
              card.key,
            )
          ? (boosts[0] ?? 0)
          : 0);
    const guard = revealGuard(bot);
    const best = bestBy(
      hand,
      (card) => reach(card) + (card.key === "the-big-reveal" ? 0.5 : 0),
    );
    const now = getCard(combat.cardIds?.[bot])?.value ?? 1;
    if (reach(best) > guard && reach(best) > now) return best;
    return hand.find((card) => card.key === "for-my-next-trick") || null;
  };
  const houdiniPrep = (bot, ids) => {
    const cards = ids.map(getCard).filter(Boolean);
    const byKey = (key) => cards.find((card) => card.key === key);
    const foeHand = game.players[other(bot)]?.hand?.length || 0;
    return (
      (foeHand > 0 && byKey("set-the-stage")) ||
      byKey("and-the-beautiful-bess") ||
      null
    );
  };
  const fitAttack = (card) => isAttackCard(card) && usesAllowed(card, "attack");
  const fitDefense = (card) =>
    isDefenseCard(card) && usesAllowed(card, "defense");
  const deadBoost = (card) => {
    if (!card) return false;
    const uses = rate(card).uses;
    return Boolean(
      uses && uses.length && uses.every((u) => u === "boostManeuver"),
    );
  };

  const profileOf = (seat) => {
    const heroKey = game.players[seat]?.heroId;
    const edited = heroInfo(heroKey, store);
    const result = { ...(botProfiles[heroKey] || {}) };
    for (const name of heroSettingKeys) {
      if (edited[name] !== undefined) result[name] = edited[name];
    }
    const foeKey = game.players[other(seat)]?.heroId;
    const foeData = getHero(foeKey);
    const foeNotes = store.heroes?.[foeKey] || {};
    if (foeNotes.pressMe) result.aggro = (result.aggro ?? 1) * foeNotes.pressMe;
    if (foeData) {
      const side =
        foeData.attack === "range" ? edited.vsRanged : edited.vsMelee;
      if (side !== undefined) result.approach = side;
      if (foeData.sidekick && edited.vsKids !== undefined) {
        result.heroFocus = edited.vsKids;
      }
      const left = (game.players[other(seat)]?.deck || []).length;
      if (edited.foeEmpty && left <= 4) {
        if (edited.foeEmpty > 0) result.aggro = (result.aggro ?? 1) * 1.3;
        else {
          result.aggro = (result.aggro ?? 1) * 0.7;
          result.fatigue = Math.max(result.fatigue ?? 1, 2);
        }
      }
    }
    const versus = matchupInfo(heroKey, foeKey, store);
    if (versus.aggroMul) result.aggro = (result.aggro ?? 1) * versus.aggroMul;
    if (versus.heroFocus !== undefined) result.heroFocus = versus.heroFocus;
    return result;
  };

  const withSeat = (seat, fn) => {
    const keepProfile = profile;
    const keepBot = game.bot;
    profile = profileOf(seat);
    game.bot = seat;
    try {
      return fn();
    } finally {
      profile = keepProfile;
      game.bot = keepBot;
    }
  };

  let tries = { key: "", count: {} };
  let schemePick = { key: "", id: null };
  let attackPick = { key: "", id: null };
  let inSim = false;
  let simTurn = -1;
  let saveSim = null;
  let planned = null;

  const reserve = (seat) => {
    const state = game.players[seat];
    const cards = [...(state.deck || []), ...(state.hand || [])]
      .map(getCard)
      .filter(Boolean);
    const drawers = cards.filter((card) =>
      /draw (\d+|until)/i.test(card.text?.en || ""),
    ).length;
    return (state.deck || []).length + (state.hp ?? 0) / 2 - drawers * 0.7;
  };

  const fatigueEdge = (bot) => reserve(bot) - reserve(other(bot));

  const weightCache = new Map();
  const fresh =
    (run) =>
    (...input) => {
      weightCache.clear();
      return run(...input);
    };
  const weightsOf = (seat) => {
    const hit = weightCache.get(seat);
    if (hit) return hit;
    const raw = toRaw(game);
    const own = toRaw(raw.weights)?.[seat] || toRaw(raw.weights)?.all || {};
    const value = {
      ...DEFAULT_WEIGHTS,
      ...(LEVEL_WEIGHTS[raw.botLevel] || {}),
      ...own,
    };
    weightCache.set(seat, value);
    return value;
  };
  const honest = (bot) => weightsOf(bot).honest === true;
  const archetype = (bot) => {
    const use = weightsOf(bot).archetypes;
    const kind = use ? archetypeOf(game.players[bot]?.heroId) : null;
    return kind && (use === true || use.includes(kind)) ? kind : null;
  };
  const tempo = (bot) => {
    const me = game.players[bot];
    const them = game.players[other(bot)];
    const hand = handOf(bot);
    return tempoOf({
      heroId: me.heroId,
      foeId: them.heroId,
      hand: hand.length,
      foeHand: handOf(other(bot)).length,
      hp: me.hp,
      foeHp: them.hp,
      deck: (me.deck || []).length,
      foeDeck: (them.deck || []).length,
      best: hand
        .filter(fitAttack)
        .reduce((top, card) => Math.max(top, card.value ?? 0), 0),
    });
  };
  const leanOf = (bot, hand) => {
    const kind = archetype(bot);
    if (!kind || weightsOf(bot).archetypeLean === false) return null;
    const foe = other(bot);
    const top = hand
      .filter(fitAttack)
      .reduce((best, card) => Math.max(best, card.value ?? 0), 0);
    return archetypeLean(kind, {
      hand: hand.length,
      foeHand: handOf(foe).length,
      deck: (game.players[bot].deck || []).length,
      foeDeck: (game.players[foe].deck || []).length,
      attackers: hand.filter(fitAttack).length,
      defenders: hand.filter(fitDefense).length,
      fuel: hand.filter((card) => /gain \d+ (free )?action/i.test(textOf(card)))
        .length,
      beats: top >= 4,
    });
  };

  const peek = (bot) => {
    const hand = handOf(other(bot));
    const value = (list) =>
      list.reduce((best, card) => Math.max(best, card.value ?? 0), 0);
    const attack = value(hand.filter(isAttackCard));
    const cancel = hand.some((card) => /cancel/i.test(textOf(card)));
    let soonAttack = attack;
    let soonCancel = cancel ? 1 : 0;
    if (weightsOf(bot).track !== false) {
      const deck = deckOf(other(bot));
      if (deck.length) {
        soonAttack =
          deck.reduce(
            (sum, card) =>
              sum +
              Math.max(attack, isAttackCard(card) ? (card.value ?? 0) : 0),
            0,
          ) / deck.length;
        if (!cancel) {
          soonCancel =
            (0.5 * deck.filter((card) => /cancel/i.test(textOf(card))).length) /
            deck.length;
        }
      }
    }
    return {
      soonAttack,
      soonCancel,
      attack,
      defense: value(hand.filter(isDefenseCard)),
      boost: hand.reduce((best, card) => Math.max(best, card.boost ?? 0), 0),
      size: hand.length,
      noDefense: hand.some(isDefenseCard) ? 0 : 1,
      cancel: cancel ? 1 : 0,
    };
  };

  const knowledge = (bot) => {
    if (!honest(bot)) return peek(bot);
    const state = toRaw(game).players[other(bot)];
    if (!state) return peek(bot);
    const size = (state.hand || []).length;
    const combat = toRaw(game).combat;
    const down = combat?.cardIds?.[other(bot)];
    const covered =
      down &&
      !combat.shown?.[other(bot)] &&
      !combat.revealed?.[other(bot)] &&
      game.players[bot].heroId !== "spider-man";
    const ids = [
      ...(state.hand || []),
      ...(state.deck || []),
      ...(covered ? [down] : []),
    ];
    const key = `${size}|${ids.slice().sort().join(",")}`;
    if (beliefCache.has(key)) return beliefCache.get(key);
    const pool = ids.map(getCard).filter(Boolean);
    const belief = {
      attack: expectedMax(
        pool.map((card) => (isAttackCard(card) ? (card.value ?? 0) : 0)),
        size,
      ),
      defense: expectedMax(
        pool.map((card) => (isDefenseCard(card) ? (card.value ?? 0) : 0)),
        size,
      ),
      boost: expectedMax(
        pool.map((card) => card.boost ?? 0),
        size,
      ),
      size,
      noDefense:
        1 - chanceOfAny(pool.length, pool.filter(isDefenseCard).length, size),
      cancel: chanceOfAny(
        pool.length,
        pool.filter((card) => /cancel/i.test(textOf(card))).length,
        size,
      ),
    };
    if (beliefCache.size > 500) beliefCache.clear();
    beliefCache.set(key, belief);
    return belief;
  };
  let lastTurn = -1;
  let boostedAt = -1;
  let passedAt = -1;
  let turnManeuvers = 0;
  let sleightPick = null;
  let turnStart = { turn: null, space: null };
  let chain = { turn: null, attacks: 0 };
  const jeetsOf = (bot) =>
    handOf(bot).filter((card) => /^jeet-kune-do/.test(card.key));
  const adjacentTo = (space, seat) => {
    const near = distances(space);
    return fightersOf(seat).filter((item) => near.get(item.space) === 1);
  };
  const flankedFoes = (bot) =>
    fightersOf(other(bot)).filter(
      (foe) => adjacentTo(foe.space, bot).length >= 2,
    );
  const onFog = (space) => (game.fog || []).includes(space);
  const schemeBias = (card, bot) => {
    const hero = game.players[bot].heroId;
    const mine = heroOf(bot);
    if (hero === "invisible-man") {
      if (card.key === "vanish") {
        const full = handOf(other(bot)).length;
        if (full >= 7) return 5;
        if (full >= 6) return 2.5;
        return mine && mine.hp < mine.max ? 1 : 0;
      }
      if (card.key === "rolling-fog") return 1.5;
    }
    if (
      hero === "oda-nobunaga" &&
      card.key === "demon-king-of-the-sixth-heaven"
    )
      return 2 * flankedFoes(bot).length;
    if (hero === "black-panther" && card.key === "tactical-remote-scanning")
      return 2.5;
    if (hero === "bruce-lee" && card.key === "hoo-whaaaaa")
      return jeetsOf(bot).length < 3 ? 1.5 : 0;
    if (hero === "annie-christmas" && card.key === "a-few-more-pearls")
      return 1.5;
    return 0;
  };
  let lastHp = -1;

  let guessDoors = null;
  const doorsNow = () => guessDoors || toRaw(game).doors || [];
  const mapIdNow = () => {
    const doors = doorsNow();
    const id = toRaw(game).mapId;
    return doors.length ? `${id}#${doors.join()}` : id;
  };
  let graphNow = null;
  let graphKey = "";
  const byId = () => {
    const key = mapIdNow();
    if (!graphNow || graphKey !== key) {
      graphKey = key;
      graphNow = graphOf(toRaw(game).mapId, doorsNow()).byId;
    }
    return graphNow;
  };
  const withDoors = (doors, look) => {
    const saved = guessDoors;
    guessDoors = [...doors].sort();
    try {
      return look();
    } finally {
      guessDoors = saved;
    }
  };
  const spaceOf = (id) => byId().get(id);

  const bodies = () => {
    const players = toRaw(game).players;
    const list = [];
    for (const seat of ["p1", "p2"]) {
      const state = players[seat];
      if (state?.tail && !state.hidden && state.hp > 0)
        list.push([state.space, state.tail]);
    }
    return list;
  };
  const bodyKey = () => bodies().join(";");
  const endsOf = (id) => bodies().find((body) => body[0] === id) || [id];
  const cellsOf = (item) =>
    item.tail ? [item.space, item.tail] : [item.space];
  const foldBodies = (dist) => {
    for (const [head, tail] of bodies()) {
      const near = Math.min(
        dist.get(head) ?? Infinity,
        dist.get(tail) ?? Infinity,
      );
      if (near < Infinity) dist.set(head, near);
    }
    return dist;
  };

  const distances = (from) => {
    const cacheKey = `${mapIdNow()}|${from}|${bodyKey()}`;
    if (distCache.has(cacheKey)) return distCache.get(cacheKey);
    const queue = [...endsOf(from)];
    const dist = new Map(queue.map((id) => [id, 0]));
    let head = 0;
    while (head < queue.length) {
      const id = queue[head++];
      const node = spaceOf(id);
      for (const next of [...(node?.moves || []), ...(node?.secret || [])]) {
        if (!dist.has(next)) {
          dist.set(next, dist.get(id) + 1);
          queue.push(next);
        }
      }
    }
    distCache.set(cacheKey, foldBodies(dist));
    return dist;
  };

  const reachSet = (from, steps) => {
    const key = `${mapIdNow()}|${from}|${steps}|${bodyKey()}`;
    if (reachCache.has(key)) return reachCache.get(key);
    const large = bodies().some((body) => body[0] === from);
    const queue = [...endsOf(from)];
    const seen = new Map(queue.map((id) => [id, 0]));
    while (queue.length) {
      const id = queue.shift();
      if (seen.get(id) >= steps) continue;
      const node = spaceOf(id);
      const passages = large ? [] : node?.secret || [];
      for (const next of [...(node?.moves || []), ...passages]) {
        if (
          large &&
          seen.get(id) + 1 >= steps &&
          isPinnedLink(mapIdNow(), id, next)
        )
          continue;
        if (!seen.has(next)) {
          seen.set(next, seen.get(id) + 1);
          queue.push(next);
        }
      }
    }
    const result = new Set(seen.keys());
    reachCache.set(key, result);
    return result;
  };

  const linked = (a, b) => {
    const ends = endsOf(b);
    return endsOf(a).some((id) =>
      (spaceOf(id)?.links || []).some((next) => ends.includes(next)),
    );
  };

  const linkDistances = (from) => {
    const cacheKey = `links|${mapIdNow()}|${from}|${bodyKey()}`;
    if (distCache.has(cacheKey)) return distCache.get(cacheKey);
    const queue = [...endsOf(from)];
    const dist = new Map(queue.map((id) => [id, 0]));
    let head = 0;
    while (head < queue.length) {
      const id = queue[head++];
      for (const next of spaceOf(id)?.links || []) {
        if (!dist.has(next)) {
          dist.set(next, dist.get(id) + 1);
          queue.push(next);
        }
      }
    }
    distCache.set(cacheKey, foldBodies(dist));
    return dist;
  };

  const sharesZone = (a, b) => {
    const others = endsOf(b);
    return endsOf(a).some((from) => {
      const zones = spaceOf(from)?.zones || [];
      return others.some((to) =>
        (spaceOf(to)?.zones || []).some((zone) => zones.includes(zone)),
      );
    });
  };

  const attackPositions = (attack, target) => {
    if (attack === "range") {
      const key = `${mapIdNow()}|${target}|${bodyKey()}`;
      let list = rangeCache.get(key);
      if (!list) {
        list = [...byId().keys()].filter((id) => sharesZone(id, target));
        rangeCache.set(key, list);
      }
      return list;
    }
    if (attack === "reach") {
      const near = linkDistances(target);
      return [...near.keys()].filter(
        (id) => near.get(id) > 0 && near.get(id) <= 2,
      );
    }
    const ends = endsOf(target);
    if (ends.length < 2) return spaceOf(target)?.links || [];
    return [...new Set(ends.flatMap((id) => spaceOf(id)?.links || []))].filter(
      (id) => !ends.includes(id),
    );
  };

  const fightersOf = (seat) => {
    const state = toRaw(game).players[seat];
    if (!state) return [];
    const data = getHero(state.heroId);
    const list = [];
    if (state.hp > 0 && !state.hidden) {
      list.push({
        id: "hero",
        seat,
        isHero: true,
        core: true,
        space: state.space,
        tail: state.tail || null,
        strike: data.large ? "reach" : null,
        hp: state.hp,
        max: state.maxHp || state.hp,
        attack: state.upgrades?.some(
          (item) => item.id === "whizbang" && item.active,
        )
          ? "range"
          : data.attack,
        reach: data.reach || 0,
        move:
          (data.move ?? 3) +
          (state.upgrades?.some((item) => item.id === "merlin" && item.active)
            ? 1
            : 0) +
          (data.id === "eredin" &&
          !(state.sidekicks || []).some((kid) => !kid.down)
            ? 1
            : 0) +
          (state.machines || 0),
      });
    }
    for (const kid of state.sidekicks || []) {
      if (!kid.down && kid.space) {
        list.push({
          id: kid.id,
          seat,
          isHero: false,
          core:
            KID_HEROES.includes(state.heroId) ||
            kidInfo(state.heroId, store).importance >= 8,
          importance: kidInfo(state.heroId, store).importance,
          block: kidInfo(state.heroId, store).block,
          space: kid.space,
          hp: kid.hp,
          max: kid.maxHp || kid.hp,
          attack: kid.attack || data.sidekick?.attack,
          move: data.sidekick?.move ?? data.move ?? 3,
        });
      }
    }
    return list;
  };

  const nearestFoe = (space, bot) => {
    const dist = distances(space);
    let best = 60;
    for (const foe of fightersOf(other(bot))) {
      best = Math.min(best, (dist.get(foe.space) ?? 60) + (foe.core ? 0 : 3));
    }
    return best;
  };

  const footHit = (seat, targetSpace) => {
    const state = seat && toRaw(game).players[seat];
    if (!state?.foot?.length || state.heroId !== "shredder") return false;
    return state.foot.some((id) => id.split("|").includes(targetSpace));
  };

  const canHit = (fighter, from, targetSpace) =>
    footHit(fighter.seat, targetSpace) ||
    (fighter.reach > 0 &&
      (linkDistances(from).get(targetSpace) ?? 99) <= fighter.reach) ||
    (fighter.attack === "range"
      ? sharesZone(from, targetSpace)
      : linked(from, targetSpace));

  let simRoot = null;
  let mask = null;
  const masked = (seat) => {
    if (!inSim || !simRoot || seat !== simRoot) return null;
    const raw = toRaw(game);
    if (raw.bot === simRoot) return null;
    if (weightsOf(simRoot).foeBlind === false) return null;
    const state = raw.players[seat];
    if (!state) return null;
    const hand = state.hand || [];
    const deck = state.deck || [];
    const key = `${hand.length}|${deck.length}|${hand.join()}`;
    if (mask?.key !== key) {
      const pool = [...hand, ...deck].sort();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      mask = {
        key,
        hand: pool.slice(0, hand.length),
        deck: pool.slice(hand.length),
      };
    }
    return mask;
  };
  const handOf = (seat) =>
    (masked(seat)?.hand || toRaw(game).players[seat]?.hand || []).map(getCard);
  const deckOf = (seat) =>
    (masked(seat)?.deck || toRaw(game).players[seat]?.deck || []).map(getCard);

  const unseenOf = (bot) =>
    [...handOf(other(bot)), ...deckOf(other(bot))].filter(Boolean);

  const digFor = (bot) => {
    const foeHero = fightersOf(other(bot)).find((item) => item.isHero);
    if (!foeHero || foeHero.hp > 6) return 0;
    const hand = handOf(bot);
    const deck = deckOf(bot).filter(Boolean);
    if (!deck.length) return 0;
    const known = knowledge(bot);
    const guard = known.noDefense >= 1 ? 0 : known.defense + known.boost * 0.5;
    const boost = (skip) =>
      hand.reduce(
        (best, card) =>
          card === skip ? best : Math.max(best, card.boost ?? 0),
        0,
      );
    const kills = (card, extra) =>
      fitAttack(card) && (card.value ?? 0) + extra - guard >= foeHero.hp;
    if (hand.some((card) => kills(card, boost(card)))) return 0;
    const outs = deck.filter((card) => kills(card, boost(null))).length;
    return outs / deck.length;
  };

  const healsFoe = (foeSeat) => {
    const state = game.players[foeSeat];
    const data = state && getHero(state.heroId);
    if (!data) return false;
    const texts = [data.passive?.text?.en || ""];
    for (const entry of data.cards || []) texts.push(entry[4] || "");
    return texts.some((text) => HEAL.test(text));
  };

  const foeAverageAttack = (foeSeat) => {
    const data = getHero(game.players[foeSeat]?.heroId);
    const values = (data?.cards || [])
      .filter((entry) => entry[2] && entry[7] !== "defense")
      .flatMap((entry) => Array(entry[0]).fill(entry[2]));
    if (!values.length) return 3;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  };

  const schemeHit = (card, bot) => {
    const foeHero = fightersOf(other(bot)).find((item) => item.isHero);
    if (!foeHero) return 0;
    const mine = fightersOf(bot);
    return damageParts(card).reduce((best, part) => {
      if (/fog token|flanked|if at least/.test(part.sentence)) return best;
      if (/adjacent/.test(part.target)) {
        if (!mine.some((item) => linked(item.space, foeHero.space))) {
          return best;
        }
      } else if (/zone/.test(part.sentence)) {
        if (!mine.some((item) => sharesZone(item.space, foeHero.space))) {
          return best;
        }
      }
      return Math.max(best, part.n);
    }, 0);
  };

  const plan = (bot) => {
    const foeSeat = other(bot);
    const foeHero = fightersOf(foeSeat).find((fighter) => fighter.isHero);
    if (!foeHero || getHero(game.players[foeSeat].heroId).team) {
      return { finisher: false, turtle: false };
    }
    const inHand = handOf(bot).reduce(
      (sum, card) => sum + schemeHit(card, bot),
      0,
    );
    const inDeck = deckOf(bot).reduce(
      (sum, card) => sum + schemeDamage(card),
      0,
    );
    const safe = !healsFoe(foeSeat);
    const deckLeft = (game.players[bot].deck || []).length;
    const mine = fightersOf(bot).find((fighter) => fighter.isHero);
    const refill =
      handOf(bot).length <
        (profile.refill ?? (styleOf() === BOT_STYLES.PRESSURE ? 3 : 4)) &&
      Boolean(mine) &&
      mine.hp > foeHero.hp &&
      deckLeft > (game.players[foeSeat].deck || []).length &&
      deckLeft > 2;
    return {
      finisher: inHand >= foeHero.hp,
      turtle:
        refill ||
        (safe &&
          inHand < foeHero.hp &&
          inHand + inDeck >= foeHero.hp &&
          deckLeft > 2),
    };
  };

  const fear = (fighter, turtle) => {
    let base = fighter.isHero
      ? 1 + (1 - fighter.hp / fighter.max) * 1.5
      : (profile.kidFear ?? 0.5) * ((fighter.importance ?? 5) / 5);
    const known = knowledge(game.bot);
    if (
      known &&
      fighter.isHero &&
      (known.soonAttack ?? known.attack) + known.boost * 0.5 >= fighter.hp
    ) {
      base *= 2;
    }
    const styled =
      styleOf() === BOT_STYLES.PASS
        ? 1.4
        : styleOf() === BOT_STYLES.PRESSURE
          ? 0.6
          : 1;
    return base * styled * (turtle ? 3 : 1);
  };

  const coverage = (fighter, space, foe) => {
    const spots = [...reachSet(foe.space, foe.move)];
    const mine = reachSet(space, fighter.move);
    const covered = spots.filter((spot) =>
      [...mine].some((from) => canHit(fighter, from, spot)),
    );
    return covered.length / Math.max(spots.length, 1);
  };

  const threatSet = (fighter, space) => {
    const key = [
      "threat",
      mapIdNow(),
      fighter.seat,
      fighter.attack,
      fighter.reach || 0,
      fighter.move,
      space,
      bodyKey(),
    ].join("|");
    if (reachCache.has(key)) return reachCache.get(key);
    const from = [...reachSet(space, fighter.move)];
    const result = new Set(
      [...byId().keys()].filter((id) =>
        from.some((spot) => canHit(fighter, spot, id)),
      ),
    );
    reachCache.set(key, result);
    return result;
  };

  const exits = (foe, walls) => {
    const queue = [...endsOf(foe.space)];
    const seen = new Map(queue.map((id) => [id, 0]));
    while (queue.length) {
      const id = queue.shift();
      if (seen.get(id) >= foe.move) continue;
      const node = spaceOf(id);
      for (const next of [...(node?.moves || []), ...(node?.secret || [])]) {
        if (seen.has(next) || walls.has(next)) continue;
        seen.set(next, seen.get(id) + 1);
        queue.push(next);
      }
    }
    return [...seen.keys()];
  };

  const trapScore = (fighter, space, lead, bot) => {
    const walls = new Set(
      fightersOf(bot)
        .filter((item) => item.id !== fighter.id)
        .flatMap(cellsOf),
    );
    walls.add(space);
    const threat = threatSet(fighter, space);
    const safe = exits(lead, walls).filter((id) => !threat.has(id)).length;
    return 1 - safe / Math.max(1, reachSet(lead.space, lead.move).size);
  };

  const runnerScore = (fighter, space, bot) => {
    if (
      !fighter.isHero ||
      game.players[bot].heroId !== "invisible-man" ||
      weightsOf(bot).heroRules === false
    )
      return 0;
    return (onFog(space) ? 2 : 0) + 0.3 * Math.min(nearestFoe(space, bot), 6);
  };

  const positionScore = (fighter, space, bot, turtle = false) =>
    basePosition(fighter, space, bot, turtle) +
    runnerScore(fighter, space, bot);

  const centreLoss = (fighter, space) => {
    const centre = centreOf(byId(), mapIdNow(), fighter.attack === "range");
    return (
      (centre.need.get(space) ?? centre.moves + 4) -
      centre.moves +
      0.25 * Math.min(centre.away.get(space) ?? 8, 8)
    );
  };

  const centreWeight = (fighter, bot) => {
    if (!fighter.isHero) return 0;
    const knobs = weightsOf(bot);
    return fighter.attack === "range"
      ? (knobs.centreRange ?? 0.3)
      : (knobs.centreMelee ?? 0.1);
  };

  const basePosition = (fighter, space, bot, turtle = false) => {
    const foes = fightersOf(other(bot));
    if (!foes.length) return 0;
    const occupied = new Set(
      [...fightersOf(bot), ...foes]
        .filter((item) => item.space !== fighter.space)
        .flatMap(cellsOf),
    );
    const reachMine = reachSet(space, fighter.move);
    let exposure = 0;
    let strike = 0;
    let reachStrike = 0;
    for (const foe of foes) {
      const weight = foe.isHero ? 1 : foe.core ? 0.8 : 0.25;
      const reachFoe = reachSet(foe.space, foe.move);
      const spots = attackPositions(foe.strike || foe.attack, space);
      const spread = foe.strike
        ? Math.min(1, attackPositions("melee", space).length / spots.length)
        : 1;
      for (const spot of spots) {
        if (spot === space || !reachFoe.has(spot)) continue;
        if (spot !== foe.space && occupied.has(spot)) continue;
        const near = linked(spot, space);
        let cost;
        if (fighter.attack === "range") cost = near ? 1.2 : 1;
        else cost = near ? 0.35 : 1.6;
        const retaliate = attackPositions(
          fighter.strike || fighter.attack,
          spot,
        ).some((id) => id === space || reachMine.has(id));
        exposure += cost * weight * spread * (retaliate ? 1 : 1.4);
      }
      const prize = foe.isHero
        ? weight * (1 + Math.max(0, 1 - foe.hp / Math.max(foe.max || 14, 1)))
        : weight;
      if (canHit(fighter, space, foe.space)) strike += prize;
      else if (
        attackPositions(fighter.strike || fighter.attack, foe.space).some(
          (id) => reachMine.has(id),
        )
      ) {
        reachStrike = Math.max(reachStrike, prize);
      }
    }
    let blocked = 0;
    if (!fighter.isHero && fighter.block > 0) {
      const lead = fightersOf(bot).find((item) => item.isHero);
      if (lead) {
        for (const foe of foes) {
          if (foe.attack === "range") continue;
          const reachFoe = reachSet(foe.space, foe.move);
          for (const spot of attackPositions(
            foe.strike || foe.attack,
            lead.space,
          )) {
            if (spot === space && reachFoe.has(spot)) blocked += 1;
          }
        }
      }
    }
    const dist = nearestFoe(space, bot);
    const lead = foes.find((foe) => foe.isHero);
    const centreStep = centreWeight(fighter, bot);
    if (!turtle && game.turnNo === 1 && fighter.isHero && lead) {
      const shy = styleOf() === BOT_STYLES.PASS || profile.approach < 0;
      const pull = shy ? 0.01 : (weightsOf(bot).openPull ?? 0.4);
      return (
        4 * coverage(fighter, space, lead) -
        pull * dist -
        (centreStep ? centreStep * centreLoss(fighter, space) : 0)
      );
    }
    if (turtle)
      return -fear(fighter, true) * exposure + 0.2 * Math.min(dist, 8);
    const knobs = weightsOf(bot);
    const pace = knobs.tempoMove || 0;
    const mood = pace || knobs.tempoCover || knobs.tempoTrap ? tempo(bot) : 0;
    const slow = (knobs.tempoCover || 0) * Math.max(0, -mood);
    const rush = (knobs.tempoTrap || 0) * Math.max(0, mood);
    const aggro =
      (profile.aggro ?? 1) *
      (styleOf() === BOT_STYLES.PRESSURE ? 1.25 : 1) *
      (pace ? Math.exp(pace * mood) : 1);
    const early = game.turnNo <= 3;
    const cards = handOf(bot);
    const noDefense = !cards.some(fitDefense);
    const careful =
      fighter.isHero &&
      noDefense &&
      fighter.hp <= Math.max(5, (fighter.max || 14) * 0.4) &&
      (profile.aggro ?? 1) < 1.4 &&
      styleOf() !== BOT_STYLES.PRESSURE;
    const bare = (cards.length < 6 && noDefense) || careful;
    let contain = 0;
    if (profile.contain && fighter.isHero) {
      const zone = [...byId().keys()].filter((id) =>
        sharesZone(id, space),
      ).length;
      contain =
        (foes.some((foe) => foe.isHero && sharesZone(foe.space, space))
          ? 0.6
          : 0) -
        zone * 0.04;
    }
    const needsClose = cards.some(
      (card) => fitAttack(card) && /adjacent/i.test(textOf(card)),
    );
    const hugging =
      fighter.attack === "range" &&
      !needsClose &&
      foes.some((foe) => linked(space, foe.space));
    const approach =
      fighter.isHero && profile.approach
        ? profile.approach > 0
          ? -0.4 * dist
          : 0.3 * Math.min(dist, 6)
        : 0;
    const crowd =
      fighter.isHero &&
      !strike &&
      !careful &&
      cards.length >= 6 &&
      !(profile.approach < 0) &&
      styleOf() !== BOT_STYLES.PASS &&
      cards.some(fitAttack) &&
      cards.some(fitDefense)
        ? (knobs.crowd ?? 0.5) * (cards.length - 5)
        : 0;
    let escort = 0;
    const escortWeight =
      (knobs.escort ?? 0) + (fighter.block > 0 ? 0.5 * slow : 0);
    if (!fighter.isHero && escortWeight) {
      const own = fightersOf(bot).find((item) => item.isHero);
      if (own) {
        const gap = distances(space).get(own.space) ?? 9;
        escort -= escortWeight * Math.max(0, gap - 1);
        if (lead) {
          const total = distances(lead.space).get(own.space) ?? 99;
          const via =
            (distances(lead.space).get(space) ?? 99) +
            (distances(space).get(own.space) ?? 99);
          if (via === total && gap <= 2) escort += escortWeight * 2;
        }
      }
    }
    return (
      escort +
      approach -
      crowd * dist -
      (centreStep && !careful
        ? centreStep * (strike ? 0.3 : 1) * centreLoss(fighter, space)
        : 0) +
      (hugging ? -1.5 : 0) +
      (blocked * (fighter.block || 0) * 1.5 * (1 + slow)) / 10 +
      (rush && lead ? rush * trapScore(fighter, space, lead, bot) : 0) +
      (careful ? 1 : 2) * aggro * strike +
      0.8 * aggro * reachStrike * (careful ? 0.5 : 1) +
      contain -
      (fear(fighter, false) *
        Math.min(exposure, careful ? 12 : bare ? 8 : 4) *
        (bare
          ? careful
            ? 2.6
            : 1.5
          : Math.max(0, 0.5 - idle * 0.1) *
            (early ? 0.3 : 1) *
            (handOf(bot).length >= 7 ? 0.2 : 1))) /
        aggro -
      (strike ? 0 : 0.35 * aggro * dist * (early ? 2 : 1))
    );
  };

  const fighterAt = (space, bot) =>
    fightersOf(bot).find((item) => item.space === space);

  const missingHp = (bot) => {
    const me = game.players[bot];
    return Math.max(0, (me.maxHp || me.hp) - me.hp);
  };

  const textOf = (card) => (card?.text?.en || "").toLowerCase();
  const numberIn = (pattern, text) => {
    const found = pattern.exec(text);
    return found ? Number(found[1]) : 0;
  };

  const effectBonus = (card, bot) => {
    const text = textOf(card);
    let bonus = 0;
    bonus += 0.4 * numberIn(/draw (\d+) card/, text);
    bonus +=
      0.35 *
      Math.min(numberIn(/recover[s]? (\d+) health/, text), missingHp(bot));
    bonus += 0.6 * numberIn(/deal (\d+) damage/, text);
    if (/gain 1 action|free action/.test(text)) bonus += 1;
    if (/cancel/.test(text)) bonus += 0.6;
    const limit = numberIn(/(\d+) or less health/, text);
    if (limit && myHp(bot) > limit) bonus -= 2;
    return bonus;
  };

  const attackerName = (bot) => {
    const state = toRaw(game).players[bot];
    if (!state) return "";
    const data = getHero(state.heroId);
    const id = engine.attackingFighter?.(bot) ?? "hero";
    if (id === "hero")
      return (data?.name || "").split("&")[0].trim().toLowerCase();
    const kid = (state.sidekicks || []).find((item) => item.id === id);
    return (kid?.name || data?.sidekick?.name || "").toLowerCase();
  };

  const effectFire = (card, bot, guard, boost) => {
    const text = textOf(card);
    if (!/:/.test(text)) return 0;
    let fire = 0.3 + effectBonus(card, bot);
    const who = /if ([a-z .&'-]+?) played this card/.exec(text);
    if (who) {
      const name = attackerName(bot);
      const key = who[1].trim().split(" ").pop();
      if (name && !name.includes(key)) return -0.5;
    }
    const needsWin = /if you won|if you win|won the combat|if you dealt/.test(
      text,
    );
    if (needsWin && (card.value ?? 0) + boost <= guard) fire *= 0.2;
    return fire * (1 - 0.7 * foeCancel(bot));
  };

  const bestMoveGain = (bot, steps) => {
    const turtle = plan(bot).turtle;
    let total = 0;
    for (const me of fightersOf(bot)) {
      const range = steps ?? me.move;
      const now = positionScore(me, me.space, bot, turtle);
      let best = 0;
      for (const spot of reachSet(me.space, range)) {
        if (spot === me.space) continue;
        best = Math.max(best, positionScore(me, spot, bot, turtle) - now);
      }
      total += best * (me.isHero ? 1 : 0.4);
    }
    return Math.min(total, 3);
  };

  const foeCancel = (bot) => knowledge(bot).cancel;
  const foeCancelSoon = (bot) => {
    const known = knowledge(bot);
    return Math.max(known.cancel, known.soonCancel ?? 0);
  };

  const foeCombatCard = (bot) => {
    const combat = game.combat;
    if (!combat) return null;
    const seat = other(bot);
    if (!honest(bot)) return getCard(combat.cardIds?.[seat]);
    const seen = combat.shown?.[seat] || combat.revealed?.[seat];
    if (seen) return getCard(seen);
    if (combat.attacker === seat && game.players[bot].heroId === "spider-man") {
      return { value: getCard(combat.cardIds?.[seat])?.value ?? 0 };
    }
    return null;
  };

  const fighterKind = (bot) => game.combat?.fighters?.[bot];

  const playBias = (card, bot) => {
    const info = rate(card);
    const kind = fighterKind(bot);
    const who = kind ? ((info.who - 5) / 5) * (kind === "hero" ? 1 : -1) : 0;
    return (
      (info.timing - 5) * 0.15 -
      foeCancel(bot) * info.cancelCare * 0.25 +
      who +
      achillesBias(card, bot)
    );
  };

  const approachReach = (bot, steps) => {
    if (!handOf(bot).some(fitAttack)) return false;
    const foes = fightersOf(other(bot));
    const mine = fightersOf(bot).find((item) => item.isHero);
    if (!mine || !foes.length) return false;
    if (foes.some((foe) => canHit(mine, mine.space, foe.space))) return false;
    return [...reachSet(mine.space, steps)].some((spot) =>
      foes.some((foe) => canHit(mine, spot, foe.space)),
    );
  };

  const schemeValue = (card, bot) => {
    const text = textOf(card);
    const hand = handOf(bot).length - 1;
    let value = 0;
    let known = false;
    if (/opponent with a fighter in .* zone/.test(text)) {
      const mine = fightersOf(bot).find((item) => item.isHero);
      const inZone = fightersOf(other(bot)).some(
        (foe) => mine && sharesZone(foe.space, mine.space),
      );
      if (!inZone) return -9;
    }
    const drawN = numberIn(/draw (\d+) cards?/, text);
    const until = numberIn(/draw until you have (\d+) cards/, text);
    if (until) {
      value += 0.45 * Math.max(0, until - hand);
      known = true;
    } else if (drawN) {
      value += 0.45 * Math.min(drawN, Math.max(0, 7 - hand));
      known = true;
    }
    const heal = numberIn(/recover[s]? (\d+) health/, text);
    if (heal && !/unless/.test(text)) {
      value += 0.5 * Math.min(heal, missingHp(bot));
      known = true;
    }
    const damage = schemeHit(card, bot);
    if (damage) {
      value += 1.2 * damage;
      known = true;
    }
    if (/gain 1 (free )?action/.test(text)) {
      value += handOf(bot).some(fitAttack) ? 1 : 0.5;
      known = true;
    }
    if (
      /summon|revive|return|place/.test(text) &&
      /sidekick|raptor|sea dog/.test(text)
    ) {
      const fallen = (game.players[bot].sidekicks || []).filter(
        (kid) => kid.down || !kid.space,
      ).length;
      value += 1.3 * Math.min(fallen, 2);
      known = true;
    }
    const move = numberIn(/move [^.]*?up to (\d+) spaces/, text);
    if (move) {
      value += bestMoveGain(bot, move);
      known = true;
      if (/gain 1 (free )?action/.test(text) && approachReach(bot, move)) {
        value += 3;
      }
    }
    if (/excalibur/.test(text)) {
      value += handOf(bot).some((item) => /excalibur/i.test(item.name))
        ? 0
        : 1.4;
      known = true;
    }
    if (/shuffle your hand into your deck/.test(text)) {
      value -= 0.4 * Math.max(0, hand - 1);
    }
    const info = rate(card);
    const waiting = foeCancelSoon(bot) * info.cancelCare * 0.35;
    return (
      (known ? value + (info.importance - 5) * 0.15 : 0) -
      (5 - info.timing) * 0.35 -
      waiting
    );
  };

  const heroOf = (seat) => fightersOf(seat).find((item) => item.isHero) || null;
  const gapTo = (bot) => {
    const mine = heroOf(bot);
    const theirs = heroOf(other(bot));
    if (!mine || !theirs) return 0;
    return distances(mine.space).get(theirs.space) ?? 9;
  };
  const SCHEME_GATES = {
    "through-adversity": (bot) => {
      if (!devilRules(bot) || weightsOf(bot).devilScheme === false) return true;
      const mine = heroOf(bot);
      if (!mine) return false;
      const foes = fightersOf(other(bot));
      if (!foes.some((item) => !item.isHero)) return true;
      const close = foes.filter(
        (item) => (distances(mine.space).get(item.space) ?? 9) <= 1,
      );
      return close.length >= 2 || foes.some((item) => item.hp <= 1);
    },
    "party-wagon": (bot) => donatelloWagonOk(bot),
    "smoke-bomb": (bot) => donatelloSchemesInDiscard(bot) >= 3,
    "into-the-woods": () => false,
    "where-s-my-money": (bot) => {
      const rest = handOf(bot).filter(
        (card) => card.key !== "where-s-my-money",
      );
      const armed = rest.some(fitAttack) && rest.some(fitDefense);
      const kids = fightersOf(other(bot)).some((item) => !item.isHero);
      return game.first === bot && !kids && armed;
    },
    reinforce: (bot) => {
      const hurt = fightersOf(bot)
        .filter((item) => !item.isHero)
        .reduce((sum, item) => sum + (item.max - item.hp), 0);
      return handOf(bot).length <= 4 || hurt >= 2;
    },
    "hell-rides-with-me": (bot) =>
      riderFire(bot) <= (riderRules(bot) ? 2 : 0) || handOf(bot).length >= 8,
    "arrive-just-in-time": (bot) =>
      handOf(bot).length >= 6 && handOf(bot).some(fitAttack),
    "crash-through-the-trees": (bot) => {
      const theirs = heroOf(other(bot));
      return Boolean(theirs && theirs.hp <= theirs.max / 2 && gapTo(bot) >= 4);
    },
    "captain-s-orders": (bot) => (heroOf(other(bot))?.hp ?? 99) > 3,
    "vanish-into-murder": (bot) => {
      const mine = heroOf(bot);
      const theirs = heroOf(other(bot));
      if (!mine || !theirs) return false;
      const kids = fightersOf(other(bot)).filter((item) => !item.isHero);
      const swept =
        kids.length >= 2 &&
        kids.every(
          (item) => item.hp <= 1 && sharesZone(item.space, mine.space),
        );
      const guards = handOf(bot).filter(fitDefense).length;
      const pressed =
        gapTo(bot) <= 4 && (mine.hp <= mine.max / 2 || guards < 2);
      const chase = gapTo(bot) >= 5 && theirs.hp <= theirs.max * 0.6;
      return swept || pressed || chase;
    },
    "smoke-bomb": (bot) => {
      const state = game.players[bot];
      const grenade = (state.inventions || []).some(
        (id) => getCard(id)?.key === "electro-grenade",
      );
      const spent = (state.discard || []).filter(
        (id) => getCard(id)?.type === "scheme",
      ).length;
      return grenade && spent >= 2 && handOf(bot).filter(fitAttack).length >= 2;
    },
    "donatello-does-machines": (bot) =>
      (game.players[bot].discard || []).some((id) =>
        ["attack", "versatile", "defense"].includes(getCard(id)?.type),
      ),
    "master-of-disguise": (bot) => {
      const mine = heroOf(bot);
      if (!mine) return false;
      const guards = handOf(bot).filter(fitDefense).length;
      const pressed =
        gapTo(bot) <= 3 && (mine.hp <= mine.max / 2 || guards < 2);
      return pressed || handOf(bot).length >= 6;
    },
    nunchaku: (bot) =>
      handOf(bot).filter((card) => /^jeet-kune-do/.test(card.key)).length >= 2,
    "one-inch-punch": (bot) => {
      const hero = fightersOf(bot).find((item) => item.isHero);
      if (!hero) return false;
      const near = distances(hero.space);
      return fightersOf(other(bot)).some(
        (foe) => near.get(foe.space) === 1 && foe.hp <= 2,
      );
    },
    "a-few-more-pearls": (bot) => {
      const mine = heroOf(bot);
      if (!mine) return false;
      const near = adjacentTo(mine.space, other(bot));
      return near.length >= 2 || near.some((foe) => foe.hp <= 2);
    },
    "demon-king-of-the-sixth-heaven": (bot) => flankedFoes(bot).length > 0,
    "step-lightly": (bot) => {
      const mine = heroOf(bot);
      if (!mine) return false;
      const near = adjacentTo(mine.space, other(bot));
      return (
        near.length > 0 &&
        (onFog(mine.space) || near.some((foe) => foe.hp <= 1))
      );
    },
    "lord-kiso-s-final-stand": (bot) => {
      const hero = fightersOf(bot).find((item) => item.isHero);
      const foeHero = fightersOf(other(bot)).find((item) => item.isHero);
      return (
        (hero && (hero.max ?? hero.hp) - hero.hp >= 2) ||
        (foeHero && foeHero.hp <= 5)
      );
    },
  };
  const schemeOk = (card, bot) =>
    usesAllowed(card, "scheme") &&
    (!card.id ||
      !engine.schemePlayable ||
      engine.schemePlayable(bot, card.id)) &&
    (weightsOf(bot).schemeGates === false ||
      !SCHEME_GATES[card.key] ||
      SCHEME_GATES[card.key](bot));

  const passCard = (bot) => {
    const cards = handOf(bot).filter(
      (card) => card.type === "scheme" && schemeOk(card, bot),
    );
    const free = (card) =>
      /return it to your hand/i.test(textOf(card)) ? 5 : 0;
    return cards.length
      ? bestBy(cards, (card) => free(card) - rate(card).importance * 0.1)
      : null;
  };

  const bestScheme = (bot) =>
    handOf(bot)
      .filter((card) => card.type === "scheme" && schemeOk(card, bot))
      .reduce(
        (best, card) => {
          const value = schemeValue(card, bot);
          return value > best.value ? { card, value } : best;
        },
        { card: null, value: -Infinity },
      );

  const liveCard = (card, bot) => {
    if (weightsOf(bot).live === false || inSim) return card;
    const value = engine.previewValue(bot, card.id, true);
    return value === (card.value ?? 0) ? card : { ...card, value };
  };

  const attackUtility = (bot) => {
    const known = knowledge(bot);
    const cards = handOf(bot)
      .filter(fitAttack)
      .map((card) => liveCard(card, bot));
    if (!cards.length) return 0;
    const top = cards.reduce((best, card) =>
      attackPower(card) > attackPower(best) ? card : best,
    );
    const guard = known ? known.defense : 2;
    return (
      Math.max(0, (top.value ?? 0) - guard) + effectBonus(top, bot) * 0.5 + 0.5
    );
  };

  const mulliganPlan = (bot) => {
    const hand = handOf(bot);
    const kept = hand.find((card) =>
      (profile.keepInHand || []).includes(card.key),
    );
    if (kept) return { redraw: false, reason: "keepCard", card: kept.id };
    const good = hand.filter(fitAttack).length;
    const power = hand.reduce((sum, card) => sum + cardPower(card), 0);
    const average = power / Math.max(hand.length, 1);
    if (good < 2) return { redraw: true, reason: "fewAttacks", good };
    if (average < 2.2) return { redraw: true, reason: "weakHand" };
    return { redraw: false, reason: "fineHand", good };
  };

  const chooseMulligan = (bot) => {
    const plan = mulliganPlan(bot);
    const key = `mulligan:${bot}:${game.players[bot].hand.join(",")}`;
    if (botCoach.on && !dry && !inSim) {
      if (botCoach.reply?.key === key) {
        const { value } = botCoach.reply;
        botCoach.reply = null;
        return engine.chooseMulligan(Boolean(value), bot);
      }
      if (botCoach.ask) return;
      botCoach.ask = {
        key,
        kind: "mulligan",
        title: "promptMulligan",
        options: [false, true],
        labels: {},
        bot: plan.redraw,
        reason: plan.reason,
        reasonCard: plan.card || null,
        seat: bot,
        hand: [...game.players[bot].hand],
        turn: 0,
        actions: 0,
        snapshot: engine.stateView?.() || null,
      };
      return;
    }
    engine.chooseMulligan(plan.redraw, bot);
  };

  const startScore = (id, bot) => {
    const data = getHero(game.players[bot].heroId);
    const size = [...byId().keys()].filter((other) =>
      sharesZone(id, other),
    ).length;
    return data.attack === "range" ? size : -size;
  };

  const foeAt = (space, bot) =>
    fightersOf(other(bot)).find((foe) => foe.space === space);

  const targetScore = (foe) =>
    (foe.isHero ? (profile.heroFocus ?? 6) : foe.core ? 5 : 0) +
    (foe.hp <= 4 ? 2 : 0) -
    foe.hp * 0.3;

  const canCancel = (foe, bot) => {
    if (!foe) return true;
    const state = toRaw(game).players[other(bot)];
    const ids = honest(bot)
      ? [...(state.hand || []), ...(state.deck || [])]
      : state.hand || [];
    return ids
      .map(getCard)
      .some(
        (card) =>
          card &&
          isDefenseCard(card) &&
          /cancel/i.test(textOf(card)) &&
          (card.kind === "any" ||
            (foe.isHero ? card.kind === "hero" : card.kind === "sidekick")),
      );
  };

  const devilRules = (bot) =>
    game.players[bot]?.heroId === "daredevil" &&
    weightsOf(bot).heroRules !== false &&
    weightsOf(bot).devilRules !== false;

  const devilTarget = (foe, bot) =>
    devilRules(bot) &&
    handOf(bot).some((card) => card.key === "devil-of-hell-s-kitchen") &&
    !canCancel(foe, bot)
      ? 3
      : 0;

  const bestTarget = (options, bot) =>
    options.reduce((best, id) =>
      targetScore(foeAt(id, bot)) + devilTarget(foeAt(id, bot), bot) >
      targetScore(foeAt(best, bot)) + devilTarget(foeAt(best, bot), bot)
        ? id
        : best,
    );

  const combatFoe = (bot) => {
    const seat = other(bot);
    const id = engine.fighterNow?.(seat) || game.combat?.fighters?.[seat];
    return fightersOf(seat).find((item) => item.id === id) || lastTarget;
  };

  const bestBy = (options, scoreOf) => {
    let best = options[0];
    let bestScore = -Infinity;
    for (const id of options) {
      const value = scoreOf(id);
      if (value > bestScore) {
        best = id;
        bestScore = value;
      }
    }
    return best;
  };

  const bold = (bot) =>
    styleOf() === BOT_STYLES.PRESSURE ||
    (profileOf(bot).aggro ?? 1) >= BOLD_AGGRO;

  const occupiedBut = (me, bot) =>
    new Set(
      [...fightersOf(bot), ...fightersOf(other(bot))]
        .filter((item) => item.space !== me.space)
        .flatMap(cellsOf),
    );

  const extraAction = (bot) => {
    if (inSim || game.turn !== bot) return 0;
    const note = game.announce;
    if (!note?.open || note.kind !== "scheme" || note.player !== bot) return 0;
    return /gain 1 action/.test(textOf(getCard(note.cardId))) ? 1 : 0;
  };

  const canPress = (bot) =>
    weightsOf(bot).commit === false ||
    game.turn !== bot ||
    game.actions + extraAction(bot) > 0 ||
    bold(bot);

  const leavesTomoe = (me, spot, bot) => {
    if (!me.isHero || game.players[other(bot)]?.heroId !== "tomoe-gozen") {
      return false;
    }
    const tomoe = heroOf(other(bot));
    return Boolean(
      tomoe &&
      sharesZone(me.space, tomoe.space) &&
      !sharesZone(spot, tomoe.space),
    );
  };

  const strikeRisk = (me, spot, bot) => {
    const taken = occupiedBut(me, bot);
    return fightersOf(other(bot)).reduce((sum, foe) => {
      if (canHit(foe, foe.space, spot)) return sum + 10;
      if (game.actions < 2) return sum;
      const chased = [...reachSet(foe.space, foe.move)].some(
        (from) =>
          from !== spot &&
          (from === foe.space || !taken.has(from)) &&
          canHit(foe, from, spot),
      );
      return sum + (chased ? 4 : 0);
    }, 0);
  };

  const threatAt = (me, spot, bot) => {
    const taken = occupiedBut(me, bot);
    const foes = fightersOf(other(bot));
    const count = foes.filter((foe) =>
      [...reachSet(foe.space, foe.move)].some(
        (from) =>
          from !== spot &&
          (from === foe.space || !taken.has(from)) &&
          canHit(foe, from, spot),
      ),
    ).length;
    const still =
      weightsOf(bot).batFear !== false &&
      game.players[other(bot)]?.heroId === "golden-bat" &&
      foes.some(
        (foe) =>
          foe.isHero && foe.space !== spot && canHit(foe, foe.space, spot),
      );
    return count + (still ? 1 : 0);
  };

  const underFire = (bot) =>
    weightsOf(bot).dodge !== false &&
    game.turn === other(bot) &&
    game.actions > 0 &&
    handOf(other(bot)).length > 0 &&
    !bold(bot);

  const spotsVia = (me, id, left, bot) => {
    const taken = occupiedBut(me, bot);
    return [...reachSet(id, Math.max(left, 0))].filter(
      (spot) => spot === id || !taken.has(spot),
    );
  };

  const dodgeSpot = (me, options, left, bot, turtle) => {
    const stay = strikeRisk(me, me.space, bot);
    const rows = options
      .filter((id) => !leavesTomoe(me, id, bot))
      .map((id) => {
        const spots = spotsVia(me, id, left - 1, bot)
          .filter((spot) => !leavesTomoe(me, spot, bot))
          .map((spot) => ({
            risk: strikeRisk(me, spot, bot),
            score: positionScore(me, spot, bot, turtle),
          }));
        return spots.reduce(
          (best, spot) =>
            spot.risk < best.risk ||
            (spot.risk === best.risk && spot.score > best.score)
              ? { ...spot, id }
              : best,
          { risk: Infinity, score: -Infinity, id },
        );
      });
    if (!rows.length) return null;
    const pick = rows.reduce((best, row) =>
      row.risk < best.risk || (row.risk === best.risk && row.score > best.score)
        ? row
        : best,
    );
    if (pick.risk < stay) return pick.id;
    if (stay || pick.risk > stay) return null;
    const now = positionScore(me, me.space, bot, turtle);
    return pick.score > now + 0.2 ? pick.id : null;
  };

  const RESHUFFLE = { "devil-of-hell-s-kitchen": 5 };
  const deckLead = (bot) => {
    const size = (seat) => (game.players[seat]?.deck || []).length;
    const back = handOf(bot).reduce(
      (sum, card) => sum + (RESHUFFLE[card.key] || 0),
      0,
    );
    return size(bot) + back - size(other(bot));
  };
  const outlasting = (bot) =>
    Boolean(weightsOf(bot).deckRun ?? profile.deckRun) &&
    game.turnNo > 2 &&
    deckLead(bot) > 0;
  const guardMin = (bot) => profile.guardMin ?? weightsOf(bot).guardMin;

  const spent = (me, bot) =>
    Boolean(weightsOf(bot).retreat ?? profile.retreat) &&
    me.isHero &&
    game.turnNo > 2 &&
    game.turn === bot &&
    (game.actions + extraAction(bot) <= 0 || outlasting(bot)) &&
    handOf(other(bot)).length > 0;

  const escapeBoost = (me, prompt, bot) => {
    if (!prompt.boostOptions?.length || me.hp > 5) return null;
    const left = prompt.left ?? me.move;
    const safe = (steps) =>
      spotsVia(me, me.space, steps, bot).some(
        (spot) => !threatAt(me, spot, bot),
      );
    if (safe(left)) return null;
    const guards = handOf(bot).filter(fitDefense).length;
    const pool = prompt.boostOptions
      .map(getCard)
      .filter(
        (card) =>
          card?.boost > 0 &&
          !profile.keep?.includes(card.key) &&
          guards - (fitDefense(card) ? 1 : 0) >= 1 &&
          safe(left + card.boost),
      );
    return pool.length ? cheapest(pool).id : null;
  };

  const retreatSpot = (me, options, prompt, bot) => {
    const left = prompt.left ?? me.move;
    const worth = (spot) =>
      -10 * threatAt(me, spot, bot) +
      Math.min(nearestFoe(spot, bot), 5) -
      (leavesTomoe(me, spot, bot) ? 4 : 0);
    const ahead = (id) =>
      Math.max(
        ...spotsVia(me, id, left - (prompt.costs?.[id] ?? 1), bot).map(worth),
      );
    const pick = bestBy(options, (id) => ahead(id) + 0.01 * worth(id));
    return ahead(pick) > worth(me.space) ? pick : null;
  };

  const freeWithin = (me, steps, bot) => {
    const taken = occupiedBut(me, bot);
    return [...reachSet(me.space, steps)].filter(
      (id) => id !== me.space && !taken.has(id),
    );
  };

  const landingSpot = (me, options, bot) => {
    const foes = fightersOf(other(bot));
    const strikes = (spot) => foes.filter((foe) => canHit(me, spot, foe.space));
    const ready =
      game.turn === bot && game.actions > 0 && handOf(bot).some(fitAttack);
    if (ready) {
      const close = options.filter((id) => strikes(id).length);
      if (close.length) {
        return bestBy(
          close,
          (id) =>
            Math.max(...strikes(id).map(targetScore)) * 2 -
            threatAt(me, id, bot) +
            positionScore(me, id, bot, false) * 0.1,
        );
      }
    }
    return bestBy(
      options,
      (id) => -10 * threatAt(me, id, bot) + positionScore(me, id, bot, false),
    );
  };

  const answerSpace = (prompt, bot) => {
    const steady = prompt.transit?.length
      ? prompt.options.filter((id) => !prompt.transit.includes(id))
      : prompt.options;
    const options = !steady.length && prompt.required ? prompt.options : steady;
    if (!options.length) return null;
    const title = prompt.title;
    const state = plan(bot);
    if (prompt.exact) {
      const routes = engine.movePlan(prompt)?.routes || {};
      const ends = Object.keys(routes);
      const me = fightersOf(bot).find((item) => item.id === prompt.fighter);
      if (!ends.length || !me) return options[0];
      const goal = bestBy(ends, (id) =>
        positionScore(me, id, bot, state.turtle),
      );
      return routes[goal][1];
    }
    if (prompt.burn && isRider(bot) && !riderRules(bot)) {
      const hero = fightersOf(bot).find((item) => item.isHero);
      const stand = hero || { attack: "melee", move: 4, hp: 1, max: 1 };
      return bestBy(
        options,
        (id) =>
          (prompt.burn[id] || 0) * 100 +
          positionScore(stand, id, bot, state.turtle),
      );
    }
    if (
      title === "promptEscapeArtist" &&
      houdiniOn(bot) &&
      weightsOf(bot).houdiniRetreat !== false &&
      houdiniBehind(bot)
    ) {
      return bestBy(options, (id) => nearestFoe(id, bot));
    }
    if (title === "promptEscapeArtist" && weightsOf(bot).fly !== false) {
      const me = fightersOf(bot).find((item) => item.id === prompt.fighter);
      if (me) return landingSpot(me, options, bot);
    }
    if (title === "promptPlaceShadow") {
      return bestBy(options, (id) => -nearestFoe(id, bot));
    }
    if (title === "promptMoveShadowFrom") {
      return bestBy(options, (id) => nearestFoe(id, bot));
    }
    if (title === "promptTrissBlast") {
      const foes = options.filter((id) =>
        fightersOf(other(bot)).some((item) => item.space === id),
      );
      return foes[0] ?? options[0];
    }
    if (
      title === "promptElektraRise" ||
      title === "promptHandRise" ||
      title === "promptHandsOfRed" ||
      title === "promptSummonKako" ||
      title === "promptBreach" ||
      title === "promptSlyMonkey" ||
      title === "promptMoonlight" ||
      title === "promptAttraction" ||
      title === "promptChaotician"
    ) {
      return bestBy(options, (id) => -nearestFoe(id, bot));
    }
    if (title === "promptWukongClone") {
      const st = game.players[bot];
      const alive = st.sidekicks.filter((kid) => !kid.down).length;
      if (st.hp <= 6 || alive >= 3) return null;
      return bestBy(options, (id) => -nearestFoe(id, bot));
    }
    if (title === "promptSnakeroot") {
      return game.players[bot].hp <= 4 ? options[0] : null;
    }
    if (title === "promptHordesReturn") {
      return bestBy(options, (id) => -nearestFoe(id, bot));
    }
    if (title === "promptIcyGuile" || title === "promptFoulReturn") {
      return options[0] ?? null;
    }
    if (title === "promptHorde") {
      const foes = fightersOf(other(bot));
      return bestBy(options, (id) =>
        foes.some((item) => item.space === id)
          ? 10 + (foes.some((item) => item.space === id && item.isHero) ? 5 : 0)
          : 0,
      );
    }
    if (
      title === "promptSummonSquirrel" ||
      title === "promptSummonSquirrelAny"
    ) {
      const crowd = (id) =>
        ["p1", "p2"].reduce(
          (sum, owner) =>
            sum +
            (game.players[owner]?.sidekicks || []).filter(
              (kid) => kid.small && !kid.down && kid.space === id,
            ).length,
          0,
        );
      return bestBy(options, (id) => -nearestFoe(id, bot) * 3 - crowd(id));
    }
    if (title === "promptSummonWolf") {
      return bestBy(options, (id) => -nearestFoe(id, bot));
    }
    if (title === "promptTail" || title === "promptTailStay") {
      const mine = (prompt?.owner || bot) === bot;
      const foes = fightersOf(prompt?.owner ? other(prompt.owner) : other(bot));
      const gap = (id) =>
        foes.reduce(
          (sum, foe) => sum + Math.min(6, distances(foe.space).get(id) ?? 9),
          0,
        );
      return bestBy(options, (id) => (mine ? gap(id) : -gap(id)));
    }
    if (title === "promptPlaceTrap") {
      return bestBy(options, (id) => -nearestFoe(id, bot));
    }
    if (title === "promptDetonateTrap") {
      const foes = fightersOf(other(bot));
      return bestBy(
        options,
        (id) => foes.filter((foe) => linked(id, foe.space)).length,
      );
    }
    if (title === "promptChosenFateTarget") {
      const mine = fightersOf(bot).filter((item) =>
        options.includes(item.space),
      );
      if (!mine.length) return options[0];
      return mine.reduce((a, b) => (b.hp > a.hp ? b : a)).space;
    }
    if (title === "promptTeamTactics") {
      const own = fightersOf(bot).map((item) => item.space);
      const hero = fightersOf(bot).find((item) => item.isHero);
      if (hero && options.includes(hero.space)) return hero.space;
      return options.find((id) => own.includes(id)) || null;
    }
    if (title === "promptAttackWith") {
      return bestBy(options, (id) => {
        const me = fighterAt(id, bot);
        if (!me) return 0;
        const targets = fightersOf(other(bot)).filter((foe) =>
          canHit(me, id, foe.space),
        );
        const top = targets.length
          ? Math.max(...targets.map(targetScore))
          : -10;
        const prefer = handOf(bot)
          .filter(fitAttack)
          .map((card) => (rate(card).who - 5) / 5);
        const lean = prefer.length
          ? prefer.reduce((sum, value) => sum + value, 0) / prefer.length
          : 0;
        const odaKid =
          game.players[bot].heroId === "oda-nobunaga" &&
          !me.isHero &&
          handOf(bot).some(
            (card) => card.kind === "sidekick" && fitAttack(card),
          )
            ? 3
            : 0;
        return (
          top +
          odaKid +
          (me.isHero ? 0 : 0.5) +
          lean * (me.isHero ? 0.6 : -0.6) +
          me.hp * 0.01
        );
      });
    }
    if (prompt.paths) {
      const lookup = new Map(
        (getMap(game.mapId).paths || []).map((path) => [path.id, path]),
      );
      const foesNow = fightersOf(other(bot));
      const mineNow = fightersOf(bot);
      const at = (path, list) =>
        list.filter((item) => item.space === path.a || item.space === path.b);
      const near = (path, list) =>
        Math.min(
          9,
          ...list.flatMap((item) => [
            distances(path.a).get(item.space) ?? 9,
            distances(path.b).get(item.space) ?? 9,
          ]),
        );
      const score = (id) => {
        const path = lookup.get(id);
        if (!path) return -99;
        const foes = at(path, foesNow);
        const mine = at(path, mineNow);
        return (
          foes.filter((item) => item.isHero).length * 4 +
          foes.filter((item) => !item.isHero).length * 2 +
          mine.filter((item) => item.isHero).length * 1.5 +
          mine.filter((item) => !item.isHero).length * 0.5 -
          near(
            path,
            foesNow.filter((item) => item.isHero),
          ) *
            0.3
        );
      };
      return bestBy(options, score);
    }
    if (
      game.players[bot].heroId === "invisible-man" &&
      weightsOf(bot).heroRules !== false
    ) {
      const foesNow = fightersOf(other(bot));
      const far = (id) =>
        Math.min(6, ...foesNow.map((foe) => distances(id).get(foe.space) ?? 9));
      const fogs = game.fog || [];
      const spread = (id, skip) => {
        const others = fogs.filter((spot) => spot !== skip && spot !== id);
        if (!others.length) return 0;
        return Math.min(
          4,
          ...others.map((spot) => distances(id).get(spot) ?? 9),
        );
      };
      if (title === "promptVanishReturn") {
        return bestBy(options, (id) => (fogs.includes(id) ? 3 : 0) + far(id));
      }
      if (title === "promptFogPick") {
        const mine = heroOf(bot);
        return bestBy(options, (id) =>
          id === mine?.space ? -5 : -far(id) - spread(id, null),
        );
      }
      if (title === "promptFogTo" || title === "promptFogPlace") {
        return bestBy(options, (id) => spread(id, null) + 0.5 * far(id));
      }
    }
    if (title === "promptTrackPlace") {
      const empty = options.filter(
        (id) => !foeAt(id, bot) && !fighterAt(id, bot),
      );
      const lead = heroOf(bot);
      if (!lead) return options[0];
      return bestBy(empty.length ? empty : options, (id) =>
        positionScore(lead, id, bot, state.turtle),
      );
    }
    const foes = options.filter((id) => foeAt(id, bot));
    if (title === "promptAttackTarget" || foes.length === options.length) {
      const pick = bestTarget(foes, bot);
      lastTarget = foeAt(pick, bot);
      return pick;
    }
    if (title === "promptMoveSpace" && riderRules(bot) && game.turn === bot) {
      const me = fightersOf(bot).find((item) => item.id === prompt.fighter);
      if (me) {
        const boost = prompt.boostOptions?.length && boostToReach(prompt, bot);
        return boost ? { boost } : riderMove(prompt, me, bot);
      }
    }
    if (
      prompt.boostOptions?.length &&
      houdiniOn(bot) &&
      game.turn === bot &&
      /^promptMove(With|Space|Sidekick)$|^promptManeuverDone$/.test(title)
    ) {
      const prep = houdiniPrep(bot, prompt.boostOptions);
      if (prep) return { boost: prep.id };
    }
    if (
      prompt.boostOptions?.length &&
      /^promptMove(With|Space|Sidekick)$/.test(title)
    ) {
      const boost = boostToReach(prompt, bot);
      if (boost) return { boost };
      const spare = prompt.boostOptions
        .map(getCard)
        .filter((card) => card && card.boost > 0 && deadBoost(card));
      if (spare.length && handOf(bot).length >= 7) {
        return {
          boost: spare.reduce((a, b) => (b.boost > a.boost ? b : a)).id,
        };
      }
    }
    if (title === "promptMoveFoe" && fightersOf(bot).some((f) => f.isHero)) {
      const lead = game.players[bot].heroId === "tomoe-gozen";
      if (lead && (!prompt.fighter || prompt.fighter === "hero")) {
        const pick = tomoePush(prompt, bot);
        if (pick !== undefined) return pick;
      }
    }
    if (title === "promptMoveFoe" && weightsOf(bot).push !== false) {
      const mine = fightersOf(bot).find((item) => item.isHero);
      const foes = fightersOf(other(bot));
      const moving =
        foes.find(
          (item) =>
            item.id === (prompt.fighter || game.combat?.fighters?.[other(bot)]),
        ) || foes.find((item) => item.isHero);
      if (mine && moving) {
        const safety = (spot) =>
          Math.min(distances(spot).get(mine.space) ?? 9, 6) -
          (canHit(moving, spot, mine.space) ? 3 : 0) -
          (moving.attack === "range" && sharesZone(spot, mine.space) ? 1 : 0);
        const best = bestBy(options, safety);
        return safety(best) > safety(moving.space) + 0.01 ? best : null;
      }
    }
    if (title === "promptMoveWith") {
      let best = null;
      let bestGain = 0.5;
      for (const id of options) {
        const me = fighterAt(id, bot);
        if (!me) continue;
        const now = positionScore(me, me.space, bot, state.turtle);
        for (const spot of reachSet(me.space, me.move)) {
          if (spot === me.space) continue;
          const gain = positionScore(me, spot, bot, state.turtle) - now;
          if (gain > bestGain) {
            best = id;
            bestGain = gain;
          }
        }
      }
      return best;
    }
    if (title === "promptMoveSpace" || title === "promptMoveSidekick") {
      const me = fightersOf(bot).find((item) => item.id === prompt.fighter);
      if (!me) return null;
      const left = prompt.left ?? me.move;
      if (underFire(bot))
        return dodgeSpot(me, options, left, bot, state.turtle);
      if (spent(me, bot)) {
        const boost = escapeBoost(me, prompt, bot);
        return boost ? { boost } : retreatSpot(me, options, prompt, bot);
      }
      if (handOf(bot).some(fitAttack) && canPress(bot)) {
        const foes = fightersOf(other(bot));
        const taken = new Set(
          [...fightersOf(bot), ...foes]
            .filter((item) => item.space !== me.space)
            .flatMap(cellsOf),
        );
        const strikes = (spot) =>
          !taken.has(spot) && foes.some((foe) => canHit(me, spot, foe.space));
        if (strikes(me.space)) return null;
        const toStrike = options.filter(
          (id) =>
            strikes(id) ||
            [...reachSet(id, Math.max(left - 1, 0))].some(strikes),
        );
        if (toStrike.length) {
          const direct = toStrike.filter(strikes);
          return bestBy(direct.length ? direct : toStrike, (id) =>
            positionScore(me, id, bot, state.turtle),
          );
        }
      }
      const lastMove =
        me.isHero &&
        game.turn === bot &&
        game.actions <= 0 &&
        (profile.safeMove ?? weightsOf(bot).safeMove ?? 0.3) > 0;
      const foesNow = fightersOf(other(bot));
      const blockers = new Set(
        [...fightersOf(bot), ...foesNow]
          .filter((item) => item.space !== me.space)
          .flatMap(cellsOf),
      );
      const danger = (spot) =>
        foesNow.filter((foe) =>
          [...reachSet(foe.space, foe.move)].some(
            (from) =>
              (from === foe.space || !blockers.has(from)) &&
              from !== spot &&
              canHit(foe, from, spot),
          ),
        ).length;
      const safeWeight = lastMove
        ? (profile.safeMove ?? weightsOf(bot).safeMove ?? 0.3) *
          (1 + 6 / Math.max(me.hp, 1))
        : 0;
      const scored = new Map();
      const spotScore = (spot) => {
        if (!scored.has(spot)) {
          scored.set(
            spot,
            positionScore(me, spot, bot, state.turtle) -
              (safeWeight ? safeWeight * danger(spot) : 0),
          );
        }
        return scored.get(spot);
      };
      const ahead = (id) => {
        let best = spotScore(id);
        for (const spot of reachSet(id, Math.max(left - 1, 1))) {
          if (spot === id) continue;
          best = Math.max(best, spotScore(spot));
        }
        return best;
      };
      const target = bestBy(options, ahead);
      if (ahead(target) <= spotScore(me.space) + 0.2) return null;
      return target;
    }
    if (foes.length) return bestTarget(foes, bot);
    if (/Foe/.test(title)) {
      return options.reduce((best, id) =>
        nearestFoe(id, bot) > nearestFoe(best, bot) ? id : best,
      );
    }
    const hero = fightersOf(bot).find((item) => item.isHero);
    const stand = hero || { attack: "melee", move: 3, hp: 1, max: 1 };
    return bestBy(options, (id) => positionScore(stand, id, bot, state.turtle));
  };

  const strikeFrom = (me, steps, bot) => {
    const foes = fightersOf(other(bot));
    const taken = new Set(
      [...fightersOf(bot), ...foes]
        .filter((item) => item.space !== me.space)
        .flatMap(cellsOf),
    );
    for (const spot of reachSet(me.space, steps)) {
      if (taken.has(spot)) continue;
      if (foes.some((foe) => canHit(me, spot, foe.space))) return true;
    }
    return false;
  };

  const boostToReach = (prompt, bot) => {
    const hand = handOf(bot);
    if (!hand.some(fitAttack)) return null;
    if (game.turn === bot && outlasting(bot)) return null;
    if (
      weightsOf(bot).commit !== false &&
      game.turn === bot &&
      game.actions + extraAction(bot) <= 0
    ) {
      return null;
    }
    const movers = prompt.fighter
      ? fightersOf(bot).filter((item) => item.id === prompt.fighter)
      : fightersOf(bot);
    const steps = (me) => prompt.left ?? me.move;
    if (movers.some((me) => strikeFrom(me, steps(me), bot))) return null;
    const pool = prompt.boostOptions
      .map(getCard)
      .filter(
        (card) =>
          card &&
          card.boost > 0 &&
          usesAllowed(card, "boostManeuver") &&
          !profile.keep?.includes(card.key) &&
          hand.some((item) => item.id !== card.id && fitAttack(item)),
      )
      .sort(
        (a, b) =>
          a.boost - b.boost ||
          cardPower(a) +
            rate(a).importance * 0.25 -
            (cardPower(b) + rate(b).importance * 0.25),
      );
    for (const card of pool) {
      if (movers.some((me) => strikeFrom(me, steps(me) + card.boost, bot))) {
        return card.id;
      }
    }
    return null;
  };

  const idleBoost = (prompt, value, bot) => {
    if (inSim || weightsOf(bot).idleBoost === false) return false;
    if (!value || typeof value !== "object" || !value.boost) return false;
    if (prompt.kind !== "space") return false;
    if (boostToReach(prompt, bot) === value.boost) return false;
    const card = getCard(value.boost);
    if (handOf(bot).length >= 7 && deadBoost(card)) return false;
    return true;
  };

  const tomoeCanPunish = (bot) => {
    if (game.players[bot].heroId !== "tomoe-gozen") return false;
    const tomoe = fightersOf(bot).find((item) => item.isHero);
    const foe = fightersOf(other(bot)).find((item) => item.isHero);
    if (!tomoe || !foe || !sharesZone(foe.space, tomoe.space)) return false;
    return [...reachSet(foe.space, 2)].some(
      (id) =>
        !sharesZone(id, tomoe.space) && !fighterAt(id, bot) && !foeAt(id, bot),
    );
  };

  const tomoePush = (prompt, bot) => {
    const tomoe = fightersOf(bot).find((item) => item.isHero);
    const foe = fightersOf(other(bot)).find((item) => item.isHero);
    if (!tomoe || !foe) return undefined;
    const inside = (space) => sharesZone(space, tomoe.space);
    const options = prompt.options;
    if (inside(foe.space)) {
      const out = options.filter((id) => !inside(id));
      if (!out.length) return undefined;
      const left = prompt.left ?? 1;
      return bestBy(out, (id) => {
        const back =
          left > 2 && options.length
            ? [...reachSet(id, 1)].some((next) => inside(next))
            : false;
        return (back ? 2 : 0) - nearestFoe(id, bot) * 0.01;
      });
    }
    if ((prompt.left ?? 1) >= 2) {
      const into = options.filter(inside);
      if (into.length) return into[0];
    }
    return null;
  };

  const boostWorth = (card) =>
    card.boost -
    (card.value ?? 0) * 0.35 -
    (rate(card).importance - 5) * 0.2 +
    (rate(card).boostWill - 5) * 0.25;

  const cheapest = (cards) =>
    cards.reduce((best, card) =>
      (card.value ?? 0) + rate(card).importance * 0.25 <
      (best.value ?? 0) + rate(best).importance * 0.25
        ? card
        : best,
    );

  const wakandaFit = (card) => {
    if (card.key !== "wakanda-forever") return true;
    const target = lastTarget;
    if (!target) return false;
    if (target.isHero) return true;
    return target.max > 2 && (card.value ?? 0) >= target.hp;
  };

  const promptContext = (prompt, bot) => {
    const title = prompt.title;
    if (title === "promptAttackCard") return "attack";
    if (title === "promptDefenseCard") return "defense";
    if (title === "promptSchemeCard") return "scheme";
    if (title === "promptBoost" || title === "promptArthurBoost") {
      return game.combat?.attacker === bot ? "boostAttack" : "boostDefense";
    }
    return null;
  };

  const heroAttackCard = (options, bot) => {
    if (weightsOf(bot).heroRules === false) return null;
    const hero = game.players[bot].heroId;
    const byKey = (key) => options.find((card) => card.key === key);
    const target = lastTarget;
    if (hero === "bruce-lee") {
      const jeets = options.filter((card) => /^jeet-kune-do/.test(card.key));
      if (!jeets.length) return null;
      const mine = heroOf(bot);
      const pick = (key) => jeets.find((card) => card.key.endsWith(key));
      const moved =
        mine &&
        turnStart.turn === game.turnNo &&
        turnStart.space &&
        turnStart.space !== mine.space;
      const first = chain.turn !== game.turnNo || chain.attacks === 0;
      if (target && target.hp <= 2 && pick("corkscrew-finger-jab"))
        return pick("corkscrew-finger-jab");
      if (first && pick("intercepting-fist")) return pick("intercepting-fist");
      if (moved && pick("high-straight-lead"))
        return pick("high-straight-lead");
      if (handOf(bot).length <= 3 && pick("wrist-lock"))
        return pick("wrist-lock");
      if (target && target.hp <= 4 && pick("corkscrew-finger-jab"))
        return pick("corkscrew-finger-jab");
      return (
        pick("downward-side-kick") ||
        pick("short-lead-hook") ||
        pick("wrist-lock") ||
        pick("corkscrew-finger-jab") ||
        jeets[0]
      );
    }
    if (
      hero === "daredevil" &&
      devilRules(bot) &&
      weightsOf(bot).devilCard !== false
    ) {
      const devil = byKey("devil-of-hell-s-kitchen");
      if (devil) {
        const foe = combatFoe(bot);
        if (!canCancel(foe, bot)) return devil;
        const rest = options.filter((card) => card.id !== devil.id);
        if (rest.length)
          return rest.reduce((a, b) =>
            (b.value ?? 0) > (a.value ?? 0) ? b : a,
          );
      }
      return null;
    }
    if (hero === "black-panther") {
      return (
        byKey("analyze-and-adjust") ||
        byKey("wakanda-forever") ||
        byKey("ancestral-insight") ||
        null
      );
    }
    if (hero === "invisible-man") {
      const pure = options.filter((card) => card.type === "attack");
      if (pure.length)
        return pure.reduce((a, b) => ((b.value ?? 0) > (a.value ?? 0) ? b : a));
      return null;
    }
    if (hero === "oda-nobunaga" && target) {
      const flanked = adjacentTo(target.space, bot).length >= 2;
      if (flanked) {
        const flank =
          byKey("fire-and-flames") ||
          byKey("lightning-and-thunder") ||
          byKey("sun-and-moon");
        if (flank) return flank;
      }
      const kid = options.filter((card) => card.kind === "sidekick");
      if (kid.length)
        return kid.reduce((a, b) => ((b.value ?? 0) > (a.value ?? 0) ? b : a));
    }
    return null;
  };

  const cardAllowed = (prompt, id, bot) => {
    const context = promptContext(prompt, bot);
    if (!context) return true;
    const card = getCard(id);
    return !card || usesAllowed(card, context);
  };

  const stripCard = (options, bot) => {
    const kids = fightersOf(other(bot)).some((item) => !item.isHero);
    const striking = game.actions > 0 && handOf(bot).some(fitAttack);
    const worth = (card) => {
      const power = cardPower(card);
      const useless = card.kind === "sidekick" && !kids ? 8 : 0;
      const deadly =
        !striking && isAttackCard(card) && (card.value ?? 0) >= myHp(bot)
          ? 20
          : 0;
      if (!isDefenseCard(card)) return power + deadly - useless;
      const cancel = /cancel all effects/.test(textOf(card)) ? 2.9 : 0;
      return (
        10 +
        Math.max(card.value ?? 0, cancel) +
        (card.boost ?? 0) * 0.1 +
        deadly -
        useless
      );
    };
    return bestBy(options, worth);
  };

  const answerCards = (prompt, bot) => {
    let options = prompt.options.map(getCard).filter(Boolean);
    const title = prompt.title;
    if (sleightPick && title === "promptAttackCard") {
      const pick = options.find((card) => card.id === sleightPick);
      sleightPick = null;
      if (pick) return [pick.id];
    }
    if (houdiniOn(bot) && options.length) {
      const combat = game.combat;
      const played = combat?.cardIds?.[bot] && getCard(combat.cardIds[bot]);
      if (
        title === "promptBoost" &&
        combat?.attacker === bot &&
        played?.key === "the-big-reveal"
      ) {
        const pick = revealBoost(options, bot);
        return pick ? [pick.id] : [];
      }
      if (
        title === "promptBoost" &&
        combat?.attacker === bot &&
        played &&
        weightsOf(bot).houdiniBoost !== false
      ) {
        const strong = options
          .filter(
            (card) =>
              (card.boost ?? 0) >= 3 && usesAllowed(card, "boostAttack"),
          )
          .sort((x, y) => (y.boost ?? 0) - (x.boost ?? 0))[0];
        if (strong) return [strong.id];
      }
      if (title === "promptReturnBoosted") {
        const back =
          options.find((card) => card.key === "misdirection") ||
          options.sort((x, y) => (y.boost ?? 0) - (x.boost ?? 0))[0];
        return [back.id];
      }
    }
    const context = promptContext(prompt, bot);
    if (context) {
      const allowed = options.filter((card) => usesAllowed(card, context));
      if (allowed.length || !prompt.min) options = allowed;
    }
    if (
      title === "promptDefenseCard" &&
      game.players[bot].heroId === "black-panther"
    ) {
      options = options.filter((card) => card.key !== "wakanda-forever");
    }
    if (title === "promptDefenseCard" || title === "promptAttackCard") {
      const attacking = title === "promptAttackCard";
      const panther = game.players[bot].heroId === "black-panther";
      const fit = options.filter(
        (card) =>
          card.key !== "wakanda-forever" ||
          (attacking && (panther || wakandaFit(card))),
      );
      if (fit.length) options = fit;
      if (attacking && guardMin(bot)) {
        const guards = handOf(bot).filter(fitDefense).length;
        const kept = options.filter(
          (card) => guards - (fitDefense(card) ? 1 : 0) >= guardMin(bot),
        );
        if (kept.length) options = kept;
      }
    }
    if (
      FOE_DISCARDS.includes(title) &&
      options.length &&
      weightsOf(bot).strip !== false
    ) {
      return [stripCard(options, bot).id];
    }
    const state = plan(bot);
    if (title === "promptAttackCard") {
      if (!options.length) return [];
      const burn = riderAttack(options, bot);
      if (burn) return [burn.id];
      if (isDonatello(bot)) {
        const grenade = options.find((card) => card.key === "electro-grenade");
        if (grenade) return [grenade.id];
      }
      const heroPick = heroAttackCard(options, bot);
      if (heroPick) return [heroPick.id];
      if (
        !inSim &&
        attackPick.key === `${game.turnNo}:${game.actions}` &&
        options.some((card) => card.id === attackPick.id)
      ) {
        return [attackPick.id];
      }
      if (weightsOf(bot).live !== false) {
        options = options.map((card) => {
          const value = engine.previewValue(bot, card.id, true);
          return value === (card.value ?? 0) ? card : { ...card, value };
        });
      }
      const spareVersatile = weightsOf(bot).keepVersatile ?? 0;
      const keepWeight = weightsOf(bot).keepImportant ?? 0.2;
      const fireOn = weightsOf(bot).effectFire !== false;
      const knownGuard = knowledge(bot);
      const guardNow = knownGuard.size
        ? knownGuard.defense + knownGuard.boost * 0.5
        : 0;
      const spareBoost = handOf(bot).reduce(
        (top, card) => Math.max(top, card.boost ?? 0),
        0,
      );
      const effectScore = (card) =>
        fireOn
          ? effectFire(card, bot, guardNow, spareBoost) * 0.8
          : effectBonus(card, bot) * 0.5;
      const versatileCost = (card) =>
        card.type === "versatile" ? spareVersatile : 0;
      const sorted = [...options].sort(
        (a, b) =>
          versatileCost(a) -
          versatileCost(b) +
          attackPower(b) +
          effectScore(b) -
          (rate(b).importance - 5) * keepWeight +
          playBias(b, bot) -
          (attackPower(a) +
            effectScore(a) -
            (rate(a).importance - 5) * keepWeight +
            playBias(a, bot)),
      );
      const hp = lastTarget?.hp;
      const known = knowledge(bot);
      const guard = known && known.size ? known.defense + known.boost * 0.5 : 0;
      if (
        known &&
        sorted[sorted.length - 1] &&
        (sorted[0].value ?? 0) <= guard
      ) {
        if (weightsOf(bot).throwCheap === false) {
          return [sorted[sorted.length - 1].id];
        }
        const loss = (card) =>
          (fireOn ? -effectFire(card, bot, guard, spareBoost) * 0.8 : 0) +
          cardPower(card) * 0.3 +
          Math.max(0, rate(card).importance - 5) * 0.5 +
          (card.type === "versatile" ? 3 : 0) +
          (profile.keep?.includes(card.key) ? 5 : 0);
        if (weightsOf(bot).throwStrong) {
          const pure = options.filter(
            (card) =>
              card.type !== "versatile" &&
              rate(card).importance < 8 &&
              !profile.keep?.includes(card.key),
          );
          if (pure.length) {
            return [
              pure.reduce((a, b) => ((b.value ?? 0) > (a.value ?? 0) ? b : a))
                .id,
            ];
          }
        }
        return [options.reduce((a, b) => (loss(b) < loss(a) ? b : a)).id];
      }
      const killers = hp
        ? sorted.filter((card) => (card.value ?? 0) - guard >= hp)
        : [];
      if (killers.length) return [killers[killers.length - 1].id];
      if (profile.bait && hp && (sorted[0].value ?? 0) < hp + 4) {
        const bait = sorted.filter((card) => (card.value ?? 0) >= 3);
        if (
          bait.length > 1 &&
          !profile.keep?.includes(bait[bait.length - 1].key)
        ) {
          return [bait[bait.length - 1].id];
        }
      }
      const guards = handOf(bot).filter(fitDefense).length;
      const pure = sorted.filter((card) => card.type !== "versatile");
      const close =
        pure.length && (pure[0].value ?? 0) >= (sorted[0].value ?? 0) - 1;
      const spare = (
        (guards <= 2 || close) && pure.length ? pure : sorted
      ).filter((card) => !profile.keep?.includes(card.key) && !rate(card).hold);
      return [(spare.length ? spare[0] : sorted[0]).id];
    }
    if (title === "promptDefenseCard") {
      const pool = options.filter(isDefenseCard);
      if (!pool.length) return [];
      const sorted = [...pool].sort(
        (a, b) =>
          defensePower(b) +
          playBias(b, bot) -
          (defensePower(a) + playBias(a, bot)),
      );
      if (
        achillesGuide(bot) &&
        fighterKind(bot) &&
        fighterKind(bot) !== "hero"
      ) {
        const kid = fightersOf(bot).find(
          (item) => item.id === game.combat?.fighters?.[bot],
        );
        const hardened = pool.find((card) => card.key === "battle-hardened");
        const coming =
          foeCombatCard(bot)?.value ?? foeAverageAttack(other(bot));
        const best = Math.max(...pool.map((card) => card.value ?? 0));
        if (kid && hardened && coming - best >= kid.hp) return [hardened.id];
      }
      const me = game.players[bot];
      const known = knowledge(bot);
      if (known) {
        const comingCard = foeCombatCard(bot);
        const incoming =
          (comingCard?.value ?? known.attack) +
          (known.size > 1 ? known.boost * 0.5 : 0);
        const enough = sorted.filter((card) => (card.value ?? 0) >= incoming);
        if (enough.length) return [cheapest(enough).id];
        if (me.hp > incoming * 2 && (sorted[0].value ?? 0) < incoming * 0.3)
          return [];
        return [sorted[0].id];
      }
      const comingCard = foeCombatCard(bot);
      const expected = comingCard?.value ?? foeAverageAttack(other(bot));
      if (me.hp <= 6 || state.turtle) return [sorted[0].id];
      if (
        profile.thrifty &&
        me.hp > me.maxHp * 0.6 &&
        handOf(bot).length <= 3
      ) {
        return [];
      }
      const enough = sorted.filter((card) => (card.value ?? 0) >= expected);
      return [(enough.length ? cheapest(enough) : sorted[0]).id];
    }
    if (title === "promptArthurBoost") {
      const spare = options
        .filter(
          (card) =>
            card.boost &&
            rate(card).boostWill > 1 &&
            !profile.keep?.includes(card.key) &&
            rate(card).importance < 8,
        )
        .sort((a, b) => b.boost - a.boost);
      if (handOf(bot).length < 4 || !spare.length) return [];
      return [spare[0].id];
    }
    if (title === "promptBoost") {
      const hand = handOf(bot).length;
      const combat = game.combat;
      const played = combat?.cardIds?.[bot] && getCard(combat.cardIds[bot]);
      const known = knowledge(bot);
      let strike = null;
      let decisive = false;
      if (played) {
        const value = Math.max(played.value ?? 0, combat.values?.[bot] ?? 0);
        const gain = options.reduce(
          (best, card) => Math.max(best, card.boost ?? 0),
          0,
        );
        if (combat.defender === bot) {
          const comingCard = foeCombatCard(bot);
          const base = comingCard?.value ?? foeAverageAttack(other(bot));
          if (value >= base || defenseBoostPointless(bot)) return [];
          const guarded = fightersOf(bot).find(
            (item) => item.id === combat.fighters?.[bot],
          );
          decisive = Boolean(guarded && base - value >= guarded.hp);
          if (known && value + gain < base && game.players[bot].hp > base) {
            return [];
          }
        } else if (combat.attacker === bot) {
          const foeCard = foeCombatCard(bot);
          const guard =
            (foeCard?.value ?? 0) + (combat.boostTotal?.[other(bot)] ?? 0);
          const target = fightersOf(other(bot)).find(
            (item) => item.id === combat.fighters?.[other(bot)],
          );
          if (target && value - guard >= target.hp) return [];
          if (foeCard && value + gain <= guard) return [];
          if (foeCard && target) strike = { value, guard, target };
          decisive = Boolean(target && value + gain - guard >= target.hp);
        }
      }
      const low = game.players[bot].hp <= 8;
      const guards = handOf(bot).filter(fitDefense).length;
      const fodder = options.filter(
        (card) =>
          card.boost &&
          rate(card).boostWill > 1 &&
          !profile.keep?.includes(card.key) &&
          (rate(card).fodder || rate(card).importance < 8),
      );
      if (guidePart(bot, "guideHelm") && patroclusUp(bot)) {
        const helms = handOf(bot).filter(
          (card) => card.key === "under-achilles-helm",
        );
        if (helms.length === 1) {
          const index = fodder.findIndex((card) => card.id === helms[0].id);
          if (index >= 0) fodder.splice(index, 1);
        }
      }
      const spareFodder = fodder.filter(
        (card) =>
          !isDefenseCard(card) ||
          (guidePart(bot, "guideHelm") &&
            !patroclusUp(bot) &&
            card.key === "under-achilles-helm"),
      );
      const pool = guards <= 2 ? spareFodder : fodder;
      const need = low || state.turtle ? 2 : (profile.boostHand ?? 3);
      if (!pool.length || hand < Math.min(need, profile.boostHand ?? need)) {
        return [];
      }
      let pick = pool.reduce((a, b) => (boostWorth(b) > boostWorth(a) ? b : a));
      if (
        game.players[bot].heroId === "black-panther" &&
        weightsOf(bot).heroRules !== false
      ) {
        if (!decisive) return [];
        const cheap = pool.filter(
          (card) => !(fitAttack(card) && (card.value ?? 0) >= 3),
        );
        if (!cheap.length) return [];
        pick = cheap.reduce((a, b) => (boostWorth(b) > boostWorth(a) ? b : a));
      }
      if (strike && weightsOf(bot).thinBoost !== false) {
        const hurt = (total) =>
          Math.min(Math.max(0, total - strike.guard), strike.target.hp);
        const extra =
          hurt(strike.value + (pick.boost ?? 0)) - hurt(strike.value);
        const kills =
          strike.value + (pick.boost ?? 0) - strike.guard >= strike.target.hp;
        const precious = rate(pick).importance >= 5 || cardPower(pick) >= 3;
        if (!kills && extra <= 1 && precious) return [];
      }
      return [pick.id];
    }
    if (title === "promptSchemeCard") {
      if (!options.length) return [];
      const allowed = options.filter((card) => schemeOk(card, bot));
      if (allowed.length) options = allowed;
      const fire = riderScheme(options, bot);
      if (fire) return [fire.id];
      if (
        !inSim &&
        schemePick.key === `${game.turnNo}:${game.actions}` &&
        options.some((card) => card.id === schemePick.id)
      ) {
        return [schemePick.id];
      }
      if (isGenie(bot)) {
        const wish = options.find(isWish);
        if (wish) return [wish.id];
      }
      const score = (card) => schemeValue(card, bot) + schemeBias(card, bot);
      return [options.reduce((a, b) => (score(b) > score(a) ? b : a)).id];
    }
    if (title === "promptSearchDeck") {
      const guards = handOf(bot).filter(fitDefense).length;
      const wanted = guards
        ? options.filter(fitAttack)
        : options.filter(fitDefense);
      const pool = wanted.length ? wanted : options;
      return [pool.reduce((a, b) => (cardPower(b) > cardPower(a) ? b : a)).id];
    }
    if (title === "promptShuffleBack") {
      return [...options]
        .sort((a, b) => cardPower(a) - cardPower(b))
        .slice(0, prompt.min ?? 1)
        .map((card) => card.id);
    }
    const spare = (card) =>
      cardPower(card) +
      (profile.keep?.includes(card.key) ? 5 : 0) +
      (rate(card).importance - 5) * 0.4;
    const worst = (count) =>
      [...options]
        .sort((a, b) => spare(a) - spare(b))
        .slice(0, count)
        .map((card) => card.id);
    if (title === "promptInfinitePower") {
      const spares = options.filter((card) => !isWish(card));
      if (!spares.length) return [];
      return [spares.reduce((a, b) => (spare(b) < spare(a) ? b : a)).id];
    }
    if (title === "promptWishAction" || title === "promptWrathDiscard") {
      const spares = [...options]
        .filter((card) => !isWish(card))
        .sort((a, b) => spare(a) - spare(b));
      return handOf(bot).length >= 4 && spares.length >= 2
        ? spares.slice(0, 2).map((card) => card.id)
        : [];
    }
    if (
      title === "promptGrenadeRemove" ||
      title === "promptGridRemove" ||
      title === "promptSmokeRemove"
    ) {
      return options.slice(0, 4).map((card) => card.id);
    }
    if (title === "promptAliShuffle" || title === "promptStrongerShuffle") {
      const best = [...options].sort(
        (a, b) =>
          (b.value ?? 0) + (b.boost ?? 0) - ((a.value ?? 0) + (a.boost ?? 0)),
      );
      return best.slice(0, 1).map((card) => card.id);
    }
    if (title === "promptPactTime" || title === "promptReadBones") {
      const best = [...options].sort(
        (a, b) =>
          (b.value ?? 0) + (b.boost ?? 0) - ((a.value ?? 0) + (a.boost ?? 0)),
      );
      return title === "promptReadBones"
        ? best.slice(0, 1).map((card) => card.id)
        : best.slice(0, 2).map((card) => card.id);
    }
    if (title === "promptPyrotechnics") {
      const fire = options.filter(
        (card) =>
          /^burning\.|^палаюча\./i.test(textOf(card)) ||
          /burning/i.test(card.text?.en || ""),
      );
      return fire.slice(0, 2).map((card) => card.id);
    }
    if (title === "promptIncinerate") {
      const me = game.players[bot];
      if (me.hand.length < 3 && me.hp > 7) return [];
      const spares = [...options].sort((a, b) => spare(a) - spare(b));
      return spares.slice(0, 2).map((card) => card.id);
    }
    if (title === "promptRekindle") {
      const best = [...options].sort(
        (a, b) =>
          (b.value ?? 0) + (b.boost ?? 0) - ((a.value ?? 0) + (a.boost ?? 0)),
      );
      return best.slice(0, 3).map((card) => card.id);
    }
    if (title === "promptSecrecyKeep") {
      const best = [...options].sort((a, b) => spare(b) - spare(a));
      return best.slice(0, 2).map((card) => card.id);
    }
    if (title === "promptPizzaBottom" && weightsOf(bot).pizzaBottom !== false) {
      const spares = [...options].sort((a, b) => spare(a) - spare(b));
      const pick = spares[0];
      if (!pick) return [];
      if (handOf(bot).length < 2 && isDefenseCard(pick)) return [];
      return [pick.id];
    }
    if (title === "promptBreather" && devilRules(bot)) {
      const order = [
        "devil-of-hell-s-kitchen",
        "take-a-knee",
        "son-of-a-boxer",
        "grappling-hook",
      ];
      for (const key of order) {
        const hit = options.filter((card) => card.key === key);
        if (hit.length) return [hit[0].id];
      }
    }
    if (title === "promptInventiveBottom") {
      const spares = [...options].sort((a, b) => spare(a) - spare(b));
      return spares.length ? [spares[0].id] : [];
    }
    if (title === "promptThinkingAhead" || title === "promptMachinesReturn") {
      const best = [...options].sort(
        (a, b) =>
          (b.value ?? 0) + (b.boost ?? 0) - ((a.value ?? 0) + (a.boost ?? 0)),
      )[0];
      return best ? [best.id] : [];
    }
    if (title === "promptNinjutsuBottom") {
      const card = options[0];
      if (!card) return [];
      const mine = game.players[bot].deck[0] === card.id;
      const strong = (card.value ?? 0) >= 3 || card.type === "scheme";
      return mine !== strong ? [card.id] : [];
    }
    if (title === "promptShieldFormation") {
      const spares = [...options].sort((a, b) => spare(a) - spare(b));
      return handOf(bot).length >= 4 && spares.length ? [spares[0].id] : [];
    }
    if (title === "promptUnbridledRage") {
      const keepTwo = handOf(bot).length <= 3 ? 1 : 2;
      return [...options]
        .sort((a, b) => spare(a) - spare(b))
        .slice(0, Math.max(0, options.length - keepTwo))
        .map((card) => card.id);
    }
    if (
      title === "promptTimeOut" ||
      title === "promptPasswords" ||
      title === "promptDumpster"
    ) {
      const n = prompt.min || 1;
      return [...options]
        .sort((a, b) => cardPower(b) - cardPower(a))
        .slice(0, n)
        .map((card) => card.id);
    }
    if (title === "promptHolyMackerel") {
      const hidden = unseenOf(bot).map((card) => card.key);
      const odds = (card) => hidden.filter((key) => key === card.key).length;
      return [[...options].sort((a, b) => odds(b) - odds(a))[0].id];
    }
    if (title === "promptDirectorScheme") {
      return options.slice(0, 1).map((card) => card.id);
    }
    if (title === "promptLodgeReveal") {
      return [...options]
        .sort((a, b) => (a.boost ?? 0) - (b.boost ?? 0))
        .slice(0, 1)
        .map((card) => card.id);
    }
    if (title === "promptHailDiscard") return worst(2);
    if (title === "promptIncinerate" || title === "promptTelepathy") {
      return handOf(bot).length >= 4
        ? worst(title === "promptIncinerate" ? 2 : 1)
        : [];
    }
    if (title === "promptAnungDiscard") {
      return [...options]
        .sort((a, b) => spare(a) - spare(b))
        .slice(0, 1)
        .map((card) => card.id);
    }
    if (title === "promptGlimpseShuffle") return worst(1);
    if (title === "promptPancakeBottom") {
      return [...options]
        .sort((a, b) => cardPower(b) - cardPower(a))
        .slice(0, 2)
        .map((card) => card.id);
    }
    if (title === "promptChannelSource") {
      const spareCount = Math.max(0, handOf(bot).length - 2);
      return [...options]
        .sort((a, b) => spare(a) - spare(b))
        .slice(0, spareCount)
        .map((card) => card.id);
    }
    if (
      title === "promptSearchSource" ||
      title === "promptLadyTop" ||
      title === "promptLadyHand"
    ) {
      return [...options]
        .sort((a, b) => cardPower(b) - cardPower(a))
        .slice(0, 1)
        .map((card) => card.id);
    }
    if (title === "promptOwlform") {
      const keep = handOf(bot).length <= 3 ? 1 : 2;
      return [...options]
        .sort((a, b) => spare(a) - spare(b))
        .slice(0, Math.max(0, options.length - keep))
        .map((card) => card.id);
    }
    if (title === "promptBlindingDust") {
      const best = [...options].sort(
        (a, b) => (b.boost ?? 0) - (a.boost ?? 0) || spare(a) - spare(b),
      )[0];
      return best && (best.boost ?? 0) >= 2 && handOf(bot).length >= 2
        ? [best.id]
        : [];
    }
    if (title === "promptRedanianPlot" || title === "promptCunning") {
      return handOf(bot).length >= 3 || myHp(bot) <= 2 ? worst(1) : [];
    }
    if (title === "promptSpyReveal") return worst(4);
    if (title === "promptSpyDiscard") {
      return [...options]
        .sort((a, b) => cardPower(b) - cardPower(a))
        .slice(0, prompt.min ?? 2)
        .map((card) => card.id);
    }
    if (title === "promptSindri") {
      const cost = penaltyCost(bot, 3);
      if (cost.damage <= 0) return [];
      const weak = options.filter((card) => cardPower(card) <= 3);
      if (weak.length) return [weak[0].id];
      if (!cost.lethal) return [];
      return [
        options.reduce((a, b) => (cardPower(b) < cardPower(a) ? b : a)).id,
      ];
    }
    if (title === "promptLookingTrouble" || title === "promptLokiPileTop") {
      return [
        options.reduce((a, b) => (cardPower(b) < cardPower(a) ? b : a)).id,
      ];
    }
    if (title === "promptTaunt") {
      const weak = options.filter((card) => cardPower(card) <= 3);
      return weak.length ? [weak[0].id] : [];
    }
    if (
      title === "promptHindsight" ||
      title === "promptTransformations" ||
      title === "promptMoonLooks"
    ) {
      return [
        options.reduce((a, b) => (cardPower(b) > cardPower(a) ? b : a)).id,
      ];
    }
    if (
      title === "promptSultansPick" ||
      title === "promptMesmerize" ||
      title === "promptFieryEyes" ||
      title === "promptWhatFools"
    ) {
      return [
        options.reduce((a, b) => (cardPower(b) > cardPower(a) ? b : a)).id,
      ];
    }
    const min = prompt.min ?? 0;
    if (!min) return [];
    const discard = /Discard|Bottom|Sacrifice/i.test(title);
    const worth = (card) =>
      cardPower(card) +
      (profile.keep?.includes(card.key) ? 5 : 0) +
      (isDefenseCard(card) ? 1.5 : 0) +
      (rate(card).importance - 5) * 0.4 -
      (rate(card).boostWill - 5) * 0.5;
    const ranked = [...options].sort((a, b) =>
      discard ? worth(a) - worth(b) : worth(b) - worth(a),
    );
    return ranked.slice(0, min).map((card) => card.id);
  };

  const myHp = (bot) => game.players[bot].hp;
  const foeLead = (bot) =>
    fightersOf(other(bot)).find((fighter) => fighter.isHero);

  const penaltyCost = (bot, penalty) => {
    const combat = game.combat;
    const seat = other(bot);
    const mineId = combat?.cardIds?.[bot];
    const theirId = combat?.cardIds?.[seat];
    if (!mineId || !theirId) return { damage: 1, lethal: false };
    const valueOf = (who, id) =>
      engine.liveValue?.(who, id) ??
      (getCard(id)?.value ?? 0) + (combat.boostTotal?.[who] ?? 0);
    const mine = valueOf(bot, mineId);
    const theirs = valueOf(seat, theirId);
    const boost = combat.boostTotal?.[bot] ?? 0;
    const lowered = Math.max(0, mine - boost - penalty) + boost;
    const attacking = combat.attacker === bot;
    const result = (value) =>
      attacking ? Math.max(0, value - theirs) : Math.max(0, theirs - value);
    const damage = attacking
      ? result(mine) - result(lowered)
      : result(lowered) - result(mine);
    const target = attacking
      ? combatFoe(bot)
      : fightersOf(bot).find((item) => item.id === combat.fighters?.[bot]);
    const hp = target?.hp ?? (attacking ? 99 : myHp(bot));
    const lethal = attacking
      ? result(mine) >= hp && result(lowered) < hp
      : result(lowered) >= hp && result(mine) < hp;
    return { damage, lethal };
  };

  const defenseBoostPointless = (bot) => {
    const combat = game.combat;
    if (!combat || combat.defender !== bot) return false;
    const played = combat.cardIds?.[bot] && getCard(combat.cardIds[bot]);
    if (!played) return false;
    const value = Math.max(played.value ?? 0, combat.values?.[bot] ?? 0);
    const comingCard = foeCombatCard(bot);
    const base = comingCard?.value ?? foeAverageAttack(other(bot));
    if (value >= base) return true;
    const mine = fightersOf(bot).find(
      (item) => item.id === combat.fighters?.[bot],
    );
    const hp = mine?.hp ?? myHp(bot);
    const hit = base - value;
    return hit <= 2 && hp - hit >= 6;
  };

  const devilBlind = (bot) => {
    const combat = game.combat;
    if (!combat) return true;
    const seat = other(bot);
    const mineCard = getCard(combat.cardIds?.[bot]);
    const theirCard = foeCombatCard(bot);
    const mine = Math.max(mineCard?.value ?? 0, combat.values?.[bot] ?? 0);
    const theirs = (theirCard?.value ?? 0) + (combat.boostTotal?.[seat] ?? 0);
    if (combat.attacker === bot) {
      const foe = combatFoe(bot);
      const hit = mine - theirs;
      if (hit <= 0) return true;
      return Boolean(foe && foe.hp - hit <= 2);
    }
    const hit = theirs - mine;
    if (hit <= 0) return false;
    const me = heroOf(bot);
    return hit >= 3 || Boolean(me && me.hp - hit <= 2);
  };

  const doomCombat = (prompt, bot, spare) => {
    const { mine, theirs } = prompt.fight;
    const roll = prompt.roll;
    if (game.combat?.attacker === bot) {
      const hit = mine + roll - theirs;
      const foe = combatFoe(bot);
      if (foe && hit >= foe.hp) return false;
      if (mine + DOOM_TOP <= theirs) return false;
      return hit <= 0 || roll <= (spare ? 3 : 2);
    }
    const fighter = fightersOf(bot).find(
      (item) => item.id === game.combat?.fighters?.[bot],
    );
    const hp = fighter?.hp ?? myHp(bot);
    const taken = theirs - mine - roll;
    if (taken <= 0) return false;
    if (taken >= hp) return theirs - mine - DOOM_TOP < hp;
    if (taken <= 2) return false;
    return theirs - mine - DOOM_TOP <= 2 ? roll <= (spare ? 3 : 2) : roll <= 1;
  };

  const doomReroll = (prompt, bot) => {
    const roll = prompt.roll;
    const spare = (prompt.params?.left ?? 0) >= 2;
    if (prompt.goal === "combat" && prompt.fight) {
      return doomCombat(prompt, bot, spare);
    }
    switch (prompt.goal) {
      case "swap":
        return false;
      case "draw":
        return roll <= 1 && handOf(bot).length + roll < 6;
      case "heal": {
        const me = game.players[bot];
        return roll <= 1 && me.maxHp - me.hp > roll + 1;
      }
      case "move":
        return roll <= 1;
      case "beat":
        return roll <= prompt.beat && prompt.beat <= (spare ? 4 : 3);
      case "min":
        return roll >= (spare ? 3 : 4);
      default:
        return roll <= (spare ? 2 : 1);
    }
  };

  const answerConfirm = (prompt, bot) => {
    const hand = handOf(bot).length;
    switch (prompt.title) {
      case "promptDoomReroll":
        if (weightsOf(bot).doomPlan === false) {
          return prompt.goal === "swap"
            ? false
            : prompt.goal === "min"
              ? prompt.roll >= ((prompt.params?.left ?? 0) >= 2 ? 3 : 4)
              : prompt.roll <= ((prompt.params?.left ?? 0) >= 2 ? 2 : 1);
        }
        return doomReroll(prompt, bot);
      case "promptBlindBoost":
        if (devilRules(bot) && weightsOf(bot).devilBlind === true)
          return devilBlind(bot);
        return !defenseBoostPointless(bot);
      case "promptHunger":
        return hand < 6 && (game.players[bot].deck || []).length > 1;
      case "promptSwap":
      case "promptSmokeSwap": {
        const combat = game.combat;
        if (!combat || combat.attacker === bot) return false;
        if (combat.fighters?.[bot] !== "hero") return false;
        const value = (seat) => {
          const id = combat.cardIds?.[seat];
          return id
            ? (engine.liveValue(seat, id) ?? getCard(id)?.value ?? 0)
            : 0;
        };
        return value(other(bot)) - value(bot) > 0;
      }
      case "promptSleightReturn": {
        if (!houdiniOn(bot)) return false;
        const pick = sleightChoice(bot);
        sleightPick = pick?.id ?? null;
        return Boolean(pick);
      }
      case "promptScareTactics":
        return myHp(bot) > 5 && handOf(other(bot)).length > 0;
      case "promptSavage":
        return myHp(bot) > 8;
      case "promptGoodEnough":
        return hand <= 4 && myHp(bot) > 5;
      case "promptTotallySane": {
        const foeHp = foeLead(bot)?.hp ?? 99;
        const mine = myHp(bot);
        return (foeHp <= 2 && mine > 2) || (mine > 6 && mine > foeHp + 1);
      }
      case "promptChangeIdentity":
        return game.players[bot].identity === "mr";
      case "promptDrawUp":
        return hand < 5;
      case "promptFiveAgainst":
        return hand >= 2;
      case "promptStealDiscard":
        return hand >= 4;
      case "promptDoubleIdentity": {
        const combat = game.combat;
        if (!combat) return false;
        const foe = other(bot);
        const total = (seat) => {
          const id = combat.cardIds?.[seat];
          return id
            ? (engine.liveValue(seat, id) ?? getCard(id)?.value ?? 0)
            : 0;
        };
        const hit = total(foe) - total(bot);
        if (hit <= 0) return false;
        const team = fightersOf(bot);
        const mine = team.find((item) => item.id === combat.fighters?.[bot]);
        const swap = team.find((item) => item !== mine && item.hp > 0);
        if (!mine || !swap) return false;
        if (hit >= mine.hp) return !swap.isHero || hit < swap.hp;
        return mine.isHero && !swap.isHero && hit < swap.hp && hit >= 2;
      }
      case "promptBoxMore":
      case "promptBoxHope": {
        const shown = prompt.box?.revealed?.length || 0;
        const hp = game.players[bot].hp;
        if (prompt.bust >= 1) return false;
        if (hp <= shown + 3) return prompt.bust === 0;
        return prompt.bust < 0.34 && shown < 5;
      }
      case "promptAgain":
        return true;
      case "promptGlamourJealousy": {
        const st = game.players[bot];
        const mine = game.combat?.fighters?.[bot];
        const kid = st.sidekicks.find((item) => !item.down);
        if (!kid) return false;
        return mine === "hero" ? st.hp <= 5 && kid.hp >= 4 : kid.hp <= 2;
      }
      case "promptGlamourGreed":
      case "promptWiseBeautiful":
        return true;
      case "promptFairySong":
      case "promptFairyWoods":
        return true;
      case "promptPartingGift": {
        const mine = game.combat?.fighters?.[bot];
        return mine !== "hero" || game.players[bot].hp > 6;
      }
      case "promptWhiskedAway":
        return false;
      case "promptIntercept":
      case "promptTheFist":
        return true;
      case "promptDeadpoolSet":
      case "promptGambitNoise":
      case "promptFoodOnTable":
      case "promptNotSleeved":
      case "promptMagnetronDraw":
      case "promptDetectiveDraw":
      case "promptTwoSteps":
      case "promptInventiveDraw":
        return true;
      case "promptKoscheiTake": {
        const me = game.players[bot];
        const kid = (me.sidekicks || []).find((item) => !item.down);
        const n = prompt.params?.n ?? 1;
        return Boolean(kid && (kid.hp > n || me.hp <= n + 4));
      }
      case "promptPainfulDiscard":
        return game.players[bot].hand.length >= 4;
      case "promptUseRuse": {
        const id = game.combat?.cardIds?.[bot];
        const key = getCard(id)?.key;
        if (
          ["agent-711", "circumvent", "sabotage", "allies-everywhere"].includes(
            key,
          )
        )
          return true;
        return (game.players[bot].ruse || 0) >= 3 && Math.random() < 0.35;
      }
      case "promptRemoveRuse": {
        const me = game.players[bot];
        return me.hand.length >= 4 || me.hp <= 9;
      }
      case "promptStolenDiscard": {
        const n = prompt.params?.n ?? 0;
        return n >= 2 || game.players[bot].hp <= n;
      }
      case "promptDayOfDoom": {
        const kid = (game.players[bot].sidekicks || []).find(
          (item) => !item.down,
        );
        if (!kid) return false;
        if (!guidePart(bot, "guideDoom")) return kid.hp > 2;
        const combat = game.combat;
        const foeCard = foeCombatCard(bot);
        const guard =
          (foeCard?.value ?? 0) + (combat?.boostTotal?.[other(bot)] ?? 0);
        const boost = combat?.boostTotal?.[bot] ?? 0;
        const extra = Math.min(2, Math.max(0, 5 + boost - guard));
        if (extra <= 0) return false;
        if (kid.hp > 2) return true;
        const target = fightersOf(other(bot)).find(
          (item) => item.id === combat?.fighters?.[other(bot)],
        );
        const lethal = target && 5 + boost - guard >= target.hp;
        return Boolean(lethal || handOf(bot).length >= 4);
      }
      case "promptHelmSwap": {
        const kid = (game.players[bot].sidekicks || []).find(
          (item) => !item.down,
        );
        return Boolean(kid && kid.hp >= 4);
      }
      case "promptSlayerStrength": {
        const home = game.players[bot].space;
        const foes = fightersOf(other(bot)).filter((item) =>
          linked(item.space, home),
        ).length;
        const mine = fightersOf(bot).filter(
          (item) => !item.isHero && linked(item.space, home),
        ).length;
        return foes > 0 && foes >= mine;
      }
      case "promptArrogance":
        return handOf(bot).length <= 2;
      case "promptDeduce": {
        const id = game.combat?.cardIds?.[other(bot)];
        const card = id ? getCard(id) : null;
        return Boolean(card && (card.boost || 0) < (card.value || 0));
      }
      case "promptHellCycle":
        return riderRules(bot) ? canRide(bot) : riderFire(bot) >= 1;
      case "promptPenanceSpend":
        return !riderRules(bot) || penanceWorth(bot);
      case "promptEscapedHell":
        return !riderRules(bot) || escapeWorth(bot);
      case "promptVengeanceDraw":
        return !riderRules(bot) || hand <= 5;
      case "promptDevilAction":
        return (
          !riderRules(bot) ||
          handOf(bot).some(fitAttack) ||
          (hand <= 5 && riderFire(bot) > 2)
        );
      default:
        return true;
    }
  };

  const answerChoice = (prompt, bot) => {
    const values = prompt.choices.map((item) => item.value);
    const has = (value) => values.includes(value);
    const missing = missingHp(bot);
    const hand = handOf(bot).length;
    switch (prompt.title) {
      case "promptTechnodrome": {
        const text = foeCombatCard(bot)?.text?.en || "";
        const fresh = (game.players[bot].machines || 0) < 2;
        if (!/after combat|during combat/i.test(text)) return "machine";
        return fresh && /^after combat: draw 1 card/i.test(text)
          ? "machine"
          : "cancel";
      }
      case "promptLokiReturn":
        return "hand";
      case "promptWhichFighter": {
        if (has("hero")) return "hero";
        const foes = prompt.choices.filter((item) => item.foe);
        const pick =
          foes.find((item) => String(item.value).endsWith(":hero")) ||
          foes[0] ||
          prompt.choices[0];
        return pick.value;
      }
      case "promptSpell":
      case "promptSpellAny":
      case "promptSpellOther":
        return (
          ["haste", "curse", "brew", "stir"].find((key) => has(key)) ||
          prompt.choices[0].value
        );
      case "promptAllSeeing":
        return "hand";
      case "promptBlindPick":
        return prompt.choices[Math.floor(Math.random() * prompt.choices.length)]
          .value;
      case "promptShapeshifter":
        return handOf(other(bot)).length >= 3 ? "value" : "action";
      case "promptBlindBoostTimes":
        if (
          devilRules(bot) &&
          weightsOf(bot).devilBlind === true &&
          !devilBlind(bot)
        )
          return "0";
        return defenseBoostPointless(bot)
          ? "0"
          : String(Math.max(...values.map(Number)));
      case "promptNextMove":
        return has("hit") ? "hit" : prompt.choices[0].value;
      case "promptUpgradeToggle":
        return has("on") ? "on" : prompt.choices[0].value;
      case "promptArcWelding":
        return has("on") ? "on" : prompt.choices[0].value;
      case "promptHailstorm":
        if (handOf(bot).length >= 4 && has("discard")) return "discard";
        if (game.players[bot].deck.length > 8 && has("mill")) return "mill";
        return has("damage") && myHp(bot) > 6
          ? "damage"
          : prompt.choices[0].value;
      case "promptPancakes":
      case "promptPancakesSecond":
        if (myHp(bot) <= 10 && has("heal")) return "heal";
        return has("draw") ? "draw" : prompt.choices[0].value;
      case "promptPosthumous":
        return has("hit") ? "hit" : prompt.choices[0].value;
      case "promptBackupPlan":
        return myHp(bot) <= 4 && has("health") ? "health" : "draw";
      case "promptElementary":
      case "promptNameValue": {
        const foeState = game.players[other(bot)];
        const pool = [
          ...(foeState?.deck || []),
          ...(foeState?.hand || []),
          ...(foeState?.discard || []),
        ]
          .map(getCard)
          .filter(
            (card) =>
              card &&
              card.type !== "scheme" &&
              (prompt.title === "promptNameValue" || card.type !== "defense"),
          );
        const counts = {};
        for (const card of pool) {
          const n = String(card.value ?? 0);
          counts[n] = (counts[n] || 0) + 1;
        }
        const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
        return best && has(best[0]) ? best[0] : values[0];
      }
      case "promptSecrecyDraw":
        return has("2") ? "2" : values[0];
      case "promptMortalityWhose":
        return has(bot) ? bot : values[0];
      case "promptNinjutsuDeck":
        return has(other(bot)) ? other(bot) : values[0];
      case "promptPerfectShot": {
        const guards = unseenOf(bot)
          .filter((card) => card.type !== "scheme" && card.type !== "attack")
          .map((card) => String(card.value));
        const odds = (value) => guards.filter((item) => item === value).length;
        return [...values].sort((a, b) => odds(b) - odds(a))[0];
      }
      case "promptBrokenGlass": {
        const cards = game.combat?.cardIds || {};
        const foeCard = getCard(cards[other(bot)]);
        const diff = (foeCard?.value ?? 0) - 3;
        if (foeCard && Math.abs(diff) === 1) return String(diff);
        return game.combat?.attacker === bot ? "1" : has("1") ? "1" : values[0];
      }
      case "promptShield":
      case "promptWarKing":
      case "promptHornSpend":
        return values[values.length - 1];
      case "promptHornEffect": {
        const me = fightersOf(bot).find((item) => item.isHero);
        if (has("heal") && me && me.max - me.hp >= 3) return "heal";
        if (has("draw")) return "draw";
        return values[0];
      }
      case "promptThreeWishes": {
        const foeHand = (game.players[other(bot)]?.hand || []).length;
        return foeHand > 0 ? "discard" : "draw";
      }
      case "promptTransform": {
        const hand = handOf(bot);
        const hyde = hand.filter((card) => card.member === "Mr. Hyde").length;
        const jekyll = hand.filter(
          (card) => card.member === "Dr. Jekyll",
        ).length;
        const me = fightersOf(bot).find((item) => item.isHero);
        const healthy = me && me.hp > 5;
        const punch = (form) =>
          hand
            .filter(
              (card) =>
                card.type !== "defense" &&
                card.type !== "scheme" &&
                (card.member === form || card.kind === "any"),
            )
            .reduce((sum, card) => sum + (card.value ?? 0), 0);
        if (weightsOf(bot).hydeRule !== false && has("Mr. Hyde")) {
          const strong = punch("Mr. Hyde") > punch("Dr. Jekyll");
          const close =
            me &&
            fightersOf(other(bot)).some(
              (foe) => (distances(me.space).get(foe.space) ?? 9) <= me.move + 1,
            );
          if (healthy && strong && close) return "Mr. Hyde";
          if (has("Dr. Jekyll")) return "Dr. Jekyll";
        }
        return healthy && hyde > jekyll && has("Mr. Hyde")
          ? "Mr. Hyde"
          : has("Dr. Jekyll")
            ? "Dr. Jekyll"
            : values[0];
      }
      case "promptResearchCount":
        return values[values.length - 1];
      case "promptBackupChoice": {
        const state = game.players[bot];
        const lost =
          (state.fallen || []).length +
          state.sidekicks.filter((kid) => kid.down).length;
        if (has("workers") && lost >= 2) return "workers";
        if (has("traps") && (state.trapSupply || 0) > 0) return "traps";
        if (has("draw")) return "draw";
        return values[0];
      }
      case "promptPathEffect": {
        const foes = fightersOf(other(bot)).length;
        if (has("knife") && foes >= 2) return "knife";
        if (has("rose") && hand <= 4) return "rose";
        if (has("knife")) return "knife";
        return values[0];
      }
      case "promptChosenFateAmount": {
        const mine = fightersOf(bot);
        if (mine.length < 2) return "0";
        const [high, low] = [...mine].sort((a, b) => b.hp - a.hp);
        const room = (low.max || low.hp) - low.hp;
        const n = Math.max(0, Math.min(4, room, high.hp - 3));
        return String(n);
      }
      case "promptDischarge": {
        const most = values[values.length - 1];
        if (prompt.cardKey === "lightning-storm") {
          const me = fightersOf(bot).find((item) => item.isHero);
          const near = me
            ? fightersOf(other(bot)).some((foe) =>
                sharesZone(foe.space, me.space),
              )
            : false;
          return near ? most : "0";
        }
        return most;
      }
      case "promptAlternating":
        return (game.players[bot].coils || 0) >= 2 && missing >= 2
          ? "heal"
          : "charge";
      case "promptDevilSpend":
        if (riderRules(bot)) return String(devilNeed(bot, values.length - 1));
        return values[values.length - 1];
      case "promptBlazeSpend": {
        const foes = fightersOf(other(bot)).length;
        const mine = myHp(bot);
        const n = Math.min(values.length - 1, 3, Math.max(0, mine - 4));
        if (riderRules(bot)) {
          const me = heroOf(bot);
          const theirs = heroOf(other(bot));
          if (!me || !theirs || !sharesZone(me.space, theirs.space)) return "0";
          if (theirs.hp < values.length && mine > theirs.hp) {
            return String(theirs.hp);
          }
          return mine > theirs.hp ? String(n) : "0";
        }
        return foes ? String(n) : "0";
      }
      case "promptReinforce": {
        if (has("action")) return "action";
        const hurt = fightersOf(bot)
          .filter((item) => !item.isHero)
          .reduce((sum, item) => sum + (item.max - item.hp), 0);
        if (hand <= 4 && has("draw")) return "draw";
        if (hurt >= 2 && has("heal")) return "heal";
        return has("draw") ? "draw" : values[0];
      }
      case "promptKisoChoice": {
        const foeHero = fightersOf(other(bot)).find((item) => item.isHero);
        return foeHero && foeHero.hp <= 5 && missing < 4 ? "action" : "heal";
      }
      case "promptUtilityBelt":
        if (missing >= 1 && has("heal")) return "heal";
        return hand < 5 && has("draw") ? "draw" : "move";
      case "promptMoveWho":
      case "promptSkirmishWho":
        if (has("foe") && tomoeCanPunish(bot)) return "foe";
        return has("mine") ? "mine" : has("me") ? "me" : values[0];
      case "promptShrinkChoice":
        return hand >= 4 && has("discard") ? "discard" : "move";
      case "promptVenomFirst":
      case "promptVenomSecond": {
        const near = fightersOf(other(bot)).some((foe) =>
          fightersOf(bot).some((me) => linked(me.space, foe.space)),
        );
        if (has("draw") && hand < 5) return "draw";
        if (has("damage") && near) return "damage";
        return has("draw") ? "draw" : has("move") ? "move" : values[0];
      }
      case "promptSchemeSource":
        return has("card") ? "card" : values[0];
      case "promptLookingGlass":
        if (missing >= 3 && has("heal")) return "heal";
        if (hand < 5 && has("draw")) return "draw";
        return values[0];
      default:
        return values[0];
    }
  };

  const aroundDanger = (prompt, bot) => {
    const reply = answerSpace(prompt, bot);
    const hazard = prompt.hazard || [];
    if (!hazard.length) return reply;
    if (prompt.title === "promptMoveFoe") {
      const inner = answerSpace({ ...prompt, options: hazard }, bot);
      return inner || hazard[0];
    }
    if (typeof reply !== "string" || !hazard.includes(reply)) return reply;
    const me = fightersOf(bot).find(
      (item) => item.id === (prompt.fighter || "hero"),
    );
    if (!me) return reply;
    const safe = prompt.options.filter((id) => !hazard.includes(id));
    const left = prompt.left ?? 1;
    const foes = fightersOf(other(bot));
    const strikes = (id) =>
      spotsVia(me, id, left - (prompt.costs?.[id] ?? 1), bot).some((spot) =>
        foes.some((foe) => canHit(me, spot, foe.space)),
      );
    const worth =
      me.hp > (me.isHero ? 4 : 1) &&
      (underFire(bot) ||
        prompt.burn?.[reply] > 0 ||
        (canPress(bot) &&
          handOf(bot).some(fitAttack) &&
          strikes(reply) &&
          !safe.some(strikes)));
    if (worth) return reply;
    if (safe.length) return answerSpace({ ...prompt, options: safe }, bot);
    return prompt.required && me.hp > 1 ? reply : null;
  };

  const doorAnswer = (prompt, bot) => {
    const me = fightersOf(bot).find((item) => item.id === prompt.fighter);
    if (!me || game.turn !== bot) {
      return prompt.options.length ? aroundDanger(prompt, bot) : null;
    }
    const left = prompt.left ?? 0;
    const now = doorsNow();
    const foes = fightersOf(other(bot));
    const armed =
      game.actions > 0 && handOf(bot).some(fitAttack) && canPress(bot);
    const strikes = (steps) =>
      armed &&
      spotsVia(me, me.space, steps, bot).some((spot) =>
        foes.some((foe) => canHit(me, spot, foe.space)),
      );
    const ready = strikes(left);
    if (!ready) {
      const key = prompt.doors.find(
        (door) =>
          !door.open &&
          withDoors(
            now.filter((id) => id !== door.id),
            () => strikes(left - 1),
          ),
      );
      if (key) return { door: key.id };
    }
    const reply = prompt.options.length ? aroundDanger(prompt, bot) : null;
    if (reply || ready) return reply;
    const danger = threatAt(me, me.space, bot);
    const shield = prompt.doors.find(
      (door) =>
        door.open &&
        withDoors(
          [...now, door.id],
          () => threatAt(me, me.space, bot) < danger,
        ),
    );
    return shield ? { door: shield.id } : reply;
  };

  const applyLessons = (prompt, reply, bot) => {
    if (!Array.isArray(reply) || !(store.lessons || []).length) return reply;
    const hero = game.players[bot]?.heroId;
    const list = store.lessons.filter(
      (item) => item.hero === hero && item.title === prompt.title,
    );
    if (!list.length) return reply;
    const keyOf = (id) => {
      const card = getCard(id);
      return card ? cardId(card) : null;
    };
    const byKey = new Map(prompt.options.map((id) => [keyOf(id), id]));
    let next = [...reply];
    for (const lesson of list) {
      if (lesson.kind === "use") {
        const id = byKey.get(lesson.card);
        if (!id) continue;
        if (
          lesson.use &&
          !next.includes(id) &&
          next.length < (prompt.max ?? 99)
        ) {
          next.push(id);
        }
        if (
          !lesson.use &&
          next.includes(id) &&
          next.length > (prompt.min ?? 0)
        ) {
          next = next.filter((item) => item !== id);
        }
      } else if (lesson.kind === "prefer") {
        const better = byKey.get(lesson.better);
        const at = next.findIndex((id) => keyOf(id) === lesson.worse);
        if (better && at >= 0 && !next.includes(better)) next[at] = better;
      }
    }
    return validReply(prompt, next) ? next : reply;
  };

  const answer = (prompt, bot) => {
    if (prompt.kind === "space") {
      if (prompt.doors?.length) return doorAnswer(prompt, bot);
      return aroundDanger(prompt, bot);
    }
    if (prompt.kind === "cards") {
      return applyLessons(prompt, answerCards(prompt, bot), bot);
    }
    if (prompt.kind === "confirm") return answerConfirm(prompt, bot);
    if (prompt.kind === "choice") return answerChoice(prompt, bot);
    return true;
  };

  const fallback = (prompt, attempt) => {
    if (prompt.kind === "space") {
      return attempt % 2 ? (prompt.options[0] ?? null) : null;
    }
    if (prompt.kind === "cards") {
      return prompt.options.slice(0, prompt.min ?? 0);
    }
    if (prompt.kind === "confirm") return attempt % 2 === 0;
    if (prompt.kind === "choice") {
      return prompt.choices[attempt % prompt.choices.length].value;
    }
    return true;
  };

  const lethalMove = (bot, available) => {
    const foeHero = fightersOf(other(bot)).find((item) => item.isHero);
    if (!foeHero) return null;
    const hp = foeHero.hp;
    const known = knowledge(bot);
    const bestBoost = (cards) =>
      cards.reduce((best, card) => Math.max(best, card.boost ?? 0), 0);
    const guard =
      known.noDefense >= 1
        ? 0
        : known.defense + (known.size > 1 ? known.boost : 0);
    const mine = handOf(bot);
    const cards = mine.filter(fitAttack);
    const reach = fightersOf(bot).some((fighter) =>
      canHit(fighter, fighter.space, foeHero.space),
    );
    let attack = -Infinity;
    if (available.attack && reach && cards.length) {
      const top = cards.reduce((best, card) =>
        (card.value ?? 0) > (best.value ?? 0) ? card : best,
      );
      const rest = mine.filter((card) => card.id !== top.id);
      attack = (top.value ?? 0) + bestBoost(rest) - guard;
    }
    const damages = mine
      .map((card) => schemeHit(card, bot))
      .filter(Boolean)
      .sort((a, b) => b - a);
    const sum = (count) =>
      damages.slice(0, Math.max(count, 0)).reduce((a, b) => a + b, 0);
    if (available.scheme && sum(game.actions) >= hp) return "scheme";
    if (attack >= hp) return "attack";
    if (
      available.scheme &&
      game.actions >= 2 &&
      sum(1) + attack >= hp &&
      attack > -Infinity
    ) {
      return "scheme";
    }
    return null;
  };

  const isGenie = (bot) => game.players[bot]?.heroId === "the-genie";
  const isWish = (card) => card?.key === "three-wishes";
  const wishedThisTurn = (bot) => {
    const log = game.log || [];
    for (let i = log.length - 1; i >= 0; i--) {
      const entry = log[i];
      if (entry.key === "logTurn") return false;
      if (
        entry.key === "logScheme" &&
        entry.params?.player === bot &&
        /^three-wishes/.test(
          String(entry.params?.cardId || "").replace(/^the-genie-/, ""),
        )
      ) {
        return true;
      }
    }
    return false;
  };
  const geniePlan = (bot, available, hand) => {
    const state = game.players[bot];
    const inHand = hand.filter(isWish).length;
    const inDeck = (state.deck || []).map(getCard).filter(isWish).length;
    const foeHand = (game.players[other(bot)]?.hand || []).length;
    const chain = wishedThisTurn(bot);
    const deckLeft = (state.deck || []).length;
    const unleash =
      inHand > 0 &&
      foeHand > 0 &&
      (chain ||
        inHand >= 3 ||
        inDeck === 0 ||
        (inHand >= 2 && (deckLeft <= 10 || foeHand >= 5)) ||
        state.hp <= 6);
    if (unleash && available.scheme) return "scheme";
    available.scheme = false;
    if (chain && available.attack) return "attack";
    return null;
  };
  const isDonatello = (bot) => game.players[bot]?.heroId === "donatello";
  function donatelloSchemesInDiscard(bot) {
    return (game.players[bot]?.discard || [])
      .map(getCard)
      .filter((card) => card?.type === "scheme").length;
  }
  function donatelloWagonOk(bot) {
    const wagons = handOf(bot).filter((card) => card.key === "party-wagon");
    if (wagons.length >= 2) return true;
    const foes = fightersOf(other(bot));
    if (foes.some((item) => item.hp <= 2)) return true;
    return (game.players[bot].deck || []).length <= 4;
  }
  const donatelloPlan = (bot, available, hand) => {
    const schemes = hand.filter((card) => card.type === "scheme");
    const ninjutsu = schemes.find(
      (card) => card.key === "the-future-of-ninjutsu",
    );
    if (available.scheme && ninjutsu) {
      schemePick = { key: `${game.turnNo}:${game.actions}`, id: ninjutsu.id };
      return "scheme";
    }
    const smoke = schemes.find((card) => card.key === "smoke-bomb");
    const pile = donatelloSchemesInDiscard(bot);
    const strikes = hand.filter(fitAttack).length;
    if (
      available.scheme &&
      smoke &&
      (pile >= 4 || (pile >= 3 && strikes >= 2))
    ) {
      schemePick = { key: `${game.turnNo}:${game.actions}`, id: smoke.id };
      return "scheme";
    }
    const machines = schemes.find(
      (card) => card.key === "donatello-does-machines",
    );
    const strongInPile = (game.players[bot].discard || [])
      .map(getCard)
      .some((card) => card && card.type !== "scheme" && (card.value ?? 0) >= 4);
    if (available.scheme && machines && strongInPile && hand.length <= 5) {
      schemePick = { key: `${game.turnNo}:${game.actions}`, id: machines.id };
      return "scheme";
    }
    return null;
  };
  const isRider = (bot) => game.players[bot]?.heroId === "ghost-rider";
  const riderFire = (bot) => game.players[bot]?.hellfire || 0;
  const riderRules = (bot) =>
    isRider(bot) && weightsOf(bot).riderRules !== false;
  const rideOver = (from, left, bot, targets = null) => {
    const all = fightersOf(other(bot)).map((item) => item.space);
    const foes = targets || all;
    if (!foes.length || left < 2) return false;
    const starts = distances(from);
    const spots = [...byId().keys()].filter((id) => !all.includes(id));
    return spots.some((start) => {
      const used = starts.get(start) ?? 99;
      if (used > left - 2) return false;
      const near = distances(start);
      return foes.some((foe) => {
        const there = near.get(foe) ?? 99;
        if (used + there >= left) return false;
        const past = distances(foe);
        return spots.some((end) => {
          const total = near.get(end) ?? 99;
          return (
            used + total <= left && total === there + (past.get(end) ?? 99)
          );
        });
      });
    });
  };
  const canRide = (bot) => {
    const me = heroOf(bot);
    return Boolean(
      me && riderFire(bot) > 0 && rideOver(me.space, RIDE_STEPS, bot),
    );
  };
  const rideSpot = (me, spot, bot) => {
    const foes = fightersOf(other(bot));
    const danger = threatAt(me, spot, bot);
    const fire = riderFire(bot) > 0;
    const strike =
      canPress(bot) &&
      handOf(bot).some(fitAttack) &&
      foes.some((foe) => canHit(me, spot, foe.space));
    return (
      (strike ? 6 : 0) +
      (fire && rideOver(spot, RIDE_STEPS, bot) ? 2 : 0) -
      2.5 * danger +
      (fire ? 0.05 : 0.3) * Math.min(nearestFoe(spot, bot), 8) -
      (leavesTomoe(me, spot, bot) ? 2 : 0)
    );
  };
  const riderMove = (prompt, me, bot) => {
    const { options, left } = prompt;
    const seen = new Map();
    const scoreOf = (id) => {
      if (!seen.has(id)) seen.set(id, rideSpot(me, id, bot));
      return seen.get(id);
    };
    const ahead = (id) =>
      Math.max(
        ...spotsVia(me, id, left - (prompt.costs?.[id] ?? 1), bot).map(scoreOf),
      );
    if (prompt.burn) {
      const most = Math.max(...options.map((id) => prompt.burn[id] || 0));
      if (most > 0) {
        return bestBy(
          options.filter((id) => prompt.burn[id] === most),
          ahead,
        );
      }
      const targets = prompt.unburned || [];
      const setup = options.filter((id) =>
        rideOver(id, left - (prompt.costs?.[id] ?? 1), bot, targets),
      );
      if (setup.length) {
        const gap = (id) =>
          Math.min(...targets.map((foe) => distances(id).get(foe) ?? 99));
        return bestBy(setup, (id) => -gap(id));
      }
    }
    const pick = bestBy(options, ahead);
    return ahead(pick) > scoreOf(me.space) + 0.2 ? pick : null;
  };
  const combatNeed = (bot) => {
    const combat = game.combat;
    if (!combat) return null;
    const seat = other(bot);
    const now = (who) => {
      const id = combat.cardIds?.[who];
      if (!id) return combat.boostTotal?.[who] ?? 0;
      return engine.liveValue(who, id) ?? getCard(id)?.value ?? 0;
    };
    const defending = combat.defender === bot;
    const target = fightersOf(defending ? bot : seat).find(
      (item) => item.id === combat.fighters?.[defending ? bot : seat],
    );
    const rest = combat.terrain ?? 0;
    return {
      defending,
      mine: now(bot) + (defending ? 0 : rest),
      theirs: now(seat) + (defending ? rest : 0),
      hp: target?.hp ?? 99,
    };
  };
  const penanceWorth = (bot) => {
    const state = combatNeed(bot);
    if (!state) return true;
    const extra = getCard(game.combat.cardIds?.[other(bot)])?.boost ?? 0;
    const { defending, mine, theirs, hp } = state;
    const before = Math.max(0, defending ? theirs - mine : mine - theirs);
    const after = Math.max(
      0,
      defending ? theirs - mine - extra : mine + extra - theirs,
    );
    const change =
      Math.min(hp, Math.max(before, after)) - Math.min(before, after);
    const turns = Math.max(before, after) >= hp && Math.min(before, after) < hp;
    return turns || change >= 2;
  };
  const devilNeed = (bot, most) => {
    const state = combatNeed(bot);
    if (!state) return most;
    return Math.max(0, Math.min(most, state.theirs - state.mine));
  };
  const escapeWorth = (bot) => {
    const me = heroOf(bot);
    if (!me) return false;
    const spots = freeWithin(me, 2, bot);
    if (!spots.length) return false;
    if (underFire(bot))
      return dodgeSpot(me, freeWithin(me, 1, bot), 2, bot, false) !== null;
    if (game.turn === bot && game.actions > 0) {
      return (
        handOf(bot).some(fitAttack) &&
        !strikeFrom(me, 0, bot) &&
        strikeFrom(me, 2, bot)
      );
    }
    if (bold(bot) || riderFire(bot) < 2) return false;
    return (
      threatAt(me, me.space, bot) > 0 &&
      spots.some((id) => !leavesTomoe(me, id, bot) && !threatAt(me, id, bot))
    );
  };
  const riderMoved = (bot) => {
    const start = game.turnStarts?.[bot]?.hero;
    return start !== undefined && start !== game.players[bot].space;
  };
  const riderAttack = (options, bot) => {
    if (!isRider(bot) || !riderMoved(bot)) return null;
    return options.find((card) => card.key === "the-wicked-will-burn") || null;
  };
  const riderScheme = (options, bot) => {
    if (!isRider(bot)) return null;
    const fire = game.players[bot].hellfire || 0;
    const chains = options.find((card) => card.key === "chains-of-hellfire");
    if (chains && fire <= 2) return chains;
    return options.find((card) => card.key === "hell-rides-with-me") || null;
  };
  const riderPlan = (bot, available, hand) => {
    const fire = game.players[bot].hellfire || 0;
    const schemes = hand.filter((card) => card.value === null);
    if (
      available.scheme &&
      riderScheme(schemes, bot) &&
      (fire <= 2 || !available.maneuver)
    ) {
      return "scheme";
    }
    const wicked = hand.some((card) => card.key === "the-wicked-will-burn");
    const burnAttack = available.attack && riderMoved(bot) && wicked;
    if (burnAttack) return "attack";
    if (riderRules(bot)) {
      if (available.maneuver && hand.length < 7 && canRide(bot)) {
        return "maneuver";
      }
      const me = heroOf(bot);
      const chase =
        wicked &&
        fire <= 2 &&
        game.actions >= 2 &&
        !riderMoved(bot) &&
        me &&
        strikeFrom(me, me.move, bot);
      return available.maneuver && chase ? "maneuver" : null;
    }
    if (available.maneuver && (fire > 0 || !available.scheme)) {
      return "maneuver";
    }
    if (available.scheme && schemes.length) return "scheme";
    if (available.maneuver) return "maneuver";
    return available.attack ? "attack" : null;
  };

  const go = (name) => {
    if (dry && !inSim) {
      pending = { seat: game.bot, key: "go", found: { action: name } };
      return;
    }
    if (!inSim) tries.count[name] = (tries.count[name] || 0) + 1;
    if (name === "attack" && !inSim) {
      if (chain.turn !== game.turnNo) chain = { turn: game.turnNo, attacks: 0 };
      chain.attacks += 1;
    }
    if (name === "attack") return engine.doAttack();
    if (name === "scheme") return engine.doScheme();
    return engine.doManeuver();
  };

  const heroGate = (bot, available) => {
    if (inSim || weightsOf(bot).heroRules === false || !available.attack)
      return;
    const hero = game.players[bot].heroId;
    const theirs = heroOf(other(bot));
    const finishing = theirs && theirs.hp <= 3;
    const alternative = available.maneuver || available.scheme;
    if (!alternative || finishing) return;
    if (hero === "bruce-lee" && weightsOf(bot).bruceGate !== false) {
      const started = chain.turn === game.turnNo && chain.attacks > 0;
      const need = weightsOf(bot).bruceJeets ?? 0;
      if (!started && jeetsOf(bot).length < need) available.attack = false;
    }
    if (hero === "invisible-man") {
      const big = handOf(bot).some(
        (card) =>
          card.type === "attack" &&
          fitAttack(card) &&
          (liveCard(card, bot).value ?? 0) >= 5,
      );
      if (game.actions <= 1 || !big) available.attack = false;
    }
  };

  const lastGuard = (bot, available) => {
    if (inSim || weightsOf(bot).lastGuard === false) return;
    if (game.actions > 1 || !available.attack || !available.maneuver) return;
    if (turnManeuvers > 0) return;
    const hand = handOf(bot);
    if (hand.filter(fitDefense).length > 1) return;
    const theirs = heroOf(other(bot));
    if (theirs && theirs.hp <= 3) return;
    const pressing = hand.length > handOf(other(bot)).length;
    if (pressing) available.maneuver = false;
    else available.attack = false;
  };

  const approached = (bot) => {
    if (weightsOf(bot).commit === false || turnManeuvers <= 0) return false;
    const starts = game.turnStarts?.[bot];
    if (!starts) return false;
    const foes = fightersOf(other(bot));
    return fightersOf(bot).some((me) => {
      const from = starts[me.id];
      if (!from || from === me.space) return false;
      const hits = (space) => foes.some((foe) => canHit(me, space, foe.space));
      return hits(me.space) && !hits(from);
    });
  };

  const engaged = (bot) => {
    const need = weightsOf(bot).press ?? 4;
    if (!need || turnManeuvers <= 0) return false;
    const hand = handOf(bot);
    if (hand.length < need) return false;
    const spare = hand.some((card) => fitAttack(card) && !fitDefense(card));
    const guards = hand.filter(fitDefense).length - (spare ? 0 : 1);
    if (guards < 1) return false;
    const foes = fightersOf(other(bot));
    return fightersOf(bot).some((me) =>
      foes.some((foe) => canHit(me, me.space, foe.space)),
    );
  };

  const act = (bot) => {
    if (!inSim) planned = null;
    const base = engine.availableActions(true);
    const available = { ...base };
    heroGate(bot, available);
    lastGuard(bot, available);
    if (
      !inSim &&
      weightsOf(bot).fatigueGuard !== false &&
      game.players[bot].deck.length <= 4 &&
      game.players[bot].deck.length < game.players[other(bot)].deck.length &&
      handOf(bot).length >= 4 &&
      available.maneuver &&
      (available.scheme || available.attack)
    ) {
      available.maneuver = false;
    }
    if (
      !inSim &&
      game.players[bot].heroId === "invisible-man" &&
      weightsOf(bot).heroRules !== false &&
      available.scheme &&
      available.maneuver &&
      handOf(bot).length <= 6
    ) {
      const mine = heroOf(bot);
      const urgent = handOf(bot).some(
        (card) =>
          card.type === "scheme" &&
          ((card.key === "vanish" && handOf(other(bot)).length >= 6) ||
            card.key === "rolling-fog" ||
            (card.key === "reign-of-terror" && mine && onFog(mine.space)) ||
            (card.key === "step-lightly" && schemeOk(card, bot))),
      );
      if (!urgent) available.scheme = false;
    }
    if (
      !inSim &&
      weightsOf(bot).pizzaRule !== false &&
      game.players[bot].heroId === "michelangelo" &&
      handOf(bot).length >= (weightsOf(bot).pizzaHand ?? 2) &&
      available.maneuver &&
      (available.attack || available.scheme)
    ) {
      available.maneuver = false;
    }
    if (
      !inSim &&
      game.players[bot].heroId === "invisible-man" &&
      handOf(bot).length >= 7 &&
      available.maneuver &&
      (available.scheme || available.attack)
    ) {
      available.maneuver = false;
    }
    if (!inSim) {
      const now = `${game.turnNo}:${game.actions}`;
      if (tries.key !== now) tries = { key: now, count: {} };
      for (const name of ["attack", "scheme", "maneuver"]) {
        if ((tries.count[name] || 0) >= 2) available[name] = false;
      }
    }
    const hand = handOf(bot);
    if (!hand.some(fitAttack)) available.attack = false;
    if (
      !inSim &&
      weightsOf(bot).hydeRule !== false &&
      game.players[bot].heroId === "jekyll-hyde" &&
      game.players[bot].lead === "Mr. Hyde" &&
      available.maneuver &&
      (available.attack ||
        (available.scheme &&
          hand.some((card) => card.type === "scheme" && schemeOk(card, bot))))
    ) {
      available.maneuver = false;
    }
    if (houdiniOn(bot) && !inSim) {
      const strikers = hand.filter(fitAttack);
      const prep = houdiniPrep(
        bot,
        hand.map((card) => card.id),
      );
      if (
        game.actions >= 2 &&
        available.maneuver &&
        prep &&
        strikers.some((card) => card.id !== prep.id)
      ) {
        available.attack = false;
        available.scheme = false;
      } else if (
        available.attack &&
        turnManeuvers > 0 &&
        !(weightsOf(bot).houdiniRetreat !== false && houdiniBehind(bot))
      ) {
        available.maneuver = false;
      }
    }
    if (
      !available.attack &&
      !available.scheme &&
      !available.maneuver &&
      base.maneuver &&
      (tries.count?.maneuver || 0) < 2
    ) {
      available.maneuver = true;
    }
    const committed = available.attack && (approached(bot) || engaged(bot));
    if (committed) available.maneuver = false;
    const me = heroOf(bot);
    const state = plan(bot);
    if (!inSim && !dry) {
      trace(`act hand ${hand.length} ${JSON.stringify(available)}`);
    }
    if (!inSim) reachCache.clear();
    const searching =
      !inSim &&
      game.botLevel !== "easy" &&
      !(game.noSearch || []).includes(bot);
    if (searching) {
      const turnKey = `${game.turnNo}:${game.actions}`;
      const key = `${turnKey}:lethal`;
      const thought =
        !dry && pending && pending.key === turnKey && pending.seat === bot;
      const reuse = pending && pending.key === key && pending.seat === bot;
      const found = reuse ? pending.found : thought ? null : search.lethal(bot);
      if (found) {
        if (dry) {
          pending = { seat: bot, key, found, prior: {} };
          return;
        }
        pending = null;
        planned = { index: 0, list: found.overrides, turn: game.turnNo };
        trace(`lethal ${found.action}`);
        return found.action === "attack" ? go("attack") : go("scheme");
      }
    }
    if (state.finisher && available.scheme) return go("scheme");
    const kill = lethalMove(bot, available);
    if (kill === "scheme") return go("scheme");
    if (kill === "attack") return go("attack");
    if (isGenie(bot)) {
      const pick = geniePlan(bot, available, hand);
      if (pick) return go(pick);
    }
    if (isDonatello(bot)) {
      const pick = donatelloPlan(bot, available, hand);
      if (pick) return go(pick);
    }
    if (isRider(bot)) {
      const pick = riderPlan(bot, available, hand);
      if (pick) {
        if (pick === "maneuver") turnManeuvers += 1;
        return go(pick);
      }
    }
    const desperate =
      fatigueEdge(bot) < 0 && (game.players[bot].deck || []).length <= 4;
    const firstHero =
      game.players[bot].heroId === "golden-bat" && available.attack;
    if (
      available.attack &&
      available.maneuver &&
      hand.length < 6 &&
      !hand.some(fitDefense) &&
      !desperate &&
      !firstHero
    ) {
      available.attack = false;
    }
    if (
      available.attack &&
      (available.maneuver || available.scheme) &&
      !committed &&
      !desperate &&
      !firstHero &&
      weightsOf(bot).guardReserve !== false &&
      (!houdiniOn(bot) ||
        (weightsOf(bot).houdiniRetreat !== false && houdiniBehind(bot)))
    ) {
      const attackers = hand.filter(fitAttack);
      const spare = attackers.some((card) => !fitDefense(card));
      const left = hand.filter(fitDefense).length - (spare ? 0 : 1);
      const refill = attackers.some((card) => /draw/i.test(textOf(card)));
      const mine = game.players[bot];
      const pool = [...mine.hand, ...mine.deck, ...(mine.discard || [])]
        .map(getCard)
        .filter(Boolean);
      const guardShare = pool.length
        ? pool.filter(fitDefense).length / pool.length
        : 0;
      const foeHero = fightersOf(other(bot)).find((item) => item.isHero);
      const reachKill =
        foeHero &&
        attackers.some((card) => (card.value ?? 0) + 1 >= foeHero.hp);
      const mineHero = fightersOf(bot).find((item) => item.isHero);
      const smart = weightsOf(bot).guardSmart !== false;
      const threatened =
        !smart ||
        !mineHero ||
        fightersOf(other(bot)).some((foe) =>
          [...reachSet(foe.space, foe.move)].some((spot) =>
            canHit(foe, spot, mineHero.space),
          ),
        );
      const foeShort = smart && handOf(other(bot)).length <= 3;
      if (
        left < (guardMin(bot) || 2) &&
        !refill &&
        guardShare >= 0.35 &&
        !reachKill &&
        threatened &&
        !foeShort
      ) {
        available.attack = false;
      }
    }
    if (
      outlasting(bot) &&
      !desperate &&
      me?.isHero &&
      (available.maneuver || available.scheme)
    ) {
      const foeHero = heroOf(other(bot));
      const strikes =
        (game.actions >= 2 && hand.length >= 5) ||
        hand.length >= 6 ||
        hand.some(
          (card) => fitAttack(card) && card.value >= (foeHero?.hp ?? 99),
        );
      if (!strikes) available.attack = false;
      if (
        !available.attack &&
        available.scheme &&
        hand.length >= 5 &&
        passedAt !== game.turnNo &&
        !threatOn(bot)
      ) {
        const pass = passCard(bot);
        if (pass) {
          schemePick = {
            key: `${game.turnNo}:${game.actions}`,
            id: pass.id,
          };
          if (!dry && !inSim) passedAt = game.turnNo;
          return go("scheme");
        }
      }
    }
    if (firstHero) available.maneuver = false;
    if (
      available.attack &&
      knowledge(bot).noDefense >= 0.6 &&
      hand.some(fitDefense)
    ) {
      return go("attack");
    }
    if (game.turnNo === 1 && available.maneuver && turnManeuvers < 2) {
      turnManeuvers += 1;
      return go("maneuver");
    }
    if (state.turtle && available.maneuver) {
      turnManeuvers += 1;
      return go("maneuver");
    }
    const lowHp = !!me && me.hp <= Math.max(5, (me.max || 14) * 0.4);
    let found = available.scheme ? bestScheme(bot) : null;
    let gain = -Infinity;
    if (
      found?.card &&
      !inSim &&
      game.botLevel !== "easy" &&
      weightsOf(bot).schemeSim !== false
    ) {
      const gains = search.schemeGains(bot);
      for (const [id, raw] of gains) {
        if (!schemeOk(getCard(id), bot)) continue;
        const value = raw + schemeBias(getCard(id), bot);
        if (value > gain) {
          gain = value;
          found = { card: getCard(id), value: schemeValue(getCard(id), bot) };
        }
      }
      if (Number.isFinite(gain)) {
        found.value += gain * (weightsOf(bot).schemeGain ?? 0.5);
        schemePick = {
          key: `${game.turnNo}:${game.actions}`,
          id: found.card.id,
        };
      }
    }
    const worth = gain >= (weightsOf(bot).schemeMin ?? 1);
    const strict = weightsOf(bot).schemeStrict && Number.isFinite(gain);
    const scheme =
      found?.card &&
      (lowHp || state.finisher || worth || (!available.attack && !strict))
        ? found
        : null;
    if (available.scheme && !scheme?.card) available.scheme = false;
    if (
      hand.length >= 6 &&
      available.maneuver &&
      (available.attack || (scheme?.card && scheme.value >= 0.8))
    ) {
      available.maneuver = false;
    }
    const style = styleOf();
    const weight = profile.fatigue ?? 1;
    const edge = fatigueEdge(bot) * weight;
    const options = [];
    if (
      available.attack &&
      !inSim &&
      game.botLevel !== "easy" &&
      weightsOf(bot).attackSim === true
    ) {
      let top = -Infinity;
      for (const [id, value] of search.attackGains(bot)) {
        if (value > top) {
          top = value;
          attackPick = { key: `${game.turnNo}:${game.actions}`, id };
        }
      }
    }
    if (available.attack) {
      options.push([
        "attack",
        attackUtility(bot) +
          1.5 +
          (hand.length >= 6 ? 0.7 : 0) +
          (style === BOT_STYLES.PASS
            ? 1.2
            : style === BOT_STYLES.PRESSURE
              ? 0.8
              : edge >= 3 || edge <= -3
                ? 1
                : 0.5),
      ]);
    }
    const defenders = hand.filter(fitDefense).length;
    const crowded = hand.length >= 6;
    const afterMove = turnManeuvers > 0;
    if (scheme?.card && scheme.value >= (afterMove ? 0.6 : 0.8)) {
      const text = textOf(scheme.card);
      const quiet = !/draw|gain 1 (free )?action/.test(text);
      const bonus =
        style === BOT_STYLES.PASS
          ? quiet
            ? 0.8
            : -0.3
          : style === BOT_STYLES.PRESSURE
            ? quiet
              ? 0
              : 0.5
            : 0;
      options.push(["scheme", scheme.value + bonus + (crowded ? 0.6 : 0)]);
    }
    if (available.maneuver) {
      const draw =
        hand.length >= 7
          ? -3
          : hand.length >= 6
            ? -1
            : hand.length <= 2
              ? 1.4
              : 0.8;
      const top = getCard(game.players[bot].deck?.[0]);
      const need =
        (!defenders && hand.length < 7 ? 1.6 : 0) +
        (top && !defenders && isDefenseCard(top) ? 1 : 0);
      const styleDraw =
        style === BOT_STYLES.PASS && hand.length >= 4
          ? -0.6
          : style === BOT_STYLES.PRESSURE
            ? 0.4
            : 0;
      const repeat = afterMove ? -1.5 : 0;
      const gain = bestMoveGain(bot) * (available.attack ? 0.4 : 1);
      options.push(["maneuver", draw + styleDraw + need + repeat + gain]);
    }
    if (!options.length && base.maneuver) options.push(["maneuver", 0]);
    if (!options.length && scheme?.card) options.push(["scheme", 0]);
    if (!options.length) {
      if (!inSim && !dry) engine.forceEndTurn();
      return;
    }
    const push = weightsOf(bot).tempoAct || 0;
    if (push) {
      const shift = push * tempo(bot);
      for (const row of options) {
        if (row[0] === "attack") row[1] += shift;
        if (row[0] === "maneuver") row[1] -= shift;
      }
    }
    const leaning = leanOf(bot, hand);
    if (leaning) {
      for (const row of options) row[1] += leaning[row[0]];
    }
    if (
      !inSim &&
      game.botLevel !== "easy" &&
      !(game.noSearch || []).includes(bot)
    ) {
      const prior = Object.fromEntries(options);
      const floor = Math.min(
        weightsOf(bot).handCap ?? 5,
        Math.max(3, profile.boostHand ?? 4) + (leaning?.floor ?? 0),
      );
      const short = Math.max(0, floor - hand.length);
      const lean = weightsOf(bot).handPlan ?? 0;
      if (short && lean && prior.maneuver !== undefined) {
        prior.maneuver += short * lean;
        if (prior.attack !== undefined) prior.attack -= short * lean * 0.5;
      }
      const hunt = digFor(bot);
      const pull = weightsOf(bot).dig ?? 0;
      if (hunt && pull && prior.maneuver !== undefined) {
        prior.maneuver += pull * (1 + hunt * 3);
        if (prior.attack !== undefined) prior.attack -= pull;
      }
      const key = `${game.turnNo}:${game.actions}`;
      const reuse = pending && pending.key === key && pending.seat === bot;
      if (!reuse && !dry && !manual && !instant && !botCoach.on) {
        if (offload(bot, available, prior, key)) return;
        const job = search.begin(bot, available, prior);
        if (job) {
          muse(job, { seat: bot, key, prior });
          return;
        }
      }
      const result = reuse
        ? pending.found
        : search.choose(bot, available, prior);
      if (result) {
        if (dry) {
          pending = { seat: bot, key, found: result, prior };
          return;
        }
        pending = null;
        planned = { index: 0, list: result.overrides, turn: game.turnNo };
        if (result.action === "attack") return go("attack");
        if (result.action === "scheme") return go("scheme");
        turnManeuvers += 1;
        return go("maneuver");
      }
    }
    options.sort((a, b) => b[1] - a[1]);
    const [pick, value] = options[0];
    if (
      pick === "scheme" &&
      value < 1.2 &&
      available.attack &&
      hand.length < 6
    ) {
      return go("attack");
    }
    if (pick === "attack") return go("attack");
    if (pick === "scheme") return go("scheme");
    turnManeuvers += 1;
    return go("maneuver");
  };

  const ruled = (prompt, bot) =>
    (prompt.title === "promptDoomReroll" &&
      weightsOf(bot).doomPlan !== false) ||
    (riderRules(bot) &&
      (RIDER_RULED.includes(prompt.title) || Boolean(prompt.burn)));

  const threatOn = (bot) => {
    const hero = fightersOf(bot).find((item) => item.isHero);
    if (!hero || !handOf(other(bot)).length) return 0;
    return fightersOf(other(bot)).filter((foe) =>
      [...reachSet(foe.space, foe.move)].some((spot) =>
        canHit(foe, spot, hero.space),
      ),
    ).length;
  };

  const search = createSearch({
    engine,
    game,
    threatOn,
    ruled,
    weightsOf,
    archetype,
    fightersOf,
    handOf,
    fatigueEdge,
    positionScore: (fighter, space, bot) =>
      positionScore(fighter, space, bot, false),
    nearestFoe,
    distance: (from, to) => distances(from).get(to) ?? 99,
    canHit,
    isAttackCard: fitAttack,
    isDefenseCard: fitDefense,
    cardAllowed: (prompt, id, seat) => cardAllowed(prompt, id, seat),
    fallback,
    styleOf: (seat) => profileOf(seat).style ?? BOT_STYLES.NEUTRAL,
    profileOf,
    importanceOf: (card) => rate(card).importance,
    decide: (prompt, seat) => withSeat(seat, () => answer(prompt, seat)),
    step: (seat) =>
      withSeat(seat, () => {
        if (game.turnNo !== simTurn) {
          simTurn = game.turnNo;
          turnManeuvers = 0;
        }
        act(seat);
      }),
    startSim: (action) => {
      if (!inSim) {
        saveSim = { turnManeuvers, lastTarget };
        simRoot = toRaw(game).bot;
      }
      mask = null;
      turnManeuvers = saveSim.turnManeuvers;
      inSim = true;
      simTurn = game.turnNo;
      if (action === "maneuver") turnManeuvers += 1;
    },
    endSim: () => {
      inSim = false;
      if (saveSim) {
        turnManeuvers = saveSim.turnManeuvers;
        lastTarget = saveSim.lastTarget;
      }
    },
  });

  const drop = () => {
    clearTimeout(thinking?.timer);
    thinking = null;
  };

  const muse = (job, note) => {
    const run = () => {
      const held = botPace.hold || botPace.die;
      if (game.bot !== note.seat || !job.fits()) return drop();
      if (held) {
        thinking.timer = setTimeout(run, REST * 5);
        return;
      }
      try {
        if (!job.advance(SLICE)) {
          thinking.timer = setTimeout(run, REST);
          return;
        }
        drop();
        pending = { ...note, found: job.result };
        step();
      } catch (error) {
        drop();
        pending = null;
        botDiag.error = `${error?.message}`;
        console.error(error);
      }
    };
    drop();
    thinking = { timer: null };
    run();
  };

  const offload = (bot, available, prior, key) => {
    const worker = remoteBrain();
    if (!worker) return false;
    const saved = engine.snapshot();
    if (!saved) return false;
    const id = ++brain.asked;
    drop();
    const finish = (found) => {
      if (thinking?.id !== id) return;
      if (found === undefined) {
        brain.broken = true;
        drop();
        step();
        return;
      }
      const resume = () => {
        if (thinking?.id !== id) return;
        if (botPace.hold || botPace.die) {
          thinking.timer = setTimeout(resume, REST * 5);
          return;
        }
        drop();
        if (game.bot !== bot || engine.snapshot() !== saved) return step();
        pending = {
          seat: bot,
          key,
          prior,
          found: found && {
            ...found,
            overrides: new Map(found.overrides || []),
          },
        };
        step();
      };
      resume();
    };
    thinking = {
      id,
      timer: setTimeout(() => finish(undefined), 20000),
    };
    brain.waiting.set(id, finish);
    worker.postMessage({
      id,
      snapshot: saved,
      seat: bot,
      available: { ...available },
      prior: { ...prior },
      weights: plain(toRaw(game.weights)),
      noSearch: plain(toRaw(game.noSearch)),
      botLevel: game.botLevel,
      keep: plain({ turnManeuvers, lastTarget, chain, turnStart }),
      storage: {
        "unmatched-bot-data": storedCopy("unmatched-bot-data"),
        botTrainer_v1: storedCopy("botTrainer_v1"),
      },
    });
    return true;
  };

  const think = ({ seat, available, prior, keep }) => {
    turnManeuvers = keep?.turnManeuvers ?? 0;
    lastTarget = keep?.lastTarget ?? null;
    if (keep?.chain) chain = keep.chain;
    if (keep?.turnStart) turnStart = keep.turnStart;
    weightCache.clear();
    store = loadBotData({ taught: weightsOf(seat).taught !== false });
    currentStore = store;
    profile = profileOf(seat);
    const found = search.choose(seat, available, prior);
    if (!found) return null;
    return {
      action: found.action,
      overrides: [...(found.overrides || [])],
      scores: found.scores,
    };
  };

  const stepNow = () => {
    drop();
    instant = true;
    try {
      step();
    } finally {
      instant = false;
    }
  };

  const step = () => {
    if (thinking) return;
    graphNow = null;
    weightCache.clear();
    const bot = game.bot;
    if (!bot) return;
    store = loadBotData({ taught: weightsOf(bot).taught !== false });
    currentStore = store;
    profile = profileOf(bot);
    if (game.phase === "mulligan" && game.mulligan) {
      if (!game.mulligan.reveal && !game.mulligan.decided[bot]) {
        chooseMulligan(bot);
      }
      return;
    }
    if (game.phase === "gearpick" && game.gearPick) {
      const { order, index } = game.gearPick;
      if (order[index] === bot) {
        const options = engine.gearOptions(bot);
        const liked = profile.gear || [];
        const keys = Object.values(options).map(
          (list) =>
            list.find((key) => liked.includes(key)) ||
            list[Math.floor(Math.random() * list.length)],
        );
        engine.pickGear(keys, bot);
      }
      return;
    }
    if (game.phase === "kidpick" && game.kidPick) {
      const { order, index } = game.kidPick;
      if (order[index] === bot) {
        const data = getHero(game.players[bot].heroId);
        const choices = data?.leads?.length
          ? data.leads
          : data?.sidekick?.choices;
        const looks = data?.sidekick?.looks;
        if (looks?.length) {
          engine.pickKid(
            game.players[bot].sidekicks
              .map(() => looks[Math.floor(Math.random() * looks.length)].key)
              .join(","),
            bot,
          );
          return;
        }
        if (choices?.length) {
          const pick =
            profile.kid ||
            choices[Math.floor(Math.random() * choices.length)].name;
          engine.pickKid(pick, bot);
        }
      }
      return;
    }
    if (game.phase === "startpick" && game.startPick) {
      const { order, index, taken } = game.startPick;
      if (order[index] === bot) {
        const map = getMap(game.mapId);
        const options = [map.starts.p1, map.starts.p2].filter(
          (id) => !taken.includes(id),
        );
        if (options.length) {
          engine.pickStart(
            bestBy(options, (id) => startScore(id, bot)),
            bot,
          );
        }
      }
      return;
    }
    if (game.phase !== "play") return;
    const prompt = game.prompt;
    const coaching = botCoach.on && !dry && !inSim;
    if (coaching && botCoach.ask) return;
    if (prompt) {
      if (prompt.player !== bot) return;
      const coachKey = JSON.stringify([
        prompt.title,
        prompt.options,
        game.turnNo,
        game.actions,
      ]);
      if (coaching && botCoach.reply?.key === coachKey) {
        const { value } = botCoach.reply;
        botCoach.reply = null;
        engine.answerPrompt(value);
        return;
      }
      if (coaching && botCoach.reply?.key === `${coachKey}#boost`) {
        const { value } = botCoach.reply;
        botCoach.reply = null;
        botCoach.boostDone = coachKey;
        if (value?.length) {
          engine.answerPrompt({ boost: value[0] });
          return;
        }
      }
      const key = JSON.stringify([
        prompt.title,
        prompt.options,
        prompt.choices?.length,
        prompt.params?.left,
        game.turnNo,
      ]);
      repeats = key === signature ? repeats + 1 : 0;
      signature = key;
      let reply;
      if (repeats >= 2) reply = fallback(prompt, repeats);
      else {
        let forced = planned?.list.get(planned.index);
        if (planned) planned.index += 1;
        const strayed =
          boostedAt === game.turnNo * 10 + game.actions &&
          /^promptMove(With|Space|Sidekick)$/.test(prompt.title);
        if (prompt.title === "promptDoomReroll") forced = null;
        if (forced && (strayed || idleBoost(prompt, forced.value, bot))) {
          planned = null;
          forced = null;
        }
        reply =
          forced &&
          forced.title === prompt.title &&
          validReply(prompt, forced.value)
            ? forced.value
            : answer(prompt, bot);
      }
      if (repeats < 2) reply = houdiniFix(prompt, reply, bot);
      if (coaching && COACH_KEEP.includes(prompt.title)) {
        const empty =
          reply === null ||
          reply === undefined ||
          (Array.isArray(reply) && !reply.length);
        const options = prompt.options || [];
        if (empty && options.length) {
          reply = prompt.kind === "space" ? options[0] : [options[0]];
          if (coachPrompt(prompt, bot, null, coachKey)) return;
        }
      }
      if (coaching && coachPrompt(prompt, bot, reply, coachKey)) return;
      if (reply?.boost) boostedAt = game.turnNo * 10 + game.actions;
      trace(`prompt ${prompt.title} ${JSON.stringify(reply)?.slice(0, 80)}`);
      engine.answerPrompt(reply);
      return;
    }
    signature = "";
    repeats = 0;
    if (game.turn === bot) {
      if (game.turnNo !== lastTurn) {
        lastTurn = game.turnNo;
        turnManeuvers = 0;
        const total = ["p1", "p2"].reduce(
          (sum, seat) =>
            sum +
            fightersOf(seat).reduce((acc, fighter) => acc + fighter.hp, 0),
          0,
        );
        idle = total === lastHp ? idle + 1 : 0;
        lastHp = total;
        if (!dry) turnStart = { turn: game.turnNo, space: heroOf(bot)?.space };
      }
      if (coaching) return coachAct(bot);
      act(bot);
    }
  };

  const spaceLabel = (space) => {
    for (const seat of ["p1", "p2"]) {
      const state = game.players[seat];
      if (!state) continue;
      const data = getHero(state.heroId);
      if (state.space === space && state.hp > 0) return data?.name || space;
      const kid = (state.sidekicks || []).find(
        (item) => item.space === space && !item.down,
      );
      if (kid) return kid.name || data?.sidekick?.name || space;
    }
    return space;
  };

  const coachPrompt = (prompt, bot, reply, key) => {
    const anySpace =
      prompt.kind === "space" &&
      !COACH_PROMPTS.includes(prompt.title) &&
      !COACH_BOARD.includes(prompt.title);
    if (anySpace) {
      if (!botCoach.all) return false;
      const options = prompt.options || [];
      if (options.length + (prompt.required ? 0 : 1) < 2) return false;
      botCoach.ask = {
        key,
        kind: "board",
        title: prompt.title,
        options,
        labels: {},
        none: !prompt.required,
        bot: typeof reply === "string" ? reply : null,
        seat: bot,
        hand: [...game.players[bot].hand],
        turn: game.turnNo,
        actions: game.actions,
        snapshot: engine.snapshot() || engine.stateView(),
      };
      return true;
    }
    if (COACH_BOARD.includes(prompt.title)) {
      if (!botCoach.all) return false;
      const boosts = prompt.boostOptions || [];
      if (boosts.length && botCoach.boostDone !== key) {
        botCoach.ask = {
          key: `${key}#boost`,
          kind: "card",
          title: "promptManeuverBoost",
          options: boosts,
          labels: {},
          none: true,
          bot: reply?.boost || null,
          seat: bot,
          hand: [...game.players[bot].hand],
          turn: game.turnNo,
          actions: game.actions,
          snapshot: engine.snapshot() || engine.stateView(),
        };
        return true;
      }
      if (reply?.boost) reply = null;
      const options = prompt.options || [];
      if (!options.length) return false;
      if (options.length === 1 && prompt.required) return false;
      botCoach.ask = {
        key,
        kind: "board",
        title: prompt.title,
        options,
        labels: {},
        none: !prompt.required,
        bot: typeof reply === "string" ? reply : null,
        seat: bot,
        hand: [...game.players[bot].hand],
        turn: game.turnNo,
        actions: game.actions,
        snapshot: engine.snapshot() || engine.stateView(),
      };
      return true;
    }
    if (!COACH_PROMPTS.includes(prompt.title)) return false;
    if (!botCoach.all && COACH_MINOR.includes(prompt.title)) return false;
    const options = prompt.options || [];
    const none =
      prompt.kind === "cards" &&
      prompt.min === 0 &&
      prompt.title !== "promptSchemeCard" &&
      prompt.title !== "promptAttackCard";
    if (options.length + (none ? 1 : 0) < 2) return false;
    if (prompt.kind === "cards" && (prompt.max ?? 1) > 1) return false;
    botCoach.ask = {
      key,
      kind: prompt.kind === "space" ? "space" : "card",
      title: prompt.title,
      options,
      labels:
        prompt.kind === "space"
          ? Object.fromEntries(options.map((id) => [id, spaceLabel(id)]))
          : {},
      none,
      bot: prompt.kind === "space" ? (reply ?? null) : (reply || [])[0] || null,
      seat: bot,
      hand: [...game.players[bot].hand],
      turn: game.turnNo,
      actions: game.actions,
      snapshot: engine.snapshot() || engine.stateView(),
    };
    return true;
  };

  const coachAct = (bot) => {
    const key = `${game.turnNo}:${game.actions}:${game.players[bot].hand.length}`;
    const reply = botCoach.reply;
    if (reply && reply.key === key) {
      botCoach.reply = null;
      if (reply.value === reply.bot) return act(bot);
      planned = null;
      pending = null;
      if (reply.value === "maneuver") turnManeuvers += 1;
      return go(reply.value);
    }
    const available = engine.availableActions(true);
    const names = ["attack", "scheme", "maneuver"].filter(
      (name) => available[name],
    );
    if (names.length < 2) return act(bot);
    const found = propose(bot);
    const scores = (found?.found?.scores || [])
      .map(([, value]) => value)
      .sort((a, b) => b - a);
    const clear =
      scores.length >= 2 &&
      (scores[0] - scores[1] > 4 || Math.abs(scores[0]) >= 500);
    if (!botCoach.all && clear) return act(bot);
    botCoach.ask = {
      key,
      kind: "action",
      title: "action",
      options: names,
      labels: {},
      none: false,
      bot: found?.found?.action || null,
      seat: bot,
      hand: [...game.players[bot].hand],
      turn: game.turnNo,
      actions: game.actions,
      snapshot: engine.snapshot() || engine.stateView(),
    };
  };

  const propose = (seat) => {
    drop();
    pending = null;
    dry = true;
    try {
      step();
    } finally {
      dry = false;
    }
    return pending && pending.seat === seat ? pending : null;
  };

  const preview = (seat) => {
    const prompt = game.prompt;
    if (!prompt || prompt.player !== seat) return null;
    store = loadBotData();
    currentStore = store;
    profile = profileOf(seat);
    const forced = planned?.list.get(planned.index);
    if (
      forced &&
      forced.title === prompt.title &&
      validReply(prompt, forced.value) &&
      !withSeat(seat, () => idleBoost(prompt, forced.value, seat))
    ) {
      return { reply: forced.value };
    }
    return withSeat(seat, () => ({ reply: answer(prompt, seat) }));
  };

  const forget = () => {
    drop();
    planned = null;
    pending = null;
  };

  const choose = (action) => {
    if (!pending) return;
    pending.found = { ...pending.found, action, overrides: new Map() };
  };

  const unstick = (bot, level) => {
    drop();
    let actions = "";
    try {
      actions = JSON.stringify(engine.availableActions(true));
    } catch (error) {
      actions = `error: ${error?.message}`;
    }
    botDiag.stall = [
      `level ${level} turn ${game.turn} no ${game.turnNo} actions ${game.actions}`,
      `prompt ${game.prompt ? JSON.stringify(game.prompt).slice(0, 600) : "none"}`,
      `free ${JSON.stringify(game.freeAttacks)}`,
      `hand ${JSON.stringify(game.players[bot]?.hand)}`,
      `available ${actions.slice(0, 800)}`,
      `trace ${botDiag.trace.slice(-20).join(" | ")}`,
    ].join("\n");
    try {
      if (game.prompt) {
        if (game.prompt.player === bot) {
          engine.answerPrompt(fallback(game.prompt, level));
        }
        return;
      }
      const available = engine.availableActions(true);
      if (level === 1 && available.maneuver) engine.doManeuver();
      else engine.forceEndTurn();
    } catch (error) {
      botDiag.error = `${error?.message}`;
    }
  };

  onMounted(() => {
    if (options.manual) return;
    let lastSig = "";
    let same = 0;
    let level = 0;
    const watch = () => {
      const bot = game.bot;
      if (!bot || game.phase !== "play") {
        same = 0;
        level = 0;
        return;
      }
      if (botCoach.ask || thinking) {
        same = 0;
        return;
      }
      const mine = game.prompt ? game.prompt.player === bot : game.turn === bot;
      const sig = JSON.stringify([
        game.turnNo,
        game.turn,
        game.actions,
        game.log.length,
        game.players[bot]?.hand?.length,
        game.players[bot]?.hp,
      ]);
      if (!mine || sig !== lastSig) {
        same = 0;
        level = 0;
      } else same += 1;
      lastSig = sig;
      if (same < 14) return;
      same = 0;
      level += 1;
      unstick(bot, level);
    };
    timer = setInterval(() => {
      if ((botPace.hold || botPace.die) && !options.manual) {
        same = 0;
        return;
      }
      try {
        step();
      } catch (error) {
        botDiag.error = `${error?.message}\n${String(error?.stack).slice(0, 600)}`;
        console.error(error);
      }
      watch();
    }, TICK);
  });

  onBeforeUnmount(() => {
    clearInterval(timer);
    drop();
  });

  const features = (seat) => withSeat(seat, () => search.features(seat));
  const evaluate = (seat) => withSeat(seat, () => search.evaluate(seat));

  return {
    step,
    stepNow,
    propose: fresh(propose),
    think,
    redeal: fresh((seat) => search.redeal(seat)),
    choose: fresh(choose),
    preview: fresh(preview),
    forget,
    unstick: fresh(unstick),
    features: fresh(features),
    evaluate: fresh(evaluate),
  };
}
