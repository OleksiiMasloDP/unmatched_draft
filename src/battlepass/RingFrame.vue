<template>
  <span class="rf" :style="{ width: `${size}px`, height: `${size}px` }">
    <canvas ref="canvas" class="rf-canvas"></canvas>
    <img :src="image" alt="" class="rf-img" :style="imageStyle" />
  </span>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { attachShader } from "./ringShaders.js";
import { drawCrystal, drawInk } from "./ringCanvas.js";
import { ringDefs } from "./rings.js";

const props = defineProps({
  ring: { type: String, required: true },
  size: { type: Number, default: 140 },
  image: { type: String, required: true },
});

const canvas = ref(null);
let stop = () => {};

const imageStyle = computed(() => {
  const side = Math.round(props.size * 0.74);
  return { width: `${side}px`, height: `${side}px` };
});

const start = () => {
  stop();
  const element = canvas.value;
  if (!element) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  element.width = Math.round(props.size * scale);
  element.height = element.width;
  const def = ringDefs[props.ring];
  if (!def) return;
  if (def.kind === "shader") stop = attachShader(element, def.shader);
  else if (def.kind === "crystal") stop = drawCrystal(element, def);
  else if (def.kind === "ink") stop = drawInk(element, def);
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
}
.rf-img {
  position: relative;
  object-fit: cover;
  border-radius: 50%;
}
</style>
