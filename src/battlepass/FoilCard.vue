<template>
  <div
    class="fc"
    :class="foil"
    :style="{ width: `${size}px` }"
    @pointermove="tilt"
    @pointerleave="untilt"
  >
    <img :src="image" alt="" class="fc-img" />
    <span class="fc-shine"></span>
    <span class="fc-glare"></span>
  </div>
</template>

<script setup>
defineProps({
  image: { type: String, required: true },
  foil: { type: String, required: true },
  size: { type: Number, default: 200 },
});

const tilt = (event) => {
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  const style = event.currentTarget.style;
  style.setProperty("--mx", `${x * 100}%`);
  style.setProperty("--my", `${y * 100}%`);
  style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
  style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
};
const untilt = (event) => {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
};
</script>

<style scoped>
.fc {
  --mx: 50%;
  --my: 50%;
  --rx: 0deg;
  --ry: 0deg;
  --edge: rgba(255, 255, 255, 0.2);
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  transform: perspective(700px) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 0.25s;
  box-shadow:
    0 0 0 2px var(--edge),
    0 14px 34px rgba(0, 0, 0, 0.55);
  touch-action: none;
}
.fc-img {
  display: block;
  width: 100%;
}
.fc-shine,
.fc-glare {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.fc-shine {
  background-size: 300% 300%;
  animation: fc-sweep 9s linear infinite;
  opacity: 0.75;
}
.fc-glare {
  background: radial-gradient(
    circle at var(--mx) var(--my),
    rgba(255, 255, 255, 0.32),
    transparent 45%
  );
  mix-blend-mode: soft-light;
}
@keyframes fc-sweep {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 300% 50%;
  }
}
.foil-gold {
  --edge: rgba(251, 191, 36, 0.65);
}
.foil-gold .fc-shine {
  background-image: linear-gradient(
    120deg,
    transparent 32%,
    rgba(255, 215, 120, 0.45) 45%,
    rgba(255, 250, 220, 0.65) 50%,
    rgba(255, 200, 90, 0.45) 55%,
    transparent 68%
  );
  mix-blend-mode: overlay;
}
.foil-holo {
  --edge: rgba(216, 180, 254, 0.6);
}
.foil-holo .fc-shine {
  background-image: linear-gradient(
    115deg,
    transparent 20%,
    rgba(255, 0, 128, 0.25) 30%,
    rgba(255, 200, 0, 0.25) 40%,
    rgba(0, 255, 170, 0.25) 50%,
    rgba(0, 160, 255, 0.25) 60%,
    rgba(170, 0, 255, 0.25) 70%,
    transparent 80%
  );
  background-size: 250% 250%;
  mix-blend-mode: color-dodge;
  animation-duration: 11s;
}
.foil-crimson {
  --edge: rgba(248, 113, 113, 0.65);
}
.foil-crimson .fc-shine {
  background-image: linear-gradient(
    120deg,
    transparent 28%,
    rgba(248, 113, 113, 0.45) 42%,
    rgba(254, 226, 226, 0.6) 50%,
    rgba(220, 38, 38, 0.45) 58%,
    transparent 72%
  );
  mix-blend-mode: overlay;
}
</style>
