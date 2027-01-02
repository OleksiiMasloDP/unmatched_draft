<template>
  <div class="sp container">
    <header class="sp-head">
      <h1>{{ L.title }}</h1>
      <p>{{ L.intro }}</p>
    </header>

    <div class="sp-bar">
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        :class="{ on: tab === item.id, full: item.count >= item.need }"
        @click="tab = item.id"
      >
        {{ L[item.id] }} <b>{{ item.count }}/{{ item.need }}</b>
      </button>
      <span class="sp-space"></span>
      <button type="button" @click="clearAll">{{ L.clear }}</button>
      <button type="button" class="gold" @click="copy">
        {{ copied ? L.copied : L.copy }}
      </button>
    </div>
    <textarea v-if="manual" class="sp-json" readonly :value="json"></textarea>

    <div v-if="tab === 'frames'" class="sp-grid is-frames">
      <label
        v-for="ring in rings2"
        :key="ring.id"
        class="sp-item"
        :class="[ring.rarity, { on: picks.frames[ring.id] }]"
      >
        <input v-model="picks.frames[ring.id]" type="checkbox" @change="save" />
        <span class="sp-sides">
          <RingFrame :ring="ring.sides[0].id" :size="134" :image="avatar" />
          <i>→</i>
          <RingFrame :ring="ring.sides[1].id" :size="134" :image="avatar" />
        </span>
        <b>{{ tr(ring.label) }}</b>
        <small>{{ tr(ring.note) }}</small>
        <em>{{ L.rarity[ring.rarity] }}</em>
        <span class="sp-lib" :class="{ fresh: ring.fresh }">
          {{ ring.lib }} · {{ ring.fresh ? "нова" : "вже була" }}
        </span>
        <button type="button" class="sp-zoom" @click.prevent="zoom = ring">
          {{ L.zoom }}
        </button>
      </label>
    </div>

    <div v-if="zoom" class="sp-modal" @click="zoom = null">
      <RingFrame :ring="zoom.sides[0].id" :size="zoomSize" :image="avatar" />
      <RingFrame :ring="zoom.sides[1].id" :size="zoomSize" :image="avatar" />
      <b>{{ tr(zoom.label) }}</b>
      <span class="sp-lib" :class="{ fresh: zoom.fresh }">
        {{ zoom.lib }} · {{ zoom.fresh ? "нова" : "вже була" }}
      </span>
    </div>

    <div v-if="tab === 'titles'" class="sp-grid is-titles">
      <label
        v-for="item in titleList"
        :key="item.key"
        class="sp-item"
        :class="[item.rarity, { on: picks.titles[item.key] }]"
      >
        <input
          v-model="picks.titles[item.key]"
          type="checkbox"
          @change="save"
        />
        <TitleBadge
          :text="lang === 'ua' ? item.ua : item.card"
          :rarity="item.rarity"
        />
        <small>{{ L.fromCard }} «{{ item.card }}» · {{ item.hero }}</small>
        <em>{{ L.rarity[item.rarity] }}</em>
      </label>
    </div>

    <div v-else-if="tab === 'holo'" class="sp-grid is-cards">
      <label
        v-for="item in cardList"
        :key="item.key"
        class="sp-item"
        :class="{ on: picks.holo[item.key] }"
      >
        <input v-model="picks.holo[item.key]" type="checkbox" @change="save" />
        <FoilCard :image="item.url" foil="foil-holo" :size="150" />
        <b>{{ item.card }}</b>
        <small>{{ item.hero }}</small>
      </label>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, shallowRef } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import RingFrame from "../../battlepass/RingFrame.vue";
import TitleBadge from "../../battlepass/TitleBadge.vue";
import FoilCard from "../../battlepass/FoilCard.vue";
import { rings2 } from "../../battlepass/rings2.js";
import { UA_TITLES } from "../../cardsUa/titles.js";

const { lang } = useDraftState();
const STORE = "bp-s2-picks";
const base = import.meta.env.BASE_URL || "/";
const avatar = `${base}images/sinbad.webp`;
const tr = (text) => text[lang.value] || text.en;

