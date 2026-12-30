<template>
  <canvas
    ref="canvas"
    class="board-scene"
    :style="{ aspectRatio: `${map.width} / ${map.height}` }"
    aria-hidden="true"
  />
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { getCard, getHero, testDecks } from "../gameDecks";
import { loadFonts } from "../scenes/comic.js";
import { TOKENS } from "../gameTokens";
import { sceneOf } from "../scenes/index.js";
import { sceneWords } from "../i18n/scenes.js";
import { textsFor } from "../cardsUa/texts.js";
import { uaCardSrc } from "../cardsUa/browser.js";
import { cardLang } from "../cardsUa/cardLang.js";

const props = defineProps({
  map: { type: Object, required: true },
  players: { type: Object, required: true },
  event: { type: Object, default: null },
  speed: { type: Number, default: 1 },
});

const { t, lang } = useDraftState();
const canvas = ref(null);
const images = new Map();
let frame = 0;
let scene = null;
let clock = 0;
let last = 0;

const load = (src) => {
  if (!src) return null;
  if (!images.has(src)) {
    const image = new Image();
    image.src = src;
    images.set(src, image);
  }
  return images.get(src);
};

watch(
  () => props.map.id,
  (id) => {
    for (const token of Object.values(TOKENS))
      if (token.map === id && token.kind === "scheme") load(token.image);
  },
  { immediate: true },
);

const artOf = (heroId) =>
  Object.fromEntries(
    (testDecks.find((deck) => deck.heroId === heroId)?.cardIds || [])
      .map(getCard)
      .filter((card) => card?.image)
      .map((card) => [card.key, card.image]),
  );
const sceneArt = computed(() =>
  ["p1", "p2"].some((seat) => props.players[seat]?.heroId === "deadpool")
    ? artOf("deadpool")
    : {},
);
watch(
  sceneArt,
  (art) => {
    if (Object.keys(art).length) loadFonts();
    Object.values(art).forEach(load);
  },
  { immediate: true },
);

const spot = (id) => props.map.spaces.find((space) => space.id === id);

const unitOf = (owner, fighter, space) => {
  const player = props.players[owner];
  const hero = getHero(player?.heroId);
  const kid =
    fighter === "hero"
      ? null
      : player?.sidekicks?.find((item) => item.id === fighter);
  const at = spot(space || (kid ? kid.space : player?.space));
  if (!at) return null;
  return {
    owner,
    x: at.x,
    y: at.y,
    r: fighter === "hero" ? 38 : kid?.small ? 20 : 30,
    flies: !hero?.large || fighter !== "hero",
    image: load(
      fighter === "hero"
        ? player?.skin || hero?.image
        : kid?.image || hero?.sidekick?.image,
    ),
  };
};

const routeOf = (id) => {
  const level = new Map([[id, 0]]);
  const edges = [];
  const queue = [id];
  while (queue.length) {
    const from = queue.shift();
    for (const to of spot(from)?.links || []) {
      if (level.has(to)) continue;
      level.set(to, level.get(from) + 1);
      edges.push({ from: spot(from), to: spot(to), level: level.get(from) });
      queue.push(to);
    }
  }
  return {
    edges,
    depth: Math.max(...level.values()),
    stops: [...level].map(([space, far]) => ({
      x: spot(space).x,
      y: spot(space).y,
      level: far,
    })),
  };
};

const zoneOf = (ids = []) => ({
  spots: ids.map(spot).filter(Boolean),
  links: ids.flatMap((id) =>
    (spot(id)?.links || [])
      .filter((to) => id < to && ids.includes(to))
      .map((to) => [spot(id), spot(to)]),
  ),
});

