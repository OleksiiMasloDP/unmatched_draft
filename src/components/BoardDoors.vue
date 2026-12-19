<template>
  <g ref="root" class="board-doors">
    <defs>
      <mask :id="maskId" maskUnits="userSpaceOnUse">
        <rect :width="map.width" :height="map.height" fill="#fff" />
        <circle
          v-for="space in map.spaces"
          :key="space.id"
          :cx="space.x"
          :cy="space.y"
          :r="map.radius + 3"
          fill="#000"
        />
      </mask>
      <linearGradient :id="shadeId" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#06101d" stop-opacity="0.82" />
        <stop offset="1" stop-color="#06101d" stop-opacity="0" />
      </linearGradient>
      <radialGradient :id="glowId">
        <stop offset="0" stop-color="#ffd27a" stop-opacity="0.75" />
        <stop offset="1" stop-color="#ff9a3c" stop-opacity="0" />
      </radialGradient>
    </defs>

    <g :mask="`url(#${maskId})`" class="doors-art">
      <g v-for="door in views" :key="door.id" :transform="door.place">
        <ellipse
          class="door-glow"
          cx="0"
          cy="-34"
          rx="92"
          ry="46"
          :fill="`url(#${glowId})`"
          :opacity="door.light"
        />
        <path
          d="M-92 -44 L92 -44 L110 -112 L-110 -112 Z"
          :fill="`url(#${shadeId})`"
          :opacity="door.dark"
        />
        <g :transform="`translate(0 ${door.shake})`">
          <g v-for="leaf in door.leaves" :key="leaf.side">
            <polygon class="door-back" :points="leaf.end" />
            <polygon
              v-for="(plank, i) in leaf.planks"
              :key="'p' + i"
              :points="plank"
              :fill="PLANKS[i % PLANKS.length]"
              class="door-plank"
            />
            <polygon
              v-for="(band, i) in leaf.bands"
              :key="'b' + i"
              :points="band"
              class="door-band"
            />
            <circle
              v-for="(stud, i) in leaf.studs"
              :key="'s' + i"
              :cx="stud.x"
              :cy="stud.y"
              r="1.5"
              class="door-stud"
            />
            <ellipse
              :cx="leaf.ring.x"
              :cy="leaf.ring.y"
              :rx="leaf.ring.r"
              ry="4.6"
              class="door-ring"
            />
            <polygon
              :points="leaf.face"
              class="door-night"
              :opacity="leaf.night"
            />
            <polygon class="door-top" :points="leaf.top" />
          </g>
          <g v-if="door.bar > 0.01" :opacity="door.bar">
            <polygon :points="door.beam" class="door-beam" />
            <polygon :points="door.beamTop" class="door-beam-top" />
            <polygon
              v-for="(hook, i) in door.hooks"
              :key="i"
              :points="hook"
              class="door-hook"
            />
          </g>
        </g>
        <g v-if="door.burst" :key="'burst' + door.burst">
          <circle
            v-for="(mote, i) in door.closing ? DUST : SNOW"
            :key="i"
            :class="door.closing ? 'door-dust' : 'door-snow'"
            :cx="mote.x"
            :cy="mote.y"
            :r="mote.r"
            :style="{
              '--dx': mote.dx + 'px',
              '--dy': mote.dy + 'px',
              animationDelay: mote.delay + 's',
            }"
          />
        </g>
      </g>
    </g>

    <g
      v-for="door in actions"
      :key="'act-' + door.id"
      class="door-action"
      :class="{ 'is-shut': !door.open }"
      role="button"
      tabindex="0"
      :aria-label="door.label"
      @click.stop="emit('toggle', door.id)"
      @keydown.enter.prevent="emit('toggle', door.id)"
      @keydown.space.prevent="emit('toggle', door.id)"
    >
      <rect
        class="door-hit"
        x="-80"
        y="-50"
        width="160"
        height="54"
        rx="10"
        :transform="door.place"
      />
      <g
        :transform="`translate(${door.hub[0]} ${door.hub[1]}) scale(${knobScale})`"
      >
        <circle class="door-touch" r="23" />
        <circle class="door-knob" r="21" />
        <g class="door-glyph">
          <rect x="-9" y="-12" width="18" height="24" rx="1.5" />
          <path v-if="door.open" d="M0 -12 V12" />
          <path v-else class="is-ajar" d="M-9 -12 L5 -7 V16 L-9 12 Z" />
          <circle v-if="door.open" cx="4" cy="1" r="1.6" />
          <circle v-else cx="1.5" cy="4" r="1.6" />
        </g>
        <g v-if="!door.open" transform="translate(17 -16)">
          <circle class="door-cost" r="10" />
          <text class="door-text" text-anchor="middle" dy="4.6">1</text>
        </g>
      </g>
      <title>{{ door.label }}</title>
    </g>
  </g>
