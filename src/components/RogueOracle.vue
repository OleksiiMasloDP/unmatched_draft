<template>
  <section class="rorc">
    <template v-if="!oracle.active">
      <div
        class="rorc-stage"
        :class="{
          'is-many': oracle.offers.length > 3,
          'is-mapped': mapOpen,
        }"
      >
        <figure class="rorc-portrait">
          <img :src="portrait" :alt="t('oracleTitle')" />
        </figure>
        <header class="rorc-talk">
          <h2>{{ t("oracleTitle") }}</h2>
          <p>{{ speech }}</p>
          <span class="rorc-health">
            <RogueIcon name="heartPlus" metal="ruby" size="1.3em" />
            {{ run.hp }} / {{ run.maxHp }}
          </span>
          <RogueMapToggle v-model="mapOpen" class="rorc-mapbtn" />
        </header>
        <div v-if="mapOpen" class="rorc-map">
          <RogueMap v-bind="mapProps" :targets="[]" />
        </div>
        <div class="rorc-gestures">
          <RogueGesture
            v-for="id in oracle.offers"
            :id="id"
            :key="id"
            class="rogue-anim"
            :state="gestureState(id)"
            :compact="mapOpen"
            :price="GESTURE_HP"
            @take="chooseGesture"
          />
        </div>
        <button
          type="button"
          class="btn btn-outline-light rorc-leave"
          @click="leave"
        >
          {{ t("oracleLeave") }}
        </button>
      </div>
    </template>

    <template v-else>
      <div class="rorc-bar">
        <img :src="portrait" alt="" />
        <div>
          <b>{{ t("oracle_" + oracle.active) }}</b>
          <span>{{ prompt }}</span>
        </div>
        <RogueMapToggle v-if="mode !== 'map'" v-model="mapOpen" />
        <button
          v-if="canCancel"
          type="button"
          class="btn btn-sm btn-outline-light"
          @click="cancelGesture"
        >
          {{ t("oracleBack") }}
        </button>
      </div>

      <div v-if="mapOpen && mode !== 'map'" class="rorc-map">
        <RogueMap v-bind="mapProps" :targets="[]" />
      </div>

      <RogueMap
        v-if="mode === 'map'"
        v-bind="mapProps"
        :targets="gestureTargets()"
        :marked="oracle.first"
        @enter="pickGestureNode"
      />

      <template v-else-if="mode === 'foes'">
        <div class="rorc-foes">
          <article v-for="(foe, i) in foes" :key="i" class="rorc-foe">
            <div class="rorc-foe-arena">
              <img :src="foe.mapImage" alt="" />
              <img class="rorc-foe-hero" :src="foe.image" :alt="foe.name" />
            </div>
            <small>{{ t("oracleFight").replace("{n}", i + 1) }}</small>
            <h3>{{ foe.name }}</h3>
            <span>{{ foe.mapName }}</span>
            <button
              v-if="!oracle.swapped"
              type="button"
              class="btn btn-sm btn-outline-light"
              @click="swapForeseen(i)"
            >
              {{ t("oracleSwapFoe") }}
            </button>
          </article>
        </div>
        <div class="rorc-next">
          <button type="button" class="btn btn-success" @click="keepForeseen">
            {{ t("oracleKeep") }}
          </button>
        </div>
      </template>

      <div v-else class="rorc-cards">
        <PackCard
          v-for="(card, i) in cards"
          :key="card.id + i"
          :card="card"
          clickable
          @select="pickCard"
        />
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { useRogue } from "../composables/useRogue";
import { getHero } from "../gameDecks";
import { getMap } from "../gameMaps.js";
import { gestures, GESTURE_HP } from "../rogue/oracle.js";
import PackCard from "./PackCard.vue";
import RogueGesture from "./RogueGesture.vue";
import RogueIcon from "./RogueIcon.vue";
import RogueMap from "./RogueMap.vue";
import RogueMapToggle from "./RogueMapToggle.vue";

