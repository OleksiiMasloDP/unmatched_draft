<template>
  <span class="rf" :style="{ width: `${size}px`, height: `${size}px` }">
    <img :src="image" alt="" class="rf-img" :style="imageStyle" />
    <canvas ref="canvas" class="rf-canvas"></canvas>
  </span>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { attachRing } from "./ringRenderer.js";
import { ringDefs } from "./rings.js";

const props = defineProps({
  ring: { type: String, required: true },
  size: { type: Number, default: 140 },
  image: { type: String, required: true },
});

const canvas = ref(null);
let stop = () => {};

const imageStyle = computed(() => {
  const side = Math.round(props.size * (ringDefs[props.ring]?.avatar || 0.8));
  return { width: `${side}px`, height: `${side}px` };
});

const start = () => {
  stop();
  const element = canvas.value;
  if (!element) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  element.width = Math.round(props.size * scale);
  element.height = element.width;
  stop = attachRing(element, ringDefs[props.ring]);
};

onMounted(start);
watch(() => [props.ring, props.size], start);
onBeforeUnmount(() => stop());
</script>

<style scoped>
.rf {
  position: relative;
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
}
.rf-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.rf-img {
  object-fit: cover;
  border-radius: 50%;
}
</style>
