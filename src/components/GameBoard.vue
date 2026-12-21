<template>
  <svg
    ref="root"
    class="game-board"
    :viewBox="view || `0 0 ${map.width} ${map.height}`"
    role="img"
    :aria-label="map.name"
    :class="{ 'is-danger': danger, 'is-dragging': pull }"
    @pointerdown="onPullStart"
    @pointermove="onPullMove"
    @pointerup="onPullEnd"
    @pointercancel="pull = null"
  >
    <image :href="map.image" :width="map.width" :height="map.height" />

    <g
      v-for="space in map.spaces"
      :key="space.id"
      class="board-space"
      :class="{
        'is-option': optionAt(space.id),
        'is-hazard': options.includes(space.id) && hazard.includes(space.id),
        'is-transit': largeMove?.transit?.includes(space.id),
      }"
      @click="onSpaceClick(space.id)"
      @mouseenter="hoverId = space.id"
      @mouseleave="hoverId = null"
    >
      <circle class="space-hit" :cx="space.x" :cy="space.y" :r="map.radius" />
      <circle
        v-if="optionAt(space.id)"
        class="option-ring"
        :cx="space.x"
        :cy="space.y"
        :r="map.radius + 4"
      />
      <g
        v-if="options.includes(space.id) && costs[space.id]"
        class="cost-badge"
        :transform="`translate(${space.x + map.radius * 0.72} ${space.y - map.radius * 0.72})`"
      >
        <circle :r="map.radius * 0.36" />
        <text text-anchor="middle" dominant-baseline="central">
          {{ costs[space.id] }}
        </text>
      </g>
      <circle
        v-if="marks[space.id]"
        class="mark-ring"
        :class="'is-' + marks[space.id]"
        :cx="space.x"
        :cy="space.y"
        :r="map.radius + 9"
      />
    </g>

    <RexPins v-if="pins.length" :pins="pins" :radius="map.radius" />

    <BoardDoors
      v-if="map.doors?.length"
      :map="map"
      :closed="doors"
      :options="doorOptions"
      @toggle="emit('door', $event)"
    />

    <defs>
      <pattern id="fog-dots" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.8" fill="#e8f5fb" />
        <circle cx="3" cy="3" r="0.8" fill="#e8f5fb" />
      </pattern>
      <g id="fog-wisp">
        <path
          class="fog-ink"
          d="M-24 6 C-34 -8 -18 -22 -4 -16 C-2 -32 22 -38 30 -22 C44 -22 50 -2 38 6 C44 20 24 30 12 22 C2 32 -18 28 -24 6 Z"
        />
        <path
          class="fog-body"
          d="M-24 6 C-34 -8 -18 -22 -4 -16 C-2 -32 22 -38 30 -22 C44 -22 50 -2 38 6 C44 20 24 30 12 22 C2 32 -18 28 -24 6 Z"
        />
        <path
          class="fog-dots"
          d="M-24 6 C-34 -8 -18 -22 -4 -16 C-2 -32 22 -38 30 -22 C44 -22 50 -2 38 6 C44 20 24 30 12 22 C2 32 -18 28 -24 6 Z"
        />
        <path
          class="fog-curl"
          d="M-8 4 C-10 -6 6 -10 10 -2 C14 6 2 12 -2 6 M18 -14 C26 -14 30 -6 26 0 M20 12 C26 12 30 8 31 4"
        />
      </g>
      <clipPath v-if="ghostSpace" :id="uid + '-ghost'">
        <circle :cx="ghostSpace.x" :cy="ghostSpace.y" r="30" />
      </clipPath>
      <clipPath
        v-for="player in ['p1', 'p2']"
        :id="`${uid}-token-${player}`"
        :key="player"
      >
        <circle
          v-if="players[player] && byId.has(players[player].space)"
          :cx="byId.get(players[player].space).x"
          :cy="byId.get(players[player].space).y"
          r="38"
        />
      </clipPath>
      <template v-for="player in ['p1', 'p2']" :key="'kc-' + player">
        <clipPath
          v-for="kid in visibleKids(player)"
          :id="`${uid}-kid-${player}-${kid.id}`"
          :key="kid.id"
        >
          <circle
            :cx="spot(player, kid).x"
            :cy="spot(player, kid).y"
            :r="spot(player, kid).r"
          />
        </clipPath>
      </template>
    </defs>

    <g
      v-for="shadow in shadowViews"
      :key="'shadow-' + shadow.space"
      class="board-shadow"
      :transform="`translate(${shadow.x} ${shadow.y})`"
    >
      <image
        :href="'images/tokens/shadow.webp'"
        x="-34"
        y="-24"
        width="68"
        height="48"
      />
    </g>

    <g
      v-for="track in trackViews"
      :key="'track-' + track.space"
      class="board-track"
      :transform="`translate(${track.x} ${track.y})`"
    >
      <image
        :href="'images/tokens/track.webp'"
        x="-18"
        y="-34"
        width="36"
        height="68"
      />
    </g>

    <g
      v-for="trap in trapViews"
      :key="'trap-' + trap.space"
      class="board-trap"
      :transform="`translate(${trap.x} ${trap.y})`"
    >
      <image
        :href="'images/tokens/trap.webp'"
        x="-30"
        y="-30"
        width="60"
        height="60"
      />
    </g>

    <g
      v-for="token in tokenViews"
      :key="token.id"
      class="board-token"
      @mouseenter="hoverToken = token.id"
      @mouseleave="hoverToken = null"
      @click.stop="pinToken = pinToken === token.id ? null : token.id"
    >
      <rect
        class="board-token-box"
        :x="token.x - 36"
        :y="token.y - 36"
        width="72"
        height="72"
        rx="10"
      />
      <image
        :href="token.image"
        :x="token.x - 34"
        :y="token.y - 34"
        width="68"
        height="68"
        preserveAspectRatio="xMidYMid slice"
      />
    </g>

    <g
      v-for="id in fog"
      :key="'fog-' + id"
      class="board-fog"
      :transform="`translate(${byId.get(id)?.x ?? 0} ${byId.get(id)?.y ?? 0})`"
    >
      <g v-for="(wisp, i) in fogWisps" :key="i" :transform="wisp.t">
        <use
          class="fog-wisp"
          href="#fog-wisp"
          :style="{ animationDelay: wisp.d }"
        />
      </g>
    </g>

    <g v-if="pathLine" class="move-path" :class="{ 'is-risky': pathRisky }">
      <polyline class="move-path-edge" :points="pathLine" />
      <polyline class="move-path-line" :points="pathLine" />
      <g
        v-for="(stop, index) in pathStops"
        :key="index + stop.id"
        :transform="`translate(${stop.x} ${stop.y})`"
      >
        <circle
          class="move-path-stop"
          :class="{ 'is-end': index === pathStops.length - 1 }"
          :r="index === pathStops.length - 1 ? map.radius * 0.5 : 17"
        />
        <text text-anchor="middle" dominant-baseline="central">
          {{ stop.n }}
        </text>
      </g>
    </g>

    <g v-for="player in ['p1', 'p2']" :key="player">
      <g
        v-if="
          players[player] &&
          !players[player].hidden &&
          byId.has(players[player].space) &&
          !hideHeroes
        "
        class="board-hero"
        :data-piece="player + '-hero'"
        :style="pulled(player + '-hero')"
        :transform="heroScale(player)"
        :class="[
          'is-' + player,
          {
            'is-hit': hit[player],
            'is-flying': flying === player + '-hero',
            'is-active':
              active && active.player === player && active.fighter === 'hero',
          },
        ]"
      >
        <g
          v-if="active && active.player === player && active.fighter === 'hero'"
          class="active-marker"
        >
          <circle
            class="active-halo"
            :cx="byId.get(players[player].space).x"
            :cy="byId.get(players[player].space).y"
            :r="isLarge(player) ? map.radius : 44"
          />
          <circle
            class="active-halo is-late"
            :cx="byId.get(players[player].space).x"
            :cy="byId.get(players[player].space).y"
            :r="isLarge(player) ? map.radius : 44"
          />
          <polygon
            class="active-arrow"
            :transform="isLarge(player) ? 'translate(0 -24)' : null"
            :points="`${byId.get(players[player].space).x - 16},${byId.get(players[player].space).y - 80} ${byId.get(players[player].space).x + 16},${byId.get(players[player].space).y - 80} ${byId.get(players[player].space).x},${byId.get(players[player].space).y - 58}`"
          />
        </g>
        <RexFigure
          v-if="isLarge(player)"
          v-show="!recast || ghostBody.owner !== player"
          :head="byId.get(players[player].space)"
          :tail="byId.get(players[player].tail)"
          :radius="map.radius"
          :owner="player"
          :hp="players[player].hp"
        />
        <template v-else>
          <circle
            :cx="byId.get(players[player].space).x"
            :cy="byId.get(players[player].space).y"
            r="38"
          />
          <text
            class="hero-initials"
            :x="byId.get(players[player].space).x"
            :y="byId.get(players[player].space).y + 9"
            text-anchor="middle"
          >
            {{ initials(players[player].heroId) }}
          </text>
          <image
            v-if="heroImage(players[player].heroId, players[player].skin)"
            :href="heroImage(players[player].heroId, players[player].skin)"
            :x="byId.get(players[player].space).x - 38"
            :y="byId.get(players[player].space).y - 38"
            width="76"
            height="76"
            preserveAspectRatio="xMidYMin slice"
            :clip-path="`url(#${uid}-token-${player})`"
            @error="failedImages[players[player].heroId] = true"
          />
          <g
            :transform="`translate(${byId.get(players[player].space).x + 30}, ${byId.get(players[player].space).y + 34})`"
          >
            <circle class="hp-badge" r="22" />
            <text class="hp-label" y="8" text-anchor="middle">
              {{ players[player].hp }}
            </text>
          </g>
        </template>
      </g>
    </g>

    <g v-for="player in ['p1', 'p2']" v-if="!hideHeroes" :key="'sk-' + player">
      <g
        v-for="kid in visibleKids(player)"
        :key="kid.id"
        class="board-hero board-sidekick"
        :data-piece="player + '-' + kid.id"
        :style="pulled(player + '-' + kid.id)"
        :class="[
          'is-' + player,
          { 'is-tiny': kid.small },
          {
            'is-hit': hit[player + '-' + kid.id],
            'is-flying': flying === player + '-' + kid.id,
            'is-active':
              active && active.player === player && active.fighter === kid.id,
          },
        ]"
      >
        <g
          v-if="active && active.player === player && active.fighter === kid.id"
          class="active-marker"
        >
          <circle
            class="active-halo"
            :cx="spot(player, kid).x"
            :cy="spot(player, kid).y"
            :r="spot(player, kid).r + 6"
          />
          <circle
            class="active-halo is-late"
            :cx="spot(player, kid).x"
            :cy="spot(player, kid).y"
            :r="spot(player, kid).r + 6"
          />
          <polygon
            class="active-arrow"
            :points="`${spot(player, kid).x - 14},${spot(player, kid).y - spot(player, kid).r - 40} ${spot(player, kid).x + 14},${spot(player, kid).y - spot(player, kid).r - 40} ${spot(player, kid).x},${spot(player, kid).y - spot(player, kid).r - 20}`"
          />
        </g>
        <circle
          :cx="spot(player, kid).x"
          :cy="spot(player, kid).y"
          :r="spot(player, kid).r"
        />
        <text
          v-if="!kid.small"
          class="hero-initials is-small"
          :x="byId.get(kid.space).x"
          :y="byId.get(kid.space).y + 8"
          text-anchor="middle"
        >
          {{ kid.name.slice(0, 2).toUpperCase() }}
        </text>
        <image
          v-if="kidImage(player, kid)"
          :href="kidImage(player, kid)"
          :x="spot(player, kid).x - spot(player, kid).r"
          :y="spot(player, kid).y - spot(player, kid).r"
          :width="spot(player, kid).r * 2"
          :height="spot(player, kid).r * 2"
          preserveAspectRatio="xMidYMin slice"
          :clip-path="`url(#${uid}-kid-${player}-${kid.id})`"
          @error="failedImages['kid-' + players[player].heroId] = true"
        />
        <g
          v-if="!kid.small"
          :transform="`translate(${byId.get(kid.space).x + 24}, ${byId.get(kid.space).y + 28})`"
        >
          <circle class="hp-badge" r="18" />
          <text class="hp-label is-small" y="7" text-anchor="middle">
            {{ kid.hp }}
          </text>
        </g>
      </g>
    </g>

    <BoardDanger
      v-if="map.danger?.length"
      :map="map"
      :strikes="strikes"
      @done="strikes = strikes.filter((item) => item.id !== $event)"
    />

    <g
      v-for="mark in insightViews"
      :key="'insight-' + mark.space"
      class="board-insight"
      :transform="`translate(${mark.x + 30} ${mark.y + 30})`"
    >
      <circle r="27" class="board-insight-back" />
      <image
        :href="'images/tokens/insight.webp'"
        x="-24"
        y="-24"
        width="48"
        height="48"
      />
      <g v-if="mark.count > 1" transform="translate(22 -22)">
        <circle r="13" class="board-insight-badge" />
        <text class="board-insight-count" text-anchor="middle" dy="5">
          {{ mark.count }}
        </text>
      </g>
    </g>

    <g
      v-for="item in footViews"
      :key="'foot-' + item.id"
      class="board-foot"
      :transform="`translate(${item.x} ${item.y})`"
    >
      <image
        :href="footImage"
        :x="-footSize / 2"
        :y="-footSize / 2"
        :width="footSize"
        :height="footSize"
      />
    </g>

    <g
      v-for="item in pathOptions"
      :key="'path-' + item.id"
      class="board-path-option"
      :class="{ 'is-pending': pending === item.id }"
      :transform="`translate(${item.x} ${item.y})`"
      @click="emit('select', item.id)"
    >
      <circle class="path-hit" :r="footSize * 0.75" />
      <circle class="path-ring" :r="footSize * 0.6" />
    </g>

    <g v-if="ghostBody" class="rex-ghost" :class="{ 'is-solid': recast }">
      <RexFigure
        :head="ghostBody.head"
        :tail="ghostBody.tail"
        :radius="map.radius"
        :owner="ghostBody.owner"
        :hp="recast ? players[ghostBody.owner].hp : null"
      />
    </g>

    <g v-if="ghostSpace" class="board-ghost">
      <circle :cx="ghostSpace.x" :cy="ghostSpace.y" r="30" />
      <image
        v-if="ghost.image"
        :href="ghost.image"
        :x="ghostSpace.x - 30"
        :y="ghostSpace.y - 30"
        width="60"
        height="60"
        preserveAspectRatio="xMidYMin slice"
        :clip-path="`url(#${uid}-ghost)`"
      />
    </g>

    <g
      v-for="item in floats"
      :key="item.id"
      class="board-float"
      :class="'is-' + item.type"
      :transform="`translate(${item.x}, ${item.y})`"
    >
      <text class="board-float-text" text-anchor="middle">{{ item.text }}</text>
    </g>
    <foreignObject
      v-if="tokenInfo"
      class="board-token-info"
      :x="tokenInfo.x"
      :y="tokenInfo.y"
      width="280"
      height="170"
    >
      <div class="token-info">
        <strong>{{ tokenInfo.name }}</strong>
        <span class="token-info-kind">{{ tokenInfo.kindLabel }}</span>
        <p>{{ tokenInfo.text }}</p>
      </div>
    </foreignObject>
    <slot />
  </svg>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  useId,
  watch,
} from "vue";
import { boardCount } from "../composables/useBoardActive";
import { getHero } from "../gameDecks";
import { useDraftState } from "../composables/useDraftState";
import { TOKENS } from "../gameTokens";
import { isPinnedLink, pinSpots } from "../rexPins";
import RexFigure from "./RexFigure.vue";
import RexPins from "./RexPins.vue";
import BoardDoors from "./BoardDoors.vue";
import BoardDanger from "./BoardDanger.vue";
import { STRIKE_AT } from "../boardFx";
import { planScenes } from "../composables/useBoardScenes";

