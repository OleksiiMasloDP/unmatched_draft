<template>
  <div class="mv-modal" @click.self="emit('close')">
    <div
      class="mv-box"
      role="dialog"
      aria-modal="true"
      :aria-label="t('moveStyleTitle')"
    >
      <h3 class="mv-title">{{ t("moveStyleTitle") }}</h3>
      <p class="mv-note">{{ t("moveStyleNote") }}</p>

      <div class="mv-list" role="radiogroup">
        <button
          v-for="id in MOVE_STYLES"
          :key="id"
          type="button"
          role="radio"
          class="mv-card"
          :class="{ 'is-on': moveStyle === id }"
          :aria-checked="moveStyle === id"
          @click="moveStyle = id"
        >
          <strong>{{ t("moveStyle_" + id) }}</strong>
          <span>{{ t("moveStyleNote_" + id) }}</span>
        </button>
      </div>

      <div class="mv-board" @pointerdown.capture="takeOver">
        <GameBoard
          :map="map"
          :view="view"
          :players="players"
          :options="options"
          :costs="showPlan ? plan.costs : {}"
          :active="active ? { player: 'p1', fighter: active } : null"
          :plan="showPlan ? plan : null"
          :drag="moveStyle === 'drag' && !walking && !demo"
          :grabs="showPlan ? [] : options"
          :trail="trail"
          @select="onSelect"
          @grab="pick"
          @route="walk"
        >
          <g
            v-if="demo && finger"
            class="mv-finger"
            :class="{ 'is-down': finger.down }"
            :style="{ transform: `translate(${finger.x}px, ${finger.y}px)` }"
          >
            <circle r="34" />
            <circle class="mv-finger-dot" r="15" />
          </g>
        </GameBoard>
      </div>

      <div class="mv-foot">
        <span>{{ t(demo ? "moveStyleWatch" : "moveStyleTry") }}</span>
        <button
          v-if="!demo"
          type="button"
          class="btn btn-sm btn-outline-light"
          @click="reset"
        >
          {{ t("moveStyleReset") }}
        </button>
        <button
          type="button"
          class="btn btn-sm btn-success"
          @click="emit('close')"
        >
          {{ t("moveStyleDone") }}
        </button>
      </div>
    </div>
  </div>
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
import { useDraftState } from "../composables/useDraftState";
import { MOVE_STYLES, moveStyle } from "../composables/useMoveStyle";
import { getMap } from "../gameMaps";
import GameBoard from "./GameBoard.vue";

const emit = defineEmits(["close"]);
const { t } = useDraftState();

const STEPS = 3;
const map = getMap("marmoreal");
const WIDTH = map.width * 0.78;
const HEIGHT = map.height * 0.74;
const LEFT = (map.width - WIDTH) / 2;
const TOP = (map.height - HEIGHT) / 2 + map.height * 0.06;
const view = `${LEFT} ${TOP} ${WIDTH} ${HEIGHT}`;
const spaceAt = (id) => map.spaces.find((space) => space.id === id);
const visible = (id) => {
  const { x, y } = spaceAt(id);
  const edge = map.radius * 0.95;
  return (
    x > LEFT + edge &&
    x < LEFT + WIDTH - edge &&
    y > TOP + edge &&
    y < TOP + HEIGHT - edge
  );
};
const links = (id) => spaceAt(id).links.filter(visible);

const gapOf = (space) =>
  Math.hypot(space.x - map.width / 2, space.y - map.height / 2);
const hub = map.spaces
  .filter((space) => visible(space.id))
  .sort(
    (a, b) => links(b.id).length - links(a.id).length || gapOf(a) - gapOf(b),
  )[0];
const ring = (from, steps) => {
  const seen = new Map([[from, 0]]);
  const queue = [from];
  while (queue.length) {
    const id = queue.shift();
    if (seen.get(id) === steps) continue;
    for (const next of links(id)) {
      if (seen.has(next)) continue;
      seen.set(next, seen.get(id) + 1);
      queue.push(next);
    }
  }
  return seen;
};
const far = [...ring(hub.id, 9)].filter(([, gap]) => gap > 1);
const START = {
  hero: hub.id,
  sk1: far[0][0],
  sk2: far[1][0],
  foe: far.at(-1)[0],
};

const spots = reactive({ ...START });
const done = ref([]);
const active = ref(null);
const left = ref(STEPS);
const walking = ref(false);
const trail = ref(null);
const demo = ref(true);
const finger = ref(null);
let run = 0;

const players = computed(() => ({
  p1: {
    heroId: "elektra",
    space: spots.hero,
    hp: 7,
    sidekicks: ["sk1", "sk2"].map((id) => ({
      id,
      name: "The Hand",
      hp: 1,
      maxHp: 1,
      space: spots[id],
    })),
  },
  p2: { heroId: "medusa", space: spots.foe, hp: 16, sidekicks: [] },
}));

const makePlan = (from, steps, actor) => {
  const busy = Object.values(spots);
  const next = (path) =>
    path.length > steps
      ? []
      : links(path.at(-1))
          .filter((id) => id === from || !busy.includes(id))
          .map((id) => ({ id, cost: 1, via: [path.at(-1), id], risky: false }));
  const routes = {};
  const costs = {};
  const queue = [[from]];
  while (queue.length) {
    const path = queue.shift();
    for (const { id } of next(path)) {
      if (id === from || routes[id]) continue;
      routes[id] = [...path, id];
      costs[id] = path.length;
      queue.push(routes[id]);
    }
  }
  return {
    mover: "p1",
    actor,
    from,
    left: steps,
    exact: false,
    routes,
    costs,
    risky: [],
    next,
    line: (path) => path,
  };
};

