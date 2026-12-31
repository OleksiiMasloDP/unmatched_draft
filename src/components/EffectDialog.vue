<template>
  <div
    class="fx-wrap"
    :class="{ 'is-blocking': blocking && !embedded, 'is-embedded': embedded }"
  >
    <div class="fx-dialog" :class="'side-' + entry.player">
      <button
        v-if="!embedded || !blocking"
        type="button"
        class="fx-close"
        :title="t('combatHide')"
        :aria-label="t('combatHide')"
        @click="emit('close')"
      >
        <AppIcon v-if="blocking" name="eyeball" /><template v-else>✕</template>
      </button>

      <CombatPopup
        v-if="blocking && !embedded && combat && players"
        class="fx-combat"
        :combat="combat"
        :players="players"
        :viewer="viewer"
      />

      <div class="fx-head">{{ head }}</div>

      <div class="fx-body" :class="{ 'no-card': !card }">
        <PackCard v-if="card" class="fx-card" :card="card" />
        <div class="fx-info">
          <div v-if="card" class="fx-name">{{ card.name }}</div>

          <ul v-if="lines.length || picks.length" class="fx-lines">
            <li v-for="(pick, index) in picks" :key="'p' + index">
              <span class="fx-label">{{ t("schemeChoice") }}:</span>
              {{ pick }}
            </li>
            <li v-for="(line, index) in lines" :key="'l' + index">
              <img
                v-if="line.card && line.card.image"
                class="fx-thumb"
                :src="uaCardSrc(line.card, lang)"
                :alt="line.card.name"
                @click="emit('card', line.card)"
              />
              <span>{{ line.text }}</span>
            </li>
          </ul>
          <p v-else-if="!prompt" class="fx-empty">{{ t("effectNothing") }}</p>

          <div v-if="prompt" class="fx-prompt">
            <div class="fx-prompt-title">{{ prompt.title }}</div>
            <div v-if="prompt.ordered" class="fx-prompt-hint">
              {{
                t(
                  prompt.ordered === "bottom"
                    ? "gameOrderBottomHint"
                    : "gameOrderTopHint",
                )
              }}
            </div>

            <template v-if="prompt.kind === 'cards'">
              <div v-if="cards.length" class="fx-cards">
                <PackCard
                  v-for="option in cards"
                  :key="option.id"
                  :card="option"
                  :selected="selection.includes(option.id)"
                  :order="prompt.ordered ? selection.indexOf(option.id) + 1 : 0"
                  :clickable="mine && prompt.options.includes(option.id)"
                  :class="{
                    'fx-unpickable':
                      prompt.shown && !prompt.options.includes(option.id),
                  }"
                  @select="emit('toggle', $event)"
                />
              </div>
              <div class="fx-actions">
                <button
                  type="button"
                  class="fx-btn is-primary"
                  :disabled="!mine || selection.length < prompt.min"
                  @click="emit('confirm')"
                >
                  {{ selection.length ? t("gameConfirm") : t(prompt.skip) }}
                  <template v-if="prompt.max > 1">
                    ({{ selection.length }}/{{ prompt.max }})
                  </template>
                </button>
              </div>
            </template>

            <div v-else-if="prompt.kind === 'confirm'" class="fx-actions">
              <button
                type="button"
                class="fx-btn is-primary"
                :disabled="!mine"
                @click="emit('answer', true)"
              >
                {{ t("gameYes") }}
              </button>
              <button
                type="button"
                class="fx-btn"
                :disabled="!mine"
                @click="emit('answer', false)"
              >
                {{ t("gameNo") }}
              </button>
            </div>

            <div
              v-else-if="prompt.kind === 'choice' && backPick"
              class="fx-cards fx-backs"
            >
              <button
                v-for="choice in prompt.choices"
                :key="choice.value"
                type="button"
                class="fx-back"
                :disabled="!mine"
                @click="emit('answer', choice.value)"
              >
                <img :src="choice.image" :alt="t(choice.label)" />
              </button>
            </div>

            <div v-else-if="prompt.kind === 'choice'" class="fx-actions">
              <button
                v-for="choice in prompt.choices"
                :key="choice.value"
                type="button"
                class="fx-btn is-primary"
                :class="{ 'is-tile': choice.image }"
                :disabled="!mine"
                @click="emit('answer', choice.value)"
              >
                <img
                  v-if="choice.image"
                  :src="choice.image"
                  :alt="t(choice.label)"
                  class="fx-tile-img"
                  :class="{ 'is-small': choice.small }"
                />
                <span v-if="choice.icons" class="fx-choice-icons">
                  <img
                    v-for="icon in choice.icons"
                    :key="icon"
                    :src="icon"
                    alt=""
                  />
                </span>
                <span v-if="!choice.small">{{ t(choice.label) }}</span>
              </button>
            </div>

            <p v-if="!mine" class="fx-wait">{{ waitText }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import AppIcon from "./AppIcon.vue";
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { uaCardSrc } from "../cardsUa/browser.js";
import { getCard } from "../gameDecks";
import PackCard from "./PackCard.vue";
import CombatPopup from "./CombatPopup.vue";

const props = defineProps({
  entry: { type: Object, required: true },
  lines: { type: Array, default: () => [] },
  picks: { type: Array, default: () => [] },
  prompt: { type: Object, default: null },
  cards: { type: Array, default: () => [] },
  selection: { type: Array, default: () => [] },
  mine: { type: Boolean, default: false },
  blocking: { type: Boolean, default: false },
  playerLabel: { type: String, default: "" },
  embedded: { type: Boolean, default: false },
  combat: { type: Object, default: null },
  players: { type: Object, default: null },
  viewer: { type: String, default: "p1" },
});

const emit = defineEmits(["answer", "toggle", "confirm", "close", "card"]);
const { t, lang } = useDraftState();

const card = computed(() => getCard(props.entry.cardId));

const head = computed(() => {
  const keys = {
    scheme: "effectHeadScheme",
    immediate: "effectHeadImmediate",
    during: "effectHeadDuring",
    after: "effectHeadAfter",
    boosted: "effectHeadBoosted",
    complete: "effectHeadLine",
  };
  return t(keys[props.entry.kind] || "effectHeadAfter").replace(
    "{player}",
    props.playerLabel,
  );
});

const backPick = computed(
  () =>
    props.prompt?.kind === "choice" &&
    props.prompt.choices?.length > 0 &&
    props.prompt.choices.every((choice) => choice.small && choice.image),
);

const waitText = computed(() =>
  t("effectWaiting").replace("{player}", props.playerLabel),
);
</script>

<style scoped>
.fx-combat {
  position: static;
  width: 100%;
  margin-bottom: 12px;
  transform: none;
  pointer-events: auto;
}

.fx-wrap {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 1400;
  width: min(400px, calc(100vw - 24px));
  animation: fx-in 0.3s ease;
}

.fx-wrap.is-embedded {
  position: static;
  width: 100%;
  animation: none;
}

.fx-wrap.is-embedded .fx-dialog {
  max-width: none;
  max-height: none;
  overflow: visible;
  box-shadow: none;
}

.fx-wrap.is-blocking {
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  width: auto;
  padding: 12px;
  background: rgba(var(--bg-dark-rgb), 0.78);
  backdrop-filter: blur(3px);
}

.fx-dialog {
  position: relative;
  width: 100%;
  max-width: 620px;
  max-height: calc(100dvh - 24px);
  padding: 14px 16px 16px;
  overflow-y: auto;
  border: 2px solid var(--border-strong);
  border-radius: 16px;
  background: linear-gradient(180deg, #1e293b, #0f172a);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
}

.fx-wrap:not(.is-blocking):not(.is-embedded) .fx-dialog {
  max-width: none;
  max-height: calc(100dvh - 120px);
}

.fx-wrap:not(.is-blocking) .fx-body {
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 12px;
}

.fx-wrap:not(.is-blocking) .fx-card {
  width: 96px;
}

.fx-wrap.is-embedded .fx-body {
  grid-template-columns: 84px minmax(0, 1fr);
}

.fx-wrap.is-embedded .fx-card {
  width: 84px;
}

.fx-dialog.side-p1 {
  border-color: var(--color-player);
}

.fx-dialog.side-p2 {
  border-color: var(--color-opponent);
}

.fx-close {
  position: absolute;
  top: 8px;
  right: 10px;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: rgba(var(--bg-dark-rgb), 0.8);
  color: var(--text-light);
  font-size: 14px;
  cursor: pointer;
}

@media (max-width: 700px) {
  .fx-wrap:not(.is-blocking):not(.is-embedded) {
    right: 8px;
    bottom: 8px;
    left: 8px;
    width: auto;
  }

  .fx-wrap:not(.is-blocking):not(.is-embedded) .fx-dialog {
    max-height: 42dvh;
    padding: 10px 12px 12px;
  }

  .fx-wrap:not(.is-blocking) .fx-body {
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 10px;
  }

  .fx-wrap:not(.is-blocking) .fx-card {
    width: 88px;
  }

  .fx-close {
    width: 36px;
    height: 36px;
  }
}

.fx-head {
  margin: 0 36px 10px 0;
  color: var(--color-warning);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

.fx-body {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.fx-card {
  width: 190px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
}

.fx-name {
  margin-bottom: 8px;
  color: var(--text-white);
  font-size: 17px;
  font-weight: 800;
}

.fx-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.fx-lines li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-light);
  font-size: 13px;
  font-weight: 600;
}

.fx-label {
  color: var(--text-dim);
}

.fx-thumb {
  flex: 0 0 auto;
  width: 56px;
  border-radius: 4px;
  cursor: zoom-in;
}

.fx-empty {
  margin: 0;
  color: var(--text-dim);
  font-size: 13px;
}

.fx-prompt {
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid rgba(var(--color-info-rgb), 0.5);
  border-radius: 12px;
  background: rgba(var(--color-info-rgb), 0.08);
}

.fx-prompt-hint {
  margin: -2px 0 8px;
  color: var(--color-warning);
  font-size: 12.5px;
  font-weight: 700;
}

.fx-prompt-title {
  margin-bottom: 8px;
  color: var(--text-white);
  font-size: 14px;
  font-weight: 800;
}

.fx-unpickable {
  opacity: 0.45;
  filter: grayscale(0.6);
}

.fx-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
  max-height: 34dvh;
  margin-bottom: 8px;
  padding: 4px;
  overflow-y: auto;
}

.fx-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.fx-btn {
  flex: 1 1 auto;
  max-width: 100%;
  padding: 8px 18px;
  line-height: 1.3;
  text-align: center;
  white-space: normal;
  overflow-wrap: anywhere;
  border: 2px solid var(--border-strong);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-white);
  font-size: 12.5px;
  font-weight: 800;
  text-transform: uppercase;
  cursor: pointer;
}