const props = defineProps({
  labels: { type: Object, required: true },
  heroImage: { type: String, default: "" },
});

const { t } = useDraftState();
const {
  run,
  getCard,
  nodeById,
  gestureState,
  chooseGesture,
  gestureTargets,
  pickGestureNode,
  cancelGesture,
  keepForeseen,
  swapForeseen,
  giveCard,
  takeGift,
  leave,
} = useRogue();

const url = (path) => `${import.meta.env.BASE_URL}${path}`;
const portrait = url("images/rogue/oracle/oracle.webp");
const mapOpen = ref(false);
const mapProps = computed(() => ({
  map: run.map,
  pos: run.node,
  visited: run.visited,
  reachable: nodeById(run.node)?.next || [],
  labels: props.labels,
  heroImage: props.heroImage,
}));
const oracle = computed(() => run.oracle);
const mode = computed(() => gestures[oracle.value.active]?.mode);

const speech = computed(() => t("oracleGreeting").replace("{n}", GESTURE_HP));

const prompt = computed(() => {
  const { active, first, given, swapped } = oracle.value;
  if (active === "cross" && first) return t("oracle_cross_second");
  if (active === "sacrifice" && given) return t("oracle_sacrifice_take");
  if (active === "foe" && swapped) return t("oracle_foe_done");
  return t(`oracle_${active}_pick`);
});

const canCancel = computed(() => !oracle.value.paid);

const foes = computed(() =>
  run.foreseen.map((foe) => {
    const hero = getHero(foe.heroId);
    const map = getMap(foe.mapId);
    return {
      name: hero.name,
      image: url(hero.image),
      mapName: map.name,
      mapImage: url(map.image),
    };
  }),
);

const cards = computed(() =>
  (oracle.value.given ? oracle.value.options : run.deck)
    .map(getCard)
    .filter(Boolean),
);

function pickCard(id) {
  if (oracle.value.given) takeGift(id);
  else giveCard(id);
}
</script>