</template>

<script setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";
import { gsap } from "gsap";
import { useDraftState } from "../composables/useDraftState";

const props = defineProps({
  map: { type: Object, required: true },
  closed: { type: Array, default: () => [] },
  options: { type: Array, default: () => [] },
});
const emit = defineEmits(["toggle"]);
const { t } = useDraftState();

const uid = Math.random().toString(36).slice(2, 8);
const maskId = `doors-mask-${uid}`;
const shadeId = `doors-shade-${uid}`;
const glowId = `doors-glow-${uid}`;

const HALF = 77;
const DEPTH = 188;
const RISE = 0.245;
const THICK = 9;
const OPEN = 102;
const PLANKS = ["#7a4a26", "#8a552c", "#6f4221", "#82502a", "#75461f"];

const motes = (count, make) =>
  Array.from({ length: count }, (_, i) => make(i, i / (count - 1)));
const DUST = motes(16, (i, part) => ({
  x: -74 + part * 148,
  y: 2,
  r: 4 + (i % 4) * 2,
  dx: (part - 0.5) * 46 + (i % 2 ? 6 : -6),
  dy: 14 + (i % 5) * 6,
  delay: (i % 4) * 0.03,
}));
const SNOW = motes(22, (i, part) => ({
  x: -66 + part * 132,
  y: -78 - (i % 5) * 9,
  r: 1.4 + (i % 3) * 0.9,
  dx: Math.sin(i * 2.4) * 34,
  dy: 96 + (i % 6) * 12,
  delay: (i % 8) * 0.07,
}));

const KNOB = 21;
const KNOB_PX = 25;
const KNOB_MIN = 36;
const KNOB_MAX = 55;
const root = ref(null);
const boardWidth = ref(0);
let sizer = null;
onMounted(() => {
  const board = root.value?.ownerSVGElement;
  if (!board) return;
  boardWidth.value = board.getBoundingClientRect().width;
  if (typeof ResizeObserver === "undefined") return;
  sizer = new ResizeObserver(([entry]) => {
    boardWidth.value = entry.contentRect.width;
  });
  sizer.observe(board);
});
const knobScale = computed(() => {
  const unit = boardWidth.value ? props.map.width / boardWidth.value : 1;
  return Math.min(KNOB_MAX, Math.max(KNOB_MIN, KNOB_PX * unit)) / KNOB;
});

const doors = reactive({});
const fresh = (shut) => ({
  left: shut ? 0 : OPEN,
  right: shut ? 0 : OPEN,
  bar: shut ? 1 : 0,
  shake: 0,
  burst: 0,
  closing: shut,
  busy: false,
});

const calm = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const timelines = new Map();
const move = (id, shut) => {
  const state = doors[id];
  timelines.get(id)?.kill();
  if (calm()) {
    Object.assign(state, fresh(shut));
    return;
  }
  state.busy = true;
  const line = gsap.timeline({ onComplete: () => (state.busy = false) });
  timelines.set(id, line);
  const burst = () => {
    state.closing = shut;
    state.burst += 1;
  };
  if (shut) {
    line
      .to(state, { left: 0, duration: 0.62, ease: "power3.in" }, 0)
      .to(state, { right: 0, duration: 0.62, ease: "power3.in" }, 0.09)
      .add(burst, 0.71)
      .to(state, { left: 7, duration: 0.09, ease: "power2.out" }, 0.62)
      .to(state, { left: 0, duration: 0.14, ease: "power2.in" }, 0.71)
      .to(state, { right: 5, duration: 0.08, ease: "power2.out" }, 0.71)
      .to(state, { right: 0, duration: 0.12, ease: "power2.in" }, 0.79)
      .fromTo(
        state,
        { shake: 3.2 },
        { shake: 0, duration: 0.5, ease: "elastic.out(1.4, 0.18)" },
        0.71,
      )
      .to(state, { bar: 1, duration: 0.34, ease: "bounce.out" }, 0.98);
  } else {
    line
      .to(state, { bar: 0, duration: 0.24, ease: "power2.in" }, 0)
      .add(burst, 0.3)
      .to(state, { left: OPEN, duration: 1, ease: "back.out(1.25)" }, 0.24)
      .to(state, { right: OPEN, duration: 1.05, ease: "back.out(1.1)" }, 0.31);
  }
};

