<template>
  <div ref="root" class="rmap" :class="{ 'is-wide': wide }">
    <div class="rmap-scroll">
      <div class="rmap-frame" :style="{ '--span': `${total * 74}px` }">
        <svg
          class="rmap-svg"
          :viewBox="`0 0 ${W} ${H}`"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient
              id="rmap-sky"
              :x1="0"
              :y1="wide ? 0 : 1"
              :x2="wide ? 1 : 0"
              :y2="0"
            >
              <stop
                v-for="(color, i) in skyColors"
                :key="i"
                :offset="[0, 0.3, 0.55, 0.8, 1][i]"
                :stop-color="color"
              />
            </linearGradient>
            <linearGradient id="rmap-sky-city" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#14070a" />
              <stop offset="0.45" stop-color="#3a140e" />
              <stop offset="0.8" stop-color="#7a2a10" />
              <stop offset="1" stop-color="#2a0d08" />
            </linearGradient>
            <linearGradient id="rmap-sky-air" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#03050c" />
              <stop offset="0.5" stop-color="#0d1630" />
              <stop offset="0.8" stop-color="#2a2342" />
              <stop offset="1" stop-color="#4a2220" />
            </linearGradient>
            <radialGradient id="rmap-fireglow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stop-color="#ff8a2a" stop-opacity="0.8" />
              <stop offset="1" stop-color="#ff5a1f" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="rmap-beam" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stop-color="#fff6d8" stop-opacity="0.9" />
              <stop offset="1" stop-color="#fff6d8" stop-opacity="0" />
            </linearGradient>
            <radialGradient id="rmap-purple" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stop-color="#b44bff" stop-opacity="0.8" />
              <stop offset="1" stop-color="#b44bff" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="rmap-lamp" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stop-color="#ffe9a6" stop-opacity="0.7" />
              <stop offset="1" stop-color="#ffe9a6" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="rmap-burn" cx="0.5" cy="0.5" r="0.7">
              <stop offset="0" stop-color="#ff5a1f" stop-opacity="0.25" />
              <stop offset="1" stop-color="#ff5a1f" stop-opacity="0.6" />
            </radialGradient>
            <g
              v-for="(zoneItems, z) in tile || []"
              :id="'rmap-tile-' + z"
              :key="z"
            >
              <SceneNode v-for="(item, i) in zoneItems" :key="i" :item="item" />
            </g>
            <radialGradient id="rmap-vig" cx="0.5" cy="0.5" r="0.75">
              <stop offset="0.6" stop-color="#000" stop-opacity="0" />
              <stop offset="1" stop-color="#000" stop-opacity="0.75" />
            </radialGradient>
            <radialGradient id="rmap-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stop-color="#ff4d6d" stop-opacity="0.55" />
              <stop offset="1" stop-color="#ff4d6d" stop-opacity="0" />
            </radialGradient>
            <linearGradient
              v-for="zone in zones"
              :id="`rmap-zone-${zone.id}`"
              :key="zone.id"
              x1="0"
              y1="0"
              :x2="wide ? 1 : 0"
              :y2="wide ? 0 : 1"
            >
              <stop offset="0" :stop-color="zone.tint" stop-opacity="0" />
              <stop offset="0.5" :stop-color="zone.tint" stop-opacity="0.22" />
              <stop offset="1" :stop-color="zone.tint" stop-opacity="0" />
            </linearGradient>
            <filter id="rmap-ink">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.04"
                numOctaves="2"
                seed="3"
              />
              <feDisplacementMap in="SourceGraphic" scale="3" />
            </filter>
          </defs>
          <rect :width="W" :height="H" fill="url(#rmap-sky)" />
          <g v-if="tile">
            <use
              v-for="t in tiles"
              :key="t.key"
              :href="'#rmap-tile-' + t.zone"
              :transform="t.transform"
            />
          </g>
          <circle
            :cx="bossSpot.x"
            :cy="bossSpot.y"
            r="190"
            fill="url(#rmap-glow)"
            class="rmap-bossglow"
          />
          <g
            v-for="item in tile ? [] : scenery"
            :key="item.key"
            :opacity="item.opacity"
          >
            <g v-if="item.kind === 'mountain'">
              <polygon :points="item.points" :fill="item.fill" />
              <polygon :points="item.cap" fill="#c9d3e0" opacity="0.55" />
            </g>
            <g v-else-if="item.kind === 'pine'" :fill="item.fill">
              <polygon :points="item.points" />
              <polygon :points="item.points2" />
              <rect :x="item.x - 2" :y="item.y" width="4" height="9" />
            </g>
            <g v-else-if="item.kind === 'pillar'" :fill="item.fill">
              <rect :x="item.x" :y="item.y" :width="item.w" :height="item.h" />
              <rect
                :x="item.x - 3"
                :y="item.y - 5"
                :width="item.w + 6"
                height="6"
              />
            </g>
            <g v-else-if="item.kind === 'tower'" :fill="item.fill">
              <rect :x="item.x" :y="item.y" :width="item.w" :height="item.h" />
              <polygon :points="item.points" />
              <rect
                :x="item.x + item.w / 2 - 2"
                :y="item.y + 14"
                width="4"
                height="9"
                fill="#ff9f43"
                opacity="0.8"
              />
            </g>
          </g>
          <g v-for="zone in tile ? [] : zones" :key="zone.id">
            <rect
              :x="zone.x"
              :y="zone.y"
              :width="zone.w"
              :height="zone.h"
              :fill="`url(#rmap-zone-${zone.id})`"
            />
            <text
              :x="zone.x + 18"
              :y="wide ? H - 16 : zone.y + 26"
              class="rmap-zone"
            >
              {{ labels[zone.id] || "" }}
            </text>
          </g>
          <g class="rmap-fog">
            <ellipse
              v-for="fog in fogs"
              :key="fog.key"
              :cx="fog.x"
              :cy="fog.y"
              :rx="fog.rx"
              :ry="fog.ry"
              fill="#fff"
              opacity="0.05"
            />
          </g>
          <g filter="url(#rmap-ink)" fill="none" stroke-linecap="round">
            <path
              v-for="edge in edges"
              :key="edge.key"
              class="rmap-edge"
              :data-from="edge.from"
              :data-to="edge.to"
              :class="{ 'is-live': edge.live, 'is-walked': edge.walked }"
              :d="edge.d"
            />
          </g>
          <g v-if="fx" :class="'fx-' + fx.id">
            <path
              v-for="edge in fxEdges"
              :key="edge.key"
              class="rmap-fxedge"
              pathLength="1"
              :d="edge.d"
            />
          </g>
          <rect :width="W" :height="H" fill="url(#rmap-vig)" />
        </svg>
        <button
          v-for="node in nodes"
          :key="node.id"
          :data-node="node.id"
          class="rmap-node"
          :class="[
            'm-' + node.metal,
            {
              'is-live': node.live,
              'is-visited': node.visited,
              'is-current': node.current,
              'is-locked': !node.live && !node.visited,
              'is-boss': node.type === 'boss',
              'is-marked': node.id === marked,
            },
          ]"
          :style="{
            left: node.left + '%',
            top: node.top + '%',
            '--c': node.color,
          }"
          :disabled="!node.live"
          @click="emit('enter', node.id)"
        >
          <span class="rmap-medal">
            <RogueIcon
              :name="node.icon"
              :metal="node.metal"
              :size="node.type === 'boss' ? '38px' : '28px'"
            />
            <span v-if="node.visited" class="rmap-seal">
              <RogueIcon name="laurels" metal="gold" size="14px" />
            </span>
          </span>
          <span class="rmap-tip">{{ node.label }}</span>
        </button>
        <template v-if="fx">
          <span
            v-for="mark in fxMarks"
            :key="'fx' + mark.id"
            class="rmap-fxmark"
            :class="'fx-' + fx.id"
            :data-mark="mark.id"
            :style="{ left: mark.left + '%', top: mark.top + '%' }"
          >
            <i class="rmap-fxring" />
            <RogueIcon
              v-if="MARK_ICONS[fx.id]"
              class="rmap-fxicon"
              :name="MARK_ICONS[fx.id]"
              metal="gold"
              size="46px"
            />
            <i v-if="fx.id === 'cut'" class="rmap-fxslash" />
          </span>
        </template>
        <div
          v-if="heroImage"
          class="rmap-token"
          :style="{ left: tokenSpot.left + '%', top: tokenSpot.top + '%' }"
        >
          <img :src="heroImage" alt="" />
        </div>
      </div>
    </div>
    <RogueMapFx v-if="fx" ref="fxLayer" :fx="fx" @skip="skipFx" />
  </div>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import gsap from "gsap";