const { t } = useDraftState();

const props = defineProps({
  map: {
    type: Object,
    required: true,
  },
  players: {
    type: Object,
    required: true,
  },
  options: {
    type: Array,
    default: () => [],
  },
  marks: {
    type: Object,
    default: () => ({}),
  },
  hazard: {
    type: Array,
    default: () => [],
  },
  doors: {
    type: Array,
    default: () => [],
  },
  doorOptions: {
    type: Array,
    default: () => [],
  },
  costs: {
    type: Object,
    default: () => ({}),
  },
  active: {
    type: Object,
    default: null,
  },
  fx: {
    type: Array,
    default: () => [],
  },
  tokens: {
    type: Array,
    default: () => [],
  },
  fog: {
    type: Array,
    default: () => [],
  },
  traps: {
    type: Array,
    default: () => [],
  },
  insight: {
    type: Array,
    default: () => [],
  },
  shadows: {
    type: Array,
    default: () => [],
  },
  tracks: {
    type: Array,
    default: () => [],
  },
  danger: {
    type: Boolean,
    default: false,
  },
  hideHeroes: {
    type: Boolean,
    default: false,
  },
  ghost: {
    type: Object,
    default: null,
  },
  pending: {
    type: String,
    default: null,
  },
  largeMove: {
    type: Object,
    default: null,
  },
  flying: {
    type: String,
    default: null,
  },
  view: {
    type: String,
    default: null,
  },
  plan: {
    type: Object,
    default: null,
  },
  drag: {
    type: Boolean,
    default: false,
  },
  grabs: {
    type: Array,
    default: () => [],
  },
  trail: {
    type: Array,
    default: null,
  },
});

