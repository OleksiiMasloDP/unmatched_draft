<template>
  <div class="combat-wrap">
    <button v-if="!open" type="button" class="combat-pill" @click="open = true">
      <svg class="combat-eye" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z"
        />
        <circle cx="12" cy="12" r="3.2" />
      </svg>
      {{ t("combatShow") }}
    </button>
    <button
      v-if="!open && skip"
      type="button"
      class="combat-skip is-pill"
      :disabled="skip.disabled"
      @click="emit('skip')"
    >
      {{ skip.text }}
    </button>

    <div v-if="open" class="combat">
      <div class="combat-head">
        <span class="combat-title"
          ><AppIcon name="crossed-swords" /> {{ t("gameReveal") }}</span
        >
        <span class="combat-stage">{{ stageText }}</span>
        <button
          type="button"
          class="combat-hide"
          :title="t('combatHide')"
          :aria-label="t('combatHide')"
          @click="open = false"
        >
          <svg class="combat-eye" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z"
            />
            <circle cx="12" cy="12" r="3.2" />
          </svg>
        </button>
      </div>

      <div class="combat-body">
        <div
          v-for="side in sides"
          :key="side.role"
          class="combat-side"
          :class="'is-' + side.player"
        >
          <div class="combat-who">
            <img
              v-if="side.fighter.image"
              class="combat-avatar"
              :src="side.fighter.image"
              :alt="side.fighter.name"
            />
            <div class="combat-who-text">
              <div class="combat-role">
                {{
                  t(side.role === "attacker" ? "gameAttacker" : "gameDefender")
                }}
                · {{ playerLabel(side.player) }}
              </div>
              <div class="combat-hero">{{ side.fighter.name }}</div>
              <div class="combat-hp">
                <span class="combat-heart"><AppIcon name="hearts" /></span>
                {{ side.fighter.hp }}
                <span v-if="side.fighter.maxHp > 1" class="combat-hp-max"
                  >/ {{ side.fighter.maxHp }}</span
                >
              </div>
            </div>
          </div>

          <div class="combat-slot" :class="slotClass(side)">
            <PackCard v-if="cardFor(side)" :card="cardFor(side)" />
            <div v-else-if="isPending(side)" class="combat-ph">
              {{ t("combatChoosing") }}
            </div>
            <div v-else-if="isNoDefense(side)" class="combat-ph">
              {{ t("combatNoDefense") }}
            </div>
            <img
              v-else-if="coverFor(side)"
              class="combat-cover"
              :src="coverFor(side)"
              :alt="t('combatFaceDown')"
            />
            <div v-else class="combat-back">
              <span>UNMATCHED</span>
            </div>
            <img
              v-if="combat.ruse && side.role === 'attacker'"
              class="combat-ruse-badge"
              :src="'images/tokens/ruse.webp'"
              :title="t('combatRuse')"
              alt=""
            />
            <div
              v-if="spideyFor(side)"
              class="combat-spidey-badge"
              :title="t('combatSpidey').replace('{n}', combat.announcedValue)"
            >
              <span class="combat-spidey-icon"
                ><AppIcon name="spider-alt"
              /></span>
              <span class="combat-spidey-num">{{ combat.announcedValue }}</span>
            </div>
          </div>

          <button
            v-if="skip && side.role === 'defender' && isPending(side)"
            type="button"
            class="combat-skip"
            :disabled="skip.disabled"
            @click="emit('skip')"
          >
            {{ skip.text }}
          </button>

          <div class="combat-tags">
            <span v-if="combat.revealed[side.player]" class="combat-tag">
              {{ t("combatFaceUp") }}
            </span>
            <span
              v-if="combat.terrain && combat.attacker === side.player"
              class="combat-tag is-boost"
            >
              {{ t("combatTerrain") }}
            </span>
            <span v-if="combat.boost[side.player]" class="combat-tag is-boost">
              <AppIcon name="power-lightning" /> {{ t("combatBoosted") }}
            </span>
            <span
              v-if="combat.token && combat.token[side.player]"
              class="combat-tag is-boost"
            >
              <AppIcon name="target-arrows" />
              {{ t("token_" + combat.token[side.player]) }} +{{
                TOKENS[combat.token[side.player]].value
              }}
            </span>
            <span
              v-if="previewFor(side) && !combat.cardIds[side.player]"
              class="combat-tag is-pick"
            >
              {{ t("combatYourPick") }}
            </span>
          </div>
        </div>
      </div>

      <div v-if="combat.reveals?.length" class="combat-reveals">
        <div class="combat-reveals-label">{{ t("combatRevealed") }}</div>
        <div class="combat-reveals-row">
          <div
            v-for="(item, index) in combat.reveals"
            :key="index"
            class="combat-reveal"
          >
            <PackCard :card="getCard(item.cardId)" />
            <div class="combat-reveal-owner">
              {{ playerLabel(item.player) }}
              <template v-if="item.kind === 'discard'">
                · {{ t("combatDiscarded") }}
              </template>
              <template v-else-if="item.kind === 'shuffle'">
                · {{ t("combatShuffled") }}
              </template>
              <template v-else-if="item.kind === 'hand'">
                · {{ t("combatToHand") }}
              </template>
              <template v-else-if="item.kind === 'top'">
                · {{ t("combatToTop") }}
              </template>
            </div>
          </div>
        </div>
      </div>

      <p v-if="combat.announcedValue != null" class="combat-spidey">
        <span class="combat-spidey-icon"><AppIcon name="spider-alt" /></span>
        <span>{{
          t("combatSpidey").replace("{n}", combat.announcedValue)
        }}</span>
      </p>
    </div>
  </div>
