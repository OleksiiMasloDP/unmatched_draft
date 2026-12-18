export const SECOND_GESTURE_HP = 5;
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

export function trailTargets(map, from) {
  const node = nodeAt(map, from);
  if (!node) return [];
  return (map[node.row + 1] || [])
    .filter(
      (item) =>
        item.type !== "boss" &&
        !node.next.includes(item.id) &&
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

export function eliteNear(map, from, steps = FLAME_STEPS) {
  let wave = [...(nodeAt(map, from)?.next || [])];
  for (let step = 0; step < steps; step += 1) {
    const nodes = wave.map((id) => nodeAt(map, id)).filter(Boolean);
    if (nodes.some((node) => shownType(node) === "elite")) return true;
    wave = [...new Set(nodes.flatMap((node) => node.next))];
  }
  return false;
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