watch(
  () => [props.map.id, (props.map.doors || []).length],
  () => {
    for (const id of Object.keys(doors)) {
      timelines.get(id)?.kill();
      delete doors[id];
    }
    for (const door of props.map.doors || []) {
      doors[door.id] = fresh(props.closed.includes(door.id));
    }
  },
  { immediate: true },
);

watch(
  () => [...props.closed].sort().join(),
  (now, before) => {
    const shut = new Set(now.split(","));
    const was = new Set(before.split(","));
    for (const id of Object.keys(doors)) {
      if (shut.has(id) !== was.has(id)) move(id, shut.has(id));
    }
  },
);

onBeforeUnmount(() => {
  sizer?.disconnect();
  timelines.forEach((line) => line.kill());
});

const lift = (x, y, h) => {
  const k = 1 + RISE * h;
  return { x: x * k, y: DEPTH + (y - DEPTH) * k };
};
const text = (list) =>
  list.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

const leafView = (side, angle) => {
  const turn = (angle * Math.PI) / 180;
  const dir = { x: -side * Math.cos(turn), y: -Math.sin(turn) };
  const face = { x: -side * Math.sin(turn), y: Math.cos(turn) };
  const at = (u, h, d = 0) =>
    lift(
      side * HALF + dir.x * HALF * u - face.x * THICK * d,
      dir.y * HALF * u - face.y * THICK * d,
      h,
    );
  const quad = (u1, u2, h1, h2, d = 0) =>
    text([at(u1, h1, d), at(u2, h1, d), at(u2, h2, d), at(u1, h2, d)]);
  const ring = at(0.86, 0.36, -0.2);
  return {
    side,
    end: text([at(1, 0), at(1, 1), at(1, 1, 1), at(1, 0, 1)]),
    planks: [0, 1, 2, 3, 4].map((i) => quad(i / 5, (i + 1) / 5, 0, 1)),
    bands: [quad(0, 0.95, 0.12, 0.24, -0.05), quad(0, 0.95, 0.76, 0.88, -0.05)],
    studs: [0.18, 0.82].flatMap((h) =>
      [0.1, 0.3, 0.5, 0.7, 0.88].map((u) => at(u, h, -0.1)),
    ),
    ring: { ...ring, r: Math.max(0.8, 4.2 * Math.abs(Math.cos(turn))) },
    face: quad(0, 1, 0, 1),
    night: Math.min(0.62, (angle / OPEN) * 0.6),
    top: text([at(0, 1), at(1, 1), at(1, 1, 1), at(0, 1, 1)]),
  };
};

const views = computed(() =>
  (props.map.doors || [])
    .filter((door) => doors[door.id])
    .map((door) => {
      const state = doors[door.id];
      const shut = 1 - Math.min(1, (state.left + state.right) / 2 / OPEN);
      const low = 0.44 + (1 - state.bar) * 0.5;
      const beam = (x1, x2, h1, h2, y) =>
        text([
          lift(x1, y, h1),
          lift(x2, y, h1),
          lift(x2, y, h2),
          lift(x1, y, h2),
        ]);
      return {
        id: door.id,
        place: `translate(${door.x} ${door.y}) rotate(${door.turn})`,
        light: 0.5 * (1 - shut),
        dark: shut,
        shake: state.shake,
        burst: state.burst,
        closing: state.closing,
        leaves: [leafView(-1, state.left), leafView(1, state.right)],
        bar: state.bar,
        beam: beam(-60, 60, low, low + 0.16, 4),
        beamTop: text([
          lift(-60, 4, low + 0.16),
          lift(60, 4, low + 0.16),
          lift(60, 0, low + 0.16),
          lift(-60, 0, low + 0.16),
        ]),
        hooks: [-44, 44].map((x) => beam(x - 4, x + 4, 0.38, 0.66, 5)),
      };
    }),
);

