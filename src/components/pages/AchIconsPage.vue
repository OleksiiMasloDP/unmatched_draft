<template>
  <div class="ai container">
    <header class="ai-head">
      <div>
        <h1>{{ L.title }}</h1>
        <p class="ai-dim">{{ L.intro }}</p>
      </div>
      <div class="ai-stats">
        <span
          ><b>{{ defs.length }}</b> {{ L.total }}</span
        >
        <span :class="{ bad: dupCount }"
          ><b>{{ dupCount }}</b> {{ L.dups }}</span
        >
        <span
          ><b>{{ changedCount }}</b> {{ L.changed }}</span
        >
      </div>
    </header>

    <div class="ai-tools">
      <div class="ai-tabs">
        <button
          type="button"
          :class="{ on: view === 'dups' }"
          @click="view = 'dups'"
        >
          {{ L.viewDups }}
        </button>
        <button
          type="button"
          :class="{ on: view === 'all' }"
          @click="view = 'all'"
        >
          {{ L.viewAll }}
        </button>
        <button
          type="button"
          :class="{ on: view === 'changed' }"
          @click="view = 'changed'"
        >
          {{ L.viewChanged }}
        </button>
      </div>
      <label class="ai-check">
        <input v-model="byColor" type="checkbox" />
        {{ L.byColor }}
      </label>
      <span class="ai-grow"></span>
      <button type="button" class="ai-btn" @click="copyJson">
        {{ copied ? L.copied : L.copy }}
      </button>
      <button type="button" class="ai-btn gold" @click="download">
        {{ L.download }}
      </button>
    </div>

    <p v-if="!groups.length" class="ai-empty">{{ L.empty }}</p>

    <section v-for="group in groups" :key="group.key" class="ai-group">
      <div class="ai-group-head">
        <RogueIcon
          :name="group.icon"
          :body="group.body"
          metal="silver"
          size="34px"
        />
        <b>{{ group.label }}</b>
        <span class="ai-count" :class="{ bad: group.items.length > 1 }"
          >× {{ group.items.length }}</span
        >
      </div>
      <div class="ai-items">
        <button
          v-for="def in group.items"
          :key="def.id"
          type="button"
          class="ai-item"
          :class="[def.rarity, { picked: picks[def.id] }]"
          @click="openPicker(def)"
        >
          <span class="ai-medal">
            <RogueIcon
              :name="iconOf(def)"
              :body="bodyOf(def)"
              :metal="rarityMetal[def.rarity]"
              size="40px"
            />
          </span>
          <span class="ai-text">
            <b>{{ achName(def, lang) }}</b>
            <small>{{ achText(def, lang) }}</small>
            <em>{{ catName(def.cat, lang) }} · {{ L.rarity[def.rarity] }}</em>
          </span>
          <span class="ai-edit">{{ L.change }}</span>
        </button>
      </div>
    </section>

    <div v-if="editing" class="ai-modal" @click.self="editing = null">
      <div class="ai-panel">
        <div class="ai-panel-head">
          <span class="ai-medal big">
            <RogueIcon
              :name="iconOf(editing)"
              :body="bodyOf(editing)"
              :metal="rarityMetal[editing.rarity]"
              size="56px"
            />
          </span>
          <div>
            <b>{{ achName(editing, lang) }}</b>
            <small>{{ achText(editing, lang) }}</small>
          </div>
          <button type="button" class="ai-close" @click="editing = null">
            ×
          </button>
        </div>
        <div class="ai-panel-tools">
          <input
            ref="searchEl"
            v-model="query"
            type="search"
            :placeholder="L.search"
            class="ai-search"
          />
          <label class="ai-check">
            <input v-model="showUsed" type="checkbox" />
            {{ L.showUsed }}
          </label>
          <button
            v-if="picks[editing.id]"
            type="button"
            class="ai-btn"
            @click="pick(null)"
          >
            {{ L.restore }}
          </button>
        </div>
        <p v-if="!iconNames.length" class="ai-dim">{{ L.loading }}</p>
        <p v-if="!query && suggestions.length" class="ai-sub">
          {{ L.suggested }}
        </p>
        <div class="ai-grid">
          <button
            v-for="name in shown"
            :key="name"
            type="button"
            class="ai-cell"
            :class="{
              used: usedBy[`gi:${name}`],
              on: picks[editing.id] === name,
            }"
            :title="
              usedBy[`gi:${name}`] ? `${name} · ${usedBy[`gi:${name}`]}` : name
            "
            @click="pick(name)"
          >
            <RogueIcon
              :name="name"
              :body="giBody(name)"
              :metal="rarityMetal[editing.rarity]"
              size="38px"
            />
            <span>{{ name }}</span>
          </button>
        </div>
        <button
          v-if="shown.length < pool.length"
          type="button"
          class="ai-more"
          @click="limit += 300"
        >
          {{ L.more }} ({{ pool.length - shown.length }})
        </button>
        <p class="ai-dim ai-credit">
          game-icons.net · Lorc, Delapouite and contributors · CC BY 3.0
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  computed,
  nextTick,
  onMounted,
  reactive,
  ref,
  shallowRef,
  watch,
} from "vue";
import { useDraftState } from "../../composables/useDraftState";
import RogueIcon from "../RogueIcon.vue";
import {
  achievementDefs,
  achName,
  achText,
  catName,
} from "../../profile/achievements.js";
import { rarityMetal } from "../../profile/achievementPool.js";
import { rogueIcons } from "../../rogueIcons";
import { appIcons } from "../../appIcons";
import { achIcons } from "../../profile/achIcons.js";