const uid = "gb" + useId().replace(/[^\w-]/g, "");
const root = ref(null);
const pull = ref(null);
let quietUntil = 0;

const pointOf = (event) => {
  const matrix = root.value?.getScreenCTM();
  if (!matrix) return null;
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse(),
  );
};

const spaceNear = (point, reach) => {
  let best = null;
  for (const space of props.map.spaces) {
    const gap = Math.hypot(space.x - point.x, space.y - point.y);
    if (gap <= props.map.radius * reach && (!best || gap < best.gap))
      best = { id: space.id, gap };
  }
  return best?.id || null;
};

const grabAt = (event) => {
  if (!props.drag || pull.value) return null;
  const point = pointOf(event);
  const id = point && spaceNear(point, 1.1);
  if (!id) return null;
  if (props.plan?.from === id) return { id, point };
  return props.grabs.includes(id) ? { id, point, fresh: true } : null;
};

function onPullStart(event) {
  if (event.button) return;
  const grab = grabAt(event);
  if (!grab) return;
  event.preventDefault();
  root.value.setPointerCapture?.(event.pointerId);
  pull.value = {
    path: [grab.id],
    x: grab.point.x,
    y: grab.point.y,
    ox: grab.point.x,
    oy: grab.point.y,
    moved: false,
  };
  if (grab.fresh) emit("grab", grab.id);
}

