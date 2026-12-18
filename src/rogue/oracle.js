const KIND_PRICES = { path: 0, vision: 1, prophecy: 2, deal: 3 };
export const TEARS_LOSS = 5;
export const TEARS_CHOICES = 5;
export const TEARS_GOLD = 25;
export const FLAME_STEPS = 3;
export const FLAME_HP = 2;
export const ASHES_STEPS = 4;
export const ASHES_HP = 4;
export const ASHES_LOSS = 3;
export const CHAOS_GOLD = 40;
export const BOSS_CUT = 0.95;
export const LIFE_FIGHTS = 3;
export const VOID_HP = 5;
export const MAX_ORACLES = 2;
export const FORESEEN_COUNT = 2;
export const SACRIFICE_CHOICES = 3;

export const gestures = {
  trail: { kind: "path", mode: "map" },
  cross: { kind: "path", mode: "map" },
  cut: { kind: "path", mode: "map" },
  fall: { kind: "path", mode: "map" },
  break: { kind: "path", mode: "map" },
  chaos: { kind: "path", mode: "instant" },
  eye: { kind: "vision", mode: "instant" },
  foe: { kind: "vision", mode: "foes" },
  boss: { kind: "vision", mode: "instant" },
  tears: { kind: "prophecy", mode: "instant" },
  flame: { kind: "prophecy", mode: "instant" },
  ashes: { kind: "prophecy", mode: "instant" },
  sacrifice: { kind: "deal", mode: "cards" },
  life: { kind: "deal", mode: "instant" },
  void: { kind: "deal", mode: "instant", weight: 0.35 },
};

export const gesturePrice = (id) => KIND_PRICES[gestures[id].kind];

const lastRow = (map) => map.length - 2;

export const nodeAt = (map, id) =>
  map.flat().find((node) => node.id === id) || null;

export const shownType = (node) => {
  if (node.type !== "mystery" || !node.known) return node.type;
  return node.secret === "elite" ? "elite" : "event";
};

const nodesAhead = (map, from) => {
  const found = new Set();
  let wave = [...(nodeAt(map, from)?.next || [])];
  while (wave.length) {
    const next = [];
    for (const id of wave) {
      if (found.has(id)) continue;
      found.add(id);
      next.push(...(nodeAt(map, id)?.next || []));
    }
    wave = next;
  }
  return map.flat().filter((node) => found.has(node.id));
};

const changeable = (map, from) =>
  nodesAhead(map, from).filter((node) => node.row < lastRow(map));

const hasOracleAhead = (map, id) =>
  nodeAt(map, id).type === "oracle" ||
  nodesAhead(map, id).some((node) => node.type === "oracle");

const turnInto = (node, type, secret = null) => {
  node.type = type;
  node.secret = secret;
  delete node.known;
};

const reachableFrom = (map, heads) => {
  const found = new Set();
  let wave = [...heads];
  while (wave.length) {
    const next = [];
    for (const id of wave) {
      if (found.has(id)) continue;
      found.add(id);
      next.push(...(nodeAt(map, id)?.next || []));
    }
    wave = next;
  }
  return found;
};

const farApart = (a, b) =>
  Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col)) > 1;

function visitChance(map, heads) {
  const chance = new Map(heads.map((id) => [id, 1 / heads.length]));
  for (const node of map.flat()) {
    const own = chance.get(node.id) || 0;
    for (const id of node.next) {
      chance.set(id, (chance.get(id) || 0) + own / node.next.length);
    }
  }
  return chance;
}

const separate = (map, a, b) =>
  farApart(a, b) &&
  !reachableFrom(map, [a.id]).has(b.id) &&
  !reachableFrom(map, [b.id]).has(a.id);

