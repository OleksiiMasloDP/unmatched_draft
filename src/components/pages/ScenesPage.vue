<template>
  <div class="sc container">
    <header>
      <h1>{{ L.title }}</h1>
      <p class="sc-dim">{{ L.intro }}</p>
    </header>
    <div class="sc-body">
      <nav class="sc-list">
        <div class="sc-tabs">
          <button
            v-for="one in tabs"
            :key="one.id"
            type="button"
            :class="{ on: tab === one.id }"
            @click="tab = one.id"
          >
            {{ one.label }}
          </button>
        </div>
        <input
          v-if="tab === 'heroes'"
          v-model="query"
          class="sc-search"
          type="search"
          :placeholder="L.search"
        />
        <template v-if="tab === 'maps'">
          <h3>{{ L.tokens }}</h3>
        </template>
        <p v-if="!groups.length" class="sc-dim">{{ L.none }}</p>
        <section v-for="group in groups" :key="group.id">
          <h2 v-if="tab === 'maps'">{{ group.label }}</h2>
          <button
            v-else
            type="button"
            class="sc-hero"
            :class="{ open: openHero === group.id }"
            @click="openHero = openHero === group.id ? '' : group.id"
          >
            <span>{{ group.label }}</span>
            <small>{{ group.items.length }}</small>
          </button>
          <button
            v-for="item in tab === 'maps' || openHero === group.id
              ? group.items
              : []"
            :key="item.key"
            type="button"
            :class="{ on: current?.key === item.key }"
            @click="play(item)"
          >
            {{ item.label }}
          </button>
        </section>
        <template v-if="tab === 'maps'">
          <h3>{{ L.effects }}</h3>
          <p class="sc-dim">{{ L.noEffects }}</p>
        </template>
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
import {
  shakespeareSyllables,
  titaniaGlamours,
  waywardSpells,
} from "../../packDraftCards";
import { textsFor } from "../../cardsUa/texts.js";
import { UA_HEROES } from "../../cardsUa/names.js";
import { tokensText } from "../../i18n/tokens.js";

const { lang, t } = useDraftState();
const base = import.meta.env.BASE_URL || "/";

const L = computed(() =>
  lang.value === "ua"
    ? {
        title: "Анімації",
        intro:
          "Усі анімації на полі. Натисніть на назву, щоб програти анімацію на тестовому полі.",
        maps: "Мапи",
        heroes: "Герої",
        tokens: "Жетони",
        effects: "Ефекти мап",
        noEffects: "Поки немає анімацій ефектів мап.",
        search: "Пошук героя",
        none: "Нічого не знайдено.",
        replay: "Ще раз",
        line: "Рядок склався",
        spell: "Закляття",
        effect: "Дія закляття",
        flip: "Відкриття чари",
        glamour: "Чара спрацювала",
      }
    : {
        title: "Animations",
        intro: "All board animations. Click a name to play it on a test board.",
        maps: "Maps",
        heroes: "Heroes",
        tokens: "Tokens",
        effects: "Map effects",
        noEffects: "No map effect animations yet.",
        search: "Search heroes",
        none: "Nothing found.",
        replay: "Replay",
        line: "Line completed",
        spell: "Spell",
        effect: "Spell effect",
        flip: "Glamour revealed",
        glamour: "Glamour triggers",
      },
);

const deck = (heroId) =>
  (testDecks.find((item) => item.heroId === heroId)?.cardIds || []).map(
    getCard,
  );

const cardLabel = (heroId, key) => {
  const card =
    deck(heroId).find((item) => item?.key === key) ||
    (key.startsWith("glamour-") ? getCard(key) : null);
  if (!card) return key.replace(/-/g, " ");
  return lang.value === "ua"
    ? String(textsFor(card).texts.title || card.name).replace(/\s*\|\s*/g, " ")
    : card.name;
};

const tab = ref("maps");
const query = ref("");
const openHero = ref("");
const tabs = computed(() => [
  { id: "maps", label: L.value.maps },
  { id: "heroes", label: L.value.heroes },
]);

