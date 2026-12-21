import { computed, reactive, watch } from "vue";
import { accessToken } from "../cloud/moderation.js";
import { RELAY_URL } from "../relayConfig.js";
import { useOnline } from "../composables/useOnline";
import { authReady, needAccount, user } from "../cloud/useAuth";
import { profile } from "../profile/profileStore";
import { onPlayed } from "../profile/matchStats";
import {
  closeMine,
  mine,
  playerName,
  setTables,
  tableRecord,
} from "./lobbyStore";

const VISITOR_KEY = "unmatchedVisitorId";
const CHALLENGE_TTL = 60000;
const PING_MS = 25000;
const PONG_WAIT = 8000;
const AUTH_WAIT = 5000;
const FOE_WAIT = 3000;
const TICK_MS = 15000;
const TIME_SEND = 120;
const HIDDEN_KEY = "unmatchedStatsHidden";
const PAGE_OF = {
  main: "draft",
  hero: "heroes",
  "map-list": "maps",
  "map-detail": "maps",
  "format-new": "formats",
  "format-edit": "formats",
};

const online = useOnline();
const { net } = online;

export const presence = reactive({
  ready: false,
  list: [],
  offline: [],
  offlineLoaded: false,
  incoming: [],
  outgoing: null,
  notice: "",
  statsHidden: null,
});

