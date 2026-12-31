const cache = new Map();

const stepsFrom = (nodes, start) => {
  const seen = new Map([[start, 0]]);
  const queue = [start];
  while (queue.length) {
    const id = queue.shift();
    const node = nodes.get(id);
    for (const next of [...(node?.moves || []), ...(node?.secret || [])]) {
      if (seen.has(next)) continue;
      seen.set(next, seen.get(id) + 1);
      queue.push(next);
    }
  }
  return seen;
};

const FAR = 20;

export const centreOf = (nodes, key, ranged) => {
  const name = `${key}|${ranged ? "range" : "melee"}`;
  if (cache.has(name)) return cache.get(name);
  const list = [...nodes.values()];
  const shooters = new Map(
    list.map((target) => [
      target.id,
      ranged
        ? list
            .filter(
              (from) =>
                from.id !== target.id &&
                (from.links.includes(target.id) ||
                  from.zones.some((zone) => target.zones.includes(zone))),
            )
            .map((from) => from.id)
        : [target.id],
    ]),
  );
  const need = new Map();
  for (const node of list) {
    const steps = stepsFrom(nodes, node.id);
    let worst = 0;
    for (const target of list) {
      if (target.id === node.id) continue;
      const best = Math.min(
        FAR,
        ...shooters.get(target.id).map((id) => steps.get(id) ?? FAR),
      );
      worst = Math.max(worst, best);
    }
    need.set(node.id, worst);
  }
  const moves = Math.min(...need.values());
  const spaces = list
    .map((node) => node.id)
    .filter((id) => need.get(id) === moves);
  const away = new Map();
  for (const id of spaces) {
    for (const [space, steps] of stepsFrom(nodes, id)) {
      away.set(space, Math.min(away.get(space) ?? FAR, steps));
    }
  }
  const result = { moves, spaces, need, away };
  cache.set(name, result);
  return result;
};
