import { reactive, computed, ref, watch } from "vue";

import { RELAY_URL } from "../relayConfig.js";
import { user } from "../cloud/useAuth.js";
import { profile } from "../profile/profileStore.js";
import { matchStats } from "../profile/matchStats.js";
import { DAILY_PAIR_LIMIT, rankedTodayWith } from "../profile/rating.js";
import { rankedToday, serverRanked } from "../profile/rankedServer.js";
import { accessToken } from "../cloud/moderation.js";
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const JOIN_TIMEOUT = 15000;

const net = reactive({
  status: "idle",
  role: null,
  seat: null,
  code: "",
  error: "",
  foe: null,
  ranked: false,
  resuming: false,
});

const RANKED_KEY = "unmatched_ranked_pref";
const readRanked = () => {
  try {
    return localStorage.getItem(RANKED_KEY) === "1";
  } catch {
    return false;
  }
};
export const rankedPref = ref(readRanked());
export const setRankedPref = (value) => {
  rankedPref.value = Boolean(value);
  try {
    localStorage.setItem(RANKED_KEY, value ? "1" : "0");
  } catch {
    return;
  }
};
export const rankedScope = ref(true);
export const rankedOn = computed(
  () => rankedScope.value && rankedPref.value && Boolean(user.value),
);
const serverCount = ref({ foe: "", n: 0 });
export const rankedBlocked = computed(() => {
  const foe = net.foe?.id;
  if (!foe) return false;
  const local = rankedTodayWith(matchStats.history, foe);
  const remote = serverCount.value.foe === foe ? serverCount.value.n : 0;
  return Math.max(local, remote) >= DAILY_PAIR_LIMIT;
});
watch(
  () => net.foe?.id,
  async (foe) => {
    if (!foe || !serverRanked || !user.value) return;
    const n = await rankedToday(foe);
    if (net.foe?.id === foe) serverCount.value = { foe, n };
  },
);
export const rankedLive = computed(
  () =>
    net.ranked &&
    Boolean(user.value) &&
    Boolean(net.foe && net.foe.id) &&
    net.foe.id !== user.value.id,
);

const ROOM_KEY = "unmatched_online_room_v1";
const RESUME_LIMIT = 180000;
let resumeTimer = null;
let resumeUntil = 0;

function rememberRoom(role, code) {
  try {
    localStorage.setItem(ROOM_KEY, JSON.stringify({ role, code }));
  } catch {
    return;
  }
}

function forgetRoom() {
  try {
    localStorage.removeItem(ROOM_KEY);
  } catch {
    return;
  }
}

function savedRoom() {
  try {
    const room = JSON.parse(localStorage.getItem(ROOM_KEY));
    if (room && ["host", "guest"].includes(room.role) && room.code) return room;
  } catch {
    return null;
  }
  return null;
}

const MODE_KEY = "unmatched_play_mode";

const mode = ref("online");

function setMode(next) {
  mode.value = next;
  try {
    localStorage.setItem(MODE_KEY, next);
  } catch {
    return;
  }
}

const messageListeners = new Map();
const eventListeners = { connected: new Set(), closed: new Set() };

let transport = null;
let session = 0;
let whoSent = false;

const online = computed(
  () =>
    net.role !== null &&
    (net.resuming || ["connected", "closed"].includes(net.status)),
);

function makeCode() {
  return Array.from(
    { length: 5 },
    () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)],
  ).join("");
}

function useBroadcastTransport() {
  try {
    return (
      new URLSearchParams(window.location.search).get("transport") ===
        "broadcast" ||
      localStorage.getItem("unmatched_transport") === "broadcast"
    );
  } catch {
    return false;
  }
}

