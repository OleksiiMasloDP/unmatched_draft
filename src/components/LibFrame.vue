<template>
  <div ref="host" class="lfx"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { libFrameDefs } from "../profile/libFrames/index.js";

const loaders = {
  three: () => import("../profile/libFrames/threeFrame.js"),
  rough: () => import("../profile/libFrames/roughFrame.js"),
};

const props = defineProps({ lib: { type: String, required: true } });

const host = ref(null);
let inst = null;
let token = 0;
let shown = true;
let observer = null;

const unmount = () => {
  token++;
  if (inst) inst.destroy();
  inst = null;
};

const mount = async () => {
  unmount();
  const current = token;
  const def = libFrameDefs[props.lib];
  if (!def || !host.value) return;
  const mod = await loaders[def.kind]();
  if (current !== token || !host.value) return;
  inst = mod.default(host.value, def);
  inst.visible(shown);
};

onMounted(() => {
  mount();
  observer = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    if (inst) inst.visible(shown);
  });
  observer.observe(host.value);
});
watch(() => props.lib, mount);
onBeforeUnmount(() => {
  if (observer) observer.disconnect();
  unmount();
});
</script>

<style scoped>
.lfx {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  border-radius: 16px;
  overflow: hidden;
}

.lfx :deep(canvas) {
  display: block;
}
</style>
