<template>
  <div class="pk container">
    <header class="pk-head">
      <div>
        <h1>{{ L.title }}</h1>
        <p class="pk-dim">{{ L.intro }}</p>
      </div>
      <div class="pk-actions">
        <span class="pk-count"
          >{{ L.chosen }}: {{ chosenRings.length }} +
          {{ chosenTitles.length }}</span
        >
        <button type="button" class="pk-btn" @click="clearAll">
          {{ L.clear }}
        </button>
        <button type="button" class="pk-btn gold" @click="copy">
          {{ copied ? L.copied : L.copy }}
        </button>
      </div>
    </header>

    <div class="pk-tabs">
      <button
        type="button"
        :class="{ on: tab === 'frames' }"
        @click="tab = 'frames'"
      >
        {{ L.frames }} <small>{{ rings.length }}</small>
      </button>
      <button
        type="button"
        :class="{ on: tab === 'titles' }"
        @click="tab = 'titles'"
      >
        {{ L.titles }} <small>{{ titleCount || "…" }}</small>
      </button>
    </div>

    <template v-if="tab === 'frames'">
      <div class="pk-filters">
        <button type="button" :class="{ on: !style }" @click="style = ''">
          {{ L.all }}
        </button>
        <button
          v-for="(label, key) in usedStyles"
          :key="key"
          type="button"
          :class="{ on: style === key }"
          @click="style = key"
        >
          {{ tr(label) }}
        </button>
        <label class="pk-only">
          <input v-model="onlyChosen" type="checkbox" />
          {{ L.onlyChosen }}
        </label>
      </div>
      <div class="pk-grid">
        <div
          v-for="ring in shownRings"
          :key="ring.id"
          class="pk-card"
          :class="[ring.rarity, { on: picks.rings[ring.id] }]"
          @click="zoom = ring"
        >
          <label class="pk-check" @click.stop>
            <input
              v-model="picks.rings[ring.id]"
              type="checkbox"
              @change="save"
            />
          </label>
          <RingFrame :ring="ring.id" :size="130" :image="avatar" />
          <b>{{ tr(ring.label) }}</b>
          <small
            >{{ tr(ringStyles[ring.style]) }} ·
            {{ L.rarity[ring.rarity] }}</small
          >
        </div>
      </div>
    </template>

    <template v-else>
      <div class="pk-filters">
        <input
          v-model="query"
          type="search"
          class="pk-search"
          :placeholder="L.search"
        />
        <label class="pk-only">
          <input v-model="onlyChosen" type="checkbox" />
          {{ L.onlyChosen }}
        </label>
      </div>
      <p v-if="!titleGroups.length" class="pk-dim">{{ L.loading }}</p>
      <section
        v-for="group in shownGroups"
        :key="group.id"
        class="pk-title-group"
      >
        <h3>{{ group.name }}</h3>
        <div class="pk-chips">
          <label
            v-for="item in group.titles"
            :key="item.id"
            class="pk-chip"
            :class="{ on: picks.titles[item.id] }"
          >
            <input
              v-model="picks.titles[item.id]"
              type="checkbox"
              @change="save"
            />
            <TitleBadge
              :text="item.label"
              :rarity="picks.titles[item.id] ? 'legendary' : 'common'"
            />
          </label>
        </div>
      </section>
    </template>

    <div v-if="zoom" class="pk-modal" @click.self="zoom = null">
      <div class="pk-zoom" :class="zoom.rarity">
        <RingFrame :ring="zoom.id" :size="320" :image="avatar" />
        <b>{{ tr(zoom.label) }}</b>
        <label class="pk-big-check">
          <input
            v-model="picks.rings[zoom.id]"
            type="checkbox"
            @change="save"
          />
          {{ L.like }}
        </label>
        <button type="button" class="pk-btn" @click="zoom = null">
          {{ L.close }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, shallowRef } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import RingFrame from "../../battlepass/RingFrame.vue";
import TitleBadge from "../../battlepass/TitleBadge.vue";
import { rings, ringStyles } from "../../battlepass/rings.js";

