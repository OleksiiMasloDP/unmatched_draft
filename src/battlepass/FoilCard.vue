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
    <span v-if="foil === 'foil-galaxy'" class="fc-stars"></span>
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
  transition: transform 0.15s;
  box-shadow:
    0 0 0 2px var(--edge),
    0 10px 30px rgba(0, 0, 0, 0.5);
  touch-action: none;
}
.fc-img {
  display: block;
  width: 100%;
}
.fc-shine,
.fc-glare,
.fc-stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.fc-shine {
  background-size: 300% 300%;
  animation: fc-sweep 3.5s linear infinite;
}
.fc-glare {
  background: radial-gradient(
    circle at var(--mx) var(--my),
    rgba(255, 255, 255, 0.45),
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
  --edge: rgba(251, 191, 36, 0.75);
}
.foil-gold .fc-shine {
  background-image: linear-gradient(
    120deg,
    transparent 30%,
    rgba(255, 215, 120, 0.55) 45%,
    rgba(255, 250, 220, 0.8) 50%,
    rgba(255, 200, 90, 0.55) 55%,
    transparent 70%
  );
  mix-blend-mode: overlay;
  animation-duration: 3s;
}
.foil-silver {
  --edge: rgba(226, 232, 240, 0.8);
}
.foil-silver .fc-shine {
  background-image: linear-gradient(
    120deg,
    transparent 30%,
    rgba(203, 213, 225, 0.6) 44%,
    rgba(255, 255, 255, 0.95) 50%,
    rgba(148, 163, 184, 0.6) 56%,
    transparent 70%
  );
  mix-blend-mode: overlay;
  animation-duration: 2.6s;
}
.foil-silver .fc-img {
  filter: saturate(0.75) contrast(1.05);
}
.foil-holo {
  --edge: rgba(216, 180, 254, 0.7);
}
.foil-holo .fc-shine {
  background-image: linear-gradient(
    115deg,
    transparent 20%,
    rgba(255, 0, 128, 0.35) 30%,
    rgba(255, 200, 0, 0.35) 40%,
    rgba(0, 255, 170, 0.35) 50%,
    rgba(0, 160, 255, 0.35) 60%,
    rgba(170, 0, 255, 0.35) 70%,
    transparent 80%
  );
  background-size: 250% 250%;
  mix-blend-mode: color-dodge;
  animation-duration: 4s;
}
.foil-prism {
  --edge: rgba(244, 114, 182, 0.7);
}
.foil-prism .fc-shine {
  background-image:
    repeating-linear-gradient(
      115deg,
      rgba(244, 114, 182, 0.35) 0 6%,
      rgba(250, 204, 21, 0.35) 6% 12%,
      rgba(74, 222, 128, 0.35) 12% 18%,
      rgba(56, 189, 248, 0.35) 18% 24%,
      rgba(167, 139, 250, 0.35) 24% 30%
    ),
    repeating-linear-gradient(
      25deg,
      rgba(255, 255, 255, 0.18) 0 2%,
      transparent 2% 7%
    );
  background-size:
    200% 200%,
    100% 100%;
  mix-blend-mode: color-dodge;
  animation-duration: 6s;
}
.foil-galaxy {
  --edge: rgba(167, 139, 250, 0.75);
}
.foil-galaxy .fc-shine {
  background-image: linear-gradient(
    120deg,
    rgba(30, 27, 75, 0.5),
    rgba(124, 58, 237, 0.45),
    rgba(14, 165, 233, 0.4),
    rgba(236, 72, 153, 0.4),
    rgba(30, 27, 75, 0.5)
  );
  mix-blend-mode: color-dodge;
  animation-duration: 8s;
}
.fc-stars {
  background-image:
    radial-gradient(1.5px 1.5px at 12% 18%, #fff, transparent),
    radial-gradient(1px 1px at 33% 72%, #fff, transparent),
    radial-gradient(2px 2px at 58% 34%, #fde68a, transparent),
    radial-gradient(1px 1px at 76% 82%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 88% 12%, #c4b5fd, transparent),
    radial-gradient(1px 1px at 22% 50%, #fff, transparent),
    radial-gradient(2px 2px at 45% 90%, #fff, transparent),
    radial-gradient(1px 1px at 68% 58%, #a5f3fc, transparent);
  animation: fc-twinkle 2.2s ease-in-out infinite;
}
@keyframes fc-twinkle {
  50% {
    opacity: 0.35;
  }
}
.foil-frost {
  --edge: rgba(125, 211, 252, 0.75);
}
.foil-frost .fc-shine {
  background-image: linear-gradient(
    120deg,
    transparent 25%,
    rgba(186, 230, 253, 0.6) 42%,
    rgba(255, 255, 255, 0.85) 50%,
    rgba(125, 211, 252, 0.6) 58%,
    transparent 75%
  );
  mix-blend-mode: screen;
}
.foil-emerald {
  --edge: rgba(52, 211, 153, 0.75);
}
.foil-emerald .fc-shine {
  background-image: linear-gradient(
    120deg,
    transparent 25%,
    rgba(52, 211, 153, 0.55) 42%,
    rgba(236, 253, 245, 0.8) 50%,
    rgba(16, 185, 129, 0.55) 58%,
    transparent 75%
  );
  mix-blend-mode: overlay;
}
.foil-crimson {
  --edge: rgba(248, 113, 113, 0.75);
}
.foil-crimson .fc-shine {
  background-image: linear-gradient(
    120deg,
    transparent 25%,
    rgba(248, 113, 113, 0.6) 42%,
    rgba(254, 226, 226, 0.8) 50%,
    rgba(220, 38, 38, 0.6) 58%,
    transparent 75%
  );
  mix-blend-mode: overlay;
}
.foil-storm {
  --edge: rgba(147, 197, 253, 0.8);
}
.foil-storm .fc-shine {
  background-image:
    linear-gradient(
      100deg,
      transparent 40%,
      rgba(191, 219, 254, 0.9) 48%,
      transparent 52%
    ),
    linear-gradient(
      120deg,
      transparent 20%,
      rgba(99, 102, 241, 0.45) 50%,
      transparent 80%
    );
  background-size:
    300% 300%,
    250% 250%;
  mix-blend-mode: screen;
  animation-duration: 1.6s;
}
</style>
