<template>
  <div class="mb" :class="ranked ? 'is-ranked' : 'is-training'">
    <span v-if="ranked" class="mb-shine"></span>
    <RogueIcon
      :name="ranked ? 'laurels' : 'crossedSwords'"
      :metal="ranked ? 'gold' : 'silver'"
      size="24px"
    />
    <div class="mb-text">
      <b>{{ ranked ? t("matchRanked") : t("matchTraining") }}</b>
      <small>{{
        ranked ? t("matchRankedShort") : t("matchTrainingShort")
      }}</small>
    </div>
    <span v-if="ranked" class="mb-score">
      <template v-if="calibrated">{{ rating.r }}</template>
      <template v-else>{{
        t("matchCal").replace("{n}", rating.cal || 0)
      }}</template>
    </span>
    <router-link :to="{ name: 'play' }" class="mb-change">{{
      t("matchChange")
    }}</router-link>
  </div>
</template>

<script setup>
import { computed } from "vue";
import RogueIcon from "./RogueIcon.vue";
import { useDraftState } from "../composables/useDraftState";
import { matchStats } from "../profile/matchStats";
import { isCalibrated, normalizeRating } from "../profile/rating";

defineProps({ ranked: { type: Boolean, default: false } });

const { t } = useDraftState();
const rating = computed(() => normalizeRating(matchStats.rating));
const calibrated = computed(() => isCalibrated(rating.value));
</script>

<style scoped>
.mb {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  padding: 10px 14px;
  border-radius: 12px;
  border: 2px solid var(--border-light);
  overflow: hidden;
}

.mb.is-ranked {
  border-color: #f59e0b;
  background:
    radial-gradient(
      120% 160% at 0% 0%,
      rgba(245, 158, 11, 0.28),
      transparent 60%
    ),
    rgba(var(--bg-dark-rgb), 0.7);
  box-shadow: 0 6px 22px rgba(245, 158, 11, 0.18);
}

.mb.is-training {
  border-color: #64748b;
  background: rgba(var(--bg-dark-rgb), 0.55);
}

.mb-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.mb-text b {
  color: var(--text-white);
  font-size: 15px;
  font-weight: 800;
}

.mb-text small {
  color: var(--text-dim);
  font-size: 11.5px;
}

.mb-score {
  margin-left: auto;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.4);
  color: #fde68a;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
}

.mb-change {
  flex: none;
  padding: 5px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-light);
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}

.is-training .mb-change {
  margin-left: auto;
}

.mb-shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    110deg,
    transparent 35%,
    rgba(255, 255, 255, 0.14) 50%,
    transparent 65%
  );
  transform: translateX(-100%);
  animation: mb-shine 3.4s ease-in-out infinite;
  pointer-events: none;
}

@keyframes mb-shine {
  0%,
  55% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

@media (max-width: 640px) {
  .mb {
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .mb-text {
    flex: 1 1 calc(100% - 140px);
  }

  .mb-change {
    order: 2;
    margin-left: 0;
  }

  .mb-score {
    order: 3;
    margin-left: 34px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mb-shine {
    animation: none;
  }
}
</style>