const actions = computed(() =>
  props.options
    .map((option) => {
      const door = (props.map.doors || []).find(
        (item) => item.id === option.id,
      );
      if (!door || doors[door.id]?.busy) return null;
      const label = t(option.open ? "gameDoorClose" : "gameDoorOpen");
      return {
        ...option,
        place: `translate(${door.x} ${door.y}) rotate(${door.turn})`,
        hub: door.hub,
        label,
      };
    })
    .filter(Boolean),
);
</script>

<style scoped>
.doors-art {
  pointer-events: none;
}

.door-glow {
  animation: door-flicker 2.6s ease-in-out infinite alternate;
}

.door-plank {
  stroke: #2a1508;
  stroke-width: 0.9;
  stroke-linejoin: round;
}

.door-back {
  fill: #4a2a12;
  stroke: #2a1508;
  stroke-width: 0.8;
}

.door-band {
  fill: #39414c;
  stroke: #151a21;
  stroke-width: 0.8;
}

.door-stud {
  fill: #c3ccd6;
}

.door-ring {
  fill: none;
  stroke: #d9b45a;
  stroke-width: 1.9;
}

.door-night {
  fill: #07111f;
}

.door-top {
  fill: #b98a5a;
  stroke: #4a1f1f;
  stroke-width: 1.3;
  stroke-linejoin: round;
}

.door-beam {
  fill: #a9713c;
  stroke: #2a1508;
  stroke-width: 1.2;
}

.door-beam-top {
  fill: #d09a5f;
  stroke: #2a1508;
  stroke-width: 0.8;
}

.door-hook {
  fill: #2b323b;
  stroke: #0e1217;
  stroke-width: 0.8;
}

.door-dust {
  fill: #d8c3a0;
  opacity: 0;
  animation: door-puff 0.85s ease-out both;
}

.door-snow {
  fill: #f2fbff;
  opacity: 0;
  animation: door-gust 1.5s ease-out both;
}

.door-action {
  cursor: pointer;
  outline: none;
}

.door-hit {
  fill: rgba(255, 208, 96, 0.12);
  stroke: #ffd060;
  stroke-width: 3;
  stroke-dasharray: 12 8;
  animation: door-call 1.3s ease-in-out infinite alternate;
}

.door-touch {
  fill: transparent;
}

.door-knob {
  fill: rgba(17, 12, 6, 0.92);
  stroke: #ffd060;
  stroke-width: 2.5;
  transition: fill 0.15s;
}

.door-glyph {
  fill: none;
  stroke: #ffe7ae;
  stroke-width: 2;
  stroke-linejoin: round;
  pointer-events: none;
}

.door-glyph .is-ajar {
  fill: #7a4a1b;
}

.door-glyph circle {
  fill: #ffe7ae;
  stroke: none;
}

.door-cost {
  fill: #ffd060;
  stroke: #1a1204;
  stroke-width: 1.5;
}

.door-text {
  fill: #1a1204;
  font-size: 14px;
  font-weight: 900;
  pointer-events: none;
}

.door-action:hover .door-knob,
.door-action:focus-visible .door-knob {
  fill: #7a4a1b;
}

.door-action:hover .door-hit,
.door-action:focus-visible .door-hit {
  fill: rgba(255, 208, 96, 0.28);
}

@keyframes door-flicker {
  from {
    transform: scale(0.97);
  }
  to {
    transform: scale(1.04);
  }
}

@keyframes door-call {
  from {
    stroke-opacity: 0.45;
  }
  to {
    stroke-opacity: 1;
  }
}

@keyframes door-puff {
  0% {
    opacity: 0.75;
    transform: translate(0, 0);
  }
  100% {
    opacity: 0;
    transform: translate(var(--dx), var(--dy));
  }
}

@keyframes door-gust {
  0% {
    opacity: 0;
    transform: translate(0, 0);
  }
  20% {
    opacity: 0.95;
  }
  100% {
    opacity: 0;
    transform: translate(var(--dx), var(--dy));
  }
}

@media (prefers-reduced-motion: reduce) {
  .door-glow,
  .door-hit,
  .door-dust,
  .door-snow {
    animation: none;
  }
}
</style>
