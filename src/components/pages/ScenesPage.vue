<template>
  <div class="sc container">
    <header>
      <h1>{{ L.title }}</h1>
      <p class="sc-dim">{{ L.intro }}</p>
    </header>
    <div class="sc-body">
      <nav class="sc-list">
        <section v-for="group in groups" :key="group.id">
          <h2>{{ group.label }}</h2>
          <button
            v-for="item in group.items"
            :key="item.key"
            type="button"
            :class="{ on: current?.key === item.key }"
            @click="play(item)"
          >
            {{ item.label }}
          </button>
        </section>
      </nav>
      <div class="sc-stage">
        <div
          class="sc-board"
          :style="{ aspectRatio: `${map.width} / ${map.height}` }"
        >
          <img class="sc-map" :src="mapImage" alt="" />
          <div
            v-for="unit in units"
            :key="unit.key"
            class="sc-unit"
            :style="unit.style"
          >
            <img :src="unit.image" alt="" />
          </div>
          <BoardScene
            class="sc-scene"
            :map="map"
            :players="players"
            :event="event"
          />
        </div>
        <div class="sc-tools">
          <button type="button" :disabled="!current" @click="replay">
            {{ L.replay }}
          </button>
          <span v-if="current" class="sc-dim">{{ current.key }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, shallowRef } from "vue";
import BoardScene from "../BoardScene.vue";
import { useDraftState } from "../../composables/useDraftState";
import { gameMaps } from "../../gameMaps";
import { TOKENS } from "../../gameTokens";
import { SCENES } from "../../scenes/index.js";
import { getHero, testDecks, getCard } from "../../gameDecks";
import { shakespeareSyllables } from "../../packDraftCards";
import { textsFor } from "../../cardsUa/texts.js";

const { lang } = useDraftState();
const base = import.meta.env.BASE_URL || "/";

const L = computed(() =>
  lang.value === "ua"
    ? {
        title: "Анімації",
        intro:
          "Усі анімації на полі. Натисніть на назву, щоб програти анімацію на тестовому полі.",
        tokens: "Жетони мап",
        deadpool: "Дедпул",
        shakespeare: "Шекспір",
        replay: "Ще раз",
        line: "Рядок склався",
      }
    : {
        title: "Animations",
        intro: "All board animations. Click a name to play it on a test board.",
        tokens: "Map tokens",
        deadpool: "Deadpool",
        shakespeare: "Shakespeare",
        replay: "Replay",
        line: "Line completed",
      },
);

const deck = (heroId) =>
  (testDecks.find((item) => item.heroId === heroId)?.cardIds || []).map(
    getCard,
  );

const cardLabel = (heroId, key) => {
  const card = deck(heroId).find((item) => item?.key === key);
  if (!card) return key.replace(/-/g, " ");
  return lang.value === "ua"
    ? String(textsFor(card).texts.title || card.name).replace(/\s*\|\s*/g, " ")
    : card.name;
};

const groups = computed(() => {
  const keys = Object.keys(SCENES);
  return [
    {
      id: "tokens",
      label: L.value.tokens,
      items: keys
        .filter((key) => !key.includes("/"))
        .map((key) => ({ key, kind: "token", label: key.replace(/-/g, " ") })),
    },
    {
      id: "deadpool",
      label: L.value.deadpool,
      items: keys
        .filter((key) => key.startsWith("deadpool/"))
        .map((key) => ({
          key,
          kind: "scene",
          hero: "deadpool",
          label: cardLabel("deadpool", key.split("/")[1]),
        })),
    },
    {
      id: "shakespeare",
      label: L.value.shakespeare,
      items: keys
        .filter((key) => key.startsWith("shakespeare/"))
        .map((key) => ({
          key,
          kind: "scene",
          hero: "shakespeare",
          label: L.value.line,
        })),
    },
  ].filter((group) => group.items.length);
});

const current = shallowRef(null);
const event = ref(null);
const map = shallowRef(gameMaps[0]);
const players = ref({});
let seq = 0;

