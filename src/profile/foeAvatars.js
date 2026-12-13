import { reactive } from "vue";
import { loadPlayer } from "./leaderboard.js";
import { user } from "../cloud/useAuth.js";
import { heroImage, heroKeys, profile } from "./profileStore.js";

const cache = reactive({});
const pending = new Set();

const pictureOf = (row) => {
  if (!row) return "";
  if (row.card && row.card.avatarImg) return row.card.avatarImg;
  return row.avatar ? heroImage(row.avatar) : "";
};

const heroPicture = (key) => (heroKeys.includes(key) ? heroImage(key) : "");

export const playerPicture = (id, avatar) => {
  const uid = String(id || "").replace(/^u-/, "");
  if (uid && user.value && uid === user.value.id)
    return profile.avatarImg || heroPicture(profile.avatar);
  const uploaded = uid && /^u-/.test(String(id)) ? foeAvatar(uid) : "";
  return uploaded || heroPicture(avatar);
};

export const foeAvatar = (id) => {
  if (!id) return "";
  if (!(id in cache) && !pending.has(id)) {
    pending.add(id);
    loadPlayer(id)
      .then((row) => {
        cache[id] = pictureOf(row);
      })
      .catch(() => {
        cache[id] = "";
      });
  }
  return cache[id] || "";
};