export function placeOracles(rng, map, from = null) {
  const heads = from || map[0].map((node) => node.id);
  const open = reachableFrom(map, heads);
  const ready = (first, last) =>
    map
      .flat()
      .filter(
        (node) =>
          open.has(node.id) &&
          node.row >= first &&
          node.row <= last &&
          ["fight", "mystery"].includes(node.type),
      );
  const last = lastRow(map) - 2;
  const spots = [ready(4, Math.min(9, last)), ready(3, last)].find(
    (list) => list.length,
  );
  if (!spots) return;
  const routes = new Map(heads.map((id) => [id, reachableFrom(map, [id])]));
  const chance = visitChance(map, heads);
  const rate = (group) =>
    heads.filter((id) => group.some((node) => routes.get(id).has(node.id)))
      .length *
      10 +
    group.reduce((sum, node) => sum + (chance.get(node.id) || 0), 0);
  const pairs = spots.flatMap((a, i) =>
    spots
      .slice(i + 1)
      .filter((b) => separate(map, a, b))
      .map((b) => [a, b]),
  );
  const groups = (pairs.length ? pairs : spots.map((node) => [node]))
    .map((group) => ({ group, rate: rate(group) }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 5);
  groups[Math.floor(rng() * groups.length)].group.forEach((node) =>
    turnInto(node, "oracle"),
  );
}

export function ensureOracle(map, visited, at, rng) {
  if (!map.length) return;
  const past = new Set(visited);
  if (at) past.add(at);
  const oracles = map.flat().filter((node) => node.type === "oracle");
  const met = oracles.some((node) => past.has(node.id));
  const heads = at ? nodeAt(map, at)?.next || [] : map[0].map((n) => n.id);
  const open = reachableFrom(map, heads);
  const ahead = oracles.filter((node) => open.has(node.id));
  const [a, b] = ahead;
  const fine = met
    ? !ahead.length
    : ahead.length > 0 && (!b || separate(map, a, b));
  if (fine && oracles.length <= MAX_ORACLES) return;
  for (const node of oracles) {
    if (!past.has(node.id)) turnInto(node, "mystery", "event");
  }
  if (!met) placeOracles(rng, map, heads);
}

export function trailTargets(map, from) {
  const node = nodeAt(map, from);
  if (!node) return [];
  return (map[node.row + 1] || [])
    .filter(
      (item) =>
        item.type !== "boss" &&
        !node.next.includes(item.id) &&
        !hasOracleAhead(map, item.id) &&
        Math.abs(item.col - node.col) <= 2,
    )
    .map((item) => item.id);
}

export function fallTargets(map, from) {
  const node = nodeAt(map, from);
  if (!node) return [];
  return (map[node.row + 2] || [])
    .filter(
      (item) =>
        item.row < lastRow(map) &&
        !node.next.includes(item.id) &&
        !hasOracleAhead(map, item.id) &&
        Math.abs(item.col - node.col) <= 2,
    )
    .map((item) => item.id);
}

export const breakTargets = (map, from) =>
  changeable(map, from)
    .filter((node) => ["fight", "elite"].includes(shownType(node)))
    .map((node) => node.id);

export const chaosNodes = (map, from) => changeable(map, from);

export function restsNear(map, from, steps = ASHES_STEPS) {
  const found = new Set();
  let free = new Set([from]);
  let wave = [...(nodeAt(map, from)?.next || [])];
  for (let step = 0; step < steps; step += 1) {
    const nodes = wave.map((id) => nodeAt(map, id));
    nodes
      .filter((node) => node.type === "rest")
      .forEach((node) => found.add(node.id));
    free = new Set(
      [...free]
        .flatMap((id) => nodeAt(map, id).next)
        .filter((id) => nodeAt(map, id).type !== "rest"),
    );
    wave = [...new Set(nodes.flatMap((node) => node.next))];
  }
  return free.size ? [...found] : [];
}

export function crossTargets(map, from, first = null) {
  const list = changeable(map, from);
  const fits = (a, b) =>
    a.id !== b.id && a.row === b.row && shownType(a) !== shownType(b);
  if (first) {
    const base = nodeAt(map, first);
    return list.filter((item) => fits(base, item)).map((item) => item.id);
  }
  return list
    .filter((item) => list.some((pair) => fits(item, pair)))
    .map((item) => item.id);
}

export const cutTargets = (map, from) =>
  changeable(map, from).map((item) => item.id);

export const hiddenAhead = (map, from) =>
  nodesAhead(map, from).filter(
    (node) => node.type === "mystery" && !node.known,
  );

export function nextFights(map, from) {
  const found = new Set();
  const seen = new Set();
  let wave = [...(nodeAt(map, from)?.next || [])];
  while (wave.length) {
    const next = [];
    for (const id of wave) {
      if (seen.has(id)) continue;
      seen.add(id);
      const node = nodeAt(map, id);
      if (["fight", "elite", "boss"].includes(shownType(node))) found.add(id);
      else next.push(...node.next);
    }
    wave = next;
  }
  return [...found];
}

export function elitesNear(map, from, steps = FLAME_STEPS) {
  const found = new Set();
  let wave = [...(nodeAt(map, from)?.next || [])];
  for (let step = 0; step < steps; step += 1) {
    const nodes = wave.map((id) => nodeAt(map, id)).filter(Boolean);
    nodes
      .filter((node) => shownType(node) === "elite")
      .forEach((node) => found.add(node.id));
    wave = [...new Set(nodes.flatMap((node) => node.next))];
  }
  return [...found];
}

export function addTrail(map, from, to) {
  nodeAt(map, from).next.push(to);
}

export function swapNodes(map, a, b) {
  const first = nodeAt(map, a);
  const second = nodeAt(map, b);
  for (const key of ["type", "secret", "known"]) {
    [first[key], second[key]] = [second[key], first[key]];
  }
}

export function breakNode(map, id) {
  const node = nodeAt(map, id);
  turnInto(node, shownType(node) === "elite" ? "fight" : "elite");
}

export function shuffleNodes(map, nodes, rng) {
  const kinds = nodes.map(({ type, secret, known }) => ({
    type,
    secret,
    known,
  }));
  for (let i = kinds.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  nodes.forEach((node, i) => Object.assign(node, kinds[i]));
}

export function cutNode(map, id) {
  const node = nodeAt(map, id);
  for (const item of map.flat()) {
    if (!item.next.includes(id)) continue;
    item.next = [
      ...new Set([...item.next.filter((next) => next !== id), ...node.next]),
    ];
  }
  const row = map[node.row];
  row.splice(row.indexOf(node), 1);
}