import { nodeTypes } from "../rogueData";
import { shownType } from "../rogue/oracle.js";
import RogueIcon from "./RogueIcon.vue";
import RogueMapFx from "./RogueMapFx.vue";
import SceneNode from "./SceneNode.js";
import { sceneTiles, TILE } from "../rogueScenes.js";

const props = defineProps({
  map: { type: Array, required: true },
  pos: { type: String, default: null },
  visited: { type: Array, default: () => [] },
  reachable: { type: Array, default: () => [] },
  targets: { type: Array, default: null },
  marked: { type: String, default: null },
  labels: { type: Object, default: () => ({}) },
  heroImage: { type: String, default: "" },
  fx: { type: Object, default: null },
  theme: { type: String, default: "" },
});

const emit = defineEmits(["enter", "fx-done"]);

const MARK_ICONS = {
  tears: "waterDrop",
  flame: "candleFlame",
  ashes: "skullCrossedBones",
  boss: "swordWound",
  life: "hourglass",
  void: "heartPlus",
};

const root = ref(null);
const fxLayer = ref(null);
const draft = ref(null);
const shown = computed(() => draft.value || props.map);
let context = null;
let fxLine = null;

const wide = ref(true);

const total = computed(() => shown.value.length);

const WIDE = { step: 112, pad: 86, across: 640, air: 40 };
const TALL = { step: 86, pad: 110, across: 640, air: 0 };