<style scoped>
.rorc-stage {
  position: relative;
  display: grid;
  grid-template-columns: minmax(260px, 34%) minmax(0, 1fr);
  grid-template-rows: auto 1fr auto;
  column-gap: 26px;
  row-gap: 18px;
  padding: 26px 26px 26px 0;
  border-radius: 22px;
  background:
    radial-gradient(circle at 18% 35%, #0fae5c 0%, transparent 48%),
    linear-gradient(120deg, #06512f 0%, #04140d 52%, #030a07 100%);
  box-shadow:
    inset 0 0 0 1px rgba(79, 227, 160, 0.35),
    0 24px 60px rgba(0, 0, 0, 0.55);
  overflow: hidden;
}

.rorc-portrait {
  position: relative;
  grid-row: 1 / -1;
  min-height: 560px;
  margin: -26px 0;
}

.rorc-portrait img {
  pointer-events: none;
  position: absolute;
  inset: 0;
  width: 125%;
  max-width: none;
  height: 100%;
  object-fit: cover;
  object-position: 52% 50%;
  mask-image: linear-gradient(90deg, #000 62%, transparent 98%);
  -webkit-mask-image: linear-gradient(90deg, #000 62%, transparent 98%);
}

.rorc-stage.is-many .rorc-gestures {
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}

.rorc-stage.is-many .rorc-portrait img {
  height: min(100%, 780px);
  mask-image:
    linear-gradient(90deg, #000 62%, transparent 98%),
    linear-gradient(180deg, #000 70%, transparent 100%);
  mask-composite: intersect;
}

.rorc-talk {
  position: relative;
}

.rorc-talk h2 {
  margin: 0 0 6px;
  color: #f4ffd9;
  font-size: 2.1rem;
  font-weight: 900;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.7);
}

.rorc-talk p {
  max-width: 52ch;
  margin: 0;
  color: #d5ecdf;
  font-size: 1.05rem;
  line-height: 1.5;
}

.rorc-mapbtn {
  margin-left: 18px;
}

.rorc-map {
  position: relative;
  min-width: 0;
  margin-bottom: 16px;
}

.rorc-stage .rorc-map {
  margin-bottom: 0;
}

.rorc-stage.is-mapped {
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: none;
  padding: 20px;
}

.rorc-stage.is-mapped .rorc-portrait {
  position: absolute;
  grid-area: auto;
  top: 0;
  right: 0;
  width: 300px;
  height: 190px;
  min-height: 0;
  margin: 0;
}

.rorc-stage.is-mapped .rorc-portrait img {
  width: 100%;
  height: 100%;
  object-position: 50% 28%;
  mask-image: linear-gradient(270deg, #000 45%, transparent 98%);
  -webkit-mask-image: linear-gradient(270deg, #000 45%, transparent 98%);
}

.rorc-health {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  color: #ffd0d0;
  font-weight: 800;
}

.rorc-gestures {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.rorc-leave {
  position: relative;
  justify-self: start;
  min-width: 150px;
  min-height: 44px;
  font-weight: 800;
}

.rorc-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
  padding: 10px 16px 10px 10px;
  border: 1px solid rgba(79, 227, 160, 0.4);
  border-radius: 16px;
  background: linear-gradient(90deg, #07502f, #04140d 70%);
}

.rorc-bar img {
  flex: none;
  width: 62px;
  height: 62px;
  border-radius: 12px;
  object-fit: cover;
}

.rorc-bar div {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.rorc-bar b {
  color: #f4ffd9;
  font-size: 1.1rem;
}

.rorc-bar span {
  color: #d5ecdf;
}

.rorc-foes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 340px));
  justify-content: center;
  gap: 20px;
}

.rorc-foe {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding-bottom: 16px;
  border: 1px solid rgba(255, 228, 92, 0.4);
  border-radius: 16px;
  background: #07120d;
  overflow: hidden;
}

.rorc-foe-arena {
  position: relative;
  width: 100%;
  margin-bottom: 54px;
}

.rorc-foe-arena > img:first-child {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  opacity: 0.7;
}

.rorc-foe-hero {
  position: absolute;
  bottom: -46px;
  left: 50%;
  width: 104px;
  height: 104px;
  border: 4px solid #ffe45c;
  border-radius: 50%;
  object-fit: cover;
  object-position: top;
  background: #07120d;
  transform: translateX(-50%);
}

.rorc-foe small {
  color: #ffe45c;
  font-weight: 800;
}

.rorc-foe h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 900;
}

.rorc-foe span {
  color: var(--text-dim);
}

.rorc-foe .btn {
  margin-top: 8px;
}

.rorc-next {
  margin-top: 20px;
  text-align: center;
}

.rorc-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 12px;
}

@media (max-width: 1100px) {
  .rorc-stage {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
    padding: 0 18px 20px;
  }

  .rorc-portrait {
    grid-row: auto;
    min-height: 0;
    height: 300px;
    margin: 0 -18px -70px;
  }

  .rorc-portrait img {
    width: 100%;
    object-position: 50% 32%;
    mask-image: linear-gradient(180deg, #000 55%, transparent 98%);
    -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent 98%);
  }
}

@media (max-width: 720px) {
  .rorc-stage.is-mapped {
    padding: 14px 12px 16px;
  }

  .rorc-stage.is-mapped .rorc-portrait {
    display: none;
  }

  .rorc-mapbtn {
    margin-left: 12px;
  }

  .rorc-stage {
    padding: 0 12px 16px;
  }

  .rorc-portrait {
    height: 250px;
    margin: 0 -12px -60px;
  }

  .rorc-gestures {
    grid-template-columns: minmax(0, 1fr);
  }

  .rorc-leave {
    justify-self: stretch;
  }

  .rorc-cards {
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 8px;
  }
}
</style>