const mapImage = computed(() => {
  const src = map.value.image || "";
  return /^(https?:|\/)/.test(src) ? src : base + src;
});

const near = (spaceId) =>
  map.value.spaces.find((space) => space.id === spaceId)?.links?.[0];

const linePhrase = () => {
  const cards = deck("shakespeare");
  const pick = ["again", "horror", "my-kingdom-for-a-horse"]
    .map((key) => cards.find((card) => card?.key === key))
    .filter(Boolean);
  return pick.map((card) => ({
    id: card.id,
    n: shakespeareSyllables[card.key],
  }));
};

const play = (item) => {
  current.value = item;
  const token = item.kind === "token" ? TOKENS[item.key] : null;
  const chosen =
    (token && gameMaps.find((one) => one.id === token.map)) || gameMaps[0];
  map.value = chosen;
  const slot = chosen.tokenSlots?.find((one) => one.kind === "scheme");
  const starts = chosen.starts || {};
  const mine = (token && slot?.space) || starts.p1 || chosen.spaces[0].id;
  const theirs =
    starts.p2 && starts.p2 !== mine
      ? starts.p2
      : chosen.spaces[chosen.spaces.length - 1].id;
  players.value = {
    p1: { heroId: item.hero || "medusa", space: mine, sidekicks: [] },
    p2: { heroId: "king-arthur", space: theirs, sidekicks: [] },
  };
  seq += 1;
  event.value = {
    id: seq,
    type: item.kind,
    token: token ? item.key : undefined,
    scene: token ? undefined : item.key,
    player: "p1",
    fighter: "hero",
    space: mine,
    at: slot?.space || mine,
    to: near(mine),
    zone: chosen.spaces
      .filter((space) =>
        space.zones?.some((zone) =>
          chosen.spaces.find((one) => one.id === mine)?.zones?.includes(zone),
        ),
      )
      .map((space) => space.id),
    targets: [{ owner: "p2", fighter: "hero", space: theirs }],
    phrase: item.hero === "shakespeare" ? linePhrase() : undefined,
  };
};

const replay = () => current.value && play(current.value);

const units = computed(() =>
  ["p1", "p2"]
    .map((owner) => {
      const player = players.value[owner];
      const space = map.value.spaces.find((one) => one.id === player?.space);
      const hero = getHero(player?.heroId);
      if (!space || !hero) return null;
      return {
        key: owner,
        image: /^(https?:|\/)/.test(hero.image || "")
          ? hero.image
          : base + hero.image,
        style: {
          left: `${(space.x / map.value.width) * 100}%`,
          top: `${(space.y / map.value.height) * 100}%`,
          width: `${(76 / map.value.width) * 100}%`,
        },
      };
    })
    .filter(Boolean),
);
</script>

<style scoped>
.sc {
  padding: 24px 12px 48px;
}
.sc-dim {
  opacity: 0.7;
  font-size: 14px;
}
.sc-body {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 16px;
  align-items: start;
}
.sc-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 80vh;
  overflow: auto;
}
.sc-list h2 {
  font-size: 15px;
  margin: 4px 0 6px;
  opacity: 0.8;
}
.sc-list button {
  display: block;
  width: 100%;
  text-align: left;
  border: 0;
  border-radius: 8px;
  padding: 6px 10px;
  margin-bottom: 4px;
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  font-size: 14px;
  cursor: pointer;
}
.sc-list button.on {
  background: rgba(244, 189, 18, 0.25);
}
.sc-board {
  position: relative;
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: #111;
}
.sc-map,
.sc-scene {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.sc-map {
  object-fit: cover;
}
.sc-unit {
  position: absolute;
  transform: translate(-50%, -50%);
  aspect-ratio: 1;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.8);
}
.sc-unit img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.sc-tools {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 10px;
}
.sc-tools button {
  border: 0;
  border-radius: 8px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.12);
  color: inherit;
  cursor: pointer;
}
@media (max-width: 760px) {
  .sc-body {
    grid-template-columns: 1fr;
  }
  .sc-list {
    max-height: 40vh;
  }
}
</style>
