<template>
  <div class="fg">
    <p class="fg-note">{{ t("fxLabGameNote") }}</p>
    <div class="fg-row">
      <button
        v-for="item in shown"
        :key="item.id"
        type="button"
        class="btn btn-primary"
        @click="open(item.id)"
      >
        {{ t(item.label) }}
      </button>
    </div>

    <div v-if="view === 'toss'" class="fg-toss">
      <DiceRoll
        :rolls="rolls"
        :roll-key="run"
        :winner="done ? (rolls.p1 > rolls.p2 ? 'p1' : 'p2') : null"
        @done="done = true"
      />
    </div>
    <Teleport to="body">
      <DoomDie v-if="view === 'die'" :key="run" :value="value" @done="close" />
    </Teleport>
    <VersusIntro
      v-if="view === 'versus'"
      :key="run"
      :left="seat(t('packPlayer1'), 'deadpool')"
      :right="seat(t('packPlayer2'), 'medusa')"
      left-hero="Deadpool"
      right-hero="Medusa"
      :skip="t('gameClose')"
      @close="close"
    />
    <GameResult
      v-if="view === 'win' || view === 'loss'"
      :key="run"
      :mode="view"
      :title="t(view === 'win' ? 'fxLabWin' : 'fxLabLoss')"
      hero-name="Deadpool"
      :image="getHero('deadpool').image"
      :close-label="t('gameClose')"
      @close="close"
    />
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, ref } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { getHero } from "../gameDecks";
import GameResult from "./GameResult.vue";
import VersusIntro from "./VersusIntro.vue";

const DiceRoll = defineAsyncComponent(() => import("./DiceRoll.vue"));
const DoomDie = defineAsyncComponent(() => import("./DoomDie.vue"));

const props = defineProps({
  only: { type: Array, default: () => ["toss", "versus", "win", "loss"] },
});

const { t } = useDraftState();
const all = [
  { id: "die", label: "fxLabDie" },
  { id: "toss", label: "fxLabToss" },
  { id: "versus", label: "fxLabVersus" },
  { id: "win", label: "fxLabWin" },
  { id: "loss", label: "fxLabLoss" },
];
const shown = computed(() =>
  all.filter((item) => props.only.includes(item.id)),
);

const view = ref(null);
const run = ref(0);
const done = ref(false);
const value = ref(6);
const rolls = ref({ p1: 5, p2: 2 });

const roll = () => 1 + Math.floor(Math.random() * 6);
const close = () => (view.value = null);
const open = (id) => {
  run.value += 1;
  done.value = false;
  value.value = roll();
  const p1 = roll();
  rolls.value = { p1, p2: (p1 % 6) + 1 };
  view.value = id;
};

const seat = (nick, hero) => ({
  nick,
  title: "",
  art: getHero(hero).image,
  frame: "none",
  effect: "none",
  level: { level: 1, xp: 0, need: 100 },
  games: 0,
  winrate: 0,
});
</script>

<style scoped>
.fg-note {
  margin-bottom: 12px;
  opacity: 0.85;
}

.fg-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.fg-toss {
  position: relative;
  max-width: 560px;
  margin: 20px auto 0;
}
</style>
