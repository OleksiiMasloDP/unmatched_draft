import { ROWS } from "./rogueData.js";
import { placeOracles } from "./rogue/oracle.js";

export const LANES = 5;
const SHORTCUTS = 4;

const pickType = (rng, row) => {
  if (row === 0) return "fight";
  if (row === ROWS - 1) return "rest";
  const progress = row / (ROWS - 1);
  const weights = {
    fight: 0.36 - 0.1 * progress,
    mystery: 0.36,
    rest: row >= 2 ? 0.14 + 0.04 * progress : 0,
    shop: row >= 2 ? 0.08 : 0,
    elite: row >= 3 ? 0.03 + 0.1 * progress : 0,
  };
  if (row === ROWS - 2) {
    weights.rest = 0;
    weights.shop = 0.04;
    weights.mystery = 0.2;
    weights.fight = 0.56;
    weights.elite = 0.2;
  }
  const total = Object.values(weights).reduce((sum, value) => sum + value, 0);
  let roll = rng() * total;
  for (const [type, weight] of Object.entries(weights)) {
    roll -= weight;
    if (roll < 0) return type;
  }
  return "fight";
};

const crosses = (edges, from, to) =>
  edges.some(([a, b]) => (a - from) * (b - to) < 0);

function attempt(rng) {
  const present = [];
  for (let row = 0; row < ROWS; row += 1) {
    const chance = row === 0 ? 0.75 : row === ROWS - 1 ? 0.7 : 0.78;
    present.push(Array.from({ length: LANES }, () => rng() < chance));
  }
  const out = present.map((row) => row.map(() => new Set()));
  for (let row = 0; row < ROWS - 1; row += 1) {
    const used = [];
    for (let col = 0; col < LANES; col += 1) {
      if (!present[row][col]) continue;
      const options = [col - 1, col, col + 1].filter(
        (lane) => lane >= 0 && lane < LANES && present[row + 1][lane],
      );
      if (!options.length) continue;
      const first =
        options.includes(col) && rng() < 0.5
          ? col
          : options[Math.floor(rng() * options.length)];
      const chosen = [first];
      for (const lane of options) {
        if (lane !== first && rng() < 0.42) chosen.push(lane);
      }
      for (const lane of chosen) {
        if (crosses(used, col, lane)) continue;
        used.push([col, lane]);
        out[row][col].add(lane);
      }
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < LANES; col += 1) {
        if (!present[row][col]) continue;
        if (row < ROWS - 1) {
          for (const lane of [...out[row][col]]) {
            if (!present[row + 1][lane]) out[row][col].delete(lane);
          }
        }
        const hasOut = row === ROWS - 1 || out[row][col].size > 0;
        const hasIn =
          row === 0 ||
          out[row - 1].some(
            (set, from) => present[row - 1][from] && set.has(col),
          );
        if (!hasOut || !hasIn) {
          present[row][col] = false;
          out[row][col].clear();
          changed = true;
        }
      }
    }
  }
  const counts = present.map((row) => row.filter(Boolean).length);
  if (counts.some((count) => count < 2)) return null;
  let splits = 0;
  for (let row = 0; row < ROWS - 1; row += 1) {
    for (let col = 0; col < LANES; col += 1) {
      if (present[row][col] && out[row][col].size > 1) splits += 1;
    }
  }
  if (splits < 7) return null;
  return { present, out };
}

function addShortcuts(rng, rows) {
  const spots = [];
  for (let row = 1; row < ROWS - 3; row += 1) {
    for (const node of rows[row]) {
      const inCol = (list) => list.find((item) => item.col === node.col);
      const goal = inCol(rows[row + 2]);
      if (goal && !inCol(rows[row + 1])) spots.push([node, goal]);
    }
  }
  for (let i = 0; i < SHORTCUTS && spots.length; i += 1) {
    const [pair] = spots.splice(Math.floor(rng() * spots.length), 1);
    pair[0].next.push(pair[1].id);
  }
}

export function generateMap(rng) {
  let layout = null;
  for (let i = 0; i < 600 && !layout; i += 1) layout = attempt(rng);
  if (!layout) {
    const present = Array.from({ length: ROWS }, () =>
      Array.from({ length: LANES }, () => true),
    );
    const out = present.map((row, r) =>
      row.map((_, col) =>
        r === ROWS - 1
          ? new Set()
          : new Set([col, col + 1 < LANES ? col + 1 : col]),
      ),
    );
    layout = { present, out };
  }
  const { present, out } = layout;
  const rows = [];
  for (let row = 0; row < ROWS; row += 1) {
    const list = [];
    for (let col = 0; col < LANES; col += 1) {
      if (!present[row][col]) continue;
      const type = pickType(rng, row);
      list.push({
        id: `${row}-${col}`,
        row,
        col,
        x: (col + 0.5) / LANES,
        type,
        secret:
          type === "mystery"
            ? row >= 3 && rng() < 0.3
              ? "elite"
              : "event"
            : null,
        next:
          row === ROWS - 1
            ? [`${ROWS}-0`]
            : [...out[row][col]].map((lane) => `${row + 1}-${lane}`),
      });
    }
    rows.push(list);
  }
  rows.push([
    {
      id: `${ROWS}-0`,
      row: ROWS,
      col: Math.floor(LANES / 2),
      x: 0.5,
      type: "boss",
      secret: null,
      next: [],
    },
  ]);
  addShortcuts(rng, rows);
  placeOracles(rng, rows);
  if (!rows.flat().some((node) => node.type === "shop")) {
    const candidates = rows
      .slice(3, ROWS - 4)
      .flat()
      .filter((node) => node.type === "fight" || node.type === "mystery");
    const node = candidates[Math.floor(rng() * candidates.length)];
    node.type = "shop";
    node.secret = null;
  }
  return rows;
}