const { lang } = useDraftState();
const STORE = "ach-icons-v1";
const defs = achievementDefs;

const loadPicks = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
};
const picks = reactive(loadPicks());
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(picks));
  } catch {
    return;
  }
};

const gi = shallowRef({});
const iconNames = computed(() => Object.keys(gi.value));
const giBody = (name) => gi.value[name]?.body || "";
onMounted(async () => {
  const data = await import("@iconify-json/game-icons/icons.json");
  gi.value = (data.default || data).icons;
});

const keyOf = (def) => (picks[def.id] ? `gi:${picks[def.id]}` : def.icon);
const iconOf = (def) => picks[def.id] || def.icon;
const bodyOf = (def) =>
  picks[def.id]
    ? giBody(picks[def.id])
    : rogueIcons[def.icon] ||
      appIcons[def.icon] ||
      achIcons[def.icon] ||
      giBody(def.icon.replace(/^gi:/, "")) ||
      "";
const groupKey = (def) =>
  byColor.value ? `${keyOf(def)}|${rarityMetal[def.rarity]}` : keyOf(def);

const view = ref("dups");
const byColor = ref(false);
const counts = computed(() => {
  const out = {};
  defs.forEach((def) => {
    const key = groupKey(def);
    out[key] = (out[key] || 0) + 1;
  });
  return out;
});
const dupCount = computed(
  () => defs.filter((def) => counts.value[groupKey(def)] > 1).length,
);
const changedCount = computed(() => Object.keys(picks).length);
const usedBy = computed(() => {
  const out = {};
  defs.forEach((def) => {
    const key = keyOf(def);
    out[key] = out[key]
      ? `${out[key]}, ${achName(def, lang.value)}`
      : achName(def, lang.value);
  });
  return out;
});

const groups = computed(() => {
  const map = new Map();
  defs.forEach((def) => {
    if (view.value === "dups" && counts.value[groupKey(def)] < 2) return;
    if (view.value === "changed" && !picks[def.id]) return;
    const key = groupKey(def);
    if (!map.has(key))
      map.set(key, {
        key,
        icon: iconOf(def),
        body: bodyOf(def),
        label: iconOf(def),
        items: [],
      });
    map.get(key).items.push(def);
  });
  return [...map.values()].sort((a, b) => b.items.length - a.items.length);
});

