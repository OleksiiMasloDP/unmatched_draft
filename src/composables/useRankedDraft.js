import { reactive, ref, watch } from "vue";
import { useOnline } from "./useOnline.js";
import {
  CHOICE_SECONDS,
  PICK_SECONDS,
  draftTurns,
  randomOf,
  seasonMaps,
  seasonPool,
} from "../profile/rankedFormat.js";
import { seasonKey } from "../profile/rating.js";

const ROLL_MS = 3400;
const REVEAL_MS = 1600;
const REVEAL_SECONDS = 15;
const SAVE_KEY = "unmatched_ranked_draft_v1";
const SECRET_KEY = "unmatched_ranked_secret_v1";
const SAVE_TTL = 15 * 60 * 1000;
const SIMULTANEOUS = ["banFoe", "banSelf", "pick"];

const other = (seat) => (seat === "p1" ? "p2" : "p1");

const blank = () => ({
  active: false,
  demo: false,
  matchId: "",
  season: "",
  phase: "idle",
  rolls: { p1: 0, p2: 0 },
  rollKey: 0,
  first: "p1",
  turnIndex: 0,
  turnPicked: 0,
  heroes: { p1: [], p2: [] },
  choice: { p1: "", p2: "" },
  reveal: false,
  proof: null,
  bans: { p1: { foe: "", self: "" }, p2: { foe: "", self: "" } },
  final: { p1: "", p2: "" },
  map: "",
  start: "",
  left: 0,
  log: [],
});

export const draft = reactive(blank());
export const draftDeadline = ref(0);
export const draftSeat = ref("p1");
export const demoRequest = ref(null);
export const draftFoul = ref(false);
export const draftVoided = ref(false);

const net = useOnline();
let hostMode = false;
let timers = [];
let onDone = null;
let foeBot = null;
let real = { p1: "", p2: "" };
let hostSecret = null;
let foeCommit = "";

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const write = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
};

const randomHex = (bytes = 16) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

