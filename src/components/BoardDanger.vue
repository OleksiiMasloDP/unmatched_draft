<template>
  <g class="board-danger">
    <defs>
      <radialGradient :id="glowId">
        <stop offset="0" stop-color="#ff5a1f" stop-opacity="0.95" />
        <stop offset="0.45" stop-color="#c81d0b" stop-opacity="0.5" />
        <stop offset="1" stop-color="#5a0505" stop-opacity="0" />
      </radialGradient>
      <radialGradient :id="darkId">
        <stop offset="0" stop-color="#000" stop-opacity="0.88" />
        <stop offset="0.6" stop-color="#120303" stop-opacity="0.55" />
        <stop offset="1" stop-color="#120303" stop-opacity="0" />
      </radialGradient>
    </defs>
    <g v-for="view in views" :key="view.id">
      <circle
        :cx="view.x"
        :cy="view.y"
        :r="map.radius * 1.75"
        :fill="`url(#${glowId})`"
        :opacity="view.glow"
      />
      <circle
        :cx="view.x"
        :cy="view.y"
        :r="map.radius * 1.15"
        :fill="`url(#${darkId})`"
        :opacity="view.dark"
      />
      <g v-for="(bolt, i) in view.bolts" :key="i" :opacity="bolt.opacity">
        <path :d="bolt.d" class="bolt-haze" :stroke-width="bolt.w * 4.2" />
        <path :d="bolt.d" class="bolt-edge" :stroke-width="bolt.w * 2.1" />
        <path :d="bolt.d" class="bolt-core" :stroke-width="bolt.w" />
      </g>
      <circle
        v-if="view.ring > 0"
        class="bolt-ring"
        :cx="view.x"
        :cy="view.y"
        :r="view.ringR"
        :opacity="view.ring"
        :stroke-width="2 + view.ring * 7"
      />
      <path
        v-for="(shard, i) in view.shards"
        :key="'s' + i"
        :d="shard.d"
        :opacity="shard.opacity"
        :class="i % 3 ? 'bolt-ember' : 'bolt-shard'"
      />
    </g>
  </g>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { STRIKE_AT, STRIKE_MS } from "../boardFx";

const props = defineProps({
  map: { type: Object, required: true },
  strikes: { type: Array, default: () => [] },
});
const emit = defineEmits(["done"]);

const uid = Math.random().toString(36).slice(2, 8);
const glowId = `danger-glow-${uid}`;
const darkId = `danger-dark-${uid}`;
const JAG_MS = 58;

const now = ref(0);
const born = new Map();
let frame = 0;

const calm = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const tick = (time) => {
  now.value = time;
  for (const strike of props.strikes) {
    if (!born.has(strike.id)) born.set(strike.id, time);
    if (time - born.get(strike.id) >= STRIKE_MS) {
      born.delete(strike.id);
      emit("done", strike.id);
    }
  }
  frame = props.strikes.length ? requestAnimationFrame(tick) : 0;
};

watch(
  () => props.strikes.length,
  (count) => {
    if (count && !frame) frame = requestAnimationFrame(tick);
  },
  { immediate: true },
);
onBeforeUnmount(() => cancelAnimationFrame(frame));

const noise = (seed) => {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mix = Math.imul(state ^ (state >>> 15), 1 | state);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 4294967296;
  };
};
const clamp = (value) => Math.min(1, Math.max(0, value));
const fade = (value, from, to) => clamp((value - from) / (to - from));

const jag = (points, rand, size, spikes = 0.32) => {
  const out = [];
  const twigs = [];
  points.forEach((point, i) => {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const len = Math.hypot(next.x - prev.x, next.y - prev.y) || 1;
    const side = { x: -(next.y - prev.y) / len, y: (next.x - prev.x) / len };
    const inner = i > 0 && i < points.length - 1;
    const shift = inner ? (rand() - 0.5) * 2 * size : 0;
    const spot = { x: point.x + side.x * shift, y: point.y + side.y * shift };
    out.push(spot);
    if (!inner || rand() > spikes) return;
    const reach = (rand() > 0.5 ? 1 : -1) * size * (1.1 + rand() * 1.3);
    const lean = (rand() - 0.5) * size * 1.6;
    twigs.push(
      `M${spot.x.toFixed(1)} ${spot.y.toFixed(1)}L${(
        spot.x +
        side.x * reach +
        side.y * lean
      ).toFixed(1)} ${(spot.y + side.y * reach - side.x * lean).toFixed(1)}`,
    );
  });
  return (
    out
      .map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
      .join("") + twigs.join("")
  );
};

const between = (a, b, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => ({
    x: a.x + ((b.x - a.x) * i) / steps,
    y: a.y + ((b.y - a.y) * i) / steps,
  }));

const curve = (a, mid, b) => {
  const bend = {
    x: 2 * mid.x - (a.x + b.x) / 2,
    y: 2 * mid.y - (a.y + b.y) / 2,
  };
  return (t) => ({
    x: (1 - t) ** 2 * a.x + 2 * t * (1 - t) * bend.x + t ** 2 * b.x,
    y: (1 - t) ** 2 * a.y + 2 * t * (1 - t) * bend.y + t ** 2 * b.y,
  });
};

