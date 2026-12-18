export class Room {
  constructor(state) {
    this.state = state;
  }

  sockets(role) {
    return this.state
      .getWebSockets(role)
      .filter((socket) => socket.readyState === 1);
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }
    const role = new URL(request.url).searchParams.get("role");
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    if (role === "host") {
      if (this.sockets("host").length) {
        this.state.acceptWebSocket(server, ["rejected"]);
        server.send(JSON.stringify({ t: "error", e: "unavailable-id" }));
        server.close(1000, "taken");
      } else {
        this.state.acceptWebSocket(server, ["host"]);
        server.send(JSON.stringify({ t: "ready" }));
      }
    } else if (!this.sockets("host").length) {
      this.state.acceptWebSocket(server, ["rejected"]);
      server.send(JSON.stringify({ t: "error", e: "peer-unavailable" }));
      server.close(1000, "no host");
    } else if (this.sockets("guest").length) {
      this.state.acceptWebSocket(server, ["rejected"]);
      server.send(JSON.stringify({ t: "error", e: "room-full" }));
      server.close(1000, "full");
    } else {
      this.state.acceptWebSocket(server, ["guest"]);
      const open = JSON.stringify({ t: "open" });
      server.send(open);
      for (const host of this.sockets("host")) host.send(open);
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(socket, message) {
    const [tag] = this.state.getTags(socket);
    if (tag !== "host" && tag !== "guest") return;
    let parsed;
    try {
      parsed = JSON.parse(message);
    } catch {
      return;
    }
    if (parsed.t === "ping") {
      socket.send(JSON.stringify({ t: "pong" }));
      return;
    }
    if (parsed.t !== "msg") return;
    const target = tag === "host" ? "guest" : "host";
    for (const other of this.sockets(target)) other.send(message);
  }

  webSocketClose(socket) {
    this.release(socket);
  }

  webSocketError(socket) {
    this.release(socket);
  }

  release(socket) {
    const [tag] = this.state.getTags(socket);
    if (tag !== "host" && tag !== "guest") return;
    const target = tag === "host" ? "guest" : "host";
    for (const other of this.sockets(target)) {
      other.send(JSON.stringify({ t: "closed" }));
      if (tag === "host") other.close(1000, "host left");
    }
  }
}

const DAY_MS = 86400000;
const OFFLINE_DAYS = 30;
const OFFLINE_LIMIT = 150;
const STATS_DAYS = 60;
const STALE_MS = 150000;
const SWEEP_MS = 60000;

const kyivDay = (time) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Kyiv",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(time));

const text = (value, max) => String(value ?? "").slice(0, max);

const cleanTable = (raw, prev) => {
  if (!raw || typeof raw !== "object") return null;
  const id = text(raw.id, 16);
  const code = text(raw.code, 12);
  const name = text(raw.name, 32).trim();
  if (!id || !code || !name) return null;
  return {
    id,
    code,
    name,
    kind: raw.kind === "packDraft" ? "packDraft" : "game",
    ranked: Boolean(raw.ranked),
    hostR: Number(raw.hostR) || 1000,
    hostCal: Number(raw.hostCal) || 0,
    passHash: text(raw.passHash, 128),
    status: raw.status === "playing" ? "playing" : "open",
    createdAt: prev && prev.id === id ? prev.createdAt : Date.now(),
  };
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Cache-Control": "no-store",
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...cors },
  });

