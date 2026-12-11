<template>
  <div class="rp" :class="'rp-' + tier" :title="hint">
    <div ref="host" class="rp-canvas"></div>
    <div class="rp-body">
      <RogueIcon :name="icon" :metal="metal" size="26px" />
      <div class="rp-text">
        <b>{{ label }}</b>
        <small>{{ month }}</small>
      </div>
      <span v-if="showPlace" class="rp-place">#{{ place }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import RogueIcon from "./RogueIcon.vue";
import { libFrameDefs } from "../profile/libFrames/index.js";

const W = 216;
const H = 70;

const looks = {
  top100: {
    lib: "g-obsidian",
    rim: "#cbd5e1",
    metal: "silver",
    icon: "laurels",
  },
  top50: { lib: "g-emerald", rim: "#a7f3d0", metal: "silver", icon: "laurels" },
  top20: {
    lib: "g-sapphire",
    rim: "#bfdbfe",
    metal: "silver",
    icon: "laurels",
  },
  top10: { lib: "g-amethyst", rim: "#e9d5ff", metal: "gold", icon: "laurels" },
  p3: {
    lib: "g-bronze",
    rim: "#fed7aa",
    metal: "bronze",
    icon: "trophy",
    gem: "#f97316",
  },
  p2: { lib: "g-silver", rim: "#f1f5f9", metal: "silver", icon: "trophy" },
  p1: {
    lib: "g-gold",
    rim: "#fef08a",
    metal: "gold",
    icon: "crownedSkull",
    twinkle: 1.4,
  },
};

const props = defineProps({
  tier: { type: String, required: true },
  season: { type: String, required: true },
  place: { type: Number, default: 0 },
  field: { type: Number, default: 0 },
  L: { type: Object, required: true },
  motion: { type: Boolean, default: true },
});

const host = ref(null);
const look = computed(() => looks[props.tier] || looks.top100);
const icon = computed(() => look.value.icon);
const metal = computed(() => look.value.metal);
const label = computed(() => props.L.rating.tiers[props.tier] || props.tier);
const showPlace = computed(
  () => props.place > 3 && !["p1", "p2", "p3"].includes(props.tier),
);
const month = computed(() => {
  const [year, mon] = props.season.split("-");
  return `${props.L.rating.months[Number(mon) - 1] || mon} ${year}`;
});
const hint = computed(() =>
  props.place
    ? `${label.value} · #${props.place}${props.field ? " / " + props.field : ""} · ${month.value}`
    : label.value,
);

let inst = null;
let token = 0;
let shown = true;
let observer = null;
const reduced =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const sync = () => inst && inst.set(shown && props.motion && !reduced);

const mount = async () => {
  token++;
  const current = token;
  if (inst) inst.destroy();
  inst = null;
  const base = libFrameDefs[look.value.lib]?.opts || {};
  const opts = {
    ...base,
    rim: look.value.rim,
    gem: look.value.gem ?? base.gem,
    twinkle: look.value.twinkle ?? base.twinkle,
    sweep: base.sweep || 0.3,
  };
  const mod = await import("../profile/libFrames/polyPlate.js");
  if (current !== token || !host.value) return;
  host.value.replaceChildren();
  inst = mod.default(host.value, opts, W, H);
  sync();
};

onMounted(() => {
  mount();
  observer = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    sync();
  });
  observer.observe(host.value);
});
watch(() => props.tier, mount);
watch(() => props.motion, sync);
onBeforeUnmount(() => {
  token++;
  if (observer) observer.disconnect();
  if (inst) inst.destroy();
  inst = null;
});
</script>

<style scoped>
.rp {
  position: relative;
  width: 216px;
  height: 70px;
  flex: none;
  color: #fff;
}

.rp-canvas {
  position: absolute;
  inset: 0;
}

.rp-canvas :deep(canvas) {
  display: block;
}

.rp-body {
  position: absolute;
  inset: 7px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.rp-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.15;
}

.rp-text b {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
}

.rp-text small {
  font-size: 12px;
  opacity: 0.85;
  text-transform: capitalize;
}

.rp-place {
  margin-left: auto;
  font-size: 13px;
  font-weight: 700;
  opacity: 0.8;
}

.rp-p1 .rp-text b {
  color: #fde68a;
}

.rp-p2 .rp-text b {
  color: #e2e8f0;
}

.rp-p3 .rp-text b {
  color: #fdba74;
}

.rp-top10 .rp-text b {
  color: #e9d5ff;
}

.rp-top20 .rp-text b {
  color: #bfdbfe;
}

.rp-top50 .rp-text b {
  color: #a7f3d0;
}
</style>
