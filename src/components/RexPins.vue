<template>
  <g class="rex-pins">
    <g
      v-for="pin in pins"
      :key="pin.id"
      :transform="`translate(${pin.x} ${pin.y}) scale(${radius / 62})`"
    >
      <title>{{ t("rexPinNote") }}</title>
      <circle r="23" />
      <path
        d="M0 15C-8 15 -10 8 -6 3C-11 0 -15 -5 -14 -12C-9 -9 -6 -5 -4 -1C-5 -8 -3 -13 0 -18C3 -13 5 -8 4 -1C6 -5 9 -9 14 -12C15 -5 11 0 6 3C10 8 8 15 0 15Z"
      />
    </g>
  </g>
</template>

<script setup>
import { useDraftState } from "../composables/useDraftState";

defineProps({
  pins: { type: Array, required: true },
  radius: { type: Number, default: 62 },
});

const { t } = useDraftState();
</script>

<style scoped>
.rex-pins circle {
  fill: #1a1208;
  stroke: #ff7a1a;
  stroke-width: 6;
}

.rex-pins path {
  fill: #ffb347;
}
</style>
