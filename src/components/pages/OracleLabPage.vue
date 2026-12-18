<template>
  <div class="olab container">
    <h1 class="page-main-title">{{ t("oracleLabTitle") }}</h1>
    <p class="olab-note">{{ t("oracleLabNote") }}</p>

    <div class="olab-tools">
      <section>
        <h2>{{ t("oracleLabEffects") }}</h2>
        <div class="olab-hands">
          <button
            v-for="id in ids"
            :key="id"
            type="button"
            :class="'k-' + gestures[id].kind"
            @click="playEffect(id)"
          >
            <i :style="{ '--art': `url(${art(id)})` }" />
            {{ t("oracle_" + id) }}
          </button>
        </div>
      </section>
      <section>
        <h2>{{ t("oracleLabFates") }}</h2>
        <div class="olab-row">
          <button
            v-for="item in outcomes"
            :key="item.id + item.kept"
            type="button"
            class="btn btn-sm"
            :class="item.kept ? 'btn-outline-success' : 'btn-outline-danger'"
            @click="sandboxFate(item.id, item.kept)"
          >
            {{
              t(item.kept ? "oracleLabKept" : "oracleLabBroken").replace(
                "{name}",
                t("oracle_" + item.id),
              )
            }}
          </button>
        </div>
        <div class="olab-row">
          <button
            type="button"
            class="btn btn-sm btn-outline-light"
            @click="newMap"
          >
            {{ t("oracleLabNewMap") }}
          </button>
          <label>
            <input v-model="all" type="checkbox" />
            {{ t("oracleLabAll") }}
          </label>
        </div>
      </section>
    </div>

    <div v-if="run.phase === 'map'" class="olab-stage">
      <RogueOmens :pending="mapFx?.id" />
      <RogueMap
        :map="run.map"
        :pos="run.pos"
        :reachable="reachable()"
        :targets="targets"
        :labels="labels"
        :hero-image="heroImage"
        :fx="mapFx"
        @fx-done="clearMapFx"
        @enter="callOracle"
      />
    </div>
    <RogueOracle
      v-else-if="run.phase === 'oracle' && run.oracle"
      class="olab-stage"
      :labels="labels"
      :hero-image="heroImage"
    />
    <RogueFate
      v-else-if="run.phase === 'fate' && run.fates.length"
      class="olab-stage"
    />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import { useRogue } from "../../composables/useRogue";
import { getHero } from "../../gameDecks";
import { gestures } from "../../rogue/oracle.js";
import { nodeTypes } from "../../rogueNodeTypes.js";
import RogueFate from "../RogueFate.vue";
import RogueMap from "../RogueMap.vue";
import RogueOmens from "../RogueOmens.vue";
import RogueOracle from "../RogueOracle.vue";

const HERO = "medusa";

const { t } = useDraftState();
const {
  run,
  mapFx,
  clearMapFx,
  reachable,
  openSandbox,
  closeSandbox,
  sandboxOracle,
  sandboxFate,
  gestureState,
  gestureTargets,
  chooseGesture,
  pickGestureNode,
  keepForeseen,
  giveCard,
  takeGift,
} = useRogue();

const ids = Object.keys(gestures);
const all = ref(true);
const outcomes = ["tears", "flame"].flatMap((id) => [
  { id, kept: true },
  { id, kept: false },
]);
const url = (path) => `${import.meta.env.BASE_URL}${path}`;
const art = (id) => url(`images/rogue/oracle/${id}.webp`);
const heroImage = url(getHero(HERO).image);
const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);
const labels = computed(() => ({
  ...Object.fromEntries(
    Object.keys(nodeTypes).map((type) => [
      type,
      t("rogueNode" + capitalize(type)),
    ]),
  ),
  ...Object.fromEntries(
    ["forest", "mountains", "ruins", "citadel"].map((zone) => [
      zone,
      t("rogueZone" + capitalize(zone)),
    ]),
  ),
}));
const targets = computed(() =>
  run.map
    .flat()
    .filter((node) => node.type !== "boss")
    .map((node) => node.id),
);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const newMap = () => openSandbox(HERO);
const callOracle = (id) => sandboxOracle(id, all.value ? ids : null);

function playEffect(id) {
  clearMapFx();
  let node = run.pos;
  for (let i = 0; i < 80; i += 1) {
    if (node) sandboxOracle(node, [id]);
    if (node && gestureState(id) === "open") break;
    newMap();
    node = pick(run.map.flat().filter((item) => item.type === "oracle")).id;
  }
  chooseGesture(id);
  if (id === "foe") keepForeseen();
  else if (id === "sacrifice") {
    giveCard(pick(run.deck));
    takeGift(pick(run.oracle.options));
  } else {
    while (run.oracle?.active) {
      const { first } = run.oracle;
      pickGestureNode(pick(gestureTargets().filter((item) => item !== first)));
    }
  }
}

newMap();
onBeforeUnmount(closeSandbox);
</script>

<style scoped>
.olab {
  max-width: 1560px;
  padding: 2rem 1rem 4rem;
}

.olab-note {
  color: var(--text-dim);
}

.olab-tools {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 24px;
  margin: 18px 0 24px;
}

.olab-tools h2 {
  margin: 0 0 10px;
  font-size: 1rem;
  font-weight: 800;
}

.olab-hands {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.olab-hands button {
  --tone: #4fe3a0;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 52px;
  padding: 4px 10px;
  border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
  border-radius: 10px;
  background: #07120d;
  color: #f6fff0;
  font-weight: 700;
  text-align: left;
}

.olab-hands button:hover {
  border-color: var(--tone);
}

.olab-hands .k-vision {
  --tone: #ffe45c;
}

.olab-hands .k-prophecy {
  --tone: #ff8a9c;
}

.olab-hands .k-deal {
  --tone: #7fd8ff;
}

.olab-hands i {
  flex: none;
  width: 40px;
  height: 40px;
  background: var(--tone);
  mask: var(--art) center / contain no-repeat;
  -webkit-mask: var(--art) center / contain no-repeat;
}

.olab-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.olab-row label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 900px) {
  .olab-tools {
    grid-template-columns: minmax(0, 1fr);
  }

  .olab-hands {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
