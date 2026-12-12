<template>
  <div class="rt">
    <h2 class="rt-h">
      <RogueIcon name="laurels" metal="gold" size="20px" />
      {{ R.title }}
      <span class="rt-season">{{ R.season }}: {{ seasonLabel }}</span>
    </h2>

    <div v-if="calibrating" class="rt-cal">
      <b>{{ R.calibration }} {{ cal }}/{{ total }}</b>
      <div class="rt-dots">
        <span v-for="n in total" :key="n" :class="{ on: n <= cal }"></span>
      </div>
      <p>{{ calText }}</p>
    </div>

    <div v-else class="rt-kpis">
      <div class="rt-big">
        <b>{{ data.r }}</b>
        <span>{{ R.title }}</span>
      </div>
      <div class="rt-kpi">
        <b>{{ data.games }}</b>
        <span>{{ R.seasonGames }}</span>
      </div>
      <div class="rt-kpi">
        <b
          >{{ place ? "#" + place : "—"
          }}<small v-if="place && field"> {{ R.of }} {{ field }}</small></b
        >
        <span>{{ R.place }}</span>
      </div>
      <div class="rt-kpi">
        <b>{{ data.peak || data.r }}</b>
        <span>{{ R.peak }}</span>
      </div>
    </div>
    <p v-if="!calibrating && !place && own" class="rt-note">{{ noPlace }}</p>

    <h3 class="rt-sub">{{ R.plates }}</h3>
    <div v-if="badges.length" class="rt-plates">
      <RankPlate
        v-for="badge in badges"
        :key="badge.season"
        :tier="badge.tier"
        :season="badge.season"
        :place="badge.place"
        :field="badge.field || 0"
        :L="L"
        :motion="motion"
      />
    </div>
    <p v-else class="rt-note">{{ R.noPlates }}</p>
  </div>
</template>

<script setup>
import { computed } from "vue";
import RogueIcon from "./RogueIcon.vue";
import RankPlate from "./RankPlate.vue";
import {
  CALIBRATION_GAMES,
  SEASON_MIN_GAMES,
  isCalibrated,
  normalizeRating,
  seasonKey,
} from "../profile/rating.js";

const props = defineProps({
  rating: { type: Object, default: null },
  L: { type: Object, required: true },
  place: { type: Number, default: 0 },
  field: { type: Number, default: 0 },
  own: { type: Boolean, default: false },
  motion: { type: Boolean, default: true },
});

const R = computed(() => props.L.rating);
const data = computed(() => {
  const rating = normalizeRating(props.rating);
  if (rating.season !== seasonKey())
    return { ...rating, season: seasonKey(), games: 0, wins: 0 };
  return rating;
});
const total = CALIBRATION_GAMES;
const cal = computed(() => Math.min(total, data.value.cal || 0));
const calibrating = computed(() => !isCalibrated(data.value));
const calText = computed(() =>
  R.value.calibrationText.replace("{n}", total - cal.value),
);
const noPlace = computed(() =>
  R.value.noPlace.replace(
    "{n}",
    Math.max(1, SEASON_MIN_GAMES - data.value.games),
  ),
);
const badges = computed(() => data.value.badges || []);
const seasonLabel = computed(() => {
  const [year, mon] = seasonKey().split("-");
  return `${R.value.months[Number(mon) - 1]} ${year}`;
});
</script>

<style scoped>
.rt-h {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 0 12px;
  font-size: 1.05rem;
}

.rt-season {
  margin-left: auto;
  font-size: 12px;
  font-weight: 600;
  opacity: 0.7;
}

.rt-cal b {
  font-size: 1.05rem;
}

.rt-cal p {
  margin: 8px 0 0;
  font-size: 13px;
  opacity: 0.8;
}

.rt-dots {
  display: flex;
  gap: 5px;
  margin-top: 8px;
}

.rt-dots span {
  flex: 1;
  max-width: 28px;
  height: 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.12);
}

.rt-dots span.on {
  background: linear-gradient(90deg, #f59e0b, #fde68a);
}

.rt-kpis {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1fr 1fr;
  gap: 8px;
}

.rt-big,
.rt-kpi {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 6px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.25);
}

.rt-big b {
  font-size: 1.7rem;
  color: #fde68a;
}

.rt-kpi b {
  font-size: 1.15rem;
}

.rt-big span,
.rt-kpi span {
  font-size: 11px;
  opacity: 0.7;
  text-align: center;
}

.rt-note {
  margin: 10px 0 0;
  font-size: 12.5px;
  opacity: 0.7;
}

.rt-sub {
  margin: 16px 0 10px;
  font-size: 0.95rem;
}

.rt-kpi b small {
  margin-left: 4px;
  font-size: 12px;
  font-weight: 600;
  opacity: 0.6;
}

.rt-plates {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 560px) {
  .rt-kpis {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
