<template>
  <Teleport to="body">
    <Transition name="aa">
      <div
        v-if="item"
        :key="item.id"
        class="aa"
        :class="[corner ? 'is-corner' : 'is-full', 'r-' + item.rarity]"
        role="status"
        @click="close"
      >
        <div class="aa-card">
          <span class="aa-rays" aria-hidden="true"></span>
          <span class="aa-icon">
            <RogueIcon
              :name="item.icon"
              :metal="metals[item.rarity] || 'gold'"
              :size="corner ? '46px' : '120px'"
            />
          </span>
          <div class="aa-text">
            <small class="aa-kicker">{{ T.kicker }}</small>
            <b class="aa-name">{{ achName(item, lang) }}</b>
            <span class="aa-desc">{{ achText(item, lang) }}</span>
            <span class="aa-meta"
              >{{ T.rarity[item.rarity] || "" }} · +{{ item.xp }} XP</span
            >
          </div>
          <span v-if="!corner" class="aa-tap">{{ T.tap }}</span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, watch } from "vue";
import { useRoute } from "vue-router";
import RogueIcon from "./RogueIcon.vue";
import { useDraftState } from "../composables/useDraftState";
import { achName, achText } from "../profile/achievements";
import {
  achievementQueue,
  dismissAchievement,
} from "../profile/achievementAlerts";

const { lang } = useDraftState();
const route = useRoute();

const dict = {
  en: {
    kicker: "Achievement unlocked",
    tap: "Tap to continue",
    rarity: {
      common: "Common",
      rare: "Rare",
      epic: "Epic",
      legendary: "Legendary",
    },
  },
  ua: {
    kicker: "Досягнення відкрито",
    tap: "Натисніть, щоб продовжити",
    rarity: {
      common: "Звичайне",
      rare: "Рідкісне",
      epic: "Епічне",
      legendary: "Легендарне",
    },
  },
};
const T = computed(() => dict[lang.value === "ua" ? "ua" : "en"]);

const metals = {
  common: "bronze",
  rare: "silver",
  epic: "ruby",
  legendary: "gold",
};

const IN_GAME = new Set(["game", "rogue", "pack-draft"]);
const corner = computed(() => IN_GAME.has(route.name));
const item = computed(() => achievementQueue[0] || null);

let timer = null;
const close = () => {
  clearTimeout(timer);
  dismissAchievement();
};

watch(
  () => item.value && item.value.id,
  (id) => {
    clearTimeout(timer);
    if (id) timer = setTimeout(close, corner.value ? 5000 : 6500);
  },
  { immediate: true },
);

onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.aa {
  position: fixed;
  z-index: 3000;
  cursor: pointer;
  --glow: #facc15;
}

.r-common {
  --glow: #d08a4a;
}

.r-rare {
  --glow: #cbd5e1;
}

.r-epic {
  --glow: #f43f5e;
}

.r-legendary {
  --glow: #facc15;
}

.aa.is-full {
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: radial-gradient(
    circle at 50% 45%,
    color-mix(in srgb, var(--glow) 22%, rgba(6, 9, 18, 0.92)),
    rgba(6, 9, 18, 0.94) 60%
  );
  backdrop-filter: blur(4px);
}

.is-full .aa-card {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 18px;
  max-width: 420px;
  text-align: center;
}

.is-full .aa-rays {
  position: absolute;
  top: 60px;
  left: 50%;
  width: 420px;
  height: 420px;
  margin: -210px 0 0 -210px;
  background: repeating-conic-gradient(
    from 0deg,
    color-mix(in srgb, var(--glow) 35%, transparent) 0deg 8deg,
    transparent 8deg 22deg
  );
  -webkit-mask-image: radial-gradient(circle, #000 20%, transparent 68%);
  mask-image: radial-gradient(circle, #000 20%, transparent 68%);
  animation: aa-spin 18s linear infinite;
  pointer-events: none;
}

.is-full .aa-icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 170px;
  height: 170px;
  border-radius: 32px;
  background: rgba(15, 23, 42, 0.85);
  border: 2px solid var(--glow);
  box-shadow:
    0 0 60px color-mix(in srgb, var(--glow) 55%, transparent),
    inset 0 0 30px color-mix(in srgb, var(--glow) 25%, transparent);
  animation: aa-pop 0.7s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}

.is-full .aa-text {
  display: grid;
  gap: 6px;
  animation: aa-rise 0.6s 0.15s ease-out both;
}

.aa-kicker {
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--glow);
}

.aa-name {
  color: #fff;
  font-size: 2rem;
  font-weight: 900;
  line-height: 1.1;
}

.aa-desc {
  color: #cbd5e1;
}

.aa-meta {
  color: #94a3b8;
  font-size: 0.85rem;
  font-weight: 700;
}

.aa-tap {
  color: #64748b;
  font-size: 0.8rem;
  animation: aa-rise 0.6s 0.6s ease-out both;
}

.aa.is-corner {
  right: 18px;
  bottom: 18px;
  max-width: min(360px, calc(100vw - 36px));
}

.is-corner .aa-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px 12px 12px;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.96);
  border: 1.5px solid var(--glow);
  box-shadow:
    0 12px 34px rgba(0, 0, 0, 0.45),
    0 0 24px color-mix(in srgb, var(--glow) 35%, transparent);
}

.is-corner .aa-rays {
  display: none;
}

.is-corner .aa-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
}

.is-corner .aa-text {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.is-corner .aa-name {
  font-size: 1.05rem;
}

.is-corner .aa-desc {
  font-size: 0.82rem;
}

.is-corner .aa-meta {
  font-size: 0.75rem;
}

.aa-enter-active,
.aa-leave-active {
  transition:
    opacity 0.35s,
    transform 0.35s;
}

.aa-enter-from,
.aa-leave-to {
  opacity: 0;
}

.is-corner.aa-enter-from,
.is-corner.aa-leave-to {
  transform: translateX(40px);
}

@keyframes aa-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes aa-pop {
  from {
    transform: scale(0.3) rotate(-12deg);
    opacity: 0;
  }
}

@keyframes aa-rise {
  from {
    transform: translateY(14px);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .aa-rays,
  .aa-icon,
  .aa-text,
  .aa-tap {
    animation: none !important;
  }
}
</style>
