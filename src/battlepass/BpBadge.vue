<template>
  <span
    class="bb"
    :style="{ width: `${size}px`, height: `${size * 1.1}px`, '--tone': tone }"
  >
    <span
      class="bb-ico"
      :style="{ maskImage: mask, WebkitMaskImage: mask }"
    ></span>
  </span>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  body: { type: String, required: true },
  tone: { type: String, default: "#fbbf24" },
  size: { type: Number, default: 48 },
});

const mask = computed(() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${props.body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
});
</script>

<style scoped>
.bb {
  position: relative;
  display: inline-grid;
  place-items: center;
  flex: none;
  background: linear-gradient(
    160deg,
    color-mix(in srgb, var(--tone) 85%, #fff),
    color-mix(in srgb, var(--tone) 55%, #000)
  );
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
}
.bb::before {
  position: absolute;
  inset: 2px;
  content: "";
  background: radial-gradient(circle at 50% 30%, #252b45, #0b0e1a 75%);
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
}
.bb-ico {
  position: relative;
  width: 58%;
  height: 58%;
  background: linear-gradient(
    170deg,
    #fff 10%,
    var(--tone) 60%,
    color-mix(in srgb, var(--tone) 60%, #000)
  );
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
  filter: drop-shadow(0 0 6px color-mix(in srgb, var(--tone) 60%, transparent));
}
</style>