</template>

<script setup>
import AppIcon from "./AppIcon.vue";
import { computed, inject, ref } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { getCard, getHero } from "../gameDecks";
import { coverImage } from "../packDraftData";
import { TOKENS } from "../gameTokens";
import PackCard from "./PackCard.vue";

function spideyFor(side) {
  return (
    props.combat.announcedValue != null &&
    side.role === "attacker" &&
    !props.combat.revealed?.[side.player]
  );
}

const props = defineProps({
  combat: { type: Object, required: true },
  players: { type: Object, required: true },
  // Чий екран: власну закриту карту показуємо лише власнику.
  viewer: { type: String, required: true },
  // Карта, яку гравець зараз обирає в руці (ще не підтверджена).
  preview: { type: String, default: null },
  skip: { type: Object, default: null },
});

const emit = defineEmits(["skip"]);

const { t } = useDraftState();
const open = ref(true);

const heroOf = (player) => getHero(props.players[player].heroId);
const seatLabel = inject("seatLabel", null);
const playerLabel = (player) =>
  seatLabel
    ? seatLabel(player)
    : t(player === "p1" ? "packPlayer1" : "packPlayer2");

// Хто саме б'ється: герой або помічник (combat.fighters[player]).
function fighterOf(player) {
  const unit = props.players[player];
  const hero = heroOf(player);
  const id = props.combat.fighters?.[player];
  if (!id || id === "hero") {
    return {
      name: hero.name,
      image: hero.image,
      hp: unit.hp,
      maxHp: unit.maxHp,
    };
  }
  const kid = unit.sidekicks?.find((k) => k.id === id);
  const base = hero.sidekick;
  return {
    name: kid?.name ?? base?.name ?? hero.name,
    image: base?.image ?? hero.image,
    hp: kid ? kid.hp : 0,
    maxHp: kid?.maxHp ?? base?.hp ?? 0,
  };
}

const sides = computed(() =>
  [
    { role: "attacker", player: props.combat.attacker },
    { role: "defender", player: props.combat.defender },
  ].map((side) => ({ ...side, fighter: fighterOf(side.player) })),
);

const previewFor = (side) =>
  side.role === "defender" &&
  props.combat.defense === "pending" &&
  side.player === props.viewer &&
  props.preview
    ? props.preview
    : null;

