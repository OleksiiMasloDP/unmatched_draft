import { reactive } from "vue";
import { loadPlayer } from "./leaderboard.js";
import { heroImage } from "./profileStore.js";

const cache = reactive({});
const pending = new Set();

const pictureOf = (row) => {
  if (!row) return "";
  if (row.card && row.card.avatarImg) return row.card.avatarImg;
  return row.avatar ? heroImage(row.avatar) : "";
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