export class Lobby {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS players (
      id TEXT PRIMARY KEY, nick TEXT, avatar TEXT, account INTEGER,
      first_seen INTEGER, last_seen INTEGER, days INTEGER, last_day TEXT)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS visits (
      day TEXT, id TEXT, PRIMARY KEY (day, id))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS daily (
      day TEXT PRIMARY KEY, matches INTEGER DEFAULT 0,
      challenges INTEGER DEFAULT 0, peak INTEGER DEFAULT 0)`);
    state.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'),
    );
  }

  attached() {
    return this.state
      .getWebSockets()
      .filter((socket) => socket.readyState === 1)
      .map((socket) => ({ socket, info: socket.deserializeAttachment() }))
      .filter((item) => item.info && item.info.id);
  }

  activeAt({ socket, info }) {
    const pinged = this.state.getWebSocketAutoResponseTimestamp(socket);
    return Math.max(info.at || info.since || 0, pinged ? pinged.getTime() : 0);
  }

  live() {
    const limit = Date.now() - STALE_MS;
    return this.attached().filter((item) => this.activeAt(item) > limit);
  }

  async watchStale() {
    if ((await this.state.storage.getAlarm()) === null) {
      await this.state.storage.setAlarm(Date.now() + SWEEP_MS);
    }
  }

  async alarm() {
    const limit = Date.now() - STALE_MS;
    const stale = this.attached().filter(
      (item) => this.activeAt(item) <= limit,
    );
    for (const item of stale) {
      this.leave(item.info, this.activeAt(item));
      item.socket.serializeAttachment(null);
      try {
        item.socket.close(1001, "stale");
      } catch {
        continue;
      }
    }
    if (stale.length) this.broadcast();
    if (this.attached().length) {
      await this.state.storage.setAlarm(Date.now() + SWEEP_MS);
    }
  }

  leave(info, time) {
    this.sql.exec(
      `UPDATE players SET nick = ?, avatar = ?, last_seen = MAX(last_seen, ?)
       WHERE id = ?`,
      info.nick,
      info.avatar,
      time,
      info.id,
    );
  }

  roster() {
    const byId = new Map();
    for (const { info } of this.live()) {
      const known = byId.get(info.id);
      if (!known) {
        byId.set(info.id, {
          id: info.id,
          nick: info.nick,
          avatar: info.avatar,
          account: info.account,
          status: info.status,
          kind: info.kind,
          since: info.since,
        });
      } else if (info.status === "playing") {
        known.status = "playing";
      } else if (info.status === "hosting" && known.status === "idle") {
        known.status = "hosting";
      }
    }
    return [...byId.values()];
  }

  tables() {
    return this.live()
      .filter(({ info }) => info.table)
      .map(({ info }) => ({
        id: info.table.id,
        name: info.table.name,
        kind: info.table.kind,
        ranked: info.table.ranked,
        hostR: info.table.hostR,
        hostCal: info.table.hostCal,
        hasPassword: Boolean(info.table.passHash),
        status: info.table.status,
        createdAt: info.table.createdAt,
        hostId: info.id,
        hostName: info.nick,
        hostAvatar: info.avatar,
      }));
  }

  broadcast() {
    const message = JSON.stringify({
      t: "online",
      list: this.roster(),
      tables: this.tables(),
    });
    for (const { socket } of this.live()) {
      try {
        socket.send(message);
      } catch {
        continue;
      }
    }
  }

  sendTo(id, payload) {
    const message = JSON.stringify(payload);
    let sent = 0;
    for (const { socket, info } of this.live()) {
      if (info.id !== id) continue;
      try {
        socket.send(message);
        sent += 1;
      } catch {
        continue;
      }
    }
    return sent;
  }

  bump(field, value) {
    const day = kyivDay(Date.now());
    this.sql.exec(
      "INSERT INTO daily (day) VALUES (?) ON CONFLICT(day) DO NOTHING",
      day,
    );
    if (field === "peak") {
      this.sql.exec(
        "UPDATE daily SET peak = MAX(peak, ?) WHERE day = ?",
        value,
        day,
      );
    } else {
      this.sql.exec(
        `UPDATE daily SET ${field} = ${field} + 1 WHERE day = ?`,
        day,
      );
    }
  }

  seen(info) {
    const now = Date.now();
    const day = kyivDay(now);
    const row = this.sql
      .exec("SELECT last_day FROM players WHERE id = ?", info.id)
      .toArray()[0];
    if (!row) {
      this.sql.exec(
        `INSERT INTO players (id, nick, avatar, account, first_seen, last_seen, days, last_day)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
        info.id,
        info.nick,
        info.avatar,
        info.account ? 1 : 0,
        now,
        now,
        day,
      );
    } else {
      this.sql.exec(
        `UPDATE players SET nick = ?, avatar = ?, account = ?, last_seen = ?,
         days = days + ?, last_day = ? WHERE id = ?`,
        info.nick,
        info.avatar,
        info.account ? 1 : 0,
        now,
        row.last_day === day ? 0 : 1,
        day,
        info.id,
      );
    }
    this.sql.exec(
      "INSERT OR IGNORE INTO visits (day, id) VALUES (?, ?)",
      day,
      info.id,
    );
    this.bump("peak", this.roster().length);
  }

  offline() {
    const online = new Set(this.roster().map((item) => item.id));
    const since = Date.now() - OFFLINE_DAYS * DAY_MS;
    return this.sql
      .exec(
        `SELECT id, nick, avatar, account, last_seen AS lastSeen FROM players
         WHERE last_seen > ? AND account = 1 ORDER BY last_seen DESC LIMIT ?`,
        since,
        OFFLINE_LIMIT + online.size,
      )
      .toArray()
      .filter((item) => !online.has(item.id))
      .slice(0, OFFLINE_LIMIT)
      .map((item) => ({ ...item, account: Boolean(item.account) }));
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.endsWith("/stats")) return this.stats();
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.state.acceptWebSocket(server);
    server.serializeAttachment(null);
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(socket, message) {
    let data;
    try {
      data = JSON.parse(message);
    } catch {
      return;
    }
    if (!data || typeof data.t !== "string") return;
    const info = socket.deserializeAttachment();

    if (data.t === "hello") {
      const id = text(data.id, 64);
      if (!id) return;
      const next = {
        id,
        nick: text(data.nick, 40) || "Player",
        avatar: text(data.avatar, 40),
        account: Boolean(data.account),
        status: ["idle", "hosting", "playing"].includes(data.status)
          ? data.status
          : "idle",
        kind: data.kind === "packDraft" ? "packDraft" : "game",
        since: info && info.id === id ? info.since : Date.now(),
        table: info && info.id === id ? info.table || null : null,
        at: Date.now(),
      };
      socket.serializeAttachment(next);
      if (!info || info.id !== id) this.seen(next);
      this.broadcast();
      await this.watchStale();
      return;
    }

    if (!info) return;
    info.at = Date.now();
    socket.serializeAttachment(info);

    if (data.t === "status") {
      info.status = ["idle", "hosting", "playing"].includes(data.status)
        ? data.status
        : "idle";
      if (data.nick) info.nick = text(data.nick, 40);
      if (typeof data.avatar === "string") info.avatar = text(data.avatar, 40);
      socket.serializeAttachment(info);
      this.broadcast();
    } else if (data.t === "offline") {
      socket.send(JSON.stringify({ t: "offline", list: this.offline() }));
    } else if (data.t === "challenge") {
      const to = text(data.to, 64);
      const target = this.roster().find((item) => item.id === to);
      if (!target || target.status === "playing" || to === info.id) {
        socket.send(JSON.stringify({ t: "challenge-fail", to }));
        return;
      }
      this.bump("challenges");
      this.sendTo(to, {
        t: "challenge",
        from: { id: info.id, nick: info.nick, avatar: info.avatar },
        code: text(data.code, 12),
        kind: data.kind === "packDraft" ? "packDraft" : "game",
        ranked: Boolean(data.ranked),
      });
    } else if (data.t === "answer" || data.t === "cancel") {
      const to = text(data.to, 64);
      const sent = this.sendTo(to, {
        t: data.t,
        from: { id: info.id, nick: info.nick, avatar: info.avatar },
        ok: Boolean(data.ok),
      });
      if (!sent && data.t === "answer" && data.ok) {
        socket.send(JSON.stringify({ t: "challenge-fail", to }));
      }
    } else if (data.t === "table") {
      info.table = cleanTable(data.table, info.table);
      socket.serializeAttachment(info);
      this.broadcast();
    } else if (data.t === "join-table") {
      const id = text(data.id, 16);
      const owner = this.live().find(
        (item) => item.info.table && item.info.table.id === id,
      );
      const table = owner && owner.info.table;
      let reply = { t: "table-join", id, ok: false, reason: "closed" };
      if (table && table.status === "open") {
        reply =
          table.passHash && text(data.hash, 128) !== table.passHash
            ? { t: "table-join", id, ok: false, reason: "password" }
            : { t: "table-join", id, ok: true, code: table.code };
      }
      socket.send(JSON.stringify(reply));
    } else if (data.t === "match") {
      this.bump("matches");
    }
  }

  webSocketClose(socket) {
    this.drop(socket);
  }

  webSocketError(socket) {
    this.drop(socket);
  }

  drop(socket) {
    const info = socket.deserializeAttachment();
    if (info && info.id) this.leave(info, Date.now());
    socket.serializeAttachment(null);
    try {
      socket.close(1000, "bye");
    } catch {
      this.broadcast();
      return;
    }
    this.broadcast();
  }

  stats() {
    const now = Date.now();
    const today = kyivDay(now);
    const from = kyivDay(now - (STATS_DAYS - 1) * DAY_MS);
    const one = (query, ...args) =>
      this.sql.exec(query, ...args).toArray()[0] || {};

    const totals = one(
      `SELECT COUNT(*) AS players, SUM(account) AS accounts,
       SUM(CASE WHEN days >= 2 THEN 1 ELSE 0 END) AS returned,
       SUM(CASE WHEN days >= 5 THEN 1 ELSE 0 END) AS regulars,
       MIN(first_seen) AS since FROM players`,
    );
    const active = (days) =>
      one(
        "SELECT COUNT(DISTINCT id) AS n FROM visits WHERE day >= ?",
        kyivDay(now - (days - 1) * DAY_MS),
      ).n || 0;
    const newSince = (days) =>
      one(
        "SELECT COUNT(*) AS n FROM players WHERE first_seen >= ?",
        now - days * DAY_MS,
      ).n || 0;

    const visits = this.sql
      .exec(
        "SELECT day, COUNT(*) AS active FROM visits WHERE day >= ? GROUP BY day",
        from,
      )
      .toArray();
    const fresh = this.sql
      .exec(
        "SELECT first_seen FROM players WHERE first_seen >= ?",
        now - (STATS_DAYS + 1) * DAY_MS,
      )
      .toArray();
    const daily = this.sql
      .exec("SELECT * FROM daily WHERE day >= ?", from)
      .toArray();

    const byDay = new Map();
    for (let index = STATS_DAYS - 1; index >= 0; index -= 1) {
      const day = kyivDay(now - index * DAY_MS);
      byDay.set(day, {
        day,
        active: 0,
        fresh: 0,
        matches: 0,
        challenges: 0,
        peak: 0,
      });
    }
    for (const row of visits) {
      if (byDay.has(row.day)) byDay.get(row.day).active = row.active;
    }
    for (const row of fresh) {
      const day = kyivDay(row.first_seen);
      if (byDay.has(day)) byDay.get(day).fresh += 1;
    }
    for (const row of daily) {
      const target = byDay.get(row.day);
      if (!target) continue;
      target.matches = row.matches;
      target.challenges = row.challenges;
      target.peak = row.peak;
    }

    const buckets = this.sql
      .exec(
        `SELECT CASE WHEN days = 1 THEN '1' WHEN days <= 3 THEN '2-3'
         WHEN days <= 7 THEN '4-7' WHEN days <= 15 THEN '8-15' ELSE '16+' END AS bucket,
         COUNT(*) AS n FROM players GROUP BY bucket`,
      )
      .toArray();

    return json({
      today,
      since: totals.since || null,
      online: this.roster().length,
      players: totals.players || 0,
      accounts: totals.accounts || 0,
      returned: totals.returned || 0,
      regulars: totals.regulars || 0,
      dau: active(1),
      wau: active(7),
      mau: active(30),
      new1: newSince(1),
      new7: newSince(7),
      new30: newSince(30),
      buckets,
      days: [...byDay.values()],
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    if (url.pathname === "/lobby" || url.pathname === "/stats") {
      const id = env.LOBBY.idFromName("main");
      return env.LOBBY.get(id).fetch(request);
    }
    const match = url.pathname.match(/^\/room\/([A-Z0-9]{3,12})$/);
    if (!match) {
      return new Response("unmatched-draft relay", { status: 200 });
    }
    const id = env.ROOM.idFromName(match[1]);
    return env.ROOM.get(id).fetch(request);
  },
};
