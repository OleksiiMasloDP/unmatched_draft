<template>
  <div ref="host" class="lfx" :style="maskStyle"></div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { libFrameDefs, libFrameLoaders } from "../profile/libFrames/index.js";
import { ringMask } from "../profile/libFrames/shape.js";

const props = defineProps({ lib: { type: String, required: true } });

const host = ref(null);
let destroy = null;
let token = 0;

const maskStyle = computed(() => {
  const def = libFrameDefs[props.lib];
  if (!def || !def.ring) return {};
  const mask = ringMask(def.pad);
  return { maskImage: mask, WebkitMaskImage: mask };
});

const unmount = () => {
  token++;
  if (destroy) destroy();
  destroy = null;
};

const mount = async () => {
  unmount();
  const current = token;
  const loader = libFrameLoaders[props.lib];
  if (!loader || !host.value) return;
  const mod = await loader();
  if (current !== token || !host.value) return;
  const result = await mod.default(host.value);
  if (current !== token) {
    if (result) result();
    return;
  }
  destroy = result;
};

onMounted(mount);
watch(() => props.lib, mount);
onBeforeUnmount(unmount);
</script>

<style scoped>
.lfx {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  border-radius: 16px;
  overflow: hidden;
  -webkit-mask-size: 100% 100%;
  mask-size: 100% 100%;
}

.lfx :deep(canvas),
.lfx :deep(svg) {
  display: block;
}
</style>
