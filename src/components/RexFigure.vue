<template>
  <g class="rex-figure" :class="'is-' + owner">
    <defs>
      <clipPath v-for="(cut, i) in cuts" :id="`${uid}-c${i}`" :key="i">
        <rect :x="cut.x" y="-150" :width="cut.w" height="300" />
      </clipPath>
      <clipPath :id="uid + '-front'">
        <circle :cx="head.x" :cy="head.y" :r="disc - 3" />
        <path
          :transform="body"
          d="M0 0H948V1008H760L600 720L500 640L330 520L240 560L0 560Z"
        />
      </clipPath>
    </defs>

    <circle
      v-if="tail"
      class="rex-spot"
      :cx="tail.x"
      :cy="tail.y"
      :r="radius - 8"
    />
    <circle class="rex-disc" :cx="head.x" :cy="head.y" :r="disc" />
    <circle class="rex-ring" :cx="head.x" :cy="head.y" :r="disc" />

    <template v-if="cuts.length">
      <g v-for="(cut, i) in cuts" :key="i" :transform="cut.matrix">
        <image
          :href="art('rex_tail')"
          :clip-path="`url(#${uid}-c${i})`"
          x="0"
          y="-135"
          width="1152"
          height="270"
          preserveAspectRatio="none"
        />
      </g>
    </template>

    <g :clip-path="`url(#${uid}-front)`">
      <g :transform="body">
        <image :href="art('rex_roar')" width="948" height="1008" />
      </g>
    </g>
    <g v-if="hp !== null" :transform="`translate(${badge.x} ${badge.y})`">
      <circle class="rex-hp" r="21" />
      <text
        class="rex-hp-text"
        text-anchor="middle"
        dominant-baseline="central"
      >
        {{ hp }}
      </text>
    </g>
  </g>
</template>

<script setup>
import { computed, useId } from "vue";

const props = defineProps({
  head: { type: Object, required: true },
  tail: { type: Object, default: null },
  radius: { type: Number, default: 62 },
  owner: { type: String, default: "p1" },
  hp: { type: Number, default: null },
});

const SLICES = 30;
const STRIP = 1152;
const RUMP = 36;
const JOINT = { x: 622, y: 607, turn: 50 };
const CENTER = { x: 400, y: 420 };
const base = import.meta.env.BASE_URL;
const uid = "rex" + useId().replace(/[^\w-]/g, "");
const art = (name) => `${base}images/tokens/${name}.webp?v=2`;

const SHORT = 0.58;
const spot = computed(() =>
  props.tail
    ? props.head
    : { x: props.head.x - props.radius * 0.12, y: props.head.y },
);
const rear = computed(
  () =>
    props.tail || {
      x: props.head.x + props.radius * 0.72,
      y: props.head.y + props.radius * 0.1,
    },
);
const dx = computed(() => rear.value.x - spot.value.x);
const dy = computed(() => rear.value.y - spot.value.y);
const span = computed(() => Math.hypot(dx.value, dy.value) || 1);
const grow = computed(() =>
  props.tail
    ? Math.min(1.4, Math.max(0.82, span.value / (props.radius * 2.8)))
    : SHORT,
);
const disc = computed(() => (props.radius - 8) * (props.tail ? grow.value : 1));
const scale = computed(() => (props.radius / 62) * 0.215 * grow.value);
const side = computed(() => (dx.value < 0 ? -1 : 1));

const spin = computed(() => {
  const angle = (Math.atan2(dy.value, dx.value) * 180) / Math.PI;
  const turn = angle - (side.value > 0 ? RUMP : 180 - RUMP);
  return ((((turn + 180) % 360) + 360) % 360) - 180;
});

const body = computed(
  () =>
    `translate(${spot.value.x} ${spot.value.y}) rotate(${spin.value}) scale(${scale.value * side.value} ${scale.value}) translate(${-CENTER.x} ${-CENTER.y})`,
);

