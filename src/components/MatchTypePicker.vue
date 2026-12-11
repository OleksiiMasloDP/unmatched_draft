<template>
  <div class="mt">
    <span class="mt-title">{{ t("matchType") }}</span>
    <div class="mt-cards">
      <button
        type="button"
        class="mt-card is-ranked"
        :class="{ on: ranked, off: !user }"
        :disabled="!user"
        @click="setRankedPref(true)"
      >
        <span class="mt-shine"></span>
        <span class="mt-top">
          <RogueIcon name="laurels" metal="gold" size="26px" />
          <b>{{ t("matchRanked") }}</b>
          <span v-if="user" class="mt-score">
            <template v-if="calibrated">{{ rating.r }}</template>
            <template v-else>{{
              t("matchCal").replace("{n}", rating.cal || 0)
            }}</template>
          </span>
        </span>
        <span class="mt-desc">{{
          user ? t("matchRankedDesc") : t("matchLogin")
        }}</span>
      </button>
      <button
        type="button"
        class="mt-card is-training"
        :class="{ on: !ranked }"
        @click="setRankedPref(false)"
      >
        <span class="mt-top">
          <RogueIcon name="crossedSwords" metal="silver" size="26px" />
          <b>{{ t("matchTraining") }}</b>
        </span>
        <span class="mt-desc">{{ t("matchTrainingDesc") }}</span>
      </button>
    </div>
    <small class="mt-note">{{ t("matchGuestNote") }}</small>
  </div>
</template>

<script setup>
import { computed } from "vue";
import RogueIcon from "./RogueIcon.vue";
import { useDraftState } from "../composables/useDraftState";
import { rankedPref, setRankedPref } from "../composables/useOnline";
import { user } from "../cloud/useAuth";
import { matchStats } from "../profile/matchStats";
import { isCalibrated, normalizeRating } from "../profile/rating";

const { t } = useDraftState();
const ranked = computed(() => Boolean(user.value) && rankedPref.value);
const rating = computed(() => normalizeRating(matchStats.rating));
const calibrated = computed(() => isCalibrated(rating.value));
</script>

<style scoped>
.mt {
  margin-bottom: 12px;
}

.mt-title {
  display: block;
  margin-bottom: 6px;
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.mt-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.mt-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 2px solid var(--border-light);
  background: rgba(var(--bg-dark-rgb), 0.55);
  color: var(--text-light);
  text-align: left;
  overflow: hidden;
  cursor: pointer;
  transition:
    border-color 0.2s,
    transform 0.2s,
    box-shadow 0.2s;
}

.mt-card:not(:disabled):hover {
  transform: translateY(-1px);
}

.mt-card.off {
  opacity: 0.55;
  cursor: not-allowed;
}

.mt-top {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
}

.mt-top b {
  color: var(--text-white);
  font-size: 15px;
  font-weight: 800;
}

.mt-score {
  margin-left: auto;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.4);
  color: #fde68a;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
}

.mt-desc {
  position: relative;
  color: var(--text-dim);
  font-size: 11.5px;
  line-height: 1.35;
}

.mt-card.is-ranked.on {
  border-color: #f59e0b;
  background:
    radial-gradient(
      120% 140% at 0% 0%,
      rgba(245, 158, 11, 0.28),
      transparent 60%
    ),
    rgba(var(--bg-dark-rgb), 0.7);
  box-shadow:
    0 0 0 1px rgba(253, 230, 138, 0.25) inset,
    0 6px 22px rgba(245, 158, 11, 0.22);
}

.mt-card.is-training.on {
  border-color: #94a3b8;
  background:
    radial-gradient(
      120% 140% at 0% 0%,
      rgba(148, 163, 184, 0.22),
      transparent 60%
    ),
    rgba(var(--bg-dark-rgb), 0.7);
}

.mt-shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    110deg,
    transparent 35%,
    rgba(255, 255, 255, 0.16) 50%,
    transparent 65%
  );
  transform: translateX(-100%);
  pointer-events: none;
}

.mt-card.is-ranked.on .mt-shine {
  animation: mt-shine 3.2s ease-in-out infinite;
}

.mt-note {
  display: block;
  margin-top: 6px;
  color: var(--text-dim);
  font-size: 11px;
}

@keyframes mt-shine {
  0%,
  55% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

@media (max-width: 520px) {
  .mt-cards {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mt-card.is-ranked.on .mt-shine {
    animation: none;
  }
}
</style>
