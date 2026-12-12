<template>
  <section class="rr">
    <h2 class="page-section-title">{{ R.howTitle }}</h2>
    <div class="rr-grid">
      <div class="rr-card">
        <h3>
          <RogueIcon name="laurels" metal="gold" size="22px" />
          {{ R.title }}
        </h3>
        <p>{{ R.rankedText }}</p>
      </div>
      <div class="rr-card">
        <h3>
          <RogueIcon name="trophy" metal="gold" size="22px" />
          {{ R.plates }}
        </h3>
        <div class="rr-tiers">
          <span
            v-for="tier in plateTiers"
            :key="tier.id"
            class="rr-tier"
            :class="'t-' + tier.id"
          >
            <b>{{ R.tiers[tier.id] }}</b>
            <small>{{ R.tierFrom.replace("{n}", tier.field) }}</small>
          </span>
        </div>
        <p>{{ tiersNote }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import RogueIcon from "./RogueIcon.vue";
import { profileDict } from "../profile/profileDict";
import {
  PODIUM_FIELD,
  SEASON_MIN_GAMES,
  plateTiers,
} from "../profile/rating.js";

const props = defineProps({
  lang: { type: String, default: "en" },
});

const R = computed(() => profileDict[props.lang === "ua" ? "ua" : "en"].rating);
const tiersNote = computed(() =>
  R.value.tiersNote
    .replace("{n}", SEASON_MIN_GAMES)
    .replace("{p}", PODIUM_FIELD),
);
</script>

<style scoped>
.rr-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.rr-card {
  padding: 20px;
  background: var(--bg-card);
  border: 1px solid var(--border-medium);
  border-radius: 16px;
}

.rr-card h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  color: var(--text-white);
  font-size: 1.1rem;
  font-weight: 800;
}

.rr-card p {
  margin: 0;
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1.55;
}

.rr-tiers {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.rr-tier {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 76px;
  padding: 6px 10px;
  color: var(--text-light);
  font-size: 12px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--border-medium);
  border-radius: 10px;
}

.rr-tier small {
  font-size: 10.5px;
  opacity: 0.7;
}

.rr-tier.t-p1 {
  border-color: #facc15;
  color: #fde68a;
}

.rr-tier.t-p2 {
  border-color: #cbd5e1;
  color: #e2e8f0;
}

.rr-tier.t-p3 {
  border-color: #fb923c;
  color: #fdba74;
}

.rr-tier.t-top10 {
  border-color: #a855f7;
  color: #e9d5ff;
}

@media (max-width: 760px) {
  .rr-grid {
    grid-template-columns: 1fr;
  }
}
</style>