const size = computed(() => {
  const base = wide.value ? WIDE : TALL;
  if (!props.theme) return base;
  const span = wide.value ? TILE.w * 3 : TILE.h * 3;
  return {
    ...base,
    step: (span - base.pad * 2) / Math.max(1, total.value - 1),
  };
});
const W = computed(() =>
  wide.value
    ? size.value.pad * 2 + (total.value - 1) * size.value.step
    : size.value.across,
);
const H = computed(() =>
  wide.value
    ? size.value.across
    : size.value.pad * 2 + (total.value - 1) * size.value.step,
);

const hash = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
};

const alongOf = (row) =>
  wide.value
    ? size.value.pad + row * size.value.step
    : H.value - size.value.pad - row * size.value.step;

const point = (along, across) =>
  wide.value ? { x: along, y: across } : { x: across, y: along };

const spot = (node) => {
  const jitterA = (hash(node.id + "a") - 0.5) * 18;
  const jitterB = (hash(node.id + "b") - 0.5) * 22;
  return point(
    alongOf(node.row) + jitterA,
    size.value.air +
      node.x * (size.value.across - size.value.air * 2) +
      jitterB,
  );
};

const flat = computed(() => shown.value.flat());
const byId = computed(() => new Map(flat.value.map((node) => [node.id, node])));

const bossSpot = computed(() => {
  const boss = flat.value.find((node) => node.type === "boss");
  return boss ? spot(boss) : { x: 0, y: 0 };
});

const nodes = computed(() =>
  flat.value.map((node) => {
    const at = spot(node);
    const type = shownType(node);
    const meta = nodeTypes[type];
    return {
      id: node.id,
      type: node.type,
      icon: meta.icon,
      metal: meta.metal,
      color: meta.color,
      label: props.labels[type] || "",
      left: (at.x / W.value) * 100,
      top: (at.y / H.value) * 100,
      live: (props.targets || props.reachable).includes(node.id),
      visited: props.visited.includes(node.id),
      current: props.pos === node.id,
    };
  }),
);

const tokenSpot = computed(() => {
  const node = props.pos ? byId.value.get(props.pos) : null;
  if (!node) {
    const start = wide.value
      ? { x: size.value.pad * 0.4, y: H.value / 2 }
      : { x: W.value / 2, y: H.value - size.value.pad * 0.35 };
    return {
      left: (start.x / W.value) * 100,
      top: (start.y / H.value) * 100,
    };
  }
  const at = spot(node);
  return {
    left: (at.x / W.value) * 100,
    top: ((at.y - 46) / H.value) * 100,
  };
});

function edgesOf(list, lookup) {
  const result = [];
  for (const node of list) {
    const from = spot(node);
    for (const target of node.next) {
      const other = lookup.get(target);
      if (!other) continue;
      const to = spot(other);
      const bend = (hash(node.id + target) - 0.5) * 30;
      const midX = (from.x + to.x) / 2 + (wide.value ? 0 : bend);
      const midY = (from.y + to.y) / 2 + (wide.value ? bend : 0);
      result.push({
        key: `${node.id}>${target}`,
        from: node.id,
        to: target,
        d: `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`,
        walked:
          props.visited.includes(node.id) &&
          (props.visited.includes(target) || props.pos === target),
        live:
          props.reachable.includes(target) &&
          (props.pos === node.id || (!props.pos && node.row === 0)),
      });
    }
  }
  return result;
}

const edges = computed(() => edgesOf(flat.value, byId.value));

const fxEdges = computed(() => {
  if (!props.fx?.before) return [];
  const old = new Set(
    props.fx.before
      .flat()
      .flatMap((node) => node.next.map((id) => `${node.id}>${id}`)),
  );
  const list = props.map.flat();
  const lookup = new Map(list.map((node) => [node.id, node]));
  return edgesOf(list, lookup).filter((edge) => !old.has(edge.key));
});

const fxMarks = computed(() => {
  if (!props.fx) return [];
  const ids = new Set([props.fx.from, ...props.fx.ids]);
  return nodes.value.filter((node) => ids.has(node.id));
});

const ZONE_IDS = ["forest", "mountains", "ruins", "citadel"];
const TINTS = {
  forest: "#2e7d32",
  mountains: "#5c6bc0",
  ruins: "#8d6e63",
  citadel: "#c62828",
};

const zones = computed(() => {
  const rows = total.value;
  const each = Math.ceil(rows / ZONE_IDS.length);
  const half = size.value.step / 2;
  return ZONE_IDS.map((id, i) => {
    const first = i * each;
    const last = Math.min(rows - 1, (i + 1) * each - 1);
    const a = alongOf(first);
    const b = alongOf(last);
    const start = Math.min(a, b) - half;
    const end = Math.max(a, b) + half;
    const lo = Math.max(0, start);
    const hi = Math.min(wide.value ? W.value : H.value, end);
    return wide.value
      ? { id, x: lo, y: 0, w: hi - lo, h: H.value, tint: TINTS[id] }
      : { id, x: 0, y: lo, w: W.value, h: hi - lo, tint: TINTS[id] };
  });
});

const skyColors = ["#0d1f14", "#16301f", "#1d2433", "#2b1a2e", "#2a0d18"];

const tile = computed(() => sceneTiles(props.theme));

