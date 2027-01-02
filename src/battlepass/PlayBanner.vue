<template>
  <section class="pb">
    <span class="pb-glow"></span>
    <div class="pb-body">
      <p class="pb-season">
        <RogueIcon name="laurels" metal="gold" size="22px" />
        <span>{{ seasonLabel }}</span>
        <span v-if="countdown" class="pb-left">{{ countdown }}</span>
      </p>
      <h2>{{ L.title }}</h2>
      <p v-if="!user" class="pb-guest">{{ L.guest }}</p>
      <div v-else class="pb-progress">
        <span class="pb-level">
          <small>{{ L.level }}</small>
          <b>{{ level }}</b>
        </span>
        <div class="pb-xp">
          <div class="pb-bar">
            <i :style="{ width: `${(xp / perLevel) * 100}%` }"></i>
          </div>
          <div class="pb-xp-row">
            <span>{{ xp }} / {{ perLevel }} XP</span>
            <span v-if="waiting" class="pb-waiting">
              {{ L.waiting }}: {{ waiting }}
            </span>
          </div>
        </div>
      </div>
      <p v-if="next" class="pb-next">
        {{ L.next }} <b>{{ next.name }}</b> · {{ L.kind[next.kind] }} ·
        {{ L.level.toLowerCase() }} {{ next.tier }}
      </p>
      <div class="pb-actions">
        <template v-if="!user">
          <button type="button" class="pb-open" @click="openAuth('signup')">
            {{ L.signUp }} →
          </button>
          <router-link :to="{ name: 'battlepass' }" class="pb-looks">
            {{ L.rewards }}
          </router-link>
        </template>
        <router-link v-if="user" :to="{ name: 'battlepass' }" class="pb-open">
          {{ waiting ? L.claim : L.open }} →
        </router-link>
        <router-link
          v-if="user"
          :to="{ name: 'profile', query: { tab: 'cards' } }"
          class="pb-looks"
        >
          {{ L.cards }}
        </router-link>
      </div>
    </div>
    <router-link
      :to="{ name: 'battlepass' }"
      class="pb-fan"
      :aria-label="L.title"
    >
      <div
        v-for="(card, i) in fan"
        :key="card.tier"
        class="pb-card"
        :class="['is-' + i, card.kind]"
      >
        <FoilCard
          :image="imageOf(card)"
          :foil="card.kind === 'holo' ? 'foil-holo' : 'foil-none'"
          :size="150"
        />
        <span class="pb-tag">{{ L.kind[card.kind] }}</span>
      </div>
    </router-link>
  </section>
</template>

<script setup>
import { computed, watch } from "vue";
import RogueIcon from "../components/RogueIcon.vue";
import FoilCard from "./FoilCard.vue";
import { CARD_REWARDS } from "./cardRewards.js";
import { bp, loadBp } from "./cosmetics.js";
import { openAuth, user } from "../cloud/useAuth.js";
import { useDraftState } from "../composables/useDraftState";

const TEXT = {
  en: {
    title: "Battle Pass",
    level: "Level",
    guest: "Registration is needed to earn season rewards.",
    signUp: "Sign up",
    rewards: "See rewards",
    next: "Next card:",
    waiting: "Rewards to claim",
    open: "Open Battle Pass",
    claim: "Claim rewards",
    cards: "My card art",
    kind: { holo: "Holo", alt: "Alt art" },
  },
  ua: {
    title: "Батлпас",
    level: "Рівень",
    guest: "Щоб отримувати нагороди сезону, потрібна реєстрація.",
    signUp: "Зареєструватися",
    rewards: "Переглянути нагороди",
    next: "Наступна карта:",
    waiting: "Нагород чекає",
    open: "Відкрити батлпас",
    claim: "Забрати нагороди",
    cards: "Мої арти карт",
    kind: { holo: "Голо", alt: "Альт-арт" },
  },
};

const { lang } = useDraftState();
const L = computed(() => TEXT[lang.value === "ua" ? "ua" : "en"]);

watch(
  () => user.value?.id || "",
  () => loadBp(),
  { immediate: true },
);

const perLevel = computed(() => bp.state?.perLevel || 1000);
const total = computed(() => bp.state?.xp || 0);
const level = computed(() =>
  Math.min(30, 1 + Math.floor(total.value / perLevel.value)),
);
const xp = computed(() =>
  level.value >= 30 ? perLevel.value : total.value % perLevel.value,
);
const waiting = computed(() => {
  if (!bp.state) return 0;
  const claimed = (bp.state.claimed || []).filter((n) => n <= level.value);
  return Math.max(0, level.value - claimed.length);
});
const upcoming = computed(() => {
  const ahead = CARD_REWARDS.filter((card) => card.tier > level.value);
  return [...ahead, ...CARD_REWARDS.slice().reverse()].slice(0, 3);
});
const next = computed(() =>
  CARD_REWARDS.find((card) => card.tier > level.value),
);
const fan = computed(() => {
  const [first, second, third] = upcoming.value;
  return [second, first, third];
});
const imageOf = (card) =>
  `${import.meta.env.BASE_URL}images/cards/${card.key}${card.kind === "alt" ? "_alt" : ""}.webp`;

