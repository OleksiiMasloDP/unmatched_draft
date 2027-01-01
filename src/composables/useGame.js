import { reactive, computed, toRaw } from "vue";
import { gameMaps, getMap } from "../gameMaps.js";
import { isPinnedLink } from "../rexPins.js";
import { getCard, getHero, testDecks } from "../gameDecks.js";
import { coverImage } from "../packDraftData.js";
import { cardEffects, lookAtFoeHand } from "../gameEffects.js";
import { TOKENS, tokenIds } from "../gameTokens.js";
import { useOnline } from "./useOnline.js";
import { draft as rankedDraft, savedDraftCode } from "./useRankedDraft.js";
import {
  pandoraMiseries,
  shakespeareSyllables,
  titaniaGlamours,
  waywardIngredients,
  waywardSpells,
} from "../packDraftCards.js";

const HAND_LIMIT = 7;
const START_HAND = 5;
const startHandOf = (heroId) => (heroId === "michelangelo" ? 3 : START_HAND);

function dealStart(heroId, cards) {
  const size = startHandOf(heroId);
  if (heroId === "black-widow") {
    const first = cards.find(
      (id) => getCard(id)?.key === "the-moscow-protocol",
    );
    if (first) {
      const rest = cards.filter((id) => id !== first);
      return { hand: [first, ...rest.slice(0, size)], deck: rest.slice(size) };
    }
  }
  return { hand: cards.slice(0, size), deck: cards.slice(size) };
}
const handLimitOf = (heroId) => (heroId === "michelangelo" ? 3 : HAND_LIMIT);
const ACTIONS_PER_TURN = 2;
const HELLFIRE_MAX = 5;
const TRAP_SUPPLY = 8;
const EXHAUSTION_DAMAGE = 2;

function computeDistances(map, spaceById) {
  const result = new Map();
  for (const start of map.spaces) {
    const distances = new Map([[start.id, 0]]);
    const queue = [start.id];
    while (queue.length) {
      const current = queue.shift();
      for (const next of spaceById.get(current).links) {
        if (!distances.has(next)) {
          distances.set(next, distances.get(current) + 1);
          queue.push(next);
        }
      }
    }
    result.set(start.id, distances);
  }
  return result;
}

const mapCache = new Map();

function buildMap(map) {
  const spaceById = new Map(map.spaces.map((space) => [space.id, space]));
  return { map, spaceById, distances: computeDistances(map, spaceById) };
}

function cliques(nodes, near) {
  const found = [];
  const grow = (picked, open, done) => {
    if (!open.length && !done.length) found.push(picked);
    for (const node of [...open]) {
      grow(
        [...picked, node],
        open.filter((id) => near(node, id)),
        done.filter((id) => near(node, id)),
      );
      open = open.filter((id) => id !== node);
      done = [...done, node];
    }
  };
  grow([], nodes, []);
  return found;
}

function closeDoors(base, closed) {
  const cut = new Set(
    base.map.doors
      .filter((door) => closed.includes(door.id))
      .flatMap((door) => door.links.map(([a, b]) => [a, b].sort().join("|"))),
  );
  const keeps = (from) => (to) => !cut.has([from, to].sort().join("|"));
  const shut = buildMap({
    ...base.map,
    spaces: base.map.spaces.map((space) => ({
      ...space,
      links: space.links.filter(keeps(space.id)),
      moves: space.moves.filter(keeps(space.id)),
      zones: [],
      colors: space.zones,
    })),
  });
  const near = (a, b) =>
    a !== b && shut.distances.get(a).get(b) === base.distances.get(a).get(b);
  for (const color of new Set(base.map.spaces.flatMap((item) => item.zones))) {
    const nodes = base.map.spaces
      .filter((space) => space.zones.includes(color))
      .map((space) => space.id);
    cliques(nodes, near).forEach((group, index) => {
      for (const id of group) {
        shut.spaceById.get(id).zones.push(index ? `${color}#${index}` : color);
      }
    });
  }
  return shut;
}

export function mapView(id, closed = []) {
  const map = getMap(id);
  if (!mapCache.has(map.id)) mapCache.set(map.id, buildMap(map));
  const base = mapCache.get(map.id);
  if (!map.doors?.length || !closed?.length) return base;
  const key = `${map.id}#${[...closed].sort().join()}`;
  if (!mapCache.has(key)) mapCache.set(key, closeDoors(base, closed));
  return mapCache.get(key);
}

let baseMap = mapView(gameMaps[0].id);

function mapNow() {
  if (!baseMap.map.doors?.length) return baseMap;
  return mapView(baseMap.map.id, toRaw(game).doors);
}

const active = {
  get map() {
    return mapNow().map;
  },
  get spaceById() {
    return mapNow().spaceById;
  },
  get distances() {
    return mapNow().distances;
  },
};

function useMapId(id) {
  baseMap = mapView(id);
}

const game = reactive({
  phase: "setup",
  mapId: gameMaps[0].id,
  players: { p1: null, p2: null },
  turn: "p1",
  first: "p1",
  turnNo: 0,
  actions: 0,
  freeAttacks: [],
  turnStarts: null,
  redRoomIgnored: { p1: false, p2: false },
  gadget: { p1: null, p2: null },
  viewer: "p1",
  lobby: { p1: null, p2: null },
  prompt: null,
  log: [],
  skips: { p1: null, p2: null },
  fx: [],
  notice: null,
  fxSeq: 0,
  combat: null,
  announce: null,
  announces: [],
  winner: null,
  tally: null,
  overActive: false,
  mulligan: null,
  toss: null,
  tokens: [],
  doors: [],
  traps: [],
  tracks: [],
  shadows: [],
  fog: [],
  question: { p1: null, p2: null },
  startPick: null,
  kidPick: null,
  gearPick: null,
  seatInfo: { p1: null, p2: null },
  flash: null,
  shield: [],
  bot: null,
  match: null,
});

let flow = null;
let lobbyDecks = { p1: null, p2: null };
let mulliganChoices = { p1: null, p2: null };
const net = useOnline();

const turnFlags = {
  noDraw: { p1: false, p2: false },
  attackBonus: { p1: 0, p2: 0 },
  pinned: { p1: false, p2: false },
  anyRange: { p1: false, p2: false },
  showdown: { p1: [], p2: [] },
  hurt: { p1: false, p2: false },
  wonCombat: { p1: false, p2: false },
  lostCombat: { p1: false, p2: false },
  lastStand: { p1: false, p2: false },
  played: { p1: 0, p2: 0 },
  heroBonus: { p1: 0, p2: 0 },
  maneuvered: { p1: false, p2: false },
  taken: { p1: 0, p2: 0 },
  wish4: { p1: false, p2: false },
  noGain: { p1: false, p2: false },
  heroAttacked: { p1: false, p2: false },
  paths: { p1: [], p2: [] },
  scorched: { p1: [], p2: [] },
  bonusSrc: { p1: [], p2: [] },
  combatDealt: { p1: 0, p2: 0 },
  heroAttacks: { p1: 0, p2: 0 },
  attackedAny: { p1: false, p2: false },
  reckless: { p1: false, p2: false },
  hurt: { p1: false, p2: false },
};

function resetTurnFlags() {
  turnFlags.noDraw = { p1: false, p2: false };
  turnFlags.attackBonus = { p1: 0, p2: 0 };
  turnFlags.pinned = { p1: false, p2: false };
  turnFlags.anyRange = { p1: false, p2: false };
  turnFlags.showdown = { p1: [], p2: [] };
  turnFlags.hurt = { p1: false, p2: false };
  turnFlags.wonCombat = { p1: false, p2: false };
  turnFlags.lostCombat = { p1: false, p2: false };
  turnFlags.lastStand = { p1: false, p2: false };
  turnFlags.played = { p1: 0, p2: 0 };
  turnFlags.heroBonus = { p1: 0, p2: 0 };
  turnFlags.maneuvered = { p1: false, p2: false };
  turnFlags.taken = { p1: 0, p2: 0 };
  turnFlags.noGain = { p1: false, p2: false };
  turnFlags.heroAttacked = { p1: false, p2: false };
  turnFlags.paths = { p1: [], p2: [] };
  turnFlags.scorched = { p1: [], p2: [] };
  for (const player of ["p1", "p2"]) {
    if (game.players?.[player]) game.players[player].paths = 0;
  }
  turnFlags.wish4 = { p1: false, p2: false };
  turnFlags.bonusSrc = { p1: [], p2: [] };
  turnFlags.combatDealt = { p1: 0, p2: 0 };
  turnFlags.heroAttacks = { p1: 0, p2: 0 };
  turnFlags.attackedAny = { p1: false, p2: false };
  turnFlags.reckless = { p1: false, p2: false };
  turnFlags.hurt = { p1: false, p2: false };
}

let activeCard = null;
let damageSrc = null;

const cur = { p1: "hero", p2: "hero" };

function resetFighters() {
  cur.p1 = "hero";
  cur.p2 = "hero";
}

function fx(type, player, extra = {}) {
  if (simulating) return;
  game.fxSeq += 1;
  game.fx.push({
    id: game.fxSeq,
    type,
    player,
    note: currentNote?.open ? currentNote.id : null,
    combat: Boolean(game.combat),
    ...extra,
  });
  if (game.fx.length > 80) game.fx.shift();
}

const other = (player) => (player === "p1" ? "p2" : "p1");
const pl = (player) => game.players[player];
const hero = (player) => getHero(pl(player).heroId);
const fighterHp = (player, fighter) =>
  fighter === "hero" ? pl(player).hp : (kidOf(player, fighter)?.hp ?? 0);
const isTokenKid = (kid) => kid.maxHp <= 2;
const kidOf = (player, fighter) =>
  fighter === "hero"
    ? null
    : pl(player).sidekicks.find((kid) => kid.id === fighter) || null;
const fighterSpace = (player, fighter) =>
  fighter === "hero"
    ? pl(player).space
    : (kidOf(player, fighter)?.space ?? null);
const isLarge = (player, fighter) =>
  fighter === "hero" && Boolean(hero(player)?.large);
const spacesOf = (player, fighter) => {
  const head = fighterSpace(player, fighter);
  if (!head) return [];
  const tail = isLarge(player, fighter) ? pl(player).tail : null;
  return tail && tail !== head ? [head, tail] : [head];
};
const unionOf = (lists) => [...new Set(lists.flat())];
const zonesAt = (player, fighter) =>
  unionOf(
    spacesOf(player, fighter).map(
      (id) => active.spaceById.get(id)?.zones || [],
    ),
  );
const linksAt = (player, fighter) => {
  const own = spacesOf(player, fighter);
  const links = unionOf(own.map((id) => active.spaceById.get(id)?.links || []));
  return own.length > 1 ? links.filter((id) => !own.includes(id)) : links;
};
const standsIn = (ids, player, fighter) =>
  spacesOf(player, fighter).some((id) => ids.includes(id));
const actorOf = (player) =>
  cur[player] !== "hero" && kidOf(player, cur[player]) ? cur[player] : "hero";
const spacesNow = (player) => spacesOf(player, actorOf(player));
const zonesNow = (player) => zonesAt(player, actorOf(player));
const linksNow = (player) => linksAt(player, actorOf(player));
const gapBetween = (from, to) => {
  let best = Infinity;
  for (const a of from) {
    for (const b of to) {
      best = Math.min(best, active.distances.get(a)?.get(b) ?? Infinity);
    }
  }
  return best;
};
const spaceOf = (player) =>
  cur[player] !== "hero" && kidOf(player, cur[player])
    ? kidOf(player, cur[player]).space
    : pl(player).space;
const fightersOf = (player) => [
  ...(pl(player).hidden ? [] : ["hero"]),
  ...pl(player)
    .sidekicks.filter((kid) => !kid.down)
    .map((kid) => kid.id),
];
const isSmall = (player, fighter) =>
  fighter !== "hero" && Boolean(kidOf(player, fighter)?.small);
const smallAt = (spaceId) =>
  ["p1", "p2"].reduce(
    (sum, owner) =>
      sum +
      (game.players[owner]?.sidekicks || []).filter(
        (kid) => kid.small && !kid.down && kid.space === spaceId,
      ).length,
    0,
  );
const smallRoom = (spaceId) => smallAt(spaceId) < 4;
const occupiedBy = (player) =>
  fightersOf(player)
    .filter((fighter) => !isSmall(player, fighter))
    .flatMap((fighter) =>
      isLarge(player, fighter)
        ? spacesOf(player, fighter)
        : [fighterSpace(player, fighter)],
    );
const occupied = () => [...occupiedBy("p1"), ...occupiedBy("p2")];
const tokenAt = (spaceId, kind) => {
  return game.tokens.find(
    (token) => token.space === spaceId && (!kind || token.kind === kind),
  );
};

const tokenUnder = (player, fighter, kind) =>
  spacesOf(player, fighter)
    .map((id) => tokenAt(id, kind))
    .find(Boolean);

const removeToken = (token) => {
  game.tokens = game.tokens.filter((item) => item !== token);
};

const tokenFighters = (player, kind) => {
  return fightersOf(player).filter((fighter) =>
    tokenUnder(player, fighter, kind),
  );
};

const fighterName = (player, fighter) =>
  fighter === "hero"
    ? pl(player).lead || hero(player).name
    : kidOf(player, fighter).name;

function withFighter(player, fighter, fn) {
  const before = cur[player];
  cur[player] = fighter;
  try {
    return fn();
  } finally {
    cur[player] = before;
  }
}

const isHeroFighter = (player, fighter) =>
  fighter === "hero" || Boolean(hero(player)?.team);

const allowedFor = (card, fighter, player) =>
  card.member && card.heroId === hero(player)?.id
    ? fighterName(player, fighter) === card.member
    : card.kind === "sidekick"
      ? !isHeroFighter(player, fighter)
      : card.kind === "any"
        ? true
        : isHeroFighter(player, fighter);

let rngSeed = Math.floor(Math.random() * 4294967296) >>> 0;

