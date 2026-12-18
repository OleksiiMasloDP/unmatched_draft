import { spawn } from "node:child_process";
import { appendFileSync } from "node:fs";

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((item) => item.replace(/^--/, "").split("="))
    .map(([key, ...rest]) => [key, rest.join("=")]),
);
const workers = Number(args.workers || 2);
const maxPairs = Number(args.max || 3000);
const elo0 = Number(args.elo0 ?? 0);
const elo1 = Number(args.elo1 ?? 20);
const alpha = 0.05;
const beta = 0.05;
const lower = Math.log(beta / (1 - alpha));
const upper = Math.log((1 - beta) / alpha);
const log = args.log || "";
const pass = ["a", "b", "shared", "heroes", "foes", "maps", "turns", "focus"]
  .filter((key) => args[key])
  .map((key) => `--${key}=${args[key]}`);

const expected = (elo) => 1 / (1 + Math.pow(10, -elo / 400));
const scores = [];
const llr = () => {
  const n = scores.length;
  if (n < Number(args.min || 100)) return 0;
  const mean = scores.reduce((sum, x) => sum + x, 0) / n;
  const variance =
    scores.reduce((sum, x) => sum + (x - mean) ** 2, 0) / n || 1e-6;
  const s0 = expected(elo0);
  const s1 = expected(elo1);
  return (n * (s1 - s0) * (2 * mean - s0 - s1)) / (2 * variance);
};
const elo = (score) => {
  const p = Math.min(Math.max(score, 0.001), 0.999);
  return -400 * Math.log10(1 / p - 1);
};
const summary = () => {
  const n = scores.length;
  const mean = n ? scores.reduce((sum, x) => sum + x, 0) / n : 0.5;
  const sd = n
    ? Math.sqrt(scores.reduce((sum, x) => sum + (x - mean) ** 2, 0) / n / n)
    : 0;
  return {
    pairs: n,
    games: n * 2,
    score: Number(mean.toFixed(4)),
    elo: Math.round(elo(mean)),
    range: [
      Math.round(elo(mean - 1.96 * sd)),
      Math.round(elo(mean + 1.96 * sd)),
    ],
    llr: Number(llr().toFixed(2)),
    bounds: [Number(lower.toFixed(2)), Number(upper.toFixed(2))],
  };
};

const children = new Set();
let done = false;
let nextSeed = Number(args.seed || Date.now() % 100000);

const finish = (verdict) => {
  if (done) return;
  done = true;
  for (const child of children) {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {
      child.kill("SIGKILL");
    }
  }
  console.log(JSON.stringify({ verdict, ...summary() }));
  process.exit(0);
};

const launch = () => {
  if (done) return;
  const seed = nextSeed++;
  const child = spawn(
    "npx",
    [
      "vite-node",
      "scripts/arena.mjs",
      "--",
      "--duplicate=1",
      `--seed=${seed}`,
      "--games=100000",
      ...pass,
    ],
    { stdio: ["ignore", "pipe", "ignore"], detached: true },
  );
  children.add(child);
  let buffer = "";
  let last = Date.now();
  const watch = setInterval(() => {
    if (Date.now() - last > 240000) {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        child.kill("SIGKILL");
      }
    }
  }, 10000);
  child.stdout.on("data", (chunk) => {
    buffer += chunk;
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('{"pair"')) continue;
      last = Date.now();
      const row = JSON.parse(line);
      scores.push(row.a / 2);
      if (log) appendFileSync(log, line + "\n");
      const value = llr();
      if (scores.length % 10 === 0) console.log(JSON.stringify(summary()));
      if (value >= upper) finish("H1");
      else if (value <= lower) finish("H0");
      else if (scores.length >= maxPairs) finish("max");
    }
  });
  child.on("exit", () => {
    clearInterval(watch);
    children.delete(child);
    if (!done) launch();
  });
};

for (let i = 0; i < workers; i++) launch();
process.on("SIGINT", () => finish("stopped"));
process.on("SIGTERM", () => finish("stopped"));
