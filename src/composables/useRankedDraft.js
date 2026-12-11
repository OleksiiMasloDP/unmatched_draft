import { reactive, ref } from "vue";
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

const net = useOnline();
let hostMode = false;
let timers = [];
let onDone = null;
let foeBot = null;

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

const viewFor = (seat) => {
  const copy = JSON.parse(JSON.stringify(draft));
  const foe = other(seat);
  if (copy.choice[foe]) copy.choice[foe] = "?";
  copy.left = Math.max(0, draftDeadline.value - Date.now());
  return copy;
};

const publish = () => {
  draft.left = Math.max(0, draftDeadline.value - Date.now());
  if (hostMode && !draft.demo && net.online.value)
    net.send("rd:view", viewFor("p2"));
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
  setDeadline(CHOICE_SECONDS);
  publish();
};

export const mapChooser = (state = draft) => other(state.first);
export const orderChooser = (state = draft) => state.first;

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
  const { p1, p2 } = draft.choice;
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

const applyChoice = (seat, id) => {
  if (!["banFoe", "banSelf", "pick"].includes(draft.phase)) return false;
  if (draft.choice[seat]) return false;
  if (!optionsFor(seat).includes(id)) return false;
  draft.choice[seat] = id;
  if (draft.choice.p1 && draft.choice.p2) resolveSimultaneous();
  else publish();
  return true;
};

const apply = (seat, cmd) => {
  if (!draft.active || !cmd) return false;
  if (cmd.t === "pick") return applyPick(seat, cmd.id);
  if (cmd.t === "choose") return applyChoice(seat, cmd.id);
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
  } else if (draft.phase === "map") {
    applyMap(mapChooser(), randomOf(maps()).id);
  } else if (draft.phase === "order") {
    applyOrder(orderChooser(), Math.random() < 0.5);
  } else if (["banFoe", "banSelf", "pick"].includes(draft.phase)) {
    for (const seat of ["p1", "p2"])
      if (!draft.choice[seat]) {
        const options = optionsFor(seat);
        draft.choice[seat] = randomOf(options);
      }
    resolveSimultaneous();
  }
};

let ticker = null;
const startTicker = () => {
  clearInterval(ticker);
  ticker = setInterval(expire, 400);
};

export function startDraft({ demo = false, matchId, done, bot = null }) {
  clearTimers();
  Object.assign(draft, blank(), {
    active: true,
    demo,
    matchId,
    season: seasonKey(),
  });
  hostMode = true;
  draftSeat.value = "p1";
  onDone = done || null;
  foeBot = bot ? () => bot(draft) : null;
  startTicker();
  roll();
}

export function stopDraft() {
  clearTimers();
  clearInterval(ticker);
  ticker = null;
  hostMode = false;
  foeBot = null;
  onDone = null;
  Object.assign(draft, blank());
  draftDeadline.value = 0;
}

export function act(cmd) {
  if (hostMode) return apply(draftSeat.value, cmd);
  net.send("rd:cmd", cmd);
  return true;
}

export function botAct(seat, cmd) {
  if (hostMode) apply(seat, cmd);
}

export function joinAsGuest() {
  hostMode = false;
  draftSeat.value = "p2";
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
  Object.assign(draft, view);
  draftDeadline.value = view.left ? Date.now() + view.left : 0;
});

net.on("rd:stop", () => {
  if (!hostMode) stopDraft();
});

export const stopRemote = () => {
  if (hostMode && !draft.demo && net.online.value) net.send("rd:stop");
};

export const fakeRival = (seat = "p2") => {
  let pending = false;
  const needs = (state) =>
    (state.phase === "draft" && actorOf(state) === seat) ||
    (["banFoe", "banSelf", "pick"].includes(state.phase) &&
      !state.choice[seat]) ||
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