function rand() {
  if (simulating) return Math.random();
  rngSeed = (rngSeed + 0x6d2b79f5) >>> 0;
  let t = rngSeed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffle(list, random = rand) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

let currentNote = null;
let simulating = false;

const CARD_FX_KEYS = new Set([
  "logAddToHand",
  "logReturnCard",
  "logRevealTop",
  "logRevealOwn",
  "logRevealHand",
  "logRevealBottom",
  "logToDeckTop",
  "logShuffleCard",
  "logSuitStore",
  "logWildfire",
  "logTrickHome",
  "logTrickBack",
  "logSleightReturn",
]);

const DISCARD_FX_KEYS = new Set([
  "logDiscard",
  "logMillCard",
  "logGlamourDiscard",
  "logOngoingEnd",
]);

const FX_KIND = {
  logAddToHand: "hand",
  logReturnCard: "hand",
  logToDeckTop: "top",
  logShuffleCard: "shuffle",
};

function log(key, params = {}) {
  if (simulating) return;
  if (params.cardId && FX_KIND[key]) {
    noteReveal(params.player ?? null, params.cardId, FX_KIND[key]);
  }
  if (DISCARD_FX_KEYS.has(key) && params.cardId && params.player) {
    fx("discard", params.player, {
      cardId: params.cardId,
      key,
      params: { ...params },
    });
  }
  if (CARD_FX_KEYS.has(key) && params.cardId) {
    fx("card", params.player ?? null, {
      cardId: params.cardId,
      key,
      params: { ...params },
    });
  }
  game.log.push({ key, params });
  if (game.log.length > 200) game.log.shift();
  if (currentNote && currentNote.open) currentNote.lines.push({ key, params });
}

function beginAnnounce(player, card, phase) {
  if (simulating) return;
  game.fxSeq += 1;
  game.announces.push({
    id: game.fxSeq,
    kind: phase,
    player,
    cardId: card.id,
    lines: [],
    picks: [],
    open: true,
  });
  if (game.announces.length > 12) game.announces.shift();
  currentNote = game.announces[game.announces.length - 1];
  game.announce = currentNote;
}

function endAnnounce() {
  if (currentNote) currentNote.open = false;
  currentNote = null;
}

function distance(a, b) {
  return gapBetween(spacesNow(a), spacesNow(b));
}

function adjacent(a, b) {
  const d = distance(a, b);
  return d === 1 || (d === 0 && (isSmall(a, cur[a]) || isSmall(b, cur[b])));
}

function touching(ownerA, fighterA, ownerB, fighterB) {
  if (ownerA === ownerB && fighterA === fighterB) return false;
  const a = spacesOf(ownerA, fighterA);
  const b = spacesOf(ownerB, fighterB);
  if (!a.length || !b.length) return false;
  if (a.some((id) => b.includes(id)))
    return isSmall(ownerA, fighterA) || isSmall(ownerB, fighterB);
  return linksAt(ownerA, fighterA).some((id) => b.includes(id));
}

function smallNear(spaces) {
  const near = new Set(
    spaces.flatMap((id) => [id, ...active.spaceById.get(id).links]),
  );
  let n = 0;
  for (const owner of ["p1", "p2"]) {
    for (const kid of game.players[owner]?.sidekicks || []) {
      if (!kid.small || kid.down) continue;
      if (near.has(kid.space)) n += 1;
    }
  }
  return n;
}

function smallInZone(zones) {
  let n = 0;
  for (const owner of ["p1", "p2"]) {
    for (const kid of game.players[owner]?.sidekicks || []) {
      if (!kid.small || kid.down || !kid.space) continue;
      const space = active.spaceById.get(kid.space);
      if (space.zones.some((zone) => zones.includes(zone))) n += 1;
    }
  }
  return n;
}

function shared(a, b) {
  const zonesB = zonesNow(b);
  return zonesNow(a).some((zone) => zonesB.includes(zone));
}

function colorsAt(spaceId) {
  const space = active.spaceById.get(spaceId);
  return space.colors || space.zones;
}

function zoneCount(player) {
  return unionOf(spacesNow(player).map(colorsAt)).length;
}

function stepsFrom(id) {
  const space = active.spaceById.get(id);
  return [...space.moves, ...space.secret];
}

function stepsFor(player, id) {
  if (isLarge(player, cur[player])) return active.spaceById.get(id).links;
  const base = stepsFrom(id);
  if (
    cur[player] !== "hero" ||
    hero(player).id !== "invisible-man" ||
    !game.fog.includes(id)
  ) {
    return base;
  }
  return [
    ...base,
    ...game.fog.filter((fog) => fog !== id && !base.includes(fog)),
  ];
}

const seedsFrom = (player, from) =>
  isLarge(player, cur[player]) && from === spaceOf(player)
    ? spacesNow(player)
    : [from];

function isPinnedFighter(player, fighter) {
  const flag = turnFlags.pinned[player];
  return flag === true || (!!flag && flag === fighter);
}

const isPinned = (player) => isPinnedFighter(player, cur[player]);

function reach(player, steps, through = false) {
  if (isPinned(player)) return [];
  const traps = enemyTraps(player);
  const start = spaceOf(player);
  const tiny = isSmall(player, cur[player]);
  const foes = through || tiny ? [] : occupiedBy(other(player));
  const busy = tiny
    ? active.map.spaces
        .map((space) => space.id)
        .filter((id) => id !== start && !smallRoom(id))
    : occupied();
  const queue = [...seedsFrom(player, start)];
  const seen = new Map(queue.map((id) => [id, 0]));
  while (queue.length) {
    const current = queue.shift();
    if (seen.get(current) >= steps) continue;
    if (current !== start && traps.includes(current) && !busy.includes(current))
      continue;
    for (const next of stepsFor(player, current)) {
      if (foes.includes(next) || seen.has(next)) continue;
      seen.set(next, seen.get(current) + 1);
      queue.push(next);
    }
  }
  return [...seen.keys()].filter((id) => !busy.includes(id));
}

function zoneSpaces(player) {
  const zones = zonesNow(player);
  const busy = occupied();
  return active.map.spaces
    .filter(
      (space) =>
        !busy.includes(space.id) &&
        space.zones.some((zone) => zones.includes(zone)),
    )
    .map((space) => space.id);
}

function inRange(player, mine = "hero", theirs = "hero") {
  const free = turnFlags.anyRange[player];
  if (free === true || free === mine) return true;
  const foe = other(player);
  return withFighter(player, mine, () =>
    withFighter(foe, theirs, () => {
      const kid = kidOf(player, mine);
      const data = {
        ...hero(player),
        attack: kid
          ? kid.attack
          : upgradeOn(player, "whizbang")
            ? "range"
            : hero(player).attack,
      };
      const reachDistance =
        mine === "hero"
          ? data.id === "ms-marvel" ||
            (data.id === "muhammad-ali" && pl(player).stance === "float")
            ? 2
            : data.reach || 1
          : 1;
      if (data.attack === "range") {
        return shared(player, foe) || distance(player, foe) <= reachDistance;
      }
      return distance(player, foe) <= reachDistance;
    }),
  );
}

const foulReach = (player, mine) =>
  mine === "hero" &&
  enraged(player) &&
  pl(player).hand.some((id) => getCard(id)?.key === "foul-purpose");

const rangedReach = (player, mine, theirs) =>
  withFighter(player, mine, () =>
    withFighter(
      other(player),
      theirs,
      () =>
        shared(player, other(player)) || distance(player, other(player)) <= 1,
    ),
  );

const footReach = (player, theirs) =>
  isShredder(player) && footNextTo(spacesOf(other(player), theirs), player) > 0;

const RANGED_KEYS = ["xavier-institute-faculty", "android-arms-missiles"];

const facultyReach = (player, mine, theirs) =>
  mine === "hero" &&
  pl(player).hand.some((id) => RANGED_KEYS.includes(getCard(id)?.key)) &&
  rangedReach(player, mine, theirs);

function attackPairs(player) {
  const pairs = [];
  for (const mine of fightersOf(player)) {
    for (const theirs of fightersOf(other(player))) {
      if (
        inRange(player, mine, theirs) ||
        footReach(player, theirs) ||
        foulReach(player, mine) ||
        facultyReach(player, mine, theirs)
      ) {
        pairs.push({ mine, theirs });
      }
    }
  }
  return pairs;
}

const freshTally = () => ({
  p1: { dealt: 0, healed: 0 },
  p2: { dealt: 0, healed: 0 },
});

function tallyDamage(victim, amount) {
  if (amount > 0 && turnFlags.hurt) turnFlags.hurt[victim] = true;
  if (!game.tally || amount <= 0) return;
  game.tally[other(victim)].dealt += amount;
}

function tallyHeal(player, amount) {
  if (!game.tally || amount <= 0) return;
  game.tally[player].healed += amount;
}

function setOver(winner) {
  game.phase = "over";
  game.winner = winner;
  game.overActive = other(winner) === game.turn;
  game.prompt = null;
  game.combat = null;
  flow = null;
  log("logWins", { player: winner });
}

const holmesLocked = (player, card) =>
  Boolean(
    card &&
    hero(player)?.id === "sherlock-holmes" &&
    card.heroId === "sherlock-holmes" &&
    card.kind !== "any",
  );

const defeatDeferred = (player, fighter) =>
  Boolean(
    game.combat?.rescue?.[player] && game.combat.fighters[player] === fighter,
  );

const elektraFirst = (player) =>
  hero(player)?.id === "elektra" &&
  !pl(player).resurrected &&
  !pl(player).dormant;

function elektraFall(player) {
  const target = pl(player);
  if (target.dormant) return;
  target.dormant = true;
  target.fallPending = false;
  target.hidden = true;
  target.hp = 0;
  target.space = null;
  const kids = target.sidekicks.filter((kid) => !kid.down);
  for (const kid of kids) kid.space = null;
  target.away = kids;
  target.sidekicks = target.sidekicks.filter((kid) => kid.down);
  cur[player] = "hero";
  log("logElektraFall", { player });
  if (game.turn === player) game.actions = 0;
}

function* resurrectElektra(player) {
  const target = pl(player);
  if (!target.dormant) return;
  target.dormant = false;
  target.resurrected = true;
  target.maxHp = hero(player).resurrectHp || target.maxHp;
  target.hp = target.maxHp;
  log("logElektraRise", { player, n: target.hp });
  const ids = [...target.discard];
  target.discard = [];
  target.deck = shuffle([...target.deck, ...ids]);
  if (ids.length) log("logElektraShuffle", { player, n: ids.length });
  const kids = [
    ...(target.away || []),
    ...(target.fallen || []),
    ...target.sidekicks.filter((kid) => kid.down),
  ];
  target.away = [];
  target.fallen = [];
  target.sidekicks = target.sidekicks.filter((kid) => !kid.down);
  for (const kid of kids) {
    kid.down = false;
    kid.hp = kid.maxHp;
    kid.space = null;
  }
  const used = new Set();
  for (const item of ["hero", ...kids]) {
    const busy = occupied();
    const free = active.map.spaces
      .map((space) => space.id)
      .filter((id) => !busy.includes(id));
    const fresh = free.filter(
      (id) => !active.spaceById.get(id).zones.some((zone) => used.has(zone)),
    );
    const options = fresh.length ? fresh : free;
    if (!options.length) continue;
    const prompt = askSpace(
      player,
      item === "hero" ? "promptElektraRise" : "promptHandRise",
      options,
    );
    prompt.undo = false;
    const picked = yield prompt;
    const chosen = options.includes(picked) ? picked : options[0];
    if (item === "hero") {
      target.space = chosen;
      target.hidden = false;
    } else {
      item.space = chosen;
      item.unplaced = false;
      target.sidekicks.push(item);
    }
    for (const zone of active.spaceById.get(chosen).zones) used.add(zone);
  }
  if (target.hidden) {
    target.hidden = false;
    target.space = active.map.starts[player];
  }
  if (game.turnStarts?.[player]) {
    for (const fighter of fightersOf(player)) {
      game.turnStarts[player][fighter] = fighterSpace(player, fighter);
    }
  }
}

const MISERY_IDS = pandoraMiseries.flatMap((item) =>
  Array.from({ length: item.count }, (_, i) =>
    item.count > 1 ? `${item.key}-${i + 1}` : item.key,
  ),
);
const miseryOf = (id) =>
  pandoraMiseries.find(
    (item) => id === item.key || id.startsWith(item.key + "-"),
  );
const featherCount = (ids) =>
  ids.reduce((sum, id) => sum + (miseryOf(id)?.feathers || 0), 0);

function boxPrompt(player, title, hope) {
  const state = pl(player);
  const left = state.box.length;
  const need = 3 - featherCount(state.revealed);
  const risky = state.box.filter((id) => (miseryOf(id)?.feathers || 0) >= need);
  const next = hope ? state.box[0] : null;
  const prompt = askConfirm(player, title);
  prompt.box = {
    revealed: [...state.revealed],
    next,
    feathers: featherCount(state.revealed),
  };
  prompt.bust = next
    ? miseryOf(next).feathers >= need
      ? 1
      : 0
    : left
      ? risky.length / left
      : 1;
  prompt.params = { name: next ? miseryOf(next).name : "" };
  prompt.undo = false;
  return prompt;
}

function* summonKakodaemon(player) {
  if (!fightersOf(player).includes("hero")) return;
  const target = pl(player);
  const dead =
    (target.fallen || []).length || target.sidekicks.some((kid) => kid.down);
  const options = dead
    ? (() => {
        const zones = active.spaceById.get(target.space).zones;
        const busy = occupied();
        return active.map.spaces
          .filter(
            (space) =>
              !busy.includes(space.id) &&
              space.zones.some((zone) => zones.includes(zone)),
          )
          .map((space) => space.id);
      })()
    : summonSpaces(player, true);
  if (!options.length) return;
  const prompt = askSpace(player, "promptSummonKako", options);
  prompt.undo = false;
  const picked = yield prompt;
  const space = options.includes(picked) ? picked : options[0];
  if (!dead) {
    summon(player, space);
    return;
  }
  let kid = target.sidekicks.find((item) => item.down);
  if (!kid) {
    kid = target.fallen.shift();
    target.sidekicks.push(kid);
  }
  kid.down = false;
  kid.unplaced = false;
  kid.hp = kid.maxHp;
  kid.space = space;
  log("logSummon", { who: kid.name, space });
}

function* openPandoraBox(me) {
  const state = pl(me);
  if (!state.box || game.phase !== "play" || state.hp <= 0) return;
  let hope = false;
  cur[me] = "hero";
  while (game.phase === "play" && state.box.length) {
    if (state.revealed.length) {
      const more = yield boxPrompt(
        me,
        hope ? "promptBoxHope" : "promptBoxMore",
        hope,
      );
      hope = false;
      if (!more) {
        log("logBoxStop", { player: me, n: state.revealed.length });
        break;
      }
    }
    const id = state.box.shift();
    state.revealed.push(id);
    const misery = miseryOf(id);
    activeCard = misery.name;
    log("logMisery", { player: me, name: misery.name });
    if (misery.key === "confusion") {
      yield* walk(me, me, 1, "promptMoveSpace", { fighter: "hero" });
    } else if (misery.key === "greed") {
      draw(me, 1);
    } else if (misery.key === "toil") {
      turnFlags.heroBonus[me] += 1;
    } else if (misery.key === "woe") {
      yield* summonKakodaemon(me);
    } else if (misery.key === "pain" && fightersOf(me).includes("hero")) {
      const links = active.spaceById.get(state.space).links;
      for (const fighter of fightersOf(other(me))) {
        if (standsIn(links, other(me), fighter)) {
          damage(other(me), 1, fighter);
        }
      }
      if (game.shield?.length) yield* resolveShield();
    } else if (misery.key === "hope") {
      hope = true;
    }
    activeCard = null;
    if (game.phase !== "play") return;
    if (featherCount(state.revealed) >= 3) {
      log("logBoxBurst", { player: me, n: state.revealed.length });
      activeCard = hero(me).passive.name;
      damage(me, state.revealed.length, "hero");
      activeCard = null;
      if (game.shield?.length) yield* resolveShield();
      break;
    }
  }
  cur[me] = "hero";
}

const syllablesOf = (id) => shakespeareSyllables[getCard(id)?.key] || 0;
const lineSyllables = (player) =>
  (pl(player).line || []).reduce((sum, id) => sum + syllablesOf(id), 0);

function* checkLine(player, combat) {
  const state = pl(player);
  if (!state.line?.length) return;
  const total = lineSyllables(player);
  const last = getCard(state.line[state.line.length - 1]);
  log("logLineAdd", { player, card: last.name, cardId: last.id, n: total });
  if (total < 10) return;
  if (total === 10 && game.phase === "play") {
    log("logLineDone", { player, card: last.name, cardId: last.id });
    fx("scene", player, {
      scene: "shakespeare/line",
      fighter: "hero",
      space: fighterSpace(player, "hero"),
      phrase: state.line.map((id) => ({ id, n: syllablesOf(id) })),
    });
    yield* runEffect(player, last, "complete", combat);
  } else if (total > 10) {
    log("logLineOver", { player, n: total });
  }
  state.discard.push(...state.line);
  state.line = [];
}

function* summonClone(player, spaceId) {
  const target = pl(player);
  const alive = target.sidekicks.filter((kid) => !kid.down);
  if (alive.length < (hero(player).sidekick?.count || 0)) {
    summon(player, spaceId);
    return;
  }
  const movable = alive.filter((kid) => kid.space !== spaceId);
  if (!movable.length) return;
  let kid = movable[0];
  if (movable.length > 1) {
    const prompt = askSpace(
      player,
      "promptCloneMove",
      movable.map((item) => item.space),
    );
    prompt.undo = false;
    const picked = yield prompt;
    kid = movable.find((item) => item.space === picked) || kid;
  }
  kid.space = spaceId;
  log("logSummon", { who: kid.name, space: spaceId });
}

function* wukongStart(me) {
  if (!fightersOf(me).includes("hero") || pl(me).hp <= 0) return;
  const busy = occupied();
  const options = linksAt(me, "hero").filter((id) => !busy.includes(id));
  if (!options.length) return;
  const prompt = askSpace(me, "promptWukongClone", options);
  prompt.skip = "gameSkip";
  prompt.undo = false;
  const picked = yield prompt;
  if (!picked || !options.includes(picked)) return;
  activeCard = hero(me).passive.name;
  damage(me, 1, "hero");
  activeCard = null;
  if (game.phase !== "play" || pl(me).hp <= 0) return;
  yield* summonClone(me, picked);
}

const glamourOn = (player, key) => pl(player)?.glamour === `glamour-${key}`;

function glamourFx(player, key, fighter, extra = {}) {
  const who =
    fighter ||
    (fightersOf(player).includes("hero") ? "hero" : fightersOf(player)[0]);
  if (!who) return;
  fx("scene", player, {
    scene: `titania/glamour-${key}`,
    fighter: who,
    space: fighterSpace(player, who),
    ...extra,
  });
}

function flipGlamour(player) {
  const state = pl(player);
  if (!state.glamours || state.glamour || !state.glamours.length) return;
  state.glamour = state.glamours.shift();
  log("logGlamourFlip", {
    player,
    card: getCard(state.glamour).name,
    cardId: state.glamour,
  });
}

function discardGlamour(player) {
  const state = pl(player);
  if (!state.glamour) return false;
  const id = state.glamour;
  state.glamour = null;
  state.glamourDiscard.push(id);
  log("logGlamourDiscard", { player, card: getCard(id).name, cardId: id });
  return true;
}

function* glamourLove(me) {
  if (!glamourOn(me, "love")) return;
  const foe = other(me);
  const foes = fightersOf(foe);
  if (!foes.length) return;
  const prompt = askSpace(
    me,
    "promptGlamourLove",
    foes.map((fighter) => fighterSpace(foe, fighter)),
  );
  prompt.skip = "gameSkip";
  const picked = yield prompt;
  const who = foes.find((fighter) => fighterSpace(foe, fighter) === picked);
  if (!who) return;
  activeCard = getCard(pl(me).glamour).name;
  const start = fighterSpace(foe, who);
  yield* walk(me, foe, 1, "promptMoveFoe", { fighter: who });
  glamourFx(me, "love", null, {
    from: start,
    targets: [{ owner: foe, fighter: who, space: fighterSpace(foe, who) }],
  });
  activeCard = null;
  cur[foe] = "hero";
}

function* glamourJealousy(foe, theirs) {
  if (!glamourOn(foe, "jealousy")) return theirs;
  const partner = fightersOf(foe).find((fighter) => fighter !== theirs);
  if (!partner) return theirs;
  if (!(yield askConfirm(foe, "promptGlamourJealousy"))) return theirs;
  const spaceA = fighterSpace(foe, theirs);
  setSpace(foe, theirs, fighterSpace(foe, partner));
  setSpace(foe, partner, spaceA);
  cur[foe] = partner;
  if (game.combat) game.combat.fighters[foe] = partner;
  log("logGlamourJealousy", { player: foe });
  glamourFx(foe, "jealousy", partner, {
    from: spaceA,
    targets: [
      { owner: foe, fighter: theirs, space: fighterSpace(foe, theirs) },
    ],
  });
  return partner;
}

const sideDeckOf = (player, kind) =>
  kind === "glamour"
    ? pl(player).glamours
    : kind === "box"
      ? pl(player).box
      : null;

const ingredientOf = (id) => waywardIngredients[getCard(id)?.key] || null;
const cauldronSet = (player) =>
  new Set((pl(player).discard || []).map(ingredientOf).filter(Boolean));
const spellsReady = (player) => {
  const have = cauldronSet(player);
  return waywardSpells
    .filter((spell) => spell.needs.every((item) => have.has(item)))
    .map((spell) => spell.key);
};

function spellFx(me, spell, owner, fighter, space, from) {
  if (!space) return;
  const caster = fightersOf(me)[0] || "hero";
  const mine = owner === me;
  fx("scene", me, {
    scene: "wayward-sisters/effect",
    fighter: mine ? fighter : caster,
    space: mine ? space : fighterSpace(me, caster),
    spell,
    from,
    targets: [{ owner, fighter, space }],
  });
}

function* castSpell(me, key) {
  const foe = other(me);
  activeCard = hero(me).passive.name;
  log(`logSpell_${key}`, { player: me });
  if (key === "brew") {
    draw(me, 1);
    const mine = fightersOf(me);
    if (mine.length) {
      let who = mine[0];
      if (mine.length > 1) {
        const prompt = askSpace(
          me,
          "promptSpellHeal",
          mine.map((fighter) => fighterSpace(me, fighter)),
        );
        prompt.undo = false;
        const picked = yield prompt;
        who =
          mine.find((fighter) => fighterSpace(me, fighter) === picked) || who;
      }
      heal(me, 1, who);
      spellFx(me, key, me, who, fighterSpace(me, who));
    }
  } else if (key === "stir") {
    const all = [];
    for (const owner of [me, foe]) {
      for (const fighter of fightersOf(owner)) {
        all.push([owner, fighter, fighterSpace(owner, fighter)]);
      }
    }
    if (all.length) {
      const prompt = askSpace(
        me,
        "promptSpellMovePick",
        all.map((item) => item[2]),
      );
      prompt.undo = false;
      const picked = yield prompt;
      const target = all.find((item) => item[2] === picked) || all[0];
      yield* walk(
        me,
        target[0],
        3,
        target[0] === me ? "promptMoveSpace" : "promptMoveFoe",
        { fighter: target[1] },
      );
      spellFx(
        me,
        key,
        target[0],
        target[1],
        fighterSpace(target[0], target[1]),
        target[2],
      );
      cur[target[0]] = "hero";
    }
  } else if (key === "curse") {
    const zones = new Set(
      fightersOf(me).flatMap((fighter) => zonesAt(me, fighter)),
    );
    const targets = [];
    for (const owner of [foe, me]) {
      for (const fighter of fightersOf(owner)) {
        const space = fighterSpace(owner, fighter);
        if (zonesAt(owner, fighter).some((zone) => zones.has(zone))) {
          targets.push([owner, fighter, space]);
        }
      }
    }
    if (targets.length) {
      const prompt = askSpace(
        me,
        "promptSpellCurse",
        targets.map((item) => item[2]),
      );
      prompt.undo = false;
      const picked = yield prompt;
      const target = targets.find((item) => item[2] === picked) || targets[0];
      spellFx(me, key, target[0], target[1], target[2]);
      damage(target[0], 1, target[1]);
      if (game.shield?.length) yield* resolveShield();
    }
  } else if (key === "haste") {
    gainAction(1);
    const caster = fightersOf(me)[0] || "hero";
    spellFx(me, key, me, caster, fighterSpace(me, caster));
  }
  activeCard = null;
}

function* offerSpell(me) {
  const ready = spellsReady(me);
  if (!ready.length || game.phase !== "play") return;
  const pick = yield askChoice(me, "promptSpell", [
    ...ready.map((key) => ({
      value: key,
      label: `gameSpell_${key}`,
      icons: waywardSpells
        .find((spell) => spell.key === key)
        .needs.map((item) => `images/tokens/ingredient_${item}.webp`),
    })),
    { value: "skip", label: "gameSpellSkip" },
  ]);
  if (!ready.includes(pick)) return;
  const caster = fightersOf(me)[0] || "hero";
  fx("scene", me, {
    scene: "wayward-sisters/spell",
    fighter: caster,
    space: fighterSpace(me, caster),
    spell: pick,
    needs: waywardSpells.find((spell) => spell.key === pick).needs,
    cauldron: (pl(me).discard || []).map(ingredientOf).filter(Boolean),
  });
  yield* castSpell(me, pick);
  const state = pl(me);
  const n = state.discard.length;
  state.spent = [...(state.spent || []), ...state.discard];
  state.discard = [];
  log("logCauldronEmpty", { player: me, n });
}

function* summonSquirrel(player, options, title = "promptSummonSquirrel") {
  const spaces = options.filter((id) => smallRoom(id));
  if (!spaces.length || !squirrelsLeft(player)) return false;
  let space = spaces[0];
  if (spaces.length > 1) {
    const prompt = askSpace(player, title, spaces);
    prompt.undo = false;
    prompt.required = true;
    const picked = yield prompt;
    if (spaces.includes(picked)) space = picked;
  }
  summon(player, space);
  return true;
}

function* goNuts(me) {
  if (pl(me).hp <= 0 || pl(me).hidden) return;
  const options = squirrelSpaces(me, pl(me).space);
  if (!options.length) return;
  activeCard = hero(me).passive.name;
  yield* summonSquirrel(me, options);
  activeCard = null;
}

function closePandoraBox(player) {
  const state = pl(player);
  if (!state.box || !state.revealed.length) return;
  state.box = shuffle([...state.box, ...state.revealed]);
  state.revealed = [];
}

function fallHero(player) {
  const target = pl(player);
  if (game.phase !== "play" || target.hp > 0 || target.dormant) return;
  if (elektraFirst(player)) {
    elektraFall(player);
    return;
  }
  const kid = hero(player).team
    ? target.sidekicks.find((item) => !item.down)
    : null;
  if (!kid) {
    setOver(other(player));
    return;
  }
  log("logSidekickDown", { who: kid.name });
  if (target.lead) target.lead = kid.name;
  target.hp = kid.hp;
  target.maxHp = kid.maxHp;
  target.space = kid.space;
  target.skin = kid.image;
  kid.down = true;
  kid.hp = 0;
  if (!game.combat) buryKids(player);
}

function finalizeDefeat(player, fighter) {
  if (fighter === "hero") {
    fallHero(player);
    return;
  }
  const kid = kidOf(player, fighter);
  if (!kid) return;
  kid.down = true;
  log("logSidekickDown", { who: kid.name });
  griefOf(player);
}

const patroclusDown = (player) =>
  hero(player)?.id === "achilles" &&
  !pl(player).sidekicks.some((kid) => !kid.down);

function griefOf(player) {
  if (game.phase !== "play" || !patroclusDown(player)) return;
  log("logWrath", { player });
  discardRandom(player, 2);
}

const source = () => activeCard || damageSrc;

let noShield = false;
let noBump = false;

function pactActive(key) {
  return ["p1", "p2"].some(
    (player) => getCard(pl(player)?.ongoing)?.key === key,
  );
}

function koscheiNear(player) {
  if (hero(player)?.id !== "baba-yaga" || pl(player).hp <= 0) return null;
  const home = active.spaceById.get(pl(player).space);
  if (!home) return null;
  return (
    pl(player).sidekicks.find((kid) => {
      if (kid.down || kid.hp <= 0 || !kid.space) return false;
      const zones = active.spaceById.get(kid.space)?.zones || [];
      return zones.some((zone) => home.zones.includes(zone));
    }) || null
  );
}
let effectOwner = null;
let voluntaryDiscard = false;
let noWildfire = false;

const hexed = (player) =>
  Boolean(
    pl(player)?.ongoing &&
    getCard(pl(player).ongoing)?.key === "counterhex-shield",
  );

function foreignEffect(player) {
  if (effectOwner) return effectOwner !== player;
  const foePassive = hero(other(player))?.passive?.name;
  return Boolean(activeCard && foePassive && activeCard === foePassive);
}

function hexBlocks(player) {
  if (!hexed(player) || !foreignEffect(player)) return false;
  log("logCounterhex", { player });
  return true;
}

function shieldArchers(player) {
  if (hero(player)?.id !== "yennenga" || pl(player).hp <= 0) return [];
  const home = active.spaceById.get(pl(player).space);
  if (!home) return [];
  return pl(player).sidekicks.filter((kid) => {
    if (kid.down || kid.hp <= 0 || !kid.space) return false;
    const zones = active.spaceById.get(kid.space)?.zones || [];
    return zones.some((zone) => home.zones.includes(zone));
  });
}

function* resolveShield() {
  while (game.shield?.length && game.phase === "play") {
    const item = game.shield.shift();
    if (item.kind === "koschei") {
      const kid = koscheiNear(item.player);
      const prompt = askConfirm(item.player, "promptKoscheiTake");
      prompt.params = { n: item.amount };
      const swap = kid ? yield prompt : false;
      const savedSrc = damageSrc;
      damageSrc = item.src;
      noBump = true;
      noShield = true;
      damage(item.player, item.amount, swap && kid ? kid.id : "hero");
      noShield = false;
      noBump = false;
      damageSrc = savedSrc;
      continue;
    }
    let left = item.amount;
    for (const kid of shieldArchers(item.player)) {
      if (left <= 0 || game.phase !== "play") break;
      const max = Math.min(left, kid.hp);
      const choices = Array.from({ length: max + 1 }, (_, n) => ({
        value: String(n),
        label: "gameShieldN" + n,
      }));
      const prompt = askChoice(item.player, "promptShield", choices);
      prompt.params = { n: left };
      prompt.owner = item.player;
      prompt.fighter = kid.id;
      const n = Math.max(0, Math.min(max, Number((yield prompt) || 0)));
      if (!n) continue;
      const savedSrc = damageSrc;
      const savedHit = combatHit;
      damageSrc = item.src;
      combatHit = item.hit;
      noBump = true;
      damage(item.player, n, kid.id);
      noBump = false;
      damageSrc = savedSrc;
      combatHit = savedHit;
      left -= n;
    }
    if (left > 0) {
      const savedSrc = damageSrc;
      const savedHit = combatHit;
      damageSrc = item.src;
      combatHit = item.hit;
      noShield = true;
      damage(item.player, left, "hero");
      noShield = false;
      damageSrc = savedSrc;
      combatHit = savedHit;
    }
  }
}

function* shielded(generator) {
  let answer;
  while (true) {
    const step = generator.next(answer);
    if (game.shield?.length) yield* resolveShield();
    if (step.done) return step.value;
    answer = yield step.value;
  }
}

function darken(player) {
  const target = pl(player);
  if (hero(player)?.id !== "willow" || target.dark) return;
  target.dark = true;
  log("logDarkWillow", { player });
}

function lighten(player) {
  const target = pl(player);
  if (!target.dark) return;
  target.dark = false;
  log("logWillowBack", { player });
}

function buryKids(player) {
  const target = pl(player);
  if (!target.fallen) target.fallen = [];
  for (const kid of target.sidekicks.filter((item) => item.down)) {
    target.fallen.push(kid);
  }
  target.sidekicks = target.sidekicks.filter((kid) => !kid.down);
}

let combatHit = false;

function noteCombatHit(player, fighter) {
  if (!combatHit || !game.combat) return;
  if (!game.combat.hits) game.combat.hits = [];
  game.combat.hits.push({
    player,
    space: fighterSpace(player, fighter),
    spaces: spacesOf(player, fighter),
  });
}

function hitNextTo(player) {
  const near = [...spacesOf(player, "hero"), ...linksAt(player, "hero")];
  return (game.combat?.hits || []).some(
    (hit) =>
      hit.player !== player &&
      (hit.spaces || [hit.space]).some((id) => near.includes(id)),
  );
}

const IDENTITIES = ["moon", "khonshu", "mr"];

function changeIdentity(player) {
  const state = pl(player);
  if (hero(player).id !== "moon-knight") return;
  const next = IDENTITIES[(IDENTITIES.indexOf(state.identity) + 1) % 3];
  state.identity = next;
  log("logIdentity", { player });
}

const isKhonshu = (player) =>
  hero(player).id === "moon-knight" && pl(player).identity === "khonshu";
function noteReveal(player, id, kind = "reveal") {
  if (game.combat?.reveals)
    game.combat.reveals.push({ player, cardId: id, kind });
}

function damage(player, amount, fighter = cur[player]) {
  if (amount <= 0 || game.phase !== "play") return;
  if (
    !combatHit &&
    game.combat?.immune?.[player] &&
    game.combat.fighters[player] === fighter
  ) {
    return;
  }
  if (fighter === "hero" && !combatHit && isKhonshu(player)) return;
  if (!combatHit && glamourOn(player, "sleep")) {
    log("logGlamourSleep", { player });
    glamourFx(player, "sleep", fighter);
    return;
  }
  if (!combatHit && turnFlags.reckless?.[player]) return;
  if (
    fighter === "hero" &&
    !combatHit &&
    !exhausting &&
    ongoingIs(player, "might-of-the-aen-elle")
  ) {
    log("logMightBlock", { player });
    return;
  }
  if (!combatHit && !noShield && hexBlocks(player)) return;
  if (!combatHit && !noShield && !noBump && pactActive("pact-of-mortality")) {
    amount += 1;
  }
  if (fighter === "hero" && !noShield && shieldArchers(player).length) {
    if (!game.shield) game.shield = [];
    game.shield.push({ player, amount, src: source(), hit: combatHit });
    return;
  }
  if (fighter === "hero" && !combatHit && !noShield && koscheiNear(player)) {
    if (!game.shield) game.shield = [];
    game.shield.push({
      player,
      amount,
      src: source(),
      hit: false,
      kind: "koschei",
    });
    return;
  }
  if (fighter !== "hero") {
    const kid = kidOf(player, fighter);
    if (!kid || kid.down) return;
    if (kid.small) {
      for (const pal of pl(player).sidekicks) {
        if (pal === kid || !pal.small || pal.down || pal.space !== kid.space) {
          continue;
        }
        tallyDamage(player, Math.min(amount, pal.hp));
        pal.hp = Math.max(0, pal.hp - amount);
        fx("damage", player, { n: amount, src: activeCard, fighter: pal.id });
        if (pal.hp === 0) {
          pal.down = true;
          log("logSidekickDown", { who: pal.name });
          griefOf(player);
        }
      }
    }
    noteCombatHit(player, fighter);
    tallyDamage(player, Math.min(amount, kid.hp));
    kid.hp = Math.max(0, kid.hp - amount);
    darken(player);
    log(source() ? "logDamageSkSrc" : "logDamageSk", {
      who: kid.name,
      n: amount,
      src: source(),
    });
    fx("damage", player, { n: amount, src: activeCard, fighter });
    if (kid.hp === 0 && defeatDeferred(player, fighter)) {
      game.combat.pending[player] = true;
      return;
    }
    if (kid.hp === 0) {
      kid.down = true;
      log("logSidekickDown", { who: kid.name });
      griefOf(player);
      if (!game.combat) buryKids(player);
    }
    return;
  }
  const target = pl(player);
  if (target.dormant) return;
  if (turnFlags.lastStand[player]) {
    amount = Math.min(amount, Math.max(0, target.hp - 1));
    if (amount <= 0) return;
  }
  noteCombatHit(player, "hero");
  tallyDamage(player, Math.min(amount, target.hp));
  target.hp = Math.max(0, target.hp - amount);
  if (amount > 0) turnFlags.hurt[player] = true;
  darken(player);
  log(source() ? "logDamageSrc" : "logDamage", {
    player,
    who: pl(player).lead || hero(player).name,
    n: amount,
    src: source(),
  });
  fx("damage", player, { n: amount, src: activeCard, fighter: "hero" });
  if (hero(player).id === "beowulf" && target.hp > 0) gainRage(player, 1);
  if (
    combatHit &&
    amount >= 2 &&
    hero(player).id === "baba-yaga" &&
    pl(player).ongoing &&
    cardEffects[getCard(pl(player).ongoing)?.key]?.pact
  ) {
    discardOngoing(player);
  }
  if (target.hp === 0 && elektraFirst(player)) {
    if (exhausting) target.fallPending = true;
    else elektraFall(player);
    return;
  }
  if (target.hp === 0 && defeatDeferred(player, "hero")) {
    game.combat.pending[player] = true;
    return;
  }
  if (target.hp === 0 && !game.combat) fallHero(player);
}

function heal(player, amount, fighter = cur[player]) {
  if (fighter !== "hero") {
    const kid = kidOf(player, fighter);
    if (!kid || kid.down || kid.hp <= 0) return;
    const healed = Math.min(amount, kid.maxHp - kid.hp);
    kid.hp += healed;
    tallyHeal(player, healed);
    log("logHealSk", { who: kid.name, n: healed });
    if (healed > 0) fx("heal", player, { n: healed, fighter });
    return;
  }
  const target = pl(player);
  if (target.hp <= 0) return;
  const healed = Math.min(amount, target.maxHp - target.hp);
  target.hp += healed;
  tallyHeal(player, healed);
  log("logHeal", {
    player,
    who: pl(player).lead || hero(player).name,
    n: healed,
  });
  if (healed > 0) fx("heal", player, { n: healed, fighter: "hero" });
}

function healFriendly(player, amount) {
  const base = cur[player];
  heal(player, amount, base);
  for (const fighter of fightersOf(player)) {
    if (fighter === base) continue;
    const link = linksNow(player);
    if (standsIn(link, player, fighter)) {
      heal(player, amount, fighter);
    }
  }
}

function sidekicksOf(player) {
  if (hero(player)?.team) return [];
  return fightersOf(player).filter((item) => item !== "hero");
}

function sidekickAdjacent(player) {
  return adjacentSidekicks(player).length > 0;
}

function adjacentSidekicks(player) {
  return sidekicksOf(player).filter((id) =>
    touching(player, "hero", player, id),
  );
}

const actorGone = (player) =>
  cur[player] === "hero"
    ? Boolean(pl(player).dormant)
    : (kidOf(player, cur[player])?.down ?? true);

function adjacentToFoe(player) {
  if (actorGone(player)) return false;
  const foe = other(player);
  return fightersOf(foe).some((fighter) =>
    touching(player, cur[player], foe, fighter),
  );
}

function foeFightersInZone(player) {
  if (actorGone(player)) return [];
  const zones = zonesNow(player);
  const foe = other(player);
  return fightersOf(foe).filter((fighter) =>
    zonesAt(foe, fighter).some((zone) => zones.includes(zone)),
  );
}

function raptorPack(me, combat) {
  if (hero(me).id !== "raptors") return 0;
  const foe = other(me);
  return fightersOf(me).filter(
    (fighter) =>
      fighter !== combat.fighters[me] &&
      touching(me, fighter, foe, combat.fighters[foe]),
  ).length;
}

function adjacentFightersOf(player) {
  if (actorGone(player)) return [];
  const found = [];
  for (const owner of ["p1", "p2"]) {
    for (const fighter of fightersOf(owner)) {
      if (owner === player && fighter === cur[player]) continue;
      if (touching(player, cur[player], owner, fighter)) {
        found.push({ owner, fighter });
      }
    }
  }
  return found;
}

function otherFriendAdjacentToFoe(player) {
  if (actorGone(player)) return false;
  const foe = other(player);
  return fightersOf(player).some(
    (fighter) =>
      fighter !== cur[player] && touching(player, fighter, foe, cur[foe]),
  );
}

function kidSpaces() {
  return ["p1", "p2"].flatMap((owner) =>
    sidekicksOf(owner).map((fighter) => fighterSpace(owner, fighter)),
  );
}

function squirrelsLeft(player) {
  const kidData = hero(player).sidekick;
  if (!kidData?.small) return 0;
  return Math.max(
    0,
    kidData.count - pl(player).sidekicks.filter((kid) => !kid.down).length,
  );
}

function squirrelSpaces(player, near = null) {
  if (!squirrelsLeft(player)) return [];
  const pool = near
    ? active.spaceById.get(near).links
    : active.map.spaces.map((space) => space.id);
  return pool.filter((id) => smallRoom(id));
}

function summonSpaces(player, zoneOnly) {
  const kidData = hero(player).sidekick;
  if (!kidData || !kidData.summon) return [];
  if (pl(player).sidekicks.filter((kid) => !kid.down).length >= kidData.count) {
    return [];
  }
  if (kidData.small) {
    const zones = zonesAt(player, "hero");
    return squirrelSpaces(player).filter(
      (id) =>
        !zoneOnly ||
        active.spaceById.get(id).zones.some((zone) => zones.includes(zone)),
    );
  }
  const busy = occupied();
  const zones = zonesAt(player, "hero");
  return active.map.spaces
    .filter(
      (space) =>
        !busy.includes(space.id) &&
        (!zoneOnly || space.zones.some((zone) => zones.includes(zone))),
    )
    .map((space) => space.id);
}

function summon(player, spaceId) {
  const kidData = hero(player).sidekick;
  const used = new Set(pl(player).sidekicks.map((kid) => kid.id));
  let n = 1;
  while (used.has("sk" + n)) n += 1;
  if (kidData.small) {
    if (!squirrelsLeft(player) || !smallRoom(spaceId)) return;
  }
  pl(player).sidekicks.push({
    id: "sk" + n,
    name: kidData.name,
    hp: kidData.hp,
    maxHp: kidData.hp,
    image: kidData.images?.[n - 1],
    attack: kidData.attack,
    space: spaceId,
    down: false,
    ...(kidData.small ? { small: true } : {}),
  });
  log("logSummon", { who: kidData.name, space: spaceId });
}

function* chooseMover(player, remaining, canMove, booster = null, undo = true) {
  for (;;) {
    const able = remaining.filter((fighter) => {
      if (!fightersOf(player).includes(fighter)) return false;
      cur[player] = fighter;
      return canMove();
    });
    if (!able.length) return null;
    if (able.length === 1) return able[0];
    const prompt = askSpace(
      player,
      "promptMoveWith",
      able.map((fighter) => fighterSpace(player, fighter)),
    );
    prompt.undo =
      !!maneuverBase && (typeof undo === "function" ? undo() : undo);
    prompt.boostOptions = booster ? booster.pool() : [];
    const answer = yield prompt;
    if (answer && typeof answer === "object") {
      yield* booster.use(answer.boost);
      continue;
    }
    if (!answer) return able[0];
    return (
      able.find((fighter) => fighterSpace(player, fighter) === answer) ||
      able[0]
    );
  }
}

const onFog = (player) =>
  hero(player).id === "invisible-man" &&
  !pl(player).hidden &&
  game.fog.includes(pl(player).space);

function* moveFog(chooser, steps = Infinity, exclude = [], forced = null) {
  const tokens = game.fog.filter((id) => !exclude.includes(id));
  if (!tokens.length || game.phase !== "play") return null;
  let from = tokens[0];
  if (tokens.length > 1) {
    const picked = yield askSpace(chooser, "promptFogPick", tokens);
    if (!picked) return null;
    from = picked;
  }
  const dist = active.distances.get(from);
  const options = active.map.spaces
    .map((space) => space.id)
    .filter(
      (id) =>
        id !== from &&
        !game.fog.includes(id) &&
        (dist.get(id) ?? Infinity) <= steps,
    );
  if (!options.length && !forced) return null;
  const to = forced || (yield askSpace(chooser, "promptFogTo", options));
  if (!to) return null;
  game.fog[game.fog.indexOf(from)] = to;
  log("logFogMove", { space: to });
  return to;
}

function* placeFogFlow() {
  for (const player of [game.turn, other(game.turn)]) {
    if (hero(player).id !== "invisible-man") continue;
    const zones = zonesAt(player, "hero");
    for (let i = 0; i < 3; i++) {
      const options = active.map.spaces
        .filter(
          (space) =>
            !game.fog.includes(space.id) &&
            space.zones.some((zone) => zones.includes(zone)),
        )
        .map((space) => space.id);
      if (!options.length) break;
      const prompt = askSpace(player, "promptFogPlace", options);
      prompt.undo = false;
      const chosen = (yield prompt) || options[0];
      game.fog.push(chosen);
      log("logFogMove", { space: chosen });
    }
  }
}

function* returnHero(player) {
  if (!pl(player).hidden) return;
  const busy = occupied();
  const options = active.map.spaces
    .map((space) => space.id)
    .filter((id) => !busy.includes(id));
  const prompt = askSpace(player, "promptVanishReturn", options);
  prompt.undo = false;
  const chosen = (yield prompt) || options[0];
  pl(player).hidden = false;
  setSpace(player, "hero", chosen);
  if (game.turnStarts?.[player]) game.turnStarts[player].hero = chosen;
  log("logVanishReturn", { player, space: chosen });
}

function* moveAll(player, steps, through) {
  const remaining = [...fightersOf(player)];
  while (game.phase === "play") {
    const fighter = yield* chooseMover(
      player,
      remaining,
      () => stepOptions(player, through, steps).size > 0,
    );
    if (!fighter) break;
    remaining.splice(remaining.indexOf(fighter), 1);
    cur[player] = fighter;
    yield* walk(
      player,
      player,
      steps,
      fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
      { through, fighter },
    );
  }
  cur[player] = "hero";
}

function* moveSquirrels(player, steps) {
  const before = cur[player];
  const remaining = fightersOf(player).filter((fighter) =>
    isSmall(player, fighter),
  );
  while (game.phase === "play" && remaining.length) {
    const fighter = yield* chooseMover(
      player,
      remaining,
      () => stepOptions(player, false, steps).size > 0,
      null,
      false,
    );
    if (!fighter) break;
    remaining.splice(remaining.indexOf(fighter), 1);
    cur[player] = fighter;
    yield* walk(player, player, steps, "promptMoveSquirrel", { fighter });
  }
  cur[player] = fightersOf(player).includes(before) ? before : "hero";
}

function payCoin(player) {
  if (pl(player).coins > 0) {
    pl(player).coins -= 1;
    game.treasury += 1;
    log("logPayCoin", { player });
  }
}

function stealCoin(player) {
  if (game.treasury > 0) {
    game.treasury -= 1;
    pl(player).coins += 1;
    log("logStealCoin", { player });
  }
}

function* ransom(owner, cost, combat, prompt) {
  if (hero(owner).id !== "blackbeard" || game.treasury < cost) return false;
  const payer = other(owner);
  const ok = yield askConfirm(
    payer,
    prompt || (cost === 2 ? "promptRansom2" : "promptRansom1"),
  );
  if (!ok) return false;
  game.treasury -= cost;
  pl(owner).coins += cost;
  if (combat) combat.ransomPaid[owner] += cost;
  log("logRansom", { player: payer, n: cost });
  return true;
}

function draw(player, count) {
  const target = pl(player);
  if (turnFlags.noDraw[player] && count > 0) {
    log("logNoDraw", { player });
    return;
  }
  let drawn = 0;
  for (let i = 0; i < count && game.phase === "play"; i++) {
    if (target.deck.length) {
      target.hand.push(target.deck.shift());
      drawn += 1;
    } else {
      log("logExhaust", { player, n: EXHAUSTION_DAMAGE });
      noShield = true;
      exhausting = true;
      damage(player, EXHAUSTION_DAMAGE, "hero");
      exhausting = false;
      noShield = false;
      for (const kid of [...target.sidekicks]) {
        damage(player, EXHAUSTION_DAMAGE, kid.id);
      }
    }
  }
  if (drawn) {
    log("logDraw", { player, n: drawn });
    fx("draw", player, { n: drawn });
  }
}

function drawUntil(player, size) {
  const target = pl(player);
  let drawn = 0;
  while (target.hand.length < size && target.deck.length) {
    target.hand.push(target.deck.shift());
    drawn += 1;
  }
  if (drawn) log("logDraw", { player, n: drawn });
}

const isTrick = (card) =>
  Boolean(card?.key?.startsWith("trick-") && /^trick:/i.test(card.name || ""));
const trickForeign = (player, id) => (pl(player)?.foreign || []).includes(id);

function unforeign(player, id) {
  const list = pl(player)?.foreign;
  if (!list) return;
  const index = list.indexOf(id);
  if (index !== -1) list.splice(index, 1);
}

function giveTrick(from, to, id) {
  if (trickForeign(from, id)) unforeign(from, id);
  else {
    pl(to).foreign = pl(to).foreign || [];
    pl(to).foreign.push(id);
  }
  pl(to).hand.push(id);
}

function routeTrick(player, card) {
  if (!isTrick(card)) return false;
  const foe = other(player);
  if (trickForeign(player, card.id)) {
    unforeign(player, card.id);
    pl(foe).discard.push(card.id);
    log("logTrickHome", { player: foe, card: card.name, cardId: card.id });
    return true;
  }
  if (hero(player).id !== "loki" || game.phase !== "play") return false;
  giveTrick(player, foe, card.id);
  log("logTrickPass", { player: foe, card: card.name, cardId: card.id });
  return true;
}

function* resolveLokiPending() {
  while (game.lokiPending?.length && game.phase === "play") {
    const { owner, id } = game.lokiPending.shift();
    const card = getCard(id);
    const pick = yield askChoice(owner, "promptLokiReturn", [
      { value: "hand", label: "gameLokiHand", image: card.image },
      { value: "top", label: "gameLokiTop" },
    ]);
    if (pick === "top") {
      pl(owner).deck.unshift(id);
      log("logTrickTop", { player: owner, card: card.name, cardId: id });
    } else {
      pl(owner).hand.push(id);
      log("logTrickBack", { player: owner, card: card.name, cardId: id });
    }
  }
}

function discardFromHand(player, cardId) {
  const target = pl(player);
  if (!voluntaryDiscard && hexBlocks(player)) return null;
  if (
    !voluntaryDiscard &&
    !noWildfire &&
    owlOn(player) &&
    foreignEffect(player)
  ) {
    if (pl(player).hand.includes(cardId)) log("logOwlIgnore", { player });
    return null;
  }
  const index = target.hand.indexOf(cardId);
  if (index === -1) return null;
  target.hand.splice(index, 1);
  log("logDiscard", {
    player,
    card: getCard(cardId).name,
    cardId,
  });
  const discarded = getCard(cardId);
  if (isTrick(discarded) && trickForeign(player, cardId)) {
    unforeign(player, cardId);
    if (hero(other(player)).id === "loki") {
      game.lokiPending = [
        ...(game.lokiPending || []),
        { owner: other(player), id: cardId },
      ];
    } else pl(other(player)).discard.push(cardId);
    return discarded;
  }
  target.discard.push(cardId);
  if (
    discarded.key === "and-the-beautiful-bess" &&
    currentNote?.open &&
    currentNote.player !== player
  ) {
    draw(player, 1);
  }
  wildfire(player, cardId);
  return discarded;
}

function isBurning(id) {
  return Boolean(cardEffects[getCard(id)?.key]?.burning);
}

function wildfire(player, id) {
  if (noWildfire || hero(player)?.id !== "liz-sherman" || !isBurning(id))
    return false;
  const state = pl(player);
  const index = state.discard.lastIndexOf(id);
  if (index === -1) return false;
  state.discard.splice(index, 1);
  state.hand.push(id);
  log("logWildfire", { player, card: getCard(id).name, cardId: id });
  return true;
}

function discardRandom(player, count) {
  for (let i = 0; i < count && pl(player).hand.length; i++) {
    const hand = pl(player).hand;
    discardFromHand(player, hand[Math.floor(rand() * hand.length)]);
  }
}

function homeOf(player) {
  return pl(player)?.home || active.map.starts[player];
}

function* revealUntil(player, test) {
  const target = pl(player);
  const rejected = [];
  let found = null;
  while (target.deck.length) {
    const id = target.deck.shift();
    log("logRevealOwn", { player, card: getCard(id).name, cardId: id });
    if (test(id)) {
      found = id;
      break;
    }
    rejected.push(id);
  }
  if (found) {
    target.hand.push(found);
    log("logAddToHand", { player, card: getCard(found).name, cardId: found });
  } else {
    log("logMissionNone", { player });
  }
  if (rejected.length) {
    target.deck = shuffle([...target.deck, ...rejected]);
    log("logShuffleDeck", { player });
  }
  if (!found && !rejected.length) return null;
  yield {
    kind: "info",
    player: null,
    title: "gameMissionTitle",
    missionReveal: { owner: player, rejected, found },
  };
  return found;
}

function shuffleIntoDeck(player, cardIds) {
  const target = pl(player);
  target.discard = target.discard.filter((id) => !cardIds.includes(id));
  target.deck = shuffle([...target.deck, ...cardIds]);
  log("logShuffle", { player, n: cardIds.length });
  for (const id of cardIds) {
    log("logShuffleCard", { player, card: getCard(id).name, cardId: id });
  }
}

// Tomoe Gozen, "Attack of Opportunity": коли ворожий герой залишає її зону - 1 шкоди.
function attackOfOpportunity(player, fromSpaces) {
  const tomoe = other(player);
  if (
    game.phase !== "play" ||
    !pl(tomoe) ||
    hero(tomoe).id !== "tomoe-gozen" ||
    !isHeroFighter(player, cur[player])
  ) {
    return;
  }
  const tomoeZones = zonesNow(tomoe);
  const wasInZone = fromSpaces.some((id) =>
    active.spaceById.get(id).zones.some((zone) => tomoeZones.includes(zone)),
  );
  if (wasInZone && !shared(player, tomoe)) {
    log("logOpportunity", { player });
    activeCard = hero(tomoe).passive.name;
    damage(player, 1, cur[player]);
    activeCard = null;
  }
}

const tailAsk = { p1: null, p2: null };

const busyFor = (player) => [
  ...occupiedBy(other(player)),
  ...fightersOf(player)
    .filter((fighter) => fighter !== "hero" && !isSmall(player, fighter))
    .map((fighter) => fighterSpace(player, fighter)),
];

const bodyLinks = (id) =>
  active.spaceById
    .get(id)
    .links.filter((next) => !isPinnedLink(active.map.id, id, next));

function tailOptions(player) {
  const head = pl(player).space;
  if (!head) return [];
  const busy = busyFor(player);
  return bodyLinks(head).filter((id) => !busy.includes(id));
}

const fitsTail = (player, tail) =>
  Boolean(tail) &&
  active.spaceById.get(pl(player).space).links.includes(tail) &&
  !busyFor(player).includes(tail);

const pinnedPair = (a, b) => isPinnedLink(active.map.id, a, b);

const astride = (player) =>
  isLarge(player, cur[player]) &&
  Boolean(pl(player).tail) &&
  pinnedPair(pl(player).space, pl(player).tail);

function canSettle(player, head, tail, left, seen = new Map()) {
  if (!pinnedPair(head, tail)) return true;
  if (left < 1) return false;
  const key = `${head}|${tail}`;
  if ((seen.get(key) ?? -1) >= left) return false;
  seen.set(key, left);
  const busy = busyFor(player);
  return [head, tail].some((end) =>
    stepsFor(player, end).some(
      (next) =>
        next !== head &&
        next !== tail &&
        !busy.includes(next) &&
        canSettle(player, next, end, left - 1, seen),
    ),
  );
}

const transitOf = (player, hops) =>
  isLarge(player, cur[player])
    ? [...hops.keys()].filter((id) =>
        spacesNow(player).every(
          (end) => !stepsFor(player, end).includes(id) || pinnedPair(end, id),
        ),
      )
    : [];

function leavePin(chooser, player) {
  if (game.phase !== "play" || actorGone(player) || !astride(player)) return;
  pl(player).tail = tailOptions(player)[0] || null;
  tailAsk[player] = chooser;
}

function settleOverlaps() {
  for (const player of ["p1", "p2"]) {
    if (!pl(player) || !isLarge(player, "hero") || !pl(player).tail) continue;
    const options = tailOptions(player);
    if (fitsTail(player, pl(player).tail)) continue;
    pl(player).tail = options[0] || null;
    if (!tailAsk[player]) tailAsk[player] = effectOwner || game.turn;
  }
}

function setSpace(player, fighter, spaceId, tail) {
  if (fighter === "hero") {
    const state = pl(player);
    const old = [state.space, state.tail];
    state.space = spaceId;
    if (isLarge(player, "hero")) {
      const options = tailOptions(player);
      if (tail === undefined) {
        state.tail =
          old.find((id) => options.includes(id)) || options[0] || null;
        tailAsk[player] = effectOwner || game.turn;
      } else {
        state.tail = fitsTail(player, tail) ? tail : null;
        tailAsk[player] = null;
      }
    }
  } else kidOf(player, fighter).space = spaceId;
  settleOverlaps();
}

function* settleTails(avoid = []) {
  for (const player of ["p1", "p2"]) {
    const chooser = tailAsk[player];
    if (!chooser) continue;
    tailAsk[player] = null;
    const state = pl(player);
    if (game.phase !== "play" || state.hidden || state.hp <= 0) continue;
    const options = tailOptions(player).filter(
      (id) => id === state.tail || !avoid.includes(id),
    );
    if (options.length > 1) {
      const prompt = askSpace(chooser, "promptTail", options);
      prompt.required = true;
      prompt.owner = player;
      prompt.tailOf = state.space;
      const pick = yield prompt;
      if (options.includes(pick)) state.tail = pick;
      tailAsk[player] = null;
    }
    if (state.tail) {
      withFighter(player, "hero", () => hitTrap(player, state.tail));
    }
  }
}

function* tailSettled(generator) {
  let answer;
  while (true) {
    const step = generator.next(answer);
    if (tailAsk.p1 || tailAsk.p2) {
      const next = step.done ? null : step.value;
      yield* settleTails(next?.kind === "space" ? next.options : []);
    }
    if (step.done) return step.value;
    answer = yield step.value;
  }
}

function* leaveFrom(chooser, player, to, undo = false, left = 1) {
  if (!isLarge(player, cur[player])) return undefined;
  const ends = spacesNow(player).filter(
    (id) =>
      stepsFor(player, id).includes(to) && canSettle(player, to, id, left - 1),
  );
  if (ends.length < 2) return ends[0] || null;
  const prompt = askSpace(chooser, "promptTailStay", ends);
  prompt.required = true;
  prompt.owner = player;
  prompt.tailOf = to;
  if (undo) prompt.undo = true;
  const pick = yield prompt;
  return ends.includes(pick) ? pick : ends[0];
}

function place(player, spaceId, tail) {
  const from = spaceOf(player);
  const before = spacesNow(player);
  if (isPinned(player) && from !== spaceId) return;
  setSpace(player, cur[player], spaceId, tail);
  if (cur[player] !== "hero") {
    log("logMove", { player, who: kidOf(player, cur[player]).name });
  } else {
    log("logMove", { player, who: pl(player).lead || hero(player).name });
  }
  if (from !== spaceId) attackOfOpportunity(player, before);
  if (from !== spaceId && game.phase === "play") springTrap(player, spaceId);
}

function swapPlaces() {
  if (isPinned("p1") || isPinned("p2")) return;
  const a = spaceOf("p1");
  setSpace("p1", cur.p1, spaceOf("p2"));
  setSpace("p2", cur.p2, a);
  log("logSwap");
}

function adjacentSpaces(player) {
  if (isPinned(player)) return [];
  const blocked = occupiedBy(other(player));
  return linksNow(other(player)).filter((id) => !blocked.includes(id));
}

function spendAction() {
  game.actions = Math.max(0, game.actions - 1);
  if (game.turn)
    turnFlags.taken[game.turn] = (turnFlags.taken[game.turn] || 0) + 1;
}

let trapStopped = false;

const trapAt = (spaceId) =>
  (game.traps || []).find((trap) => trap.space === spaceId) || null;

const enemyTraps = (player) =>
  (game.traps || [])
    .filter((trap) => trap.owner !== player)
    .map((trap) => trap.space);

function returnTrap(trap) {
  game.traps = game.traps.filter((item) => item !== trap);
  log("logTrapReturned", { player: trap.owner });
  if (game.phase === "play" && pl(trap.owner)?.hp > 0) draw(trap.owner, 1);
}

function springTrap(player, spaceId) {
  if (hitTrap(player, spaceId)) trapStopped = true;
}

function hitTrap(player, spaceId) {
  const trap = trapAt(spaceId);
  if (!trap || trap.owner === player) return false;
  log("logTrapSprung", { player });
  const saved = activeCard;
  activeCard = "Trap";
  damage(player, 1, cur[player]);
  activeCard = saved;
  returnTrap(trap);
  return true;
}

function passedSpaces(player, from, to, through) {
  through = through || dannyThrough(player);
  const foes = through ? [] : occupiedBy(other(player));
  const busy = occupied();
  const traps = enemyTraps(player);
  const seeds = seedsFrom(player, from);
  const best = new Map(seeds.map((id) => [id, [0, 0]]));
  const parent = new Map(seeds.map((id) => [id, null]));
  let layer = [...seeds];
  while (layer.length && !parent.has(to)) {
    const next = [];
    for (const node of layer) {
      const [depth, hits] = best.get(node);
      for (const id of stepsFor(player, node)) {
        if (foes.includes(id)) continue;
        if (id !== to && !busy.includes(id)) continue;
        const score = [depth + 1, hits + (traps.includes(id) ? 1 : 0)];
        const old = best.get(id);
        if (
          old &&
          (old[0] < score[0] || (old[0] === score[0] && old[1] <= score[1]))
        )
          continue;
        if (!old) next.push(id);
        best.set(id, score);
        parent.set(id, node);
      }
    }
    layer = next.filter((id) => id !== to);
  }
  if (!parent.has(to)) return [];
  const path = [];
  let node = parent.get(to);
  while (node && node !== from) {
    path.unshift(node);
    node = parent.get(node);
  }
  return path;
}

function trapSpaces(player) {
  if (!fightersOf(player).includes("hero")) return [];
  const blocked = new Set([
    ...occupied(),
    ...game.tokens.map((token) => token.space),
    ...(game.traps || []).map((trap) => trap.space),
  ]);
  const zones = zonesAt(player, "hero");
  return active.map.spaces
    .filter(
      (space) =>
        !blocked.has(space.id) &&
        space.zones.some((zone) => zones.includes(zone)),
    )
    .map((space) => space.id);
}

function placeTrap(player, spaceId) {
  if ((pl(player).trapSupply || 0) <= 0) return false;
  if (!trapSpaces(player).includes(spaceId)) return false;
  pl(player).trapSupply -= 1;
  game.traps = [...(game.traps || []), { owner: player, space: spaceId }];
  log("logTrapPlaced", { player });
  return true;
}

function transformTo(player, name) {
  const forms = hero(player).forms;
  if (!forms || !forms[name] || pl(player).lead === name) return false;
  pl(player).lead = name;
  pl(player).skin = forms[name];
  log("logTransform", { player, who: name });
  return true;
}

function* chooseForm(me) {
  const forms = Object.keys(hero(me).forms || {});
  if (forms.length < 2 || pl(me).hp <= 0) return;
  const pick = yield askChoice(
    me,
    "promptTransform",
    forms.map((name) => ({ value: name, label: name })),
  );
  if (pick) transformTo(me, pick);
}

const shadowAt = (player, spaceId) =>
  (game.shadows || []).some(
    (item) => item.owner === player && item.space === spaceId,
  );

const SHADOW_SUPPLY = 3;
const shadowsOf = (player) =>
  (game.shadows || []).filter((item) => item.owner === player);

function placeShadow(player, spaceId, keep) {
  if (!spaceId || shadowAt(player, spaceId)) return false;
  if (shadowsOf(player).length >= SHADOW_SUPPLY) {
    const spare =
      keep && shadowsOf(player).find((item) => !keep.includes(item.space));
    if (!spare) return false;
    game.shadows = game.shadows.filter((item) => item !== spare);
  }
  game.shadows = [...(game.shadows || []), { owner: player, space: spaceId }];
  log("logShadowPlaced", { player });
  return true;
}

function* offerShadow(player) {
  const near = new Set();
  for (const fighter of fightersOf(player)) {
    for (const id of linksAt(player, fighter)) {
      if (!shadowAt(player, id)) near.add(id);
    }
  }
  if (!near.size) return;
  if (shadowsOf(player).length >= SHADOW_SUPPLY) {
    const from = askSpace(
      player,
      "promptMoveShadowFrom",
      shadowsOf(player).map((item) => item.space),
    );
    from.skip = "gameSkip";
    const old = yield from;
    if (!old || !shadowAt(player, old)) return;
    const to = askSpace(player, "promptPlaceShadow", [...near]);
    to.required = true;
    const space = yield to;
    const spot = near.has(space) ? space : [...near][0];
    game.shadows = (game.shadows || []).filter(
      (item) => !(item.owner === player && item.space === old),
    );
    game.shadows = [...game.shadows, { owner: player, space: spot }];
    log("logShadowMoved", { player });
    return;
  }
  const prompt = askSpace(player, "promptPlaceShadow", [...near]);
  prompt.skip = "gameSkip";
  const space = yield prompt;
  if (space) placeShadow(player, space);
}

function* offerTrap(player, title = "promptPlaceTrap") {
  const options = trapSpaces(player);
  if (!options.length || (pl(player).trapSupply || 0) <= 0) return false;
  const space = yield askSpace(player, title, options);
  if (!space) return false;
  return placeTrap(player, space);
}

function gainBlocked() {
  const player = game.turn;
  const block = (key, id) => {
    log(key, { player, card: getCard(id)?.name, cardId: id });
    return true;
  };
  const pactOwner = ["p1", "p2"].find((side) =>
    ongoingIs(side, "pact-of-time"),
  );
  if (pactOwner) return block("logPactTime", pl(pactOwner).ongoing);
  if (turnFlags.noGain[player]) {
    return block("logNoGain", turnFlags.noGain[player]);
  }
  const foe = other(player);
  if (blizzardOn(foe)) return block("logBlizzard", pl(foe).ongoing);
  return false;
}

function gainAction(count) {
  if (count > 0 && gainBlocked()) return;
  game.actions += count;
  log("logAction", { n: count });
}

const regularActions = () =>
  Math.max(0, game.actions - game.freeAttacks.length);

const ongoingIs = (player, key) =>
  Boolean(pl(player)?.ongoing) && getCard(pl(player).ongoing)?.key === key;
const blizzardOn = (player) => ongoingIs(player, "gear-blizzard");
const sourceCount = (player) =>
  (pl(player)?.discard || []).filter(
    (id) => cardEffects[getCard(id)?.key]?.source,
  ).length;
const leadIs = (player, name) =>
  hero(player)?.id === "yennefer-triss" && pl(player)?.lead === name;
const boostOf = (player, card) =>
  (card?.boost || 0) + (ongoingIs(player, "advisor-to-the-king") ? 1 : 0);

const enraged = (player) =>
  hero(player)?.id === "eredin" &&
  !(pl(player)?.sidekicks || []).some((kid) => !kid.down);
let exhausting = false;

const MACHINE_COUNT = 3;
const DOOM_FACES = 6;
const dieBoosts = new Map();
let previewing = false;

const machineCount = (player) => pl(player)?.machines || 0;

function activateMachine(player) {
  const target = pl(player);
  if (!Number.isInteger(target?.machines)) return false;
  if (target.machines >= MACHINE_COUNT) return false;
  target.machines += 1;
  log("logMachineOn", { player, n: target.machines });
  return true;
}

function deactivateMachine(player) {
  if (!machineCount(player)) return false;
  pl(player).machines -= 1;
  log("logMachineOff", { player, n: pl(player).machines });
  return true;
}

function throwDoom(player) {
  const n = Math.floor(rand() * DOOM_FACES);
  fx("die", player, { n });
  log("logDoomRoll", { player, n: n || "X" });
  return n;
}

function doomFight(player) {
  const total = (seat) =>
    liveValue(seat, liveCombat?.cards?.[seat]?.id ?? null) ?? 0;
  return { mine: total(player), theirs: total(other(player)) };
}

function* rollDoom(player, goal = "max", beat = null) {
  let n = throwDoom(player);
  while (game.phase === "play" && machineCount(player) > 0) {
    const prompt = askConfirm(player, "promptDoomReroll");
    prompt.params = { n: n || "X", left: machineCount(player) };
    prompt.roll = n;
    prompt.goal = goal;
    if (beat !== null) prompt.beat = beat;
    if (goal === "combat") prompt.fight = doomFight(player);
    if (!(yield prompt)) break;
    deactivateMachine(player);
    n = throwDoom(player);
  }
  return n;
}

function* boostValue(player, card) {
  if (!card?.boostDie) return boostOf(player, card);
  const n = yield* rollDoom(player, game.combat ? "combat" : "move");
  dieBoosts.set(card.id, n);
  return n + boostOf(player, card) - card.boost;
}

function readBoost(id) {
  const card = getCard(id);
  if (!card?.boostDie) return card?.boost;
  if (dieBoosts.has(id)) return dieBoosts.get(id);
  if (previewing) return card.boost;
  const n = throwDoom(effectOwner || game.turn);
  dieBoosts.set(id, n);
  return n;
}

function* rollBoost(owner, id, goal) {
  if (!getCard(id)?.boostDie || dieBoosts.has(id)) return readBoost(id);
  const n = yield* rollDoom(owner, goal);
  dieBoosts.set(id, n);
  return n;
}

const shownBoost = (id) => dieBoosts.get(id) ?? getCard(id).boost;

const upgradeOn = (player, id) =>
  Boolean(pl(player)?.upgrades?.some((item) => item.id === id && item.active));
const upgradeCount = (player) =>
  (pl(player)?.upgrades || []).filter((item) => item.active).length;

function activateUpgrade(player) {
  const row = pl(player)?.upgrades;
  const item = row?.find((entry) => !entry.active);
  if (!item) return false;
  item.active = true;
  log("logUpgradeOn", { player, upgrade: UPGRADE_NAMES[item.id] });
  return true;
}

function deactivateUpgrade(player, quiet = false) {
  const row = pl(player)?.upgrades;
  const index = row ? row.findIndex((entry) => entry.active) : -1;
  if (index === -1) return false;
  const [item] = row.splice(index, 1);
  item.active = false;
  row.push(item);
  if (!quiet) log("logUpgradeOff", { player, upgrade: UPGRADE_NAMES[item.id] });
  return true;
}

const UPGRADE_NAMES = {
  merlin: "Merlin Engine",
  magnetron: "Cavity Magnetron",
  fist: "Sedgley Fist Gun",
  whizbang: "Whizbang",
};

const destinyCount = (player) =>
  (pl(player)?.discard || []).filter(
    (id) => cardEffects[getCard(id)?.key]?.destiny,
  ).length;
const anungOn = (player) =>
  hero(player)?.id === "hellboy" && destinyCount(player) >= 6;
const ciriLocked = (player) =>
  hero(player)?.id === "ciri" && sourceCount(player) >= 7;
const owlOn = (player) => ongoingIs(player, "gear-tawny-owl");

const polymorphed = (player) =>
  Boolean(pl(player)?.ongoing) &&
  getCard(pl(player).ongoing)?.key === "polymorphy";

function discardOngoing(player) {
  const id = pl(player).ongoing;
  if (!id) return;
  pl(player).ongoing = null;
  pl(player).discard.push(id);
  log("logOngoingEnd", { player, card: getCard(id).name, cardId: id });
}

const RAGE_MAX = 3;

function gainRage(player, amount) {
  const target = pl(player);
  const before = target.rage || 0;
  target.rage = Math.max(0, Math.min(RAGE_MAX, before + amount));
  if (target.rage !== before) log("logRage", { player, n: target.rage });
}

function spendRage(player, amount) {
  const target = pl(player);
  if (amount <= 0 || (target.rage || 0) < amount) return false;
  target.rage -= amount;
  log("logRageSpend", { player, n: amount, left: target.rage });
  return true;
}

function chargeCoils(player, amount) {
  const target = pl(player);
  const before = target.coils || 0;
  target.coils = Math.max(0, Math.min(2, before + amount));
  if (target.coils !== before)
    log("logCoilCharge", { player, n: target.coils });
}

function dischargeCoils(player, amount) {
  const target = pl(player);
  if (amount <= 0 || (target.coils || 0) < amount) return false;
  target.coils -= amount;
  log("logCoilSpend", { player, n: amount });
  return true;
}

function* electricalOverflow(me) {
  if ((pl(me).coils || 0) < 2 || pl(me).hp <= 0) return;
  const foe = other(me);
  const links = linksAt(me, "hero");
  const targets = fightersOf(foe).filter((fighter) =>
    standsIn(links, foe, fighter),
  );
  if (!targets.length) return;
  activeCard = hero(me).passive.name;
  for (const fighter of targets) {
    if (game.phase !== "play") break;
    if (!fightersOf(foe).includes(fighter)) continue;
    damage(foe, 1, fighter);
  }
  activeCard = null;
  for (const fighter of targets) {
    if (game.phase !== "play") break;
    if (!fightersOf(foe).includes(fighter)) continue;
    const saved = cur[foe];
    cur[foe] = fighter;
    yield* walk(me, foe, 1, "promptMoveFoe", { fighter });
    cur[foe] = fightersOf(foe).includes(saved) ? saved : "hero";
  }
}

function gainHellfire(player, amount) {
  const target = pl(player);
  const before = target.hellfire || 0;
  target.hellfire = Math.max(0, Math.min(HELLFIRE_MAX, before + amount));
  if (target.hellfire !== before) {
    log("logHellfire", { player, n: target.hellfire });
  }
}

function spendHellfire(player, amount) {
  const target = pl(player);
  if (amount <= 0 || (target.hellfire || 0) < amount) return false;
  target.hellfire -= amount;
  log("logHellfireSpend", { player, n: amount, left: target.hellfire });
  return true;
}

function gainHeat(player, amount) {
  const target = pl(player);
  const before = target.heat;
  target.heat = Math.min(3, before + amount);
  if (target.heat === before) return;
  log("logHeat", { player, n: target.heat });
  if (before < 3 && target.heat === 3) gainAttackAction(null);
}

function gainAttackAction(target = null) {
  if (gainBlocked()) return;
  game.actions += 1;
  game.freeAttacks.push(target);
  log("logAttackAction");
}

function useFreeAttack(target) {
  let index = game.freeAttacks.findIndex((item) => item === target);
  if (index === -1) index = game.freeAttacks.findIndex((item) => item === null);
  if (index !== -1) game.freeAttacks.splice(index, 1);
}

const askConfirm = (player, title) => ({ kind: "confirm", player, title });
const askSpace = (player, title, options) => ({
  kind: "space",
  player,
  title,
  options,
  boostOptions: [],
});
const askCards = (
  player,
  title,
  options,
  { min = 1, max = 1, skip, ordered, shown } = {},
) => ({
  kind: "cards",
  player,
  title,
  options,
  min,
  max,
  skip: skip || "gameSkip",
  ...(ordered ? { ordered } : {}),
  ...(shown ? { shown } : {}),
});
const askChoice = (player, title, choices) => ({
  kind: "choice",
  player,
  title,
  choices,
});

const dannyThrough = (player) =>
  glamourOn(player, "invisibility") ||
  (["deadman-danny", "buffy"].includes(hero(player).id) &&
    cur[player] === "hero");

function trackSpaces() {
  return (game.tracks || []).map((track) => track.space);
}

const avoidsLoops = (player) => simulating || game.bot === player;

function railsFor(player, chooser = player) {
  return (
    chooser === player &&
    cur[player] === "hero" &&
    hero(player)?.id === "john-henry"
  );
}

function stepOptions(
  player,
  through = false,
  left = 1,
  rails = false,
  origin = null,
) {
  through = through || dannyThrough(player);
  const hops = new Map();
  if (isPinned(player)) return hops;
  const traps = enemyTraps(player);
  const start = origin || spaceOf(player);
  const self = spacesNow(player);
  const tiny = isSmall(player, cur[player]);
  const nimble = !tiny && nimbleMover === player && cur[player] === "hero";
  const foes =
    through || tiny
      ? []
      : nimble
        ? fightersOf(other(player))
            .filter((fighter) => fighter === "hero")
            .map((fighter) => fighterSpace(other(player), fighter))
        : occupiedBy(other(player));
  const busy = tiny
    ? active.map.spaces
        .map((space) => space.id)
        .filter((id) => !self.includes(id) && !smallRoom(id))
    : occupied().filter((id) => !self.includes(id));
  const free = rails
    ? new Set(trackSpaces())
    : nimble
      ? new Set(kidSpaces().filter((id) => !self.includes(id)))
      : null;
  const queue = origin ? [origin] : [...seedsFrom(player, start)];
  const seen = new Map(queue.map((id) => [id, 0]));
  const large = isLarge(player, cur[player]);
  while (queue.length) {
    const current = queue.shift();
    const depth = seen.get(current);
    if (depth >= left) continue;
    for (const next of stepsFor(player, current)) {
      if (foes.includes(next)) continue;
      const cost = depth + (free?.has(next) ? 0 : 1);
      if (seen.has(next) && seen.get(next) <= cost) continue;
      if (
        large &&
        !busy.includes(next) &&
        !canSettle(
          player,
          next,
          current,
          self.includes(current) ? left - cost : 0,
        )
      )
        continue;
      seen.set(next, cost);
      if (busy.includes(next)) queue.push(next);
      else hops.set(next, cost);
    }
  }
  if (rails) hops.delete(start);
  return hops;
}

const TRACK_SUPPLY = 10;

function trackTargets(player) {
  const zones = zonesAt(player, "hero");
  if (!zones.length) return [];
  const taken = new Set(trackSpaces());
  return active.map.spaces
    .filter(
      (space) =>
        !taken.has(space.id) &&
        space.zones.some((zone) => zones.includes(zone)),
    )
    .map((space) => space.id);
}

function* hellboyStart(me) {
  const anung = anungOn(me);
  if (pl(me).form !== (anung ? "anung" : "detective")) {
    pl(me).form = anung ? "anung" : "detective";
    log(anung ? "logFormAnung" : "logFormDetective", { player: me });
  }
  if (anung) {
    if (!pl(me).hand.length) return;
    activeCard = "Anung Un Rama";
    const [id] = yield askCards(me, "promptAnungDiscard", pl(me).hand, {
      min: 1,
      max: 1,
    });
    const pick = pl(me).hand.includes(id) ? id : pl(me).hand[0];
    const steps = (yield* rollBoost(me, pick)) || 0;
    voluntaryDiscard = true;
    discardFromHand(me, pick);
    voluntaryDiscard = false;
    activeCard = null;
    if (steps > 0) {
      cur[me] = "hero";
      yield* walk(me, me, steps, "promptMoveSpace", { fighter: "hero" });
    }
    return;
  }
  if (
    pl(me).space === homeOf(other(me)) &&
    pl(me).deck.length > 0 &&
    (yield askConfirm(me, "promptDetectiveDraw"))
  ) {
    activeCard = "Occult Detective";
    draw(me, 2);
    activeCard = null;
  }
}

const FOOT_SUPPLY = 24;
const footOf = (player) => pl(player)?.foot || [];
const isShredder = (player) => hero(player)?.id === "shredder";
const pathById = (id) =>
  (active.map.paths || []).find((path) => path.id === id);
const pathKeyOf = (a, b) => [a, b].sort().join("|");

function footNextTo(spaces, owner) {
  return footOf(owner).filter((id) => {
    const path = pathById(id);
    return path && (spaces.includes(path.a) || spaces.includes(path.b));
  }).length;
}

const footAround = (space, owner) => footNextTo([space], owner);

function freePaths() {
  const taken = new Set([...footOf("p1"), ...footOf("p2")]);
  return (active.map.paths || [])
    .filter((path) => !taken.has(path.id))
    .map((path) => path.id);
}

function footSpotsNear(owner) {
  const spaces = fightersOf(owner).flatMap((fighter) =>
    spacesOf(owner, fighter),
  );
  return freePaths().filter((id) => {
    const path = pathById(id);
    return spaces.includes(path.a) || spaces.includes(path.b);
  });
}

function* deployFoot(owner, count, anywhere) {
  for (let index = 0; index < count; index += 1) {
    if (footOf(owner).length >= FOOT_SUPPLY) return;
    const options = anywhere ? freePaths() : footSpotsNear(owner);
    if (!options.length) return;
    const prompt = askSpace(owner, "promptFootDeploy", options);
    prompt.paths = true;
    prompt.required = true;
    const pick = yield prompt;
    const spot = options.includes(pick) ? pick : options[0];
    pl(owner).foot = [...footOf(owner), spot];
    log("logFootDeploy", {
      player: owner,
      n: FOOT_SUPPLY - footOf(owner).length,
    });
  }
}

function clearFoot(player, from, to, through) {
  const foe = other(player);
  if (!isShredder(foe) || !footOf(foe).length || cur[player] !== "hero") return;
  if (!from || !to || from === to) return;
  const route = [from, ...pathBetween(player, from, to, through), to];
  const crossed = new Set();
  for (let index = 1; index < route.length; index += 1) {
    crossed.add(pathKeyOf(route[index - 1], route[index]));
  }
  const removed = footOf(foe).filter((id) => crossed.has(id));
  if (!removed.length) return;
  pl(foe).foot = footOf(foe).filter((id) => !crossed.has(id));
  log("logFootRemove", { player, n: removed.length });
}

function* planDiscard(me) {
  if (pl(me).planTurn !== game.turnNo) return;
  pl(me).planTurn = null;
  if (pl(me).schemedTurn === game.turnNo) return;
  const hand = [...pl(me).hand];
  const count = Math.min(2, hand.length);
  if (!count) return;
  activeCard = "All According to Plan";
  const ids =
    hand.length <= count
      ? hand
      : yield askCards(me, "promptPlanDiscard", hand, {
          min: count,
          max: count,
        });
  for (const id of ids.slice(0, count)) discardFromHand(me, id);
  activeCard = null;
}

function* summonTrack(player) {
  const targets = trackTargets(player);
  if (!targets.length) return;
  activeCard = hero(player).passive.name;
  const mine = (game.tracks || []).filter((track) => track.owner === player);
  if (mine.length >= TRACK_SUPPLY) {
    const prompt = askSpace(
      player,
      "promptTrackRemove",
      mine.map((track) => track.space),
    );
    prompt.danger = true;
    prompt.required = true;
    const space = yield prompt;
    const pick = mine.find((track) => track.space === space) || mine[0];
    game.tracks = game.tracks.filter((track) => track !== pick);
    log("logTrackRemove", { player });
  }
  const options = trackTargets(player);
  if (options.length) {
    const prompt = askSpace(player, "promptTrackPlace", options);
    prompt.required = true;
    const space = yield prompt;
    const spot = options.includes(space) ? space : options[0];
    game.tracks = [...(game.tracks || []), { owner: player, space: spot }];
    log("logTrackPlace", {
      player,
      n: TRACK_SUPPLY - game.tracks.filter((t) => t.owner === player).length,
    });
  }
  activeCard = null;
}

function isDangerPath(a, b) {
  return (active.map.danger || []).includes([a, b].sort().join("|"));
}

function hopRoute(player, from, to, through) {
  if (!from || !to || from === to) return [];
  through = through || dannyThrough(player);
  const foes = through ? [] : occupiedBy(other(player));
  const busy = occupied();
  const seeds = seedsFrom(player, from);
  const best = new Map(seeds.map((id) => [id, { cost: 0, route: [id] }]));
  let layer = [...seeds];
  while (layer.length && !best.has(to)) {
    const next = new Map();
    for (const node of layer) {
      const { cost, route } = best.get(node);
      for (const id of stepsFor(player, node)) {
        if (best.has(id) || foes.includes(id)) continue;
        if (id !== to && !busy.includes(id)) continue;
        const total = cost + (isDangerPath(node, id) ? 1 : 0);
        if (next.has(id) && next.get(id).cost <= total) continue;
        next.set(id, { cost: total, route: [...route, id] });
      }
    }
    for (const [id, entry] of next) best.set(id, entry);
    layer = [...next.keys()];
  }
  return best.get(to)?.route || [];
}

const burnRoute = (player, from, to) => [
  from,
  ...burnPath(player, from, to),
  to,
];

function dangerAhead(player, route) {
  if (!active.map.danger?.length) return false;
  if (turnFlags.scorched?.[player]?.includes(cur[player])) return false;
  return route.some((id, i) => i > 0 && isDangerPath(route[i - 1], id));
}

function crossDanger(player, route) {
  if (game.phase !== "play" || !dangerAhead(player, route)) return;
  const fighter = cur[player];
  if (!turnFlags.scorched) turnFlags.scorched = { p1: [], p2: [] };
  turnFlags.scorched[player].push(fighter);
  log("logDangerPath", {
    player,
    who: fighterName(player, fighter),
  });
  const at = route.findIndex(
    (id, i) => i > 0 && isDangerPath(route[i - 1], id),
  );
  fx("danger", player, {
    fighter,
    from: route[at - 1],
    to: route[at],
    space: fighterSpace(player, fighter),
  });
  const kid = fighter === "hero" ? null : kidOf(player, fighter);
  const small = kid?.small;
  if (small) kid.small = false;
  const saved = activeCard;
  activeCard = active.map.name;
  damage(player, 1, fighter);
  activeCard = saved;
  if (small) kid.small = small;
}

function dangerOptions(player, options, routeTo) {
  if (!active.map.danger?.length) return undefined;
  return options.filter((id) => dangerAhead(player, routeTo(id)));
}

function notePaths(player, from, to, through) {
  if (hero(player)?.id !== "john-henry" || cur[player] !== "hero") return;
  if (!from || !to || from === to) return;
  const route = [from, ...pathBetween(player, from, to, through), to];
  if (!turnFlags.paths) turnFlags.paths = { p1: [], p2: [] };
  const list = turnFlags.paths[player];
  for (let i = 1; i < route.length; i += 1) {
    const key = [route[i - 1], route[i]].sort().join("|");
    if (!list.includes(key)) list.push(key);
  }
  pl(player).paths = list.length;
}

function trailBetween(player, from, to, through) {
  if (!from || !to || from === to) return [];
  const foes = occupiedBy(other(player));
  const blocked = through || dannyThrough(player) ? [] : foes;
  const busy = occupied();
  const seeds = seedsFrom(player, from);
  const best = new Map(seeds.map((id) => [id, { hits: 0, route: [id] }]));
  let layer = [...seeds];
  while (layer.length && !best.has(to)) {
    const next = new Map();
    for (const node of layer) {
      const { hits, route } = best.get(node);
      for (const id of stepsFor(player, node)) {
        if (best.has(id) || blocked.includes(id)) continue;
        if (id !== to && !busy.includes(id)) continue;
        const total = hits + (foes.includes(id) ? 1 : 0);
        if (next.has(id) && next.get(id).hits >= total) continue;
        next.set(id, { hits: total, route: [...route, id] });
      }
    }
    for (const [id, entry] of next) best.set(id, entry);
    layer = [...next.keys()];
  }
  const route = best.get(to)?.route;
  if (!route) return pathBetween(player, from, to, through);
  return route.slice(1, -1);
}

function pathBetween(player, from, to, through) {
  through = through || dannyThrough(player);
  const foes = through ? [] : occupiedBy(other(player));
  const queue = [...seedsFrom(player, from)];
  const parent = new Map(queue.map((id) => [id, null]));
  while (queue.length && !parent.has(to)) {
    const node = queue.shift();
    for (const next of stepsFor(player, node)) {
      if (foes.includes(next) || parent.has(next)) continue;
      parent.set(next, node);
      queue.push(next);
    }
  }
  const path = [];
  let node = parent.get(to);
  while (node && node !== from) {
    path.unshift(node);
    node = parent.get(node);
  }
  return path;
}

function burnPath(player, from, to) {
  const foes = occupiedBy(other(player));
  const queue = [...seedsFrom(player, from)];
  const dist = new Map(queue.map((id) => [id, 0]));
  const score = new Map(queue.map((id) => [id, 0]));
  const parent = new Map(queue.map((id) => [id, null]));
  while (queue.length) {
    const node = queue.shift();
    for (const next of stepsFor(player, node)) {
      const gain = next !== to && foes.includes(next) ? 1 : 0;
      const value = score.get(node) + gain;
      if (!dist.has(next)) {
        dist.set(next, dist.get(node) + 1);
        score.set(next, value);
        parent.set(next, node);
        queue.push(next);
      } else if (
        dist.get(next) === dist.get(node) + 1 &&
        value > score.get(next)
      ) {
        score.set(next, value);
        parent.set(next, node);
      }
    }
  }
  const path = [];
  let node = parent.get(to);
  while (node && node !== from) {
    path.unshift(node);
    node = parent.get(node);
  }
  return path;
}

function throughWaypoints(player, left, from) {
  const foes = occupiedBy(other(player));
  const found = new Map();
  if (!foes.length) return found;
  const queue = [...seedsFrom(player, from)];
  const seen = new Map(queue.map((id) => [id, 0]));
  while (queue.length) {
    const current = queue.shift();
    const depth = seen.get(current);
    if (depth >= left - 1) continue;
    for (const next of stepsFor(player, current)) {
      const cost = depth + 1;
      if (seen.has(next) && seen.get(next) <= cost) continue;
      seen.set(next, cost);
      if (foes.includes(next)) {
        const beyond = stepOptions(player, true, left - cost, false, next);
        for (const id of spacesNow(player)) beyond.delete(id);
        if (beyond.size && !found.has(next)) found.set(next, cost);
      }
      queue.push(next);
    }
  }
  return found;
}

function placeInsight(player, spaceId) {
  const state = pl(player);
  if (!state?.insight || !spaceId || game.phase !== "play") return false;
  if (state.insight.length >= 5) return false;
  state.insight.push(spaceId);
  log("logInsight", { player, n: 5 - state.insight.length });
  return true;
}

function clearInsight(player) {
  const state = pl(player);
  if (!state?.insight?.length) return 0;
  const n = state.insight.length;
  state.insight = [];
  log("logInsightClear", { player, n });
  return n;
}

let nimbleMover = null;

function* nimbleWalk(player, steps) {
  if (cur[player] !== "hero") return;
  nimbleMover = player;
  yield* walk(player, player, steps, "promptMoveSpace", { fighter: "hero" });
  nimbleMover = null;
}

function* walk(chooser, player, steps, title, options = {}) {
  const startSpace = spaceOf(player);
  const mover = options.fighter || cur[player];
  yield* walkSteps(chooser, player, steps, title, options);
  if (
    pl(player)?.insight &&
    fightersOf(player).includes(mover) &&
    fighterSpace(player, mover) !== startSpace
  ) {
    placeInsight(player, fighterSpace(player, mover));
  }
}

function markMover(prompt, player, at, left, extra) {
  prompt.mover = player;
  prompt.actor = cur[player];
  prompt.at = at;
  prompt.left = left;
  if (extra.through) prompt.through = true;
  if (extra.rails) prompt.rails = true;
  if (extra.stepwise || nimbleMover === player) prompt.stepwise = true;
}

function exactSteps(player, at, left, seen) {
  const busy = occupied();
  const finishes = (node, rest, trail) => {
    if (rest === 0) return !busy.includes(node);
    return stepsFor(player, node).some(
      (next) =>
        !trail.includes(next) && finishes(next, rest - 1, [...trail, next]),
    );
  };
  if (left <= 0) return [];
  return stepsFor(player, at).filter(
    (next) => !seen.includes(next) && finishes(next, left - 1, [...seen, next]),
  );
}

function* walkExact(player, fighter, steps, title) {
  cur[player] = fighter;
  if (isPinned(player) || !spaceOf(player)) return;
  trapStopped = false;
  let at = spaceOf(player);
  const walked = [at];
  for (let left = steps; left > 0; left -= 1) {
    const options = exactSteps(player, at, left, walked);
    if (!options.length) return;
    const prompt = askSpace(player, title, options);
    prompt.fighter = fighter;
    prompt.required = true;
    prompt.exact = true;
    prompt.walked = [...walked];
    prompt.hazard = dangerOptions(player, options, (id) => [at, id]);
    markMover(prompt, player, at, left, {});
    const answer = yield prompt;
    const space = options.includes(answer) ? answer : options[0];
    const passing = occupied().includes(space);
    if (passing && enemyTraps(player).includes(space)) hitTrap(player, space);
    if (game.phase !== "play" || actorGone(player)) return;
    if (!passing) place(player, space);
    if (!actorGone(player)) crossDanger(player, [at, space]);
    if (game.phase !== "play" || actorGone(player)) return;
    at = space;
    walked.push(space);
    if (trapStopped && !passing) {
      trapStopped = false;
      return;
    }
  }
}

function movePlan(prompt) {
  if (!prompt?.mover || !prompt.left || prompt.stepwise) return null;
  const { mover, actor, at, left, exact } = prompt;
  if (isLarge(mover, actor)) return null;
  const here = (fn) => withFighter(mover, actor, fn);
  const line = (a, b) =>
    exact ? [a, b] : hopRoute(mover, a, b, prompt.through);
  const cache = new Map();
  const edges = (node, rest) => {
    if (rest <= 0) return [];
    const key = `${node}|${rest}`;
    if (cache.has(key)) return cache.get(key);
    const stopped = node !== at && enemyTraps(mover).includes(node);
    const hops = stopped
      ? new Map()
      : stepOptions(mover, prompt.through, rest, prompt.rails, node);
    const list = [...hops].map(([id, cost]) => {
      const via = line(node, id);
      return { id, cost, via, risky: dangerAhead(mover, via) };
    });
    cache.set(key, list);
    return list;
  };
  const next = (path) =>
    here(() => {
      const last = path.at(-1);
      if (exact) {
        const seen = [...(prompt.walked || [at]), ...path.slice(1)];
        return exactSteps(mover, last, left - path.length + 1, seen).map(
          (id) => ({ id, cost: 1, via: [last, id], risky: false }),
        );
      }
      let rest = left;
      for (let i = 1; i < path.length; i += 1) {
        const edge = edges(path[i - 1], rest).find(
          (item) => item.id === path[i],
        );
        rest -= edge?.cost ?? 1;
      }
      const list = edges(last, rest);
      return path.length === 1
        ? list.filter((item) => prompt.options.includes(item.id))
        : list;
    });
  const routes = {};
  const costs = {};
  const risky = [];
  if (exact) {
    const dig = (path) => {
      if (path.length === left + 1) {
        routes[path.at(-1)] ??= path;
        costs[path.at(-1)] = left;
        return;
      }
      for (const edge of next(path)) dig([...path, edge.id]);
    };
    dig([at]);
  } else {
    here(() => {
      for (const careful of [true, false]) {
        const best = new Map([[at, { cost: 0, path: [at] }]]);
        const queue = [at];
        while (queue.length) {
          queue.sort((a, b) => best.get(a).cost - best.get(b).cost);
          const node = queue.shift();
          const { cost, path } = best.get(node);
          for (const edge of edges(node, left - cost)) {
            if (careful && edge.risky) continue;
            if (path.length === 1 && !prompt.options.includes(edge.id))
              continue;
            const total = cost + edge.cost;
            if (best.has(edge.id) && best.get(edge.id).cost <= total) continue;
            best.set(edge.id, { cost: total, path: [...path, edge.id] });
            queue.push(edge.id);
          }
        }
        for (const [id, found] of best) {
          if (id === at || routes[id]) continue;
          routes[id] = found.path;
          costs[id] = found.cost;
          if (!careful) risky.push(id);
        }
      }
    });
  }
  return {
    mover,
    actor,
    from: at,
    left,
    exact: Boolean(exact),
    routes,
    costs,
    risky,
    next,
    line: (path) =>
      here(() =>
        path.flatMap((id, i) => (i ? line(path[i - 1], id).slice(1) : [id])),
      ),
  };
}

function* walkSteps(
  chooser,
  player,
  steps,
  title,
  { through = false, fighter, trail, rails = false } = {},
) {
  let left = steps;
  if (actorGone(player) && (!fighter || fighter === cur[player])) return;
  if (!active.spaceById.get(spaceOf(player))) return;
  if (chooser !== player && hexBlocks(player)) return;
  trapStopped = false;
  const onRails = rails || railsFor(player, chooser);
  const visited = new Set([spaceOf(player)]);
  const passing = Boolean(through && trail && !onRails);
  let at = spaceOf(player);
  let midway = false;
  while (left > 0 && game.phase === "play") {
    const hops = stepOptions(
      player,
      through,
      left,
      onRails,
      midway ? at : null,
    );
    if ((onRails && avoidsLoops(chooser)) || nimbleMover === player) {
      for (const id of visited) hops.delete(id);
    }
    const ways = passing ? throughWaypoints(player, left, at) : new Map();
    for (const id of ways.keys()) hops.delete(id);
    if (!hops.size && !ways.size) break;
    const prompt = askSpace(chooser, title, [...hops.keys(), ...ways.keys()]);
    prompt.left = left;
    prompt.costs = Object.fromEntries([...hops, ...ways]);
    markMover(prompt, player, at, left, {
      through,
      rails: onRails,
      stepwise: midway || ways.size > 0,
    });
    const crossing = !midway && astride(player);
    if (midway || crossing) prompt.required = true;
    prompt.transit = transitOf(player, hops);
    if (fighter) prompt.fighter = fighter;
    prompt.hazard = dangerOptions(player, prompt.options, (id) =>
      hopRoute(player, at, id, through),
    );
    let space = yield prompt;
    if (!space && (midway || crossing)) space = [...hops.keys()][0] || null;
    if (!space) break;
    if (ways.has(space)) {
      if (trail) {
        trail.push(...trailBetween(player, at, space, through), space);
      }
      left -= ways.get(space);
      crossDanger(player, hopRoute(player, at, space, through));
      if (game.phase !== "play" || actorGone(player)) return;
      at = space;
      midway = true;
      continue;
    }
    if (!hops.has(space)) break;
    if (trail) trail.push(...trailBetween(player, at, space, through));
    const fromSpace = spaceOf(player);
    for (const id of passedSpaces(player, at, space, through)) {
      if (!enemyTraps(player).includes(id)) continue;
      hitTrap(player, id);
      if (game.phase !== "play" || actorGone(player)) return;
    }
    const end = midway
      ? null
      : yield* leaveFrom(chooser, player, space, false, left);
    const route = end ? [end, space] : hopRoute(player, at, space, through);
    place(player, space, end);
    if (!actorGone(player)) crossDanger(player, route);
    if (game.phase !== "play" || actorGone(player)) return;
    if (chooser === player) notePaths(player, fromSpace, space, through);
    visited.add(space);
    left -= hops.get(space);
    at = space;
    midway = false;
    if (trapStopped) {
      trapStopped = false;
      break;
    }
  }
  leavePin(chooser, player);
}

const suitOf = (player) =>
  hero(player).id === "black-panther" ? pl(player).suit || [] : [];

const boostPool = (player) =>
  [...pl(player).hand, ...suitOf(player)].filter((id) => getCard(id).boost > 0);

function spendBoostCard(player, cardId) {
  const suit = pl(player).suit || [];
  const index = suit.indexOf(cardId);
  if (index !== -1 && !pl(player).hand.includes(cardId)) {
    suit.splice(index, 1);
    pl(player).discard.push(cardId);
    log("logDiscard", { player, card: getCard(cardId).name, cardId });
    return getCard(cardId);
  }
  return discardFromHand(player, cardId);
}

function afterBoost(player) {
  if (hero(player).id === "black-panther") draw(player, 1);
}

function* boostedWith(player, card, combat = null) {
  const effect = cardEffects[card.key];
  if (!effect?.boosted || game.phase !== "play") return;
  const outer = currentNote;
  beginAnnounce(player, card, "boosted");
  const savedCard = activeCard;
  activeCard = card.name;
  yield* effect.boosted(context(player, card, combat));
  activeCard = savedCard;
  endAnnounce();
  currentNote = outer;
  game.announce = outer;
}

function* offerBoost(player, combat) {
  const card = combat.cards[player];
  if (!card || game.phase !== "play" || !boostPool(player).length) return;
  const ids = yield askCards(player, "promptBoost", boostPool(player), {
    min: 0,
    max: 1,
    skip: "gameSkipBoost",
  });
  if (!ids.length) return;
  const boostCard = spendBoostCard(player, ids[0]);
  if (!boostCard) return;
  combat.boosts[player] += yield* boostValue(player, boostCard);
  combat.boostCardIds[player] = boostCard.id;
  combat.boostLists[player].push(boostCard.id);
  game.combat.boost[player] = true;
  afterBoost(player);
  yield* boostedWith(player, boostCard, combat);
}

const anySpaces = () =>
  active.map.spaces
    .map((space) => space.id)
    .filter((id) => !occupied().includes(id));

function* damageAny(player, amount, title = "promptDamageAny") {
  const targets = [];
  for (const owner of ["p1", "p2"]) {
    for (const fighter of fightersOf(owner)) {
      if (fighter !== "hero" && kidOf(owner, fighter)?.down) continue;
      targets.push({ owner, fighter, space: fighterSpace(owner, fighter) });
    }
  }
  if (!targets.length) return;
  const space = yield askSpace(
    player,
    title,
    targets.map((target) => target.space),
  );
  const target = targets.find((item) => item.space === space);
  if (target) damage(target.owner, amount, target.fighter);
}

const swapKid = (player) =>
  pl(player).sidekicks.find((item) => !item.down && item.hp > 0);

const canSwapWithSidekick = (player) => Boolean(swapKid(player));

function swapWithSidekick(player, combat) {
  const kid = swapKid(player);
  if (!kid) return false;
  if (isPinnedFighter(player, "hero") || isPinnedFighter(player, kid.id)) {
    return false;
  }
  const heroSpace = pl(player).space;
  pl(player).space = kid.space;
  kid.space = heroSpace;
  const next = cur[player] === "hero" ? kid.id : "hero";
  cur[player] = next;
  combat.fighters[player] = next;
  game.combat.fighters[player] = next;
  log("logSmokeSwap", { player });
  return true;
}

function* swapPlayedCard(player, combat) {
  const old = combat.cards[player];
  if (!old || game.phase !== "play") return;
  const attacking = combat.attacker === player;
  const fighter = combat.fighters[player];
  const options = pl(player).hand.filter((id) => {
    const card = getCard(id);
    return attacking
      ? attackPlayable(player, card, fighter) &&
          attackReaches(player, card, combat)
      : canDefendWith(card, player) && allowedFor(card, fighter, player);
  });
  if (!options.length) return;
  const ok = yield askConfirm(player, "promptSleightReturn");
  if (!ok) return;
  const outer = currentNote;
  const ids = yield askCards(
    player,
    attacking ? "promptAttackCard" : "promptDefenseCard",
    options,
    { min: 1, max: 1 },
  );
  if (!ids.length) return;
  const card = getCard(ids[0]);
  pl(player).hand.splice(pl(player).hand.indexOf(card.id), 1);
  pl(player).hand.push(old.id);
  combat.cards[player] = card;
  combat.canceled[player] = false;
  game.combat.cardIds[player] = card.id;
  game.combat.covers[player] = card.heroId;
  game.combat.shown[player] = card.id;
  log("logSleightReturn", {
    player,
    card: old.name,
    cardId: old.id,
    next: card.name,
    nextId: card.id,
  });
  yield* runEffect(player, card, "immediate", combat);
  currentNote = outer;
  game.announce = outer;
}

function returnFromDiscard(player, cardId) {
  const target = pl(player);
  const index = target.discard.lastIndexOf(cardId);
  if (index === -1) return false;
  target.discard.splice(index, 1);
  target.hand.push(cardId);
  log("logReturnCard", { player, card: getCard(cardId).name, cardId });
  return true;
}

function rescueFighter(player, hp) {
  const pending = game.combat?.pending;
  if (!pending?.[player]) return false;
  const fighter = game.combat.fighters[player];
  if (fighter === "hero") {
    pl(player).hp = Math.min(hp, pl(player).maxHp);
  } else {
    const kid = kidOf(player, fighter);
    kid.hp = Math.min(hp, kid.maxHp);
    kid.down = false;
  }
  pending[player] = false;
  log("logRescue", { player, n: hp });
  return true;
}

function* moveOne(player, steps) {
  const saved = cur[player];
  const fighter = yield* chooseMover(
    player,
    [...fightersOf(player)],
    () => stepOptions(player, false, steps).size > 0,
  );
  if (fighter) {
    cur[player] = fighter;
    yield* walk(
      player,
      player,
      steps,
      fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
      { fighter },
    );
  }
  cur[player] = saved;
}

function storeInSuit(player, from, count) {
  const target = pl(player);
  if (!target.suit) target.suit = [];
  for (let i = 0; i < count && pl(from).deck.length; i++) {
    const id = pl(from).deck.shift();
    target.suit.push(id);
    noteReveal(from, id);
    log("logSuitStore", { player, card: getCard(id).name, cardId: id });
  }
}

function isFlanked(player, fighter) {
  const links = linksAt(player, fighter);
  const foe = other(player);
  return (
    fightersOf(foe).filter((item) => standsIn(links, foe, item)).length >= 2
  );
}

function masterStrategist(player, fighter) {
  return (
    hero(player).id === "oda-nobunaga" &&
    fighter !== "hero" &&
    pl(player).hp > 0 &&
    sameZone(player, "hero", fighter)
  );
}

function* swapWithAdjacentFriend(player, combat) {
  const links = linksAt(player, cur[player]);
  if (isPinned(player)) return false;
  const friends = fightersOf(player).filter(
    (fighter) =>
      fighter !== cur[player] &&
      !isPinnedFighter(player, fighter) &&
      standsIn(links, player, fighter),
  );
  if (!friends.length || game.phase !== "play") return false;
  const ok = yield askConfirm(player, "promptSpringSwap");
  if (!ok) return false;
  let friend = friends[0];
  if (friends.length > 1) {
    const space = yield askSpace(
      player,
      "promptSpringPick",
      friends.map((fighter) => fighterSpace(player, fighter)),
    );
    friend =
      friends.find((fighter) => fighterSpace(player, fighter) === space) ||
      friend;
  }
  const mine = cur[player];
  const mineSpace = fighterSpace(player, mine);
  setSpace(player, mine, fighterSpace(player, friend));
  setSpace(player, friend, mineSpace);
  cur[player] = friend;
  combat.fighters[player] = friend;
  game.combat.fighters[player] = friend;
  log("logSpringSwap", { player });
  return true;
}

function* forceFoeCard(me, combat) {
  const foe = other(me);
  const old = combat.cards[foe];
  if (!old || game.phase !== "play") return;
  const fighter = combat.fighters[foe];
  pl(foe).hand.push(old.id);
  const options = pl(foe).hand.filter(
    (id) =>
      attackPlayable(foe, getCard(id), fighter) &&
      attackReaches(foe, getCard(id), combat),
  );
  const outer = currentNote;
  const hand = [...pl(foe).hand];
  let ids = [];
  if (options.length) {
    ids = yield askCards(me, "promptDoMyBidding", options, {
      min: 1,
      max: 1,
      shown: hand,
    });
  } else {
    yield askCards(me, "promptLookHand", hand, {
      min: 0,
      max: 0,
      skip: "gameLookDone",
    });
  }
  const card = getCard(ids[0] || old.id);
  pl(foe).hand.splice(pl(foe).hand.indexOf(card.id), 1);
  combat.cards[foe] = card;
  combat.canceled[foe] = false;
  game.combat.cardIds[foe] = card.id;
  game.combat.covers[foe] = card.heroId;
  game.combat.shown[foe] = card.id;
  log("logBidding", {
    player: me,
    card: old.name,
    cardId: old.id,
    next: card.name,
    nextId: card.id,
  });
  yield* runEffect(foe, card, "immediate", combat);
  currentNote = outer;
  game.announce = outer;
}

function sidekicksNearFighter(player, owner, fighter) {
  const zones = zonesAt(owner, fighter);
  return sidekicksOf(player).filter((item) =>
    zonesAt(player, item).some((zone) => zones.includes(zone)),
  ).length;
}

function fightersInHeroZone(player, who = "hero") {
  const zones = zonesAt(player, who);
  const found = [];
  for (const owner of ["p1", "p2"]) {
    for (const fighter of fightersOf(owner)) {
      if (owner === player && fighter === who) continue;
      const near = zonesAt(owner, fighter).some((zone) => zones.includes(zone));
      if (near) found.push({ owner, fighter });
    }
  }
  return found;
}

function* swapWithHeroFighter(player, combat) {
  if (cur[player] === "hero" || pl(player).hp <= 0 || game.phase !== "play") {
    return false;
  }
  if (isPinned(player) || isPinnedFighter(player, "hero")) return false;
  const ok = yield askConfirm(player, "promptSwapLuke");
  if (!ok) return false;
  const mine = cur[player];
  const mineSpace = fighterSpace(player, mine);
  setSpace(player, mine, fighterSpace(player, "hero"));
  setSpace(player, "hero", mineSpace);
  cur[player] = "hero";
  combat.fighters[player] = "hero";
  game.combat.fighters[player] = "hero";
  log("logSpringSwap", { player });
  return true;
}

function nearestFoeAdjacentSpaces(player) {
  const start = spacesOf(player, "hero");
  const foe = other(player);
  const foeSpaces = fightersOf(foe).flatMap((fighter) =>
    spacesOf(foe, fighter),
  );
  const dist = new Map(start.map((id) => [id, 0]));
  const queue = [...start];
  while (queue.length) {
    const node = queue.shift();
    for (const next of active.spaceById.get(node).links) {
      if (dist.has(next)) continue;
      dist.set(next, dist.get(node) + 1);
      queue.push(next);
    }
  }
  let best = Infinity;
  for (const space of foeSpaces)
    best = Math.min(best, dist.get(space) ?? Infinity);
  if (best === Infinity) return [];
  const busy = occupied();
  const found = new Set();
  for (const space of foeSpaces.filter((item) => dist.get(item) === best)) {
    const links = active.spaceById.get(space).links;
    if (links.some((id) => start.includes(id))) return [];
    for (const next of links) if (!busy.includes(next)) found.add(next);
  }
  return [...found];
}

function sameZone(player, fighterA, fighterB) {
  const a = zonesAt(player, fighterA);
  const b = zonesAt(player, fighterB);
  return a.some((zone) => b.includes(zone));
}

const api = {
  footAround,
  footDeployed: (owner) => footOf(owner).length,
  deployFoot,
  footSpaces: (owner) =>
    footOf(owner).flatMap((id) => {
      const path = pathById(id);
      return path ? [path.a, path.b] : [];
    }),
  planDiscardNext: (player) => {
    pl(player).planTurn = game.turnNo;
  },
  shredderKid: (player) => {
    const state = pl(player);
    return (
      state.sidekicks.find((kid) => !isTokenKid(kid)) ||
      (state.fallen || []).find((kid) => !isTokenKid(kid)) ||
      null
    );
  },
  spacesNearest: (player, from) => {
    const busy = occupied();
    const free = active.map.spaces
      .map((space) => space.id)
      .filter((id) => !busy.includes(id));
    if (!free.length) return [];
    const gap = (id) => active.distances.get(from).get(id) ?? 99;
    const best = Math.min(...free.map(gap));
    return free.filter((id) => gap(id) === best);
  },
  fightersNear: (space) => {
    const out = [];
    for (const owner of ["p1", "p2"]) {
      for (const fighter of fightersOf(owner)) {
        if (gapBetween([space], spacesOf(owner, fighter)) === 1)
          out.push({ owner, fighter });
      }
    }
    return out;
  },
  linked: (a, b) => active.distances.get(a).get(b) === 1,
  fightersInHeroZone,
  whichAt,
  fighterPortrait,
  isSmall,
  smallNear,
  smallInZone,
  squirrelsNearFighter: (owner, fighter) => smallNear(spacesOf(owner, fighter)),
  squirrelsInFighterZone: (owner, fighter) =>
    smallInZone(zonesAt(owner, fighter)),
  squirrelSpaces,
  squirrelsLeft,
  summonSquirrel,
  nimbleWalk,
  moveSquirrels,
  hasRegularAction: () => regularActions() > 0,
  spendRegularAction: () => {
    if (regularActions() <= 0) return false;
    spendAction();
    return true;
  },
  swapWithHeroFighter,
  nearestFoeAdjacentSpaces,
  linksOf: (owner, fighter) => linksAt(owner, fighter),
  forceFoeCard,
  sidekicksNearFighter,
  freeSpacesAdjacentTo: (owner, fighter) => {
    const busy = occupied();
    return linksAt(owner, fighter).filter((id) => !busy.includes(id));
  },
  adjacentFightersTo: (player) => adjacentFightersOf(player),
  isFlanked,
  swapWithAdjacentFriend,
  fightersOf: (player) => fightersOf(player),
  storeInSuit,
  sameZone,
  hero,
  log,
  draw,
  drawUntil,
  damage,
  heal,
  healFriendly,
  sidekickAdjacent,
  adjacentToFoe,
  adjacentSidekicks,
  sidekicksOf,
  foeFightersInZone,
  adjacentFightersOf,
  otherFriendAdjacentToFoe,
  summonSpaces,
  summon,
  moveAll,
  ransom,
  stealCoin,
  payCoin,
  fighterName,
  startSpaces: () => Object.values(active.map.starts),
  occupiedSpaces: () => occupied(),
  spaceOf,
  fighterSpace,
  cardBoost: (id) => readBoost(id),
  rollDoom,
  rollBoost,
  activateMachine,
  machineCount,
  canActivateMachine: (player) =>
    Number.isInteger(pl(player).machines) &&
    pl(player).machines < MACHINE_COUNT,
  handToBottom: (player, count) => {
    const target = pl(player);
    let n = 0;
    while (n < count && target.hand.length) {
      const index = Math.floor(rand() * target.hand.length);
      target.deck.push(...target.hand.splice(index, 1));
      n += 1;
    }
    if (n) log("logHandBottom", { player, n });
  },
  cardType: (id) => getCard(id)?.type || null,
  cardValue: (id) => {
    const card = getCard(id);
    return card.type === "scheme" ? null : card.value;
  },
  putOnDeckTop: (player, id) => {
    const target = pl(player);
    target.hand.splice(target.hand.indexOf(id), 1);
    target.deck.unshift(id);
    log("logRevealTop", { player, card: getCard(id).name, cardId: id });
  },
  shuffleHandIntoDeck: (player) => {
    const target = pl(player);
    const n = target.hand.length;
    target.deck = shuffle([...target.deck, ...target.hand]);
    target.hand = [];
    log("logShuffleHand", { player, n });
  },
  fighterOf: (player) => cur[player],
  shuffleDeck: (player) => {
    pl(player).deck = shuffle(pl(player).deck);
    log("logShuffleDeck", { player });
  },
  mistsReplace,
  place,
  reach,
  walk,
  zoneSpaces,
  shared,
  adjacent,
  distance,
  zoneCount,
  discardFromHand,
  discardRandom,
  shuffleIntoDeck,
  spendAction,
  gainAction,
  askConfirm,
  askSpace,
  askCards,
  askCardsSecret: (...args) => ({ ...askCards(...args), secret: true }),
  askChoice,
  swapPlaces,
  adjacentSpaces,
  blockDraw: (player) => {
    turnFlags.noDraw[player] = true;
  },
  addAttackBonus: (player, n, cardId) => {
    turnFlags.attackBonus[player] += n;
    if (cardId) turnFlags.bonusSrc[player].push({ cardId, n, hero: false });
  },
  addHeroAttackBonus: (player, n, cardId) => {
    turnFlags.heroBonus[player] += n;
    if (cardId) turnFlags.bonusSrc[player].push({ cardId, n, hero: true });
  },
  cardsPlayed: (player) => turnFlags.played[player],
  pin: (player, fighter) => {
    turnFlags.pinned[player] = fighter || true;
  },
  endTurnNow: () => {
    game.actions = 0;
  },
  anySpaces,
  boostedWith,
  offerBoost,
  damageAny,
  gainAttackAction: (target) => gainAttackAction(target),
  fighterDefeated: (owner, fighter) => {
    if (fighter === "hero") return pl(owner).hp <= 0;
    const kid = kidOf(owner, fighter);
    return !kid || kid.down || kid.hp <= 0;
  },
  cardKind: (id) => getCard(id).kind,
  isHeroFighter,
  gadgetOf: (player) => game.gadget[player],
  setImmune: (player) => {
    if (game.combat) game.combat.immune[player] = true;
  },
  topCards: (player, count) => pl(player).deck.slice(0, count),
  reorderTop: (player, count, bottomId, order) => {
    const deck = pl(player).deck;
    deck.splice(0, count);
    deck.unshift(...order);
    if (bottomId) deck.push(bottomId);
  },
  logDeckArranged: (player, card, top, bottom) => {
    if (simulating) return;
    endAnnounce();
    beginAnnounce(player, card, "after");
    top.forEach((id, i) =>
      log("logDeductionTop", {
        player,
        card: getCard(id).name,
        cardId: id,
        n: i + 1,
      }),
    );
    if (bottom) {
      log("logDeductionBottom", {
        player,
        card: getCard(bottom).name,
        cardId: bottom,
      });
    }
  },
  discardOf: (player) => [...pl(player).discard],
  noteDiscard: (player, id) => noteReveal(player, id, "discard"),
  logRevealHand: (player, id) => {
    noteReveal(player, id);
    log("logRevealHand", { player, card: getCard(id).name, cardId: id });
  },
  logRevealOwn: (player, id) => {
    noteReveal(player, id);
    log("logRevealOwn", { player, card: getCard(id).name, cardId: id });
  },
  takeFromDiscard: (player, id) => {
    const target = pl(player);
    const index = target.discard.indexOf(id);
    if (index === -1) return;
    target.discard.splice(index, 1);
    target.hand.push(id);
    log("logAddToHand", { player, card: getCard(id).name, cardId: id });
  },
  foeFighterIds: (player) => fightersOf(other(player)),
  fightersInHeroZone: (player, who = "hero") =>
    fightersInHeroZone(player, who).map((item) => ({
      ...item,
      space: fighterSpace(item.owner, item.fighter),
    })),
  heroSpaceOf: (player) => fighterSpace(player, "hero"),
  actor: function* (c) {
    if (c.who) return c.who;
    const all = fightersOf(c.me);
    const eligible = c.card
      ? all.filter((fighter) => allowedFor(c.card, fighter, c.me))
      : all;
    const mine = eligible.length ? eligible : all;
    const native = !c.card || c.card.heroId === hero(c.me).id;
    if (native || !mine.length || mine.includes("hero") === false) {
      c.who = native ? "hero" : mine[0] || "hero";
      return c.who;
    }
    if (c.combat) {
      const fighter = c.combat.fighters[c.me];
      c.who = mine.includes(fighter) ? fighter : mine[0];
      return c.who;
    }
    const picked =
      mine.length === 1
        ? mine[0]
        : yield* pickFighter(c.me, "promptPickActor", mine);
    c.who = picked || mine[0];
    c.saved = cur[c.me];
    cur[c.me] = c.who;
    return c.who;
  },
  zoneSpaceIds: (player, fighter) => {
    const zones = zonesAt(player, fighter);
    return active.map.spaces
      .filter((space) => space.zones.some((zone) => zones.includes(zone)))
      .map((space) => space.id);
  },
  spaceLinks: (spaceId) => [...active.spaceById.get(spaceId).links],
  foeFightersIn: (player, spaceIds) =>
    fightersOf(other(player)).filter((fighter) =>
      standsIn(spaceIds, other(player), fighter),
    ),
  prophecyTake: (player, takeIds, restOrder) => {
    const deck = pl(player).deck;
    const count = Math.min(4, deck.length);
    deck.splice(0, count);
    deck.unshift(...restOrder);
    for (const id of takeIds) {
      pl(player).hand.push(id);
      log("logAddToHand", { player, card: getCard(id).name, cardId: id });
    }
  },
  peekTop: (player) => pl(player).deck[0] || null,
  topToBottom: (player) => {
    const deck = pl(player).deck;
    if (deck.length > 1) deck.push(deck.shift());
  },
  logCoilKeep: (player) => log("logCoilKeep", { player }),
  logLookFoeTop: (player, n) => log("logLookFoeTop", { player, n }),
  logLookOwnTop: (player, n) => log("logLookTop", { player, n }),
  logRevealTop: (player, id) => {
    noteReveal(player, id);
    log("logRevealTop", {
      player,
      card: getCard(id).name,
      cardId: id,
    });
  },
  setFighter: (player, fighter) => {
    cur[player] = fighter;
  },
  reviveSpaces: (player) => {
    const zones = zonesAt(player, "hero");
    const busy = occupied();
    return active.map.spaces
      .filter(
        (space) =>
          !busy.includes(space.id) &&
          space.zones.some((zone) => zones.includes(zone)),
      )
      .map((space) => space.id);
  },
  friends: (player) => fightersOf(player),
  fogSpaces: () => [...game.fog],
  allSpaces: () => active.map.spaces.map((space) => space.id),
  freeSpaces: () => {
    const busy = occupied();
    return active.map.spaces
      .map((space) => space.id)
      .filter((id) => !busy.includes(id));
  },
  heroOnFog: onFog,
  startedOnFog: (player) =>
    game.fog.includes(game.turnStarts?.[player]?.hero ?? null),
  foeFightersOnFog: (player) =>
    fightersOf(other(player)).filter((fighter) =>
      standsIn(game.fog, other(player), fighter),
    ),
  freeSpaces: () => {
    const busy = occupied();
    return active.map.spaces
      .map((space) => space.id)
      .filter((id) => !busy.includes(id));
  },
  moveFog,
  vanishLeshen: (player) => {
    pl(player).hidden = true;
    pl(player).vanishDraw = true;
    log("logLeshenVanish", { player });
  },
  hideHero: (player) => {
    pl(player).hidden = true;
    log("logVanish", { player });
  },
  isFirstAction: () => game.actions === ACTIONS_PER_TURN - 1,
  packNearFoe: (player) => {
    const links = linksNow(other(player));
    return fightersOf(player).filter((fighter) =>
      standsIn(links, player, fighter),
    ).length;
  },
  freeSpacesNearFoe: (player) =>
    adjacentSpaces(player).filter((id) => !occupied().includes(id)),
  zoneSpacesFor: (player, fighter) =>
    withFighter(player, fighter, () => zoneSpaces(player)),
  placeFighter: (player, fighter, spaceId) =>
    withFighter(player, fighter, () => place(player, spaceId)),
  hasDefeatedKid: (player) =>
    Boolean(
      pl(player).fallen?.some(isTokenKid) ||
      pl(player).sidekicks.some((kid) => kid.down && isTokenKid(kid)),
    ),
  changeSize: (player) => {
    const state = pl(player);
    if (hero(player).id !== "alice") return;
    state.size = state.size === "big" ? "small" : "big";
    log(state.size === "big" ? "logSizeBig" : "logSizeSmall", { player });
  },
  changeIdentity: (player) => changeIdentity(player),
  discardDeckCard: (player, id) => {
    const target = pl(player);
    const index = target.deck.indexOf(id);
    if (index === -1) return;
    target.deck.splice(index, 1);
    target.discard.push(id);
    log("logDiscard", { player, card: getCard(id).name, cardId: id });
  },
  tokenKids: (player) =>
    pl(player)
      .sidekicks.filter((kid) => !kid.down && kid.hp > 0 && isTokenKid(kid))
      .map((kid) => ({ fighter: kid.id, space: kid.space })),
  reviveKid: (player, spaceId) => {
    const target = pl(player);
    let kid = target.sidekicks.find((item) => item.down && isTokenKid(item));
    if (!kid) {
      const index = target.fallen?.findIndex(isTokenKid) ?? -1;
      if (index >= 0) {
        kid = target.fallen.splice(index, 1)[0];
        target.sidekicks.push(kid);
      }
    }
    if (!kid) return;
    kid.down = false;
    kid.unplaced = false;
    kid.hp = kid.maxHp;
    kid.space = spaceId;
    log("logSummon", { who: kid.name, space: spaceId });
  },
  swapWithSidekick,
  canSwapWithSidekick,
  swapPlayedCard,
  returnFromDiscard,
  rescueFighter,
  moveOne,
  cardKey: (id) => getCard(id).key,
  isTurnOf: (player) => game.turn === player,
  fighterNow: (player) => cur[player],
  handSize: (player) => pl(player).hand.length,
  handOf: (player) => [...pl(player).hand],
  discardOf: (player) => [...pl(player).discard],
  deckOf: (player) => [...pl(player).deck],
  searchDeck: (player, id) => {
    const target = pl(player);
    const index = target.deck.indexOf(id);
    if (index !== -1) {
      target.deck.splice(index, 1);
      target.hand.push(id);
      log("logAddToHand", { player, card: getCard(id).name, cardId: id });
    }
    target.deck = shuffle(target.deck);
    log("logShuffleDeck", { player });
  },
  foeInHeroZone: (player) => {
    const zones = zonesAt(player, "hero");
    const foe = other(player);
    return fightersOf(foe).some((fighter) =>
      zonesAt(foe, fighter).some((zone) => zones.includes(zone)),
    );
  },
  hurtThisTurn: (player) => turnFlags.hurt[player],
  gainHeat,
  heatOf: (player) => pl(player).heat,
  gainHellfire,
  spendHellfire,
  chargeCoils,
  dischargeCoils,
  gainRage,
  spendRage,
  rageOf: (player) => pl(player).rage || 0,
  rageMax: RAGE_MAX,
  offerTrap,
  transformTo,
  formOf: (player) => pl(player).lead || null,
  wishFour: (player) => {
    turnFlags.wish4[player] = true;
    log("logWishFour", { player });
  },
  cardMember: (id) => getCard(id)?.member || null,
  arrangeTop: (player, count, keepId, bottomOrder) => {
    const target = pl(player);
    const top = target.deck.splice(0, count);
    if (keepId && top.includes(keepId)) {
      target.hand.push(keepId);
      log("logDraw", { player, n: 1 });
      fx("draw", player, { n: 1 });
    }
    const rest = bottomOrder.filter((id) => top.includes(id) && id !== keepId);
    for (const id of top) {
      if (id !== keepId && !rest.includes(id)) rest.push(id);
    }
    target.deck.push(...rest);
    if (rest.length) log("logBottomCards", { player, n: rest.length });
  },
  takeTop: (player) => {
    const target = pl(player);
    const id = target.deck.shift();
    if (!id) return null;
    target.hand.push(id);
    log("logAddToHand", { player, card: getCard(id).name, cardId: id });
    return id;
  },
  trapSupplyOf: (player) => pl(player).trapSupply || 0,
  trapsOf: (player) =>
    (game.traps || [])
      .filter((trap) => trap.owner === player)
      .map((trap) => trap.space),
  detonateTrap: (spaceId) => {
    const trap = trapAt(spaceId);
    if (trap) returnTrap(trap);
  },
  actionsTaken: (player) => turnFlags.taken[player] || 0,
  coilsOf: (player) => pl(player).coils || 0,
  burnTopCard: (player) => {
    const target = pl(player);
    const id = target.deck.shift();
    if (!id) return;
    target.discard.push(id);
    log("logDiscard", { player, card: getCard(id).name, cardId: id });
  },
  hellfireOf: (player) => pl(player).hellfire || 0,
  setHellfire: (player, n) =>
    gainHellfire(player, n - (pl(player).hellfire || 0)),
  ongoingKey: (player) =>
    pl(player).ongoing ? getCard(pl(player).ongoing).key : null,
  setLastStand: (player) => {
    turnFlags.lastStand[player] = true;
  },
  peekBottom: (player) => pl(player).deck[pl(player).deck.length - 1] || null,
  bottomToTop: (player) => {
    const deck = pl(player).deck;
    if (deck.length > 1) deck.unshift(deck.pop());
  },
  logRevealBottom: (player, id) => {
    noteReveal(player, id);
    log("logRevealBottom", { player, card: getCard(id).name, cardId: id });
  },
  fighterHp,
  cardName: (id) => getCard(id).name,
  setCombatFighter: (player, fighter) => {
    cur[player] = fighter;
    if (game.combat) game.combat.fighters[player] = fighter;
  },
  canSwap: (ownerA, a, ownerB, b) =>
    !isPinnedFighter(ownerA, a) && !isPinnedFighter(ownerB, b),
  swapFighterSpaces: (player, a, b) => {
    if (isPinnedFighter(player, a) || isPinnedFighter(player, b)) return;
    const spaceA = fighterSpace(player, a);
    setSpace(player, a, fighterSpace(player, b));
    setSpace(player, b, spaceA);
    log("logSwap");
  },
  wonCombatThisTurn: (player) => turnFlags.wonCombat[player],
  claimWin: (player, combat) => {
    combat.won[player] = true;
    turnFlags.wonCombat[player] = true;
  },
  boostedNow: (player) => Boolean(game.combat?.boost?.[player]),
  heroHp: (player) => pl(player).hp,
  putOnDeckBottom: (player, id) => {
    const target = pl(player);
    target.hand.splice(target.hand.indexOf(id), 1);
    target.deck.push(id);
  },
  discardTopId: (player) => {
    const target = pl(player);
    if (!target.deck.length) return null;
    const id = target.deck.shift();
    target.discard.push(id);
    log("logDiscard", { player, card: getCard(id).name, cardId: id });
    return id;
  },

  discardTop: (player, count) => {
    const target = pl(player);
    for (let i = 0; i < count && target.deck.length; i++) {
      const id = target.deck.shift();
      target.discard.push(id);
      log("logDiscard", { player, card: getCard(id).name, cardId: id });
    }
  },
  actionsLeft: regularActions,
  zoneIdsOf: (player, fighter) => [...zonesAt(player, fighter)],
  walkExact,
  zonesOf: (player, fighter) =>
    unionOf(spacesOf(player, fighter).map(colorsAt)).length,
  standsIn,
  spacesOfFighter: spacesOf,
  fighterGap: (ownerA, fighterA, ownerB, fighterB) =>
    gapBetween(spacesOf(ownerA, fighterA), spacesOf(ownerB, fighterB)),
  shadowUnder: (player, owner, fighter) =>
    spacesOf(owner, fighter).some((id) => shadowAt(player, id)),
  footNear: (owner, fighter, player) =>
    footNextTo(spacesOf(owner, fighter), player),
  placeFree: (player, spaceId) =>
    withFighter(player, "hero", () => place(player, spaceId)),
  settleTails,
  isLarge,
  swapFighters: (player, a, b) => {
    if (isPinnedFighter(player, a) || isPinnedFighter(player, b)) return;
    const spaceA = fighterSpace(player, a);
    setSpace(player, a, fighterSpace(player, b));
    setSpace(player, b, spaceA);
    log("logSpringSwap", { player });
  },
  holmesLocked,
  isDark: (player) => Boolean(pl(player).dark),
  lighten,
  fallenKids: (player) => [
    ...(pl(player).fallen || []),
    ...pl(player).sidekicks.filter((kid) => kid.down),
  ],
  resurrectKid: (player, spaceId, hp) => {
    const target = pl(player);
    let kid = target.sidekicks.find((item) => item.down);
    if (!kid && target.fallen?.length) {
      kid = target.fallen.shift();
      target.sidekicks.push(kid);
    }
    if (!kid) return false;
    kid.down = false;
    kid.unplaced = false;
    kid.hp = Math.min(hp, kid.maxHp);
    kid.space = spaceId;
    log("logSummon", { who: kid.name, space: spaceId });
    return true;
  },
  lostCombatThisTurn: (player) => turnFlags.lostCombat[player],
  shuffleDiscardIntoDeck: (player, ids) => {
    const target = pl(player);
    const moving = ids.filter((id) => target.discard.includes(id));
    if (!moving.length) return;
    target.discard = target.discard.filter((id) => !moving.includes(id));
    target.deck = shuffle([...target.deck, ...moving]);
    for (const id of moving) {
      log("logShuffleCard", { player, card: getCard(id).name, cardId: id });
    }
  },
  recycleCombatCard: (player, combat) => {
    const card = combat.cards[player];
    if (!card) return;
    combat.kept[player] = true;
    pl(player).deck = shuffle([...pl(player).deck, card.id]);
    log("logShuffleCard", { player, card: card.name, cardId: card.id });
  },
  placeShadow,
  shadowAt,
  shadowSpaces: (player) =>
    (game.shadows || [])
      .filter((item) => item.owner === player)
      .map((item) => item.space),
  basketHas,
  basketItem,
  schemeToDeck: () => {
    schemeDeck = true;
  },
  keepScheme: () => {
    schemeBack = true;
  },
  swapWith: (player, mine, theirs) => {
    const foe = other(player);
    if (isPinnedFighter(player, mine) || isPinnedFighter(foe, theirs)) return;
    const spaceA = fighterSpace(player, mine);
    setSpace(player, mine, fighterSpace(foe, theirs));
    setSpace(foe, theirs, spaceA);
    log("logSpringSwap", { player });
  },
  swapHeroes: (player) => {
    const foe = other(player);
    if (isPinnedFighter(player, "hero") || isPinnedFighter(foe, "hero")) return;
    const mine = fighterSpace(player, "hero");
    setSpace(player, "hero", fighterSpace(foe, "hero"));
    setSpace(foe, "hero", mine);
    log("logSpringSwap", { player });
  },
  memberName: (player, fighter) =>
    fighter && fightersOf(player).includes(fighter)
      ? fighterName(player, fighter)
      : null,
  memberFighter: (player, name) =>
    fightersOf(player).find(
      (fighter) => fighterName(player, fighter) === name,
    ) || null,
  pactActive,
  shuffleCardsIntoDeck: (player, ids) => {
    const target = pl(player);
    const moving = ids.filter((id) => target.hand.includes(id));
    if (!moving.length) return;
    target.hand = target.hand.filter((id) => !moving.includes(id));
    target.deck = shuffle([...target.deck, ...moving]);
    log("logShuffleHand", { player, n: moving.length });
  },
  setKidHealth: (player, fighter, hp) => {
    const kid = kidOf(player, fighter);
    if (!kid || kid.down) return;
    const before = kid.hp;
    kid.hp = Math.min(kid.maxHp, hp);
    if (kid.hp > before)
      log("logHealSk", { who: kid.name, n: kid.hp - before });
  },
  hasOngoing: (player) => Boolean(pl(player).ongoing),
  discardOngoing,
  koscheiNear,
  nearestFreeSpaces: (player, fighter) => {
    const start = spacesOf(player, fighter);
    const busy = occupied();
    const seen = new Set(start);
    let layer = [...start];
    while (layer.length) {
      const next = [];
      for (const id of layer) {
        for (const link of active.spaceById.get(id).links) {
          if (seen.has(link)) continue;
          seen.add(link);
          next.push(link);
        }
      }
      const free = next.filter((id) => !busy.includes(id));
      if (free.length) return free;
      layer = next;
    }
    return [];
  },
  deckTop: (player, n) => pl(player).deck.slice(0, n),
  takeFromTop: (player, id, n) => {
    const state = pl(player);
    const top = state.deck.slice(0, n);
    if (!top.includes(id)) return false;
    state.deck = state.deck.slice(n);
    state.hand.push(id);
    state.deck.push(...shuffle(top.filter((card) => card !== id)));
    log("logAddToHand", { player, card: getCard(id).name, cardId: id });
    return true;
  },
  regainRuse: (player) => {
    const state = pl(player);
    if (hero(player)?.id !== "george-washington") return false;
    if ((state.ruse || 0) >= 4) return false;
    state.ruse = (state.ruse || 0) + 1;
    log("logRuseRegain", { player, n: state.ruse });
    return true;
  },
  removeFromDiscard: (player, ids) => {
    const state = pl(player);
    const gone = ids.filter((id) => state.discard.includes(id));
    if (!gone.length) return 0;
    state.discard = state.discard.filter((id) => !gone.includes(id));
    if (!state.removed) state.removed = [];
    state.removed.push(...gone);
    log("logRemoveGame", { player, n: gone.length });
    return gone.length;
  },
  discardBottom: (player) => {
    const state = pl(player);
    if (!state.deck.length) return null;
    const id = state.deck.pop();
    state.discard.push(id);
    log("logDiscard", { player, card: getCard(id).name, cardId: id });
    wildfire(player, id);
    return id;
  },
  topOfDeck: (player) => pl(player).deck[0] || null,
  discardToTop: (player, id) => {
    const state = pl(player);
    const index = state.discard.indexOf(id);
    if (index === -1) return false;
    state.discard.splice(index, 1);
    state.deck.unshift(id);
    log("logToDeckTop", { player, card: getCard(id).name, cardId: id });
    return true;
  },
  spaceDistance: (from, to) =>
    from && to ? (active.distances.get(from)?.get(to) ?? 99) : 99,
  discardToBottom: (player, id) => {
    const state = pl(player);
    const index = state.discard.indexOf(id);
    if (index === -1) return false;
    state.discard.splice(index, 1);
    state.deck.push(id);
    log("logToDeckBottom", { player });
    return true;
  },
  topToBottom: (player) => {
    const state = pl(player);
    if (!state.deck.length) return false;
    state.deck.push(state.deck.shift());
    log("logToDeckBottom", { player });
    return true;
  },
  discardChosen: (player, cardId) => {
    voluntaryDiscard = true;
    const out = discardFromHand(player, cardId);
    voluntaryDiscard = false;
    return out;
  },
  handToDeckTop: (player, cardId) => {
    const target = pl(player);
    const index = target.hand.indexOf(cardId);
    if (index === -1) return false;
    target.hand.splice(index, 1);
    target.deck.unshift(cardId);
    log("logToDeckTop", { player, card: getCard(cardId).name, cardId });
    return true;
  },
  addNextAttack: (player, n, cardId) => {
    pl(player).nextBonus = (pl(player).nextBonus || 0) + n;
    if (cardId) {
      pl(player).nextBonusSrc = [
        ...(pl(player).nextBonusSrc || []),
        { cardId, n },
      ];
    }
  },
  blockGain: (player, cardId) => {
    turnFlags.noGain[player] = cardId;
  },
  shuffleHandCardIntoDeck: (player, id) => {
    const index = pl(player).hand.indexOf(id);
    if (index === -1) return;
    pl(player).hand.splice(index, 1);
    shuffleIntoDeck(player, [id]);
  },
  setHeroHealth: (player, hp) => {
    pl(player).hp = hp;
    log("logSetHealth", { player, n: hp });
  },
  isHeroFighter: (player, fighter) => isHeroFighter(player, fighter),
  maneuveredThisTurn: (player) => Boolean(turnFlags.maneuvered[player]),
  sourceCount: (player) => sourceCount(player),
  destinyCount: (player) => destinyCount(player),
  upgradeCount: (player) => upgradeCount(player),
  enraged: (player) => enraged(player),
  rosterOf: (player) => [...(pl(player).roster || [])],
  heroMaxHp: (player) => pl(player).maxHp || hero(player).hp,
  seatNick: (player) => game.seatInfo?.[player]?.nick || "",
  callMeSigned: (player) =>
    Boolean(
      game.seatInfo?.[other(player)]?.nick &&
      (game.seatInfo?.[player]?.callMe || []).includes(
        game.seatInfo[other(player)].nick,
      ),
    ),
  signCallMe: (player) => {
    const nick = game.seatInfo?.[other(player)]?.nick;
    const info = game.seatInfo?.[player];
    if (!nick || !info || info.callMe.includes(nick)) return false;
    game.seatInfo = {
      ...game.seatInfo,
      [player]: { ...info, callMe: [...info.callMe, nick] },
    };
    log("logCallMeSign", { player: other(player), nick });
    return true;
  },
  flash: (kind) => {
    game.flash = { kind, id: (game.flash?.id || 0) + 1 };
  },
  timeOutCandidates: (player, combat) => {
    const attacking = combat.attacker === player;
    const fighter = combat.fighters[player];
    return pl(player).deck.filter((id) => {
      const card = getCard(id);
      return attacking
        ? attackPlayable(player, card, fighter)
        : canDefendWith(card, player) && allowedFor(card, fighter, player);
    });
  },
  playFromDeckInstead: function* (player, combat, id) {
    const old = combat.cards[player];
    const index = pl(player).deck.indexOf(id);
    if (!old || index === -1) return;
    pl(player).deck.splice(index, 1);
    pl(player).deck = shuffle(pl(player).deck);
    pl(player).discard.push(old.id);
    const card = getCard(id);
    combat.cards[player] = card;
    combat.canceled[player] = false;
    game.combat.cardIds[player] = card.id;
    game.combat.covers[player] = card.heroId;
    game.combat.shown[player] = card.id;
    log("logTimeOut", {
      player,
      card: old.name,
      cardId: old.id,
      next: card.name,
      nextId: card.id,
    });
    yield* runEffect(player, card, "immediate", combat);
  },
  hurtThisTurn: (player) => Boolean(turnFlags.hurt?.[player]),
  resurrected: (player) => Boolean(pl(player).resurrected),
  revealedMiseries: (player) => (pl(player).revealed || []).length,
  lineOf: (player) => [...(pl(player).line || [])],
  insightSpaces: (player) => [...(pl(player).insight || [])],
  isTrick: (id) => isTrick(getCard(id)),
  cardImage: (id) => getCard(id)?.image || null,
  cauldronOf: (player) => [...(pl(player).discard || [])],
  spentOf: (player) => [...(pl(player).spent || [])],
  ingredientCount: (player) => cauldronSet(player).size,
  castSpell,
  cauldronToHand: (player, id) => {
    const pile = pl(player).discard;
    const index = pile.lastIndexOf(id);
    if (index === -1) return false;
    pile.splice(index, 1);
    pl(player).hand.push(id);
    log("logAddToHand", { player, card: getCard(id).name, cardId: id });
    return true;
  },
  cauldronToSpent: (player, id) => {
    const pile = pl(player).discard;
    const index = pile.lastIndexOf(id);
    if (index === -1) return false;
    pile.splice(index, 1);
    pl(player).spent = [...(pl(player).spent || []), id];
    log("logToSpent", { player, card: getCard(id).name, cardId: id });
    return true;
  },
  spentToCauldron: (player, id) => {
    const pile = pl(player).spent || [];
    const index = pile.lastIndexOf(id);
    if (index === -1) return false;
    pile.splice(index, 1);
    pl(player).discard.push(id);
    log("logToCauldron", { player, card: getCard(id).name, cardId: id });
    return true;
  },
  deckTopTo: (player, where) => {
    const id = pl(player).deck.shift();
    if (!id) return null;
    if (where === "hand") pl(player).hand.push(id);
    else pl(player).discard.push(id);
    log(where === "hand" ? "logAddToHand" : "logToCauldron", {
      player,
      card: getCard(id).name,
      cardId: id,
    });
    return id;
  },
  coverOf: (id) =>
    coverImage(getCard(id)?.heroId) || "images/cards/card_back.webp",
  reclaimTrick: (player, id) => {
    const foe = other(player);
    const index = pl(foe).hand.indexOf(id);
    if (index === -1) return false;
    if (!trickForeign(foe, id) || hero(player).id !== "loki") {
      pl(foe).hand.splice(index, 1);
      giveTrick(foe, player, id);
      log("logAddToHand", { player, card: getCard(id).name, cardId: id });
      return true;
    }
    pl(foe).hand.splice(index, 1);
    unforeign(foe, id);
    game.lokiPending = [...(game.lokiPending || []), { owner: player, id }];
    return true;
  },
  playableFor: (player, combat) => {
    const fighter = combat.fighters[player];
    const attacking = combat.attacker === player;
    return pl(player).hand.filter((id) => {
      const card = getCard(id);
      if (!allowedFor(card, fighter, player)) return false;
      return attacking
        ? ["attack", "versatile"].includes(card.type)
        : canDefendWith(card, player);
    });
  },
  replaceCombatCard: (player, combat, id) => {
    const old = combat.cards[player];
    if (old) pl(player).hand.push(old.id);
    const index = pl(player).hand.indexOf(id);
    if (index === -1) return false;
    pl(player).hand.splice(index, 1);
    const card = getCard(id);
    combat.cards[player] = card;
    combat.canceled[player] = false;
    if (game.combat) {
      game.combat.cardIds[player] = id;
      game.combat.covers[player] = card.heroId;
      if (game.combat.revealed[player]) game.combat.revealed[player] = id;
      if (game.combat.shown[player]) game.combat.shown[player] = id;
    }
    log("logForcedCard", { player, card: card.name, cardId: id });
    return true;
  },
  trickForeign,
  tricksIn: (player) =>
    pl(player).hand.filter((id) => isTrick(getCard(id))).length,
  takeFromFoeHand: (player, id) => {
    const foe = other(player);
    const index = pl(foe).hand.indexOf(id);
    if (index === -1) return false;
    pl(foe).hand.splice(index, 1);
    giveTrick(foe, player, id);
    log("logAddToHand", { player, card: getCard(id).name, cardId: id });
    return true;
  },
  discardTopToHand: (player) => {
    const pile = pl(player).discard;
    if (!pile.length) return null;
    const id = pile.pop();
    pl(player).hand.push(id);
    log("logAddToHand", { player, card: getCard(id).name, cardId: id });
    return id;
  },
  placeInsight,
  clearInsight,
  glamourOn,
  hasGlamour: (player) => Boolean(pl(player).glamour),
  discardGlamour,
  glamourDiscardOf: (player) => [...(pl(player).glamourDiscard || [])],
  glamourToBottom: (player, id) => {
    const state = pl(player);
    const index = state.glamourDiscard.indexOf(id);
    if (index < 0) return false;
    state.glamourDiscard.splice(index, 1);
    state.glamours.push(id);
    log("logGlamourBottom", { player, card: getCard(id).name, cardId: id });
    return true;
  },
  sideDecks: (player) =>
    ["glamour", "box"].filter((kind) => sideDeckOf(player, kind)?.length),
  sideTop: (player, kind) => sideDeckOf(player, kind)?.[0] || null,
  sideTopToBottom: (player, kind) => {
    const deck = sideDeckOf(player, kind);
    if (deck?.length > 1) deck.push(deck.shift());
  },
  summonClone,
  handToDeckBottom: (player, id) => {
    const target = pl(player);
    const index = target.hand.indexOf(id);
    if (index < 0) return false;
    target.hand.splice(index, 1);
    target.deck.push(id);
    log("logToDeckBottom", { player });
    return true;
  },
  takeFromLine: (player, id) => {
    const line = pl(player).line || [];
    const index = line.indexOf(id);
    if (index < 0) return false;
    line.splice(index, 1);
    pl(player).hand.push(id);
    log("logReturnCard", { player, card: getCard(id).name, cardId: id });
    return true;
  },
  startSpaceOf: homeOf,
  revealUntil,
  reviveKidAt: (player, id, spaceId, hp) => {
    const target = pl(player);
    let kid = target.sidekicks.find((item) => item.id === id);
    if (!kid) {
      const index = (target.fallen || []).findIndex((item) => item.id === id);
      if (index === -1) return false;
      kid = target.fallen.splice(index, 1)[0];
      target.sidekicks.push(kid);
    }
    kid.down = false;
    kid.unplaced = false;
    kid.hp = Math.min(hp, kid.maxHp);
    kid.space = spaceId;
    log("logReturnKid", { who: kid.name, n: kid.hp });
    return true;
  },
  boostOf: (player, id) =>
    readBoost(id) + boostOf(player, getCard(id)) - (getCard(id).boost || 0),
  spaceColors: (id) => [...colorsAt(id)],
  spaceZones: (id) => [...(active.spaceById.get(id)?.zones || [])],
  discardTopCards: (player, n) => {
    const state = pl(player);
    let done = 0;
    while (done < n && state.deck.length) {
      const id = state.deck.shift();
      state.discard.push(id);
      log("logMillCard", { player, card: getCard(id).name, cardId: id });
      done += 1;
    }
    return done;
  },
  livingKids: (player) =>
    pl(player)
      .sidekicks.filter((kid) => !kid.down)
      .map((kid) => kid.id),
  defeatOwnKid: (player, id) => {
    const kid = kidOf(player, id);
    if (!kid || kid.down) return false;
    noShield = true;
    damage(player, kid.hp, id);
    noShield = false;
    return true;
  },
  randomHandCard: (player) => {
    const hand = pl(player).hand;
    return hand.length ? hand[Math.floor(rand() * hand.length)] : null;
  },
  random: rand,
  allUpgradesActive: (player) =>
    Boolean(pl(player)?.upgrades) &&
    upgradeCount(player) === pl(player).upgrades.length,
  activateUpgrade: (player) => activateUpgrade(player),
  deactivateUpgrade: (player) => deactivateUpgrade(player),
  hellboyForm: (player) => (anungOn(player) ? "anung" : "detective"),
  setReckless: (player) => {
    turnFlags.reckless[player] = true;
  },
  ciriLocked: (player) => ciriLocked(player),
  stanceOf: (player) => pl(player).stance || null,
  combatDealtThisTurn: (player) => turnFlags.combatDealt[player] || 0,
  sharesZoneWithFoe: (player, fighter, foeFighter) =>
    withFighter(player, fighter, () =>
      withFighter(other(player), foeFighter, () =>
        shared(player, other(player)),
      ),
    ),
  pathsUsed: (player) => (turnFlags.paths?.[player] || []).length,
  trackSpaces: () => trackSpaces(),
  takeOverAttack: (player, combat, target) => {
    if (!target) return false;
    cur[player] = target;
    combat.fighters[player] = target;
    if (game.combat) game.combat.fighters[player] = target;
    return true;
  },
  swapDefender: (player, combat, target) => {
    const mine = combat.fighters[player];
    if (!target || target === mine) return false;
    if (isPinnedFighter(player, mine) || isPinnedFighter(player, target)) {
      return false;
    }
    const spaceA = fighterSpace(player, mine);
    setSpace(player, mine, fighterSpace(player, target));
    setSpace(player, target, spaceA);
    cur[player] = target;
    combat.fighters[player] = target;
    if (game.combat) game.combat.fighters[player] = target;
    log("logSpringSwap", { player });
    return true;
  },
  sharesStartZone: (player, fighter = "hero") => {
    const starts = startedIn(player, fighter);
    if (!starts.length) return true;
    const zones = unionOf(
      starts.map((id) => active.spaceById.get(id)?.zones || []),
    );
    return zonesAt(player, fighter).some((zone) => zones.includes(zone));
  },
  movedThisTurn: (player, fighter = cur[player]) => {
    const starts = startedIn(player, fighter);
    return (
      starts.length > 0 &&
      spacesOf(player, fighter).some((id) => !starts.includes(id))
    );
  },
  redRoomOn: (player) => !game.redRoomIgnored[player],
  ignoreRedRoom: (player) => {
    game.redRoomIgnored[player] = true;
  },
};

const startedIn = (player, fighter) =>
  [
    game.turnStarts?.[player]?.[fighter],
    isLarge(player, fighter) ? game.turnStarts?.[player]?.tail : null,
  ].filter(Boolean);

const isScheme = (card) => card.value === null;
const canAttackWith = (card) => !isScheme(card) && card.type !== "defense";
const attackPlayable = (player, card, fighter = cur[player]) =>
  (canAttackWith(card) || (card.key === "implacable" && enraged(player))) &&
  allowedFor(card, fighter, player) &&
  withFighter(
    player,
    fighter,
    () => cardEffects[card.key]?.canAttack?.(context(player, card)) ?? true,
  );
function basketItem(player) {
  const pile = pl(player).discard;
  if (!pile.length) return "any";
  return getCard(pile[pile.length - 1])?.emblem || null;
}

function basketHas(player, symbol) {
  if (hero(player)?.id !== "little-red") return false;
  const item = basketItem(player);
  return item === "any" || item === symbol;
}

function attackReaches(player, card, combat) {
  const mine = combat.fighters[player];
  const theirs = combat.fighters[other(player)];
  if (combat.attacker === player && combat.declaredInRange) return true;
  if (game.combat?.anyRange || inRange(player, mine, theirs)) return true;
  if (footReach(player, theirs)) return true;
  if (mine !== "hero") return false;
  if (card.key === "foul-purpose") return enraged(player);
  if (RANGED_KEYS.includes(card.key)) {
    return rangedReach(player, mine, theirs);
  }
  return false;
}

const canDefendWith = (card, player) =>
  !isScheme(card) &&
  (card.type !== "attack" ||
    (card.key === "what-big-ears-you-have" &&
      Boolean(player) &&
      basketHas(player, "knife")));

const attackCardsFor = (player, fighter) =>
  pl(player).hand.filter((id) => attackPlayable(player, getCard(id), fighter));

function attackChoices(player) {
  const found = attackPairs(player).filter(
    ({ mine }) => attackCardsFor(player, mine).length,
  );
  if (game.turn !== player || regularActions() > 0) return found;
  return found.filter(({ theirs }) =>
    game.freeAttacks.some((target) => target === null || target === theirs),
  );
}

function pruneFreeAttacks() {
  if (game.phase !== "play" || !game.freeAttacks.length) return;
  if (regularActions() > 0) return;
  const me = game.turn;
  const choices = attackChoices(me);
  game.freeAttacks = game.freeAttacks.filter((target) =>
    choices.some(({ theirs }) => target === null || target === theirs),
  );
  game.actions = game.freeAttacks.length;
}

function showCard(player, scene, combat, extra = {}) {
  const foe = other(player);
  const fighter = combat?.fighters?.[player] || "hero";
  const theirs = combat?.fighters?.[foe] || "hero";
  fx("scene", player, {
    scene,
    fighter,
    space: fighterSpace(player, fighter),
    targets: pl(foe).hidden
      ? []
      : [{ owner: foe, fighter: theirs, space: fighterSpace(foe, theirs) }],
    ...extra,
  });
}

function context(player, card, combat = null) {
  return {
    g: api,
    me: player,
    foe: other(player),
    card,
    combat,
    show: (extra) => {
      if (card?.heroId === "deadpool") {
        showCard(player, `deadpool/${card.key}`, combat, extra);
      }
    },
  };
}

const REVEAL_SCENES = new Set([
  "underrated-super-heroes",
  "xavier-institute-faculty",
  "wanna-bet",
  "eat-me",
]);

let liveCombat = null;

function liveValue(player, cardId) {
  const combat = liveCombat;
  const card = combat?.cards?.[player];
  if (!card || card.id !== cardId || !game.combat) return null;
  if (combat.canceled?.[player]) return combat.boosts[player] ?? 0;
  const effect = cardEffects[card.key];
  let value = Math.max(0, (card.value ?? 0) - (combat.shrink?.[player] || 0));
  if (effect?.value) {
    const before = previewing;
    previewing = true;
    try {
      const next = effect.value(context(player, card, combat), value);
      if (Number.isFinite(next)) value = next;
    } catch {
      value = card.value ?? 0;
    } finally {
      previewing = before;
    }
  }
  return value + (combat.boosts?.[player] ?? 0);
}

function previewValue(player, cardId, expected = false) {
  const card = getCard(cardId);
  if (!card) return 0;
  const effect = cardEffects[card.key];
  const base = (card.value ?? 0) + ((expected && effect?.expected) || 0);
  if (!effect?.value || game.phase !== "play" || !pl(player)) return base;
  const foe = other(player);
  const now = game.combat;
  const combat = {
    attacker: now?.attacker ?? player,
    defender: now?.defender ?? foe,
    fighters: now?.fighters ?? { [player]: cur[player], [foe]: cur[foe] },
    cards: { ...(now?.cards || {}), [player]: card },
    won: { p1: false, p2: false },
    taken: { p1: 0, p2: 0 },
    canceled: { p1: false, p2: false },
    ransomPaid: {},
    values: {},
    ...(now || {}),
  };
  combat.cards = { ...(combat.cards || {}), [player]: card };
  const before = previewing;
  previewing = true;
  try {
    const value = effect.value(context(player, card, combat), base);
    return Number.isFinite(value) ? value : base;
  } catch {
    return base;
  } finally {
    previewing = before;
  }
}

function handBonus(player, cardId) {
  const card = getCard(cardId);
  const counts = cardEffects[card?.key]?.counts;
  if (game.phase !== "play" || !counts) return null;
  if (!pl(player)?.hand.includes(cardId)) return null;
  if (game.combat?.cardIds?.[player] === cardId) return null;
  const n =
    typeof counts === "function"
      ? counts(context(player, card))
      : previewValue(player, cardId) - (card.value ?? 0);
  if (!Number.isFinite(n)) return null;
  return n < 0 ? `−${-n}` : `+${n}`;
}

function* runEffect(player, card, phase, combat) {
  const effect = cardEffects[card.key];
  if (!effect) {
    const text = card.text?.en ?? card.text ?? "";
    if (!String(text).trim()) return;
    if (phase === (combat ? "after" : "scheme")) {
      beginAnnounce(player, card, phase);
      log("logNoAuto", { card: card.name, cardId: card.id });
      endAnnounce();
    }
    return;
  }
  const handler = effect[phase];
  if (!handler) return;
  beginAnnounce(player, card, phase);
  const note = simulating ? null : currentNote;
  activeCard = card.name;
  const ownerBefore = effectOwner;
  effectOwner = player;
  const ctx = context(player, card, combat);
  yield* handler(ctx);
  effectOwner = ownerBefore;
  if (game.shield?.length) yield* resolveShield();
  if (ctx.saved) cur[player] = ctx.saved;
  activeCard = null;
  endAnnounce();
  if (note) note.open = false;
  if (game.lokiPending?.length) yield* resolveLokiPending();
}

function* mistsReplace(me, combat) {
  const foe = other(me);
  const outer = currentNote;
  if (!pl(foe).deck.length) {
    log("logMistsNoDeck", { player: foe });
    return;
  }
  const attackerRole = combat.attacker === foe;
  const fighter = combat.fighters[foe];
  const revealed = [];
  let found = null;
  while (pl(foe).deck.length) {
    const id = pl(foe).deck.shift();
    const card = getCard(id);
    log("logMistsReveal", { player: foe, card: card.name, cardId: id });
    const typeOk = card.type === "attack" || card.type === "versatile";
    const playable =
      typeOk &&
      !isScheme(card) &&
      allowedFor(card, fighter, foe) &&
      (attackerRole
        ? attackPlayable(foe, card, fighter)
        : canDefendWith(card, foe));
    if (playable) {
      found = card;
      break;
    }
    revealed.push(id);
  }
  const old = combat.cards[foe];
  if (found && old) {
    pl(foe).discard.push(old.id);
    log("logMistsDiscard", { card: old.name, cardId: old.id });
    fx("discard", foe, { cardId: old.id });
  }
  const bottom = shuffle(revealed);
  pl(foe).deck.push(...bottom);
  for (const id of bottom) {
    log("logMistsBottom", { player: foe, card: getCard(id).name, cardId: id });
  }
  yield {
    kind: "info",
    player: null,
    title: "gameMistsTitle",
    mists: {
      owner: foe,
      rejected: [...revealed],
      found: found ? found.id : null,
      kept: !found && old ? old.id : null,
    },
  };
  if (found) {
    combat.cards[foe] = found;
    combat.canceled[foe] = false;
    if (game.combat) {
      game.combat.cardIds[foe] = found.id;
      game.combat.covers[foe] = found.heroId;
      game.combat.shown[foe] = found.id;
    }
    log("logMistsPlay", { player: foe, card: found.name, cardId: found.id });
    if (combat.immediateDone[foe]) {
      yield* runEffect(foe, found, "immediate", combat);
      currentNote = outer;
      game.announce = outer;
    }
  } else {
    log("logMistsNone", { player: foe });
  }
}

function* teamTactics(me) {
  const movers = [];
  for (const owner of ["p1", "p2"]) {
    for (const fighter of fightersOf(owner)) {
      const saved = cur[owner];
      cur[owner] = fighter;
      if (stepOptions(owner, false, 1).size > 0)
        movers.push({ owner, fighter });
      cur[owner] = saved;
    }
  }
  if (!movers.length || game.phase !== "play") return;
  const space = yield askSpace(
    me,
    "promptTeamTactics",
    movers.map((item) => fighterSpace(item.owner, item.fighter)),
  );
  const pick = movers.find(
    (item) => fighterSpace(item.owner, item.fighter) === space,
  );
  if (!pick) return;
  const saved = cur[pick.owner];
  cur[pick.owner] = pick.fighter;
  yield* walk(
    me,
    pick.owner,
    1,
    pick.owner === me ? "promptMoveSpace" : "promptMoveFoe",
    { fighter: pick.fighter },
  );
  cur[pick.owner] = pick.owner === me ? "hero" : saved;
}

function* startTurn() {
  nimbleMover = null;
  const me = game.turn;
  resetTurnFlags();
  if (pl(me).ongoing) {
    const key = getCard(pl(me).ongoing).key;
    if (cardEffects[key]?.ongoingEnd === "turnStart") discardOngoing(me);
  }
  game.actions = ACTIONS_PER_TURN;
  game.freeAttacks = [];
  game.turnStarts = {};
  for (const owner of ["p1", "p2"]) {
    game.turnStarts[owner] = {};
    for (const fighter of fightersOf(owner)) {
      game.turnStarts[owner][fighter] = fighterSpace(owner, fighter);
    }
    if (isLarge(owner, "hero")) game.turnStarts[owner].tail = pl(owner).tail;
  }
  game.redRoomIgnored[me] = false;
  game.turnNo += 1;
  log("logTurn", { player: me, n: game.turnNo, hero: hero(me).name });
  cur[me] = "hero";
  if (pl(me).dormant) yield* resurrectElektra(me);
  yield* returnHero(me);
  if (pl(me).glamours) flipGlamour(me);
  if (pl(me).box) yield* openPandoraBox(me);
  if (hero(me).id === "sun-wukong") yield* wukongStart(me);
  if (hero(me).id === "squirrel-girl" && game.phase === "play") {
    yield* goNuts(me);
  }
  if (pl(me).vanishDraw && !pl(me).hidden && game.phase === "play") {
    pl(me).vanishDraw = false;
    draw(me, 1);
  }
  if (
    game.phase === "play" &&
    pl(me).ongoing &&
    getCard(pl(me).ongoing)?.key === "strength-of-the-pack" &&
    !pl(me).hidden &&
    pl(me).hp > 0
  ) {
    activeCard = getCard(pl(me).ongoing).name;
    heal(me, 1, "hero");
    activeCard = null;
  }
  if (hero(me).id === "hellboy" && pl(me).hp > 0 && game.phase === "play") {
    yield* hellboyStart(me);
  }
  if (isShredder(me) && pl(me).hp > 0 && game.phase === "play") {
    activeCard = hero(me).passive.name;
    yield* deployFoot(me, 1, false);
    activeCard = null;
  }
  if (pl(me).upgrades && game.phase === "play") activateUpgrade(me);
  pl(me).paths = 0;
  if (hero(me).id === "john-henry" && pl(me).hp > 0 && game.phase === "play") {
    yield* summonTrack(me);
  }
  if (hero(me).id === "blackbeard" && pl(me).coins > 0) {
    const ok = yield askConfirm(me, "promptPayAction");
    if (ok) {
      payCoin(me);
      gainAction(1);
    }
  }
  if (hero(me).id === "ms-marvel") {
    yield* walk(me, me, 1, "promptStretchy");
  }
  if (
    hero(me).id === "liz-sherman" &&
    pl(me).deck.length &&
    pl(me).hp > 0 &&
    game.phase === "play"
  ) {
    activeCard = hero(me).passive.name;
    const id = pl(me).deck.pop();
    pl(me).discard.push(id);
    log("logDiscard", { player: me, card: getCard(id).name, cardId: id });
    const burning = isBurning(id);
    wildfire(me, id);
    if (burning) {
      const zones = zonesAt(me, "hero");
      const targets = [];
      for (const owner of [other(me), me]) {
        for (const fighter of fightersOf(owner)) {
          if (owner === me && fighter === "hero") continue;
          const space = fighterSpace(owner, fighter);
          if (
            active.spaceById
              .get(space)
              .zones.some((zone) => zones.includes(zone))
          ) {
            targets.push({ owner, fighter, space });
          }
        }
      }
      if (targets.length) {
        let pick = targets[0];
        if (targets.length > 1) {
          const space = yield askSpace(
            me,
            "promptWildfireTarget",
            targets.map((item) => item.space),
          );
          pick = targets.find((item) => item.space === space) || pick;
        }
        damage(pick.owner, 1, pick.fighter);
        if (game.shield?.length) yield* resolveShield();
      }
    } else {
      const saved = cur[me];
      cur[me] = "hero";
      yield* walk(me, me, 2, "promptWildfireMove", { fighter: "hero" });
      cur[me] = saved;
    }
    activeCard = null;
    if (game.phase !== "play") return;
  }
  if (hero(me).id === "bloody-mary" && pl(me).hand.length === 3) {
    activeCard = hero(me).passive.name;
    log("logSayHerName", { player: me });
    gainAction(1);
    activeCard = null;
  }
  if (hero(me).id === "leonardo") yield* teamTactics(me);
  if (hero(me).id === "nikola-tesla") yield* electricalOverflow(me);
  if (hero(me).id === "robert-muldoon") yield* offerTrap(me);
  if (hero(me).id === "spike" && pl(me).hp > 0) yield* offerShadow(me);
  if (hero(me).id === "jekyll-hyde") yield* chooseForm(me);
  if (hero(me).id === "the-genie" && pl(me).hand.length && pl(me).hp > 0) {
    const ids = yield askCards(me, "promptInfinitePower", [...pl(me).hand], {
      min: 0,
      max: 1,
      skip: "gameSkip",
    });
    if (ids[0]) {
      activeCard = hero(me).passive.name;
      discardFromHand(me, ids[0]);
      gainAction(1);
      activeCard = null;
    }
  }
  if (hero(me).id === "moon-knight" && pl(me).identity === "moon") {
    yield* walk(me, me, 2, "promptMoonMove", { fighter: "hero" });
  }
  if (hero(me).id === "dr-jill-trent") {
    const pick = yield askChoice(me, "promptGadget", [
      {
        value: "hypnoray",
        label: "gadgetHypnoray",
        image: "images/tokens/hypnoblaster.webp",
      },
      {
        value: "tonic",
        label: "gadgetTonic",
        image: "images/tokens/tonic.webp",
      },
    ]);
    game.gadget[me] = pick || "hypnoray";
    log("logGadget", { player: me, gadget: game.gadget[me] });
  }
  if (hero(me).id === "she-hulk") {
    const targets = fightersInHeroZone(me);
    if (targets.length && pl(me).hand.length) {
      const ok = yield askConfirm(me, "promptThrow");
      if (ok) {
        const ids = yield askCards(me, "promptThrowCard", pl(me).hand, {
          min: 1,
          max: 1,
        });
        let target = targets[0];
        if (targets.length > 1) {
          const space = yield askSpace(
            me,
            "promptThrowTarget",
            targets.map((item) => fighterSpace(item.owner, item.fighter)),
          );
          target =
            targets.find(
              (item) => fighterSpace(item.owner, item.fighter) === space,
            ) || target;
        }
        const id = ids[0];
        const power = yield* rollBoost(me, id);
        discardFromHand(me, id);
        noteReveal(me, id, "discard");
        log("logThrow", { player: me, n: power });
        damage(target.owner, power, target.fighter);
      }
    }
  }
  if (hero(me).id === "medusa" && pl(me).hp > 0) {
    const targets = fightersInHeroZone(me).filter((item) => item.owner !== me);
    if (targets.length) {
      const ok = yield askConfirm(me, "promptGaze");
      if (ok) {
        let target = targets[0];
        if (targets.length > 1) {
          const space = yield askSpace(
            me,
            "promptGazeTarget",
            targets.map((item) => fighterSpace(item.owner, item.fighter)),
          );
          target =
            targets.find(
              (item) => fighterSpace(item.owner, item.fighter) === space,
            ) || target;
        }
        log("logGaze", { player: me });
        damage(target.owner, 1, target.fighter);
      }
    }
  }
  if (hero(me).id === "dracula") {
    const targets = adjacentFightersOf(me).filter((item) => item.owner !== me);
    if (targets.length) {
      const ok = yield askConfirm(me, "promptBite");
      if (ok) {
        let target = targets[0];
        if (targets.length > 1) {
          const space = yield askSpace(
            me,
            "promptBiteTarget",
            targets.map((item) => fighterSpace(item.owner, item.fighter)),
          );
          target =
            targets.find(
              (item) => fighterSpace(item.owner, item.fighter) === space,
            ) || target;
        }
        log("logBite", { player: me });
        damage(target.owner, 1, target.fighter);
        draw(me, 1);
      }
    }
  }
  if (hero(me).id === "hamlet") {
    const pick = yield askChoice(me, "promptQuestion", [
      { value: "be", label: "gameQuestionBe" },
      { value: "not", label: "gameQuestionNot" },
    ]);
    game.question[me] = pick === "not" ? "not" : "be";
    log(game.question[me] === "be" ? "logQuestionBe" : "logQuestionNot", {
      player: me,
    });
    if (game.question[me] === "not") {
      const own = fightersOf(me);
      let target = own[0];
      if (own.length > 1) {
        const space = yield askSpace(
          me,
          "promptQuestionHurt",
          own.map((fighter) => fighterSpace(me, fighter)),
        );
        target = own.find((f) => fighterSpace(me, f) === space) || own[0];
      }
      damage(me, 2, target);
    }
  }
}

function gadgetFor(player, fighter, card, combat) {
  if (hero(player).id !== "dr-jill-trent" || !game.gadget[player]) return null;
  if (fighter === "hero") return game.gadget[player];
  const kid = kidOf(player, fighter);
  if (
    card?.key === "sisters-in-arms" &&
    kid &&
    linksAt(player, "hero").includes(kid.space)
  ) {
    return game.gadget[player];
  }
  return null;
}

function* conveyor() {
  const belt = active.map.conveyor;
  if (!belt) return;
  const { path, launchZone } = belt;
  const nameOf = (player, fighter) =>
    fighter === "hero" ? hero(player).name : kidOf(player, fighter).name;
  for (let i = path.length - 1; i >= 0; i--) {
    for (const player of [game.turn, other(game.turn)]) {
      for (const fighter of fightersOf(player)) {
        if (fighterSpace(player, fighter) !== path[i]) continue;
        if (i === path.length - 1) {
          const options = active.map.spaces
            .filter((space) => space.zones.includes(launchZone))
            .map((space) => space.id)
            .filter((id) => !occupied().includes(id));
          if (!options.length) continue;
          const prompt = askSpace(player, "promptLaunch", options);
          prompt.fighter = fighter;
          const target = yield prompt;
          if (!target) continue;
          setSpace(player, fighter, target);
          log("logLaunch", { who: nameOf(player, fighter), space: target });
        } else {
          const next = path[i + 1];
          const own = spacesOf(player, fighter);
          if (occupied().some((id) => id === next && !own.includes(id)))
            continue;
          setSpace(player, fighter, next, path[i]);
          log("logConveyor", { who: nameOf(player, fighter), space: next });
        }
      }
    }
  }
}

function* endTurn() {
  const me = game.turn;
  closePandoraBox(me);
  if (game.phase === "play") yield* planDiscard(me);
  if (
    game.phase === "play" &&
    glamourOn(me, "greed") &&
    (yield askConfirm(me, "promptGlamourGreed"))
  ) {
    activeCard = getCard(pl(me).glamour).name;
    draw(me, 1);
    glamourFx(me, "greed");
    activeCard = null;
  }
  if (pactActive("pact-of-peace") && game.phase === "play") {
    for (const player of ["p1", "p2"]) {
      if (!turnFlags.heroAttacked?.[player] || pl(player).hp <= 0) continue;
      activeCard = "Pact of Peace";
      damage(player, 1, "hero");
      activeCard = null;
      if (game.shield?.length) yield* resolveShield();
      if (game.phase !== "play") return;
    }
  }
  changeIdentity(me);
  if (hero(me).id === "nikola-tesla" && pl(me).hp > 0) chargeCoils(me, 1);
  if (hero(me).id === "t-rex" && pl(me).hp > 0 && game.phase === "play") {
    activeCard = hero(me).passive.name;
    draw(me, 1);
    activeCard = null;
    if (game.phase !== "play") return;
  }
  if (hero(me).id === "deadman-danny" && pl(me).heat >= 3) {
    activeCard = hero(me).passive.name;
    log("logOverheatBurn", { player: me });
    pl(me).heat = 0;
    damage(me, 2, "hero");
    activeCard = null;
    if (game.phase !== "play") return;
  }
  if (hero(me).id === "willow" && pl(me).dark && pl(me).hp > 0) {
    const tara = pl(me).sidekicks.find((kid) => !kid.down);
    if (tara && linksAt(me, "hero").includes(tara.space)) {
      lighten(me);
    }
  }
  if (
    hero(me).id === "bruce-lee" &&
    pl(me).hp > 0 &&
    game.phase === "play" &&
    stepOptions(me, false, 1).size
  ) {
    const saved = cur[me];
    cur[me] = "hero";
    activeCard = hero(me).passive.name;
    const prompt = askSpace(me, "promptBruceStep", [
      ...stepOptions(me, false, 1).keys(),
    ]);
    prompt.fighter = "hero";
    prompt.skip = "gameSkip";
    const space = yield prompt;
    if (space) {
      const route = hopRoute(me, spaceOf(me), space, false);
      place(me, space);
      crossDanger(me, route);
    }
    activeCard = null;
    cur[me] = saved;
  }
  if (hero(me).id === "bigfoot" && pl(me).hp > 0 && game.phase === "play") {
    const zones = zonesAt(me, "hero");
    const foeNear = fightersOf(other(me)).some((fighter) =>
      zonesAt(other(me), fighter).some((zone) => zones.includes(zone)),
    );
    if (!foeNear && (yield askConfirm(me, "promptBigfootDraw"))) {
      activeCard = hero(me).passive.name;
      draw(me, 1);
      activeCard = null;
    }
  }
  if (
    game.phase === "play" &&
    polymorphed(me) &&
    !withFighter(me, "hero", () =>
      fightersOf(other(me)).some((fighter) =>
        withFighter(other(me), fighter, () => shared(me, other(me))),
      ),
    )
  ) {
    discardOngoing(me);
  }
  if (
    game.phase === "play" &&
    (ongoingIs(me, "might-of-the-aen-elle") ||
      ongoingIs(me, "advisor-to-the-king")) &&
    !turnFlags.attackedAny[me]
  ) {
    discardOngoing(me);
  }
  if (
    game.phase === "play" &&
    pl(me).upgrades &&
    upgradeCount(me) === pl(me).upgrades.length
  ) {
    while (deactivateUpgrade(me, true));
    log("logUpgradesReset", { player: me });
  }
  if (
    game.phase === "play" &&
    ongoingIs(me, "unicorn-ally") &&
    pl(me).hand.length >= 5
  ) {
    discardOngoing(me);
  }
  if (
    game.phase === "play" &&
    (owlOn(me) || blizzardOn(me)) &&
    !turnFlags.attackedAny[me]
  ) {
    discardOngoing(me);
  }
  if (
    game.phase === "play" &&
    pl(me).ongoing &&
    getCard(pl(me).ongoing)?.key === "strength-of-the-pack" &&
    (pl(me).hidden ||
      !withFighter(me, "hero", () => {
        const zones = zonesNow(me);
        return sidekicksOf(me).some((kid) =>
          zonesAt(me, kid).some((zone) => zones.includes(zone)),
        );
      }))
  ) {
    discardOngoing(me);
  }
  if (
    game.phase === "play" &&
    hero(me).id === "philippa" &&
    pl(me).hand.length < 4 &&
    pl(me).deck.length > 0 &&
    (yield askConfirm(me, "promptTwoSteps"))
  ) {
    activeCard = hero(me).passive.name;
    draw(me, Math.min(4 - pl(me).hand.length, pl(me).deck.length));
    activeCard = null;
  }
  const excess =
    pl(me).hand.length -
    (pactActive("pact-of-secrecy")
      ? Math.min(3, handLimitOf(hero(me).id))
      : handLimitOf(hero(me).id));
  if (excess > 0) {
    const ids = yield askCards(me, "promptDiscardDown", [...pl(me).hand], {
      min: excess,
      max: excess,
    });
    noWildfire = true;
    for (const id of ids) discardFromHand(me, id);
    noWildfire = false;
    yield* resolveLokiPending();
  }
  game.redRoomIgnored[me] = false;
  yield* conveyor();
  game.turn = other(me);
  yield* startTurn();
}

const escapeReady = (player, boosted) =>
  boosted &&
  cur[player] === "hero" &&
  hero(player).id === "harry-houdini" &&
  anySpaces().length > 0;

function* maneuver(me) {
  spendAction();
  turnFlags.maneuvered[me] = true;
  log("logManeuver", { player: me, act: 1 });
  const baseDraw = game.question[me] === "be" ? 2 : 1;
  if (hero(me).id === "donatello" && pl(me).deck.length > baseDraw) {
    const more = yield askConfirm(me, "promptInventiveDraw");
    if (more) {
      activeCard = hero(me).passive.name;
      draw(me, baseDraw + 1);
      activeCard = null;
      const hand = pl(me).hand;
      if (hand.length) {
        const [id] = yield askCards(me, "promptInventiveBottom", hand, {
          min: 1,
          max: 1,
        });
        const pick = hand.includes(id) ? id : hand[hand.length - 1];
        hand.splice(hand.indexOf(pick), 1);
        pl(me).deck.push(pick);
        log("logToDeckBottom", { player: me });
      }
    } else draw(me, baseDraw);
  } else draw(me, baseDraw);
  if (game.phase !== "play") return true;
  maneuverBase = snapshotString();
  maneuverState = null;
  yield* maneuverMoves(me);
  if (
    game.phase === "play" &&
    hero(me).id === "jekyll-hyde" &&
    pl(me).lead === "Mr. Hyde" &&
    pl(me).hp > 0
  ) {
    activeCard = hero(me).passive.name;
    damage(me, 1, "hero");
    activeCard = null;
  }
  maneuverBase = null;
  maneuverState = null;
  maneuverState = null;
  return true;
}

function doorMoves(player, left) {
  if (!active.map.doors?.length || isPinned(player)) return [];
  const at = spacesNow(player);
  const wedged = (door) =>
    ["p1", "p2"].some((owner) => {
      const body = fightersOf(owner).includes("hero")
        ? spacesOf(owner, "hero")
        : [];
      return (
        body.length > 1 &&
        door.links.some((link) => body.every((id) => link.includes(id)))
      );
    });
  return active.map.doors
    .filter((door) =>
      door.links.some((link) => link.some((id) => at.includes(id))),
    )
    .map((door) => ({ id: door.id, open: !game.doors.includes(door.id) }))
    .filter(
      (door) =>
        !door.open ||
        !wedged(active.map.doors.find((item) => item.id === door.id)),
    )
    .filter((door) => door.open || left >= 1);
}

function toggleDoor(player, id) {
  const opening = game.doors.includes(id);
  game.doors = opening
    ? game.doors.filter((item) => item !== id)
    : [...game.doors, id].sort();
  log(opening ? "logDoorOpen" : "logDoorClose", {
    player,
    who: fighterName(player, cur[player]),
  });
  return opening ? 1 : 0;
}

function* maneuverMoves(me, resume = null) {
  let boosted = resume ? resume.boosted : false;
  let boostSteps = resume
    ? resume.boostSteps
    : hero(me).id === "sinbad"
      ? pl(me).discard.filter((id) => getCard(id).key.startsWith("voyage"))
          .length
      : 0;
  const commitBoost = (boostCard) => {
    if (!cardEffects[boostCard.key]?.boosted && !boostCard.boostDie) return;
    maneuverBase = snapshotString();
    maneuverState = { boosted: true, boostSteps };
  };
  const applyBoost = function* (cardId) {
    const boostCard = spendBoostCard(me, cardId);
    if (!boostCard) {
      boosted = true;
      return;
    }
    boostSteps += yield* boostValue(me, boostCard);
    afterBoost(me);
    boosted = true;
    yield* boostedWith(me, boostCard);
    commitBoost(boostCard);
  };
  let cycle = false;
  const burned = new Set();
  if (
    !resume &&
    hero(me).id === "ghost-rider" &&
    (pl(me).hellfire || 0) > 0 &&
    fightersOf(me).includes("hero")
  ) {
    const ok = yield askConfirm(me, "promptHellCycle");
    if (ok && spendHellfire(me, 1)) cycle = true;
  }
  if (!resume) yield* glamourLove(me);
  const cycling = (fighter) => cycle && fighter === "hero";
  const limitOf = (fighter) =>
    cycling(fighter)
      ? 4
      : (fighter === "hero" && polymorphed(me)
          ? 5
          : fighter !== "hero" && hero(me).id === "ancient-leshen"
            ? 3
            : hero(me).move) +
        (fighter === "hero" && upgradeOn(me, "merlin") ? 1 : 0) +
        (fighter === "hero" && enraged(me) ? 1 : 0) +
        machineCount(me) +
        (hero(me).id === "loki"
          ? pl(other(me)).hand.filter((id) => isTrick(getCard(id))).length
          : 0) +
        boostSteps;
  const canMoveNow = () =>
    escapeReady(me, boosted) ||
    stepOptions(me, cycling(cur[me]), limitOf(cur[me]), railsFor(me)).size >
      0 ||
    doorMoves(me, limitOf(cur[me])).length > 0;
  let started = false;
  const remaining = [...fightersOf(me)];
  while (game.phase === "play") {
    if (!cycle && !boosted && !started && boostPool(me).length) {
      const stuck = !remaining.some((fighter) => {
        if (!fightersOf(me).includes(fighter)) return false;
        cur[me] = fighter;
        return canMoveNow();
      });
      if (stuck) {
        const prompt = askSpace(me, "promptManeuverDone", []);
        prompt.boostOptions = boostPool(me);
        prompt.confirm = true;
        prompt.undo = true;
        const answer = yield prompt;
        if (answer && typeof answer === "object") {
          yield* applyBoost(answer.boost);
          continue;
        }
        break;
      }
    }
    const fighter = yield* chooseMover(
      me,
      remaining,
      canMoveNow,
      {
        pool: () => (!cycle && !boosted && !started ? boostPool(me) : []),
        use: applyBoost,
      },
      true,
    );
    if (!fighter) break;
    remaining.splice(remaining.indexOf(fighter), 1);
    cur[me] = fighter;
    let moved = 0;
    const moveStart = spaceOf(me);
    const railVisited = new Set([spaceOf(me)]);
    let halted = false;
    while (!escapeReady(me, boosted) && game.phase === "play") {
      const left = halted ? 0 : limitOf(fighter) - moved;
      const crossing = astride(me);
      const doors = crossing ? [] : doorMoves(me, left);
      if (left <= 0 && !doors.length) break;
      const rails = railsFor(me);
      const hops =
        left > 0 ? stepOptions(me, cycling(fighter), left, rails) : new Map();
      if (rails && avoidsLoops(me)) {
        for (const id of railVisited) hops.delete(id);
      }
      if (!hops.size && !doors.length) break;
      const prompt = askSpace(
        me,
        !hops.size
          ? "promptDoor"
          : fighter === "hero"
            ? "promptMoveSpace"
            : "promptMoveSidekick",
        [...hops.keys()],
      );
      prompt.fighter = fighter;
      prompt.left = left;
      markMover(prompt, me, spaceOf(me), left, {
        through: cycling(fighter),
        rails,
        stepwise: cycling(fighter),
      });
      if (doors.length) prompt.doors = doors;
      prompt.costs = Object.fromEntries(hops);
      if (crossing) prompt.required = true;
      prompt.transit = transitOf(me, hops);
      prompt.boostOptions = !cycle && !boosted && !started ? boostPool(me) : [];
      if (cycling(fighter)) {
        const foe = other(me);
        prompt.unburned = fightersOf(foe)
          .filter((target) => !burned.has(target))
          .map((target) => fighterSpace(foe, target));
        prompt.burn = Object.fromEntries(
          [...hops.keys()].map((id) => [
            id,
            fightersOf(foe).filter(
              (target) =>
                !burned.has(target) &&
                standsIn(burnPath(me, spaceOf(me), id), foe, target),
            ).length,
          ]),
        );
      }
      prompt.undo = true;
      const routeTo = (id) =>
        cycling(fighter)
          ? burnRoute(me, spaceOf(me), id)
          : hopRoute(me, spaceOf(me), id, false);
      prompt.hazard = dangerOptions(me, prompt.options, routeTo);
      let answer = yield prompt;
      if (!answer && crossing) answer = [...hops.keys()][0];
      if (answer?.door) {
        moved += toggleDoor(me, answer.door);
        started = true;
        continue;
      }
      if (answer && typeof answer === "object") {
        yield* applyBoost(answer.boost);
        if (!fightersOf(me).includes(fighter)) break;
        continue;
      }
      if (!answer) break;
      if (cycling(fighter)) {
        const foe = other(me);
        for (const space of burnPath(me, spaceOf(me), answer)) {
          for (const target of fightersOf(foe)) {
            if (standsIn([space], foe, target)) burned.add(target);
          }
        }
      }
      trapStopped = false;
      const fromSpace = spaceOf(me);
      const end = cycling(fighter)
        ? undefined
        : yield* leaveFrom(me, me, answer, true, left);
      const route = end ? [end, answer] : routeTo(answer);
      place(me, answer, end);
      if (!actorGone(me)) crossDanger(me, route);
      notePaths(me, fromSpace, answer, cycling(fighter));
      if (boosted) clearFoot(me, end || fromSpace, answer, cycling(fighter));
      railVisited.add(answer);
      moved += hops.get(answer);
      started = true;
      if (game.phase !== "play" || actorGone(me)) break;
      if (trapStopped) {
        trapStopped = false;
        halted = true;
      }
    }
    leavePin(me, me);
    if (
      pl(me).insight &&
      fightersOf(me).includes(fighter) &&
      fighterSpace(me, fighter) !== moveStart
    ) {
      placeInsight(me, fighterSpace(me, fighter));
    }
    if (
      escapeReady(me, boosted) &&
      fightersOf(me).includes(fighter) &&
      game.phase === "play"
    ) {
      const places = anySpaces();
      if (places.length) {
        const prompt = askSpace(me, "promptEscapeArtist", places);
        prompt.fighter = fighter;
        const space = yield prompt;
        if (space) place(me, space);
      }
    }
    started = true;
  }
  if (started && game.phase === "play") {
    const done = askSpace(me, "promptManeuverDone", []);
    done.confirm = true;
    done.undo = true;
    yield done;
  }
  cur[me] = "hero";
  for (const target of burned) {
    if (game.phase !== "play") break;
    if (fightersOf(other(me)).includes(target)) damage(other(me), 1, target);
  }
  return true;
}

function terrainBonus(me, mine, foe, theirs) {
  const from = mine ? spacesOf(me, mine) : [];
  const to = theirs ? spacesOf(foe, theirs) : [];
  return from.some((id) =>
    active.spaceById.get(id)?.bonusTo.some((goal) => to.includes(goal)),
  )
    ? 1
    : 0;
}

function* useSchemeToken(me, fighter) {
  const token = tokenUnder(me, fighter, "scheme");
  const foe = other(me);
  log("logToken", { player: me, token: token.id });
  const show = (extra = {}) =>
    fx("token", me, {
      token: token.id,
      fighter,
      at: token.space,
      space: fighterSpace(me, fighter),
      ...extra,
    });
  if (token.id === "rocket-pack") {
    const options = active.map.spaces
      .map((space) => space.id)
      .filter((id) => !occupied().includes(id));
    if (!options.length) return;
    const space = yield askSpace(me, "promptRocketPack", options);
    if (!space) return;
    show({ to: space });
    withFighter(me, fighter, () => place(me, space));
    removeToken(token);
  } else if (token.id === "laser-turret") {
    const zones = zonesAt(me, fighter);
    const targets = fightersOf(foe).filter((target) =>
      zonesAt(foe, target).some((zone) => zones.includes(zone)),
    );
    if (!targets.length) {
      log("logNoTarget");
      return;
    }
    const target = yield* pickTarget(me, foe, targets);
    if (!target) return;
    show({
      targets: [
        { owner: foe, fighter: target, space: fighterSpace(foe, target) },
      ],
    });
    damage(foe, 2, target);
    removeToken(token);
  } else if (token.id === "first-aid-kit") {
    show();
    heal(me, 2, fighter);
    draw(me, 1);
    removeToken(token);
  } else if (token.id === "map-token") {
    show();
    turnFlags.anyRange[me] = fighter;
    removeToken(token);
  } else if (token.id === "payphone") {
    const pile = [...pl(me).discard];
    if (pile.length) {
      show();
      const ids = yield askCards(me, "promptPayphone", pile, {
        min: 1,
        max: 1,
      });
      for (const id of ids) {
        pl(me).discard.splice(pl(me).discard.indexOf(id), 1);
        pl(me).hand.push(id);
      }
    } else {
      log("logNoTarget");
    }
    removeToken(token);
  } else if (token.id === "helium-balloons") {
    show();
    removeToken(token);
    cur[me] = fighter;
    yield* walk(
      me,
      me,
      2,
      fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
      { fighter },
    );
    cur[me] = "hero";
    gainAction(1);
  } else if (token.id === "electrified-floor") {
    removeToken(token);
    const targets = [
      ...fightersInHeroZone(me, fighter).sort(
        (a, b) => Number(a.owner === me) - Number(b.owner === me),
      ),
      { owner: me, fighter },
    ];
    const zones = zonesAt(me, fighter);
    show({
      zone: active.map.spaces
        .filter((space) => space.zones.some((zone) => zones.includes(zone)))
        .map((space) => space.id),
      targets: targets.map((item) => ({
        ...item,
        space: fighterSpace(item.owner, item.fighter),
      })),
    });
    for (const target of targets) {
      if (game.phase !== "play") break;
      if (!fightersOf(target.owner).includes(target.fighter)) continue;
      damage(target.owner, 1, target.fighter);
    }
  } else if (token.id === "security-camera") {
    show();
    removeToken(token);
    if (pl(foe).hand.length && (yield* lookAtFoeHand(context(me, null)))) {
      yield askCards(me, "promptLookHand", [...pl(foe).hand], {
        min: 0,
        max: 0,
        skip: "gameLookDone",
      });
    }
    draw(me, 1);
  } else if (token.id === "secret-documents") {
    show();
    removeToken(token);
    for (const id of [...pl(me).hand]) discardFromHand(me, id);
    draw(me, 3);
  } else if (token.id === "xl-slushie") {
    show();
    heal(me, 3, fighter);
    removeToken(token);
  } else if (token.id === "zazoom") {
    show();
    const who = yield askChoice(me, "promptZazoomDeck", [
      { value: me, label: "gameZazoomOwn" },
      { value: foe, label: "gameZazoomFoe" },
    ]);
    const target = pl(who);
    const rest = target.deck.slice(0, 3);
    const order = [];
    while (rest.length > 1) {
      const ids = yield askCards(me, "promptZazoom", [...rest], {
        min: 1,
        max: 1,
      });
      const id = ids[0] || rest[0];
      rest.splice(rest.indexOf(id), 1);
      order.push(id);
    }
    order.push(...rest);
    target.deck = [...order, ...target.deck.slice(order.length)];
    removeToken(token);
  } else if (token.id === "brazier") {
    const schemes = pl(me).deck.filter((id) => {
      const card = getCard(id);
      return (
        isScheme(card) &&
        allowedFor(card, fighter, me) &&
        (cardEffects[card.key]?.canScheme?.(context(me, card)) ?? true)
      );
    });
    if (!schemes.length) {
      log("logNoTarget");
    } else {
      show();
      const ids = yield askCards(me, "promptBrazier", schemes, {
        min: 1,
        max: 1,
      });
      if (ids.length) {
        const card = getCard(ids[0]);
        pl(me).deck.splice(pl(me).deck.indexOf(card.id), 1);
        pl(me).deck = shuffle(pl(me).deck);
        log("logScheme", { player: me, card: card.name, cardId: card.id });
        removeToken(token);
        schemeBack = false;
        schemeDeck = false;
        yield* runEffect(me, card, "scheme", null);
        settleScheme(me, card);
        return;
      }
    }
    removeToken(token);
  } else if (token.id === "daily-bugle") {
    show();
    draw(me, 3);
    const hand = [...pl(me).hand];
    if (hand.length) {
      const ids = yield askCards(me, "promptDailyBugle", hand, {
        min: 1,
        max: 1,
      });
      for (const id of ids) {
        pl(me).hand.splice(pl(me).hand.indexOf(id), 1);
        pl(me).deck.push(id);
      }
    }
    removeToken(token);
  } else if (token.id === "astral-ring") {
    show();
    removeToken(token);
    yield* moveAll(me, 1, false);
    yield* moveAll(foe, 1, false);
  } else if (token.id === "emp-pulse-array") {
    show();
    for (const player of [me, foe]) {
      const hand = [...pl(player).hand];
      const count = Math.min(2, hand.length);
      if (!count) continue;
      const ids = yield askCards(player, "promptEmpDiscard", hand, {
        min: count,
        max: count,
      });
      for (const id of ids) discardFromHand(player, id);
      removeToken(token);
    }
  }
}

function pizzaParty(me) {
  if (game.phase !== "play" || hero(me).id !== "michelangelo") return;
  activeCard = hero(me).passive.name;
  draw(me, 1);
  activeCard = null;
}

function settleScheme(me, card) {
  if (schemeBack) {
    pl(me).hand.push(card.id);
    log("logAddToHand", { player: me, card: card.name, cardId: card.id });
  } else if (schemeDeck) shuffleIntoDeck(me, [card.id]);
  else if (tuckInvention(me, card) || routeTrick(me, card)) {
    schemeBack = false;
  } else if (cardEffects[card.key]?.ongoing) {
    discardOngoing(me);
    pl(me).ongoing = card.id;
    log("logOngoingStart", { player: me, card: card.name, cardId: card.id });
  } else pl(me).discard.push(card.id);
  schemeBack = false;
  schemeDeck = false;
}

function* scheme(me) {
  const alive = fightersOf(me);
  const options = pl(me).hand.filter((id) => {
    const card = getCard(id);
    return (
      isScheme(card) &&
      alive.some((fighter) => allowedFor(card, fighter, me)) &&
      (cardEffects[card.key]?.canScheme?.(context(me, card)) ?? true)
    );
  });
  const carriers = tokenFighters(me, "scheme");
  if (!options.length && !carriers.length) return false;
  let source = "card";
  if (carriers.length && options.length) {
    source = yield askChoice(me, "promptSchemeSource", [
      { value: "card", label: "gameSchemeCard" },
      { value: "token", label: "gameSchemeToken" },
      { value: "cancel", label: "gameCancel" },
    ]);
    if (source === "cancel") return false;
  } else if (!options.length) {
    source = "token";
  }
  if (source === "token") {
    let fighter = carriers[0];
    if (carriers.length > 1) {
      fighter = yield* pickFighter(me, "promptTokenFighter", carriers);
      if (!fighter) return false;
    }
    spendAction();
    pl(me).schemedTurn = game.turnNo;
    yield* useSchemeToken(me, fighter);
    yield* afterScheme(me, fighter === "hero", null);
    return true;
  }
  const ids = yield askCards(me, "promptSchemeCard", options, {
    min: 0,
    max: 1,
    skip: "gameCancel",
  });
  if (!ids.length) return false;

  spendAction();
  turnFlags.played[me] += 1;
  pl(me).schemedTurn = game.turnNo;
  const card = getCard(ids[0]);
  pl(me).hand.splice(pl(me).hand.indexOf(card.id), 1);
  log("logScheme", {
    player: me,
    card: card.name,
    cardId: card.id,
    act: 1,
  });
  schemeBack = false;
  schemeDeck = false;
  yield* runEffect(me, card, "scheme", null);
  settleScheme(me, card);
  yield* afterScheme(me, allowedFor(card, "hero", me), card);
  return true;
}

function* afterScheme(me, byHero, card) {
  if (
    game.phase === "play" &&
    inventionOf(me, "smoke-bomb") &&
    card?.key !== "smoke-bomb"
  ) {
    activeCard = getCard(inventionOf(me, "smoke-bomb")).name;
    gainAction(1);
    activeCard = null;
  }
  if (
    game.phase === "play" &&
    byHero &&
    leadIs(me, "Triss") &&
    fightersOf(me).includes("hero")
  ) {
    yield* trissBlast(me);
  }
  if (game.phase === "play" && glamourOn(me, "rhyme")) {
    activeCard = getCard(pl(me).glamour).name;
    gainAction(1);
    glamourFx(me, "rhyme");
    activeCard = null;
  }
  pizzaParty(me);
}

function* trissBlast(me) {
  const links = linksAt(me, "hero");
  const targets = [];
  for (const owner of [me, other(me)]) {
    for (const fighter of fightersOf(owner)) {
      if (owner === me && fighter === "hero") continue;
      if (standsIn(links, owner, fighter)) {
        targets.push({ owner, fighter });
      }
    }
  }
  if (!targets.length) return;
  let target = targets[0];
  if (targets.length > 1) {
    const space = yield askSpace(
      me,
      "promptTrissBlast",
      targets.map((item) => fighterSpace(item.owner, item.fighter)),
    );
    target =
      targets.find(
        (item) => fighterSpace(item.owner, item.fighter) === space,
      ) || target;
  }
  activeCard = "Merigold the Fearless";
  damage(target.owner, 2, target.fighter);
  activeCard = null;
}

let schemeBack = false;
let schemeDeck = false;

function inventionOf(player, key) {
  if (hero(player)?.id !== "donatello") return null;
  return (
    (pl(player).inventions || []).find((id) => getCard(id)?.key === key) || null
  );
}

function tuckInvention(player, card) {
  if (hero(player)?.id !== "donatello" || !card) return false;
  if (!cardEffects[card.key]?.invention) return false;
  const state = pl(player);
  if (!state.inventions) state.inventions = [];
  state.inventions.push(card.id);
  log("logInvention", { player, card: card.name, cardId: card.id });
  return true;
}

function fighterPortrait(owner, fighter) {
  if (fighter === "hero") return pl(owner).skin || hero(owner).image;
  const kid = kidOf(owner, fighter);
  return kid?.image || hero(owner).sidekick?.image || null;
}

function* whichAt(chooser, owner, fighters, space) {
  const here = fighters.filter(
    (fighter) => fighterSpace(owner, fighter) === space,
  );
  if (here.length <= 1) return here[0] || null;
  const tiny = here.filter((fighter) => isSmall(owner, fighter));
  const big = here.filter((fighter) => !isSmall(owner, fighter));
  if (!tiny.length || !big.length) return here[0];
  const choices = [...big, tiny[0]].map((fighter) => ({
    value: fighter,
    label: fighterName(owner, fighter),
    image: fighterPortrait(owner, fighter),
    small: false,
  }));
  const pick = yield askChoice(chooser, "promptWhichFighter", choices);
  return here.includes(pick) ? pick : here[0];
}

function* pickFighter(me, title, fighters) {
  if (fighters.length === 1) return fighters[0];
  const prompt = askSpace(
    me,
    title,
    fighters.map((fighter) => fighterSpace(me, fighter)),
  );
  prompt.undo = false;
  const space = yield prompt;
  if (!space) return null;
  return yield* whichAt(me, me, fighters, space);
}

function* pickTarget(me, foe, fighters) {
  if (fighters.length === 1) return fighters[0];
  const prompt = askSpace(
    me,
    "promptAttackTarget",
    fighters.map((fighter) => fighterSpace(foe, fighter)),
  );
  prompt.undo = false;
  const space = yield prompt;
  if (!space) return null;
  return yield* whichAt(me, foe, fighters, space);
}

function* offerBoostToken(player, fighter) {
  const token = tokenUnder(player, fighter, "boost");
  if (!token) return null;
  const use = yield askConfirm(player, "promptBoostToken");
  if (!use) return null;
  removeToken(token);
  log("logToken", { player, token: token.id });
  return token.id;
}

function* chooseAttack(me) {
  const foe = other(me);
  const choices = attackChoices(me);
  if (!choices.length) return null;

  const mine = yield* pickFighter(me, "promptAttackWith", [
    ...new Set(choices.map((item) => item.mine)),
  ]);
  if (!mine) return null;
  const theirs = yield* pickTarget(me, foe, [
    ...new Set(
      choices.filter((item) => item.mine === mine).map((item) => item.theirs),
    ),
  ]);
  if (!theirs) return null;

  cur[me] = mine;
  cur[foe] = theirs;

  const options = inRange(me, mine, theirs)
    ? attackCardsFor(me, mine)
    : attackCardsFor(me, mine).filter(
        (id) =>
          (getCard(id)?.key === "foul-purpose" && foulReach(me, mine)) ||
          (RANGED_KEYS.includes(getCard(id)?.key) &&
            facultyReach(me, mine, theirs)),
      );
  const attackIds = yield askCards(me, "promptAttackCard", options, {
    min: 0,
    max: 1,
    skip: "gameCancel",
  });
  if (!attackIds.length) {
    resetFighters();
    return null;
  }

  const freeAttack = game.turn === me && regularActions() === 0;
  spendAction();
  useFreeAttack(theirs);
  const anyRange = [true, mine].includes(turnFlags.anyRange[me]);
  if (anyRange) turnFlags.anyRange[me] = false;
  const attackCard = getCard(attackIds[0]);
  pl(me).hand.splice(pl(me).hand.indexOf(attackCard.id), 1);
  log("logAttack", { player: me, act: 1 });
  const attackToken = yield* offerBoostToken(me, mine);

  const overheat =
    freeAttack && hero(me).id === "deadman-danny" && mine === "hero";
  if (overheat) {
    pl(me).heat = 0;
    log("logOverheat", { player: me });
    const goal = spacesOf(foe, theirs);
    const busy = occupied().filter((id) => !spacesNow(me).includes(id));
    const dist = new Map(
      active.map.spaces.map((space) => [
        space.id,
        gapBetween([space.id], goal),
      ]),
    );
    const free = active.map.spaces
      .map((space) => space.id)
      .filter((id) => !busy.includes(id));
    const best = Math.min(...free.map((id) => dist.get(id)));
    const spots = free.filter((id) => dist.get(id) === best);
    let spot = spots[0];
    if (spots.length > 1) {
      spot = (yield askSpace(foe, "promptOverheatPlace", spots)) || spot;
    }
    setSpace(me, "hero", spot);
  }

  let faceDownId = null;
  if (
    hero(me).id === "king-arthur" &&
    mine === "hero" &&
    boostPool(me).length
  ) {
    const ids = yield askCards(me, "promptArthurBoost", boostPool(me), {
      min: 0,
      max: 1,
      skip: "gameSkipBoost",
    });
    if (ids.length) {
      faceDownId = ids[0];
      pl(me).hand.splice(pl(me).hand.indexOf(faceDownId), 1);
      log("logArthurBoostDown", { player: me });
    }
  }
  return {
    mine,
    theirs,
    attackCard,
    freeAttack,
    attackToken,
    overheat,
    faceDownId,
    anyRange,
  };
}

function* attack(me, forced = null) {
  const foe = other(me);
  const picked = forced || (yield* chooseAttack(me));
  if (!picked) return false;
  const { mine, attackCard, freeAttack, attackToken, overheat, faceDownId } =
    picked;
  let { theirs } = picked;
  cur[me] = mine;
  cur[foe] = theirs;
  turnFlags.attackedAny[me] = true;
  if (mine === "hero") {
    turnFlags.heroAttacked[me] = true;
    turnFlags.heroAttacks[me] = (turnFlags.heroAttacks[me] || 0) + 1;
  }
  if (forced) {
    if (forced.attackCard?.key !== "tricked-you") {
      log(
        forced.attackCard?.key === "bloody-reprise"
          ? "logReprise"
          : "logRelentless",
        { player: me },
      );
    }
  } else turnFlags.played[me] += 1;
  let attackPredict = null;
  if (!forced && cardEffects[attackCard.key]?.predictAttack) {
    const pick = yield askChoice(me, "promptPerfectShot", [
      { value: "skip", label: "gameSkip" },
      ...Array.from({ length: 10 }, (_, n) => ({
        value: String(n),
        label: String(n),
      })),
    ]);
    if (pick !== null && pick !== undefined && pick !== "skip") {
      attackPredict = Number(pick);
      log("logPredict", { player: me, n: attackPredict });
    }
  }
  let sensed = false;
  if (
    theirs === "hero" &&
    hero(foe).id === "abe-sapien" &&
    (pl(foe).intuition || 0) > 0
  ) {
    pl(foe).intuition -= 1;
    activeCard = hero(foe).passive.name;
    log("logIntuitionSpend", { player: foe });
    draw(foe, 1);
    activeCard = null;
    sensed = true;
  }
  const faceUp =
    Boolean(cardEffects[attackCard.key]?.faceUp) ||
    (["foul-purpose", "android-arms-missiles"].includes(attackCard.key) &&
      !inRange(me, mine, theirs)) ||
    attackPredict !== null ||
    sensed;
  game.combat = {
    faceDown: { p1: null, p2: null, [me]: faceDownId },
    attacker: me,
    defender: foe,
    anyRange: Boolean(picked.anyRange),
    stage: "defense",
    defense: "pending",
    fighters: { [me]: mine, [foe]: theirs },
    cardIds: { [me]: attackCard.id, [foe]: null },
    covers: { [me]: attackCard.heroId, [foe]: null },
    revealed: { p1: null, p2: null, [me]: faceUp ? attackCard.id : null },
    // Карти, відкриті обом з моменту вибору захисту (видно під час immediate/boost).
    shown: { p1: null, p2: null },
    announcedValue: hero(foe).id === "spider-man" ? attackCard.value : null,
    terrain: terrainBonus(me, mine, foe, theirs),
    fxFrom: game.fxSeq,
    boost: { p1: false, p2: false },
    boostTotal: { p1: 0, p2: 0 },
    token: { p1: null, p2: null, [me]: attackToken },
    rescue: { p1: false, p2: false },
    pending: { p1: false, p2: false },
    immune: { p1: false, p2: false },
    reveals: [],
    free: freeAttack,
    overheat,
    noHeat: overheat,
    ruse: false,
  };

  let ruse = false;
  if (
    !forced &&
    hero(me).id === "george-washington" &&
    (pl(me).ruse || 0) > 0 &&
    (yield askConfirm(me, "promptUseRuse"))
  ) {
    pl(me).ruse -= 1;
    ruse = true;
    game.combat.ruse = true;
    log("logRuse", { player: me, n: pl(me).ruse });
    if (pl(foe).hand.length && (yield askConfirm(foe, "promptRemoveRuse"))) {
      voluntaryDiscard = true;
      discardRandom(foe, 1);
      voluntaryDiscard = false;
      ruse = false;
      game.combat.ruse = false;
      log("logRuseRemoved", { player: foe });
    }
  }

  theirs = yield* glamourJealousy(foe, theirs);
  let defenseCard = null;
  const defenseOptions = pl(foe).hand.filter((id) => {
    const card = getCard(id);
    return canDefendWith(card, foe) && allowedFor(card, theirs, foe);
  });
  const defensePrompt = askCards(foe, "promptDefenseCard", defenseOptions, {
    min: 0,
    max: 1,
    skip: "gameNoDefense",
  });
  if (attackToken) {
    defensePrompt.hint = {
      key: "promptAttackToken",
      n: TOKENS[attackToken].value,
    };
  }
  if (faceDownId) defensePrompt.hint = { key: "promptArthurFaceDown" };
  if (hero(foe).id === "spider-man") {
    defensePrompt.hint = { key: "promptSpideySense", n: attackCard.value };
  }
  const defenseIds = yield defensePrompt;
  if (game.skips) {
    game.skips[foe] =
      defenseOptions.length && !defenseIds.length
        ? { hand: pl(foe).hand.length, deck: pl(foe).deck.length }
        : null;
  }
  if (defenseIds.length) {
    defenseCard = getCard(defenseIds[0]);
    pl(foe).hand.splice(pl(foe).hand.indexOf(defenseCard.id), 1);
    turnFlags.played[foe] += 1;
  }
  let predicted = null;
  if (defenseCard && cardEffects[defenseCard.key]?.predict) {
    game.combat.revealed[foe] = defenseCard.id;
    const pick = yield askChoice(
      foe,
      "promptElementary",
      Array.from({ length: 10 }, (_, n) => ({
        value: String(n),
        label: String(n),
      })),
    );
    predicted = Number(pick ?? 0);
    log("logPredict", { player: foe, n: predicted });
  }
  const defenseToken = defenseCard ? yield* offerBoostToken(foe, theirs) : null;
  game.combat.token[foe] = defenseToken;
  game.combat.defense = defenseCard ? "card" : "none";
  game.combat.cardIds[foe] = defenseCard ? defenseCard.id : null;
  game.combat.covers[foe] = defenseCard ? defenseCard.heroId : null;
  game.combat.shown[me] = attackCard.id;
  game.combat.shown[foe] = defenseCard ? defenseCard.id : null;
  game.combat.stage = "immediate";

  if (game.bot && !simulating) {
    const shownCard = (player) => (player === me ? attackCard : defenseCard);
    yield {
      kind: "info",
      player: null,
      title: "gameCardsShown",
      combat: {
        preview: true,
        attacker: me,
        defender: foe,
        fighters: { [me]: mine, [foe]: theirs },
        cardIds: {
          [me]: attackCard.id,
          [foe]: defenseCard ? defenseCard.id : null,
        },
        values: { p1: 0, p2: 0 },
        base: {
          p1: shownCard("p1") ? shownCard("p1").value : 0,
          p2: shownCard("p2") ? shownCard("p2").value : 0,
        },
      },
    };
    if (game.phase !== "play" || !game.combat) return true;
  }

  const combat = {
    ruse,
    echo: forced?.echo ?? null,
    attacker: me,
    defender: foe,
    fighters: { [me]: mine, [foe]: theirs },
    predicted: { [foe]: predicted, [me]: attackPredict },
    memberAtPlay: {
      [me]: fighterName(me, mine),
      [foe]: theirs ? fighterName(foe, theirs) : null,
    },
    cards: { [me]: attackCard, [foe]: defenseCard },
    canceled: { p1: false, p2: false },
    taken: { p1: 0, p2: 0 },
    won: { p1: false, p2: false },
    values: { p1: 0, p2: 0 },
    returnToHand: { p1: false, p2: false },
    kept: { p1: false, p2: false },
    ransomPaid: { p1: 0, p2: 0 },
    immediateDone: { p1: false, p2: false },
    boosts: { p1: 0, p2: 0 },
    boostCardIds: { p1: null, p2: null },
    boostLists: { p1: [], p2: [] },
    declaredInRange: inRange(me, mine, theirs),
  };
  liveCombat = combat;

  const committed = {
    p1: { ignored: false, locked: false },
    p2: { ignored: false, locked: false },
  };
  const players = [foe, me];
  for (const player of players) {
    const card = combat.cards[player];
    if (card && (!combat.canceled[player] || combat.keepImmediate?.[player])) {
      yield* runEffect(player, card, "immediate", combat);
      const effect = cardEffects[card.key];
      if (effect?.immediateValue && !combat.canceled[player]) {
        const ctx = context(player, card, combat);
        if (effect.ignoreFoeValue?.(ctx))
          committed[other(player)].ignored = true;
        if (effect.lockFoeValue?.(ctx)) committed[other(player)].locked = true;
      }
    }
    combat.immediateDone[player] = true;
  }
  if (game.phase !== "play" || !game.combat) return true;
  if (leadIs(me, "Yennefer") && mine === "hero" && boostPool(me).length) {
    activeCard = "Sorceress of Vengerberg";
    yield* offerBoost(me, combat);
    activeCard = null;
  }
  if (game.phase !== "play" || !game.combat) return true;

  game.combat.stage = "boost";
  for (const player of players) {
    const card = combat.cards[player];
    game.combat.rescue[player] = Boolean(
      card && !combat.canceled[player] && cardEffects[card.key]?.rescue,
    );
  }
  const boosts = combat.boosts;
  const boostCardIds = combat.boostCardIds;
  const boostLists = combat.boostLists;
  const baseValues = { p1: 0, p2: 0 };
  const extras = { p1: [], p2: [] };
  const heroPassiveName = (player) =>
    hero(player).passive?.name || hero(player).name;
  if (faceDownId) {
    const down = getCard(faceDownId);
    pl(me).discard.push(faceDownId);
    fx("discard", me, { cardId: faceDownId });
    if (combat.canceled[me]) {
      log("logArthurBoostLost", { player: me });
    } else {
      const downBoost = down.boostDie
        ? yield* boostValue(me, down)
        : down.boost;
      boosts[me] += downBoost;
      game.combat.boostTotal[me] = boosts[me];
      boostCardIds[me] = faceDownId;
      boostLists[me].push(faceDownId);
      game.combat.boost[me] = true;
      afterBoost(me);
      log("logArthurBoostUsed", {
        player: me,
        card: down.name,
        cardId: faceDownId,
        n: downBoost,
      });
      yield* boostedWith(me, down, combat);
    }
  }
  for (const player of players) {
    const card = combat.cards[player];
    const effect = card && cardEffects[card.key];
    if (
      card &&
      !combat.canceled[player] &&
      effect?.canBoost?.(context(player, card, combat))
    ) {
      const times = effect.maxBoosts?.(context(player, card, combat)) ?? 1;
      for (let i = 0; i < times && boostPool(player).length; i++) {
        const ids = yield askCards(player, "promptBoost", boostPool(player), {
          min: 0,
          max: 1,
          skip: "gameSkipBoost",
        });
        if (!ids.length) {
          if (!i) log("logBoostSkip", { player });
          break;
        }
        const boostCard = spendBoostCard(player, ids[0]);
        if (!boostCard) break;
        boosts[player] += yield* boostValue(player, boostCard);
        game.combat.boostTotal[player] = boosts[player];
        boostCardIds[player] = boostCard.id;
        boostLists[player].push(boostCard.id);
        game.combat.boost[player] = true;
        afterBoost(player);
        effect.onBoost?.(context(player, card, combat));
        yield* boostedWith(player, boostCard, combat);
      }
    }
    const radar =
      card &&
      hero(player).id === "daredevil" &&
      combat.fighters[player] === "hero" &&
      pl(player).hand.length <= 2 &&
      pl(player).deck.length > 0
        ? 1
        : 0;
    const blind =
      (combat.canceled[player]
        ? 0
        : effect?.blindBoost?.(context(player, card, combat)) || 0) + radar;
    const most = Math.min(blind, pl(player).deck.length);
    let times = 0;
    if (card && (!combat.canceled[player] || radar) && most > 1) {
      const pick = yield askChoice(player, "promptBlindBoostTimes", [
        { value: "0", label: "gameBlindNone" },
        ...Array.from({ length: most }, (_, index) => ({
          value: String(index + 1),
          label: index ? "gameBlindTwice" : "gameBlindOnce",
        })),
      ]);
      times = Math.max(0, Math.min(most, Number(pick) || 0));
    } else if (card && (!combat.canceled[player] || radar) && most === 1) {
      times = (yield askConfirm(player, "promptBlindBoost")) ? 1 : 0;
    }
    for (let i = 0; i < times; i++) {
      if (!pl(player).deck.length) break;
      const id = pl(player).deck.shift();
      pl(player).discard.push(id);
      const boostCard = getCard(id);
      const blindValue = boostCard.boostDie
        ? yield* boostValue(player, boostCard)
        : boostCard.boost;
      boosts[player] += blindValue;
      boostCardIds[player] = id;
      boostLists[player].push(id);
      game.combat.boost[player] = true;
      log("logBlindBoost", {
        player,
        card: boostCard.name,
        cardId: id,
        n: blindValue,
      });
      fx("discard", player, { cardId: id });
    }
    if (effect?.during && !combat.canceled[player] && game.phase === "play") {
      yield* runEffect(player, card, "during", combat);
    }
    if (
      card &&
      !combat.canceled[player] &&
      game.phase === "play" &&
      (REVEAL_SCENES.has(card.key) ||
        (card.key === "cha-ching" && boostLists[player].length))
    ) {
      context(player, card, combat).show();
    }
    if (game.phase !== "play" || !game.combat) return true;
  }

  const tokenBoost = { p1: null, p2: null };
  for (const player of players) {
    const id = game.combat.token[player];
    if (!id) continue;
    if (combat.canceled[player]) {
      log("logTokenCanceled", { token: id });
      continue;
    }
    boosts[player] += TOKENS[id].value;
    tokenBoost[player] = id;
    game.combat.boost[player] = true;
  }

  if (game.phase !== "play" || !game.combat) return true;

  const gadget = gadgetFor(me, mine, combat.cards[me], combat);
  if (gadget === "hypnoray" && combat.cards[me]) {
    const foeValue = combat.cards[foe] ? combat.cards[foe].value : 0;
    const top = pl(foe).deck[0];
    if (combat.cards[me].value < foeValue && top) {
      noteReveal(me, top);
      log("logRevealTop", {
        player: me,
        card: getCard(top).name,
        cardId: top,
      });
      boosts[me] += yield* rollBoost(foe, top, "min");
      game.combat.boost[me] = true;
    }
  }

  const locked = { p1: committed.p1.locked, p2: committed.p2.locked };
  const ignored = { p1: committed.p1.ignored, p2: committed.p2.ignored };
  for (const player of players) {
    const card = combat.cards[player];
    const effect = card && cardEffects[card.key];
    if (
      effect?.lockFoeValue &&
      !combat.canceled[player] &&
      effect.lockFoeValue(context(player, card, combat))
    ) {
      locked[other(player)] = true;
    }
    if (
      effect?.ignoreSelfValue &&
      effect.ignoreSelfValue(context(player, card, combat))
    ) {
      ignored[player] = true;
    }
    if (
      effect?.ignoreFoeValue &&
      !combat.canceled[player] &&
      effect.ignoreFoeValue(context(player, card, combat))
    ) {
      ignored[other(player)] = true;
    }
    if (
      effect?.ignoreFoeCard &&
      !combat.canceled[player] &&
      effect.ignoreFoeCard(context(player, card, combat))
    ) {
      const target = other(player);
      ignored[target] = true;
      const targetCard = combat.cards[target];
      if (
        targetCard &&
        hero(target).id !== "winter-soldier" &&
        !ciriLocked(target) &&
        !holmesLocked(target, targetCard) &&
        !cardEffects[targetCard.key]?.uncancelable
      ) {
        combat.canceled[target] = true;
      }
    }
  }

  for (const player of players) {
    const card = combat.cards[player];
    const read =
      card &&
      !combat.canceled[player] &&
      cardEffects[card.key]?.dieRead?.(context(player, card, combat));
    if (read?.[1]) yield* rollBoost(...read);
  }
  if (game.phase !== "play" || !game.combat) return true;

  const wished = (player) =>
    Boolean(turnFlags.wish4?.[player]) && game.turn === player;
  const lockedTo = (player, card) => (wished(player) ? 4 : card.value);
  for (const player of players) {
    if (combat.cards[player] && wished(player)) locked[player] = true;
  }
  const slotOrder = [combat.defender, other(combat.defender)];
  const swapSlot =
    combat.freyja && combat.cards[me] && combat.cards[foe]
      ? slotOrder.indexOf(combat.freyja)
      : -1;
  const swapStart = {};
  if (swapSlot >= 0) {
    const before = {};
    for (const player of players) {
      const card = combat.cards[player];
      const effect = cardEffects[card.key];
      const otherCard = combat.cards[other(player)];
      const otherEffect = cardEffects[otherCard.key];
      let value = card.value;
      if (otherEffect?.foeBase && !combat.canceled[other(player)]) {
        const base = otherEffect.foeBase(
          context(other(player), otherCard, combat),
          card,
        );
        if (base !== null && base !== undefined) value = base;
      }
      if (combat.shrink?.[player]) {
        value = Math.max(0, value - combat.shrink[player]);
      }
      for (const slot of slotOrder.slice(0, swapSlot + 1)) {
        if (slot === player) {
          if (effect?.value && !combat.canceled[player]) {
            value = effect.value(context(player, card, combat), value);
          }
        } else if (otherEffect?.foeValue && !combat.canceled[other(player)]) {
          value = otherEffect.foeValue(
            context(other(player), otherCard, combat),
            card,
            value,
          );
        }
      }
      before[player] = value;
    }
    for (const player of players) swapStart[player] = before[other(player)];
  }
  for (const player of players) {
    const card = combat.cards[player];
    if (!card) continue;
    let value = card.value;
    const effect = cardEffects[card.key];
    const otherCard = combat.cards[other(player)];
    const otherEffect = otherCard && cardEffects[otherCard.key];
    const steps = [];
    const step = (source, next) => {
      if (next !== value) {
        steps.push(
          source.id
            ? { cardId: source.id, n: next - value }
            : { name: source.name, n: next - value },
        );
      }
      value = next;
    };
    if (otherEffect?.foeBase && !combat.canceled[other(player)]) {
      const base = otherEffect.foeBase(
        context(other(player), otherCard, combat),
        card,
      );
      if (base !== null && base !== undefined) step(otherCard, base);
    }
    if (combat.shrink?.[player]) {
      step(
        otherCard || { name: card.name },
        Math.max(0, value - combat.shrink[player]),
      );
    }
    const applySlot = (slot) => {
      if (slot === player) {
        if (effect?.value && !combat.canceled[player]) {
          step(card, effect.value(context(player, card, combat), value));
        }
      } else if (otherEffect?.foeValue && !combat.canceled[other(player)]) {
        step(
          otherCard,
          otherEffect.foeValue(
            context(other(player), otherCard, combat),
            card,
            value,
          ),
        );
      }
    };
    if (swapSlot >= 0) {
      slotOrder.slice(0, swapSlot + 1).forEach(applySlot);
      const swapped = swapStart[player];
      if (swapped !== value) {
        steps.push({ key: "gameFreyjaSwap", n: swapped - value });
      }
      value = swapped;
      slotOrder.slice(swapSlot + 1).forEach(applySlot);
    } else {
      slotOrder.forEach(applySlot);
    }
    if (locked[player]) value = lockedTo(player, card);
    if (ignored[player]) value = 0;
    baseValues[player] = value;
    if (value !== card.value) {
      if (locked[player] || ignored[player]) {
        extras[player].push({
          name: ignored[player]
            ? combat.cards[other(player)]?.name || card.name
            : card.name,
          n: value - card.value,
          lock: true,
        });
      } else {
        extras[player].push(...steps);
      }
    }
    let total = value + boosts[player];
    if (effect?.finalValue && !combat.canceled[player]) {
      const before = total;
      total = effect.finalValue(context(player, card, combat), total);
      if (!locked[player] && total !== before) {
        extras[player].push({ cardId: card.id, n: total - before });
      }
    }
    if (locked[player]) total = ignored[player] ? 0 : lockedTo(player, card);
    if (
      player !== me &&
      !locked[player] &&
      !ignored[player] &&
      !combat.canceled[player] &&
      combat.fighters[player] === "hero" &&
      card.type !== "attack" &&
      onFog(player)
    ) {
      total += 1;
      extras[player].push({ key: "gameFogValue", n: 1 });
    }
    if (
      !locked[player] &&
      !ignored[player] &&
      masterStrategist(player, combat.fighters[player])
    ) {
      total += 1;
      extras[player].push({ name: heroPassiveName(player), n: 1 });
    }
    if (
      !locked[player] &&
      !ignored[player] &&
      hero(player).id === "alice" &&
      combat.fighters[player] === "hero"
    ) {
      const size = pl(player).size;
      const n =
        size === "big" && player === me
          ? 2
          : size === "small" && player !== me
            ? 1
            : 0;
      if (n) {
        total += n;
        extras[player].push({ name: heroPassiveName(player), n });
      }
    }
    if (
      !locked[player] &&
      !ignored[player] &&
      hero(player).id === "moon-knight" &&
      combat.fighters[player] === "hero"
    ) {
      const identity = pl(player).identity;
      const n =
        identity === "khonshu" && player === me
          ? 2
          : identity === "mr" && player !== me
            ? 1
            : 0;
      if (n) {
        total += n;
        extras[player].push({ name: heroPassiveName(player), n });
      }
    }
    combat.values[player] = total;
  }
  const terrain = terrainBonus(
    me,
    combat.fighters[me],
    foe,
    combat.fighters[foe],
  );
  game.combat.terrain = terrain;
  const pack = raptorPack(me, combat);
  const question =
    hero(me).id === "hamlet" &&
    game.question[me] === "not" &&
    combat.fighters[me] === "hero"
      ? 2
      : 0;
  const pearls =
    hero(me).id === "annie-christmas" &&
    combat.fighters[me] === "hero" &&
    pl(me).hp < fighterHp(foe, combat.fighters[foe])
      ? 2
      : 0;
  const heated =
    hero(me).id === "deadman-danny" && combat.fighters[me] === "hero"
      ? (combat.overheat ? 2 : 0) +
        (pl(me).ongoing && getCard(pl(me).ongoing).key === "strix-salvo"
          ? 1
          : 0)
      : 0;
  const wrath = patroclusDown(me) && combat.fighters[me] === "hero" ? 2 : 0;
  const fist = combat.fighters[me] === "hero" && upgradeOn(me, "fist") ? 1 : 0;
  const rage = enraged(me) ? 1 : 0;
  const logan =
    hero(me).id === "deadpool" &&
    /logan/i.test(game.seatInfo?.[foe]?.nick || "")
      ? 5
      : 0;
  const crown =
    hero(me).id === "hellboy" && combat.fighters[me] === "hero" && anungOn(me)
      ? 2
      : 0;
  const heart =
    hero(me).id === "ancient-leshen" &&
    combat.fighters[me] === "hero" &&
    (turnFlags.heroAttacks[me] || 0) >= 2
      ? 3
      : 0;
  const sting =
    hero(me).id === "muhammad-ali" &&
    combat.fighters[me] === "hero" &&
    pl(me).stance === "sting"
      ? 2
      : 0;
  const firstHero =
    hero(me).id === "golden-bat" &&
    combat.fighters[me] === "hero" &&
    !turnFlags.maneuvered[me]
      ? 2
      : 0;
  const pushSourced = (amount, sources) => {
    let rest = amount;
    for (const src of sources) {
      extras[me].push({ cardId: src.cardId, n: src.n });
      rest -= src.n;
    }
    if (rest) extras[me].push({ key: "gameBonusPlain", n: rest });
  };
  const srcs = turnFlags.bonusSrc?.[me] || [];
  if (turnFlags.attackBonus[me]) {
    pushSourced(
      turnFlags.attackBonus[me],
      srcs.filter((src) => !src.hero),
    );
  }
  const belt = pl(me).nextBonus || 0;
  if (belt) {
    const beltSrc = pl(me).nextBonusSrc || [];
    pl(me).nextBonus = 0;
    pl(me).nextBonusSrc = [];
    pushSourced(belt, beltSrc);
  }
  const heroBonus =
    combat.fighters[me] === "hero" ? turnFlags.heroBonus[me] : 0;
  if (heroBonus) {
    pushSourced(
      heroBonus,
      srcs.filter((src) => src.hero),
    );
  }
  for (const n of [
    pack,
    question,
    pearls,
    heated,
    firstHero,
    wrath,
    sting,
    heart,
    crown,
    fist,
    rage,
    logan,
  ]) {
    if (n) extras[me].push({ name: heroPassiveName(me), n });
  }
  combat.values[me] +=
    turnFlags.attackBonus[me] +
    belt +
    heroBonus +
    terrain +
    pack +
    question +
    pearls +
    heated +
    firstHero +
    wrath +
    sting +
    heart +
    crown +
    fist +
    rage +
    logan;
  if (ignored[me]) combat.values[me] = 0;
  if (wished(me) && combat.cards[me]) {
    combat.values[me] = ignored[me] ? 0 : 4;
  }
  const grenade = inventionOf(me, "electro-grenade");
  if (grenade && combat.cards[me] && !ignored[me] && !wished(me)) {
    combat.values[me] += 1;
    extras[me].push({ cardId: grenade, n: 1 });
  }
  for (const side of [me, foe]) {
    const rush = pl(side).ongoing;
    if (
      rush &&
      getCard(rush)?.key === "fight-or-flight" &&
      combat.cards[side] &&
      !ignored[side]
    ) {
      combat.values[side] += 1;
      extras[side].push({ cardId: rush, n: 1 });
    }
  }
  const grid = inventionOf(foe, "self-defense-grid");
  if (grid && combat.cards[foe] && !ignored[foe]) {
    combat.values[foe] += 1;
    extras[foe].push({ cardId: grid, n: 1 });
  }

  for (const side of [me, foe]) {
    if (locked[side] && combat.cards[side] && !ignored[side]) {
      combat.values[side] = lockedTo(side, combat.cards[side]);
      extras[side] = extras[side].filter((extra) => extra.lock);
    }
  }

  const raw = Math.max(0, combat.values[me] - combat.values[foe]);
  let dealt = raw;
  const capEffect =
    combat.cards[foe] && cardEffects[combat.cards[foe].key]?.damageCap;
  if (capEffect && !combat.canceled[foe]) {
    dealt = Math.min(dealt, capEffect(context(foe, combat.cards[foe], combat)));
  }
  const toughened =
    hero(foe).id === "luke-cage" && combat.fighters[foe] === "hero";
  if (toughened) dealt = Math.max(0, dealt - 2);
  const attackerWon = dealt > 0;
  combat.taken[foe] = dealt;
  combat.lost = {
    ...(combat.lost || {}),
    [foe]: Math.min(dealt, fighterHp(foe, combat.fighters[foe]) || 0),
  };
  combat.attackerName = fighterName(me, combat.fighters[me]);
  combat.won[me] = attackerWon;
  combat.won[foe] = !attackerWon;
  for (const player of [me, foe]) {
    const deemed = combat.cards[player];
    if (
      deemed &&
      !combat.canceled[player] &&
      cardEffects[deemed.key]?.deemedWon
    ) {
      combat.won[player] = true;
      combat.won[other(player)] = false;
    }
  }
  const blindIds = new Set(
    game.log
      .filter((entry) => entry.key === "logBlindBoost")
      .map((entry) => entry.params.cardId),
  );
  for (const player of [me, foe]) {
    const card = combat.cards[player];
    if (!card) {
      log("logRevealNoDefense", { player });
      continue;
    }
    log(player === me ? "logRevealAttack" : "logRevealDefense", {
      player,
      card: card.name,
      cardId: card.id,
      n: baseValues[player],
    });
    if (combat.canceled[player]) log("logRevealCanceled", { player });
    for (const id of boostLists[player]) {
      if (blindIds.has(id)) continue;
      log("logRevealBoost", {
        player,
        card: getCard(id).name,
        cardId: id,
        n: shownBoost(id),
      });
    }
  }
  log("logCombat", {
    attacker: me,
    a: combat.values[me],
    defender: foe,
    d: combat.values[foe],
  });

  game.combat.stage = "reveal";
  const revealInfo = () => ({
    kind: "info",
    player: null,
    title: "gameReveal",
    combat: {
      attacker: me,
      defender: foe,
      fighters: { ...combat.fighters },
      cardIds: {
        [me]: combat.cards[me] ? combat.cards[me].id : null,
        [foe]: combat.cards[foe] ? combat.cards[foe].id : null,
      },
      values: { ...combat.values },
      boosts: { ...boosts },
      boostCardIds: { ...boostCardIds },
      boostCardLists: { p1: [...boostLists.p1], p2: [...boostLists.p2] },
      reveals: [...(game.combat?.reveals || [])],
      tokenBoost: { ...tokenBoost },
      base: {
        p1: combat.cards.p1 ? combat.cards.p1.value : baseValues.p1,
        p2: combat.cards.p2 ? combat.cards.p2.value : baseValues.p2,
      },
      extras: { p1: [...extras.p1], p2: [...extras.p2] },
      terrain,
      dealt,
    },
  });
  const shownReveals = (game.combat?.reveals || []).length;
  yield revealInfo();

  if (dealt > 0) {
    turnFlags.combatDealt[me] += dealt;
    damageSrc = combat.cards[me] ? combat.cards[me].name : null;
    combatHit = true;
    const mirror =
      combat.cards[foe] &&
      !combat.canceled[foe] &&
      cardEffects[combat.cards[foe].key]?.reflectDamage;
    if (mirror && fightersOf(me).includes(combat.fighters[me])) {
      log("logReflect", { player: foe, n: dealt });
      damage(me, dealt, combat.fighters[me]);
    } else if (!mirror) {
      damage(foe, dealt, combat.damageTo?.[foe] || cur[foe]);
    }
    combatHit = false;
    damageSrc = null;
    if (game.shield?.length) yield* resolveShield();
    if (
      game.phase === "play" &&
      hero(me).id === "abe-sapien" &&
      combat.fighters[me] === "hero" &&
      (pl(me).intuition || 0) < 2 &&
      hitNextTo(me)
    ) {
      pl(me).intuition = (pl(me).intuition || 0) + 1;
      log("logIntuitionGain", { player: me, n: pl(me).intuition });
    }
  } else log("logNoDamage");
  if (
    dealt > 0 &&
    game.phase === "play" &&
    combat.fighters[foe] === "hero" &&
    hero(foe).id === "blackbeard"
  ) {
    payCoin(foe);
  }

  for (const player of players) {
    if (combat.won[player]) turnFlags.wonCombat[player] = true;
    else {
      if (
        !turnFlags.lostCombat[player] &&
        game.turn === player &&
        hero(player).id === "raphael" &&
        game.phase === "play"
      ) {
        log("logAngerIssues", { player });
        gainAction(1);
      }
      turnFlags.lostCombat[player] = true;
    }
  }

  if (game.combat) game.combat.stage = "after";
  let turnEnded = false;
  for (const player of players) {
    const card = combat.cards[player];
    if (turnEnded || !card || combat.canceled[player]) continue;
    if (combat.noAfter?.[player]) continue;
    if (pl(player).dormant) continue;
    if (combat.silly?.[other(player)] && combat.won[other(player)]) continue;
    if (game.phase !== "play") continue;
    yield* runEffect(player, card, "after", combat);
    if (cardEffects[card.key]?.endsTurn && game.actions <= 0) turnEnded = true;
  }

  if (
    game.phase === "play" &&
    game.combat &&
    game.combat.reveals.length > shownReveals
  ) {
    yield revealInfo();
  }

  if (
    game.phase === "play" &&
    gadget === "tonic" &&
    combat.cards[me] &&
    combat.cards[me].value > (combat.cards[foe] ? combat.cards[foe].value : 0)
  ) {
    heal(me, 1, "hero");
  }

  for (const player of players) {
    const card = combat.cards[player];
    if (
      game.phase === "play" &&
      card &&
      combat.fighters[player] === "hero" &&
      hero(player).id === "doctor-strange" &&
      !combat.returnToHand[player]
    ) {
      beginAnnounce(player, card, "after");
      const ok = yield askConfirm(player, "promptDarkPact");
      if (ok) {
        activeCard = hero(player).passive.name;
        log("logDarkPact", { player, card: card.name, cardId: card.id });
        damage(player, 1, "hero");
        activeCard = null;
        if (game.phase === "play") {
          pl(player).deck.push(card.id);
          combat.kept[player] = true;
          draw(player, 1);
        }
      }
      endAnnounce();
    }
  }

  if (
    game.phase === "play" &&
    !turnEnded &&
    hero(me).id === "chupacabra" &&
    combat.fighters[me] === "hero"
  ) {
    const ok = yield askConfirm(me, "promptHunger");
    if (ok) {
      activeCard = hero(me).passive.name;
      log("logHunger", { player: me });
      draw(me, 1);
      activeCard = null;
    }
  }

  if (
    game.phase === "play" &&
    hero(me).id === "agent-venom" &&
    combat.fighters[me] === "hero" &&
    combat.cards[foe] &&
    pl(foe).discard.some((id) => getCard(id).key === combat.cards[foe].key)
  ) {
    activeCard = hero(me).passive.name;
    log("logSymbioticBond", {
      player: me,
      card: combat.cards[foe].name,
      cardId: combat.cards[foe].id,
    });
    heal(me, 2, "hero");
    activeCard = null;
  }

  if (
    game.phase === "play" &&
    hero(me).id === "deadman-danny" &&
    combat.fighters[me] === "hero"
  ) {
    activeCard = hero(me).passive.name;
    if (combat.overheat && !combat.won[me]) discardRandom(me, 1);
    if (!combat.noHeat) gainHeat(me, 1);
    activeCard = null;
  }

  pizzaParty(me);

  for (const player of players) {
    if (
      game.phase === "play" &&
      combat.won[player] &&
      combat.fighters[player] === "hero" &&
      patroclusDown(player)
    ) {
      activeCard = hero(player).passive.name;
      draw(player, 1);
      activeCard = null;
    }
  }

  if (
    game.phase === "play" &&
    hero(me).id === "deadpool" &&
    combat.fighters[me] === "hero" &&
    pl(me).hp > 0
  ) {
    activeCard = hero(me).passive.name;
    if (pl(me).hp < pl(me).maxHp) {
      showCard(me, "deadpool/regen", combat, { targets: [] });
    }
    heal(me, 1, "hero");
    activeCard = null;
  }

  if (
    game.phase === "play" &&
    hero(me).id === "muhammad-ali" &&
    combat.fighters[me] === "hero" &&
    combat.won[me]
  ) {
    pl(me).stance = pl(me).stance === "float" ? "sting" : "float";
    log(pl(me).stance === "float" ? "logStanceFloat" : "logStanceSting", {
      player: me,
    });
  }

  if (
    game.phase === "play" &&
    combat.fighters[me] === "hero" &&
    upgradeOn(me, "magnetron") &&
    pl(me).deck.length > 0 &&
    (yield askConfirm(me, "promptMagnetronDraw"))
  ) {
    activeCard = "Cavity Magnetron";
    draw(me, 1);
    activeCard = null;
  }

  for (const player of [me, foe]) {
    if (game.phase === "play" && ongoingIs(player, "unicorn-ally")) {
      activeCard = getCard(pl(player).ongoing).name;
      draw(player, 1);
      activeCard = null;
    }
  }

  if (game.phase === "play" && hero(me).id === "angel" && !combat.won[me]) {
    activeCard = hero(me).passive.name;
    draw(me, 1);
    activeCard = null;
  }

  if (
    game.phase === "play" &&
    hero(me).id === "cloak-dagger" &&
    (combat.taken[foe] || 0) >= 2
  ) {
    activeCard = hero(me).passive.name;
    if (combat.attackerName === "Cloak" && pl(foe).hand.length) {
      const ids = yield askCards(foe, "promptDiscardOne", [...pl(foe).hand], {
        min: 1,
        max: 1,
      });
      if (ids[0]) discardFromHand(foe, ids[0]);
    } else if (combat.attackerName === "Dagger") {
      gainAction(1);
    }
    activeCard = null;
  }

  if (game.phase === "play" && !turnEnded && hero(me).id === "robin-hood") {
    const fighter = cur[me];
    const alive = fighter === "hero" || !kidOf(me, fighter)?.down;
    if (alive) {
      yield* walk(
        me,
        me,
        2,
        fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter },
      );
    }
  }

  if (
    game.phase === "play" &&
    !turnEnded &&
    combat.won[me] &&
    hero(me).id === "wyatt-earp" &&
    combat.cards[me]
  ) {
    const used = turnFlags.showdown[me];
    const choices = ["draw", "attack", "move"].filter(
      (item) => !used.includes(item),
    );
    if (choices.length) {
      beginAnnounce(me, combat.cards[me], "after");
      const pick = yield askChoice(
        me,
        "promptShowdown",
        choices.map((item) => ({ value: item, label: "gameShowdown_" + item })),
      );
      used.push(pick);
      activeCard = hero(me).passive.name;
      if (pick === "draw") draw(me, 1);
      else if (pick === "attack") gainAttackAction(null);
      else {
        const fighter = cur[me];
        yield* walk(
          me,
          me,
          1,
          fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
          { fighter },
        );
      }
      activeCard = null;
      endAnnounce();
    }
  }

  for (const player of players) {
    if (game.phase === "play" && game.combat?.pending[player]) {
      game.combat.pending[player] = false;
      finalizeDefeat(player, combat.fighters[player]);
    }
  }
  fallHero(foe);
  fallHero(me);

  const lined = [];
  const finish = (player, card) => {
    if (!card || card.virtual || combat.kept[player]) return;
    if (combat.returnToHand[player]) pl(player).hand.push(card.id);
    else if (routeTrick(player, card)) return;
    else if (pl(player).line && !combat.unlined?.[player]) {
      pl(player).line.push(card.id);
      lined.push(player);
    } else if (tuckInvention(player, card)) return;
    else if (cardEffects[card.key]?.ongoing && !combat.canceled[player]) {
      discardOngoing(player);
      pl(player).ongoing = card.id;
      log("logOngoingStart", { player, card: card.name, cardId: card.id });
    } else pl(player).discard.push(card.id);
  };
  const pileBefore = {
    p1: pl("p1").discard.length,
    p2: pl("p2").discard.length,
  };
  finish(me, combat.cards[me]);
  finish(foe, combat.cards[foe]);
  for (const player of ["p1", "p2"]) {
    const added = pl(player).discard.slice(pileBefore[player]);
    if (
      added.length > 1 &&
      hero(player).id === "loki" &&
      game.phase === "play"
    ) {
      const [top] = yield askCards(player, "promptLokiPileTop", added, {
        min: 1,
        max: 1,
      });
      const pile = pl(player).discard;
      const index = pile.lastIndexOf(top);
      if (index !== -1) {
        pile.splice(index, 1);
        pile.push(top);
      }
    }
  }
  for (const player of ["p1", "p2"]) buryKids(player);
  game.combat = null;
  resetFighters();
  for (const player of lined) {
    if (game.phase === "play") yield* checkLine(player, combat);
  }
  resetFighters();
  if (
    hero(me).id === "wayward-sisters" &&
    !turnEnded &&
    game.turn === me &&
    game.phase === "play"
  ) {
    yield* offerSpell(me);
    resetFighters();
  }
  const chaser = combat.fighters[me];
  const prey = combat.fighters[foe];
  const chase = combat.relentless?.[me];
  if (
    chase &&
    game.phase === "play" &&
    fightersOf(me).includes(chaser) &&
    fightersOf(foe).includes(prey)
  ) {
    yield* attack(me, {
      mine: chaser,
      theirs: prey,
      attackCard: getCard(chase.cardId || "achilles-relentless-assault"),
      echo: chase.echo ?? null,
      freeAttack: false,
      attackToken: null,
      overheat: false,
      faceDownId: null,
    });
  }
  return true;
}

