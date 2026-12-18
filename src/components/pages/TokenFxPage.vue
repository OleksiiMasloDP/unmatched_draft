<template>
  <div class="tf container">
    <h1 class="page-main-title">{{ t("tokenFxTitle") }}</h1>
    <p class="tf-note">{{ t(still ? "tokenFxCalm" : "tokenFxNote") }}</p>

    <div class="tf-stage">
      <div class="tf-board">
        <GameBoard
          :key="map.id"
          :map="map"
          :players="players"
          :tokens="tokens"
          :fx="fx"
          :flying="tokenFlying"
        />
        <TokenFx
          ref="layer"
          :map="map"
          :players="players"
          :event="tokenEvent"
          :speed="speed"
        />
      </div>
      <div class="tf-bar">
        <div class="tf-now" aria-live="polite">
          <strong>{{ t("token_" + current) }}</strong>
          <span>{{ t("tokenDesc_" + current) }}</span>
        </div>
        <div class="tf-actions">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            @click="choose(current)"
          >
            {{ t("tokenFxAgain") }}
          </button>
          <button
            type="button"
            class="btn btn-outline-light btn-sm"
            @click="toggleAll"
          >
            {{ t(tour ? "tokenFxStop" : "tokenFxAll") }}
          </button>
          <label class="tf-slow">
            <input v-model="slow" type="checkbox" />
            {{ t("tokenFxSlow") }}
          </label>
        </div>
      </div>
    </div>

    <section v-for="group in groups" :key="group.map.id" class="tf-group">
      <h2>{{ group.map.name }}</h2>
      <div class="tf-list">
        <button
          v-for="id in group.ids"
          :key="id"
          type="button"
          class="tf-token"
          :class="{ 'is-on': id === current }"
          :aria-pressed="id === current"
          @click="choose(id)"
        >
          <img :src="TOKENS[id].image" alt="" />
          <span>{{ t("token_" + id) }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import { useTokenFx } from "../../composables/useTokenFx";
import { gameMaps } from "../../gameMaps";
import { TOKENS, tokenIds } from "../../gameTokens";
import { tokenFxMs } from "../../tokenFx/scenes.js";
import GameBoard from "../GameBoard.vue";
import TokenFx from "../TokenFx.vue";

const { t } = useDraftState();

const groups = gameMaps
  .map((map) => ({ map, ids: tokenIds("scheme", map.id) }))
  .filter((group) => group.ids.length);
const order = groups.flatMap((group) => group.ids);

const still = Boolean(
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
);
const current = ref(order[0]);
const slow = ref(false);
const tour = ref(false);
const speed = ref(1);
const fx = ref([]);
const layer = ref(null);
const players = ref({});
let seq = 0;
let timers = [];

const map = computed(() =>
  gameMaps.find((item) => item.id === TOKENS[current.value].map),
);
const slots = computed(() =>
  map.value.tokenSlots.filter((slot) => slot.kind === "scheme"),
);
const tokens = ref([]);

const { tokenEvent, tokenFlying } = useTokenFx(
  () => fx.value,
  () => speed.value,
);

const later = (action, ms) => timers.push(setTimeout(action, ms / speed.value));

const setup = () => {
  const ids = tokenIds("scheme", map.value.id);
  tokens.value = slots.value.map((slot, i) => ({
    id: ids[i],
    kind: "scheme",
    space: slot.space,
  }));
  const at = tokens.value.find((item) => item.id === current.value).space;
  const spaces = map.value.spaces;
  const start = spaces.find((space) => space.id === at);
  const near = (space) => Math.hypot(space.x - start.x, space.y - start.y);
  const free = spaces
    .filter((space) => space.id !== at)
    .sort((a, b) => near(a) - near(b));
  const mates = free.filter((space) =>
    space.zones.some((zone) => start.zones.includes(zone)),
  );
  const foe =
    mates.find((space) => near(space) > 230) || mates.at(-1) || free[3];
  const rest = free.filter((space) => space !== foe);
  const kid = (id, name, space, maxHp) => ({
    id,
    name,
    space: space.id,
    hp: maxHp - 2,
    maxHp,
  });
  players.value = {
    p1: {
      heroId: "alice",
      space: at,
      hp: 9,
      maxHp: 13,
      sidekicks: [kid("k1", "Jabberwock", rest[1], 8)],
    },
    p2: {
      heroId: "medusa",
      space: foe.id,
      hp: 14,
      maxHp: 16,
      sidekicks: [],
    },
  };
};

const eventFor = (id) => {
  const { p1, p2 } = players.value;
  const spaces = map.value.spaces;
  const home = spaces.find((space) => space.id === p1.space);
  const shares = (space) =>
    space.zones.some((zone) => home.zones.includes(zone));
  const event = {
    id: ++seq,
    type: "token",
    player: "p1",
    fighter: "hero",
    token: id,
    at: p1.space,
    space: p1.space,
  };
  const foe = { owner: "p2", fighter: "hero", space: p2.space };
  if (id === "rocket-pack") {
    const taken = [p1.space, p2.space, p1.sidekicks[0].space];
    event.to = spaces
      .filter((space) => !taken.includes(space.id))
      .sort(
        (a, b) =>
          Math.abs(Math.hypot(a.x - home.x, a.y - home.y) - 620) -
          Math.abs(Math.hypot(b.x - home.x, b.y - home.y) - 620),
      )[0].id;
  }
  if (id === "laser-turret") event.targets = [foe];
  if (id === "electrified-floor") {
    event.zone = spaces.filter(shares).map((space) => space.id);
    event.targets = [
      foe,
      {
        owner: "p1",
        fighter: "k1",
        space: p1.sidekicks[0].space,
      },
      { owner: "p1", fighter: "hero", space: p1.space },
    ].filter((item) => event.zone.includes(item.space));
  }
  return event;
};

const settle = (event) => {
  const { p1, p2 } = players.value;
  const change = (type, player, fighter, n) => {
    const unit = fighter === "hero" ? players.value[player] : p1.sidekicks[0];
    unit.hp += type === "heal" ? n : -n;
    return { id: ++seq, type, player, fighter, n };
  };
  const extra = [];
  if (event.to) p1.space = event.to;
  if (event.token === "laser-turret")
    extra.push(change("damage", "p2", "hero", 2));
  if (event.token === "first-aid-kit")
    extra.push(change("heal", "p1", "hero", 2));
  if (event.token === "xl-slushie") extra.push(change("heal", "p1", "hero", 3));
  if (event.token === "electrified-floor")
    for (const item of event.targets)
      extra.push(change("damage", item.owner, item.fighter, 1));
  return extra;
};

const halt = () => {
  timers.forEach(clearTimeout);
  timers = [];
};

const play = async (id) => {
  halt();
  current.value = id;
  speed.value = slow.value ? 0.35 : 1;
  setup();
  await nextTick();
  later(() => {
    const event = eventFor(id);
    fx.value = [...fx.value.slice(-20), event, ...settle(event)];
    tokens.value = tokens.value.filter((item) => item.id !== id);
  }, 450);
  if (tour.value) {
    later(
      () => {
        const next = order[order.indexOf(id) + 1];
        if (next) play(next);
        else tour.value = false;
      },
      tokenFxMs(id) + 1500,
    );
  }
};

const choose = (id) => {
  tour.value = false;
  play(id);
};
const toggleAll = () => {
  tour.value = !tour.value;
  if (tour.value) play(order[0]);
  else halt();
};

const sample = async (id, time) => {
  halt();
  current.value = id;
  setup();
  await nextTick();
  layer.value.seek(eventFor(id), time);
};
defineExpose({ sample });

setup();
onMounted(() => play(order[0]));
onBeforeUnmount(halt);
</script>

<style scoped>
.tf {
  padding-block: 24px 48px;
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
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  max-width: 560px;
}

.tf-token {
  display: grid;
  gap: 6px;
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

.tf-token.is-on {
  border-color: var(--color-warning);
}

.tf-token:focus-visible {
  outline: 3px solid var(--color-player);
  outline-offset: 2px;
}
</style>
