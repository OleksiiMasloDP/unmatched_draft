<template>
  <div class="rr">
    <div v-if="history.length" class="rr-tiles">
      <div class="rr-tile">
        <b>{{ history.length }}</b>
        <span>{{ t("rogueStatRuns") }}</span>
      </div>
      <div class="rr-tile is-gold">
        <b>{{ victories }}</b>
        <span>{{ t("rogueStatVictories") }}</span>
      </div>
      <div class="rr-tile">
        <b>{{ bestWins }}</b>
        <span>{{ t("rogueStatBest") }}</span>
      </div>
      <div class="rr-tile">
        <b>{{ average }}</b>
        <span>{{ t("rogueStatAverage") }}</span>
      </div>
    </div>
    <div class="rr-tabs">
      <button :class="{ active: tab === 'best' }" @click="tab = 'best'">
        {{ t("rogueHistoryBest") }}
      </button>
      <button :class="{ active: tab === 'recent' }" @click="tab = 'recent'">
        {{ t("rogueHistoryRecent") }}
      </button>
    </div>
    <p v-if="!rows.length" class="rr-empty">{{ t("rogueHistoryEmpty") }}</p>
    <div v-else class="rr-scroll">
      <table class="rr-table">
        <thead>
          <tr>
            <th>#</th>
            <th>{{ t("rogueHistoryHero") }}</th>
            <th>{{ t("rogueHistoryResult") }}</th>
            <th>{{ t("rogueHistoryWins") }}</th>
            <th>{{ t("rogueHistoryDate") }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="row.date">
            <td class="rr-place" :class="'p' + (index + 1)">{{ index + 1 }}</td>
            <td class="rr-hero">
              <img v-if="row.image" :src="assetUrl(row.image)" alt="" />
              <span>{{ row.name }}</span>
            </td>
            <td>
              <span class="rr-badge" :class="{ win: row.victory }">
                <RogueIcon
                  :name="row.victory ? 'laurels' : 'skullCrossedBones'"
                  :metal="row.victory ? 'gold' : 'ruby'"
                  size="1.1em"
                />
                {{ row.victory ? t("rogueResultWin") : t("rogueResultLoss") }}
              </span>
            </td>
            <td>
              <b>{{ row.wins }}</b>
            </td>
            <td class="rr-date">{{ formatDate(row.date) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { getHero } from "../gameDecks";
import { packDraftHeroes } from "../packDraftData";
import RogueIcon from "./RogueIcon.vue";

const props = defineProps({
  history: { type: Array, required: true },
  limit: { type: Number, default: 10 },
});

const { t, lang } = useDraftState();
const tab = ref("best");

const assetUrl = (path) => `${import.meta.env.BASE_URL}${path || ""}`;
const formatDate = (value) =>
  new Date(value).toLocaleDateString(lang.value === "ua" ? "uk-UA" : "en-GB", {
    day: "2-digit",
    month: "short",
  });

const victories = computed(
  () => props.history.filter((entry) => entry.victory).length,
);
const bestWins = computed(() =>
  Math.max(0, ...props.history.map((entry) => entry.wins)),
);
const average = computed(() =>
  props.history.length
    ? (
        props.history.reduce((sum, entry) => sum + entry.wins, 0) /
        props.history.length
      ).toFixed(1)
    : "0",
);

const rows = computed(() => {
  const list = props.history.map((entry) => ({
    ...entry,
    name: getHero(entry.hero)?.name || entry.hero,
    image: packDraftHeroes.find((hero) => hero.id === entry.hero)?.image,
  }));
  if (tab.value === "recent") return list.slice(0, props.limit);
  return [...list]
    .sort(
      (a, b) =>
        Number(b.victory) - Number(a.victory) ||
        b.wins - a.wins ||
        b.date - a.date,
    )
    .slice(0, props.limit);
});
</script>

<style scoped>
.rr-tiles {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.rr-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 4px;
  border: 1px solid rgba(138, 108, 67, 0.5);
  border-radius: 12px;
  background: rgba(138, 108, 67, 0.1);
}

.rr-tile b {
  font-size: 1.5rem;
  line-height: 1.1;
  color: #ffecc8;
}

.rr-tile.is-gold b {
  color: #f6c945;
}

.rr-tile span {
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #d9b878;
}

.rr-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 10px;
}

.rr-tabs button {
  padding: 5px 14px;
  border: 1px solid #8a6c43;
  border-radius: 999px;
  background: none;
  color: #ffecc8;
  font-size: 0.8rem;
  cursor: pointer;
}

.rr-tabs button.active {
  background: #8a6c43;
  color: #1b130a;
  font-weight: 800;
}

.rr-empty {
  padding: 18px 0;
  text-align: center;
  color: var(--text-dim);
}

.rr-scroll {
  overflow-x: auto;
}

.rr-table {
  width: 100%;
  min-width: 360px;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.rr-table th {
  padding: 6px 8px;
  border-bottom: 1px solid #8a6c43;
  color: #d9b878;
  font-size: 0.68rem;
  text-align: left;
  text-transform: uppercase;
  letter-spacing: 1px;
  white-space: nowrap;
}

.rr-table td {
  padding: 7px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  white-space: nowrap;
}

.rr-table tbody tr:first-child td {
  background: rgba(246, 201, 69, 0.08);
}

.rr-place {
  font-weight: 800;
  color: var(--text-dim);
}

.rr-place.p1 {
  color: #f6c945;
}

.rr-place.p2 {
  color: #cbd5e1;
}

.rr-place.p3 {
  color: #d08a52;
}

.rr-hero {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
}

.rr-hero img {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
  object-position: top;
  border: 2px solid #8a6c43;
}

.rr-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #ff7b8f;
  font-weight: 700;
}

.rr-badge.win {
  color: #f6c945;
}

.rr-date {
  color: var(--text-dim);
}

@media (max-width: 560px) {
  .rr-tiles {
    grid-template-columns: repeat(2, 1fr);
  }

  .rr-table {
    min-width: 0;
    font-size: 0.8rem;
  }

  .rr-table th,
  .rr-table td {
    padding-left: 4px;
    padding-right: 4px;
  }

  .rr-hero {
    gap: 6px;
  }

  .rr-hero span {
    white-space: normal;
  }

  .rr-hero img {
    width: 24px;
    height: 24px;
  }
}
</style>
