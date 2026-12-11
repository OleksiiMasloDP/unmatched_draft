<template>
  <section class="st">
    <header class="st-head">
      <b>{{ L.tableTitle }}</b>
      <span>{{ rows.length }}</span>
    </header>
    <p v-if="calLeft > 0" class="st-cal">
      {{ L.tableCal.replace("{n}", calLeft) }}
    </p>
    <p v-if="!rows.length" class="st-empty">{{ L.tableEmpty }}</p>
    <div v-else class="st-scroll">
      <table class="st-table">
        <thead>
          <tr>
            <th>{{ L.tablePlace }}</th>
            <th class="st-left">{{ L.tablePlayer }}</th>
            <th>{{ L.tableWins }}</th>
            <th>{{ L.tableLosses }}</th>
            <th>{{ L.tableElo }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in pageRows"
            :key="row.id"
            :class="['p' + Math.min(row.place, 4), { me: row.id === myId }]"
          >
            <td class="st-place">{{ row.place }}</td>
            <td class="st-left">
              <a
                class="st-who"
                :href="profileHref(row.id)"
                target="_blank"
                rel="noopener"
              >
                <img v-if="row.avatar" :src="heroImage(row.avatar)" alt="" />
                <span v-else class="st-initial">{{
                  (row.nick || "?").slice(0, 1).toUpperCase()
                }}</span>
                <span class="st-nick">{{ row.nick }}</span>
                <em v-if="row.id === myId">{{ L.tableYou }}</em>
              </a>
            </td>
            <td class="st-win">{{ row.wins }}</td>
            <td class="st-loss">{{ row.losses }}</td>
            <td class="st-elo">{{ row.r }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <nav v-if="pages > 1" class="st-pages">
      <button type="button" :disabled="page === 1" @click="page -= 1">
        ← {{ L.tablePrev }}
      </button>
      <span>{{ L.tablePage.replace("{n}", page).replace("{of}", pages) }}</span>
      <button type="button" :disabled="page === pages" @click="page += 1">
        {{ L.tableNext }} →
      </button>
    </nav>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useDraftState } from "../composables/useDraftState";
import { user } from "../cloud/useAuth";
import { loadBoard, ratingRows } from "../profile/leaderboard";
import { heroImage } from "../profile/profileStore";
import { matchStats } from "../profile/matchStats";
import {
  CALIBRATION_GAMES,
  isCalibrated,
  normalizeRating,
  rollSeason,
} from "../profile/rating";
import { rankedText } from "../profile/rankedText";

const PAGE = 100;
const { lang } = useDraftState();
const L = computed(() => rankedText[lang.value === "ua" ? "ua" : "en"]);
const router = useRouter();
const myId = computed(() => (user.value ? user.value.id : ""));
const page = ref(1);

const rows = computed(() =>
  ratingRows.value
    .filter((row) => row.rating && isCalibrated(row.rating))
    .map((row) => {
      const rating = normalizeRating(row.rating);
      rollSeason(rating);
      return {
        id: row.id,
        nick: row.nick,
        avatar: row.avatar,
        r: rating.r,
        wins: rating.wins,
        losses: rating.games - rating.wins,
      };
    })
    .sort((a, b) => b.r - a.r || a.nick.localeCompare(b.nick))
    .map((row, index) => ({ ...row, place: index + 1 })),
);
const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE)));
const pageRows = computed(() =>
  rows.value.slice((page.value - 1) * PAGE, page.value * PAGE),
);
const calLeft = computed(() => {
  if (!user.value) return 0;
  const rating = normalizeRating(matchStats.rating);
  return isCalibrated(rating) ? 0 : CALIBRATION_GAMES - (rating.cal || 0);
});
const profileHref = (id) =>
  router.resolve({ name: "player", params: { id } }).href;

onMounted(() => {
  if (!ratingRows.value.length) loadBoard();
});
</script>

<style scoped>
.st {
  margin-bottom: 14px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid var(--border-light);
  background: rgba(var(--bg-dark-rgb), 0.6);
}

.st-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  color: var(--text-white);
}

.st-head span {
  color: var(--text-dim);
  font-size: 12px;
}

.st-cal {
  margin: 0 0 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(245, 158, 11, 0.12);
  color: #fde68a;
  font-size: 13px;
}

.st-empty {
  color: var(--text-dim);
  font-size: 13px;
}

.st-scroll {
  max-height: 380px;
  overflow: auto;
}

.st-table thead th {
  position: sticky;
  top: 0;
  background: #121a2b;
}

.st-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.st-table th {
  padding: 6px 8px;
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  text-align: center;
}

.st-table td {
  padding: 5px 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.st-left {
  text-align: left !important;
}

.st-place {
  width: 44px;
  color: var(--text-dim);
  font-weight: 800;
}

.p1 .st-place {
  color: #facc15;
}

.p2 .st-place {
  color: #e2e8f0;
}

.p3 .st-place {
  color: #fb923c;
}

tr.me td {
  background: rgba(59, 130, 246, 0.12);
}

.st-who {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-light);
  text-decoration: none;
}

.st-who img,
.st-initial {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
}

.st-initial {
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.1);
  font-weight: 800;
}

.st-who:hover .st-nick {
  color: #fde68a;
  text-decoration: underline;
}

.st-who em {
  padding: 0 6px;
  border-radius: 6px;
  background: #3b82f6;
  color: #fff;
  font-size: 10px;
  font-style: normal;
  font-weight: 800;
}

.st-win {
  color: #4ade80;
}

.st-loss {
  color: #f87171;
}

.st-elo {
  color: #fde68a;
  font-weight: 800;
}

.st-pages {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 10px;
  font-size: 13px;
}

.st-pages button {
  padding: 5px 12px;
  border: 1px solid var(--border-light);
  border-radius: 8px;
  background: transparent;
  color: var(--text-light);
}

.st-pages button:disabled {
  opacity: 0.4;
}
</style>