const visitorId = () => {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = `v-${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return `v-${Math.random().toString(36).slice(2, 12)}`;
  }
};

export const myId = computed(() =>
  user.value ? `u-${user.value.id}` : visitorId(),
);

const myAvatar = computed(() => (user.value ? profile.avatar || "" : ""));

const myStatus = computed(() => {
  if (net.resuming || ["connected", "closed"].includes(net.status)) {
    return "playing";
  }
  if (["hosting", "creating", "joining"].includes(net.status)) {
    return "hosting";
  }
  return "idle";
});

const myKind = () => {
  try {
    return window.location.pathname.includes("pack-draft")
      ? "packDraft"
      : "game";
  } catch {
    return "game";
  }
};

let socket = null;
let retry = 0;
let retryTimer = null;
let pingTimer = null;
let pongTimer = null;
let started = false;
let router = null;

const send = (payload) => {
  if (socket && socket.readyState === 1) socket.send(JSON.stringify(payload));
};

const hello = async () => {
  const token = await accessToken();
  send({
    t: "hello",
    id: myId.value,
    nick: playerName.value,
    avatar: myAvatar.value,
    account: Boolean(user.value),
    status: myStatus.value,
    kind: myKind(),
    token,
  });
};

const sendPage = () => {
  const name = router && String(router.currentRoute.value.name || "");
  if (name) send({ t: "page", page: PAGE_OF[name] || name });
};

let seconds = 0;
let tickAt = Date.now();
let wasVisible = false;

const tick = (flush) => {
  const now = Date.now();
  const passed = now - tickAt;
  if (wasVisible && passed < TICK_MS * 2) seconds += passed / 1000;
  tickAt = now;
  wasVisible = document.visibilityState !== "hidden";
  if (!socket || socket.readyState !== 1) return;
  if (seconds < (flush ? 1 : TIME_SEND)) return;
  send({ t: "time", s: Math.round(seconds) });
  seconds = 0;
};

export const statsHiddenPref = () => {
  try {
    return localStorage.getItem(HIDDEN_KEY) !== "0";
  } catch {
    return true;
  }
};

export const hideFromStats = (on) => {
  try {
    localStorage.setItem(HIDDEN_KEY, on ? "1" : "0");
  } catch {}
  send({ t: "hide-me", on, visitor: visitorId() });
};

const pendingJoins = new Map();

export const publishTable = (table) => send({ t: "table", table });

export const requestTable = (id, hash) =>
  new Promise((resolve) => {
    if (!socket || socket.readyState !== 1) {
      resolve({ ok: false, reason: "closed" });
      return;
    }
    const done = (result) => {
      clearTimeout(timer);
      pendingJoins.delete(id);
      resolve(result);
    };
    const timer = setTimeout(() => done({ ok: false, reason: "closed" }), 8000);
    pendingJoins.set(id, done);
    send({ t: "join-table", id, hash });
  });

const flash = (text) => {
  presence.notice = text;
  setTimeout(() => {
    if (presence.notice === text) presence.notice = "";
  }, 4000);
};

const dropIncoming = (id) => {
  presence.incoming = presence.incoming.filter((item) => item.from.id !== id);
};

const finishOutgoing = (cancelRoom) => {
  const outgoing = presence.outgoing;
  if (!outgoing) return;
  clearTimeout(outgoing.timer);
  presence.outgoing = null;
  if (cancelRoom && net.role === "host" && net.status === "hosting") {
    online.leave();
  }
};

const handle = (data) => {
  if (data.t === "online") {
    const before = presence.list;
    presence.list = Array.isArray(data.list) ? data.list : [];
    setTables(data.tables);
    const ids = new Set(presence.list.map((item) => item.id));
    presence.offline = presence.offline.filter((item) => !ids.has(item.id));
    presence.incoming = presence.incoming.filter((item) =>
      ids.has(item.from.id),
    );
    if (
      presence.offlineLoaded &&
      before.some((item) => item.account && !ids.has(item.id))
    ) {
      loadOffline();
    }
  } else if (data.t === "offline") {
    const ids = new Set(presence.list.map((item) => item.id));
    presence.offline = (Array.isArray(data.list) ? data.list : []).filter(
      (item) => item.account && !ids.has(item.id),
    );
    presence.offlineLoaded = true;
  } else if (data.t === "challenge" && data.from && data.code) {
    dropIncoming(data.from.id);
    presence.incoming.push({
      from: data.from,
      code: data.code,
      kind: data.kind,
      ranked: Boolean(data.ranked),
      at: Date.now(),
    });
    setTimeout(() => dropIncoming(data.from.id), CHALLENGE_TTL);
  } else if (data.t === "cancel" && data.from) {
    dropIncoming(data.from.id);
  } else if (data.t === "answer" && data.from) {
    const outgoing = presence.outgoing;
    if (!outgoing || outgoing.to.id !== data.from.id) return;
    if (data.ok) {
      outgoing.accepted = true;
    } else {
      flash("declined");
      finishOutgoing(true);
    }
  } else if (data.t === "table-join" && pendingJoins.has(data.id)) {
    pendingJoins.get(data.id)(
      data.ok
        ? { ok: true, code: data.code }
        : { ok: false, reason: data.reason || "closed" },
    );
  } else if (data.t === "banned") {
    flash("banned");
  } else if (data.t === "auth-required") {
    flash("authRequired");
  } else if (data.t === "hidden") {
    presence.statsHidden = Boolean(data.on);
  } else if (data.t === "challenge-fail") {
    if (presence.outgoing && presence.outgoing.to.id === data.to) {
      flash("busy");
      finishOutgoing(true);
    }
  }
};

const lost = () => {
  const ws = socket;
  socket = null;
  presence.ready = false;
  presence.list = [];
  setTables([]);
  clearInterval(pingTimer);
  clearTimeout(pongTimer);
  pongTimer = null;
  return ws;
};

const reconnect = () => {
  const ws = lost();
  if (ws) ws.close();
  retry = 0;
  connect();
};

const ping = () => {
  if (!socket || socket.readyState !== 1) return;
  send({ t: "ping" });
  if (!pongTimer) pongTimer = setTimeout(reconnect, PONG_WAIT);
};

const wake = () => {
  if (document.visibilityState === "hidden") return;
  if (!socket) reconnect();
  else ping();
};

const connect = () => {
  clearTimeout(retryTimer);
  if (!RELAY_URL) return;
  let ws;
  try {
    ws = new WebSocket(`${RELAY_URL.replace(/\/+$/, "")}/lobby`);
  } catch {
    return;
  }
  socket = ws;
  ws.onopen = () => {
    if (socket !== ws) return;
    retry = 0;
    presence.ready = true;
    hello();
    sendPage();
    if (tableRecord()) publishTable(tableRecord());
    if (presence.offlineLoaded) send({ t: "offline" });
    clearInterval(pingTimer);
    pingTimer = setInterval(ping, PING_MS);
  };
  ws.onmessage = (event) => {
    if (socket !== ws) return;
    clearTimeout(pongTimer);
    pongTimer = null;
    try {
      handle(JSON.parse(event.data));
    } catch {
      return;
    }
  };
  ws.onclose = () => {
    if (socket !== ws) return;
    lost();
    retry += 1;
    retryTimer = setTimeout(connect, Math.min(60000, 3000 * 2 ** retry));
  };
  ws.onerror = () => {
    try {
      ws.close();
    } catch {
      return;
    }
  };
};

export function loadOffline() {
  send({ t: "offline" });
}

export async function knownPlayer(userId) {
  const find = () =>
    [...presence.list, ...presence.offline].find(
      (item) => item.id === `u-${userId}`,
    );
  for (let i = 0; i < 20; i += 1) {
    const player = find();
    if (player) return player;
    if (presence.offlineLoaded) return null;
    if (presence.ready && i % 5 === 0) loadOffline();
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return null;
}

export async function challenge(player) {
  if (needAccount()) return;
  if (!player || player.status === "playing" || player.id === myId.value) {
    return;
  }
  if (presence.outgoing) cancelChallenge();
  if (mine.value) closeMine();
  else if (net.role !== null) online.leave();
  online.setMode("online");
  presence.outgoing = {
    to: { id: player.id, nick: player.nick, avatar: player.avatar },
    kind: myKind(),
    sent: false,
    accepted: false,
    timer: setTimeout(() => {
      if (presence.outgoing && !presence.outgoing.accepted) {
        send({ t: "cancel", to: player.id });
        flash("timeout");
        finishOutgoing(true);
      }
    }, CHALLENGE_TTL),
  };
  await online.host();
}

export function cancelChallenge() {
  const outgoing = presence.outgoing;
  if (!outgoing) return;
  send({ t: "cancel", to: outgoing.to.id });
  finishOutgoing(true);
}

export async function acceptChallenge(item) {
  if (needAccount()) return;
  dropIncoming(item.from.id);
  if (presence.outgoing) cancelChallenge();
  if (mine.value) closeMine();
  else if (net.role !== null) online.leave();
  send({ t: "answer", to: item.from.id, ok: true });
  online.setMode("online");
  const target = item.kind === "packDraft" ? "pack-draft" : "game";
  if (router && router.currentRoute.value.name !== target) {
    await router.push({ name: target });
  }
  await online.join(item.code);
}

export function declineChallenge(item) {
  dropIncoming(item.from.id);
  send({ t: "answer", to: item.from.id, ok: false });
}

const whenAuthKnown = () =>
  new Promise((resolve) => {
    if (authReady.value) {
      resolve();
      return;
    }
    const timer = setTimeout(done, AUTH_WAIT);
    const stop = watch(authReady, (ready) => ready && done());
    function done() {
      clearTimeout(timer);
      stop();
      resolve();
    }
  });

export function startPresence(appRouter) {
  if (started) return;
  started = true;
  router = appRouter || null;
  whenAuthKnown().then(() => {
    connect();
    tick();
    setInterval(() => tick(false), TICK_MS);
    document.addEventListener("visibilitychange", () => tick(true));
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    window.addEventListener("pageshow", (event) => event.persisted && wake());
    window.addEventListener("pagehide", () => {
      clearTimeout(retryTimer);
      tick(true);
      const ws = lost();
      if (ws) ws.close();
    });
  });

  watch([myStatus, playerName, myAvatar], () =>
    send({
      t: "status",
      status: myStatus.value,
      nick: playerName.value,
      avatar: myAvatar.value,
    }),
  );
  watch(myId, () => hello());

  watch(
    () => [net.status, net.code],
    ([status, code]) => {
      const outgoing = presence.outgoing;
      if (!outgoing) return;
      if (status === "hosting" && code && !outgoing.sent) {
        outgoing.sent = true;
        send({
          t: "challenge",
          to: outgoing.to.id,
          code,
          kind: outgoing.kind,
          ranked: net.ranked,
        });
      } else if (status === "connected") {
        finishOutgoing(false);
      } else if (["idle", "error", "closed"].includes(status)) {
        if (outgoing.sent) send({ t: "cancel", to: outgoing.to.id });
        finishOutgoing(false);
      }
    },
  );

  const counted = new Set();
  online.onEvent("connected", ({ role }) => {
    if (role !== "host" || counted.has(net.code)) return;
    counted.add(net.code);
    setTimeout(() => send({ t: "match", foe: net.foe?.id || "" }), FOE_WAIT);
  });

  onPlayed(({ mode, ranked, foeId }) =>
    send({
      t: "game",
      mode: mode === "online" && ranked ? "ranked" : mode,
      foe: mode === "online" ? foeId || "" : "",
    }),
  );

  if (router) {
    watch(() => router.currentRoute.value.name, sendPage);
  }
}