function onPullMove(event) {
  const state = pull.value;
  if (!state) return;
  const point = pointOf(event);
  if (!point) return;
  state.x = point.x;
  state.y = point.y;
  if (Math.hypot(point.x - state.ox, point.y - state.oy) > 14)
    state.moved = true;
  const { plan } = props;
  if (!plan || plan.from !== state.path[0]) return;
  const id = spaceNear(point, 0.95);
  if (!id || id === state.path.at(-1)) return;
  const back = state.path.lastIndexOf(id);
  if (back >= 0) {
    state.path = state.path.slice(0, back + 1);
    return;
  }
  if (plan.next(state.path).some((edge) => edge.id === id)) {
    state.path = [...state.path, id];
    return;
  }
  for (const first of plan.next(state.path)) {
    const longer = [...state.path, first.id];
    if (plan.next(longer).some((edge) => edge.id === id)) {
      state.path = [...longer, id];
      return;
    }
  }
  if (plan.routes[id]) state.path = [...plan.routes[id]];
}

function onPullEnd() {
  const state = pull.value;
  if (!state) return;
  pull.value = null;
  quietUntil = Date.now() + 350;
  const { plan } = props;
  if (!plan || plan.from !== state.path[0] || state.path.length < 2) return;
  if (plan.exact && !samePath(state.path)) return;
  emit("route", state.path);
}

const samePath = (path) => props.plan.next(path).length === 0;

function onSpaceClick(id) {
  if (Date.now() < quietUntil) return;
  const option = optionAt(id);
  if (!option) return;
  if (props.plan?.routes[option]) emit("route", props.plan.routes[option]);
  else emit("select", option);
}

const pulled = (key) => {
  const state = pull.value;
  const { plan } = props;
  if (!state?.moved || !plan || plan.from !== state.path[0]) return null;
  if (key !== `${plan.mover}-${plan.actor}`) return null;
  return {
    transform: `translate(${state.x - state.ox}px, ${state.y - state.oy}px)`,
  };
};

const shownPath = computed(() => {
  if (pull.value) return pull.value.path;
  const hovered = props.plan?.routes[hoverId.value];
  if (hovered) return hovered;
  return props.trail;
});

const pathSpaces = computed(() => {
  const path = shownPath.value;
  if (!path || path.length < 2) return [];
  const ids = props.plan?.line?.(path) || path;
  return ids.map((id) => byId.value.get(id)).filter(Boolean);
});

const pathLine = computed(() =>
  pathSpaces.value.length > 1
    ? pathSpaces.value.map((space) => `${space.x},${space.y}`).join(" ")
    : null,
);