const tiles = computed(() =>
  [0, 1, 2].map((zone) => ({
    key: zone,
    zone,
    transform: wide.value
      ? `translate(${zone * TILE.w},0)`
      : `translate(0,${zone * TILE.h})`,
  })),
);

const scenery = computed(() => {
  let seed = 7;
  const rng = () => {
    seed = (seed * 16807 + 11) % 2147483647;
    return seed / 2147483647;
  };
  const list = [];
  let key = 0;
  const edge = 78;
  for (const zone of zones.value) {
    const length = wide.value ? zone.w : zone.h;
    const count = Math.round(length / 14);
    for (let i = 0; i < count; i += 1) {
      const nearStart = rng() < 0.5;
      const across = nearStart
        ? 8 + rng() * edge
        : size.value.across - 8 - rng() * edge;
      const along = (wide.value ? zone.x : zone.y) + 10 + rng() * (length - 20);
      const at = point(along, across);
      const { x, y } = at;
      const scale = 0.7 + rng() * 0.9;
      key += 1;
      if (zone.id === "forest") {
        const w = 18 * scale;
        const h = 30 * scale;
        list.push({
          key,
          kind: "pine",
          x,
          y,
          fill: `hsl(${130 + rng() * 20}, 40%, ${10 + rng() * 8}%)`,
          opacity: 0.9,
          points: `${x - w},${y} ${x},${y - h} ${x + w},${y}`,
          points2: `${x - w * 0.75},${y - h * 0.45} ${x},${y - h * 1.25} ${x + w * 0.75},${y - h * 0.45}`,
        });
      } else if (zone.id === "mountains") {
        const w = 44 * scale;
        const h = 62 * scale;
        list.push({
          key,
          kind: "mountain",
          fill: `hsl(${225 + rng() * 15}, 22%, ${14 + rng() * 8}%)`,
          opacity: 0.95,
          points: `${x - w},${y + 14} ${x},${y - h} ${x + w},${y + 14}`,
          cap: `${x - w * 0.28},${y - h * 0.72} ${x},${y - h} ${x + w * 0.28},${y - h * 0.72} ${x + w * 0.1},${y - h * 0.8} ${x - w * 0.08},${y - h * 0.66}`,
        });
      } else if (zone.id === "ruins") {
        const w = 8 + rng() * 8;
        const h = 24 + rng() * 40;
        list.push({
          key,
          kind: "pillar",
          x,
          y: y - h,
          w,
          h,
          fill: `hsl(25, 12%, ${14 + rng() * 8}%)`,
          opacity: 0.9,
        });
      } else {
        const w = 18 + rng() * 14;
        const h = 40 + rng() * 60;
        list.push({
          key,
          kind: "tower",
          x,
          y: y - h,
          w,
          h,
          fill: `hsl(345, 30%, ${8 + rng() * 6}%)`,
          opacity: 0.95,
          points: `${x - 4},${y - h} ${x + w / 2},${y - h - 22} ${x + w + 4},${y - h}`,
        });
      }
    }
  }
  return list;
});

const fogs = computed(() =>
  Array.from({ length: 9 }, (_, i) => ({
    key: i,
    x: wide.value ? (W.value / 9) * i + 40 : 60 + ((i * 97) % 480),
    y: wide.value ? 60 + ((i * 83) % 420) : (H.value / 9) * i + 40,
    rx: 150 + (i % 3) * 40,
    ry: 26,
  })),
);

const calm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const part = (selector) => root.value.querySelector(selector);
const nodeEl = (id) => part(`[data-node="${id}"]`);
const markEl = (id, inner) => part(`[data-mark="${id}"] ${inner}`);

function showNode(id) {
  const spotted = nodeEl(id);
  const box = part(".rmap-scroll");
  if (!spotted || !box) return;
  const at = spotted.getBoundingClientRect();
  const frame = box.getBoundingClientRect();
  box.scrollLeft += at.left - frame.left - frame.width / 2 + at.width / 2;
}

function finishFx() {
  fxLine = null;
  draft.value = null;
  gsap.set(root.value.querySelectorAll(".rmap-node, .rmap-medal"), {
    clearProps: "transform,opacity,filter",
  });
  emit("fx-done");
}

function skipFx() {
  fxLine?.progress(1);
}

function flyTo(line, id, at) {
  const layer = fxLayer.value.root;
  const sigil = layer.querySelector(".rfx-sigil");
  const goal = nodeEl(id)?.getBoundingClientRect();
  const from = sigil.getBoundingClientRect();
  if (!goal) return;
  line.to(
    sigil,
    {
      x: `+=${goal.left + goal.width / 2 - from.left - from.width / 2}`,
      y: `+=${goal.top + goal.height / 2 - from.top - from.height / 2}`,
      scale: 0.16,
      duration: 0.6,
      ease: "power3.in",
    },
    at,
  );
}

const ringOut = (line, id, at) =>
  line.fromTo(
    markEl(id, ".rmap-fxring"),
    { scale: 0.4, opacity: 1 },
    { scale: 3.4, opacity: 0, duration: 0.9, ease: "power2.out" },
    at,
  );