const { lang } = useDraftState();
const STORE = "bp-picks-v1";
const base = import.meta.env.BASE_URL || "/";
const avatar = `${base}images/sinbad.webp`.replace(/\/{2,}/g, "/");
const tr = (text) => (text ? text[lang.value] || text.en : "");

const load = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORE) || "{}");
    return { rings: data.rings || {}, titles: data.titles || {} };
  } catch {
    return { rings: {}, titles: {} };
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

const tab = ref("frames");
const style = ref("");
const onlyChosen = ref(false);
const zoom = ref(null);
const usedStyles = Object.fromEntries(
  Object.entries(ringStyles).filter(([key]) =>
    rings.some((ring) => ring.style === key),
  ),
);
const shownRings = computed(() =>
  rings.filter(
    (ring) =>
      (!style.value || ring.style === style.value) &&
      (!onlyChosen.value || picks.rings[ring.id]),
  ),
);
const titleGroups = shallowRef([]);
const query = ref("");
const titleCount = computed(() =>
  titleGroups.value.reduce((sum, group) => sum + group.titles.length, 0),
);
const allTitles = computed(() =>
  titleGroups.value.flatMap((group) =>
    group.titles.map((item) => ({ ...item, hero: group.name })),
  ),
);
const shownGroups = computed(() => {
  const q = query.value.trim().toLowerCase();
  return titleGroups.value
    .map((group) => ({
      ...group,
      titles: group.titles.filter(
        (item) =>
          (!onlyChosen.value || picks.titles[item.id]) &&
          (!q ||
            item.label.toLowerCase().includes(q) ||
            group.name.toLowerCase().includes(q)),
      ),
    }))
    .filter((group) => group.titles.length);
});
onMounted(async () => {
  const { cardTitleGroups } = await import("../../battlepass/cardTitles.js");
  titleGroups.value = cardTitleGroups();
});
const chosenRings = computed(() =>
  rings.filter((ring) => picks.rings[ring.id]),
);
const chosenTitles = computed(() =>
  allTitles.value.filter((item) => picks.titles[item.id]),
);
const clearAll = () => {
  Object.keys(picks.rings).forEach((key) => delete picks.rings[key]);
  Object.keys(picks.titles).forEach((key) => delete picks.titles[key]);
  save();
};
const copied = ref(false);
const copy = async () => {
  const text = [
    `${L.value.frames}: ${chosenRings.value.map((ring) => `${tr(ring.label)} (${ring.id})`).join(", ") || "—"}`,
    `${L.value.titles}: ${chosenTitles.value.map((item) => `${item.label} (${item.hero})`).join(", ") || "—"}`,
  ].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  } catch {
    copied.value = false;
  }
};