export const digest = async (id, salt) => {
  const data = new TextEncoder().encode(`${id}:${salt}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

const clearTimers = () => {
  timers.forEach((id) => clearTimeout(id));
  timers = [];
};

const later = (fn, ms) => {
  const id = setTimeout(() => {
    timers = timers.filter((item) => item !== id);
    fn();
  }, ms);
  timers.push(id);
};

const turn = () => draftTurns(draft.first)[draft.turnIndex] || null;

export const pool = () => seasonPool(draft.season || seasonKey());
export const maps = () => seasonMaps(draft.season || seasonKey());

const taken = () => new Set([...draft.heroes.p1, ...draft.heroes.p2]);

export const optionsFor = (seat, state = draft) => {
  const foe = other(seat);
  if (state.phase === "draft")
    return pool()
      .map((item) => item.id)
      .filter((id) => !taken().has(id));
  if (state.phase === "banFoe") return [...state.heroes[foe]];
  if (state.phase === "banSelf")
    return state.heroes[seat].filter((id) => id !== state.bans[foe].foe);
  if (state.phase === "pick")
    return state.heroes[seat].filter(
      (id) => id !== state.bans[foe].foe && id !== state.bans[seat].self,
    );
  return [];
};

export const actorOf = (state = draft) => {
  if (state.phase === "draft") return turn()?.who || "";
  return "";
};

export const mapChooser = (state = draft) => other(state.first);
export const orderChooser = (state = draft) => state.first;

const viewFor = () => {
  const copy = JSON.parse(JSON.stringify(draft));
  copy.left = Math.max(0, draftDeadline.value - Date.now());
  return copy;
};

const save = () => {
  if (!hostMode || draft.demo || !draft.active) return;
  write(SAVE_KEY, {
    code: net.net.code,
    at: Date.now(),
    state: JSON.parse(JSON.stringify(draft)),
    left: Math.max(0, draftDeadline.value - Date.now()),
    real,
    hostSecret,
  });
};

const publish = () => {
  draft.left = Math.max(0, draftDeadline.value - Date.now());
  if (hostMode && !draft.demo && net.online.value)
    net.send("rd:view", viewFor());
  save();
  if (foeBot) foeBot();
};

const setDeadline = (seconds) => {
  draftDeadline.value = Date.now() + seconds * 1000;
};

const startDraftPhase = () => {
  draft.phase = "draft";
  draft.turnIndex = 0;
  draft.turnPicked = 0;
  setDeadline(PICK_SECONDS);
  publish();
};

const roll = () => {
  let a = 0;
  let b = 0;
  while (a === b) {
    a = 1 + Math.floor(Math.random() * 20);
    b = 1 + Math.floor(Math.random() * 20);
  }
  draft.rolls = { p1: a, p2: b };
  draft.rollKey += 1;
  draft.first = a > b ? "p1" : "p2";
  draft.phase = "roll";
  draftDeadline.value = 0;
  publish();
  later(startDraftPhase, ROLL_MS);
};

const note = (seat, kind, id) => {
  draft.log.unshift({ seat, kind, id });
};

const toSimultaneous = (phase) => {
  draft.phase = phase;
  draft.choice = { p1: "", p2: "" };
  draft.reveal = false;
  draft.proof = null;
  real = { p1: "", p2: "" };
  hostSecret = null;
  setDeadline(CHOICE_SECONDS);
  publish();
};

const finishDraft = () => {
  draft.phase = "map";
  draft.map = "";
  setDeadline(CHOICE_SECONDS);
  publish();
};

const toOrder = () => {
  draft.phase = "order";
  draft.start = "";
  setDeadline(CHOICE_SECONDS);
  publish();
};

const finishAll = () => {
  draft.phase = "done";
  draftDeadline.value = 0;
  publish();
  write(SAVE_KEY, null);
  if (onDone) onDone(JSON.parse(JSON.stringify(draft)));
};

const applyMap = (seat, id) => {
  if (draft.phase !== "map" || seat !== mapChooser()) return false;
  if (!maps().some((item) => item.id === id)) return false;
  draft.map = id;
  note(seat, "map", id);
  draft.phase = "reveal-map";
  draftDeadline.value = 0;
  publish();
  later(toOrder, REVEAL_MS);
  return true;
};

const applyOrder = (seat, goFirst) => {
  if (draft.phase !== "order" || seat !== orderChooser()) return false;
  draft.start = goFirst ? seat : other(seat);
  note(seat, goFirst ? "orderFirst" : "orderSecond", "");
  draft.phase = "reveal-order";
  draftDeadline.value = 0;
  publish();
  later(finishAll, REVEAL_MS);
  return true;
};

const resolveSimultaneous = () => {
  const { p1, p2 } = real;
  if (hostSecret) draft.proof = { p1: hostSecret };
  if (draft.phase === "banFoe") {
    draft.bans.p1.foe = p1;
    draft.bans.p2.foe = p2;
    note("p1", "ban", p1);
    note("p2", "ban", p2);
    draft.phase = "reveal-banFoe";
    draftDeadline.value = 0;
    publish();
    later(() => toSimultaneous("banSelf"), REVEAL_MS);
  } else if (draft.phase === "banSelf") {
    draft.bans.p1.self = p1;
    draft.bans.p2.self = p2;
    note("p1", "ban", p1);
    note("p2", "ban", p2);
    draft.phase = "reveal-banSelf";
    draftDeadline.value = 0;
    publish();
    later(() => toSimultaneous("pick"), REVEAL_MS);
  } else if (draft.phase === "pick") {
    draft.final = { p1, p2 };
    note("p1", "final", p1);
    note("p2", "final", p2);
    draft.phase = "reveal-pick";
    draftDeadline.value = 0;
    publish();
    later(finishDraft, REVEAL_MS);
  }
};

const settle = () => {
  if (!SIMULTANEOUS.includes(draft.phase)) return;
  if (real.p1 && real.p2) {
    resolveSimultaneous();
    return;
  }
  if (draft.choice.p1 && draft.choice.p2 && !draft.reveal) {
    draft.reveal = true;
    setDeadline(REVEAL_SECONDS);
  }
  publish();
};

const applyPick = (seat, id) => {
  const current = turn();
  if (!current || current.who !== seat) return false;
  if (!optionsFor(seat).includes(id)) return false;
  draft.heroes[seat].push(id);
  draft.turnPicked += 1;
  note(seat, "pick", id);
  if (draft.turnPicked >= current.count) {
    draft.turnIndex += 1;
    draft.turnPicked = 0;
  }
  if (draft.turnIndex >= draftTurns(draft.first).length) {
    draftDeadline.value = 0;
    publish();
    later(() => toSimultaneous("banFoe"), 900);
  } else {
    setDeadline(PICK_SECONDS);
    publish();
  }
  return true;
};

const applyPlain = (seat, id) => {
  if (!SIMULTANEOUS.includes(draft.phase) || draft.choice[seat]) return false;
  if (!optionsFor(seat).includes(id)) return false;
  draft.choice[seat] = "ready";
  real[seat] = id;
  settle();
  return true;
};

const applyCommit = (seat, commit, secret) => {
  if (!SIMULTANEOUS.includes(draft.phase) || draft.choice[seat]) return false;
  if (typeof commit !== "string" || commit.length !== 64) return false;
  draft.choice[seat] = commit;
  if (secret) {
    hostSecret = secret;
    real[seat] = secret.id;
  }
  settle();
  return true;
};

const applyReveal = async (seat, id, salt) => {
  if (!SIMULTANEOUS.includes(draft.phase) || !draft.reveal || real[seat])
    return false;
  const phase = draft.phase;
  const expected = draft.choice[seat];
  if ((await digest(id, salt)) !== expected) return false;
  if (draft.phase !== phase || real[seat]) return false;
  if (!optionsFor(seat).includes(id)) return false;
  real[seat] = id;
  settle();
  return true;
};

const apply = (seat, cmd) => {
  if (!draft.active || !cmd) return false;
  if (cmd.t === "pick") return applyPick(seat, cmd.id);
  if (cmd.t === "commit") return applyCommit(seat, cmd.c);
  if (cmd.t === "reveal") return applyReveal(seat, cmd.id, cmd.salt);
  if (cmd.t === "map") return applyMap(seat, cmd.id);
  if (cmd.t === "order") return applyOrder(seat, Boolean(cmd.first));
  return false;
};

const expire = () => {
  if (!hostMode || !draft.active || !draftDeadline.value) return;
  if (Date.now() < draftDeadline.value) return;
  if (draft.phase === "draft") {
    const seat = turn()?.who;
    if (seat) applyPick(seat, randomOf(optionsFor(seat)));
  } else if (SIMULTANEOUS.includes(draft.phase)) {
    for (const seat of ["p1", "p2"])
      if (!real[seat]) {
        real[seat] = randomOf(optionsFor(seat));
        if (!draft.choice[seat]) draft.choice[seat] = "auto";
      }
    settle();
  } else if (draft.phase === "map") {
    applyMap(mapChooser(), randomOf(maps()).id);
  } else if (draft.phase === "order") {
    applyOrder(orderChooser(), Math.random() < 0.5);
  }
};

let ticker = null;
const startTicker = () => {
  clearInterval(ticker);
  ticker = setInterval(expire, 400);
};

const continueAfterRestore = () => {
  const phase = draft.phase;
  if (phase === "roll") later(startDraftPhase, 600);
  else if (phase === "draft" && turn() === null)
    later(() => toSimultaneous("banFoe"), 600);
  else if (phase === "reveal-banFoe")
    later(() => toSimultaneous("banSelf"), 600);
  else if (phase === "reveal-banSelf") later(() => toSimultaneous("pick"), 600);
  else if (phase === "reveal-pick") later(finishDraft, 600);
  else if (phase === "reveal-map") later(toOrder, 600);
  else if (phase === "reveal-order" || phase === "done") later(finishAll, 600);
};

export function startDraft({ demo = false, matchId, done, bot = null }) {
  clearTimers();
  Object.assign(draft, blank(), {
    active: true,
    demo,
    matchId,
    season: seasonKey(),
  });
  real = { p1: "", p2: "" };
  hostSecret = null;
  hostMode = true;
  draftSeat.value = "p1";
  draftFoul.value = false;
  draftVoided.value = false;
  onDone = done || null;
  foeBot = bot ? () => bot(draft) : null;
  startTicker();
  roll();
}

export const savedDraftCode = () => {
  const saved = read(SAVE_KEY);
  if (!saved || Date.now() - saved.at > SAVE_TTL) return "";
  return saved.code || "";
};

export function restoreDraft({ done }) {
  const saved = read(SAVE_KEY);
  if (!saved || !saved.state || saved.code !== net.net.code) return false;
  if (Date.now() - saved.at > SAVE_TTL) {
    write(SAVE_KEY, null);
    return false;
  }
  clearTimers();
  Object.assign(draft, blank(), saved.state, { active: true });
  real = saved.real || { p1: "", p2: "" };
  hostSecret = saved.hostSecret || null;
  hostMode = true;
  draftSeat.value = "p1";
  onDone = done || null;
  foeBot = null;
  draftDeadline.value = saved.left ? Date.now() + saved.left : 0;
  startTicker();
  continueAfterRestore();
  publish();
  return true;
}

export function stopDraft() {
  clearTimers();
  clearInterval(ticker);
  ticker = null;
  if (hostMode) write(SAVE_KEY, null);
  write(SECRET_KEY, null);
  hostMode = false;
  foeBot = null;
  onDone = null;
  real = { p1: "", p2: "" };
  hostSecret = null;
  foeCommit = "";
  Object.assign(draft, blank());
  draftDeadline.value = 0;
}

const guestSecret = () => read(SECRET_KEY);

const tryReveal = () => {
  if (hostMode || !draft.active || !draft.reveal) return;
  const secret = guestSecret();
  if (!secret || secret.matchId !== draft.matchId) return;
  if (secret.phase !== draft.phase || secret.sent) return;
  if (draft.choice.p2 !== secret.commit) return;
  write(SECRET_KEY, { ...secret, sent: true });
  net.send("rd:cmd", { t: "reveal", id: secret.id, salt: secret.salt });
};

const checkProof = async () => {
  if (hostMode || !draft.proof?.p1 || !foeCommit) return;
  const { id, salt } = draft.proof.p1;
  const commit = foeCommit;
  foeCommit = "";
  if ((await digest(id, salt)) !== commit) {
    draftFoul.value = true;
    draftVoided.value = true;
    net.send("rd:void");
  }
};

export async function act(cmd) {
  if (SIMULTANEOUS.includes(draft.phase) && cmd.t === "choose") {
    if (draft.demo) return applyPlain(draftSeat.value, cmd.id);
    const salt = randomHex();
    const commit = await digest(cmd.id, salt);
    if (hostMode) return applyCommit("p1", commit, { id: cmd.id, salt });
    write(SECRET_KEY, {
      matchId: draft.matchId,
      phase: draft.phase,
      id: cmd.id,
      salt,
      commit,
      sent: false,
    });
    net.send("rd:cmd", { t: "commit", c: commit });
    return true;
  }
  if (hostMode) return apply(draftSeat.value, cmd);
  net.send("rd:cmd", cmd);
  return true;
}

export function botAct(seat, cmd) {
  if (!hostMode) return;
  if (cmd.t === "choose") applyPlain(seat, cmd.id);
  else apply(seat, cmd);
}

export function joinAsGuest() {
  hostMode = false;
  draftSeat.value = "p2";
  draftFoul.value = false;
  draftVoided.value = false;
  net.send("rd:sync");
}

net.on("rd:cmd", (cmd) => {
  if (hostMode && !draft.demo) apply("p2", cmd);
});

net.on("rd:sync", () => {
  if (hostMode && draft.active && !draft.demo) publish();
});

net.on("rd:view", (view) => {
  if (hostMode || !view) return;
  const commit = view.choice?.p1;
  if (SIMULTANEOUS.includes(view.phase))
    foeCommit = commit && commit.length === 64 ? commit : "";
  Object.assign(draft, view);
  if (view.active) net.rememberRoom("guest", net.net.code);
  draftDeadline.value = view.left ? Date.now() + view.left : 0;
  tryReveal();
  if (view.phase.startsWith("reveal-")) checkProof();
});

net.on("rd:void", () => {
  if (draft.active) draftVoided.value = true;
});

net.on("rd:stop", () => {
  if (!hostMode) stopDraft();
});

watch(
  () => net.net.status,
  (status) => {
    if (status !== "connected" || !draft.active || draft.demo) return;
    if (hostMode) publish();
    else net.send("rd:sync");
  },
);

export const stopRemote = () => {
  if (hostMode && !draft.demo && net.online.value) net.send("rd:stop");
};

export const fakeRival = (seat = "p2") => {
  let pending = false;
  const needs = (state) =>
    (state.phase === "draft" && actorOf(state) === seat) ||
    (SIMULTANEOUS.includes(state.phase) && !state.choice[seat]) ||
    (state.phase === "map" && mapChooser(state) === seat) ||
    (state.phase === "order" && orderChooser(state) === seat);
  return (state) => {
    if (pending || !needs(state)) return;
    pending = true;
    setTimeout(
      () => {
        pending = false;
        if (!draft.active || !needs(draft)) return;
        if (draft.phase === "map")
          return botAct(seat, { t: "map", id: randomOf(maps()).id });
        if (draft.phase === "order")
          return botAct(seat, { t: "order", first: Math.random() < 0.5 });
        const options = optionsFor(seat);
        if (!options.length) return;
        botAct(seat, {
          t: draft.phase === "draft" ? "pick" : "choose",
          id: randomOf(options),
        });
      },
      1200 + Math.random() * 1800,
    );
  };
};
