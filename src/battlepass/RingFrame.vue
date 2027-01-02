<template>
  <span class="rf" :style="{ width: `${size}px`, height: `${size}px` }">
    <canvas v-if="backDef" ref="back" class="rf-canvas"></canvas>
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
const back = ref(null);
let stops = [];
const stop = () => {
  stops.forEach((end) => end());
  stops = [];
};
const backDef = computed(() => ringDefs[props.ring]?.back);

const imageStyle = computed(() => {
  const side = Math.round(props.size * (ringDefs[props.ring]?.avatar || 0.8));
  return { width: `${side}px`, height: `${side}px` };
});

const attach = (element, def) => {
  if (!element) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  element.width = Math.round(props.size * scale);
  element.height = element.width;
  stops.push(attachRing(element, def));
};

const start = () => {
  stop();
  attach(canvas.value, ringDefs[props.ring]);
  attach(back.value, backDef.value);
};

onMounted(start);
watch(() => [props.ring, props.size], start, { flush: "post" });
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
  position: relative;
  object-fit: cover;
  border-radius: 50%;
}
</style>
