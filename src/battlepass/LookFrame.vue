<template>
  <span v-if="ring && image" class="lf" :style="box">
    <RingFrame :ring="ring" :size="outer" :image="image" />
  </span>
  <slot v-else />
</template>

<script setup>
import { computed, defineAsyncComponent } from "vue";
import { lookFor } from "./cosmetics.js";
import { ringDefs } from "./rings.js";

const RingFrame = defineAsyncComponent(() => import("./RingFrame.vue"));

const props = defineProps({
  uid: { type: String, default: "" },
  image: { type: String, default: "" },
  size: { type: Number, default: 40 },
});

const outer = computed(() =>
  Math.round(props.size / (ringDefs[ring.value]?.avatar || 0.8)),
);
const box = computed(() => {
  const pad = (props.size - outer.value) / 2;
  return {
    width: `${props.size}px`,
    height: `${props.size}px`,
    "--pad": `${pad}px`,
  };
});

const ring = computed(() => {
  const id = lookFor(props.uid)?.frame;
  return id && ringDefs[id] ? id : "";
});
</script>

<style scoped>
.lf {
  position: relative;
  display: inline-block;
  flex: none;
}
.lf > :deep(.rf) {
  position: absolute;
  left: var(--pad);
  top: var(--pad);
}
</style>