const editing = ref(null);
const query = ref("");
const showUsed = ref(false);
const limit = ref(300);
const searchEl = ref(null);
const catWords = {
  wins: ["trophy", "laurel", "medal", "victory"],
  games: ["dice", "card", "meeple", "chess"],
  streak: ["fire", "flame", "lightning", "chain"],
  ranked: ["crown", "podium", "rank", "medal", "throne"],
  damage: ["sword", "axe", "punch", "blood", "explosion"],
  defense: ["shield", "armor", "helmet", "wall"],
  heal: ["heart", "potion", "health", "cross"],
  sidekick: ["team", "minion", "companion", "wolf"],
  cards: ["card", "scroll", "book", "hand"],
  board: ["map", "path", "footprint", "compass"],
  heroes: ["mask", "hood", "visor", "helmet"],
  maps: ["map", "compass", "globe", "castle"],
  foes: ["skull", "duel", "versus", "target"],
  pace: ["hourglass", "stopwatch", "run", "wing"],
  time: ["moon", "sun", "clock", "calendar"],
  social: ["handshake", "conversation", "people", "flag"],
  rogue: ["dungeon", "chest", "torch", "dragon", "door"],
  modes: ["gear", "tool", "anvil", "puzzle"],
  bots: ["robot", "android", "cog", "circuit"],
  special: ["star", "gem", "sparkles", "rune"],
};
const stop = [
  "your",
  "with",
  "game",
  "games",
  "time",
  "times",
  "than",
  "that",
  "each",
  "from",
  "reach",
  "make",
  "finish",
  "first",
  "place",
  "play",
  "into",
  "over",
  "under",
  "least",
  "more",
  "once",
  "same",
];
const words = (def) => {
  const text = `${def.name.en} ${def.desc.en} ${def.icon.replace(/([a-z])([A-Z])/g, "$1 $2")}`;
  const list = text
    .toLowerCase()
    .replace(/\{n\}/g, "")
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 4 && !stop.includes(w))
    .map((w) =>
      w.endsWith("ies") ? `${w.slice(0, -3)}y` : w.replace(/s$/, ""),
    );
  return [...new Set([...list, ...(catWords[def.cat] || [])])];
};
const suggestions = computed(() => {
  if (!editing.value) return [];
  const list = words(editing.value);
  return iconNames.value.filter((name) =>
    name
      .split("-")
      .some((part) => list.some((w) => part === w || part.startsWith(w))),
  );
});
const pool = computed(() => {
  const q = query.value.trim().toLowerCase();
  let list = q
    ? iconNames.value.filter((name) => name.includes(q))
    : [
        ...suggestions.value,
        ...iconNames.value.filter((n) => !suggestions.value.includes(n)),
      ];
  if (!showUsed.value)
    list = list.filter(
      (name) =>
        !usedBy.value[`gi:${name}`] || picks[editing.value?.id] === name,
    );
  return list;
});
const shown = computed(() => pool.value.slice(0, limit.value));

const openPicker = (def) => {
  editing.value = def;
  query.value = "";
  limit.value = 300;
  nextTick(() => searchEl.value?.focus());
};
const pick = (name) => {
  if (!editing.value) return;
  if (name) picks[editing.value.id] = name;
  else delete picks[editing.value.id];
  save();
  editing.value = null;
};
watch(query, () => {
  limit.value = 300;
});

const exportJson = () => JSON.stringify(picks, null, 2);
const copied = ref(false);
const copyJson = async () => {
  try {
    await navigator.clipboard.writeText(exportJson());
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  } catch {
    copied.value = false;
  }
};
const download = () => {
  const blob = new Blob([exportJson()], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "achievement-icons.json";
  link.click();
  URL.revokeObjectURL(link.href);
};

const L = computed(() =>
  lang.value === "ua"
    ? {
        title: "Іконки досягнень",
        intro:
          "Досягнення з однаковими іконками. Натисніть на досягнення й оберіть нову іконку з бібліотеки game-icons (понад 4000). Вибір зберігається в цьому браузері, потім завантажте JSON і надішліть мені.",
        total: "досягнень",
        dups: "з повторами",
        changed: "змінено",
        viewDups: "Повтори",
        viewAll: "Усі",
        viewChanged: "Змінені",
        byColor: "Рахувати повтором лише той самий колір",
        copy: "Скопіювати JSON",
        copied: "Скопійовано ✓",
        download: "Завантажити JSON",
        empty: "Повторів немає 🎉",
        change: "Змінити",
        search: "Пошук англійською: sword, crown, skull…",
        showUsed: "Показати вже зайняті",
        restore: "Повернути стару",
        loading: "Завантаження бібліотеки…",
        suggested: "Підходять за назвою — далі всі іконки",
        more: "Показати ще",
        rarity: {
          common: "звичайне",
          rare: "рідкісне",
          epic: "епічне",
          legendary: "легендарне",
        },
      }
    : {
        title: "Achievement icons",
        intro:
          "Achievements that share an icon. Click one and pick a new icon from the game-icons library (4000+). Picks are saved in this browser; then download the JSON and send it to me.",
        total: "achievements",
        dups: "with repeats",
        changed: "changed",
        viewDups: "Repeats",
        viewAll: "All",
        viewChanged: "Changed",
        byColor: "Count as a repeat only in the same color",
        copy: "Copy JSON",
        copied: "Copied ✓",
        download: "Download JSON",
        empty: "No repeats 🎉",
        change: "Change",
        search: "Search: sword, crown, skull…",
        showUsed: "Show taken icons",
        restore: "Restore old icon",
        loading: "Loading the library…",
        suggested: "Matching the name first, then all icons",
        more: "Show more",
        rarity: {
          common: "common",
          rare: "rare",
          epic: "epic",
          legendary: "legendary",
        },
      },
);
</script>

<style scoped>
.ai {
  max-width: 1100px;
  padding: 20px 16px 60px;
  color: #f8fafc;
}
.ai-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-end;
}
.ai-head h1 {
  margin: 0;
}
.ai-dim {
  max-width: 640px;
  margin: 6px 0 0;
  font-size: 0.88rem;
  color: #94a3b8;
}
.ai-stats {
  display: flex;
  gap: 8px;
}
.ai-stats span {
  padding: 8px 12px;
  font-size: 0.8rem;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}