const curve = computed(() => {
  const { radius } = props;
  const head = spot.value;
  const ux = dx.value / span.value;
  const uy = dy.value / span.value;
  const tilt = (spin.value * Math.PI) / 180;
  const turned = (x, y) => ({
    x: Math.cos(tilt) * x * side.value - Math.sin(tilt) * y,
    y: Math.sin(tilt) * x * side.value + Math.cos(tilt) * y,
  });
  const root = turned(
    (JOINT.x - CENTER.x) * scale.value,
    (JOINT.y - CENTER.y) * scale.value,
  );
  const start = { x: head.x + root.x, y: head.y + root.y };
  const reach = Math.min(span.value, radius * 5) + radius * 0.3;
  const end = {
    x: head.x + ux * reach + uy * side.value * radius * 0.1,
    y: head.y + uy * reach - ux * side.value * radius * 0.1,
  };
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const angle = (JOINT.turn * Math.PI) / 180;
  const lead = turned(Math.cos(angle), Math.sin(angle));
  return [
    start,
    { x: start.x + lead.x * length * 0.3, y: start.y + lead.y * length * 0.3 },
    {
      x: end.x - ux * length * 0.3 - uy * side.value * length * 0.16,
      y: end.y - uy * length * 0.3 + ux * side.value * length * 0.16,
    },
    end,
  ];
});

const pointAt = (t) => {
  const [a, b, c, d] = curve.value;
  const u = 1 - t;
  const mix = (k) =>
    u * u * u * a[k] +
    3 * u * u * t * b[k] +
    3 * u * t * t * c[k] +
    t * t * t * d[k];
  return { x: mix("x"), y: mix("y") };
};

const cuts = computed(() => {
  const dense = Array.from({ length: 121 }, (_, i) => pointAt(i / 120));
  const sums = [0];
  for (let i = 1; i < dense.length; i += 1)
    sums.push(
      sums[i - 1] +
        Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y),
    );
  const total = sums.at(-1);
  const along = (part) => {
    const goal = Math.min(1, Math.max(0, part)) * total;
    let i = 1;
    while (i < sums.length - 1 && sums[i] < goal) i += 1;
    const t = (goal - sums[i - 1]) / (sums[i] - sums[i - 1] || 1);
    return {
      x: dense[i - 1].x + (dense[i].x - dense[i - 1].x) * t,
      y: dense[i - 1].y + (dense[i].y - dense[i - 1].y) * t,
    };
  };
  const thick = scale.value * 0.74;
  const step = STRIP / SLICES;
  const stretch = total / STRIP;
  return Array.from({ length: SLICES }, (_, i) => {
    const from = along(i / SLICES);
    const to = along((i + 1) / SLICES);
    const turn = Math.atan2(to.y - from.y, to.x - from.x);
    const flip = side.value;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const matrix = [
      cos * stretch,
      sin * stretch,
      -sin * thick * flip,
      cos * thick * flip,
      from.x,
      from.y,
    ].map((n) => n.toFixed(4));
    return {
      x: i * step - 9,
      w: step + 18,
      matrix: `matrix(${matrix.join(" ")}) translate(${(-i * step).toFixed(2)} 0)`,
    };
  });
});

const badge = computed(() => {
  const { head, radius } = props;
  const faceLeft = props.tail ? dx.value >= 0 : true;
  return {
    x:
      head.x +
      radius * (props.tail ? grow.value : 1) * (faceLeft ? 0.58 : -0.58),
    y: head.y + radius * (props.tail ? grow.value : 1) * 0.6,
  };
});
</script>

<style scoped>
.rex-figure {
  --tint: var(--color-player);
  pointer-events: none;
}

.rex-figure.is-p2 {
  --tint: var(--color-opponent);
}

.rex-spot {
  fill: rgba(0, 0, 0, 0.26);
  stroke: var(--tint);
  stroke-width: 5;
  stroke-dasharray: 12 8;
}

.rex-disc {
  fill: #2a2440;
}

.rex-ring {
  fill: none;
  stroke: var(--tint);
  stroke-width: 7;
}

.is-active .rex-ring {
  stroke: #ffe14d;
  filter: drop-shadow(0 0 8px #ffd400);
}

.rex-hp {
  fill: #12141f;
  stroke: #fff;
  stroke-width: 3;
}

.rex-hp-text {
  fill: #fff;
  font-size: 23px;
  font-weight: 800;
}
</style>