const TITLES = {
  legendary: [
    ["jekyll-hyde", "Duality of man"],
    ["jekyll-hyde", "Forever Hyde"],
    ["angel", "Angelus, scourge of Europe"],
    ["bloody-mary", "Closer than she appears"],
    ["moon-knight", "Let Your Insanity Guide You"],
    ["invisible-man", "Reign of Terror"],
  ],
  epic: [
    ["jekyll-hyde", "Pure evil"],
    ["angel", "Cursed with a soul"],
    ["sherlock-holmes", "Master of disguise"],
    ["black-widow", "Double identity"],
    ["invisible-man", "Impossible to See"],
    ["moon-knight", "I'm Not Real"],
    ["moon-knight", "A Totally Sane Thing To Do"],
    ["little-red", "The wolf's skin"],
    ["cloak-dagger", "Perfect balance"],
    ["bloody-mary", "Out of the mirror"],
    ["willow", "Black magic"],
    ["harry-houdini", "Smoke and Mirrors"],
  ],
  rare: [
    ["cloak-dagger", "Living shadow"],
    ["cloak-dagger", "The living light"],
    ["bloody-mary", "Mirror image"],
    ["jekyll-hyde", "Strange case"],
    ["moon-knight", "Travelers of the Night"],
    ["invisible-man", "Lurking"],
    ["little-red", "A Grimm tale"],
    ["little-red", "What a terrible big mouth you have"],
    ["harry-houdini", "Sleight of Hand"],
    ["willow", "When good magic fails"],
    ["black-widow", "Life model decoy"],
    ["spike", "Seek the shadows"],
  ],
  common: [
    ["angel", "Haunted by the faces"],
    ["angel", "Brooding"],
    ["jekyll-hyde", "Calming research"],
    ["cloak-dagger", "Into darkness"],
    ["spike", "Always surprising"],
    ["little-red", "Never leave the path"],
    ["invisible-man", "Slip Away"],
    ["bloody-mary", "Jump scare"],
  ],
};

const CARDS = [
  ["jekyll-hyde", "Duality of man"],
  ["jekyll-hyde", "Strange case"],
  ["jekyll-hyde", "Succumb to compulsion"],
  ["bloody-mary", "Mirror image"],
  ["bloody-mary", "Infinity mirror"],
  ["bloody-mary", "Bloody requiem"],
  ["black-widow", "Double identity"],
  ["black-widow", "Widow's kiss"],
  ["invisible-man", "Vanish"],
  ["invisible-man", "Rolling Fog"],
  ["invisible-man", "Emerge From Mist"],
  ["angel", "Angelus, scourge of Europe"],
  ["angel", "Five by five"],
  ["cloak-dagger", "Perfect balance"],
  ["cloak-dagger", "Darkforce dimension"],
  ["cloak-dagger", "The living light"],
  ["moon-knight", "Fist of Khonshu"],
  ["moon-knight", "We're All In This Together"],
  ["moon-knight", "Past and Present Intermingle"],
  ["little-red", "Once upon a time"],
  ["little-red", "What big eyes you have"],
  ["willow", "Resurrect"],
  ["willow", "Flayed alive"],
  ["sherlock-holmes", "The game is afoot"],
  ["sherlock-holmes", "Master of disguise"],
  ["harry-houdini", "Smoke and Mirrors"],
  ["harry-houdini", "Vanishing Act"],
  ["spike", "Bloody hell!"],
];

const cards = shallowRef([]);
onMounted(async () => {
  const { buildAllCards } = await import("../../packDraftData.js");
  cards.value = buildAllCards();
});

const norm = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const find = (hero, name) =>
  cards.value.find(
    (item) => item.heroId === hero && norm(item.name) === norm(name),
  );
const heroName = (card, hero) =>
  card
    ? decodeURIComponent(card.image.split("/").slice(-2)[0]).replace(
        /([a-z])([A-Z])/g,
        "$1 $2",
      )
    : hero;
const uaName = (name) => {
  const key = Object.keys(UA_TITLES).find((item) => norm(item) === norm(name));
  return key ? UA_TITLES[key] : name;
};

const titleList = computed(() =>
  Object.entries(TITLES).flatMap(([rarity, list]) =>
    list.map(([hero, name]) => ({
      key: `${hero}:${name}`,
      rarity,
      card: name,
      ua: uaName(name),
      hero: heroName(find(hero, name), hero),
    })),
  ),
);
const cardList = computed(() =>
  CARDS.flatMap(([hero, name]) => {
    const card = find(hero, name);
    if (!card) return [];
    const path = decodeURIComponent(card.image).replace(/\.webp$/, "");
    return [
      {
        key: path.replace(/^.*images\/cards\//, ""),
        url: `${base}${card.image}`,
        card: card.name,
        hero: heroName(card, hero),
      },
    ];
  }),
);

const load = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORE) || "{}");
    return {
      frames: data.frames || {},
      titles: data.titles || {},
      holo: data.holo || {},
    };
  } catch {
    return { frames: {}, titles: {}, holo: {} };
  }
};
const picks = reactive(load());
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(picks));
  } catch {
    return;
  }
};
const chosen = (group) => Object.keys(group).filter((key) => group[key]);