const drawEdges = (line, at) =>
  fxEdges.value.length &&
  line.fromTo(
    root.value.querySelectorAll(".rmap-fxedge"),
    { strokeDashoffset: 1, opacity: 1 },
    { strokeDashoffset: 0, duration: 0.9, stagger: 0.12, ease: "power1.inOut" },
    at,
  );

function turnNode(line, id, at) {
  const medal = nodeEl(id)?.querySelector(".rmap-medal");
  if (!medal) return;
  line.to(medal, { rotationY: 90, scale: 1.3, duration: 0.2 }, at);
  line.call(
    () => {
      const node = draft.value?.flat().find((item) => item.id === id);
      const { type, secret, known } =
        props.map.flat().find((item) => item.id === id) || {};
      if (node) Object.assign(node, { type, secret, known });
    },
    null,
    ">",
  );
  line.to(
    medal,
    { rotationY: 0, scale: 1, duration: 0.35, ease: "back.out(2.5)" },
    ">",
  );
}

const rowOf = (id) => Number(id.split("-")[0]);

const effects = {
  trail(line, fx) {
    ringOut(line, fx.from, "hit");
    drawEdges(line, "hit+=0.1");
    ringOut(line, fx.ids[0], "hit+=1");
    line.fromTo(
      nodeEl(fx.ids[0]),
      { scale: 1 },
      { scale: 1.35, duration: 0.25, repeat: 1, yoyo: true },
      "hit+=1",
    );
  },
  cross(line, fx) {
    const [a, b] = fx.ids.map(nodeEl);
    const one = a.getBoundingClientRect();
    const two = b.getBoundingClientRect();
    const dx = two.left - one.left;
    const dy = two.top - one.top;
    fx.ids.forEach((id) => ringOut(line, id, "hit"));
    const ride = (el, sign) => {
      const x = gsap.getProperty(el, "x");
      const y = gsap.getProperty(el, "y");
      const steps = Array.from({ length: 8 }, (_, i) => (i + 1) / 8);
      line.to(
        el,
        {
          keyframes: steps.map((step) => ({
            x: x + sign * (dx * step + Math.sin(Math.PI * step) * 70),
            y: y + sign * dy * step,
            ease: "none",
          })),
          duration: 1.2,
          ease: "power1.inOut",
        },
        "hit+=0.2",
      );
    };
    ride(a, 1);
    ride(b, -1);
  },
  cut(line, fx) {
    const [id] = fx.ids;
    const medal = nodeEl(id).querySelector(".rmap-medal");
    const gone = root.value.querySelectorAll(
      `.rmap-edge[data-from="${id}"], .rmap-edge[data-to="${id}"]`,
    );
    line.fromTo(
      markEl(id, ".rmap-fxslash"),
      { scaleX: 0, opacity: 1 },
      { scaleX: 1, duration: 0.18, ease: "power4.out" },
      "hit",
    );
    line.to(
      medal,
      { x: 5, duration: 0.05, repeat: 5, yoyo: true },
      "hit+=0.12",
    );
    line.to(
      markEl(id, ".rmap-fxslash"),
      { opacity: 0, duration: 0.3 },
      "hit+=0.4",
    );
    line.fromTo(
      nodeEl(id),
      { filter: "brightness(1)" },
      {
        immediateRender: false,
        scale: 0,
        rotation: 120,
        opacity: 0,
        filter: "brightness(3)",
        duration: 0.5,
        ease: "back.in(2)",
      },
      "hit+=0.45",
    );
    ringOut(line, id, "hit+=0.75");
    if (gone.length) line.to(gone, { opacity: 0, duration: 0.4 }, "hit+=0.5");
    drawEdges(line, "hit+=0.95");
  },
  eye(line, fx) {
    line.fromTo(
      markEl(fx.from, ".rmap-fxring"),
      { scale: 0.4, opacity: 0.9 },
      { scale: 26, opacity: 0, duration: 2.2, ease: "power1.out" },
      "hit",
    );
    const first = rowOf(fx.from);
    fx.ids.forEach((id) => {
      const at = `hit+=${0.22 * (rowOf(id) - first)}`;
      ringOut(line, id, at);
      turnNode(line, id, at);
    });
  },
  break(line, fx) {
    const [id] = fx.ids;
    const medal = nodeEl(id).querySelector(".rmap-medal");
    line.to(medal, { x: 6, duration: 0.05, repeat: 9, yoyo: true }, "hit");
    ringOut(line, id, "hit+=0.35");
    turnNode(line, id, "hit+=0.5");
    ringOut(line, id, "hit+=0.75");
  },
  chaos(line, fx) {
    const first = rowOf(fx.from);
    ringOut(line, fx.from, "hit");
    fx.ids.forEach((id) => {
      const late = 0.1 * (rowOf(id) - first) + Math.random() * 0.25;
      const spin = Math.random() < 0.5 ? -360 : 360;
      line.fromTo(
        nodeEl(id),
        { rotation: 0 },
        { rotation: spin, duration: 0.9, ease: "power2.inOut" },
        `hit+=${late}`,
      );
      turnNode(line, id, `hit+=${late + 0.25}`);
    });
  },
  foe(line) {
    const faces = fxLayer.value.root.querySelectorAll(".rfx-faces figure");
    line.fromTo(
      faces,
      { scale: 0, rotation: -25, opacity: 0 },
      {
        scale: 1,
        rotation: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.2,
        ease: "back.out(1.8)",
      },
      "hit",
    );
    line.to(
      faces,
      {
        y: -360,
        scale: 0.3,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.in",
      },
      "hit+=1.6",
    );
  },
  drop(line, fx) {
    fx.ids.forEach((id, i) => {
      const at = `hit+=${i * 0.16}`;
      line.fromTo(
        markEl(id, ".rmap-fxicon"),
        { y: -190, scale: 1.5, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: "power2.in" },
        at,
      );
      ringOut(line, id, ">");
      line.fromTo(
        nodeEl(id),
        { scale: 1 },
        { scale: 1.3, duration: 0.2, repeat: 1, yoyo: true },
        "<",
      );
      line.to(
        markEl(id, ".rmap-fxicon"),
        { scale: 1.8, opacity: 0, duration: 0.7 },
        "<+0.25",
      );
    });
  },
  sacrifice(line) {
    const [gone, got] = fxLayer.value.root.querySelectorAll(".rfx-cards img");
    if (!gone || !got) return;
    line.fromTo(
      gone,
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" },
      "hit",
    );
    line.fromTo(
      gone,
      { filter: "brightness(1) sepia(0) saturate(1)" },
      {
        immediateRender: false,
        y: 40,
        scale: 0.8,
        rotation: -8,
        opacity: 0,
        filter: "brightness(2.6) sepia(1) saturate(5)",
        duration: 0.7,
        ease: "power2.in",
      },
      "hit+=0.6",
    );
    line.fromTo(
      got,
      { rotationY: 90, opacity: 0, scale: 0.8 },
      {
        rotationY: 0,
        opacity: 1,
        scale: 1,
        duration: 0.5,
        ease: "back.out(1.6)",
      },
      "hit+=1",
    );
    line.to(
      got,
      {
        x: -260,
        y: -360,
        scale: 0.15,
        opacity: 0,
        duration: 0.6,
        ease: "power3.in",
      },
      "hit+=2.1",
    );
  },
};
effects.fall = effects.trail;
for (const id of Object.keys(MARK_ICONS)) effects[id] = effects.drop;