const seasonLabel = computed(() => {
  const no = bp.state?.seasonNo;
  const week = bp.state?.weekNo || 0;
  const ua = lang.value === "ua";
  if (!bp.state) return ua ? "Нагороди сезону" : "Season rewards";
  if (!no) return ua ? "Передсезон" : "Pre-season";
  return ua
    ? `Сезон ${no} · тиждень ${week} з 4`
    : `Season ${no} · week ${week} of 4`;
});
const countdown = computed(() => {
  const end = bp.state?.seasonEnd ? Date.parse(bp.state.seasonEnd) : 0;
  if (!end) return "";
  const left = Math.max(0, end - Date.now());
  const days = Math.floor(left / 86400000);
  const hours = Math.floor((left % 86400000) / 3600000);
  return lang.value === "ua"
    ? `ще ${days} д ${hours} год`
    : `${days}d ${hours}h left`;
});
</script>

<style scoped>
.pb {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  padding: 24px 28px;
  overflow: hidden;
  border: 1px solid rgba(245, 158, 11, 0.6);
  border-radius: 22px;
  background:
    radial-gradient(
      90% 120% at 85% 50%,
      rgba(168, 85, 247, 0.34),
      transparent 65%
    ),
    radial-gradient(
      70% 100% at 0% 0%,
      rgba(245, 158, 11, 0.26),
      transparent 70%
    ),
    #100c1f;
  box-shadow: 0 14px 44px rgba(168, 85, 247, 0.18);
}
.pb-glow {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    110deg,
    transparent 35%,
    rgba(255, 236, 170, 0.12) 50%,
    transparent 65%
  );
  background-size: 260% 100%;
  animation: pb-sheen 6s linear infinite;
  pointer-events: none;
}
@keyframes pb-sheen {
  from {
    background-position: 130% 0;
  }
  to {
    background-position: -130% 0;
  }
}
.pb-body {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pb-season {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #fde68a;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.pb-left {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  letter-spacing: 0;
  text-transform: none;
}
.pb h2 {
  width: fit-content;
  margin: 0;
  background: linear-gradient(100deg, #fff3bf, #f59e0b 45%, #f0abfc);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 2.6rem;
  font-weight: 900;
  line-height: 1.1;
}
.pb-progress {
  display: flex;
  align-items: center;
  gap: 14px;
}
.pb-level {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 70px;
  height: 78px;
  background: linear-gradient(160deg, #fde68a, #f59e0b 55%, #92400e);
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
  color: #1c1003;
  line-height: 1;
}
.pb-level small {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
}
.pb-level b {
  font-size: 2rem;
  font-weight: 900;
}
.pb-xp {
  flex: 1;
  min-width: 0;
}
.pb-bar {
  height: 12px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
}
.pb-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #fcd34d, #e879f9);
  box-shadow: 0 0 14px rgba(252, 211, 77, 0.8);
}
.pb-xp-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  margin-top: 6px;
  color: var(--text-dim);
  font-size: 13px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.pb-waiting {
  color: #86efac;
}
.pb-next {
  margin: 0;
  color: var(--text-dim);
  font-size: 14px;
}
.pb-next b {
  color: var(--text-white);
}
.pb-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.pb-open,
.pb-looks {
  padding: 11px 20px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 800;
  text-align: center;
  text-decoration: none;
}
.pb-guest {
  margin: 0;
  color: #fde68a;
  font-weight: 700;
}
.pb-open {
  border: 0;
  font-family: inherit;
  cursor: pointer;
  background: linear-gradient(135deg, #b45309, #f59e0b 50%, #fcd34d);
  box-shadow: 0 8px 22px rgba(245, 158, 11, 0.35);
  color: #1c1003;
}
.pb-looks {
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: var(--text-white);
}
.pb-open:hover,
.pb-looks:hover {
  filter: brightness(1.12);
}
.pb-fan {
  position: relative;
  display: block;
  height: 270px;
}
.pb-card {
  position: absolute;
  top: 22px;
  left: 50%;
  transition: transform 0.25s;
}
.pb-card :deep(.fc) {
  touch-action: auto;
}
.pb-card.is-0 {
  transform: translateX(-118%) translateY(16px) rotate(-11deg);
}
.pb-card.is-1 {
  z-index: 2;
  transform: translateX(-50%);
}
.pb-card.is-2 {
  transform: translateX(18%) translateY(16px) rotate(11deg);
}
.pb-fan:hover .is-0 {
  transform: translateX(-128%) translateY(10px) rotate(-14deg);
}
.pb-fan:hover .is-1 {
  transform: translateX(-50%) translateY(-10px);
}
.pb-fan:hover .is-2 {
  transform: translateX(28%) translateY(10px) rotate(14deg);
}
.pb-tag {
  position: absolute;
  bottom: -10px;
  left: 50%;
  z-index: 3;
  padding: 3px 10px;
  transform: translateX(-50%);
  border: 1px solid #f59e0b;
  border-radius: 999px;
  background: #1c1003;
  color: #fde68a;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
}
.pb-card.alt .pb-tag {
  border-color: #c084fc;
  color: #f3e8ff;
  background: #1c0f30;
}
@media (max-width: 860px) {
  .pb {
    grid-template-columns: minmax(0, 1fr);
    padding: 18px 16px;
  }
  .pb-fan {
    order: -1;
    height: 240px;
  }
  .pb-card {
    top: 8px;
  }
  .pb-card :deep(.fc) {
    width: 132px !important;
  }
  .pb h2 {
    font-size: 2rem;
  }
  .pb-actions > a {
    flex: 1 1 100%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pb-glow {
    animation: none;
  }
}
</style>