const pathStops = computed(() =>
  (shownPath.value || []).slice(1).flatMap((id, index) => {
    const space = byId.value.get(id);
    return space ? [{ id, x: space.x, y: space.y, n: index + 1 }] : [];
  }),
);

const pathRisky = computed(() => {
  const path = shownPath.value;
  if (!path || !props.plan) return false;
  return path.some(
    (id, i) =>
      i > 0 &&
      props.plan
        .next(path.slice(0, i))
        .some((edge) => edge.id === id && edge.risky),
  );
});

const blockTouch = (event) => {
  const touch = event.touches?.[0];
  if (event.touches?.length !== 1) return;
  if (pull.value || grabAt(touch)) event.preventDefault();
};

const optionAt = (id) => {
  if (props.options.includes(id)) return id;
  for (const player of ["p1", "p2"]) {
    const state = props.players[player];
    if (
      state?.tail === id &&
      !state.hidden &&
      props.options.includes(state.space)
    )
      return state.space;
  }
  return null;
};

const isLarge = (player) =>
  Boolean(getHero(props.players[player]?.heroId)?.large);

const pins = computed(() =>
  ["p1", "p2"].some(isLarge) ? pinSpots(props.map) : [],
);

const ghostBody = computed(() => {
  const plan = props.largeMove;
  const id = hoverId.value;
  if (!plan || !id || !props.options.includes(id)) return null;
  const at = (space) => byId.value.get(space);
  if (plan.head)
    return { head: at(plan.head), tail: at(id), owner: plan.owner };
  const links = at(id)?.links || [];
  const near = plan.ends.filter((end) => links.includes(end));
  const from =
    near.find((end) => !isPinnedLink(props.map.id, end, id)) || near[0];
  if (!from) return null;
  return { head: at(id), tail: at(from), owner: plan.owner };
});

const recast = computed(
  () =>
    Boolean(ghostBody.value) &&
    props.players[ghostBody.value.owner]?.space === ghostBody.value.head.id,
);

const hoverId = ref(null);

const ghostSpace = computed(() => {
  if (!props.ghost) return null;
  const id =
    props.pending ||
    (props.options.includes(hoverId.value) ? hoverId.value : null);
  return id ? byId.value.get(id) : null;
});

const SMALL_ARC = [205, 155, 250, 110];

const kidSpots = computed(() => {
  const spots = new Map();
  const groups = new Map();
  const crowd = new Set();
  for (const player of ["p1", "p2"]) {
    const data = props.players[player];
    if (!data) continue;
    if (!data.hidden) {
      crowd.add(data.space);
      if (data.tail) crowd.add(data.tail);
    }
    for (const kid of data.sidekicks || []) {
      if (kid.unplaced || !kid.space) continue;
      if (!kid.small) {
        crowd.add(kid.space);
        continue;
      }
      if (!groups.has(kid.space)) groups.set(kid.space, []);
      groups.get(kid.space).push(player + ":" + kid.id);
    }
  }
  for (const [spaceId, keys] of groups) {
    const space = byId.value.get(spaceId);
    if (!space) continue;
    keys.forEach((key, index) => {
      if (crowd.has(spaceId)) {
        const angle = (SMALL_ARC[index % 4] * Math.PI) / 180;
        spots.set(key, {
          x: space.x + 54 * Math.cos(angle),
          y: space.y + 54 * Math.sin(angle),
          r: 18,
        });
        return;
      }
      if (keys.length === 1) {
        spots.set(key, { x: space.x, y: space.y, r: 26 });
        return;
      }
      const col = index % 2 ? 1 : -1;
      const row = keys.length === 2 ? 0 : index < 2 ? -1 : 1;
      spots.set(key, {
        x: space.x + col * 21,
        y: space.y + row * 21,
        r: keys.length === 2 ? 20 : 19,
      });
    });
  }
  return spots;
});

const spot = (player, kid) => {
  const found = kidSpots.value.get(player + ":" + kid.id);
  if (found) return found;
  const space = byId.value.get(kid.space);
  return { x: space?.x ?? 0, y: space?.y ?? 0, r: 30 };
};

const visibleKids = (player) =>
  (props.players[player]?.sidekicks || []).filter(
    (kid) => !kid.unplaced && byId.value.has(kid.space),
  );

const fogWisps = [
  { t: "translate(-34 22) rotate(-8) scale(0.9)", d: "0s" },
  { t: "translate(30 -30) rotate(14) scale(0.8)", d: "-2s" },
  { t: "translate(36 30) rotate(-20) scale(0.7)", d: "-4s" },
  { t: "translate(-30 -34) rotate(22) scale(0.7)", d: "-6s" },
];

const hoverToken = ref(null);
const pinToken = ref(null);

const tokenViews = computed(() =>
  props.tokens
    .map((token) => {
      const slot = props.map.tokenSlots?.find(
        (item) => item.space === token.space && item.kind === token.kind,
      );
      if (!slot) return null;
      return {
        id: token.id,
        kind: token.kind,
        x: slot.x,
        y: slot.y,
        image: TOKENS[token.id]?.image,
      };
    })
    .filter(Boolean),
);

const tokenInfo = computed(() => {
  const id = hoverToken.value || pinToken.value;
  const token = tokenViews.value.find((item) => item.id === id);
  if (!token) return null;
  return {
    x: Math.min(Math.max(token.x - 140, 6), props.map.width - 286),
    y:
      token.y + 44 + 170 > props.map.height ? token.y - 44 - 170 : token.y + 44,
    name: t("token_" + token.id),
    kindLabel: t(
      token.kind === "scheme" ? "tokenKindScheme" : "tokenKindBoost",
    ),
    text: t("tokenDesc_" + token.id),
  };
});