const build = (event) => {
  const me = unitOf(event.player, event.fighter, event.space);
  const scene = sceneOf(event);
  const slot = props.map.tokenSlots?.find(
    (item) => item.kind === "scheme" && item.space === event.at,
  );
  if (!me || !scene || (event.type === "token" && !slot)) return null;
  const fighters = ["p1", "p2"].flatMap((owner) => {
    const player = props.players[owner];
    if (!player) return [];
    return [
      ...(player.hidden ? [] : ["hero"]),
      ...(player.sidekicks || [])
        .filter((kid) => !kid.unplaced && kid.space)
        .map((kid) => kid.id),
    ]
      .map((fighter) => unitOf(owner, fighter))
      .filter(Boolean);
  });
  const foe = event.player === "p1" ? "p2" : "p1";
  const heroes = ["p1", "p2"]
    .filter((owner) => props.players[owner] && !props.players[owner].hidden)
    .map((owner) => unitOf(owner, "hero"))
    .filter(Boolean);
  const hurt = (event.targets || [])
    .map((item) => unitOf(item.owner, item.fighter, item.space))
    .filter(Boolean);
  return {
    ...scene,
    width: props.map.width,
    height: props.map.height,
    radius: props.map.radius,
    art: load(TOKENS[event.token]?.image),
    arts: Object.fromEntries(
      [event.scene?.split("/")[1], ...(scene.uses || [])]
        .filter((key) => sceneArt.value[key])
        .map((key) => [key, load(sceneArt.value[key])]),
    ),
    tile: slot ? { x: slot.x, y: slot.y } : { x: me.x, y: me.y },
    me,
    stills: {},
    mode: event.mode,
    count: event.count,
    gift: event.gift,
    glamour: event.glamour
      ? {
          key: event.glamour.replace(/^glamour-/, ""),
          get image() {
            const card = getCard(event.glamour);
            return card ? load(uaCardSrc(card, lang.value)) : null;
          },
        }
      : null,
    to: event.to ? spot(event.to) : null,
    from: event.from ? spot(event.from) : null,
    target: hurt[0] || heroes.find((unit) => unit.owner === foe) || null,
    hurt,
    heroes,
    fighters,
    route: event.token === "map-token" ? routeOf(event.space) : null,
    zone: zoneOf(event.zone),
    phrase: (event.phrase || [])
      .map(({ id, n }) => {
        const card = getCard(id);
        if (!card) return null;
        const ua =
          (cardLang.value === "auto" ? lang.value : cardLang.value) === "ua";
        const title = ua ? textsFor(card).texts.title : card.name;
        return {
          text: String(title || "").replace(/\s*\|\s*/g, " "),
          n,
          get image() {
            return load(uaCardSrc(card, lang.value));
          },
        };
      })
      .filter(Boolean),
    spell: event.spell,
    title: event.spell ? t(`fxSpell_${event.spell}`) : "",
    ingredients: (event.needs || []).map((key) => ({
      key,
      image: load(`images/tokens/ingredient_${key}.webp`),
    })),
    kinds: event.spell
      ? ["snake", "bat", "claw"].map((key) => ({
          key,
          image: load(`images/tokens/ingredient_${key}.webp`),
        }))
      : [],
    cauldron: event.cauldron || [],
    book: event.spell ? load("images/tokens/spellbook.webp") : null,
    effect: event.spell ? t(`gameSpell_${event.spell}`) : "",
    words: Object.fromEntries(
      sceneWords.map((key) => [
        key,
        t("fxWord" + key[0].toUpperCase() + key.slice(1)),
      ]),
    ),
  };
};

const wipe = () => {
  const view = canvas.value;
  view?.getContext("2d").setTransform(1, 0, 0, 1, 0, 0);
  view?.getContext("2d").clearRect(0, 0, view.width, view.height);
};

const paint = (time) => {
  const view = canvas.value;
  if (!view || !scene) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.min(
    props.map.width * 1.5,
    Math.round(view.clientWidth * ratio),
  );
  const height = Math.round((width * props.map.height) / props.map.width);
  if (view.width !== width || view.height !== height) {
    view.width = width;
    view.height = height;
  }
  const g = view.getContext("2d");
  wipe();
  const scale = width / props.map.width;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  scene.draw(g, scene, time);
};

const stop = () => {
  cancelAnimationFrame(frame);
  frame = 0;
  scene = null;
  wipe();
};

const tick = (now) => {
  clock += Math.min(PREP_MS + 150, Math.max(0, now - last)) * props.speed;
  last = now;
  if (!scene || clock >= scene.ms) return stop();
  if (clock >= 0) paint(clock);
  frame = requestAnimationFrame(tick);
};

const PREP_MS = 350;

const warm = () => {
  const { ms, draw } = scene;
  const g = document.createElement("canvas").getContext("2d");
  for (const part of [0.15, 0.3, 0.45]) draw(g, scene, ms * part);
};

const start = async (event) => {
  stop();
  if (!event || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    return;
  const mine = build(event);
  if (!mine) return;
  (mine.phrase || []).forEach((part) => part.image);
  if (event.phrase || event.spell)
    await Promise.race([
      loadFonts(),
      new Promise((done) => setTimeout(done, PREP_MS)),
    ]);
  scene = mine;
  last = performance.now();
  const used = Object.values(mine.arts);
  if (used.length) {
    const waits = [...used, mine.me.image, mine.target?.image]
      .filter((image) => image && !image.complete)
      .map((image) => image.decode().catch(() => {}));
    if (waits.length) {
      await Promise.race([
        Promise.all([loadFonts(), ...waits]),
        new Promise((done) => setTimeout(done, PREP_MS)),
      ]);
      if (scene !== mine) return;
    }
    warm();
  }
  clock = -(scene.lead || 0);
  frame = requestAnimationFrame(tick);
};

const seek = (event, time) => {
  stop();
  scene = build(event);
  paint(time);
};
defineExpose({ seek });

watch(
  () => props.event?.id,
  () => start(props.event),
);
onMounted(() => start(props.event));
onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<style scoped>
.board-scene {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 10;
  width: 100%;
  border-radius: 14px;
  pointer-events: none;
}
</style>
