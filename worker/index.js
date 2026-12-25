const VERIFY_MS = 300000;
const verified = new Map();

const whoIs = async (env, token) => {
  if (!env || !env.SUPABASE_URL || !env.SUPABASE_KEY || !token) return null;
  const hit = verified.get(token);
  if (hit && Date.now() - hit.at < VERIFY_MS) return hit.value;
  let value = null;
  try {
    const response = await fetch(
      `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/my_moderation`,
      {
        method: "POST",
        headers: {
          apikey: env.SUPABASE_KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: "{}",
      },
    );
    if (response.ok) {
      const data = await response.json();
      value =
        data && data.uid ? { uid: data.uid, bans: data.bans || [] } : null;
    } else if (response.status >= 500) {
      value = { uid: null, bans: [], unknown: true };
    }
  } catch {
    value = { uid: null, bans: [], unknown: true };
  }
  if (verified.size > 5000) verified.clear();
  verified.set(token, { at: Date.now(), value });
  return value;
};

const banFor = (bans, kind) =>
  (bans || []).find(
    (ban) =>
      (ban.kind === "full" || ban.kind === kind) &&
      (!ban.until || Date.parse(ban.until) > Date.now()),
  ) || null;

const checking = (env) => Boolean(env && env.SUPABASE_URL && env.SUPABASE_KEY);

export class Room {
  constructor(state, env) {
    this.state = state;
    this.env = env;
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
    if (parsed.t === "auth") {
      this.auth(socket, String(parsed.token || "").slice(0, 4096));
      return;
    }
    if (parsed.t !== "msg") return;
    const who = socket.deserializeAttachment();
    if (parsed.d && parsed.d.t === "chat" && who) {
      const ban = banFor(who.bans, "chat");
      if (ban) {
        socket.send(
          JSON.stringify({
            t: "msg",
            d: { t: "chat-muted", p: { until: ban.until || null } },
          }),
        );
        return;
      }
    }
    const target = tag === "host" ? "guest" : "host";
    for (const other of this.sockets(target)) other.send(message);
  }

  async auth(socket, token) {
    const who = await whoIs(this.env, token);
    if (!who) return;
    socket.serializeAttachment({ uid: who.uid, bans: who.bans });
    const ban = banFor(who.bans, "play");
    if (ban && ban.kind === "full") {
      socket.send(
        JSON.stringify({ t: "error", e: "banned", until: ban.until || null }),
      );
      socket.close(1000, "banned");
      this.release(socket);
    }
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
const MONTH = 30;
const MAX_TIME = 600;
const VISIBLE = "id NOT IN (SELECT id FROM hidden)";
const GAME_MODES = ["ranked", "online", "bot", "packDraft", "roguelike"];
const PAGES = [
  "home",
  "draft",
  "play",
  "game",
  "pack-draft",
  "rogue",
  "maps",
  "matchups",
  "guide",
  "formats",
  "heroes",
  "profile",
  "player",
  "auth",
];

const kyivDay = (time) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Kyiv",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(time));

const kyivHour = (time) =>
  Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Kyiv",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date(time)),
  );

const deviceOf = (agent) => {
  if (/ipad|tablet|android(?!.*mobile)/i.test(agent)) return "tablet";
  if (/mobi|iphone|ipod/i.test(agent)) return "mobile";
  return "desktop";
};

const countryOf = (request) => {
  const code = String(
    request.cf?.country || request.headers.get("cf-ipcountry") || "",
  );
  return /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : "";
};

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
    this.sql.exec("CREATE TABLE IF NOT EXISTS hidden (id TEXT PRIMARY KEY)");
    this.sql.exec(`CREATE TABLE IF NOT EXISTS hours (
      day TEXT, hour INTEGER, id TEXT, PRIMARY KEY (day, hour, id))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS clients (
      day TEXT, id TEXT, device TEXT, country TEXT, PRIMARY KEY (day, id))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS events (
      day TEXT, name TEXT, id TEXT, n INTEGER DEFAULT 0,
      PRIMARY KEY (day, name, id))`);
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
      if (info.banned) continue;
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
      .filter(({ info }) => info.table && !info.banned)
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

  isHidden(id) {
    return (
      this.sql.exec("SELECT id FROM hidden WHERE id = ?", id).toArray().length >
      0
    );
  }

  setHidden(id, on) {
    this.sql.exec(
      on
        ? "INSERT OR IGNORE INTO hidden (id) VALUES (?)"
        : "DELETE FROM hidden WHERE id = ?",
      id,
    );
  }

  visibleOnline() {
    return this.roster().filter((item) => !this.isHidden(item.id)).length;
  }

  track(id, name, amount) {
    this.sql.exec(
      `INSERT INTO events (day, name, id, n) VALUES (?, ?, ?, ?)
       ON CONFLICT(day, name, id) DO UPDATE SET n = n + excluded.n`,
      kyivDay(Date.now()),
      name,
      id,
      amount,
    );
  }

  touch(socket, info) {
    const now = Date.now();
    const day = kyivDay(now);
    const slot = `${day} ${kyivHour(now)}`;
    if (info.slot === slot) return;
    if (!info.slot || !info.slot.startsWith(day)) this.seen(info);
    info.slot = slot;
    this.sql.exec(
      "INSERT OR IGNORE INTO hours (day, hour, id) VALUES (?, ?, ?)",
      day,
      kyivHour(now),
      info.id,
    );
    const [device, country] = this.state.getTags(socket);
    if (!device) return;
    this.sql.exec(
      `INSERT OR IGNORE INTO clients (day, id, device, country)
       VALUES (?, ?, ?, ?)`,
      day,
      info.id,
      device.slice(2),
      (country || "").slice(2),
    );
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
    this.bump("peak", this.visibleOnline());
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
    this.state.acceptWebSocket(server, [
      `d:${deviceOf(request.headers.get("user-agent") || "")}`,
      `c:${countryOf(request)}`,
    ]);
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
      let id = text(data.id, 64);
      if (!id) return;
      let account = Boolean(data.account);
      let banned = null;
      let trusted = !checking(this.env);
      const token = text(data.token, 4096);
      if (!token) {
        trusted = this.env.STRICT_AUTH !== "1" || !id.startsWith("u-");
        if (this.env.STRICT_AUTH === "1") account = false;
      }
      if (checking(this.env) && token) {
        const who = await whoIs(this.env, token);
        if (who && who.uid) {
          id = `u-${who.uid}`;
          account = true;
          trusted = true;
          const ban = banFor(who.bans, "play");
          banned = ban && ban.kind === "full" ? ban : null;
        } else if (who && who.unknown) {
          trusted = true;
        } else {
          account = false;
        }
      }
      const next = {
        id,
        nick: text(data.nick, 40) || "Player",
        avatar: text(data.avatar, 40),
        account,
        trusted,
        banned: banned ? { until: banned.until || null } : null,
        status: ["idle", "hosting", "playing"].includes(data.status)
          ? data.status
          : "idle",
        kind: data.kind === "packDraft" ? "packDraft" : "game",
        since: info && info.id === id ? info.since : Date.now(),
        table: info && info.id === id ? info.table || null : null,
        at: Date.now(),
        slot: info && info.id === id ? info.slot || "" : "",
      };
      socket.serializeAttachment(next);
      this.touch(socket, next);
      socket.serializeAttachment(next);
      if (next.banned)
        socket.send(JSON.stringify({ t: "banned", ...next.banned }));
      this.broadcast();
      await this.watchStale();
      return;
    }

    if (!info) return;
    if (
      ["challenge", "answer", "table", "join-table"].includes(data.t) &&
      (info.banned || !info.trusted)
    ) {
      socket.send(
        JSON.stringify(
          info.banned
            ? { t: "banned", ...info.banned }
            : { t: "auth-required" },
        ),
      );
      if (data.t === "challenge") {
        socket.send(
          JSON.stringify({ t: "challenge-fail", to: text(data.to, 64) }),
        );
      }
      return;
    }
    info.at = Date.now();
    if (data.t !== "time") this.touch(socket, info);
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
      if (!this.isHidden(info.id) && !this.isHidden(to))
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
      if (!this.isHidden(info.id) && !this.isHidden(`u-${text(data.foe, 62)}`))
        this.bump("matches");
    } else if (data.t === "page") {
      if (PAGES.includes(data.page))
        this.track(info.id, `page:${data.page}`, 1);
    } else if (data.t === "game") {
      if (!GAME_MODES.includes(data.mode)) return;
      const foe = data.foe ? `u-${text(data.foe, 62)}` : "";
      if (foe && this.isHidden(foe)) return;
      this.track(info.id, `game:${data.mode}`, foe && foe < info.id ? 0 : 1);
    } else if (data.t === "time") {
      const seconds = Math.round(Number(data.s));
      if (seconds > 0) this.track(info.id, "time", Math.min(MAX_TIME, seconds));
    } else if (data.t === "hide-me") {
      const on = Boolean(data.on);
      this.setHidden(info.id, on);
      const visitor = text(data.visitor, 64);
      if (visitor.startsWith("v-")) this.setHidden(visitor, on);
      socket.send(JSON.stringify({ t: "hidden", on }));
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

  periods(days) {
    const index = new Map(days.map((day, at) => [day, at]));
    const from = days[0];
    const last = days.length - 1;
    const people = new Map(
      this.sql
        .exec(`SELECT id, account, first_seen FROM players WHERE ${VISIBLE}`)
        .toArray()
        .map((row) => [
          row.id,
          { account: row.account, first: kyivDay(row.first_seen) },
        ]),
    );
    const read = (table) =>
      this.sql
        .exec(`SELECT * FROM ${table} WHERE day >= ? AND ${VISIBLE}`, from)
        .toArray()
        .filter((row) => index.has(row.day))
        .map((row) => ({ ...row, at: index.get(row.day) }));
    const since = [...people.values()].reduce(
      (least, person) => (person.first < least ? person.first : least),
      "9999",
    );
    const visits = read("visits");
    const hours = read("hours");
    const clients = read("clients");
    const events = read("events");
    const daily = this.sql
      .exec("SELECT * FROM daily WHERE day >= ?", from)
      .toArray()
      .filter((row) => index.has(row.day))
      .map((row) => ({ ...row, at: index.get(row.day) }));

    const group = (rows, key) => {
      const sets = new Map();
      for (const row of rows) {
        const name = key(row);
        if (!name) continue;
        if (!sets.has(name)) sets.set(name, new Set());
        sets.get(name).add(row.id);
      }
      return [...sets]
        .map(([name, ids]) => ({ name, n: ids.size }))
        .sort((a, b) => b.n - a.n);
    };

    const summary = (start, end) => {
      const within = (row) => row.at >= start && row.at <= end;
      const ids = new Set(visits.filter(within).map((row) => row.id));
      let fresh = 0;
      let accounts = 0;
      for (const id of ids) {
        const person = people.get(id);
        if (!person) continue;
        const first = index.get(person.first);
        if (first !== undefined && first >= start && first <= end) fresh += 1;
        if (person.account) accounts += 1;
      }
      const timed = events.filter((row) => row.name === "time" && within(row));
      const seconds = timed.reduce((total, row) => total + row.n, 0);
      const totals = daily.filter(within);
      const sum = (field) =>
        totals.reduce((total, row) => total + row[field], 0);
      return {
        active: ids.size,
        fresh,
        returning: ids.size - fresh,
        accounts,
        seconds: timed.length ? Math.round(seconds / timed.length) : null,
        matches: sum("matches"),
        challenges: sum("challenges"),
        peak: Math.max(0, ...totals.map((row) => row.peak)),
        games: events
          .filter((row) => row.name.startsWith("game:") && within(row))
          .reduce((total, row) => total + row.n, 0),
      };
    };

    const detail = (start, end) => {
      const within = (row) => row.at >= start && row.at <= end;
      const slots = hours.filter(within);
      const measured = new Set(slots.map((row) => row.at)).size || 1;
      const perHour = Array(24).fill(0);
      for (const row of slots) perHour[row.hour] += 1;
      const inside = events.filter(within);
      const played = inside.filter((row) => row.name.startsWith("game:"));
      const strip = (row) => row.name.slice(5);
      const device = clients.filter(within);
      return {
        hours: perHour.map((n) => Math.round((n / measured) * 10) / 10),
        devices: group(device, (row) => row.device),
        countries: group(device, (row) => row.country).slice(0, 10),
        pages: group(
          inside.filter((row) => row.name.startsWith("page:")),
          strip,
        ),
        modes: group(played, strip).map((row) => ({
          ...row,
          games: played
            .filter((item) => strip(item) === row.name)
            .reduce((total, item) => total + item.n, 0),
        })),
      };
    };

    const build = (start, end) => {
      const length = end - start + 1;
      const before = start - length;
      return {
        ...summary(start, end),
        ...detail(start, end),
        prev:
          before >= 0 && days[before] >= since
            ? summary(before, start - 1)
            : null,
      };
    };

    const visited = new Set(visits.map((row) => `${row.id} ${row.at}`));
    const retention = (span) => {
      let size = 0;
      let kept = 0;
      for (const [id, person] of people) {
        const first = index.get(person.first);
        if (first === undefined || first + span >= last) continue;
        size += 1;
        for (let step = 1; step <= span; step += 1) {
          if (!visited.has(`${id} ${first + step}`)) continue;
          kept += 1;
          break;
        }
      }
      return { size, kept };
    };

    return {
      periods: {
        today: build(last, last),
        yesterday: build(last - 1, last - 1),
        month: build(last - MONTH + 1, last),
      },
      retention: { d1: retention(1), d7: retention(7) },
    };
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
       MIN(first_seen) AS since FROM players WHERE ${VISIBLE}`,
    );
    const active = (days) =>
      one(
        `SELECT COUNT(DISTINCT id) AS n FROM visits WHERE day >= ? AND ${VISIBLE}`,
        kyivDay(now - (days - 1) * DAY_MS),
      ).n || 0;
    const newSince = (days) =>
      one(
        `SELECT COUNT(*) AS n FROM players WHERE first_seen >= ? AND ${VISIBLE}`,
        now - days * DAY_MS,
      ).n || 0;

    const visits = this.sql
      .exec(
        `SELECT day, COUNT(*) AS active FROM visits WHERE day >= ? AND ${VISIBLE} GROUP BY day`,
        from,
      )
      .toArray();
    const fresh = this.sql
      .exec(
        `SELECT first_seen FROM players WHERE first_seen >= ? AND ${VISIBLE}`,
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
         COUNT(*) AS n FROM players WHERE ${VISIBLE} GROUP BY bucket`,
      )
      .toArray();

    return json({
      today,
      since: totals.since || null,
      online: this.visibleOnline(),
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
      ...this.periods([...byDay.keys()]),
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
