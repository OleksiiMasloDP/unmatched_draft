import { computed, reactive, watch } from "vue";
import { RELAY_URL } from "../relayConfig.js";
import { useOnline } from "../composables/useOnline";
import { needAccount, user } from "../cloud/useAuth";
import { profile } from "../profile/profileStore";
import { closeMine, mine, playerName } from "./lobbyStore";
import { fakeMode } from "./fakeMode";

const VISITOR_KEY = "unmatchedVisitorId";
const CHALLENGE_TTL = 60000;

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
});

const demoEnabled = () => fakeMode;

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
let started = false;
let router = null;

const send = (payload) => {
  if (socket && socket.readyState === 1) socket.send(JSON.stringify(payload));
};

const hello = () =>
  send({
    t: "hello",
    id: myId.value,
    nick: playerName.value,
    avatar: myAvatar.value,
    account: Boolean(user.value),
    status: myStatus.value,
    kind: myKind(),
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
    presence.list = Array.isArray(data.list) ? data.list : [];
    const ids = new Set(presence.list.map((item) => item.id));
    presence.offline = presence.offline.filter((item) => !ids.has(item.id));
    presence.incoming = presence.incoming.filter((item) =>
      ids.has(item.from.id),
    );
  } else if (data.t === "offline") {
    const ids = new Set(presence.list.map((item) => item.id));
    presence.offline = (Array.isArray(data.list) ? data.list : []).filter(
      (item) => !ids.has(item.id),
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
  } else if (data.t === "challenge-fail") {
    if (presence.outgoing && presence.outgoing.to.id === data.to) {
      flash("busy");
      finishOutgoing(true);
    }
  }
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
    retry = 0;
    presence.ready = true;
    hello();
    if (presence.offlineLoaded) send({ t: "offline" });
    clearInterval(pingTimer);
    pingTimer = setInterval(() => send({ t: "ping" }), 25000);
  };
  ws.onmessage = (event) => {
    try {
      handle(JSON.parse(event.data));
    } catch {
      return;
    }
  };
  ws.onclose = () => {
    if (socket !== ws) return;
    socket = null;
    presence.ready = false;
    presence.list = [];
    clearInterval(pingTimer);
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

const fakePlayers = () => {
  const now = Date.now();
  const rows = [
    ["Mira", "medusa", "idle", true],
    ["Oleh", "arthur", "playing", true],
    ["Kate", "black_panther", "idle", false],
    ["Dmytro", "loki", "hosting", true],
    ["Anton", "sinbad", "playing", false],
    ["Sofia", "dracula", "idle", true],
    ["Guest-4821", "", "idle", false],
    ["Taras", "achilles", "idle", true],
    ["Ira", "alice", "playing", true],
  ];
  presence.list = rows.map(([nick, avatar, status, account], index) => ({
    id: `demo-${index}`,
    nick,
    avatar,
    account,
    status,
    kind: "game",
    since: now - index * 300000,
  }));
  presence.offline = [
    "Bohdan",
    "Lena",
    "Max",
    "Yulia",
    "Guest-1170",
    "Roman",
  ].map((nick, index) => ({
    id: `demo-off-${index}`,
    nick,
    avatar: ["houdini", "", "bigfoot", "medusa", "", "robin_hood"][index],
    account: index !== 4,
    lastSeen: now - (index + 1) * 7200000,
  }));
  presence.offlineLoaded = true;
  presence.ready = true;
};

const fakeChallenge = (player) => {
  if (presence.outgoing) return;
  presence.outgoing = {
    to: { id: player.id, nick: player.nick, avatar: player.avatar },
    kind: "game",
    sent: true,
    accepted: false,
    timer: setTimeout(() => {
      flash("declined");
      presence.outgoing = null;
    }, 4000),
  };
};

const fakeIncoming = () => {
  const from = presence.list.find((item) => item.nick === "Mira");
  if (!from) return;
  presence.incoming.push({
    from: { id: from.id, nick: from.nick, avatar: from.avatar },
    code: "DEMO",
    kind: "game",
    ranked: true,
    at: Date.now(),
  });
  setTimeout(() => dropIncoming(from.id), CHALLENGE_TTL);
};

export const isDemoPlayer = (id) => String(id).startsWith("demo-");

export function loadOffline() {
  if (demoEnabled()) return;
  send({ t: "offline" });
}

export async function challenge(player) {
  if (needAccount()) return;
  if (!player || player.status === "playing" || player.id === myId.value) {
    return;
  }
  if (isDemoPlayer(player.id)) {
    fakeChallenge(player);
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
  if (isDemoPlayer(outgoing.to.id)) {
    clearTimeout(outgoing.timer);
    presence.outgoing = null;
    return;
  }
  send({ t: "cancel", to: outgoing.to.id });
  finishOutgoing(true);
}

export async function acceptChallenge(item) {
  if (needAccount()) return;
  dropIncoming(item.from.id);
  if (isDemoPlayer(item.from.id)) {
    flash("demo");
    return;
  }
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

export function startPresence(appRouter) {
  if (started) return;
  started = true;
  router = appRouter || null;
  if (demoEnabled()) {
    fakePlayers();
    setTimeout(fakeIncoming, 6000);
    return;
  }
  connect();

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
    send({ t: "match" });
  });
}
