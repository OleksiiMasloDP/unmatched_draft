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
    <p v-if="own" class="rt-note">{{ R.rankedText }}</p>

    <template v-if="own">
      <h3 class="rt-sub">
        {{ R.tiersTitle }}
        <span class="rt-field">{{ R.field }}: {{ field }}</span>
      </h3>
      <div class="rt-tiers">
        <span
          v-for="tier in plateTiers"
          :key="tier.id"
          class="rt-tier"
          :class="['t-' + tier.id, { open: field >= tier.field }]"
        >
          <b>{{ R.tiers[tier.id] }}</b>
          <small v-if="field < tier.field">{{
            R.tierFrom.replace("{n}", tier.field)
          }}</small>
        </span>
      </div>
      <p class="rt-note">{{ tiersNote }}</p>
    </template>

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
  PODIUM_FIELD,
  plateTiers,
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
const tiersNote = computed(() =>
  R.value.tiersNote
    .replace("{n}", SEASON_MIN_GAMES)
    .replace("{p}", PODIUM_FIELD),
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

.rt-field {
  margin-left: 8px;
  font-size: 12px;
  font-weight: 600;
  opacity: 0.65;
}

.rt-tiers {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rt-tier {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 72px;
  padding: 6px 10px;
  border-radius: 10px;
  border: 1px dashed rgba(255, 255, 255, 0.18);
  opacity: 0.5;
  font-size: 12px;
}

.rt-tier small {
  font-size: 10.5px;
  opacity: 0.8;
}

.rt-tier.open {
  border-style: solid;
  opacity: 1;
  background: rgba(0, 0, 0, 0.25);
}

.rt-tier.open.t-p1 {
  border-color: #facc15;
  color: #fde68a;
}

.rt-tier.open.t-p2 {
  border-color: #cbd5e1;
  color: #e2e8f0;
}

.rt-tier.open.t-p3 {
  border-color: #fb923c;
  color: #fdba74;
}

.rt-tier.open.t-top10 {
  border-color: #a855f7;
  color: #e9d5ff;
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
