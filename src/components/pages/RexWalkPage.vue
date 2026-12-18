<template>
  <div class="rw container">
    <h1 class="page-main-title">{{ t("rexWalkTitle") }}</h1>
    <p class="rw-note" aria-live="polite">
      {{
        t(target ? "rexWalkStay" : crossing ? "rexWalkCross" : "rexWalkNote")
      }}
    </p>
    <p class="rw-note is-pin">{{ t("rexPinNote") }}</p>

    <div class="rw-tools">
      <label>
        {{ t("rexWalkMap") }}
        <select v-model="mapId" class="form-select form-select-sm">
          <option v-for="item in gameMaps" :key="item.id" :value="item.id">
            {{ item.name }}
          </option>
        </select>
      </label>
      <button
        type="button"
        class="btn btn-outline-light"
        :disabled="!tail"
        @click="swap"
      >
        {{ t("rexWalkTurn") }}
      </button>
    </div>

    <svg class="rw-map" :viewBox="`0 0 ${map.width} ${map.height}`">
      <image :href="map.image" :width="map.width" :height="map.height" />
      <circle
        v-for="space in map.spaces"
        :key="space.id"
        class="rw-space"
        :class="{
          'is-near': marked.includes(space.id),
          'is-target': space.id === target,
        }"
        :cx="space.x"
        :cy="space.y"
        :r="map.radius + 3"
        @click="go(space.id)"
      />
      <RexPins :pins="pins" :radius="map.radius" />
      <RexFigure
        :head="byId.get(head)"
        :tail="byId.get(tail)"
        :radius="map.radius"
        :hp="27"
      />
    </svg>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import { gameMaps } from "../../gameMaps";
import { isPinnedLink, pinSpots } from "../../rexPins";
import RexFigure from "../RexFigure.vue";
import RexPins from "../RexPins.vue";

const { t } = useDraftState();

const mapId = ref("globe-theatre");
const map = computed(() => gameMaps.find((item) => item.id === mapId.value));
const byId = computed(
  () => new Map(map.value.spaces.map((space) => [space.id, space])),
);
const links = (id) => byId.value.get(id).links;

const pinned = (a, b) => isPinnedLink(map.value.id, a, b);
const pins = computed(() => pinSpots(map.value));
const bodyLinks = (id) => links(id).filter((next) => !pinned(id, next));

const head = ref(null);
const tail = ref(null);
const target = ref(null);

const reset = () => {
  const { width, height, spaces } = map.value;
  const middle = (space) =>
    Math.hypot(space.x - width / 2, space.y - height / 2);
  const start = [...spaces].sort((a, b) => middle(a) - middle(b))[0];
  head.value = start.id;
  tail.value = bodyLinks(start.id)[0] || null;
  target.value = null;
};
reset();
watch(mapId, reset, { flush: "sync" });

const crossing = computed(
  () => Boolean(tail.value) && pinned(head.value, tail.value),
);
const ends = computed(() => [head.value, tail.value].filter(Boolean));
const marked = computed(() =>
  target.value
    ? ends.value
    : ends.value.flatMap(links).filter((id) => !ends.value.includes(id)),
);

const move = (id, from) => {
  head.value = id;
  tail.value = from || null;
  target.value = null;
};
const swap = () => move(tail.value, head.value);

const go = (id) => {
  if (ends.value.includes(id)) {
    if (target.value) move(target.value, id);
    else if (tail.value) swap();
    return;
  }
  const from = ends.value.filter((end) => links(end).includes(id));
  if (from.length > 1) target.value = id;
  else move(id, from[0] || bodyLinks(id)[0]);
};
</script>

<style scoped>
.rw {
  padding-block: 24px 48px;
}

.rw-note {
  max-width: 70ch;
  min-height: 3em;
  opacity: 0.85;
}

.rw-note.is-pin {
  min-height: 0;
  padding-left: 12px;
  border-left: 3px solid #ff7a1a;
}

.rw-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 14px;
  margin-bottom: 14px;
}

.rw-tools label {
  display: grid;
  gap: 4px;
  min-width: 200px;
}

.rw-map {
  display: block;
  width: 100%;
  border-radius: 12px;
}

.rw-space {
  fill: transparent;
  cursor: pointer;
}

.rw-space.is-near {
  stroke: #17b890;
  stroke-width: 7;
  stroke-dasharray: 16 9;
}

.rw-space.is-target {
  stroke: #ffcf4d;
  stroke-width: 8;
}
</style>