.fx-btn.is-primary {
  border-color: var(--color-proceed);
  background: linear-gradient(
    135deg,
    var(--color-proceed),
    var(--color-proceed-dark)
  );
}

.fx-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.fx-wait {
  margin: 8px 0 0;
  color: var(--color-warning);
  font-size: 12.5px;
  font-weight: 700;
}

@keyframes fx-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 575px) {
  .fx-body,
  .fx-wrap:not(.is-blocking) .fx-body {
    grid-template-columns: 72px minmax(0, 1fr);
    gap: 8px 10px;
    align-items: center;
  }

  .fx-card,
  .fx-wrap:not(.is-blocking) .fx-card {
    width: 72px;
  }

  .fx-info {
    display: contents;
  }

  .fx-name {
    margin: 0;
    font-size: 16px;
  }

  .fx-lines,
  .fx-prompt,
  .fx-empty {
    grid-column: 1 / -1;
  }

  .fx-prompt {
    margin-top: 4px;
  }

  .fx-lines li {
    padding: 5px 8px;
    font-size: 12.5px;
  }

  .fx-thumb {
    width: 44px;
  }

  .fx-wrap:not(.is-blocking) {
    right: 8px;
    bottom: 8px;
    left: 8px;
    width: auto;
  }
}
.fx-wrap .fx-body.no-card {
  grid-template-columns: minmax(0, 1fr);
}
.fx-btn.is-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: auto;
}
.fx-tile-img {
  width: 160px;
  max-width: 36vw;
  border-radius: 8px;
}
.fx-tile-img.is-small {
  width: 64px;
  border-radius: 5px;
}
.fx-backs {
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
  max-height: none;
}
@media (max-width: 575px) {
  .fx-backs {
    grid-template-columns: repeat(auto-fill, minmax(68px, 1fr));
  }
}
.fx-back {
  padding: 0;
  border: 1px solid var(--border-medium);
  border-radius: 8px;
  background: none;
  overflow: hidden;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}
.fx-back img {
  display: block;
  width: 100%;
  aspect-ratio: 5 / 7;
  object-fit: cover;
}
.fx-back:not(:disabled):hover {
  transform: translateY(-3px);
  border-color: rgba(var(--color-player-rgb), 0.7);
  box-shadow: 0 0 18px rgba(var(--color-player-rgb), 0.35);
}
.fx-back:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.fx-choice-icons {
  display: inline-flex;
  gap: 2px;
  margin-right: 6px;
  vertical-align: middle;
}
.fx-choice-icons img {
  width: 20px;
  height: 20px;
}
</style>