function cardFor(side) {
  const id =
    props.combat.revealed[side.player] ||
    props.combat.shown?.[side.player] ||
    (side.player === props.viewer ? props.combat.cardIds[side.player] : null) ||
    previewFor(side);
  return id ? getCard(id) : null;
}

const coverFor = (side) =>
  coverImage(
    props.combat.covers?.[side.player] || props.players[side.player].heroId,
  );

const isPending = (side) =>
  side.role === "defender" && props.combat.defense === "pending";
const isNoDefense = (side) =>
  side.role === "defender" && props.combat.defense === "none";

const slotClass = (side) => ({
  "is-empty": isPending(side) || isNoDefense(side),
  "is-preview": Boolean(previewFor(side)),
});

const stageText = computed(() => {
  const stage = props.combat.stage;
  if (stage === "defense") {
    return t("combatStageDefense").replace(
      "{player}",
      playerLabel(props.combat.defender),
    );
  }
  const keys = {
    immediate: "combatStageImmediate",
    boost: "combatStageBoost",
    reveal: "combatStageReveal",
    after: "combatStageAfter",
  };
  return keys[stage] ? t(keys[stage]) : "";
});
</script>

<style scoped>
.combat-ruse-badge {
  position: absolute;
  bottom: -10px;
  left: -14px;
  z-index: 3;
  width: 54px;
  height: auto;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.6));
  pointer-events: auto;
}

.combat-wrap {
  position: absolute;
  top: 10px;
  left: 50%;
  z-index: 15;
  width: min(96%, 680px);
  transform: translateX(-50%);
  pointer-events: none;
}

.combat-wrap > * {
  pointer-events: auto;
}

.combat-skip {
  display: block;
  width: 100%;
  margin-top: 8px;
  padding: 9px 14px;
  border: 2px solid var(--color-proceed);
  border-radius: 10px;
  background: linear-gradient(
    135deg,
    var(--color-proceed),
    var(--color-proceed-dark)
  );
  color: var(--text-white);
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
  cursor: pointer;
}

.combat-skip.is-pill {
  width: auto;
  margin: 8px auto 0;
}

.combat-skip:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.combat-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 auto;
  padding: 11px 24px;
  border: 2px solid var(--color-warning);
  border-radius: 999px;
  background: rgba(var(--bg-dark-rgb), 0.95);
  color: var(--text-white);
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(6px);
  animation: combat-pill-pulse 1.8s ease-in-out infinite;
}

.combat-pill:hover {
  background: var(--color-warning);
  color: #111827;
}

.combat-pill .combat-eye {
  width: 22px;
  height: 22px;
}

.combat-eye {
  display: block;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@keyframes combat-pill-pulse {
  50% {
    box-shadow: 0 8px 28px rgba(250, 204, 21, 0.45);
  }
}

.combat {
  padding: 10px 12px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  background: rgba(var(--bg-dark-rgb), 0.93);
  box-shadow: 0 16px 50px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(8px);
}

.combat-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.combat-title {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: var(--color-warning);
}

.combat-stage {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  color: var(--text-muted);
}

.combat-hide {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 10px;
  border: 1px solid var(--border-medium);
  border-radius: 8px;
  background: transparent;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
}

.combat-hide:hover {
  color: var(--text-white);
  border-color: var(--text-muted);
}

.combat-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
}

.combat-side {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 12px;
  border: 1px solid var(--border-medium);
  background: rgba(var(--bg-slate-rgb), 0.5);
}

.combat-side.is-p1 {
  border-color: rgba(var(--color-player-rgb), 0.6);
}

.combat-side.is-p2 {
  border-color: rgba(var(--color-opponent-rgb), 0.6);
}

