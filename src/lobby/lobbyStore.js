import { computed, reactive, ref, watch } from "vue";
import { rankedOn, useOnline } from "../composables/useOnline";
import { user } from "../cloud/useAuth";
import { profile } from "../profile/profileStore";
import { matchStats } from "../profile/matchStats";
import { publishTable, requestTable } from "./presence";

const GUEST_KEY = "unmatchedGuestName";

const { net, host, join, leave, setMode } = useOnline();

export const lobby = reactive({ list: [] });
export const mine = ref(null);

export const setTables = (list) => {
  lobby.list = (Array.isArray(list) ? list : []).sort(
    (a, b) => b.createdAt - a.createdAt,
  );
};

export const tableRecord = () => {
  const table = mine.value;
  if (!table || !table.code) return null;
  return {
    id: table.id,
    code: table.code,
    name: table.name,
    kind: table.kind,
    ranked: table.ranked,
    hostR: table.hostR,
    hostCal: table.hostCal,
    passHash: table.passHash,
    status: table.status,
  };
};

const announce = () => publishTable(tableRecord());

const hash = async (text, salt) => {
  const raw = `${salt}:${text}`;
  try {
    const bytes = new TextEncoder().encode(raw);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return btoa(unescape(encodeURIComponent(raw)));
  }
};

const guestName = () => {
  try {
    let name = localStorage.getItem(GUEST_KEY);
    if (!name) {
      name = `Guest-${Math.floor(1000 + Math.random() * 9000)}`;
      localStorage.setItem(GUEST_KEY, name);
    }
    return name;
  } catch {
    return "Guest";
  }
};

export const playerName = computed(() =>
  user.value && profile.nick ? profile.nick : guestName(),
);

export const createTable = async ({ name, password, kind }) => {
  const clean = String(name || "")
    .trim()
    .slice(0, 32);
  if (!clean) return false;
  const id = Math.random().toString(36).slice(2, 10);
  const pass = String(password || "");
  mine.value = {
    id,
    code: "",
    name: clean,
    kind: kind || "game",
    ranked: rankedOn.value,
    hostR: matchStats.rating?.r ?? 1000,
    hostCal: matchStats.rating?.cal ?? 0,
    hostName: playerName.value,
    hostAvatar: profile.avatar || "",
    hasPassword: Boolean(pass),
    passHash: pass ? await hash(pass, id) : "",
    status: "open",
    createdAt: Date.now(),
  };
  setMode("online");
  await host();
  return true;
};

export const closeMine = () => {
  if (mine.value) publishTable(null);
  mine.value = null;
  leave();
};

export const joinTable = async (table, password) => {
  if (table.status !== "open") return { ok: false, reason: "closed" };
  const attempt = table.hasPassword
    ? await hash(String(password || ""), table.id)
    : "";
  const result = await requestTable(table.id, attempt);
  if (!result.ok) return result;
  setMode("online");
  await join(result.code);
  return { ok: true };
};

watch(
  () => [net.status, net.code],
  ([status, code]) => {
    const table = mine.value;
    if (!table) return;
    if (status === "hosting" && code) {
      table.code = code;
      table.status = "open";
      announce();
    } else if (status === "connected") {
      table.status = "playing";
      announce();
    } else if (["idle", "closed", "error"].includes(status)) {
      mine.value = null;
      publishTable(null);
    }
  },
);