function recordPick(prompt, answer) {
  const note = currentNote;
  if (!note || !note.open || !prompt) return;
  if (prompt.kind === "choice") {
    const choice = prompt.choices.find((item) => item.value === answer);
    if (choice) note.picks.push({ key: choice.label });
  } else if (prompt.kind === "confirm" && typeof answer === "boolean") {
    note.picks.push({ key: prompt.title, yes: answer });
  }
}

function advance(answer) {
  recordPick(game.prompt, answer);
  game.prompt = null;
  while (flow) {
    if (game.phase !== "play") {
      flow = null;
      return;
    }
    const step = flow.next(answer);
    answer = undefined;
    if (step.done) {
      flow = null;
      dieBoosts.clear();
      maneuverBase = null;
      maneuverState = null;
      pruneFreeAttacks();
      for (const player of ["p1", "p2"]) {
        if (pl(player)?.fallPending && game.phase === "play") {
          elektraFall(player);
        }
      }
      if (game.lokiPending?.length && game.phase === "play") {
        run(resolveLokiPending());
        return;
      }
      if (game.phase === "play" && game.actions <= 0) run(endTurn());
      return;
    }
    game.prompt = step.value;
    return;
  }
}

function run(generator) {
  resetFighters();
  tailAsk.p1 = null;
  tailAsk.p2 = null;
  flow = tailSettled(shielded(generator));
  advance(undefined);
}