const tab = ref("frames");
const zoom = ref(null);
const zoomSize = Math.min(300, Math.round(window.innerHeight * 0.4));
const tabs = computed(() => [
  {
    id: "frames",
    need: 12,
    count: rings2.filter((ring) => picks.frames[ring.id]).length,
  },
  { id: "titles", need: 6, count: chosen(picks.titles).length },
  { id: "holo", need: 6, count: chosen(picks.holo).length },
]);
const json = computed(() =>
  JSON.stringify(
    {
      season: "S2",
      frames: chosen(picks.frames).filter((id) =>
        rings2.some((ring) => ring.id === id),
      ),
      titles: chosen(picks.titles),
      holo: chosen(picks.holo),
    },
    null,
    2,
  ),
);
const copied = ref(false);
const manual = ref(false);
const copy = async () => {
  try {
    await navigator.clipboard.writeText(json.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  } catch {
    manual.value = true;
  }
};
const clearAll = () => {
  for (const group of [picks.frames, picks.titles, picks.holo])
    Object.keys(group).forEach((key) => delete group[key]);
  save();
};

const L = computed(() =>
  lang.value === "ua"
    ? {
        title: "Сезон 2 · «Подвійне життя»",
        intro:
          "Позначте, що беремо. Рамки показані у двох обличчях: здоров'я більше половини → половина або менше. Можна брати більше, ніж треба. Потім «Скопіювати JSON» і надішліть мені.",
        frames: "Рамки",
        titles: "Титули",
        holo: "Голо-карти",
        clear: "Очистити",
        copy: "Скопіювати JSON",
        zoom: "Збільшити",
        copied: "Скопійовано ✓",
        fromCard: "з карти",
        rarity: {
          common: "Звичайна",
          rare: "Рідкісна",
          epic: "Епічна",
          legendary: "Легендарна",
        },
      }
    : {
        title: "Season 2 · “Double life”",
        intro:
          "Tick what we take. Frames are shown with both faces: above half health → half or less. You can pick more than needed. Then press “Copy JSON” and send it to me.",
        frames: "Frames",
        titles: "Titles",
        holo: "Holo cards",
        clear: "Clear",
        copy: "Copy JSON",
        zoom: "Zoom",
        copied: "Copied ✓",
        fromCard: "from card",
        rarity: {
          common: "Common",
          rare: "Rare",
          epic: "Epic",
          legendary: "Legendary",
        },
      },
);
</script>

<style scoped>
.sp {
  max-width: 1200px;
  padding: 20px 12px 60px;
  color: #f8fafc;
}
.sp-head h1 {
  margin: 0;
  font-weight: 900;
}
.sp-head p {
  max-width: 680px;
  margin: 8px 0 14px;
  color: #94a3b8;
}
.sp-bar {
  position: sticky;
  top: 60px;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
  padding: 8px;
  border-radius: 12px;
  background: rgba(10, 13, 25, 0.94);
}
.sp-space {
  flex: 1;
}
.sp-bar button {
  padding: 8px 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
  font-weight: 800;
  cursor: pointer;
}
.sp-bar button.on {
  border-color: #fbbf24;
  color: #fde68a;
}
.sp-bar button.full b {
  color: #4ade80;
}
.sp-bar button.gold {
  border: 0;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  color: #1c1917;
}
.sp-json {
  width: 100%;
  height: 200px;
  margin-bottom: 14px;
  background: #0d1220;
  color: #e2e8f0;
}
.sp-grid {
  display: grid;
  gap: 12px;
}
.is-frames {
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
}
.is-titles {
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
}
.is-cards {
  grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
}
.sp-item {
  --tone: #94a3b8;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 16px 8px 12px;
  border: 2px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  text-align: center;
  cursor: pointer;
}
.sp-item.on {
  border-color: #4ade80;
  background: rgba(74, 222, 128, 0.08);
}
.sp-item.rare {
  --tone: #38bdf8;
}
.sp-item.epic {
  --tone: #c084fc;
}
.sp-item.legendary {
  --tone: #fbbf24;
}
.sp-item input {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
  width: 22px;
  height: 22px;
  accent-color: #4ade80;
}
.sp-item small {
  color: #94a3b8;
  font-size: 0.75rem;
}
.sp-item em {
  color: var(--tone);
  font-size: 0.72rem;
  font-style: normal;
  font-weight: 800;
}
.sp-sides {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sp-sides i {
  color: #64748b;
  font-style: normal;
}
.sp-zoom {
  padding: 4px 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 8px;
  background: none;
  color: #cbd5e1;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
}
.sp-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  flex-wrap: wrap;
  align-content: center;
  align-items: center;
  justify-content: center;
  gap: 20px;
  overflow: auto;
  background: rgba(4, 6, 14, 0.94);
}
.sp-modal b {
  width: 100%;
  font-size: 1.4rem;
  text-align: center;
}
.is-cards :deep(.fc) {
  touch-action: auto;
}
.sp-lib {
  padding: 2px 8px;
  border: 1px solid #4b5675;
  border-radius: 999px;
  color: #a9b4d0;
  font-size: 0.72rem;
}
.sp-lib.fresh {
  border-color: #3fbf8a;
  color: #6fe6b2;
}
</style>