async function playFx() {
  const { fx } = props;
  if (!fx) return;
  fxLine?.kill();
  draft.value = fx.before ? JSON.parse(JSON.stringify(fx.before)) : null;
  await nextTick();
  if (!root.value || !fxLayer.value || props.fx !== fx) return;
  if (calm()) {
    finishFx();
    return;
  }
  context?.revert();
  root.value.scrollIntoView({ block: "center" });
  showNode(fx.ids[0] || fx.from);
  const layer = fxLayer.value.root;
  const sigil = layer.querySelector(".rfx-sigil");
  const name = layer.querySelector(".rfx-name");
  const line = gsap.timeline({ paused: true, onComplete: finishFx });
  line.set(
    [
      ...layer.querySelectorAll(".rfx-faces figure, .rfx-cards img"),
      ...root.value.querySelectorAll(
        ".rmap-fxring, .rmap-fxicon, .rmap-fxslash, .rmap-fxedge",
      ),
    ],
    { opacity: 0 },
  );
  line.from(layer.querySelector(".rfx-veil"), { opacity: 0, duration: 0.3 }, 0);
  line.from(
    sigil,
    {
      scale: 0.2,
      rotation: -35,
      opacity: 0,
      duration: 0.6,
      ease: "back.out(1.7)",
    },
    0,
  );
  line.from(name, { y: 24, opacity: 0, duration: 0.35 }, 0.3);
  line.to(
    layer.querySelector(".rfx-veil"),
    { opacity: 0, duration: 0.45 },
    1.35,
  );
  line.to(name, { y: -24, opacity: 0, duration: 0.3 }, 1.3);
  if (fx.heroes || fx.cards) {
    line.to(sigil, { scale: 1.5, opacity: 0, duration: 0.45 }, 1.3);
  } else flyTo(line, fx.id === "eye" ? fx.from : fx.ids[0], 1.35);
  line.addLabel("hit", fx.heroes || fx.cards ? 1.6 : 1.9);
  line.set(sigil, { opacity: 0 }, "hit");
  effects[fx.id](line, fx);
  line.to({}, { duration: 0.35 });
  fxLine = line;
  line.play();
}

function popIn() {
  gsap.from(".rmap-node", {
    scale: 0,
    opacity: 0,
    duration: 0.5,
    stagger: { amount: 0.6, from: "start" },
    ease: "back.out(2)",
  });
  gsap.from(".rmap-edge", { opacity: 0, duration: 1, delay: 0.3 });
}

