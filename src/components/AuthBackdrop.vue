<template>
  <div class="bd" aria-hidden="true">
    <div class="v4-wall">
      <img
        v-for="(src, index) in mosaic"
        :key="index"
        :src="src"
        alt=""
        :style="{ '--i': index }"
      />
    </div>
    <div class="bd-shade"></div>
  </div>
</template>

<script setup>
import { pick, portraitUrls } from "./authAssets";

const mosaic = pick(portraitUrls, 30, 0);
</script>

<style scoped>
.bd {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 0%, #1b2a55, transparent 60%), #070b18;
}

.bd img {
  display: block;
  user-select: none;
}

.bd-shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    ellipse at center,
    transparent 30%,
    rgba(7, 11, 24, 0.82)
  );
}

.v4-wall {
  position: absolute;
  inset: -15%;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 10px;
  transform: rotate(-6deg);
  animation: v4-pan 60s ease-in-out infinite alternate;
}

.v4-wall img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 14px;
  opacity: 0.35;
  animation: v4-glow 9s ease-in-out infinite;
  animation-delay: calc(var(--i) * -0.7s);
}

@keyframes v4-glow {
  50% {
    opacity: 0.75;
    transform: scale(1.04);
  }
}

@keyframes v4-pan {
  to {
    transform: rotate(-6deg) translate(-4%, -6%) scale(1.1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bd * {
    animation: none !important;
  }
}
</style>