watch(
  () => props.tokens.map((token) => token.id).join(","),
  () => {
    hoverToken.value = null;
    pinToken.value = null;
  },
);

const emit = defineEmits(["select", "door", "route", "grab"]);

const shadowViews = computed(() =>
  [...new Set(props.shadows.map((item) => item.space))]
    .map((id) => {
      const space = byId.value.get(id);
      return space ? { space: id, x: space.x, y: space.y } : null;
    })
    .filter(Boolean),
);

const pathById = computed(
  () => new Map((props.map.paths || []).map((path) => [path.id, path])),
);
const footImage = "images/tokens/foot.webp";
const footSize = computed(() => Math.round((props.map.radius || 60) * 0.72));
const footViews = computed(() =>
  ["p1", "p2"].flatMap((seat) =>
    (props.players?.[seat]?.foot || [])
      .map((id) => pathById.value.get(id))
      .filter(Boolean),
  ),
);
const pathOptions = computed(() =>
  props.options.map((id) => pathById.value.get(id)).filter(Boolean),
);

const standing = computed(() => {
  const spaces = new Set();
  if (props.hideHeroes) return spaces;
  for (const player of ["p1", "p2"]) {
    const state = props.players[player];
    if (!state) continue;
    if (!state.hidden) {
      spaces.add(state.space);
      if (state.tail) spaces.add(state.tail);
    }
    for (const kid of visibleKids(player)) spaces.add(kid.space);
  }
  return spaces;
});

const trackViews = computed(() =>
  props.tracks
    .map((track) => {
      const space = byId.value.get(track.space);
      if (!space) return null;
      const shift = standing.value.has(track.space) ? 44 : 0;
      return { space: track.space, x: space.x - shift, y: space.y };
    })
    .filter(Boolean),
);

const insightViews = computed(() => {
  const counts = new Map();
  for (const id of props.insight) counts.set(id, (counts.get(id) || 0) + 1);
  return [...counts]
    .map(([id, count]) => {
      const space = byId.value.get(id);
      return space ? { space: id, x: space.x, y: space.y, count } : null;
    })
    .filter(Boolean);
});

const trapViews = computed(() =>
  props.traps
    .map((trap) => {
      const space = byId.value.get(trap.space);
      return space ? { space: trap.space, x: space.x, y: space.y } : null;
    })
    .filter(Boolean),
);

const byId = computed(
  () => new Map(props.map.spaces.map((space) => [space.id, space])),
);

const pairs = computed(() => {
  const seen = new Map();
  for (const space of props.map.spaces) {
    if (space.zones.length > 1) seen.set(space.zones.join("-"), space.zones);
  }
  return [...seen.values()];
});

const fillFor = (space) =>
  space.zones.length > 1
    ? `url(#zone-${space.zones.join("-")})`
    : props.map.zoneColors[space.zones[0]];

const strikes = ref([]);
const addStrike = (item) => {
  const from = byId.value.get(item.from);
  const to = byId.value.get(item.to);
  const target = byId.value.get(item.space) || to;
  if (!from || !to || !target) return;
  const path = pathById.value.get([item.from, item.to].sort().join("|"));
  strikes.value = [
    ...strikes.value,
    {
      id: item.id,
      from,
      to,
      target,
      mid: path || { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 },
    },
  ];
};

const floats = ref([]);
const hit = reactive({});
let lastFx = Math.max(0, ...props.fx.map((item) => item.id));
const timers = [];

watch(
  () => props.fx.map((item) => item.id).join(","),
  () => {
    const fresh = props.fx.filter((item) => item.id > lastFx);
    lastFx = Math.max(lastFx, ...props.fx.map((item) => item.id));
    const struck = new Set();
    const plan = planScenes(fresh);
    let sceneWait = 0;
    for (const item of fresh) if (item.type === "danger") addStrike(item);
    fresh.forEach((item, index) => {
      const owner = `${item.player}-${item.fighter || "hero"}`;
      if (item.type === "danger") struck.add(owner);
      if (plan.has(item.id)) sceneWait = plan.get(item.id).hit;
      if (item.type !== "damage" && item.type !== "heal") return;
      const wait =
        item.type === "damage" && struck.delete(owner) ? STRIKE_AT : sceneWait;
      const unit = props.players[item.player];
      const kid =
        item.fighter && item.fighter !== "hero"
          ? unit?.sidekicks?.find((k) => k.id === item.fighter)
          : null;
      const space = unit && byId.value.get(kid ? kid.space : unit.space);
      if (!space) return;
      const hitKey = kid ? item.player + "-" + kid.id : item.player;
      const entry = {
        id: item.id,
        type: item.type,
        x: space.x,
        y: space.y - 48 - index * 30,
        text: (item.type === "damage" ? "-" : "+") + item.n,
      };
      const show = () => {
        floats.value = [...floats.value, entry];
        if (item.type === "damage") {
          hit[hitKey] = true;
          timers.push(setTimeout(() => (hit[hitKey] = false), 600));
        }
      };
      if (wait) timers.push(setTimeout(show, wait));
      else show();
      timers.push(
        setTimeout(() => {
          floats.value = floats.value.filter((x) => x.id !== entry.id);
        }, wait + 1500),
      );
    });
  },
);