const canAct = () =>
  game.phase === "play" && !game.prompt && !flow && game.actions > 0;

function placeTokens() {
  const result = [];
  for (const kind of ["scheme", "boost"]) {
    const slots = active.map.tokenSlots.filter((slot) => slot.kind === kind);
    const ids = shuffle(tokenIds(kind, active.map.id));
    slots.forEach((slot, index) => {
      if (ids[index]) result.push({ id: ids[index], kind, space: slot.space });
    });
  }
  return result;
}

function placeSidekicks() {
  for (const player of ["p1", "p2"]) {
    for (const kid of pl(player).sidekicks) {
      kid.space = null;
      kid.unplaced = true;
    }
  }
  const taken = new Set(occupiedBy("p1").concat(occupiedBy("p2")));
  for (const player of ["p1", "p2"]) {
    const home = pl(player).space;
    for (const kid of pl(player).sidekicks) {
      const links = active.spaceById.get(home).links;
      const belt = active.map.conveyor?.path || [];
      kid.space =
        links.find((id) => !taken.has(id) && !belt.includes(id)) ||
        links.find((id) => !taken.has(id)) ||
        home;
      taken.add(kid.space);
    }
  }
}

let orderByStart = false;

const standardDeck = (deck) => {
  const base = testDecks.find((item) => item.heroId === deck.heroId);
  if (!base || base.cardIds.length !== deck.cardIds.length) return false;
  const a = [...base.cardIds].sort();
  const b = [...deck.cardIds].sort();
  return a.every((id, index) => id === b[index]);
};

const matchCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

function matchFor(deckA, deckB) {
  if (!net.online.value || !net.isHost.value) return null;
  const wanted = net.rankedLive.value;
  const decksOk = standardDeck(deckA) && standardDeck(deckB);
  const limited = wanted && net.rankedBlocked.value;
  return {
    id: matchCode(),
    ranked: wanted && decksOk && !limited,
    reason: !wanted ? "" : !decksOk ? "deck" : limited ? "limit" : "",
  };
}

let nextMatch = null;

function startGame(deckA, deckB, first = "p1", chooser = "p2") {
  orderByStart = false;
  game.match = nextMatch || matchFor(deckA, deckB);
  nextMatch = null;
  game.notice = null;
  if (deckA.heroId === deckB.heroId) return;
  const setup = (deck, player) => {
    const data = getHero(deck.heroId);
    const shuffled = shuffle(deck.cardIds);
    return {
      heroId: deck.heroId,
      deckName: deck.name,
      hp: data.hp,
      maxHp: data.hp,
      size: null,
      identity: data.id === "moon-knight" ? "moon" : null,
      lead: data.lead || null,
      skin: data.forms?.[data.lead] || data.token || undefined,
      space: active.map.starts[player],
      sidekicks: data.sidekick
        ? Array.from(
            {
              length: data.sidekick.summon
                ? (data.sidekick.start ?? 0)
                : (data.sidekick.count ?? 1),
            },
            (_, i) => ({
              id: "sk" + (i + 1),
              name:
                data.sidekick.choices?.[0]?.name ??
                data.sidekick.names?.[i] ??
                data.sidekick.name,
              hp: data.sidekick.hp,
              maxHp: data.sidekick.hp,
              image:
                data.sidekick.choices?.[0]?.image ?? data.sidekick.images?.[i],
              attack: data.sidekick.attack,
              space: null,
              down: false,
            }),
          )
        : [],
      fallen: [],
      coins: data.id === "blackbeard" ? 2 : 0,
      heat: 0,
      hellfire: deck.heroId === "ghost-rider" ? HELLFIRE_MAX : 0,
      coils: deck.heroId === "nikola-tesla" ? 1 : 0,
      trapSupply: deck.heroId === "robert-muldoon" ? TRAP_SUPPLY : 0,
      rage: deck.heroId === "beowulf" ? 1 : 0,
      inventions: [],
      removed: [],
      intuition: 0,
      ruse: deck.heroId === "george-washington" ? 4 : 0,
      stance: deck.heroId === "muhammad-ali" ? "float" : null,
      upgrades:
        deck.heroId === "rosie-the-riveter"
          ? ["merlin", "magnetron", "fist", "whizbang"].map((id) => ({
              id,
              active: false,
            }))
          : null,
      machines: deck.heroId === "krang" ? 1 : null,
      tail: null,
      nextBonus: 0,
      ongoing: null,
      roster: [...deck.cardIds].sort(),
      deck: dealStart(deck.heroId, shuffled).deck,
      hand: dealStart(deck.heroId, shuffled).hand,
      discard: [],
      suit: [],
      hidden: false,
      box: data.id === "pandora" ? shuffle([...MISERY_IDS]) : null,
      glamours:
        data.id === "titania"
          ? shuffle(titaniaGlamours.map((item) => `glamour-${item.key}`))
          : null,
      glamour: null,
      glamourDiscard: [],
      insight: data.id === "dr-sattler" ? [] : null,
      foreign: [],
      spent: data.id === "wayward-sisters" ? [] : null,
      line: data.id === "shakespeare" ? [] : null,
      revealed: [],
      home: active.map.starts[player],
    };
  };

  useMapId(game.mapId);
  game.players.p1 = setup(deckA, "p1");
  game.players.p2 = setup(deckB, "p2");
  if (!active.map.tokenSlots.length) {
    pl(first).space = active.map.starts.p1;
    pl(other(first)).space = active.map.starts.p2;
    pl(first).home = active.map.starts.p1;
    pl(other(first)).home = active.map.starts.p2;
  }
  game.tokens = placeTokens();
  game.doors = [];
  game.traps = [];
  game.tracks = [];
  game.shadows = [];
  game.fog = [];
  game.question = { p1: null, p2: null };
  placeSidekicks();
  game.gadget = { p1: null, p2: null };
  game.treasury = [deckA, deckB].some((deck) => deck.heroId === "blackbeard")
    ? 1
    : 0;
  resetFighters();
  game.turn = first;
  game.first = first;
  game.viewer = "p1";
  game.winner = null;
  game.tally = freshTally();
  game.overActive = false;
  game.log = [];
  game.skips = { p1: null, p2: null };
  game.toss = null;
  log("logFirstPlayer", { player: first });
  game.combat = null;
  game.announce = null;
  game.announces = [];
  currentNote = null;
  undoPoint = null;
  maneuverBase = null;
  maneuverState = null;
  game.redRoomIgnored = { p1: false, p2: false };
  mulliganChoices = { p1: null, p2: null };
  game.mulligan = { decided: { p1: false, p2: false }, reveal: null };
  game.startPick = null;
  game.kidPick = null;
  game.gearPick = null;
  game.seatInfo = { p1: null, p2: null };
  game.flash = null;
  game.shield = [];
  if (game.tokens.length) {
    game.startPick = { order: [chooser], index: 0, taken: [] };
    game.phase = "startpick";
  } else enterKidPick();
  syncOut();
}

