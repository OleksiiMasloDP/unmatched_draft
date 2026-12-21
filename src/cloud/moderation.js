import { reactive, watch } from "vue";
import { cloudEnabled, getClient } from "./client.js";
import { user } from "./useAuth.js";

export const moderation = reactive({
  loaded: false,
  moderator: false,
  claimable: false,
  bans: [],
});

export const reportDialog = reactive({
  open: false,
  target: null,
  nick: "",
  place: "profile",
  context: null,
});

const rpc = async (name, args = {}) => {
  const client = await getClient();
  if (!client) throw new Error("cloud-disabled");
  const { data, error } = await client.rpc(name, args);
  if (error) throw new Error(error.message || "rpc-failed");
  return data;
};

export async function accessToken() {
  if (!cloudEnabled || !user.value) return "";
  try {
    const client = await getClient();
    const { data } = await client.auth.getSession();
    return data.session?.access_token || "";
  } catch {
    return "";
  }
}

export async function loadModeration() {
  if (!cloudEnabled || !user.value) {
    moderation.loaded = true;
    moderation.moderator = false;
    moderation.bans = [];
    return;
  }
  try {
    const data = await rpc("my_moderation");
    moderation.moderator = Boolean(data?.moderator);
    moderation.claimable = Boolean(data?.claimable);
    moderation.bans = Array.isArray(data?.bans) ? data.bans : [];
  } catch {
    moderation.moderator = false;
    moderation.bans = [];
  }
  moderation.loaded = true;
}

watch(
  () => user.value?.id || "",
  () => loadModeration(),
  { immediate: true },
);

export const banOf = (kind) =>
  moderation.bans.find((ban) => ban.kind === "full") ||
  moderation.bans.find((ban) => ban.kind === kind) ||
  null;

export const banUntil = (ban, lang) =>
  ban?.until
    ? new Date(ban.until).toLocaleString(lang === "ua" ? "uk-UA" : "en-GB", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

export async function checkImage(image) {
  if (!cloudEnabled || !user.value) return "skip";
  try {
    const client = await getClient();
    const response = await client.functions.invoke("check-image", {
      body: { image },
    });
    if (response.error) return "skip";
    return response.data?.ok === false ? "blocked" : "ok";
  } catch {
    return "skip";
  }
}

export const openReport = ({
  target,
  nick = "",
  place = "profile",
  context,
}) => {
  const id = String(target || "").replace(/^u-/, "");
  if (!id || !user.value || id === user.value.id) return false;
  Object.assign(reportDialog, {
    open: true,
    target: id,
    nick,
    place,
    context: context || null,
  });
  return true;
};

export const canReport = (target) => {
  const id = String(target || "").replace(/^u-/, "");
  return Boolean(
    cloudEnabled &&
    user.value &&
    /^[0-9a-f-]{36}$/i.test(id) &&
    id !== user.value.id,
  );
};

export const sendReport = ({ reason, details }) =>
  rpc("report_player", {
    p_target: reportDialog.target,
    p_place: reportDialog.place,
    p_reason: reason,
    p_details: details || "",
    p_context: reportDialog.context || {},
  });

export async function claimModerator() {
  await rpc("claim_moderator");
  await loadModeration();
}

export const modApi = {
  reports: (status = "open") => rpc("mod_reports", { p_status: status }),
  bans: () => rpc("mod_bans"),
  hidden: () => rpc("mod_hidden"),
  search: (query) => rpc("mod_search", { p_query: query }),
  ban: (id, kind, days, reason) =>
    rpc("mod_ban", {
      p_user: id,
      p_kind: kind,
      p_days: days,
      p_reason: reason || "",
    }),
  unban: (id) => rpc("mod_unban", { p_id: id }),
  images: (id, action) => rpc("mod_images", { p_user: id, p_action: action }),
  close: (id, status) =>
    rpc("mod_close_reports", { p_user: id, p_status: status }),
  settings: (require) =>
    rpc("mod_settings", { p_require_image_check: require ?? null }),
};