function animate(intro = true) {
  context?.revert();
  if (!root.value) return;
  context = gsap.context(() => {
    if (intro) popIn();
    gsap.to(".rmap-node.is-live .rmap-medal", {
      y: -5,
      repeat: -1,
      yoyo: true,
      duration: 0.8,
      ease: "sine.inOut",
    });
    gsap.to(".rmap-edge.is-live, .rmap-edge.is-walked", {
      strokeDashoffset: -24,
      repeat: -1,
      duration: 1.4,
      ease: "none",
    });
    gsap.to(".rmap-fog ellipse", {
      x: 40,
      repeat: -1,
      yoyo: true,
      duration: 9,
      stagger: 0.8,
      ease: "sine.inOut",
    });
    gsap.to(".rmap-bossglow", {
      opacity: 0.55,
      repeat: -1,
      yoyo: true,
      duration: 2.2,
      ease: "sine.inOut",
    });
    gsap.to(".rmap-token img", {
      y: -4,
      repeat: -1,
      yoyo: true,
      duration: 0.9,
      ease: "sine.inOut",
    });
    const focus =
      root.value.querySelector(".rmap-node.is-live") ||
      root.value.querySelector(".rmap-token");
    const box = root.value.querySelector(".rmap-scroll");
    if (!intro || !focus) return;
    if (wide.value) {
      const spot = focus.getBoundingClientRect();
      const frame = box.getBoundingClientRect();
      box.scrollTo({
        left: box.scrollLeft + spot.left - frame.left - frame.width / 2,
        behavior: "smooth",
      });
    } else {
      focus.scrollIntoView({
        block: "center",
        inline: "center",
        behavior: "smooth",
      });
    }
  }, root.value);
}

watch(
  () => [
    props.pos,
    props.reachable.join(),
    props.targets?.join(),
    props.marked,
    props.fx,
    wide.value,
  ],
  async (now, before) => {
    await nextTick();
    if (props.fx) {
      if (props.fx !== before[4]) playFx();
    } else animate(!before[4]);
  },
);

onMounted(async () => {
  await nextTick();
  if (props.fx) playFx();
  else animate();
});

onBeforeUnmount(() => {
  fxLine?.kill();
  context?.revert();
});
</script>

<style scoped>
.rmap {
  position: relative;
  width: 100%;
  margin: 0 auto;
}

.rmap-scroll {
  overflow: auto;
  max-width: 100%;
  padding-bottom: 6px;
  -webkit-overflow-scrolling: touch;
}

.rmap-frame {
  position: relative;
  width: 100%;
  min-width: 600px;
  max-width: 760px;
  margin: 0 auto;
  border: 3px solid #5a4630;
  border-radius: 14px;
  box-shadow:
    0 0 0 2px #1b130a,
    0 0 0 5px #8a6c43,
    0 24px 50px rgba(0, 0, 0, 0.6);
  overflow: hidden;
}

.rmap.is-wide .rmap-frame {
  min-width: var(--span);
  max-width: 1500px;
}

.rmap-svg {
  display: block;
  width: 100%;
  height: auto;
}

.rmap-zone {
  fill: rgba(255, 236, 200, 0.55);
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 3px;
  text-transform: uppercase;
}

.rmap-edge {
  stroke: rgba(235, 215, 170, 0.3);
  stroke-width: 2.2;
  stroke-dasharray: 3 9;
}

.rmap-edge.is-walked {
  stroke: #e0b25c;
  stroke-width: 3;
  stroke-dasharray: 12 12;
  opacity: 0.9;
}

.rmap-edge.is-live {
  stroke: #fff2c9;
  stroke-width: 3.2;
  stroke-dasharray: 12 12;
}