function enterKidPick() {
  const order = [game.turn, other(game.turn)].filter(
    (player) =>
      hero(player).sidekick?.choices?.length ||
      hero(player).sidekick?.looks?.length ||
      hero(player).leads?.length,
  );
  if (!order.length) {
    game.kidPick = null;
    enterGearPick();
    return;
  }
  game.kidPick = { order, index: 0, chosen: {} };
  game.phase = "kidpick";
}

const isGearCard = (card) => /^gear:/i.test(card?.name || "");

function gearOptions(player) {
  const state = pl(player);
  const groups = {};
  for (const id of state.roster || []) {
    const card = getCard(id);
    if (!isGearCard(card) || card.heroId !== state.heroId) continue;
    const list = (groups[card.type] = groups[card.type] || []);
    if (!list.includes(card.key)) list.push(card.key);
  }
  return Object.fromEntries(
    Object.entries(groups).filter(([, keys]) => keys.length > 1),
  );
}

function enterGearPick() {
  const order = [game.turn, other(game.turn)].filter(
    (player) => Object.keys(gearOptions(player)).length > 0,
  );
  if (!order.length) {
    game.gearPick = null;
    game.phase = "mulligan";
    return;
  }
  game.gearPick = { order, index: 0, chosen: {} };
  game.phase = "gearpick";
}

