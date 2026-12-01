import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((item) => item.replace(/^--/, "").split("="))
    .map(([key, ...rest]) => [key, rest.join("=")]),
);
const root = new URL("..", import.meta.url).pathname;
const stateFile = args.state || `${root}scripts/data/tune-state.json`;
const workers = Number(args.workers || 2);
const pairs = Number(args.pairs || 4);
const iterations = Number(args.iterations || 1000);
const minutes = Number(args.minutes || 0);
const gain = Number(args.gain || 1.5);

const PARAMS = {
  hp: [2, 0.4, 0.5, 5],
  kidHp: [0.7, 0.2, 0, 3],
  kidCount: [1.2, 0.3, 0, 4],
  card: [1.3, 0.25, 0.2, 3],
  lowHand: [1.1, 0.3, 0, 4],
  noDefense: [2.2, 0.5, 0, 5],
  noAttack: [1.2, 0.3, 0, 4],
  deck: [0.2, 0.1, 0, 1],
  fatigue: [0.45, 0.15, 0, 2],
  fatiguePass: [0.7, 0.2, 0, 2],
  reach: [0.6, 0.2, 0, 2],
  beatGuard: [0.4, 0.15, 0, 2],
  position: [0.3, 0.15, 0, 2],
  prior: [3, 0.7, 0, 8],
  handPlan: [6, 1.5, 0, 12],
};
const names = Object.keys(PARAMS);
const clamp = (name, value) =>
  Math.min(PARAMS[name][3], Math.max(PARAMS[name][2], value));

mkdirSync(`${root}scripts/data`, { recursive: true });
const state = existsSync(stateFile)
  ? JSON.parse(readFileSync(stateFile, "utf8"))
  : {
      iteration: 0,
      theta: Object.fromEntries(names.map((name) => [name, PARAMS[name][0]])),
      history: [],
    };
const save = () => writeFileSync(stateFile, JSON.stringify(state, null, 1));

const pool = [];
let jobId = 0;
const startWorker = () => {
  const child = spawn(
    "npx",
    ["vite-node", "scripts/arena.mjs", "--", "--serve=1"],
    { cwd: root, stdio: ["pipe", "pipe", "ignore"], detached: true },
  );
  const worker = { child, buffer: "", waiting: null };
  child.stdout.on("data", (chunk) => {
    worker.buffer += chunk;
    const lines = worker.buffer.split("\n");
    worker.buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('{"job"')) continue;
      const row = JSON.parse(line);
      if (worker.waiting && worker.waiting.id === row.job) {
        const done = worker.waiting;
        worker.waiting = null;
        clearTimeout(done.timer);
        done.resolve(row.total);
      }
    }
  });
  return worker;
};
const kill = (worker) => {
  try {
    process.kill(-worker.child.pid, "SIGKILL");
  } catch {
    worker.child.kill("SIGKILL");
  }
};
const run = (index, job) =>
  new Promise((resolve) => {
    const worker = pool[index];
    const id = ++jobId;
    const timer = setTimeout(() => {
      kill(worker);
      pool[index] = startWorker();
      resolve(null);
    }, 120000 * job.pairs);
    worker.waiting = { id, resolve, timer };
    worker.child.stdin.write(JSON.stringify({ ...job, id }) + "\n");
  });

for (let i = 0; i < workers; i++) pool.push(startWorker());
const started = Date.now();
const stop = () => {
  for (const worker of pool) kill(worker);
  save();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

for (let step = 0; step < iterations; step++) {
  if (minutes && Date.now() - started > minutes * 60000) break;
  const k = state.iteration;
  const delta = Object.fromEntries(
    names.map((name) => [name, Math.random() < 0.5 ? -1 : 1]),
  );
  const plus = {};
  const minus = {};
  for (const name of names) {
    const c = PARAMS[name][1];
    plus[name] = clamp(name, state.theta[name] + c * delta[name]);
    minus[name] = clamp(name, state.theta[name] - c * delta[name]);
  }
  const seed = 900000 + k * 101;
  const totals = await Promise.all(
    pool.map((_, index) =>
      run(index, { a: plus, b: minus, seed: seed + index * 17, pairs }),
    ),
  );
  const valid = totals.filter((value) => value !== null);
  if (!valid.length) continue;
  const games = valid.length * pairs * 2;
  const result = valid.reduce((sum, value) => sum + value, 0) / games - 0.5;
  const rate = gain / Math.pow(1 + k / 100, 0.6);
  for (const name of names) {
    const c = PARAMS[name][1];
    state.theta[name] = clamp(
      name,
      state.theta[name] + rate * c * delta[name] * result,
    );
  }
  state.iteration += 1;
  state.history.push({ k, result: Number(result.toFixed(3)), games });
  if (state.history.length > 2000) state.history.shift();
  save();
  console.log(
    JSON.stringify({
      k,
      result: Number(result.toFixed(3)),
      theta: Object.fromEntries(
        names.map((name) => [name, Number(state.theta[name].toFixed(3))]),
      ),
    }),
  );
}
stop();