.ai-stats b {
  font-size: 1.1rem;
  color: #f8fafc;
}
.ai-stats .bad b {
  color: #f87171;
}
.ai-tools {
  position: sticky;
  top: 64px;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 18px 0;
  padding: 10px;
  background: rgba(10, 13, 25, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  backdrop-filter: blur(10px);
}
.ai-tabs {
  display: flex;
  gap: 4px;
  padding: 3px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}
.ai-tabs button {
  padding: 6px 14px;
  font-weight: 700;
  color: #94a3b8;
  background: none;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}
.ai-tabs button.on {
  color: #0b0e1a;
  background: #fbbf24;
}
.ai-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: #cbd5e1;
}
.ai-grow {
  flex: 1;
}
.ai-btn {
  padding: 8px 14px;
  font-weight: 700;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px;
  cursor: pointer;
}
.ai-btn.gold {
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
}
.ai-empty {
  padding: 40px;
  text-align: center;
  color: #94a3b8;
}
.ai-group {
  margin-bottom: 18px;
  padding: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 16px;
}
.ai-group-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.ai-count {
  font-weight: 800;
  color: #94a3b8;
}
.ai-count.bad {
  color: #f87171;
}
.ai-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 8px;
}
.ai-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  text-align: left;
  color: inherit;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  cursor: pointer;
}
.ai-item:hover {
  border-color: #fbbf24;
}
.ai-item.picked {
  border-color: rgba(74, 222, 128, 0.6);
}
.ai-medal {
  display: grid;
  place-items: center;
  flex: none;
  width: 56px;
  height: 56px;
  background: radial-gradient(circle at 50% 35%, #2a3150, #0b0e1a 75%);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
}
.ai-medal.big {
  width: 76px;
  height: 76px;
}
.ai-text {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.ai-text small {
  font-size: 0.78rem;
  color: #cbd5e1;
}
.ai-text em {
  font-size: 0.72rem;
  font-style: normal;
  color: #64748b;
}
.ai-edit {
  margin-left: auto;
  font-size: 0.75rem;
  color: #fbbf24;
}
.ai-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(2, 4, 10, 0.75);
  backdrop-filter: blur(6px);
}
.ai-panel {
  width: min(980px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 18px;
  background: #0f1324;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
}
.ai-panel-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.ai-panel-head div {
  display: grid;
  gap: 4px;
}
.ai-panel-head small {
  color: #94a3b8;
}
.ai-close {
  margin-left: auto;
  width: 36px;
  height: 36px;
  font-size: 1.4rem;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.06);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}
.ai-panel-tools {
  position: sticky;
  top: -18px;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 14px -18px 0;
  padding: 10px 18px;
  background: #0f1324;
}
.ai-search {
  flex: 1;
  min-width: 220px;
  padding: 10px 14px;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px;
}
.ai-sub {
  margin: 8px 0 0;
  font-size: 0.78rem;
  color: #fbbf24;
}
.ai-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 6px;
  margin-top: 10px;
}
.ai-cell {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 10px 4px 6px;
  overflow: hidden;
  font-size: 0.62rem;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  cursor: pointer;
}
.ai-cell span {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ai-cell:hover,
.ai-cell.on {
  border-color: #fbbf24;
}
.ai-cell.used {
  opacity: 0.4;
}
.ai-more {
  display: block;
  margin: 14px auto 0;
  padding: 10px 20px;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px;
  cursor: pointer;
}
.ai-credit {
  margin-top: 12px;
  font-size: 0.72rem;
}
</style>