function applyGearPick(player, keys) {
  const pick = game.gearPick;
  if (game.phase !== "gearpick" || !pick) return;
  if (pick.order[pick.index] !== player) return;
  const options = gearOptions(player);
  const chosen = [];
  for (const list of Object.values(options)) {
    const key = list.find((item) => (keys || []).includes(item)) || list[0];
    chosen.push(key);
  }
  const drop = Object.values(options)
    .flat()
    .filter((key) => !chosen.includes(key));
  const state = pl(player);
  const keep = (id) => !drop.includes(getCard(id)?.key);
  state.roster = state.roster.filter(keep);
  const pile = shuffle([...state.hand, ...state.deck].filter(keep));
  const dealt = dealStart(state.heroId, pile);
  state.hand = dealt.hand;
  state.deck = dealt.deck;
  pick.chosen[player] = chosen;
  log("logGearPick", {
    player,
    cards: chosen
      .map((key) => getCard(state.roster.find((id) => getCard(id).key === key)))
      .filter(Boolean)
      .map((card) => card.name.replace(/^gear:\s*/i, ""))
      .join(", "),
  });
  pick.index += 1;
  if (pick.index >= pick.order.length) {
    game.gearPick = null;
    game.phase = "mulligan";
  }
  syncOut();
}

function applyKidPick(player, name) {
  const pick = game.kidPick;
  if (game.phase !== "kidpick" || !pick) return;
  if (pick.order[pick.index] !== player) return;
  const looks = hero(player).sidekick?.looks;
  if (looks?.length) {
    const keys = String(name || "").split(",");
    const state = pl(player);
    state.sidekicks.forEach((kid, i) => {
      const look = looks.find((item) => item.key === keys[i]) || looks[0];
      kid.image = look.image;
      kid.look = look.key;
    });
    pick.chosen[player] = keys;
    pick.index += 1;
    if (pick.index >= pick.order.length) {
      game.kidPick = null;
      enterGearPick();
    }
    syncOut();
    return;
  }
  if (hero(player).leads?.length) {
    const lead = hero(player).leads.find((item) => item.name === name);
    if (!lead) return;
    const state = pl(player);
    state.lead = lead.name;
    state.skin = lead.image;
    for (const kid of state.sidekicks) {
      kid.name = lead.kid.name;
      kid.image = lead.kid.image;
    }
    pick.chosen[player] = lead.name;
    log("logLeadPick", { player, name: lead.name });
    pick.index += 1;
    if (pick.index >= pick.order.length) {
      game.kidPick = null;
      enterGearPick();
    }
    syncOut();
    return;
  }
  const choices = hero(player).sidekick?.choices || [];
  const choice = choices.find((item) => item.name === name);
  if (!choice) return;
  const state = pl(player);
  for (const kid of state.sidekicks) {
    kid.name = choice.name;
    kid.image = choice.image;
  }
  const drop = choices
    .filter((item) => item !== choice)
    .map((item) => item.name);
  const keep = (id) => {
    const card = getCard(id);
    return !(
      card?.member &&
      card.heroId === state.heroId &&
      drop.includes(card.member)
    );
  };
  state.roster = state.roster.filter(keep);
  const pile = shuffle([...state.hand, ...state.deck].filter(keep));
  const dealt = dealStart(state.heroId, pile);
  state.hand = dealt.hand;
  state.deck = dealt.deck;
  pick.chosen[player] = choice.name;
  log("logKidPick", { player, name: choice.name });
  pick.index += 1;
  if (pick.index >= pick.order.length) {
    game.kidPick = null;
    enterGearPick();
  }
  syncOut();
}