const plan = computed(() =>
  active.value ? makePlan(spots[active.value], left.value, active.value) : null,
);
const showPlan = computed(
  () => Boolean(plan.value) && moveStyle.value !== "step" && !walking.value,
);
const options = computed(() => {
  if (walking.value) return [];
  if (!active.value)
    return ["hero", "sk1", "sk2"]
      .filter((id) => !done.value.includes(id))
      .map((id) => spots[id]);
  if (moveStyle.value === "step")
    return plan.value.next([spots[active.value]]).map((edge) => edge.id);
  return Object.keys(plan.value.routes);
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function clear() {
  Object.assign(spots, START);
  done.value = [];
  active.value = null;
  left.value = STEPS;
  walking.value = false;
  trail.value = null;
}

function finish() {
  done.value = [...done.value, active.value];
  active.value = null;
  left.value = STEPS;
  if (done.value.length < 3) return;
  const mark = run;
  setTimeout(() => {
    if (mark === run) clear();
  }, 1200);
}

function pick(space) {
  active.value = ["hero", "sk1", "sk2"].find((id) => spots[id] === space);
  left.value = STEPS;
}

function onSelect(space) {
  if (!active.value) {
    pick(space);
    return;
  }
  spots[active.value] = space;
  left.value -= 1;
  if (!left.value) finish();
}

async function walk(path) {
  const mark = run;
  walking.value = true;
  trail.value = path;
  for (const space of path.slice(1)) {
    spots[active.value] = space;
    await wait(300);
    if (mark !== run) return;
  }
  walking.value = false;
  trail.value = null;
  finish();
}

function reset() {
  run += 1;
  clear();
}

function takeOver() {
  if (!demo.value) return;
  demo.value = false;
  finger.value = null;
  reset();
}

async function show() {
  run += 1;
  const mark = run;
  clear();
  demo.value = true;
  const alive = () => mark === run;
  const to = (id, down = false) => {
    const { x, y } = spaceAt(id);
    finger.value = { x, y, down };
  };
  const tap = async (id) => {
    to(id);
    await wait(520);
    if (!alive()) return false;
    to(id, true);
    await wait(200);
    if (!alive()) return false;
    to(id);
    return true;
  };
  to(START.foe);
  await wait(500);
  while (alive()) {
    for (const unit of ["hero", "sk1", "sk2"]) {
      const style = moveStyle.value;
      if (!(await tap(spots[unit]))) return;
      pick(spots[unit]);
      const goal = Object.values(plan.value.routes)
        .filter((path) => path.length === STEPS + 1)
        .at(unit === "sk1" ? 0 : -1);
      const path = goal || Object.values(plan.value.routes).at(-1);
      if (!path) {
        finish();
        continue;
      }
      if (style === "step") {
        for (const space of path.slice(1)) {
          if (!(await tap(space))) return;
          onSelect(space);
        }
        if (active.value) finish();
      } else if (style === "tap") {
        to(path.at(-1));
        await wait(500);
        if (!alive()) return;
        trail.value = path;
        if (!(await tap(path.at(-1)))) return;
        await walk(path);
      } else {
        to(path[0], true);
        for (let i = 1; i < path.length; i += 1) {
          to(path[i], true);
          trail.value = path.slice(0, i + 1);
          await wait(430);
          if (!alive()) return;
        }
        to(path.at(-1));
        await walk(path);
      }
      await wait(350);
      if (!alive()) return;
    }
    await wait(1500);
    if (!alive()) return;
    clear();
    await wait(400);
  }
}

const onKey = (event) => {
  if (event.key === "Escape") emit("close");
};

watch(moveStyle, show);
onMounted(() => {
  window.addEventListener("keydown", onKey);
  show();
});
onBeforeUnmount(() => {
  run += 1;
  window.removeEventListener("keydown", onKey);
});
</script>

<style scoped>
.mv-modal {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: grid;
  place-items: center;
  padding: 12px;
  background: rgba(5, 8, 16, 0.82);
}

.mv-box {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(760px, 100%);
  max-height: 96dvh;
  padding: 18px;
  overflow-y: auto;
  border: 1px solid var(--border-medium);
  border-radius: 16px;
  background: var(--bg-slate, #182033);
  color: var(--text-white);
}

.mv-title,
.mv-note {
  margin: 0;
}

.mv-note {
  color: var(--text-muted);
}

.mv-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.mv-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border: 2px solid var(--border-medium);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.mv-card span {
  color: var(--text-muted);
  font-size: 0.82rem;
  line-height: 1.35;
}

.mv-card:hover {
  border-color: var(--color-info);
}

.mv-card.is-on {
  border-color: #ffd54a;
  background: rgba(255, 213, 74, 0.1);
}

.mv-card:focus-visible {
  outline: 3px solid #ffd54a;
  outline-offset: 2px;
}

.mv-board {
  overflow: hidden;
  border-radius: 12px;
}

.mv-foot {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mv-foot span {
  flex: 1;
  color: var(--text-muted);
}

.mv-finger {
  pointer-events: none;
  transition: transform 0.4s ease-in-out;
}

.mv-finger circle {
  fill: rgba(255, 255, 255, 0.28);
  stroke: #fff;
  stroke-width: 4;
  transition: r 0.15s;
}

.mv-finger .mv-finger-dot {
  fill: #fff;
}

.mv-finger.is-down circle:first-child {
  r: 24px;
  fill: rgba(255, 213, 74, 0.6);
}

@media (max-width: 560px) {
  .mv-box {
    padding: 14px;
  }

  .mv-list {
    grid-template-columns: 1fr;
  }
}
</style>