const heroName = (heroId) =>
  (lang.value === "ua" && UA_HEROES[heroId]?.name) ||
  getHero(heroId)?.name ||
  heroId;

const sceneLabel = (key) => {
  const [heroId, name] = key.split("/");
  if (heroId === "shakespeare" && name === "line") return L.value.line;
  return cardLabel(heroId, name);
};

const groups = computed(() => {
  const keys = Object.keys(SCENES);
  const words = tokensText[lang.value] || tokensText.en;
  if (tab.value === "maps") {
    const byMap = new Map();
    keys
      .filter((key) => !key.includes("/"))
      .forEach((key) => {
        const mapId = TOKENS[key]?.map || "other";
        if (!byMap.has(mapId)) byMap.set(mapId, []);
        byMap.get(mapId).push({
          key,
          kind: "token",
          label: words[`token_${key}`] || key.replace(/-/g, " "),
        });
      });
    return [...byMap].map(([mapId, items]) => ({
      id: mapId,
      label: gameMaps.find((one) => one.id === mapId)?.name || mapId,
      items,
    }));
  }
  const byHero = new Map();
  keys
    .filter((key) => key.includes("/"))
    .forEach((key) => {
      const heroId = key.split("/")[0];
      if (!byHero.has(heroId)) byHero.set(heroId, []);
      if (key === "titania/glamour-flip") {
        titaniaGlamours.forEach((glamour) =>
          byHero.get(heroId).push({
            key: `${key}#${glamour.key}`,
            scene: key,
            glamour: `glamour-${glamour.key}`,
            kind: "scene",
            hero: heroId,
            label: `${L.value.flip}: ${cardLabel(heroId, `glamour-${glamour.key}`)}`,
          }),
        );
        return;
      }
      if (key.startsWith("titania/glamour-")) {
        const glamour = key.replace("titania/", "");
        byHero.get(heroId).push({
          key,
          glamour,
          kind: "scene",
          hero: heroId,
          label: `${L.value.glamour}: ${cardLabel(heroId, glamour)}`,
        });
        return;
      }
      if (key === "wayward-sisters/effect") {
        waywardSpells.forEach((spell) =>
          byHero.get(heroId).push({
            key: `${key}#${spell.key}`,
            scene: key,
            spell: spell.key,
            effect: true,
            kind: "scene",
            hero: heroId,
            label: `${L.value.effect}: ${t(`fxSpell_${spell.key}`).replace(/!$/, "")}`,
          }),
        );
        return;
      }
      if (key === "wayward-sisters/spell") {
        waywardSpells.forEach((spell) =>
          byHero.get(heroId).push({
            key: `${key}#${spell.key}`,
            scene: key,
            spell: spell.key,
            kind: "scene",
            hero: heroId,
            label: `${L.value.spell}: ${t(`fxSpell_${spell.key}`).replace(/!$/, "")}`,
          }),
        );
        return;
      }
      byHero.get(heroId).push({
        key,
        kind: "scene",
        hero: heroId,
        label: sceneLabel(key),
      });
    });
  const needle = query.value.trim().toLowerCase();
  return [...byHero]
    .map(([heroId, items]) => ({ id: heroId, label: heroName(heroId), items }))
    .filter(
      (group) =>
        !needle ||
        [
          group.label,
          getHero(group.id)?.name,
          UA_HEROES[group.id]?.name,
          group.id,
        ].some((text) =>
          String(text || "")
            .toLowerCase()
            .includes(needle),
        ),
    )
    .sort((a, b) => a.label.localeCompare(b.label));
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
  const byCenter = [...chosen.spaces].sort(
    (a, b) =>
      Math.hypot(a.x - chosen.width * 0.42, a.y - chosen.height * 0.55) -
      Math.hypot(b.x - chosen.width * 0.42, b.y - chosen.height * 0.55),
  );
  const central = item.hero && byCenter[0]?.id;
  const mine =
    (token && slot?.space) || central || starts.p1 || chosen.spaces[0].id;
  const rival = central
    ? byCenter.find(
        (one) =>
          one.id !== mine &&
          Math.hypot(one.x - byCenter[0].x, one.y - byCenter[0].y) >
            chosen.radius * 4,
      )?.id
    : null;
  const theirs =
    rival ||
    (starts.p2 && starts.p2 !== mine
      ? starts.p2
      : chosen.spaces[chosen.spaces.length - 1].id);
  const hero = getHero(item.hero);
  const used = new Set([mine, theirs]);
  const kids = item.spell
    ? (hero?.sidekick?.images || []).map((image, i) => {
        const space =
          chosen.spaces
            .find((one) => one.id === mine)
            ?.links?.find((id) => !used.has(id)) || mine;
        used.add(space);
        return { id: `sister${i + 1}`, space, image };
      })
    : [];
  players.value = {
    p1: { heroId: item.hero || "medusa", space: mine, sidekicks: kids },
    p2: { heroId: "king-arthur", space: theirs, sidekicks: [] },
  };
  seq += 1;
  event.value = {
    id: seq,
    type: item.kind,
    token: token ? item.key : undefined,
    scene: token ? undefined : item.scene || item.key,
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
    count: item.hero === "titania" ? 3 : undefined,
    gift: item.key === "titania/gift-of-the-fair-folk" ? "heal" : undefined,
    glamour: item.glamour,
    targets: [
      ...(item.key === "titania/glamour-jealousy"
        ? [{ owner: "p1", fighter: "hero", space: near(mine) }]
        : []),
      ...(item.key === "titania/parting-gift"
        ? [{ owner: "p1", fighter: "hero", space: mine }]
        : []),
      item.effect && ["brew", "haste"].includes(item.spell)
        ? { owner: "p1", fighter: "hero", space: mine }
        : { owner: "p2", fighter: "hero", space: theirs },
    ],
    from:
      item.effect && item.spell === "stir"
        ? near(theirs)
        : item.key === "titania/glamour-love"
          ? near(theirs)
          : item.key === "titania/whisked-away"
            ? near(near(mine))
            : undefined,
    phrase: item.hero === "shakespeare" ? linePhrase() : undefined,
    spell: item.spell,
    needs: item.spell
      ? waywardSpells.find((spell) => spell.key === item.spell).needs
      : undefined,
    cauldron: item.spell
      ? ["snake", "bat", "claw", "bat", "snake", "claw", "bat"]
      : undefined,
  };
};

const replay = () => current.value && play(current.value);

const unitAt = (key, spaceId, image, size) => {
  const space = map.value.spaces.find((one) => one.id === spaceId);
  if (!space || !image) return null;
  return {
    key,
    image: /^(https?:|\/)/.test(image) ? image : base + image,
    style: {
      left: `${(space.x / map.value.width) * 100}%`,
      top: `${(space.y / map.value.height) * 100}%`,
      width: `${(size / map.value.width) * 100}%`,
    },
  };
};

const units = computed(() =>
  ["p1", "p2"]
    .flatMap((owner) => {
      const player = players.value[owner];
      const hero = getHero(player?.heroId);
      if (!player || !hero) return [];
      return [
        unitAt(owner, player.space, hero.image, 76),
        ...(player.sidekicks || []).map((kid) =>
          unitAt(`${owner}-${kid.id}`, kid.space, kid.image, 60),
        ),
      ];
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
.sc-tabs {
  display: flex;
  gap: 6px;
}
.sc-list .sc-tabs button {
  flex: 1;
  text-align: center;
  margin: 0;
  font-weight: 600;
}
.sc-search {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  padding: 6px 10px;
  background: rgba(0, 0, 0, 0.25);
  color: inherit;
  font-size: 14px;
}
.sc-list h3 {
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 4px 0 0;
  opacity: 0.6;
}
.sc-list .sc-hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 15px;
  background: rgba(255, 255, 255, 0.1);
}
.sc-list .sc-hero.open {
  background: rgba(244, 189, 18, 0.18);
}
.sc-hero small {
  opacity: 0.6;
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
