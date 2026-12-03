<template>
  <span
    class="app-icon"
    :style="{
      width: size,
      height: size,
      maskImage: mask,
      WebkitMaskImage: mask,
    }"
    aria-hidden="true"
  ></span>
</template>

<script setup>
import { computed } from "vue";
import { appIcons } from "../appIcons";

const props = defineProps({
  name: { type: String, required: true },
  size: { type: String, default: "1.1em" },
});

const mask = computed(() => {
  const body = appIcons[props.name] || "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
});
</script>

<style scoped>
.app-icon {
  display: inline-block;
  flex: none;
  vertical-align: -0.15em;
  background: currentColor;
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
}
</style>