function startOptions() {
  const pick = game.startPick;
  if (!pick) return [];
  return [active.map.starts.p1, active.map.starts.p2].filter(
    (id) => !pick.taken.includes(id),
  );
}

function applyStartPick(player, spaceId) {
  const pick = game.startPick;
  if (game.phase !== "startpick" || !pick) return;
  if (pick.order[pick.index] !== player) return;
  if (!startOptions().includes(spaceId)) return;
  const rest = startOptions().find((id) => id !== spaceId);
  pl(player).space = spaceId;
  pl(other(player)).space = rest;
  pl(player).home = spaceId;
  pl(other(player)).home = rest;
  pick.taken.push(spaceId, rest);
  pick.index += 1;
  if (orderByStart) {
    game.turn = pl("p1").space === active.map.starts.p1 ? "p1" : "p2";
    game.log = game.log.filter((entry) => entry.key !== "logFirstPlayer");
    game.log.unshift({ key: "logFirstPlayer", params: { player: game.turn } });
  }
  if (pick.index >= pick.order.length) {
    placeSidekicks();
    game.startPick = null;
    enterKidPick();
  }
}

function* placeKidsFlow() {
  const first = game.turn;
  const taken = new Set(
    ["p1", "p2"].flatMap((player) => spacesOf(player, "hero")),
  );
  for (const player of [first, other(first)]) {
    const home = pl(player).space;
    const zones = active.spaceById.get(home).zones;
    const dist = active.distances.get(home);
    for (const kid of pl(player).sidekicks.filter((item) => !item.down)) {
      const free = active.map.spaces.filter((space) => !taken.has(space.id));
      let options = free
        .filter((space) => space.zones.some((zone) => zones.includes(zone)))
        .map((space) => space.id);
      if (!options.length) {
        const nearest = Math.min(...free.map((space) => dist.get(space.id)));
        options = free
          .filter((space) => dist.get(space.id) === nearest)
          .map((space) => space.id);
      }
      let chosen = options[0];
      if (options.length > 1) {
        const prompt = askSpace(player, "promptPlaceKid", options);
        prompt.undo = false;
        chosen = (yield prompt) || options[0];
      }
      kid.space = chosen;
      kid.unplaced = false;
      taken.add(chosen);
    }
  }
}

function* sizeFlow() {
  for (const player of [game.turn, other(game.turn)]) {
    if (hero(player).id !== "alice") continue;
    const pick = yield askChoice(player, "promptAliceSize", [
      { value: "big", label: "gameSizeBig" },
      { value: "small", label: "gameSizeSmall" },
    ]);
    pl(player).size = pick === "small" ? "small" : "big";
    log(pl(player).size === "big" ? "logSizeBig" : "logSizeSmall", { player });
  }
}

function* largeFlow() {
  for (const player of [game.turn, other(game.turn)]) {
    if (!isLarge(player, "hero")) continue;
    const foeHero = pl(other(player)).space;
    const options = bodyLinks(pl(player).space).filter((id) => id !== foeHero);
    if (!options.length) continue;
    let pick = options[0];
    if (options.length > 1) {
      const prompt = askSpace(player, "promptTail", options);
      prompt.undo = false;
      prompt.required = true;
      prompt.owner = player;
      prompt.tailOf = pl(player).space;
      pick = yield prompt;
    }
    pl(player).tail = options.includes(pick) ? pick : options[0];
    tailAsk[player] = null;
  }
}

function* openingFlow() {
  yield* largeFlow();
  yield* placeKidsFlow();
  yield* sizeFlow();
  yield* placeFogFlow();
  yield* startTurn();
}

function beginPlay() {
  game.mulligan = null;
  game.viewer = "p1";
  game.phase = "play";
  log("logStart");
  run(openingFlow());
  persistAfter();
  syncOut();
}

function revealMulligan() {
  const reveal = { p1: "keep", p2: "keep" };
  for (const player of ["p1", "p2"]) {
    if (mulliganChoices[player]) {
      const state = pl(player);
      const pile = shuffle([...state.hand, ...state.deck]);
      const dealt = dealStart(state.heroId, pile);
      state.hand = dealt.hand;
      state.deck = dealt.deck;
      reveal[player] = "mulligan";
      log("logMulligan", { player });
    } else {
      log("logKeepHand", { player });
    }
  }
  game.mulligan.reveal = reveal;
}

function applyMulligan(player, redraw) {
  const state = game.mulligan;
  if (game.phase !== "mulligan" || !state || state.reveal) return;
  if (player !== "p1" && player !== "p2") return;
  if (typeof redraw !== "boolean" || state.decided[player]) return;
  mulliganChoices[player] = redraw;
  state.decided[player] = true;
  if (state.decided.p1 && state.decided.p2) revealMulligan();
  syncOut();
}

function applyMulliganContinue() {
  if (game.phase !== "mulligan" || !game.mulligan?.reveal) return;
  beginPlay();
}

function resetGame(clearNotice = true) {
  flow = null;
  noPersist = false;
  clearSave();
  if (clearNotice) game.notice = null;
  lobbyDecks = { p1: null, p2: null };
  mulliganChoices = { p1: null, p2: null };
  game.mulligan = null;
  game.tokens = [];
  game.doors = [];
  game.traps = [];
  game.tracks = [];
  game.shadows = [];
  game.fog = [];
  game.question = { p1: null, p2: null };
  game.turnNo = 0;
  game.startPick = null;
  game.kidPick = null;
  game.gearPick = null;
  game.seatInfo = { p1: null, p2: null };
  game.flash = null;
  game.shield = [];
  game.lobby = { p1: null, p2: null };
  game.toss = null;
  game.match = null;
  game.phase = "setup";
  game.players = { p1: null, p2: null };
  game.prompt = null;
  game.winner = null;
  game.overActive = false;
  game.log = [];
  game.skips = { p1: null, p2: null };
  game.combat = null;
  game.announce = null;
  game.announces = [];
  currentNote = null;
  undoPoint = null;
  maneuverBase = null;
  maneuverState = null;
  syncOut();
}

function viewFor(seat) {
  const foe = other(seat);
  const copy = JSON.parse(JSON.stringify(game));
  for (const player of ["p1", "p2"]) {
    if (copy.players[player]) {
      copy.players[player].deck = copy.players[player].deck.map(() => "?");
    }
  }
  if (copy.players[foe]) {
    copy.players[foe].hand = copy.players[foe].hand.map(() => "?");
  }
  if (copy.combat) copy.combat.cardIds[foe] = null;
  if (copy.prompt && copy.prompt.player === foe) {
    copy.prompt = {
      kind: copy.prompt.kind,
      player: foe,
      title: copy.prompt.title,
      skip: copy.prompt.skip,
      options: [],
      boostOptions: [],
      choices: copy.prompt.choices || [],
      min: 0,
      max: 0,
    };
  }
  return copy;
}

function syncOut() {
  if (simulating) return;
  if (net.isHost.value) net.send("game:view", viewFor("p2"));
}

function validAnswer(prompt, answer) {
  if (prompt.kind === "space") {
    if (answer && typeof answer === "object") {
      if (answer.door) {
        return Boolean(prompt.doors?.some((item) => item.id === answer.door));
      }
      return Boolean(prompt.boostOptions?.includes(answer.boost));
    }
    if (answer === null) return !prompt.required;
    return prompt.options.includes(answer);
  }
  if (prompt.kind === "cards") {
    return (
      Array.isArray(answer) &&
      answer.length >= prompt.min &&
      answer.length <= prompt.max &&
      new Set(answer).size === answer.length &&
      answer.every((id) => prompt.options.includes(id))
    );
  }
  if (prompt.kind === "confirm") return typeof answer === "boolean";
  if (prompt.kind === "choice") {
    return prompt.choices.some((choice) => choice.value === answer);
  }
  return true;
}

function seatFor() {
  return net.isHost.value ? "p1" : null;
}

function blocked() {
  return (
    (net.online.value && net.mySeat.value !== game.turn) ||
    Boolean(game.bot && game.turn === game.bot)
  );
}

function setBot(seat) {
  game.bot = seat === "p1" || seat === "p2" ? seat : null;
}

function startRogueBattle(deckA, deckB, options) {
  resetGame();
  game.mapId = options.mapId;
  useMapId(options.mapId);
  startGame(deckA, deckB, options.first, "p2");
  orderByStart = true;
  if (game.startPick) {
    const { p1, p2 } = active.map.starts;
    applyStartPick("p2", Math.random() < 0.5 ? p1 : p2);
  }
  for (const seat of ["p1", "p2"]) {
    const state = game.players[seat];
    if (!state) return;
    const factor =
      seat === "p2" ? (options.foeScale ?? options.scale) : options.scale;
    const cut = (value) => Math.max(1, Math.ceil(value * factor));
    state.hp = cut(state.hp);
    state.maxHp = state.hp;
    for (const kid of state.sidekicks) {
      kid.hp =
        seat === "p2" && options.boss && !hero(seat)?.team
          ? Math.max(1, Math.round(kid.hp * factor))
          : cut(kid.hp);
      kid.maxHp = kid.hp;
    }
    if (seat === "p2" && options.boss) {
      state.hp = Math.max(1, state.hp - options.boss.cut);
      state.maxHp = state.hp;
    }
    if (seat === "p1" && options.heroHp) {
      if (options.heroMaxHp) {
        const size = hero(seat)?.team ? 1 + state.sidekicks.length : 1;
        state.maxHp = Math.max(1, Math.ceil(options.heroMaxHp / size));
        if (size > 1)
          for (const kid of state.sidekicks) kid.maxHp = state.maxHp;
      }
      if (hero(seat)?.team) {
        const members = [state, ...state.sidekicks];
        const each = Math.max(
          1,
          Math.min(state.maxHp, Math.ceil(options.heroHp / members.length)),
        );
        for (const member of members) member.hp = each;
      } else {
        state.hp = Math.max(1, Math.min(state.maxHp, options.heroHp));
      }
    }
  }
  setBot("p2");
  setBotLevel(options.botLevel);
  noPersist = true;
  syncOut();
}

function startRankedGame(deckA, deckB, options) {
  resetGame();
  game.mapId = options.mapId;
  useMapId(options.mapId);
  setBot(options.bot || null);
  nextMatch = options.match || null;
  startGame(deckA, deckB, options.first, other(options.first));
  syncOut();
}

function exportBattle() {
  if (
    simulating ||
    flow ||
    game.phase !== "play" ||
    game.prompt ||
    game.combat ||
    !game.players.p1 ||
    !game.players.p2
  ) {
    return null;
  }
  const snap = JSON.parse(JSON.stringify(game));
  snap.fx = [];
  snap.announce = null;
  snap.announces = [];
  snap.notice = null;
  return JSON.stringify({
    game: snap,
    flags: turnFlags,
    cur: { ...cur },
  });
}

function importBattle(saved) {
  try {
    const snap = JSON.parse(saved);
    if (!snap?.game?.players?.p1 || snap.game.phase !== "play") return false;
    resetGame();
    for (const key of Object.keys(snap.game)) game[key] = snap.game[key];
    useMapId(game.mapId);
    for (const key of Object.keys(snap.flags)) turnFlags[key] = snap.flags[key];
    cur.p1 = snap.cur.p1;
    cur.p2 = snap.cur.p2;
    orderByStart = true;
    undoPoint = null;
    maneuverBase = null;
    maneuverState = null;
    combatHit = false;
    currentNote = null;
    return true;
  } catch {
    return false;
  }
}

function setBotLevel(level) {
  game.botLevel = ["easy", "normal", "hard"].includes(level) ? level : "normal";
}

function applyAnswer(answer, seat) {
  const prompt = game.prompt;
  if (!prompt || game.phase !== "play") return;
  if (prompt.player && seat && seat !== prompt.player) return;
  if (!validAnswer(prompt, answer)) return;
  recordInput({ t: "a", a: answer, s: seat });
  advance(answer);
  persistAfter();
  syncOut();
}

function applySurrender(player) {
  if (game.phase !== "play" || !player) return;
  resetGame(false);
  game.notice = { id: game.fxSeq + 1, key: "logSurrender", player };
  game.fxSeq += 1;
  syncOut();
}

function applyConcede(loser) {
  if (["setup", "over"].includes(game.phase) || !loser) return;
  setOver(other(loser));
  persistAfter();
  syncOut();
}

function concede(loser) {
  if (net.isGuest.value) send({ type: "concede" });
  else applyConcede(loser);
}

function surrender(player) {
  if (net.isGuest.value) send({ type: "surrender" });
  else applySurrender(net.isHost.value ? "p1" : player);
}

// Скасування дії: лише поки гравець ще не обрав нічого незворотного
// (наприклад, натиснув "Маневр", але ще не обрав клітинку і не поліпшував).
let undoPoint = null;
let maneuverBase = null;
let maneuverState = null;

function takeSnapshot() {
  undoPoint = snapshotString();
}

function snapshotString() {
  if (simulating) return "{}";
  return JSON.stringify({
    players: game.players,
    actions: game.actions,
    freeAttacks: game.freeAttacks,
    turnStarts: game.turnStarts,
    redRoomIgnored: game.redRoomIgnored,
    logLength: game.log.length,
    flags: turnFlags,
    tokens: game.tokens,
    doors: game.doors,
    traps: game.traps,
    tracks: game.tracks,
    shadows: game.shadows,
    fog: game.fog,
    question: game.question,
  });
}

function undoAction(seat) {
  if (!game.prompt?.undo || game.phase !== "play" || !maneuverBase) return;
  if (seat && seat !== game.turn) return;
  restoreSnapshot(JSON.parse(maneuverBase));
  run(maneuverMoves(game.turn, maneuverState));
}

function restoreSnapshot(snap) {
  game.players = snap.players;
  game.actions = snap.actions;
  game.freeAttacks = snap.freeAttacks;
  game.turnStarts = snap.turnStarts;
  game.redRoomIgnored = snap.redRoomIgnored;
  game.log.length = snap.logLength;
  turnFlags.noDraw = snap.flags.noDraw;
  turnFlags.attackBonus = snap.flags.attackBonus;
  turnFlags.pinned = snap.flags.pinned;
  turnFlags.anyRange = snap.flags.anyRange;
  turnFlags.showdown = snap.flags.showdown;
  game.tokens = snap.tokens;
  game.doors = snap.doors || [];
  game.traps = snap.traps || [];
  game.tracks = snap.tracks || [];
  game.shadows = snap.shadows || [];
  game.fog = snap.fog;
  game.question = snap.question;
  turnFlags.hurt = snap.flags.hurt;
  turnFlags.wonCombat = snap.flags.wonCombat;
  turnFlags.lostCombat = snap.flags.lostCombat || { p1: false, p2: false };
  turnFlags.lastStand = snap.flags.lastStand;
  turnFlags.played = snap.flags.played;
  turnFlags.paths = snap.flags.paths || { p1: [], p2: [] };
  turnFlags.scorched = snap.flags.scorched || { p1: [], p2: [] };
  turnFlags.heroBonus = snap.flags.heroBonus;
  turnFlags.maneuvered = snap.flags.maneuvered || { p1: false, p2: false };
  turnFlags.taken = snap.flags.taken || { p1: 0, p2: 0 };
  turnFlags.wish4 = snap.flags.wish4 || { p1: false, p2: false };
  turnFlags.bonusSrc = snap.flags.bonusSrc || { p1: [], p2: [] };
  turnFlags.combatDealt = snap.flags.combatDealt || { p1: 0, p2: 0 };
  turnFlags.heroAttacks = snap.flags.heroAttacks || { p1: 0, p2: 0 };
  turnFlags.attackedAny = snap.flags.attackedAny || { p1: false, p2: false };
  turnFlags.reckless = snap.flags.reckless || { p1: false, p2: false };
  turnFlags.hurt = snap.flags.hurt || { p1: false, p2: false };
  cur[game.turn] = "hero";
  game.prompt = null;
}

const SIM_SKIP = [
  "log",
  "fx",
  "announce",
  "announces",
  "notice",
  "lobby",
  "mulligan",
  "toss",
  "startPick",
  "kidPick",
  "gearPick",
  "seatInfo",
  "flash",
  "shield",
  "viewer",
  "bot",
  "prompt",
];

function stateView() {
  const data = {};
  for (const key of Object.keys(game)) {
    if (!SIM_SKIP.includes(key)) data[key] = game[key];
  }
  return JSON.stringify({ game: data, prompt: game.prompt, view: true });
}

function snapshot() {
  if (game.prompt || flow) return null;
  const data = {};
  for (const key of Object.keys(game)) {
    if (!SIM_SKIP.includes(key)) data[key] = game[key];
  }
  return JSON.stringify({
    game: data,
    flags: turnFlags,
    cur,
    undo: undoPoint,
    combatHit,
    activeCard,
    damageSrc,
  });
}

function restore(saved) {
  const snap = JSON.parse(saved);
  for (const key of Object.keys(snap.game)) game[key] = snap.game[key];
  for (const key of Object.keys(snap.flags)) turnFlags[key] = snap.flags[key];
  cur.p1 = snap.cur.p1;
  cur.p2 = snap.cur.p2;
  undoPoint = snap.undo;
  combatHit = snap.combatHit;
  activeCard = snap.activeCard;
  damageSrc = snap.damageSrc;
  game.prompt = null;
  flow = null;
  currentNote = null;
}

const SAVE_KEY = "unmatched_game_save_v1";
let noPersist = false;
let replaying = false;
let saveBase = null;
let saveInputs = [];

function canPersist() {
  return !simulating && !replaying && !noPersist && !net.isGuest.value;
}

function baseState() {
  const data = {};
  for (const key of Object.keys(game)) {
    if (key !== "prompt") data[key] = game[key];
  }
  return JSON.parse(
    JSON.stringify({
      game: data,
      flags: turnFlags,
      cur,
      undo: undoPoint,
      orderByStart,
      rng: rngSeed,
    }),
  );
}

function writeSave() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        base: saveBase,
        inputs: saveInputs,
        room: net.isHost.value ? net.net.code : null,
      }),
    );
  } catch {
    return;
  }
}

function clearSave() {
  saveBase = null;
  saveInputs = [];
  if (simulating || replaying) return;
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    return;
  }
}

function recordInput(input) {
  if (!canPersist() || game.phase !== "play") return;
  if (!flow && !game.prompt) {
    saveBase = baseState();
    saveInputs = [];
  }
  if (saveBase) saveInputs.push(input);
}

function persistAfter() {
  if (!canPersist()) return;
  if (game.phase !== "play") {
    clearSave();
    return;
  }
  if (!flow && !game.prompt) {
    saveBase = baseState();
    saveInputs = [];
  }
  if (saveBase) writeSave();
}

function applyBase(saved) {
  const base = JSON.parse(JSON.stringify(saved));
  resetGame();
  for (const key of Object.keys(base.game)) game[key] = base.game[key];
  game.prompt = null;
  game.fx = [];
  game.announce = null;
  game.announces = [];
  game.notice = null;
  game.flash = null;
  useMapId(game.mapId);
  for (const key of Object.keys(base.flags)) turnFlags[key] = base.flags[key];
  cur.p1 = base.cur.p1;
  cur.p2 = base.cur.p2;
  undoPoint = base.undo;
  orderByStart = base.orderByStart;
  rngSeed = base.rng >>> 0;
  maneuverBase = null;
  maneuverState = null;
  combatHit = false;
  activeCard = null;
  damageSrc = null;
  currentNote = null;
  flow = null;
}

function replayInput(input) {
  if (input.t === "a") {
    if (!game.prompt || !validAnswer(game.prompt, input.a)) return false;
    applyAnswer(input.a, input.s);
    return true;
  }
  if (input.type !== "undo" && (game.prompt || flow)) return false;
  if (input.t === "e") forceEndTurn();
  else applyAction(input.type, input.s);
  return true;
}

function resumeSaved() {
  if (game.phase !== "setup" || net.net.role) return false;
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch {
    saved = null;
  }
  if (!saved?.base?.game?.players?.p1 || saved.base.game.phase !== "play") {
    const draftCode = savedDraftCode();
    const room = net.savedRoom();
    if (draftCode) net.resume("host", draftCode);
    else if (room?.role === "guest") net.resume("guest", room.code);
    return false;
  }
  const inputs = Array.isArray(saved.inputs) ? saved.inputs : [];
  let done = 0;
  try {
    replaying = true;
    applyBase(saved.base);
    for (const input of inputs) {
      if (game.phase !== "play" || !replayInput(input)) break;
      done += 1;
    }
  } catch {
    done = -1;
  } finally {
    replaying = false;
  }
  if (done !== inputs.length) {
    try {
      replaying = true;
      applyBase(saved.base);
    } catch {
      replaying = false;
      resetGame();
      return false;
    }
    replaying = false;
    saveBase = saved.base;
    saveInputs = [];
  } else {
    saveBase = saved.base;
    saveInputs = inputs.slice();
  }
  if (saved.room && game.phase === "play") {
    net.resume("host", saved.room);
    return true;
  }
  persistAfter();
  return game.phase === "play";
}

function simulate(fn) {
  const before = simulating;
  const keep = game.announce;
  const note = currentNote;
  const rolled = [...dieBoosts];
  const base = maneuverBase;
  const point = undoPoint;
  simulating = true;
  try {
    return fn();
  } finally {
    simulating = before;
    dieBoosts.clear();
    for (const [id, n] of rolled) dieBoosts.set(id, n);
    maneuverBase = base;
    undoPoint = point;
    game.announce = keep;
    currentNote = note;
  }
}

function shuffleDecks() {
  for (const player of ["p1", "p2"]) {
    if (pl(player))
      pl(player).deck = shuffle([...pl(player).deck].sort(), Math.random);
  }
}

function applyAction(type, seat) {
  if (game.phase !== "play" || (seat && seat !== game.turn)) return;
  recordInput({ t: "x", type, s: seat });
  if (type !== "undo") maneuverBase = null;
  if (type === "undo") undoAction(seat);
  else if (type === "maneuver" && canAct() && regularActions() > 0) {
    takeSnapshot();
    run(maneuver(game.turn));
  } else if (type === "scheme" && canAct() && regularActions() > 0) {
    run(scheme(game.turn));
  } else if (
    type === "skipFree" &&
    canAct() &&
    game.freeAttacks.length &&
    regularActions() === 0
  ) {
    game.freeAttacks = [];
    game.actions = 0;
    run(endTurn());
  } else if (type === "attack" && canAct() && attackChoices(game.turn).length) {
    takeSnapshot();
    run(attack(game.turn));
  }
  persistAfter();
  syncOut();
}

function send(command) {
  net.send("game:cmd", command);
}

const HUMAN_KEY = "humanMoves_v1";
let lastHuman = null;
let humanDb = null;

function openHumanDb() {
  if (humanDb) return humanDb;
  humanDb = new Promise((resolve) => {
    try {
      const request = indexedDB.open("unmatchedHumanMoves", 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore("moves", { keyPath: "at" });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return humanDb.then(async (db) => {
    if (db) await moveLegacy(db);
    return db;
  });
}

async function moveLegacy(db) {
  let old = [];
  try {
    old = JSON.parse(localStorage.getItem(HUMAN_KEY)) || [];
  } catch {
    old = [];
  }
  if (!old.length) return;
  await new Promise((resolve) => {
    const tx = db.transaction("moves", "readwrite");
    for (const item of old) tx.objectStore("moves").put(item);
    tx.oncomplete = resolve;
    tx.onerror = resolve;
  });
  try {
    localStorage.removeItem(HUMAN_KEY);
  } catch {
    return;
  }
}

async function saveHuman(item) {
  const db = await openHumanDb();
  if (!db) return;
  try {
    db.transaction("moves", "readwrite").objectStore("moves").put(item);
  } catch {
    return;
  }
}

function noteHuman(type) {
  if (simulating || net.online.value || game.phase !== "play") return;
  if (typeof indexedDB === "undefined") return;
  const seat = game.turn;
  if (!seat || (game.bot && seat === game.bot)) return;
  const snap = snapshot();
  if (!snap) return;
  lastHuman = {
    at: Date.now(),
    seat,
    action: type,
    turn: game.turnNo,
    actions: game.actions,
    mapId: game.mapId,
    heroes: [game.players.p1?.heroId, game.players.p2?.heroId],
    vsBot: Boolean(game.bot),
    snapshot: snap,
  };
  saveHuman(lastHuman);
}

function noteHumanCard(answer) {
  const prompt = game.prompt;
  if (simulating || !lastHuman || !prompt) return;
  if (prompt.title !== "promptAttackCard" || prompt.player !== lastHuman.seat) {
    return;
  }
  if (lastHuman.turn !== game.turnNo || lastHuman.action !== "attack") return;
  const card = getCard(Array.isArray(answer) ? answer[0] : null);
  if (!card) return;
  lastHuman = { ...lastHuman, card: card.key };
  saveHuman(lastHuman);
}

export function noteCoach(item) {
  if (typeof indexedDB === "undefined") return;
  const plain = JSON.parse(JSON.stringify(item));
  saveHuman({
    at: Date.now(),
    coach: true,
    mapId: game.mapId,
    heroes: [game.players.p1?.heroId, game.players.p2?.heroId],
    vsBot: true,
    ...plain,
  });
}

export async function humanMoves() {
  const db = await openHumanDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const request = db
        .transaction("moves", "readonly")
        .objectStore("moves")
        .getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function clearHumanMoves() {
  lastHuman = null;
  const db = await openHumanDb();
  if (!db) return;
  await new Promise((resolve) => {
    try {
      const tx = db.transaction("moves", "readwrite");
      tx.objectStore("moves").clear();
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    } catch {
      resolve();
    }
  });
}

function answerPrompt(answer) {
  noteHumanCard(answer);
  if (net.isGuest.value) {
    send({ type: "answer", answer: answer === undefined ? null : answer });
    return;
  }
  applyAnswer(answer, seatFor());
}

function pickStart(spaceId, player) {
  if (net.isGuest.value) send({ type: "startPick", spaceId });
  else applyStartPick(net.isHost.value ? "p1" : player, spaceId);
}

function applySeatInfo(player, info) {
  if (!info || (player !== "p1" && player !== "p2")) return;
  const callMe = Array.isArray(info.callMe)
    ? [...new Set(info.callMe.map((name) => String(name).slice(0, 40)))]
    : [];
  game.seatInfo = {
    ...(game.seatInfo || {}),
    [player]: { nick: String(info.nick || "").slice(0, 40), callMe },
  };
  syncOut();
}

function setSeatInfo(info, player) {
  if (net.isGuest.value) send({ type: "seatInfo", info });
  else applySeatInfo(net.isHost.value ? "p1" : player, info);
}

function pickGear(keys, player) {
  if (net.isGuest.value) send({ type: "gearPick", keys });
  else applyGearPick(net.isHost.value ? "p1" : player, keys);
}

function pickKid(name, player) {
  if (net.isGuest.value) send({ type: "kidPick", name });
  else applyKidPick(net.isHost.value ? "p1" : player, name);
}

function chooseMulligan(redraw, player) {
  if (net.isGuest.value) send({ type: "mulligan", redraw });
  else applyMulligan(net.isHost.value ? "p1" : player, redraw);
}

function continueMulligan() {
  if (net.isGuest.value) send({ type: "mulliganContinue" });
  else applyMulliganContinue();
}

let lastActionType = null;

export function takeLastAction() {
  const type = lastActionType;
  lastActionType = null;
  return type;
}

function doAction(type) {
  lastActionType = type;
  noteHuman(type);
  if (net.isGuest.value) send({ type });
  else applyAction(type, seatFor());
}

const doManeuver = () => doAction("maneuver");
const doScheme = () => doAction("scheme");
const doAttack = () => doAction("attack");
const doUndo = () => doAction("undo");
const doSkipFree = () => doAction("skipFree");

function validDeck(deck) {
  return (
    deck &&
    typeof deck.name === "string" &&
    getHero(deck.heroId) &&
    Array.isArray(deck.cardIds) &&
    deck.cardIds.length >= START_HAND &&
    deck.cardIds.length <= 100 &&
    deck.cardIds.every((id) => typeof id === "string" && getCard(id))
  );
}

function setLobbyDeck(player, deck) {
  if (game.phase !== "setup" || game.toss || !validDeck(deck)) return;
  if (game.phase !== "setup" || !validDeck(deck)) return;
  if (game.lobby[other(player)]?.heroId === deck.heroId) return;
  lobbyDecks[player] = {
    name: deck.name,
    heroId: deck.heroId,
    cardIds: [...deck.cardIds],
  };
  game.lobby[player] = { name: deck.name, heroId: deck.heroId };
  syncOut();
}

function chooseDeck(deck) {
  if (net.isGuest.value) {
    send({
      type: "deck",
      deck: { name: deck.name, heroId: deck.heroId, cardIds: deck.cardIds },
    });
    return;
  }
  setLobbyDeck("p1", deck);
}

function rollDie() {
  return 1 + Math.floor(Math.random() * 20);
}

function rollToss() {
  let rolls;
  let rerolls = -1;
  do {
    rolls = { p1: rollDie(), p2: rollDie() };
    rerolls += 1;
  } while (rolls.p1 === rolls.p2);
  game.fxSeq += 1;
  game.toss = {
    id: game.fxSeq,
    rolls,
    rerolls,
    winner: rolls.p1 > rolls.p2 ? "p1" : "p2",
    stage: "map",
  };
  syncOut();
}

function applyMap(player, id) {
  if (game.phase !== "setup") return;
  if (!gameMaps.some((item) => item.id === id)) return;
  if (game.toss?.stage !== "map" || game.toss.winner !== player) return;
  game.mapId = id;
  useMapId(id);
  syncOut();
}

function applyMapConfirm(player) {
  const toss = game.toss;
  if (game.phase !== "setup" || toss?.stage !== "map") return;
  if (toss.winner !== player) return;
  toss.stage = "order";
  syncOut();
}

function applyOrder(player, goFirst) {
  const toss = game.toss;
  if (game.phase !== "setup" || toss?.stage !== "order") return;
  if (player !== other(toss.winner) || typeof goFirst !== "boolean") return;
  if (!lobbyDecks.p1 || !lobbyDecks.p2) return;
  startGame(
    lobbyDecks.p1,
    lobbyDecks.p2,
    goFirst ? player : toss.winner,
    player,
  );
}

function tossActor(role) {
  if (net.online.value || !game.toss) return "p1";
  return role === "loser" ? other(game.toss.winner) : game.toss.winner;
}

function setMap(id) {
  if (net.isGuest.value) send({ type: "map", id });
  else applyMap(tossActor("winner"), id);
}

function confirmMap() {
  if (net.isGuest.value) send({ type: "mapConfirm" });
  else applyMapConfirm(tossActor("winner"));
}

function chooseOrder(goFirst) {
  if (net.isGuest.value) send({ type: "order", goFirst });
  else applyOrder(tossActor("loser"), goFirst);
}

function startLocalToss(deckA, deckB) {
  game.notice = null;
  if (game.phase !== "setup" || game.toss || net.online.value) return;
  if (!validDeck(deckA) || !validDeck(deckB)) return;
  if (deckA.heroId === deckB.heroId) return;
  lobbyDecks.p1 = {
    name: deckA.name,
    heroId: deckA.heroId,
    cardIds: [...deckA.cardIds],
  };
  lobbyDecks.p2 = {
    name: deckB.name,
    heroId: deckB.heroId,
    cardIds: [...deckB.cardIds],
  };
  game.lobby.p1 = { name: deckA.name, heroId: deckA.heroId };
  game.lobby.p2 = { name: deckB.name, heroId: deckB.heroId };
  rollToss();
}
function cancelLocalToss() {
  if (game.phase !== "setup" || !game.toss || net.online.value) return;
  game.toss = null;
  game.lobby.p1 = null;
  game.lobby.p2 = null;
  lobbyDecks.p1 = null;
  lobbyDecks.p2 = null;
}

function startOnlineGame() {
  game.notice = null;
  if (!net.isHost.value || game.phase !== "setup" || game.toss) return;
  if (!lobbyDecks.p1 || !lobbyDecks.p2) return;
  if (lobbyDecks.p1.heroId === lobbyDecks.p2.heroId) return;
  rollToss();
}

function forceEndTurn() {
  if (game.phase !== "play" || game.prompt || flow) return;
  recordInput({ t: "e" });
  game.freeAttacks = [];
  game.actions = 0;
  run(endTurn());
  persistAfter();
}

function availableActions(forBot = false) {
  const none = { maneuver: false, scheme: false, attack: false };
  if (game.phase !== "play" || (!forBot && blocked())) return none;
  const me = game.turn;
  const idle = !game.prompt && !flow;
  const hand = pl(me).hand.map(getCard);
  return {
    maneuver: idle && regularActions() > 0,
    scheme:
      idle &&
      regularActions() > 0 &&
      (hand.some(
        (card) =>
          isScheme(card) &&
          fightersOf(me).some((fighter) => allowedFor(card, fighter, me)) &&
          (cardEffects[card.key]?.canScheme?.(context(me, card)) ?? true),
      ) ||
        tokenFighters(me, "scheme").length > 0),
    attack:
      idle &&
      game.actions > 0 &&
      !(pactActive("pact-of-freedom") && !turnFlags.taken[me]) &&
      attackChoices(me).length > 0,
  };
}

net.on("game:view", (view) => {
  if (!net.isGuest.value) return;
  Object.assign(game, view);
  useMapId(view.mapId);
  if (view.phase === "play") net.rememberRoom("guest", net.net.code);
  else net.forgetRoom();
});

net.on("game:cmd", (message) => {
  if (!net.isHost.value || !message) return;
  if (message.type === "answer") applyAnswer(message.answer, "p2");
  else if (message.type === "deck") setLobbyDeck("p2", message.deck);
  else if (message.type === "surrender") applySurrender("p2");
  else if (message.type === "concede") applyConcede("p2");
  else if (message.type === "startPick") applyStartPick("p2", message.spaceId);
  else if (message.type === "kidPick") applyKidPick("p2", message.name);
  else if (message.type === "gearPick") applyGearPick("p2", message.keys);
  else if (message.type === "seatInfo") applySeatInfo("p2", message.info);
  else if (message.type === "mulligan") applyMulligan("p2", message.redraw);
  else if (message.type === "mulliganContinue") applyMulliganContinue();
  else if (message.type === "map") applyMap("p2", message.id);
  else if (message.type === "mapConfirm") applyMapConfirm("p2");
  else if (message.type === "order") applyOrder("p2", message.goFirst);
  else applyAction(message.type, "p2");
});

net.on("game:sync", () => syncOut());

const inProgress = () => !["setup", "over"].includes(game.phase);

net.onEvent("connected", ({ role }) => {
  if (role === "host") {
    if (inProgress()) syncOut();
    else resetGame();
  } else net.send("game:sync");
});

net.onEvent("closed", ({ role, remote }) => {
  if (role === "guest") {
    if (
      remote &&
      (game.phase === "play" || rankedDraft.active) &&
      net.net.code
    ) {
      net.resume("guest", net.net.code);
    } else resetGame();
  } else if (!remote) clearSave();
});

if (net.isGuest.value) net.send("game:sync");

export function useGame() {
  return {
    game,
    map: computed(() => getMap(game.mapId)),
    maps: gameMaps,
    movePlan,
    setMap,
    startGame,
    startOnlineGame,
    startLocalToss,
    cancelLocalToss,
    setBot,
    setBotLevel,
    exportBattle,
    forceEndTurn,
    importBattle,
    isSimulating: () => simulating,
    previewValue,
    liveValue,
    handBonus,
    attackingFighter: (player) => cur[player],
    startRogueBattle,
    startRankedGame,
    chooseDeck,
    resetGame,
    answerPrompt,
    chooseMulligan,
    continueMulligan,
    doManeuver,
    doScheme,
    doAttack,
    doSkipFree,
    doUndo,
    surrender,
    concede,
    availableActions,
    heroOf: (player) => (pl(player) ? hero(player) : null),
    other,
    confirmMap,
    chooseOrder,
    pickStart,
    pickKid,
    pickGear,
    setSeatInfo,
    gearOptions,
    schemePlayable: (player, id) => {
      const card = getCard(id);
      return Boolean(
        card &&
        (cardEffects[card.key]?.canScheme?.(context(player, card)) ?? true),
      );
    },
    sourceCount,
    destinyCount,
    enraged,
    snapshot,
    stateView,
    fighterNow: (player) => cur[player],
    restore,
    simulate,
    shuffleDecks,
    resumeSaved,
  };
}
