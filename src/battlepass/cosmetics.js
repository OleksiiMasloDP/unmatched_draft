import { reactive, ref, watch } from "vue";
import { cloudEnabled, getClient } from "../cloud/client.js";
import { user } from "../cloud/useAuth.js";

export const bpServer = cloudEnabled;
export const bp = reactive({ state: null, loading: false, error: "" });
export const myLook = ref({ cards: {} });
export const looks = reactive({});
export const matchScope = ref(null);

const asked = new Map();

export const cosmeticKey = (image) => {
  let path = String(image || "");
  try {
    path = decodeURIComponent(path);
  } catch {
    path = String(image || "");
  }
  return path
    .replace(/\?.*$/, "")
    .replace(/^.*images\/cards\//, "")
    .replace(/\.webp$/, "");
};

const cleanLook = (look) => ({
  frame: typeof look?.frame === "string" ? look.frame : "",
  title: typeof look?.title === "string" ? look.title : "",
  cards:
    look?.cards && typeof look.cards === "object" && !Array.isArray(look.cards)
      ? look.cards
      : {},
});

const call = async (name, args = {}) => {
  const client = await getClient();
  if (!client) return null;
  const { data, error } = await client.rpc(name, args);
  if (error) throw error;
  return data;
};

async function fetchLooks(ids) {
  const client = await getClient();
  if (!client || !ids.length) return;
  const { data, error } = await client
    .from("bp_look")
    .select("user_id,look")
    .in("user_id", ids);
  if (error) throw error;
  const found = new Set();
  for (const row of data || []) {
    looks[row.user_id] = cleanLook(row.look);
    found.add(row.user_id);
  }
  for (const id of ids) if (!found.has(id)) looks[id] = cleanLook(null);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function lookFor(id) {
  if (!id || !UUID.test(id)) return null;
  if (!(id in looks) && !asked.has(id)) wantLooks([id]);
  return looks[id] || null;
}

let queue = new Set();
let timer = null;

export function wantLooks(ids, fresh = false) {
  if (!bpServer) return Promise.resolve();
  const now = Date.now();
  for (const id of ids || []) {
    if (!id || !UUID.test(id)) continue;
    const at = asked.get(id);
    if (!fresh && at && now - at < 300000) continue;
    asked.set(id, now);
    queue.add(id);
  }
  if (!queue.size) return Promise.resolve();
  return new Promise((resolve) => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const batch = [...queue];
      queue = new Set();
      for (let i = 0; i < batch.length; i += 100) {
        try {
          await fetchLooks(batch.slice(i, i + 100));
        } catch {
          batch.slice(i, i + 100).forEach((id) => asked.delete(id));
        }
      }
      resolve();
    }, 60);
  });
}

async function refreshMine() {
  const id = user.value?.id;
  if (!id) {
    myLook.value = cleanLook(null);
    return;
  }
  await wantLooks([id], true);
  if (user.value?.id === id) myLook.value = cleanLook(looks[id]);
}

export async function loadBp() {
  if (!bpServer || !user.value) {
    bp.state = null;
    return null;
  }
  bp.loading = true;
  bp.error = "";
  try {
    bp.state = await call("bp_me");
  } catch (error) {
    bp.error = String(error?.message || error);
  } finally {
    bp.loading = false;
  }
  return bp.state;
}

export async function claimTier(tier) {
  bp.state = await call("bp_claim", { p_tier: tier });
  return bp.state;
}

export async function equipTier(tier, card = "") {
  bp.state = await call("bp_equip", { p_tier: tier, p_card: card });
  await refreshMine();
  return bp.state;
}

export async function startBpMatch(matchId, foeId) {
  if (!bpServer || !user.value || !matchId || !foeId) return;
  try {
    await call("bp_start", { p_match: matchId, p_foe: foeId });
  } catch {
    return;
  }
}

export async function reportBpMatch({
  matchId,
  foeId,
  hero,
  foeHero,
  map,
  win,
  turns,
  left = false,
}) {
  if (!bpServer || !user.value || !matchId || !foeId) return null;
  try {
    const status = await call("bp_report", {
      p_match: matchId,
      p_foe: foeId,
      p_info: {
        hero,
        foeHero,
        map,
        win: Boolean(win),
        turns: turns || 0,
        left,
      },
    });
    if (status === "applied" || status === "left") loadBp();
    return status;
  } catch {
    return null;
  }
}

export function cardLook(card) {
  if (!card?.image) return "";
  const key = cosmeticKey(card.image);
  const scope = matchScope.value;
  if (scope) {
    if (scope.mine?.has(card.id)) return myLook.value.cards[key] || "";
    return scope.foeId ? (looks[scope.foeId]?.cards || {})[key] || "" : "";
  }
  return myLook.value.cards[key] || "";
}

export function setMatchScope(scope) {
  matchScope.value = scope;
  if (scope?.foeId) wantLooks([scope.foeId], true);
}

watch(
  () => user.value?.id || "",
  () => {
    bp.state = null;
    refreshMine();
  },
  { immediate: true },
);
