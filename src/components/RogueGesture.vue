<template>
  <article
    class="rgest"
    :class="['k-' + kind, 's-' + state]"
    :style="{ '--art': `url(${art})` }"
  >
    <span class="rgest-kind">{{ t("oracleKind_" + kind) }}</span>
    <div class="rgest-art">
      <span class="rgest-hand" />
      <span v-if="state === 'taken'" class="rgest-seal">
        {{ t("oracleTaken") }}
      </span>
    </div>
    <div class="rgest-body">
      <h3>{{ t("oracle_" + id) }}</h3>
      <dl v-if="kind === 'prophecy'" class="rgest-terms">
        <div>
          <dt>{{ t("oracleGoal") }}</dt>
          <dd>{{ t(`oracle_${id}_goal`) }}</dd>
        </div>
        <div class="is-good">
          <dt>{{ t("oracleReward") }}</dt>
          <dd>{{ t(`oracle_${id}_reward`) }}</dd>
        </div>
        <div class="is-bad">
          <dt>{{ t("oraclePrice") }}</dt>
          <dd>{{ t(`oracle_${id}_price`) }}</dd>
        </div>
      </dl>
      <p v-else>{{ t(`oracle_${id}_text`) }}</p>
    </div>
    <button
      type="button"
      class="rgest-take"
      :disabled="state !== 'open'"
      @click="emit('take', id)"
    >
      {{ label }}
    </button>
  </article>
</template>

<script setup>
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { gestures } from "../rogue/oracle.js";

const props = defineProps({
  id: { type: String, required: true },
  state: { type: String, required: true },
  price: { type: Number, default: 0 },
});

const emit = defineEmits(["take"]);

const { t } = useDraftState();

const art = computed(
  () => `${import.meta.env.BASE_URL}images/rogue/oracle/${props.id}.webp`,
);
const kind = computed(() => gestures[props.id].kind);
const label = computed(() => {
  if (props.state === "open") {
    return props.price
      ? t("oracleTakeFor").replace("{n}", props.price)
      : t("oracleTake");
  }
  return t(
    {
      taken: "oracleTaken",
      closed: "oracleClosed",
      empty: "oracleEmpty",
      weak: "oracleWeak",
    }[props.state] || "oracleClosed",
  );
});
</script>

<style scoped>
.rgest {
  --tone: #4fe3a0;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
  border-radius: 14px;
  background: linear-gradient(180deg, #0b1a14, #060d0a);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.5);
  transition:
    translate 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.k-vision {
  --tone: #ffe45c;
}

.k-prophecy {
  --tone: #ff8a9c;
}

.k-deal {
  --tone: #7fd8ff;
}

.s-open:hover {
  translate: 0 -5px;
  border-color: var(--tone);
  box-shadow:
    0 18px 36px rgba(0, 0, 0, 0.6),
    0 0 26px color-mix(in srgb, var(--tone) 28%, transparent);
}

.rgest-kind {
  align-self: flex-start;
  color: var(--tone);
  font-size: 0.8rem;
  font-weight: 800;
}

.rgest-art {
  position: relative;
  aspect-ratio: 1.15;
  border-radius: 8px;
  background:
    radial-gradient(
      circle at 50% 55%,
      color-mix(in srgb, var(--tone) 24%, transparent),
      transparent 68%
    ),
    #030605;
}

.rgest-hand {
  position: absolute;
  inset: 5%;
  background: linear-gradient(180deg, #fffbe8 20%, var(--tone) 120%);
  mask: var(--art) center / contain no-repeat;
  -webkit-mask: var(--art) center / contain no-repeat;
  transition: transform 0.35s ease;
}

.s-open:hover .rgest-hand {
  transform: scale(1.05);
}

.rgest-seal {
  position: absolute;
  top: 50%;
  left: 50%;
  padding: 4px 16px;
  border: 3px solid var(--tone);
  border-radius: 6px;
  background: rgba(3, 6, 5, 0.8);
  color: var(--tone);
  font-size: 1.1rem;
  font-weight: 900;
  transform: translate(-50%, -50%) rotate(-12deg);
}

.rgest-body {
  flex: 1;
}

.rgest h3 {
  margin: 0 0 6px;
  color: #f6fff0;
  font-size: 1.2rem;
  font-weight: 900;
}

.rgest p {
  margin: 0;
  color: #c3d6cb;
  font-size: 0.92rem;
  line-height: 1.45;
}

.rgest-terms {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
}

.rgest-terms dt {
  color: #93a99d;
  font-size: 0.76rem;
  font-weight: 700;
}

.rgest-terms dd {
  margin: 0;
  color: #e4efe8;
  font-size: 0.92rem;
  line-height: 1.35;
}

.rgest-terms .is-good dd {
  color: #7ff0b5;
}

.rgest-terms .is-bad dd {
  color: #ff9aa6;
}

.rgest-take {
  min-height: 44px;
  padding: 8px 14px;
  border: 0;
  border-radius: 10px;
  background: var(--tone);
  color: #06110b;
  font-weight: 900;
  cursor: pointer;
}

.rgest-take:hover:not(:disabled) {
  filter: brightness(1.12);
}

.rgest-take:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 2px;
}

.rgest-take:disabled {
  background: rgba(255, 255, 255, 0.07);
  color: #93a99d;
  cursor: default;
}

.s-closed .rgest-art,
.s-empty .rgest-art,
.s-weak .rgest-art,
.s-closed .rgest-body,
.s-empty .rgest-body,
.s-weak .rgest-body {
  opacity: 0.45;
}

.s-taken .rgest-hand {
  opacity: 0.35;
}

@media (max-width: 720px) {
  .rgest {
    display: grid;
    grid-template-columns: 108px minmax(0, 1fr);
    column-gap: 14px;
    row-gap: 6px;
    align-items: start;
  }

  .rgest-kind {
    grid-column: 2;
  }

  .rgest-art {
    grid-row: 1 / span 2;
    grid-column: 1;
    aspect-ratio: 1;
  }

  .rgest-body {
    grid-column: 2;
  }

  .rgest-take {
    grid-column: 1 / -1;
    margin-top: 6px;
  }

  .rgest-seal {
    font-size: 0.85rem;
    padding: 3px 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rgest,
  .rgest-hand {
    transition: none;
  }
}
</style>