const L = computed(() =>
  lang.value === "ua"
    ? {
        title: "Вибір нагород для перепустки",
        intro:
          "Позначте рамки й титули (назви карт), які подобаються. Вибір зберігається в цьому браузері. Потім натисніть «Скопіювати вибір» і надішліть мені.",
        chosen: "Обрано",
        clear: "Очистити",
        copy: "Скопіювати вибір",
        copied: "Скопійовано ✓",
        frames: "Рамки",
        titles: "Титули",
        all: "Усі",
        onlyChosen: "Лише обрані",
        search: "Пошук за назвою карти або героєм",
        loading: "Завантаження…",
        like: "Подобається",
        close: "Закрити",
        rarity: {
          common: "Звичайні",
          rare: "Рідкісні",
          epic: "Епічні",
          legendary: "Легендарні",
        },
      }
    : {
        title: "Pick battle pass rewards",
        intro:
          "Tick the frames and titles (card names) you like. Picks are saved in this browser. Then press “Copy picks” and send them to me.",
        chosen: "Chosen",
        clear: "Clear",
        copy: "Copy picks",
        copied: "Copied ✓",
        frames: "Frames",
        titles: "Titles",
        all: "All",
        onlyChosen: "Only chosen",
        search: "Search by card name or hero",
        loading: "Loading…",
        like: "I like it",
        close: "Close",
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
.pk {
  --common: #94a3b8;
  --rare: #38bdf8;
  --epic: #c084fc;
  --legendary: #fbbf24;
  max-width: 1200px;
  padding: 20px 16px 60px;
  color: #f8fafc;
}
.common {
  --tone: var(--common);
}
.rare {
  --tone: var(--rare);
}
.epic {
  --tone: var(--epic);
}
.legendary {
  --tone: var(--legendary);
}
.pk-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.pk-head h1 {
  margin: 0;
  font-weight: 800;
}
.pk-dim {
  max-width: 620px;
  margin: 6px 0 0;
  color: #94a3b8;
}
.pk-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pk-count {
  font-weight: 700;
  color: #fde68a;
}
.pk-btn {
  padding: 9px 16px;
  font-weight: 700;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px;
  cursor: pointer;
}
.pk-btn.gold {
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
}
.pk-tabs {
  display: flex;
  gap: 4px;
  width: max-content;
  margin: 22px 0 14px;
  padding: 4px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}
.pk-tabs button {
  padding: 9px 20px;
  font-weight: 800;
  color: #94a3b8;
  background: none;
  border: 0;
  border-radius: 9px;
  cursor: pointer;
}
.pk-tabs button.on {
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
}
.pk-filters {
  position: sticky;
  top: 64px;
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 16px;
  padding: 8px;
  background: rgba(10, 13, 25, 0.9);
  border-radius: 12px;
  backdrop-filter: blur(8px);
}
.pk-filters button {
  padding: 6px 12px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 99px;
  cursor: pointer;
}
.pk-filters button.on {
  color: #0b0e1a;
  background: #fbbf24;
}
.pk-only {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  font-size: 0.85rem;
  color: #cbd5e1;
}
.pk-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
  gap: 12px;
}
.pk-card {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 18px 8px 12px;
  text-align: center;
  background:
    radial-gradient(
      circle at 50% 38%,
      color-mix(in srgb, var(--tone) 18%, transparent),
      transparent 70%
    ),
    rgba(255, 255, 255, 0.03);
  border: 1px solid color-mix(in srgb, var(--tone) 25%, transparent);
  border-radius: 18px;
  cursor: zoom-in;
}
.pk-card.on {
  border-color: #4ade80;
  box-shadow: 0 0 0 2px rgba(74, 222, 128, 0.5);
}
.pk-card small {
  font-size: 0.72rem;
  color: #94a3b8;
}
.pk-check {
  position: absolute;
  top: 10px;
  left: 10px;
}
.pk-check input,
.pk-title input,
.pk-big-check input {
  width: 20px;
  height: 20px;
  accent-color: #4ade80;
  cursor: pointer;
}
.pk-title-group h3 {
  margin: 18px 0 10px;
  color: var(--tone);
}
.pk-search {
  flex: 1;
  min-width: 220px;
  padding: 8px 12px;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px;
}
.pk-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pk-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px 4px 6px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  cursor: pointer;
}
.pk-chip.on {
  border-color: #fbbf24;
}
.pk-chip input {
  width: 16px;
  height: 16px;
  accent-color: #fbbf24;
}
.pk-titles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}
.pk-title {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  cursor: pointer;
}
.pk-title.on {
  border-color: #4ade80;
}
.pk-ava {
  width: 42px;
  height: 42px;
  object-fit: cover;
  border-radius: 50%;
}
.pk-title-body {
  display: grid;
  justify-items: start;
  gap: 4px;
}
.pk-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  background: rgba(2, 4, 10, 0.78);
  backdrop-filter: blur(6px);
}
.pk-zoom {
  display: grid;
  justify-items: center;
  gap: 14px;
  padding: 30px 40px;
  background:
    radial-gradient(
      circle at 50% 40%,
      color-mix(in srgb, var(--tone) 22%, transparent),
      transparent 70%
    ),
    #0f1324;
  border: 1px solid color-mix(in srgb, var(--tone) 40%, transparent);
  border-radius: 24px;
}
.pk-zoom b {
  font-size: 1.3rem;
}
.pk-big-check {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
}
</style>