const places = computed(() => {
  const list = {};
  for (const player of ["p1", "p2"]) {
    const state = props.players[player];
    if (!state) continue;
    const space = !state.hidden && byId.value.get(state.space);
    if (space && !isLarge(player))
      list[`${player}-hero`] = { x: space.x, y: space.y };
    for (const kid of visibleKids(player)) {
      const { x, y } = spot(player, kid);
      list[`${player}-${kid.id}`] = { x, y };
    }
  }
  return list;
});

const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)");

watch(places, (now, before) => {
  if (calm?.matches || !before || props.hideHeroes) return;
  for (const [key, spotNow] of Object.entries(now)) {
    const old = before[key];
    if (!old || key === props.flying) continue;
    const dx = old.x - spotNow.x;
    const dy = old.y - spotNow.y;
    if (Math.hypot(dx, dy) < 2) continue;
    nextTick(() =>
      root.value
        ?.querySelector(`[data-piece="${key}"]`)
        ?.animate?.(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: "translate(0, 0)" },
          ],
          { duration: 260, easing: "ease-in-out" },
        ),
    );
  }
});

onMounted(() => {
  boardCount.value++;
  root.value.addEventListener("touchstart", blockTouch, { passive: false });
});
onBeforeUnmount(() => {
  boardCount.value--;
  timers.forEach(clearTimeout);
});

const failedImages = reactive({});

const heroImage = (heroId, skin) =>
  failedImages[heroId] ? null : skin || getHero(heroId)?.image || null;

const heroScale = (player) => {
  const data = props.players[player];
  const space = data && byId.value.get(data.space);
  if (!space || !getHero(data.heroId)?.team) return null;
  return `translate(${space.x} ${space.y}) scale(0.79) translate(${-space.x} ${-space.y})`;
};

const kidImage = (player, kid) => {
  const heroId = props.players[player]?.heroId;
  if (!heroId || failedImages["kid-" + heroId]) return null;
  const data = getHero(heroId)?.sidekick;
  if (data?.hurtImage && kid.hp < kid.maxHp) return data.hurtImage;
  return kid.image || data?.image || null;
};

const initials = (heroId) =>
  getHero(heroId)
    .name.split(/[\s.-]+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
</script>

<style scoped>
.game-board {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid var(--border-medium);
  border-radius: 14px;
}

.space-hit {
  fill: transparent;
}

.board-hero.is-flying {
  visibility: hidden;
}

.mark-ring {
  fill: none;
  stroke-width: 6;
  pointer-events: none;
}

.mark-ring.is-bot {
  stroke: #4f7cff;
  stroke-dasharray: 10 6;
}

.mark-ring.is-mine {
  stroke: #2ecc71;
}

.mark-ring.is-both {
  stroke: #f6c945;
}

.cost-badge {
  pointer-events: none;
}

.cost-badge circle {
  fill: #0f172a;
  stroke: #facc15;
  stroke-width: 3;
}

.cost-badge text {
  fill: #facc15;
  font-size: 22px;
  font-weight: 900;
}

.board-space.is-option {
  cursor: pointer;
}

.board-space.is-option .space-hit {
  fill: rgba(var(--color-proceed-rgb), 0.22);
}

.option-ring {
  fill: none;
  stroke: var(--color-proceed);
  stroke-width: 6;
  stroke-dasharray: 14 8;
}

.is-transit .option-ring {
  stroke: #ff7a1a;
}

.game-board .board-space.is-hazard .space-hit,
.game-board.is-danger .board-space.is-option .space-hit {
  fill: rgba(231, 76, 60, 0.28);
}

.game-board .board-space.is-hazard .option-ring,
.game-board.is-danger .option-ring {
  stroke: #e74c3c;
}

.board-foot {
  pointer-events: none;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6));
}

.board-path-option {
  cursor: pointer;
}

.board-path-option .path-hit {
  fill: rgba(var(--color-proceed-rgb), 0.25);
}

.board-path-option .path-ring {
  fill: none;
  stroke: var(--color-proceed);
  stroke-width: 5;
  stroke-dasharray: 8 5;
}

.board-path-option.is-pending .path-ring {
  stroke: #e8b04a;
  stroke-dasharray: none;
}

.board-track {
  pointer-events: none;
  opacity: 0.92;
}

.board-token {
  cursor: pointer;
}

.board-fog {
  pointer-events: none;
}

.fog-wisp {
  animation: fog-drift 8s ease-in-out infinite;
}

.fog-ink {
  fill: none;
  stroke: #0d2230;
  stroke-width: 4;
  stroke-linejoin: round;
  opacity: 0.8;
}

.fog-body {
  fill: rgba(176, 212, 232, 0.6);
  stroke: #eaf6fb;
  stroke-width: 1.6;
  stroke-linejoin: round;
}

.fog-dots {
  fill: url(#fog-dots);
  opacity: 0.6;
}

.fog-curl {
  fill: none;
  stroke: #eaf6fb;
  stroke-width: 1.4;
  stroke-linecap: round;
  opacity: 0.9;
}

@keyframes fog-drift {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(3px, -3px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .fog-wisp {
    animation: none;
  }
}

.board-ghost {
  opacity: 0.6;
  pointer-events: none;
}

.board-ghost circle {
  fill: rgba(255, 255, 255, 0.15);
  stroke: #fff;
  stroke-width: 3;
  stroke-dasharray: 6 5;
}

.board-shadow {
  pointer-events: none;
  opacity: 0.85;
}

.board-insight {
  pointer-events: none;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6));
}

