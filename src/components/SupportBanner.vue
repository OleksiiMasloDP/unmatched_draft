<template>
  <section class="sb">
    <div class="sb-in">
      <span class="sb-glow" aria-hidden="true"></span>
      <span class="sb-watermark" aria-hidden="true">
        <AppIcon name="hearts" size="100%" />
      </span>
      <div class="sb-emblem" aria-hidden="true">
        <RogueIcon name="coinsPile" metal="gold" size="46px" />
      </div>
      <div class="sb-text">
        <h2>{{ T.title }}</h2>
        <p>{{ T.text }}</p>
        <ul class="sb-chips">
          <li v-for="chip in T.chips" :key="chip">
            <AppIcon name="hearts" /> {{ chip }}
          </li>
        </ul>
      </div>
      <div class="sb-actions">
        <a
          v-if="SUPPORT.monobank"
          class="sb-btn sb-btn-main"
          :href="SUPPORT.monobank"
          target="_blank"
          rel="noopener"
          ><AppIcon name="cat" /> {{ T.jar }}</a
        >
        <button type="button" class="sb-btn" @click="openSupport()">
          <AppIcon name="coffee-cup" /> {{ T.more }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import AppIcon from "./AppIcon.vue";
import RogueIcon from "./RogueIcon.vue";
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { useSupport } from "../composables/useSupport";
import { SUPPORT } from "../supportConfig";

const { lang } = useDraftState();
const { openSupport } = useSupport();

const T = computed(() =>
  lang.value === "ua"
    ? {
        title: "Подобається проєкт?",
        text: "Він безкоштовний, без реклами й робиться у вільний час. Будь-яка сума допоможе оплатити хостинг і рухатись далі: нові герої, режими та бот.",
        chips: ["Безкоштовно", "Без реклами", "Регулярні оновлення"],
        jar: "Закинути на банку",
        more: "Інші способи",
      }
    : {
        title: "Enjoying the project?",
        text: "It is free, ad-free and built in spare time. Any amount helps cover hosting and keeps new heroes, modes and the bot coming.",
        chips: ["Free", "No ads", "Regular updates"],
        jar: "Open the jar",
        more: "Other ways",
      },
);
</script>

<style scoped>
.sb {
  padding: 64px 16px 72px;
}

.sb-in {
  position: relative;
  display: flex;
  align-items: center;
  gap: 26px;
  max-width: 1000px;
  margin: 0 auto;
  padding: 30px 32px;
  overflow: hidden;
  background:
    radial-gradient(
      circle at 0% 50%,
      rgba(250, 204, 21, 0.22),
      transparent 45%
    ),
    radial-gradient(
      circle at 100% 0%,
      rgba(239, 68, 68, 0.18),
      transparent 50%
    ),
    rgba(var(--bg-dark-rgb, 15, 23, 42), 0.9);
  border: 1px solid rgba(250, 204, 21, 0.45);
  border-radius: 24px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
}

.sb-glow {
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(
    120deg,
    transparent 20%,
    rgba(250, 204, 21, 0.9),
    transparent 60%
  );
  background-size: 250% 100%;
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: sb-shine 6s linear infinite;
  pointer-events: none;
}

.sb-watermark {
  position: absolute;
  right: -30px;
  bottom: -50px;
  width: 220px;
  height: 220px;
  color: rgba(250, 204, 21, 0.06);
  transform: rotate(-14deg);
  pointer-events: none;
}

.sb-watermark :deep(.app-icon) {
  width: 100%;
  height: 100%;
}

.sb-emblem {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 84px;
  height: 84px;
  background: radial-gradient(circle, #3a2a08 40%, #140e03);
  border: 2px solid #facc15;
  border-radius: 50%;
  box-shadow:
    0 0 0 6px rgba(250, 204, 21, 0.12),
    0 0 36px rgba(250, 204, 21, 0.35);
  animation: sb-bob 3.2s ease-in-out infinite;
}

.sb-text {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
}

.sb-text h2 {
  margin: 0 0 6px;
  font-size: 1.5rem;
  font-weight: 800;
  color: #f8fafc;
}

.sb-text p {
  margin: 0;
  color: #cbd5e1;
  font-size: 0.95rem;
  line-height: 1.55;
}

.sb-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0;
  margin: 12px 0 0;
  list-style: none;
}

.sb-chips li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  color: #fde68a;
  font-size: 0.8rem;
  font-weight: 700;
  background: rgba(250, 204, 21, 0.1);
  border: 1px solid rgba(250, 204, 21, 0.25);
  border-radius: 999px;
}

.sb-actions {
  position: relative;
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 10px;
}

.sb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  color: #facc15;
  font-size: 0.95rem;
  font-weight: 800;
  text-decoration: none;
  background: transparent;
  border: 1px solid rgba(250, 204, 21, 0.55);
  border-radius: 12px;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    background 0.2s ease;
}

.sb-btn:hover {
  color: #facc15;
  background: rgba(250, 204, 21, 0.12);
  transform: translateY(-1px);
}

.sb-btn-main {
  color: #1a1204;
  background: #facc15;
  border-color: #facc15;
  box-shadow: 0 8px 24px rgba(250, 204, 21, 0.3);
}

.sb-btn-main:hover {
  color: #1a1204;
  background: #fde047;
}

@keyframes sb-shine {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -150% 0;
  }
}

@keyframes sb-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

@media (max-width: 760px) {
  .sb {
    padding: 48px 12px 56px;
  }
  .sb-in {
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
    padding: 24px 20px;
  }
  .sb-emblem {
    width: 64px;
    height: 64px;
  }
  .sb-actions {
    flex-direction: row;
    flex-wrap: wrap;
    width: 100%;
  }
  .sb-btn {
    flex: 1 1 auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sb-glow,
  .sb-emblem {
    animation: none;
  }
}
</style>