function broadcastTransport(role, code, handlers) {
  const id = Math.random().toString(36).slice(2);
  const channel = new BroadcastChannel(`unmatched-room-${code}`);
  let peerId = null;
  let helloTimer = null;
  let timeoutTimer = null;

  const post = (message) => channel.postMessage({ from: id, ...message });

  channel.onmessage = ({ data }) => {
    if (!data || data.from === id) return;

    if (data.kind === "hello" && role === "host") {
      if (peerId && peerId !== data.from) {
        post({ kind: "busy", to: data.from });
        return;
      }
      const isNew = !peerId;
      peerId = data.from;
      post({ kind: "welcome", to: peerId });
      if (isNew) handlers.onOpen();
      return;
    }

    if (data.to !== id && data.kind !== "bye" && data.kind !== "data") return;

    if (data.kind === "welcome" && role === "guest" && !peerId) {
      peerId = data.from;
      clearInterval(helloTimer);
      clearTimeout(timeoutTimer);
      handlers.onOpen();
    } else if (data.kind === "busy") {
      clearInterval(helloTimer);
      clearTimeout(timeoutTimer);
      handlers.onError("room-full");
    } else if (data.kind === "bye" && data.from === peerId) {
      handlers.onClose();
    } else if (data.kind === "data" && data.from === peerId) {
      handlers.onMessage(data.data);
    }
  };

  const onHide = () => {
    if (peerId) post({ kind: "bye" });
  };
  window.addEventListener("pagehide", onHide);

  if (role === "host") {
    queueMicrotask(() => handlers.onReady());
  } else {
    helloTimer = setInterval(() => post({ kind: "hello" }), 300);
    post({ kind: "hello" });
    timeoutTimer = setTimeout(() => {
      clearInterval(helloTimer);
      handlers.onError("peer-unavailable");
    }, 5000);
  }

  return {
    send: (message) => post({ kind: "data", data: message }),
    close: () => {
      clearInterval(helloTimer);
      clearTimeout(timeoutTimer);
      window.removeEventListener("pagehide", onHide);
      if (peerId) post({ kind: "bye" });
      channel.close();
    },
  };
}

async function relayTransport(role, code, handlers) {
  if (!RELAY_URL) throw new Error("relay-not-configured");
  const base = RELAY_URL.replace(/\/+$/, "");
  const token = await accessToken();
  const socket = new WebSocket(`${base}/room/${code}?role=${role}`);
  let pingTimer = null;
  let closed = false;
  let opened = false;

  const timeoutTimer = setTimeout(() => {
    if (!opened) handlers.onError("server-timeout");
  }, JOIN_TIMEOUT);

  socket.onopen = () => {
    if (token) socket.send(JSON.stringify({ t: "auth", token }));
    pingTimer = setInterval(() => {
      if (socket.readyState === 1) socket.send('{"t":"ping"}');
    }, 20000);
  };

  socket.onmessage = (event) => {
    let data;
    try {
      data = JSON.parse(event.data);
    } catch {
      return;
    }
    if (data.t === "ready") {
      clearTimeout(timeoutTimer);
      handlers.onReady();
    } else if (data.t === "open") {
      opened = true;
      clearTimeout(timeoutTimer);
      handlers.onOpen();
    } else if (data.t === "msg") {
      handlers.onMessage(data.d);
    } else if (data.t === "error") {
      clearTimeout(timeoutTimer);
      handlers.onError(data.e);
    } else if (data.t === "closed") {
      handlers.onClose();
    }
  };

  socket.onerror = () => {
    clearTimeout(timeoutTimer);
    if (!closed) handlers.onError("server-timeout");
  };

  socket.onclose = () => {
    clearInterval(pingTimer);
    if (!closed && opened) handlers.onClose();
  };

  return {
    send: (message) => {
      if (socket.readyState === 1) {
        socket.send(JSON.stringify({ t: "msg", d: message }));
      }
    },
    close: () => {
      closed = true;
      clearTimeout(timeoutTimer);
      clearInterval(pingTimer);
      socket.close();
    },
  };
}

function emit(event, payload) {
  for (const listener of eventListeners[event]) listener(payload);
}

function receive(message) {
  if (!message || typeof message.t !== "string") return;
  const listeners = messageListeners.get(message.t);
  if (!listeners) return;
  for (const listener of listeners) listener(message.p);
}

function teardown() {
  if (transport) {
    try {
      transport.close();
    } catch {
      transport = null;
    }
  }
  transport = null;
}

