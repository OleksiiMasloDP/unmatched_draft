<template>
  <div class="rl container">
    <h1 class="page-main-title">{{ t("rexLooksTitle") }}</h1>
    <p class="rl-note">{{ t("rexLooksNote") }}</p>

    <div class="rl-list">
      <button
        v-for="(id, index) in variants"
        :key="id"
        type="button"
        class="rl-card"
        :class="{ 'is-on': id === variant }"
        :aria-pressed="id === variant"
        @click="variant = id"
      >
        <svg :viewBox="thumbBox">
          <image :href="map.image" :width="map.width" :height="map.height" />
          <RexFigure
            v-bind="thumb"
            :radius="map.radius"
            :variant="id"
            :owner="owner"
            :size="size"
            :hp="27"
          />
        </svg>
        <strong>{{ index + 1 }}. {{ t("rexLook_" + id) }}</strong>
        <span>{{ t("rexLookNote_" + id) }}</span>
      </button>
    </div>

    <div class="rl-tools">
      <label>
        {{ t("rexLooksMap") }}
        <select v-model="mapId" class="form-select form-select-sm">
          <option v-for="item in gameMaps" :key="item.id" :value="item.id">
            {{ item.name }}
          </option>
        </select>
      </label>
      <label>
        {{ t("rexLooksSize") }} {{ Math.round(size * 100) }}%
        <input
          v-model.number="size"
          type="range"
          class="form-range"
          min="0.7"
          max="1.4"
          step="0.05"
        />
      </label>
      <button
        type="button"
        class="btn btn-sm btn-outline-light"
        @click="[head, tail] = [tail, head]"
      >
        {{ t("rexLooksTurn") }}
      </button>
      <button
        type="button"
        class="btn btn-sm btn-outline-light"
        @click="owner = owner === 'p1' ? 'p2' : 'p1'"
      >
        {{ t("rexLooksColor") }}
      </button>
    </div>

    <svg class="rl-map" :viewBox="`0 0 ${map.width} ${map.height}`">
      <image :href="map.image" :width="map.width" :height="map.height" />
      <circle
        v-for="space in map.spaces"
        :key="space.id"
        class="rl-space"
        :class="{ 'is-near': near.includes(space.id) }"
        :cx="space.x"
        :cy="space.y"
        :r="map.radius"
        @click="go(space.id)"
      />
      <g v-if="rival" class="rl-rival">
        <image
          :href="rivalArt"
          :x="rival.x - 38"
          :y="rival.y - 38"
          width="76"
          height="76"
          clip-path="circle(38px)"
        />
        <circle :cx="rival.x" :cy="rival.y" r="38" />
      </g>
      <RexFigure
        :head="byId.get(head)"
        :tail="byId.get(tail)"
        :radius="map.radius"
        :variant="variant"
        :owner="owner"
        :size="size"
        :hp="27"
      />
    </svg>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import { gameMaps } from "../../gameMaps";
import RexFigure from "../RexFigure.vue";

const { t } = useDraftState();

const variants = ["live", "token", "stand", "base", "flat"];
const rivalArt = `${import.meta.env.BASE_URL}images/medusa.webp`;
const variant = ref("token");
const owner = ref("p1");
const size = ref(1);
const mapId = ref("azuchi-castle");
const map = computed(() => gameMaps.find((item) => item.id === mapId.value));
const byId = computed(
  () => new Map(map.value.spaces.map((space) => [space.id, space])),
);

const bestPair = () => {
  const { width, height, spaces } = map.value;
  let best = null;
  for (const a of spaces) {
    for (const id of a.links) {
      const b = byId.value.get(id);
      const x = Math.abs(a.x - b.x);
      const y = Math.abs(a.y - b.y);
      const gap = Math.hypot(a.x + b.x - width, a.y + b.y - height) / 2;
      const cost = gap + y * 2 + Math.abs(x - 175) + (b.x < a.x ? 60 : 0);
      if (!best || cost < best.cost) best = { cost, pair: [a.id, id] };
    }
  }
  return best.pair;
};

const head = ref(null);
const tail = ref(null);
const thumbPair = ref([]);
const reset = () => {
  thumbPair.value = bestPair();
  [head.value, tail.value] = thumbPair.value;
};
reset();
watch(mapId, reset, { flush: "sync" });

const thumb = computed(() => ({
  head: byId.value.get(thumbPair.value[0]),
  tail: byId.value.get(thumbPair.value[1]),
}));
const thumbBox = computed(() => {
  const { head: a, tail: b } = thumb.value;
  return `${(a.x + b.x) / 2 - 215} ${(a.y + b.y) / 2 - 160} 430 270`;
});

const links = (id) => byId.value.get(id).links;
const near = computed(() =>
  [...links(head.value), ...links(tail.value)].filter(
    (id) => id !== head.value && id !== tail.value,
  ),
);
const rival = computed(() => {
  const spot = links(tail.value).find(
    (id) => id !== head.value && !links(head.value).includes(id),
  );
  return spot ? byId.value.get(spot) : null;
});

const go = (id) => {
  if (id === head.value || id === tail.value) {
    [head.value, tail.value] = [tail.value, head.value];
    return;
  }
  if (links(head.value).includes(id)) tail.value = head.value;
  else if (!links(tail.value).includes(id)) tail.value = links(id)[0];
  head.value = id;
};
</script>

<style scoped>
.rl {
  padding-block: 24px 48px;
}

.rl-note {
  max-width: 70ch;
  margin-bottom: 20px;
  opacity: 0.8;
}

.rl-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(44%, 230px), 1fr));
  gap: 14px;
}

.rl-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 8px 12px;
  border: 2px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  color: inherit;
  text-align: left;
}

.rl-card svg {
  width: 100%;
  border-radius: 8px;
}

.rl-card span {
  font-size: 0.86rem;
  opacity: 0.75;
}

.rl-card:hover {
  border-color: rgba(255, 255, 255, 0.4);
}

.rl-card.is-on {
  border-color: #ffcf4d;
}

.rl-card:focus-visible {
  outline: 3px solid #ffcf4d;
  outline-offset: 2px;
}

.rl-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 14px;
  margin: 22px 0 12px;
}

.rl-tools label {
  display: grid;
  gap: 4px;
  min-width: 180px;
}

.rl-map {
  display: block;
  width: 100%;
  border-radius: 12px;
}

.rl-space {
  fill: transparent;
  cursor: pointer;
}

.rl-space.is-near {
  stroke: #17b890;
  stroke-width: 6;
  stroke-dasharray: 16 9;
}

.rl-rival circle {
  fill: none;
  stroke: #fff;
  stroke-width: 5;
}

.rl-rival {
  pointer-events: none;
}
</style>