.combat-who {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.combat-avatar {
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  object-fit: cover;
  object-position: top;
  border: 2px solid var(--border-strong);
}

.combat-side.is-p1 .combat-avatar {
  border-color: var(--color-player);
}

.combat-side.is-p2 .combat-avatar {
  border-color: var(--color-opponent);
}

.combat-who-text {
  min-width: 0;
}

.combat-role {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: var(--text-dim);
}

.combat-hero {
  font-size: 14px;
  font-weight: 800;
  color: var(--text-white);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.combat-hp {
  font-size: 13px;
  font-weight: 800;
  color: var(--text-white);
}

.combat-heart {
  color: var(--color-danger);
}

.combat-hp-max {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-dim);
}

/* зона карти: велика, щоб було видно атаку/захист */
.combat-slot {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(100%, 150px);
  min-height: 190px;
}

.combat-slot :deep(.pack-card) {
  width: 100%;
}

.combat-slot.is-empty {
  border: 2px dashed var(--border-strong);
  border-radius: 12px;
}

.combat-slot.is-preview :deep(.pack-card) {
  outline: 2px dashed var(--color-warning);
  outline-offset: 3px;
  border-radius: 10px;
}

.combat-ph {
  padding: 8px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-muted);
}

.combat-cover {
  width: 100%;
  border-radius: 10px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5);
}

.combat-back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 5 / 7;
  border: 2px solid var(--border-strong);
  border-radius: 10px;
  background:
    repeating-linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.05) 0 8px,
      transparent 8px 16px
    ),
    linear-gradient(160deg, #1e293b, #0f172a);
}

.combat-back span {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
  color: var(--text-dim);
  transform: rotate(-90deg);
}

.combat-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  min-height: 22px;
}

.combat-tag {
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  font-size: 11px;
  font-weight: 800;
  color: var(--text-muted);
}

.combat-tag.is-boost {
  border-color: var(--color-warning);
  color: var(--color-warning);
  background: rgba(250, 204, 21, 0.12);
}

.combat-tag.is-pick {
  border-color: var(--color-warning);
  color: var(--color-warning);
}

.combat-reveals {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--border-medium);
}

.combat-reveals-label {
  margin-bottom: 6px;
  color: var(--color-warning);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  text-align: center;
  text-transform: uppercase;
}

.combat-reveals-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.combat-reveal {
  width: 96px;
}

.combat-reveal :deep(.pack-card) {
  width: 100%;
}

.combat-reveal-owner {
  margin-top: 3px;
  color: var(--text-dim);
  font-size: 10.5px;
  font-weight: 700;
  text-align: center;
}

.combat-spidey {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 10px 0 0;
  padding: 8px 12px;
  border-radius: 10px;
  border: 2px solid #e23636;
  background: linear-gradient(
    90deg,
    rgba(226, 54, 54, 0.28),
    rgba(30, 90, 200, 0.28)
  );
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  text-align: center;
  overflow-wrap: anywhere;
  animation: spidey-pulse 1.4s ease-in-out infinite;
}

.combat-spidey-icon {
  font-size: 18px;
  line-height: 1;
}

.combat-spidey-badge {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 2;
  max-width: calc(100% - 12px);
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 9px;
  border-radius: 999px;
  border: 2px solid #fff;
  background: #e23636;
  color: #fff;
  font-weight: 900;
  box-shadow: 0 0 0 0 rgba(226, 54, 54, 0.7);
  animation: spidey-pulse 1.4s ease-in-out infinite;
}

.combat-spidey-num {
  font-size: 22px;
  line-height: 1;
}

@keyframes spidey-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(226, 54, 54, 0.7);
  }
  50% {
    box-shadow: 0 0 10px 2px rgba(226, 54, 54, 0.55);
  }
}

@media (max-width: 575px) {
  .combat-body {
    gap: 8px;
  }
  .combat-side {
    padding: 6px;
  }
  .combat-who {
    flex-direction: column;
    text-align: center;
    gap: 4px;
  }
  .combat-who-text {
    width: 100%;
  }
  .combat-role {
    font-size: 9px;
    letter-spacing: 0.4px;
  }
  .combat-slot {
    min-height: 150px;
  }
  .combat-avatar {
    width: 38px;
    height: 38px;
  }
}
</style>
