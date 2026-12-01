<template>
  <div class="mr">
    <div class="mr-wrap">
      <h1 class="mr-title">{{ L.title }}</h1>
      <p class="mr-sub">{{ L.sub }}</p>

      <p v-if="!ready" class="mr-empty">{{ L.loading }}</p>

      <template v-else-if="!hero">
        <input
          v-model="query"
          class="mr-search"
          type="text"
          :placeholder="L.search"
        />
        <div class="mr-heroes">
          <button
            v-for="char in heroList"
            :key="char.id"
            type="button"
            class="mr-hero"
            :class="{ done: editedCount(char.name) }"
            @click="pick(char)"
          >
            <img :src="char.image" :alt="char.name" />
            <span>{{ char.name }}</span>
            <i v-if="editedCount(char.name)">{{ editedCount(char.name) }}</i>
          </button>
        </div>
      </template>

      <template v-else>
        <div class="mr-head">
          <button type="button" class="mr-ghost" @click="hero = null">
            ← {{ L.back }}
          </button>
          <img :src="hero.image" :alt="hero.name" />
          <b>{{ hero.name }}</b>
          <button type="button" class="mr-ghost" @click="resetHero(hero.name)">
            {{ L.reset }}
          </button>
        </div>
        <div class="mr-legend">
          <span v-for="m in marks" :key="m" :class="'c-' + m">
            {{ L[m] }}: <b>{{ counts[m] }}</b>
          </span>
        </div>
        <div class="mr-maps">
          <div
            v-for="map in sortedMaps"
            :key="map.id"
            class="mr-map"
            :class="['c-' + getMark(map, hero.name), { edited: isEdited(map) }]"
          >
            <img :src="map.image" :alt="map.name" loading="lazy" />
            <b>{{ map.name }}</b>
            <div class="mr-opts">
              <button
                v-for="m in marks"
                :key="m"
                type="button"
                :class="['o-' + m, { on: getMark(map, hero.name) === m }]"
                :title="L[m]"
                @click="setMark(map, hero.name, m)"
              >
                {{ L[m] }}
              </button>
            </div>
          </div>
        </div>
      </template>

      <div class="mr-export">
        <span>{{ L.heroesDone }}: {{ doneHeroes }}</span>
        <button type="button" class="mr-ok" @click="copyAll">
          {{ L.copy }}
        </button>
        <span v-if="note" class="mr-note">{{ note }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import {
  editedCount,
  exportRows,
  getMark,
  mapVotes,
  marks,
  resetHero,
  setMark,
} from "../../profile/mapVotes";

const { lang, characters, maps, loadChars, loadMaps } = useDraftState();

const dict = {
  en: {
    title: "Rate maps for a hero",
    sub: "Pick a hero and mark which maps suit them. Then copy the JSON and send it.",
    loading: "Loading…",
    search: "Search hero",
    back: "Heroes",
    reset: "Reset hero",
    good: "Good",
    neutral: "Neutral",
    bad: "Bad",
    unknown: "No data",
    heroesDone: "Heroes edited",
    copy: "Copy JSON",
    copied: "Copied",
  },
  ua: {
    title: "Оцінка мап для героя",
    sub: "Обери героя й познач, які мапи йому підходять. Потім скопіюй JSON і надішли.",
    loading: "Завантаження…",
    search: "Пошук героя",
    back: "Герої",
    reset: "Скинути героя",
    good: "Підходить",
    neutral: "Нейтрально",
    bad: "Не підходить",
    unknown: "Мало даних",
    heroesDone: "Героїв змінено",
    copy: "Копіювати JSON",
    copied: "Скопійовано",
  },
};
const L = computed(() => dict[lang.value === "ua" ? "ua" : "en"]);

const ready = ref(false);
const hero = ref(null);
const query = ref("");
const note = ref("");

const heroList = computed(() => {
  const q = query.value.trim().toLowerCase();
  return [...characters.value]
    .filter((c) => !q || c.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
});

const sortedMaps = computed(() =>
  [...maps.value].sort((a, b) => a.name.localeCompare(b.name)),
);

const counts = computed(() => {
  const out = { good: 0, neutral: 0, bad: 0, unknown: 0 };
  if (hero.value)
    for (const map of maps.value) out[getMark(map, hero.value.name)]++;
  return out;
});

const isEdited = (map) => map.name in (mapVotes[hero.value?.name] || {});

const doneHeroes = computed(
  () => Object.keys(mapVotes).filter((name) => editedCount(name)).length,
);

const pick = (char) => {
  hero.value = char;
  window.scrollTo({ top: 0 });
};

const json = () => JSON.stringify(exportRows(maps.value), null, 1);

const flash = (text) => {
  note.value = text;
  setTimeout(() => (note.value = ""), 2500);
};

const copyAll = async () => {
  try {
    await navigator.clipboard.writeText(json());
    flash(L.value.copied);
  } catch {
    window.prompt("", json());
  }
};

onMounted(async () => {
  await Promise.all([
    characters.value.length ? null : loadChars(),
    maps.value.length ? null : loadMaps(),
  ]);
  ready.value = true;
});
</script>

<style scoped>
.mr {
  padding: 24px 16px 60px;
  color: #e5e7eb;
}
.mr-wrap {
  max-width: 1100px;
  margin: 0 auto;
  text-align: center;
}
.mr-title {
  font-size: 28px;
  margin: 0 0 6px;
}
.mr-sub,
.mr-empty {
  color: #94a3b8;
  margin: 0 0 16px;
}
.mr-search {
  width: 100%;
  max-width: 360px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #11182b;
  color: #fff;
  margin-bottom: 16px;
}
.mr-heroes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
}
.mr-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px;
  border-radius: 10px;
  border: 1px solid #2a3350;
  background: #11182b;
  color: #e5e7eb;
  cursor: pointer;
  font-size: 12px;
}
.mr-hero:hover {
  border-color: #818cf8;
}
.mr-hero.done {
  border-color: #22c55e;
}
.mr-hero img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  border-radius: 6px;
}
.mr-hero i {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 22px;
  padding: 1px 6px;
  border-radius: 11px;
  background: #22c55e;
  color: #052e16;
  font-style: normal;
  font-weight: 700;
}
.mr-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.mr-head img {
  width: 52px;
  height: 52px;
  object-fit: cover;
  border-radius: 50%;
}
.mr-head b {
  font-size: 22px;
}
.mr-legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 14px;
  margin-bottom: 16px;
}
.mr-maps {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 10px;
  text-align: left;
}
.mr-map {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border-radius: 12px;
  border: 2px solid #2a3350;
  background: #11182b;
}
.mr-map.edited {
  box-shadow: 0 0 0 2px #818cf8 inset;
}
.mr-map img {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 8px;
}
.mr-map.c-good {
  border-color: #22c55e;
}
.mr-map.c-bad {
  border-color: #ef4444;
}
.mr-map.c-neutral {
  border-color: #64748b;
}
.mr-opts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}
.mr-opts button {
  padding: 6px 2px;
  border-radius: 6px;
  border: 1px solid #334155;
  background: #0b1120;
  color: #cbd5e1;
  font-size: 11px;
  cursor: pointer;
}
.mr-opts .o-good.on {
  background: #14532d;
  border-color: #22c55e;
  color: #fff;
}
.mr-opts .o-neutral.on {
  background: #334155;
  border-color: #94a3b8;
  color: #fff;
}
.mr-opts .o-bad.on {
  background: #7f1d1d;
  border-color: #ef4444;
  color: #fff;
}
.mr-opts .o-unknown.on {
  background: #422006;
  border-color: #f59e0b;
  color: #fff;
}
.c-good b {
  color: #4ade80;
}
.c-bad b {
  color: #f87171;
}
.c-unknown b {
  color: #fbbf24;
}
.mr-ghost {
  background: none;
  border: 1px solid #334155;
  color: #cbd5e1;
  border-radius: 8px;
  padding: 7px 14px;
  cursor: pointer;
}
.mr-ok {
  background: #4f46e5;
  border: 0;
  color: #fff;
  border-radius: 8px;
  padding: 8px 20px;
  font-weight: 700;
  cursor: pointer;
}
.mr-export {
  position: sticky;
  bottom: 0;
  margin-top: 24px;
  padding: 10px;
  display: flex;
  gap: 12px;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  background: rgba(10, 14, 26, 0.92);
  border-top: 1px solid #1e293b;
  color: #94a3b8;
  font-size: 14px;
}
.mr-note {
  color: #4ade80;
  font-size: 13px;
}
</style>