.rmap-fxedge {
  fill: none;
  stroke: #9dffd0;
  stroke-width: 5;
  stroke-linecap: round;
  stroke-dasharray: 1;
  opacity: 0;
  filter: drop-shadow(0 0 6px #2fe08a);
}

.rmap-fxmark {
  --tone: #4fe3a0;
  position: absolute;
  z-index: 8;
  width: 0;
  height: 0;
  pointer-events: none;
}

.rmap-fxmark.fx-eye,
.rmap-fxmark.fx-boss {
  --tone: #ffe45c;
}

.rmap-fxmark.fx-tears {
  --tone: #7fc4ff;
}

.rmap-fxmark.fx-ashes {
  --tone: #b8b2ad;
}

.rmap-fxmark.fx-life,
.rmap-fxmark.fx-void {
  --tone: #7fd8ff;
}

.rmap-fxmark.fx-flame {
  --tone: #ff8a3c;
}

.rmap-fxring,
.rmap-fxicon,
.rmap-fxslash {
  position: absolute;
  opacity: 0;
}

.rmap-fxring {
  left: -32px;
  top: -32px;
  width: 64px;
  height: 64px;
  border: 4px solid var(--tone);
  border-radius: 50%;
  box-shadow: 0 0 22px var(--tone);
}

.rmap-fxicon {
  left: -23px;
  top: -23px;
}

.rmap-fxicon :deep(.ricon) {
  background: linear-gradient(180deg, #fff, var(--tone) 70%);
}

.rmap-fxslash {
  left: -95px;
  top: -4px;
  width: 190px;
  height: 8px;
  rotate: -38deg;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 18px 4px #4fe3a0;
}

.rmap-node {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 0;
  background: none;
  border: none;
  color: inherit;
  cursor: default;
}

.rmap-medal {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 40%, #2b241b 0 55%, #0e0b08 100%) padding-box,
    var(--ring) border-box;
  border: 4px solid transparent;
  box-shadow:
    inset 0 0 8px rgba(0, 0, 0, 0.9),
    0 4px 10px rgba(0, 0, 0, 0.65);
}

.m-gold {
  --ring: linear-gradient(150deg, #fff3b0, #d9a520 45%, #7a5208 75%, #f7dc7a);
}

.m-jade {
  --ring: linear-gradient(150deg, #dcffe9, #2fc07d 45%, #0a5132 75%, #8affc4);
}

.m-silver {
  --ring: linear-gradient(150deg, #ffffff, #b9c2cc 45%, #5b6573 75%, #e3e8ee);
}

.m-bronze {
  --ring: linear-gradient(150deg, #ffd7a8, #c97b3a 45%, #6d3a14 75%, #e6a76a);
}

.m-ruby {
  --ring: linear-gradient(150deg, #ffd0d0, #d9393b 45%, #6d0f13 75%, #ff8e8e);
}

.rmap-node.is-visited .rmap-medal {
  filter: brightness(0.8);
}

.rmap-seal {
  position: absolute;
  right: -8px;
  bottom: -8px;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #a31f2d;
  color: #ffe9c2;
  font-size: 12px;
  font-weight: 900;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.6);
}

.rmap-node.is-live {
  cursor: pointer;
}

.rmap-node.is-live .rmap-medal {
  box-shadow:
    inset 0 0 8px rgba(0, 0, 0, 0.9),
    0 0 0 3px rgba(255, 255, 255, 0.14),
    0 0 24px var(--c);
}

.rmap-node.is-marked .rmap-medal {
  outline: 3px dashed #7dffc0;
  outline-offset: 5px;
}

.rmap-node.is-live:hover .rmap-medal {
  filter: brightness(1.25);
}

.rmap-node.is-boss .rmap-medal {
  width: 84px;
  height: 84px;
  border-width: 5px;
}

.rmap-tip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  z-index: 6;
  padding: 4px 10px;
  border: 1px solid var(--c);
  border-radius: 6px;
  background: rgba(10, 8, 6, 0.95);
  color: #ffecc8;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  white-space: nowrap;
  transform: translateX(-50%);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.7);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.12s;
}

.rmap-node:hover,
.rmap-node:focus-visible {
  z-index: 5;
}

.rmap-node:hover .rmap-tip,
.rmap-node:focus-visible .rmap-tip {
  opacity: 1;
  visibility: visible;
}

.rmap-token {
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 3;
  transition:
    left 0.9s ease,
    top 0.9s ease;
}

.rmap-token img {
  width: 44px;
  height: 44px;
  object-fit: cover;
  object-position: top;
  border-radius: 50%;
  border: 3px solid #e0b25c;
  box-shadow:
    0 0 0 2px #1b130a,
    0 4px 12px rgba(0, 0, 0, 0.7);
}

@media (max-width: 560px) {
  .rmap-medal {
    width: 42px;
    height: 42px;
    border-width: 3px;
  }

  .rmap-node.is-boss .rmap-medal {
    width: 62px;
    height: 62px;
  }
}
</style>

<style>
@keyframes rmap-flicker {
  from {
    transform: scale(1, 0.85);
    opacity: 0.6;
  }
  to {
    transform: scale(1.1, 1.15);
    opacity: 1;
  }
}

.rmap-fire {
  animation: rmap-flicker 1.4s ease-in-out infinite alternate;
  transform-box: fill-box;
  transform-origin: 50% 100%;
}

.rmap-pulse {
  animation: rmap-pulse 2.2s ease-in-out infinite alternate;
}

.rmap-drift {
  animation: rmap-drift 9s ease-in-out infinite alternate;
}

.rmap-heli {
  animation: rmap-heli 14s linear infinite;
}

.rmap-sweep {
  animation: rmap-sweep 7s ease-in-out infinite alternate;
}

.rmap-sweep-b {
  animation-duration: 9s;
  animation-direction: alternate-reverse;
}

.rmap-fly {
  animation: rmap-fly 22s linear infinite;
}

.rmap-flak {
  animation: rmap-flak 1.8s ease-in-out infinite;
  transform-box: fill-box;
  transform-origin: center;
}

.rmap-blink {
  animation: rmap-blink 1.6s steps(2, end) infinite;
}

@keyframes rmap-pulse {
  from {
    opacity: 0.6;
  }
  to {
    opacity: 1;
  }
}

@keyframes rmap-drift {
  from {
    transform: translateX(-12px);
  }
  to {
    transform: translateX(12px);
  }
}

@keyframes rmap-heli {
  from {
    transform: translate(-80px, 150px);
  }
  to {
    transform: translate(720px, 110px);
  }
}

@keyframes rmap-sweep {
  from {
    transform: rotate(-14deg);
  }
  to {
    transform: rotate(14deg);
  }
}

@keyframes rmap-fly {
  from {
    transform: translate(-80px, 120px);
  }
  to {
    transform: translate(720px, 90px);
  }
}

@keyframes rmap-flak {
  0%,
  100% {
    opacity: 0.2;
    transform: scale(0.7);
  }
  50% {
    opacity: 1;
    transform: scale(1.2);
  }
}

@keyframes rmap-blink {
  from {
    opacity: 1;
  }
  to {
    opacity: 0.2;
  }
}
</style>
