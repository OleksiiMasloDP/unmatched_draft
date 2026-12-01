<template>
  <div ref="host" class="lfx"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { libFrameDefs } from "../profile/libFrames/index.js";

const loaders = {
  p5: () => import("../profile/libFrames/p5Frame.js"),
  paper: () => import("../profile/libFrames/paperFrame.js"),
  rough: () => import("../profile/libFrames/roughFrame.js"),
};

const props = defineProps({
  lib: { type: String, required: true },
  motion: { type: Boolean, default: true },
});

const host = ref(null);
let inst = null;
let token = 0;
let shown = true;
let observer = null;

const unmount = () => {
  token++;
  const old = inst;
  inst = null;
  if (!old) return;
  try {
    old.destroy();
  } catch {
    if (host.value) host.value.replaceChildren();
  }
};

const mount = async () => {
  unmount();
  const current = token;
  const def = libFrameDefs[props.lib];
  if (!def || !host.value) return;
  const mod = await loaders[def.kind]();
  if (current !== token || !host.value) return;
  host.value.replaceChildren();
  const made = await mod.default(host.value, def);
  if (current !== token) {
    made.destroy();
    return;
  }
  inst = made;
  inst.set({ shown, motion: props.motion });
};

onMounted(() => {
  mount();
  observer = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    if (inst) inst.set({ shown });
  });
  observer.observe(host.value);
});
watch(() => props.lib, mount);
watch(
  () => props.motion,
  (motion) => inst && inst.set({ motion }),
);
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
