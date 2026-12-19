<template>
  <div
    ref="root"
    class="rfx"
    :class="'k-' + kind"
    role="button"
    tabindex="0"
    :aria-label="t('oracleSkip')"
    @click="emit('skip')"
    @keydown.enter="emit('skip')"
  >
    <div class="rfx-veil" />
    <div class="rfx-center">
      <div class="rfx-sigil">
        <span class="rfx-halo" />
        <span class="rfx-hand" :style="{ '--art': `url(${art})` }" />
      </div>
      <div class="rfx-name">
        <b>{{ t("oracle_" + fx.id) }}</b>
        <span v-if="fx.price">
          −{{ fx.price }}
          <RogueIcon name="heartPlus" metal="ruby" size="1.2em" />
        </span>
      </div>
      <div v-if="heroes.length" class="rfx-faces">
        <figure v-for="hero in heroes" :key="hero.id">
          <img :src="url(hero.image)" alt="" />
          <figcaption>{{ hero.name }}</figcaption>
        </figure>
      </div>
      <div v-if="cards.length" class="rfx-cards">
        <img v-for="card in cards" :key="card.id" :src="card.image" alt="" />
      </div>
    </div>
    <small class="rfx-skip">{{ t("oracleSkip") }}</small>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { getCard, getHero } from "../gameDecks";
import { gestures } from "../rogue/oracle.js";
import RogueIcon from "./RogueIcon.vue";

const props = defineProps({
  fx: { type: Object, required: true },
});

const emit = defineEmits(["skip"]);

const { t } = useDraftState();
const root = ref(null);
defineExpose({ root });

const url = (path) => `${import.meta.env.BASE_URL}${path}`;
const art = computed(() => url(`images/rogue/hands/${props.fx.id}.webp`));
const kind = computed(() => gestures[props.fx.id].kind);
const heroes = computed(() => (props.fx.heroes || []).map(getHero));
const cards = computed(() =>
  (props.fx.cards || []).map(getCard).filter(Boolean),
);
</script>

<style scoped>
.rfx {
  --tone: #4fe3a0;
  position: absolute;
  inset: 0;
  z-index: 20;
  overflow: hidden;
  border-radius: 14px;
  cursor: pointer;
}

.rfx.k-vision {
  --tone: #ffe45c;
}

.rfx.k-prophecy {
  --tone: #ff8a9c;
}

.rfx.k-deal {
  --tone: #7fd8ff;
}

.rfx-veil {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle,
    rgba(2, 10, 6, 0.55),
    rgba(2, 10, 6, 0.9)
  );
}

.rfx-center {
  position: absolute;
  inset: 0;
}

.rfx-sigil,
.rfx-name,
.rfx-faces,
.rfx-cards {
  position: absolute;
  left: 50%;
  top: 44%;
  transform: translate(-50%, -50%);
}

.rfx-sigil {
  width: min(250px, 46%);
  aspect-ratio: 1;
}

.rfx-hand {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, #fffbe8 20%, var(--tone) 110%);
  mask: var(--art) center / contain no-repeat;
  -webkit-mask: var(--art) center / contain no-repeat;
}

.rfx-halo {
  position: absolute;
  inset: -45%;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--tone) 55%, transparent),
    transparent 66%
  );
}

.rfx-name {
  top: 76%;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fffbe8;
  text-shadow: 0 2px 10px #000;
  white-space: nowrap;
}

.rfx-name b {
  font-size: 1.7rem;
  font-weight: 900;
}

.rfx-name span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #ffb3b3;
  font-size: 1.2rem;
  font-weight: 800;
}

.rfx-faces,
.rfx-cards {
  display: flex;
  gap: 22px;
}

.rfx-faces figure {
  margin: 0;
  text-align: center;
}

.rfx-faces img {
  width: 120px;
  height: 120px;
  border: 4px solid var(--tone);
  border-radius: 50%;
  object-fit: cover;
  object-position: top;
  box-shadow: 0 0 30px color-mix(in srgb, var(--tone) 60%, transparent);
}

.rfx-faces figcaption {
  margin-top: 6px;
  color: #fffbe8;
  font-weight: 800;
  text-shadow: 0 2px 8px #000;
}

.rfx-cards {
  width: min(400px, 86%);
  justify-content: center;
}

.rfx-cards img {
  width: 46%;
  border-radius: 10px;
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.7);
}

.rfx-skip {
  position: absolute;
  right: 14px;
  bottom: 12px;
  color: rgba(255, 255, 255, 0.7);
}
</style>
