<template>
  <div class="tf">
    <p class="tf-note">{{ t(still ? "fxLabCalm" : "fxLabNote") }}</p>

    <div class="tf-stage">
      <div class="tf-board">
        <GameBoard
          :key="map.id"
          :map="map"
          :players="players"
          :tokens="tokens"
          :fx="fx"
          :doors="doors"
          :flying="sceneFlying"
        />
        <BoardScene
          ref="layer"
          :map="map"
          :players="players"
          :event="sceneEvent"
          :speed="speed"
        />
      </div>
      <div class="tf-bar">
        <div class="tf-now" aria-live="polite">
          <strong>{{ current.name }}</strong>
          <span>{{ current.text }}</span>
        </div>
        <div class="tf-actions">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            @click="choose(current.id)"
          >
            {{ t("fxLabAgain") }}
          </button>
          <button
            type="button"
            class="btn btn-outline-light btn-sm"
            @click="toggleAll"
          >
            {{ t(tour ? "fxLabStop" : "fxLabAll") }}
          </button>
          <label class="tf-slow">
            <input v-model="slow" type="checkbox" />
            {{ t("fxLabSlow") }}
          </label>
        </div>
      </div>
    </div>

    <section v-for="group in groups" :key="group.title" class="tf-group">
      <h2 v-if="group.title">{{ group.title }}</h2>
      <div class="tf-list">
        <button
          v-for="item in group.items"
          :key="item.id"
          type="button"
          class="tf-token"
          :class="{ 'is-on': item.id === current.id }"
          :aria-pressed="item.id === current.id"
          @click="choose(item.id)"
        >
          <img
            :src="item.image"
            :class="{ 'is-wide': item.wide }"
            alt=""
            loading="lazy"
          />
          <span>{{ item.name }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { useBoardScenes } from "../composables/useBoardScenes";
import { gameMaps } from "../gameMaps";
import { tokenIds } from "../gameTokens";
import { sceneOf } from "../scenes/index.js";
import BoardScene from "./BoardScene.vue";
import GameBoard from "./GameBoard.vue";

const props = defineProps({
  groups: { type: Array, required: true },
  hero: { type: String, default: "alice" },
});

const { t } = useDraftState();
const order = computed(() => props.groups.flatMap((group) => group.items));

const still = Boolean(
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
);
const picked = ref(order.value[0].id);
const current = computed(() =>
  order.value.find((item) => item.id === picked.value),
);
const slow = ref(false);
const tour = ref(false);
const speed = ref(1);
const fx = ref([]);
const layer = ref(null);
const players = ref({});
const tokens = ref([]);
const doors = ref([]);
let seq = 0;
let timers = [];

const map = computed(() =>
  gameMaps.find((item) => item.id === current.value.map),
);

const { sceneEvent, sceneFlying, clearScenes } = useBoardScenes(
  () => fx.value,
  () => speed.value,
);

const later = (action, ms) => timers.push(setTimeout(action, ms / speed.value));
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const spaceOf = (id) => map.value.spaces.find((space) => space.id === id);

const setup = () => {
  const { token, danger } = current.value;
  const { spaces, width, height } = map.value;
  const ids = tokenIds("scheme", map.value.id);
  const slots = (map.value.tokenSlots || []).filter(
    (slot) => slot.kind === "scheme",
  );
  tokens.value = slots.map((slot, i) => ({
    id: ids[i],
    kind: "scheme",
    space: slot.space,
  }));
  const middle = { x: width / 2 - 120, y: height / 2 + 20 };
  const start = token
    ? spaceOf(tokens.value.find((item) => item.id === token).space)
    : danger
      ? spaceOf(map.value.danger[0].split("|")[0])
      : [...spaces].sort((a, b) => gap(a, middle) - gap(b, middle))[0];
  const free = spaces
    .filter((space) => space !== start)
    .sort((a, b) => gap(a, start) - gap(b, start));
  const mates = free.filter((space) =>
    space.zones.some((zone) => start.zones.includes(zone)),
  );
  const foe = token
    ? mates.find((space) => gap(space, start) > 230) || mates.at(-1) || free[3]
    : free.find((space) => gap(space, start) > 270 && space.x > start.x) ||
      free[4];
  const side = spaceOf(foe.links.find((id) => id !== start.id) || free[1].id);
  const rest = free.filter((space) => space !== foe && space !== side);
  const kid = (id, name, space, maxHp) => ({
    id,
    name,
    space: space.id,
    hp: maxHp - 2,
    maxHp,
  });
  const alone = props.hero !== "alice";
  players.value = {
    p1: {
      heroId: props.hero,
      space: start.id,
      hp: 7,
      maxHp: 13,
      sidekicks: alone ? [] : [kid("k1", "Jabberwock", rest[1], 8)],
    },
    p2: {
      heroId: alone ? "bigfoot" : "medusa",
      space: foe.id,
      hp: 14,
      maxHp: 16,
      sidekicks: alone ? [kid("k2", "Jackalope", side, 8)] : [],
    },
  };
};

const eventFor = () => {
  const item = current.value;
  const { p1, p2 } = players.value;
  const { spaces } = map.value;
  const home = spaceOf(p1.space);
  const foe = { owner: "p2", fighter: "hero", space: p2.space };
  const taken = [p1, p2].flatMap((player) => [
    player.space,
    ...player.sidekicks.map((kid) => kid.space),
  ]);
  const open = spaces.filter((space) => !taken.includes(space.id));
  const nearest = (from, far) =>
    [...open].sort(
      (a, b) => Math.abs(gap(a, from) - far) - Math.abs(gap(b, from) - far),
    )[0].id;
  const event = {
    id: ++seq,
    type: item.token ? "token" : "scene",
    player: "p1",
    fighter: "hero",
    token: item.token,
    scene: item.scene,
    at: p1.space,
    space: p1.space,
    mode: item.mode,
    count: item.count,
    targets: item.scene ? [foe] : undefined,
  };
  if (item.token === "rocket-pack") event.to = nearest(home, 620);
  if (item.token === "laser-turret") event.targets = [foe];
  if (item.move) event.to = nearest(home, item.move);
  if (item.push) {
    const link = spaceOf(p2.space).links.find((id) => !taken.includes(id));
    event.to = link || nearest(spaceOf(p2.space), 130);
    event.flyer = { owner: "p2", fighter: "hero" };
  }
  if (item.pack)
    event.targets = [
      foe,
      ...p2.sidekicks.map((kid) => ({
        owner: "p2",
        fighter: kid.id,
        space: kid.space,
      })),
    ];
  if (item.token === "electrified-floor") {
    event.zone = spaces
      .filter((space) => space.zones.some((zone) => home.zones.includes(zone)))
      .map((space) => space.id);
    event.targets = [
      foe,
      ...p1.sidekicks.map((kid) => ({
        owner: "p1",
        fighter: kid.id,
        space: kid.space,
      })),
      { owner: "p1", fighter: "hero", space: p1.space },
    ].filter((target) => event.zone.includes(target.space));
  }
  return event;
};

const settle = (event) => {
  const item = current.value;
  const change = (type, player, fighter, n) => {
    const state = players.value[player];
    const unit =
      fighter === "hero"
        ? state
        : state.sidekicks.find((kid) => kid.id === fighter);
    unit.hp += type === "heal" ? n : -n;
    return { id: ++seq, type, player, fighter, n };
  };
  const extra = [];
  if (event.to) players.value[event.flyer?.owner || "p1"].space = event.to;
  if (item.heal) extra.push(change("heal", "p1", "hero", item.heal));
  if (item.self) extra.push(change("damage", "p1", "hero", item.self));
  if (item.harm)
    for (const target of item.pack
      ? event.targets.slice(1)
      : event.targets || [])
      extra.push(change("damage", target.owner, target.fighter, item.harm));
  return extra;
};

const lasts = (item) =>
  item.danger || item.door
    ? 2200
    : sceneOf({
        type: item.token ? "token" : "scene",
        token: item.token,
        scene: item.scene,
      }).ms + 250;

const halt = () => {
  timers.forEach(clearTimeout);
  timers = [];
  clearScenes();
};

const launch = () => {
  const item = current.value;
  if (item.door) {
    const ids = map.value.doors.map((door) => door.id);
    doors.value = doors.value.length ? [] : ids;
    later(() => (doors.value = doors.value.length ? [] : ids), 1400);
    return;
  }
  if (item.danger) {
    const [from, to] = map.value.danger[0].split("|");
    players.value.p1.space = to;
    players.value.p1.hp -= 1;
    fx.value = [
      ...fx.value.slice(-20),
      {
        id: ++seq,
        type: "danger",
        player: "p1",
        fighter: "hero",
        from,
        to,
        space: to,
      },
      { id: ++seq, type: "damage", player: "p1", fighter: "hero", n: 1 },
    ];
    return;
  }
  const event = eventFor();
  fx.value = [...fx.value.slice(-20), event, ...settle(event)];
  tokens.value = tokens.value.filter((token) => token.id !== item.token);
};

const play = async (id) => {
  halt();
  picked.value = id;
  speed.value = slow.value ? 0.35 : 1;
  setup();
  await nextTick();
  later(launch, 450);
  if (!tour.value) return;
  later(
    () => {
      const list = order.value;
      const next = list[list.findIndex((item) => item.id === id) + 1];
      if (next) play(next.id);
      else tour.value = false;
    },
    lasts(current.value) + 1500,
  );
};

const choose = (id) => {
  tour.value = false;
  play(id);
};
const toggleAll = () => {
  tour.value = !tour.value;
  if (tour.value) play(order.value[0].id);
  else halt();
};

const sample = async (id, time) => {
  halt();
  picked.value = id;
  setup();
  await nextTick();
  layer.value.seek(eventFor(), time);
};
defineExpose({ sample });

setup();
onMounted(() => play(order.value[0].id));
onBeforeUnmount(halt);
</script>

<style scoped>
.tf {
  padding-bottom: 48px;
  color: var(--text-white);
}

.tf-note {
  margin-bottom: 12px;
  opacity: 0.85;
}

.tf-stage {
  position: sticky;
  top: 0;
  z-index: 5;
  margin-inline: -8px;
  padding: 8px;
  border-radius: 0 0 16px 16px;
  background: var(--bg-dark);
}

.tf-board {
  position: relative;
  width: min(100%, calc(62dvh * 1.54));
  margin-inline: auto;
}

.tf-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 20px;
  margin-top: 10px;
}

.tf-now {
  display: grid;
  flex: 1 1 260px;
  min-height: 44px;
  font-size: 14px;
}

.tf-now span {
  color: var(--text-muted);
}

.tf-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}

.tf-slow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  font-size: 14px;
  cursor: pointer;
}

.tf-group {
  margin-top: 20px;
}

.tf-group h2 {
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 800;
}

.tf-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 10px;
}

.tf-token {
  display: grid;
  gap: 6px;
  align-content: start;
  padding: 8px;
  border: 2px solid var(--border-medium);
  border-radius: 12px;
  background: var(--bg-slate);
  color: var(--text-white);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
  cursor: pointer;
}

.tf-token img {
  width: 100%;
  border-radius: 8px;
}

.tf-token img.is-wide {
  aspect-ratio: 1;
  object-fit: cover;
}

.tf-token.is-on {
  border-color: var(--color-warning);
}

.tf-token:focus-visible {
  outline: 3px solid var(--color-player);
  outline-offset: 2px;
}
</style>