.board-insight-back {
  fill: #f4ead8;
  stroke: #e0a15a;
  stroke-width: 3;
}

.board-insight-badge {
  fill: #1f2a3a;
  stroke: #f2c6a0;
  stroke-width: 1.5;
}

.board-insight-count {
  fill: #fff;
  font-size: 14px;
  font-weight: 700;
}

.board-trap {
  pointer-events: none;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6));
}

.board-token-box {
  fill: rgba(0, 0, 0, 0.78);
  stroke: var(--color-warning);
  stroke-width: 2;
}

.board-token-info {
  pointer-events: none;
  overflow: visible;
}

.token-info {
  background: rgba(0, 0, 0, 0.88);
  border: 2px solid var(--color-warning);
  border-radius: 10px;
  color: #fff;
  font-size: 20px;
  line-height: 1.3;
  padding: 10px 14px;
}

.token-info p {
  margin: 6px 0 0;
}

.token-info-kind {
  display: block;
  font-size: 15px;
  opacity: 0.7;
}

.board-hero {
  pointer-events: none;
}

.game-board.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.move-path {
  pointer-events: none;
}

.move-path-edge,
.move-path-line {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.move-path-edge {
  stroke: rgba(8, 12, 24, 0.85);
  stroke-width: 20;
}

.move-path-line {
  stroke: #ffd54a;
  stroke-width: 10;
}

.move-path-stop {
  fill: #ffd54a;
  stroke: rgba(8, 12, 24, 0.85);
  stroke-width: 5;
}

.move-path-stop.is-end {
  fill: rgba(255, 213, 74, 0.35);
  stroke: #ffd54a;
  stroke-width: 7;
}

.move-path.is-risky .move-path-line,
.move-path.is-risky .move-path-stop.is-end {
  stroke: #ff6a4d;
}

.move-path text {
  fill: #11151f;
  font-size: 20px;
  font-weight: 800;
}

.move-path-stop.is-end + text {
  fill: #fff;
  font-size: 30px;
  paint-order: stroke;
  stroke: rgba(8, 12, 24, 0.85);
  stroke-width: 5px;
}

.rex-ghost {
  opacity: 0.55;
  pointer-events: none;
}

.rex-ghost.is-solid {
  opacity: 0.9;
}

.board-hero > circle {
  stroke: var(--text-white);
  stroke-width: 6;
}

.board-hero.is-tiny > circle {
  stroke-width: 3;
}

.board-hero.is-tiny.is-p1 > circle {
  stroke: var(--color-player);
}

.board-hero.is-tiny.is-p2 > circle {
  stroke: var(--color-opponent);
}

.board-hero.is-p1 > circle {
  fill: var(--color-player);
}

.board-hero.is-p2 > circle {
  fill: var(--color-opponent);
}

.board-hero.is-active > circle {
  stroke: #ffe14d;
  stroke-width: 12;
  filter: drop-shadow(0 0 10px #ffd400);
  animation: board-active 0.9s ease-in-out infinite;
}

.active-halo {
  fill: none;
  stroke: #ffe14d;
  stroke-width: 6;
  transform-box: fill-box;
  transform-origin: center;
  animation: active-ring 1.5s ease-out infinite;
}

.active-halo.is-late {
  animation-delay: 0.75s;
}

.active-arrow {
  fill: #ffe14d;
  stroke: #1a1400;
  stroke-width: 3;
  stroke-linejoin: round;
  filter: drop-shadow(0 0 6px #ffd400);
  animation: active-bounce 0.9s ease-in-out infinite;
}

@keyframes active-ring {
  0% {
    transform: scale(1);
    opacity: 0.95;
  }
  100% {
    transform: scale(1.9);
    opacity: 0;
  }
}

@keyframes active-bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-9px);
  }
}

.board-hero.is-tiny.is-active > circle {
  stroke-width: 5;
}

@keyframes board-active {
  0%,
  100% {
    stroke-opacity: 1;
  }
  50% {
    stroke-opacity: 0.4;
  }
}

.board-hero.is-hit {
  animation: board-shake 0.5s ease;
}

.board-hero.is-hit > circle {
  stroke: #ff3b3b;
}

@keyframes board-shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-8px);
  }
  40% {
    transform: translateX(8px);
  }
  60% {
    transform: translateX(-5px);
  }
  80% {
    transform: translateX(5px);
  }
}

.board-float {
  pointer-events: none;
}

.board-float-text {
  font-size: 46px;
  font-weight: 900;
  stroke: #000;
  stroke-width: 6px;
  paint-order: stroke;
  animation: board-rise 1.5s ease-out forwards;
}

.board-float.is-damage .board-float-text {
  fill: #ff5252;
}

.board-float.is-heal .board-float-text {
  fill: #4cd964;
}

@keyframes board-rise {
  0% {
    opacity: 0;
    transform: translateY(10px) scale(0.6);
  }
  15% {
    opacity: 1;
    transform: translateY(0) scale(1.2);
  }
  100% {
    opacity: 0;
    transform: translateY(-60px) scale(1);
  }
}

.hero-initials {
  fill: var(--text-white);
  font-size: 30px;
  font-weight: 800;
}

.hp-badge {
  fill: var(--bg-dark);
  stroke: var(--text-white);
  stroke-width: 4;
}

.hero-initials.is-small {
  font-size: 22px;
}

.hp-label.is-small {
  font-size: 19px;
}

.hp-label {
  fill: var(--text-white);
  font-size: 24px;
  font-weight: 800;
}
</style>
