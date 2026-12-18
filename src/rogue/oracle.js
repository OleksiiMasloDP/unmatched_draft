export const GESTURE_HP = 3;
export const TEARS_LOSS = 5;
export const TEARS_CHOICES = 5;
export const TEARS_GOLD = 25;
export const FLAME_STEPS = 3;
export const FLAME_HP = 6;
export const FORESEEN_COUNT = 2;
export const SACRIFICE_CHOICES = 3;

export const gestures = {
  trail: { kind: "path", mode: "map" },
  cross: { kind: "path", mode: "map" },
  cut: { kind: "path", mode: "map" },
  eye: { kind: "vision", mode: "instant" },
  foe: { kind: "vision", mode: "foes" },
  tears: { kind: "prophecy", mode: "instant" },
  flame: { kind: "prophecy", mode: "instant" },
  sacrifice: { kind: "deal", mode: "cards" },
};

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

function linkedGroups(map, row) {
  const groups = [];
  const left = new Set(map[row]);
  while (left.size) {
    const [first] = left;
    const top = new Set([first]);
    const low = new Set();
    let grown = true;
    while (grown) {
      grown = false;
      for (const node of map[row]) {
        const joined = top.has(node) || node.next.some((id) => low.has(id));
        if (!joined) continue;
        if (!top.has(node)) grown = true;
        top.add(node);
        for (const id of node.next) {
          if (!low.has(id)) grown = true;
          low.add(id);
        }
      }
    }
    top.forEach((node) => left.delete(node));
    groups.push({ top: [...top], low: [...low].map((id) => nodeAt(map, id)) });
  }
  return groups;
}

export function placeOracles(rng, map, row) {
  for (const group of linkedGroups(map, row)) {
    const low = group.low.every((node) => node.row === row + 1);
    const side = low && row + 1 < lastRow(map) && rng() < 0.5 ? "low" : "top";
    group[side].forEach((node) => turnInto(node, "oracle"));
  }
}

export function ensureOracle(map, visited, at, rng) {
  if (!map.length) return false;
  const past = new Set(visited);
  if (at) past.add(at);
  const met = map
    .flat()
    .some((node) => past.has(node.id) && node.type === "oracle");
  const heads = at ? nodeAt(map, at)?.next || [] : map[0].map((n) => n.id);
  const count = new Map();
  for (const node of map.flat().reverse()) {
    const own = node.type === "oracle" ? 1 : 0;
    const sums = node.next.map((id) => count.get(id) || [0, 0]);
    count.set(node.id, [
      own + Math.min(...(sums.length ? sums.map((sum) => sum[0]) : [0])),
      own + Math.max(...(sums.length ? sums.map((sum) => sum[1]) : [0])),
    ]);
  }
  const wanted = met ? 0 : 1;
  if (heads.every((id) => count.get(id)?.every((n) => n === wanted))) {
    return false;
  }
  for (const node of map.flat()) {
    if (node.type === "oracle" && !past.has(node.id)) {
      turnInto(node, "mystery", "event");
    }
  }
  const row = Math.max(3, at ? nodeAt(map, at).row + 1 : 0);
  if (!met && row < lastRow(map)) placeOracles(rng, map, row);
  return true;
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