const viewOf = (strike) => {
  const time = now.value;
  const age = Math.max(0, time - (born.get(strike.id) ?? time));
  const still = calm();
  const step = still ? 1 : Math.floor(age / JAG_MS);
  const rand = noise(strike.id * 977 + step * 131 + 7);
  const { from, to, mid, target } = strike;
  const radius = props.map.radius;
  const at = curve(from, mid, to);
  const gap = Math.min(
    0.45,
    radius / (Math.hypot(to.x - from.x, to.y - from.y) || 1),
  );
  const head = clamp(age / (STRIKE_AT * 0.85));
  const tail = fade(age, STRIKE_AT + 130, STRIKE_AT + 420);
  const line = Array.from({ length: 12 }, (_, i) =>
    at(gap + (1 - 2 * gap) * head * (i / 11)),
  );
  const bolts = [{ d: jag(line, rand, 9), w: 6.5, opacity: 1 - tail }];
  const after = age - STRIKE_AT;
  const hit = after >= 0 ? 1 - fade(after, 170, 360) : 0;
  if (hit > 0) {
    [0.5, 0.28, 0.74].forEach((part, i) => {
      const start = at(gap + (1 - 2 * gap) * part);
      const turn = rand() * Math.PI * 2;
      const end = {
        x: target.x + Math.cos(turn) * radius * 0.28 * i,
        y: target.y + Math.sin(turn) * radius * 0.28 * i,
      };
      const steps = Math.max(
        6,
        Math.round(Math.hypot(end.x - start.x, end.y - start.y) / 15),
      );
      bolts.push({
        d: jag(between(start, end, steps), rand, i ? 11 : 15, 0.4),
        w: i ? 4 : 8,
        opacity: hit * (i ? 0.85 : 1),
      });
    });
  }
  const grip = after >= 0 ? 1 - fade(after, 420, 820) : 0;
  if (grip > 0) {
    for (let i = 0; i < 4; i++) {
      const start = rand() * Math.PI * 2;
      const span = 0.9 + rand() * 0.9;
      const ring = radius * (0.62 + rand() * 0.32);
      const arc = Array.from({ length: 7 }, (_, k) => ({
        x: target.x + Math.cos(start + (span * k) / 6) * ring,
        y: target.y + Math.sin(start + (span * k) / 6) * ring,
      }));
      bolts.push({ d: jag(arc, rand, 6, 0.45), w: 3.4, opacity: grip });
    }
  }
  const blast = after >= 0 ? clamp(after / 480) : 0;
  const burst = noise(strike.id * 31 + 3);
  const shards =
    after < 0 || blast >= 1 || still
      ? []
      : Array.from({ length: 15 }, () => {
          const turn = burst() * Math.PI * 2;
          const speed = radius * (0.9 + burst() * 1.5);
          const size = 5 + burst() * 9;
          const out = radius * 0.35 + speed * (1 - (1 - blast) ** 2.4);
          const x = target.x + Math.cos(turn) * out;
          const y = target.y + Math.sin(turn) * out;
          const dx = Math.cos(turn) * size * (1.3 - blast);
          const dy = Math.sin(turn) * size * (1.3 - blast);
          return {
            d: `M${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}L${(
              x -
              dy * 0.35
            ).toFixed(1)} ${(y + dx * 0.35).toFixed(1)}L${(x - dx).toFixed(
              1,
            )} ${(y - dy).toFixed(1)}L${(x + dy * 0.35).toFixed(1)} ${(
              y -
              dx * 0.35
            ).toFixed(1)}Z`,
            opacity: 1 - blast ** 2,
          };
        });
  return {
    id: strike.id,
    x: target.x,
    y: target.y,
    bolts,
    shards,
    glow: after >= 0 ? 1 - fade(after, 60, 620) : 0,
    dark: after >= 0 ? 0.9 * (1 - fade(after, 120, 520)) : 0,
    ring: after >= 0 && !still ? (1 - blast) ** 1.4 : 0,
    ringR: radius * (0.5 + 1.25 * (1 - (1 - blast) ** 2.2)),
  };
};

const views = computed(() => props.strikes.map(viewOf));
</script>

<style scoped>
.board-danger {
  pointer-events: none;
}

.bolt-haze,
.bolt-edge,
.bolt-core {
  fill: none;
  stroke-linejoin: miter;
  stroke-miterlimit: 8;
}

.bolt-haze {
  stroke: #ff3d12;
  stroke-opacity: 0.2;
}

.bolt-edge {
  stroke: #ff4a1c;
}

.bolt-core {
  stroke: #050202;
}

.bolt-ring {
  fill: none;
  stroke: #ff5a26;
}

.bolt-shard {
  fill: #080303;
  stroke: #ff4a1c;
  stroke-width: 1.5;
}

.bolt-ember {
  fill: #ff9a3d;
}
</style>