async function start(role, code) {
  teardown();
  session += 1;
  const mine = session;
  net.role = role;
  net.seat = role === "host" ? "p1" : "p2";
  net.code = code;
  net.error = "";
  net.foe = null;
  net.ranked = role === "host" && rankedOn.value;
  whoSent = false;
  net.status = role === "host" ? "creating" : "joining";

  const handlers = {
    onReady: () => {
      if (mine === session) net.status = "hosting";
    },
    onOpen: () => {
      if (mine !== session) return;
      clearTimeout(resumeTimer);
      net.resuming = false;
      net.status = "connected";
      sendWho();
      emit("connected", { role });
    },
    onMessage: (message) => {
      if (mine === session) receive(message);
    },
    onClose: () => {
      if (mine !== session || net.status === "closed") return;
      net.status = "closed";
      emit("closed", { remote: true, role });
    },
    onError: (error) => {
      if (mine !== session) return;
      if (net.status === "connected") return;
      if (net.resuming) {
        retryResume(role, code);
        return;
      }
      net.status = "error";
      net.error = String(error);
    },
  };

  try {
    transport = useBroadcastTransport()
      ? broadcastTransport(role, code, handlers)
      : await relayTransport(role, code, handlers);
  } catch (error) {
    if (mine === session) {
      net.status = "error";
      net.error = String(error && error.message ? error.message : error);
    }
  }
}

function retryResume(role, code) {
  clearTimeout(resumeTimer);
  if (Date.now() > resumeUntil) {
    leave();
    return;
  }
  net.status = "reconnecting";
  resumeTimer = setTimeout(() => {
    if (net.resuming) start(role, code);
  }, 3000);
}

async function resume(role, code) {
  if (!code || (role !== "host" && role !== "guest")) return;
  clearTimeout(resumeTimer);
  resumeUntil = Date.now() + RESUME_LIMIT;
  net.resuming = true;
  await start(role, code);
}

async function host(code) {
  await start("host", code || makeCode());
}

async function retryHost() {
  await start("host", makeCode());
}

async function join(code) {
  const clean = String(code || "")
    .trim()
    .toUpperCase();
  if (!clean) return;
  await start("guest", clean);
}

function leave() {
  const wasActive = net.role !== null;
  const role = net.role;
  clearTimeout(resumeTimer);
  net.resuming = false;
  forgetRoom();
  session += 1;
  teardown();
  net.status = "idle";
  net.role = null;
  net.seat = null;
  net.code = "";
  net.error = "";
  if (wasActive) emit("closed", { remote: false, role });
}

function send(type, payload) {
  if (transport) {
    transport.send(JSON.parse(JSON.stringify({ t: type, p: payload ?? null })));
  }
}

function on(type, listener) {
  if (!messageListeners.has(type)) messageListeners.set(type, new Set());
  messageListeners.get(type).add(listener);
  return () => messageListeners.get(type).delete(listener);
}

function sendWho() {
  whoSent = true;
  send(
    "who",
    user.value
      ? {
          id: user.value.id,
          nick: profile.nick || "",
          avatar: profile.avatar || "",
          r: matchStats.rating?.r,
          cal: matchStats.rating?.cal,
          ranked: net.role === "host" ? net.ranked : undefined,
        }
      : {},
  );
}

on("who", (info) => {
  if (info && typeof info.id === "string" && info.id) {
    net.foe = {
      id: info.id.slice(0, 64),
      nick: String(info.nick || "").slice(0, 40),
      avatar: String(info.avatar || "").slice(0, 40),
      r: Number.isFinite(Number(info.r)) ? Number(info.r) : null,
      cal: Number.isFinite(Number(info.cal)) ? Number(info.cal) : 0,
    };
    if (net.role === "guest") net.ranked = Boolean(info.ranked) && !!user.value;
  }
  if (!whoSent) sendWho();
});

function onEvent(event, listener) {
  eventListeners[event].add(listener);
  return () => eventListeners[event].delete(listener);
}

export function useOnline() {
  return {
    net,
    mode,
    setMode,
    online,
    isHost: computed(() => online.value && net.role === "host"),
    isGuest: computed(() => online.value && net.role === "guest"),
    mySeat: computed(() => (online.value ? net.seat : null)),
    rankedLive,
    rankedPref,
    rankedOn,
    rankedBlocked,
    setRankedPref,
    host,
    retryHost,
    join,
    leave,
    resume,
    rememberRoom,
    forgetRoom,
    savedRoom,
    send,
    on,
    onEvent,
  };
}
