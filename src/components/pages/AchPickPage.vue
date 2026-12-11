<template>
  <div class="ap">
    <div class="ap-wrap">
      <h1 class="ap-title">{{ L.title }}</h1>
      <p class="ap-sub">{{ L.sub }}</p>
      <div class="ap-stat">
        <span class="yes">
          {{ L.kept }}: <b>{{ counts.yes }}</b>
        </span>
        <span class="no">
          {{ L.dropped }}: <b>{{ counts.no }}</b>
        </span>
        <span>
          {{ L.left }}: <b>{{ counts.left }}</b>
        </span>
        <span>
          {{ L.xpSum }}: <b>{{ counts.xp }}</b>
        </span>
      </div>
      <div class="ap-bar">
        <i
          v-for="r in rarities"
          :key="r"
          :class="'r-' + r"
          :style="{ flex: counts.rar[r] || 0 }"
          :title="rarityName(r) + ': ' + (counts.rar[r] || 0)"
        />
      </div>

      <div class="ap-tabs">
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          :class="{ on: tab === t.key, warn: t.key === 'dupes' && t.count }"
          @click="tab = t.key"
        >
          {{ t.label }} <small>{{ t.count }}</small>
        </button>
      </div>
      <p v-if="tab === 'dupes'" class="ap-hint">
        {{ dupeCount ? L.dupesHint : L.noDupes }}
      </p>
      <p v-if="tab === 'ideas'" class="ap-hint">{{ L.ideasHint }}</p>
      <p v-if="tab === 'kept' && !kept.length" class="ap-hint">
        {{ L.noKept }}
      </p>

      <div class="ap-list">
        <template v-for="(group, key) in grouped" :key="key">
          <h3 class="ap-group">
            <RogueIcon
              v-if="tab === 'dupes'"
              :name="group[0].icon"
              :metal="rarityMetal[group[0].rarity]"
              size="26px"
            />
            {{ groupTitle(key) }}
            <small v-if="tab === 'dupes'">× {{ group.length }}</small>
          </h3>
          <div
            v-for="item in group"
            :key="item.id"
            class="ap-row"
            :class="[
              'r-' + item.rarity,
              'st-' + (decisions[item.id] || 'open'),
            ]"
          >
            <RogueIcon
              :name="item.icon"
              :metal="rarityMetal[item.rarity]"
              size="40px"
            />
            <div class="ap-row-text">
              <b>
                {{ item.name[lk] }}
                <small v-if="item.newIcon" class="ap-mini-flag">
                  {{ L.needIcon }}
                </small>
              </b>
              <span>{{ descOf(item) }}</span>
              <small>
                {{ rarityName(item.rarity) }} · +{{ item.xp }} XP
                <template v-if="item.pvp"> · {{ L.pvp }}</template>
                <template v-if="item.note"> · {{ item.note }}</template>
              </small>
            </div>
            <div class="ap-row-btns">
              <button
                type="button"
                class="no"
                :class="{ on: decisions[item.id] === 'no' }"
                @click="setDecision(item.id, 'no')"
              >
                ✕
              </button>
              <button type="button" @click="openEdit(item)">✎</button>
              <button
                type="button"
                class="yes"
                :class="{ on: decisions[item.id] === 'yes' }"
                @click="setDecision(item.id, 'yes')"
              >
                ✓
              </button>
            </div>
          </div>
        </template>
      </div>

      <div class="ap-export">
        <button type="button" class="ap-ghost add" @click="addCustom">
          + {{ L.add }}
        </button>
        <button type="button" class="ap-ghost" @click="copyKept">
          {{ L.copyKept }}
        </button>
        <button type="button" class="ap-ghost" @click="copyAll">
          {{ L.copyAll }}
        </button>
        <button type="button" class="ap-ghost danger" @click="resetAll">
          {{ L.reset }}
        </button>
        <span v-if="note" class="ap-note-flash">{{ note }}</span>
      </div>
    </div>

    <div v-if="editing" class="ap-modal" @click.self="closeEdit">
      <div class="ap-sheet">
        <div class="ap-sheet-head">
          <RogueIcon
            :name="draft.icon"
            :metal="rarityMetal[draft.rarity]"
            size="64px"
          />
          <div>
            <b>{{ draft.name[lk] || "…" }}</b>
            <small>{{ draft.id }}</small>
          </div>
        </div>
        <label>
          {{ L.nameEn }}
          <input v-model="draft.name.en" type="text" />
        </label>
        <label>
          {{ L.nameUa }}
          <input v-model="draft.name.ua" type="text" />
        </label>
        <label>
          {{ L.descEn }}
          <input v-model="draft.desc.en" type="text" />
        </label>
        <label>
          {{ L.descUa }}
          <input v-model="draft.desc.ua" type="text" />
        </label>
        <div class="ap-two">
          <label>
            {{ L.goal }}
            <input v-model.number="draft.goal" type="number" min="1" />
          </label>
          <label>
            XP
            <input v-model.number="draft.xp" type="number" min="0" step="10" />
          </label>
        </div>
        <div class="ap-field">
          <span>{{ L.rarity }}</span>
          <div class="ap-seg">
            <button
              v-for="r in rarities"
              :key="r"
              type="button"
              :class="['r-' + r, { on: draft.rarity === r }]"
              @click="setRarity(r)"
            >
              {{ rarityName(r) }}
            </button>
          </div>
        </div>
        <div class="ap-two">
          <label>
            {{ L.cat }}
            <select v-model="draft.cat">
              <option v-for="(c, key) in poolCats" :key="key" :value="key">
                {{ c[lk] }}
              </option>
            </select>
          </label>
          <label class="ap-check">
            <input v-model="draft.pvp" type="checkbox" />
            {{ L.pvpOnly }}
          </label>
        </div>
        <div class="ap-field">
          <span>
            {{ L.icon }}
            <b v-if="draftTaken" class="ap-taken">{{ L.iconTaken }}</b>
          </span>
          <div class="ap-icons">
            <button
              v-for="name in pickIcons"
              :key="name"
              type="button"
              :class="{
                on: iconKey(draft.icon) === iconKey(name),
                taken: iconKey(draft.icon) === iconKey(name) && draftTaken,
              }"
              :title="name"
              @click="draft.icon = name"
            >
              <RogueIcon
                :name="name"
                :metal="rarityMetal[draft.rarity]"
                size="28px"
              />
            </button>
          </div>
        </div>
        <label class="ap-check">
          <input v-model="draft.newIcon" type="checkbox" />
          {{ L.needIconLong }}
        </label>
        <label>
          {{ L.noteLabel }}
          <textarea v-model="draft.note" rows="2" :placeholder="L.notePh" />
        </label>
        <div class="ap-sheet-btns">
          <button
            v-if="!draft.custom && edits[draft.id]"
            type="button"
            class="ap-ghost"
            @click="revertEdit"
          >
            {{ L.revert }}
          </button>
          <button
            v-if="draft.custom"
            type="button"
            class="ap-ghost danger"
            @click="removeCustom"
          >
            {{ L.remove }}
          </button>
          <span class="grow" />
          <button type="button" class="ap-ghost" @click="closeEdit">
            {{ L.cancel }}
          </button>
          <button type="button" class="ap-ok" @click="saveEdit">
            {{ L.save }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from "vue";
import RogueIcon from "../RogueIcon.vue";
import { rogueIcons } from "../../rogueIcons";
import { appIcons } from "../../appIcons";
import { useDraftState } from "../../composables/useDraftState";
import { achievementIdeas } from "../../profile/achievementIdeas";
import { savedPicks } from "../../profile/achievementPicks";
import {
  achievementPool,
  poolCats,
  rarityMetal,
  rarityXp,
} from "../../profile/achievementPool";

const { lang } = useDraftState();
const lk = computed(() => (lang.value === "ua" ? "ua" : "en"));

const dict = {
  en: {
    title: "Achievement picker",
    sub: "Mark what to keep (✓) and what to drop (✕). Edit names, numbers, rarity and icons. Damage, healing and other game stats count only in games against players.",
    kept: "Kept",
    dropped: "Dropped",
    left: "Left",
    xpSum: "XP of kept",
    pvp: "vs players",
    custom: "custom",
    needIcon: "new icon",
    goal: "Goal",
    add: "Add your own",
    tabKept: "Kept",
    tabDupes: "Same look",
    tabAll: "All",
    tabIdeas: "New ideas",
    dupesHint:
      "Kept achievements with the same icon and color. Change the icon or rarity so each one looks unique.",
    noDupes: "No matches: every kept achievement looks unique.",
    ideasHint: "Unusual, funny and hard ideas. Keep the ones you like.",
    noKept: "Nothing kept yet.",
    iconTaken: "already used in this color",
    copyKept: "Copy kept JSON",
    copyAll: "Copy full JSON",
    reset: "Reset",
    resetAsk: "Reset all decisions and edits to the saved list?",
    copied: "Copied",
    nameEn: "Name (EN)",
    nameUa: "Name (UA)",
    descEn: "Description (EN), {n} = goal",
    descUa: "Description (UA), {n} = goal",
    rarity: "Rarity",
    cat: "Category",
    pvpOnly: "Counts only vs players",
    icon: "Icon",
    needIconLong: "Needs a different, new icon",
    noteLabel: "Note",
    notePh: "Icon idea, condition details…",
    revert: "Revert to original",
    remove: "Delete",
    cancel: "Cancel",
    save: "Save",
    rarities: {
      common: "Common",
      rare: "Rare",
      epic: "Epic",
      legendary: "Legendary",
    },
  },
  ua: {
    title: "Вибір досягнень",
    sub: "Познач, що залишити (✓), а що прибрати (✕). Можна змінити назви, числа, рідкість та іконки. Шкода, лікування та інша ігрова статистика рахуються лише в іграх проти гравців.",
    kept: "Залишено",
    dropped: "Прибрано",
    left: "Залишилось",
    xpSum: "XP залишених",
    pvp: "проти гравців",
    custom: "своє",
    needIcon: "нова іконка",
    goal: "Ціль",
    add: "Додати своє",
    tabKept: "Вибрані",
    tabDupes: "Однакові",
    tabAll: "Усі",
    tabIdeas: "Нові ідеї",
    dupesHint:
      "Вибрані досягнення з однаковою іконкою та кольором. Зміни іконку або рідкість, щоб кожне виглядало унікально.",
    noDupes: "Збігів немає: кожне вибране досягнення виглядає унікально.",
    ideasHint: "Незвичні, кумедні та складні ідеї. Залиш ті, що подобаються.",
    noKept: "Поки нічого не вибрано.",
    iconTaken: "вже використана в цьому кольорі",
    copyKept: "Копіювати JSON залишених",
    copyAll: "Копіювати весь JSON",
    reset: "Скинути",
    resetAsk: "Скинути всі рішення та правки до збереженого списку?",
    copied: "Скопійовано",
    nameEn: "Назва (EN)",
    nameUa: "Назва (UA)",
    descEn: "Опис (EN), {n} = ціль",
    descUa: "Опис (UA), {n} = ціль",
    rarity: "Рідкість",
    cat: "Категорія",
    pvpOnly: "Рахується лише проти гравців",
    icon: "Іконка",
    needIconLong: "Потрібна інша, нова іконка",
    noteLabel: "Нотатка",
    notePh: "Ідея іконки, деталі умови…",
    revert: "Повернути оригінал",
    remove: "Видалити",
    cancel: "Скасувати",
    save: "Зберегти",
    rarities: {
      common: "Звичайне",
      rare: "Рідкісне",
      epic: "Епічне",
      legendary: "Легендарне",
    },
  },
};
const L = computed(() => dict[lk.value]);
const rarities = ["common", "rare", "epic", "legendary"];
const rarityName = (r) => L.value.rarities[r] || r;

const clone = (item) => JSON.parse(JSON.stringify(item));

const KEY = "achPick_v1";
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
const saved = load();
const decisions = reactive(clone(saved.decisions || savedPicks.decisions));
const edits = reactive(clone(saved.edits || savedPicks.edits));
const basePool = [...achievementPool, ...achievementIdeas];
const customs = reactive(saved.customs || []);

const persist = () => {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ decisions, edits, customs, at: Date.now() }),
    );
  } catch {
    return;
  }
};

const items = computed(() =>
  [
    ...basePool.map((base) => {
      const e = edits[base.id];
      if (!e) return base;
      return {
        ...base,
        ...e,
        name: { ...base.name, ...(e.name || {}) },
        desc: { ...base.desc, ...(e.desc || {}) },
      };
    }),
    ...customs,
  ].map((item) => ({ ...item })),
);

const counts = computed(() => {
  const out = { yes: 0, no: 0, left: 0, xp: 0, rar: {} };
  for (const item of items.value) {
    const d = decisions[item.id];
    if (d === "yes") {
      out.yes += 1;
      out.xp += Number(item.xp) || 0;
      out.rar[item.rarity] = (out.rar[item.rarity] || 0) + 1;
    } else if (d === "no") out.no += 1;
    else out.left += 1;
  }
  return out;
});

const descOf = (item) =>
  String(item.desc[lk.value] || "").replace(/\{n\}/g, item.goal);

const iconKey = (name) =>
  String(name || "")
    .replace(/-/g, "")
    .toLowerCase();
const lookKey = (item) => iconKey(item.icon) + "|" + item.rarity;

const kept = computed(() =>
  items.value.filter((item) => decisions[item.id] === "yes"),
);

const dupes = computed(() => {
  const by = {};
  for (const item of kept.value)
    (by[lookKey(item)] = by[lookKey(item)] || []).push(item);
  return Object.fromEntries(
    Object.entries(by).filter(([, list]) => list.length > 1),
  );
});

const dupeCount = computed(() =>
  Object.values(dupes.value).reduce((sum, list) => sum + list.length, 0),
);

const tab = ref("kept");
const tabs = computed(() => [
  { key: "kept", label: L.value.tabKept, count: kept.value.length },
  { key: "dupes", label: L.value.tabDupes, count: dupeCount.value },
  { key: "all", label: L.value.tabAll, count: items.value.length },
  { key: "ideas", label: L.value.tabIdeas, count: achievementIdeas.length },
]);

const groupTitle = (key) => {
  if (tab.value !== "dupes") return poolCats[key]?.[lk.value] || key;
  const [, rarity] = key.split("|");
  return rarityName(rarity);
};

const grouped = computed(() => {
  if (tab.value === "dupes") return dupes.value;
  const list =
    tab.value === "kept"
      ? kept.value
      : tab.value === "ideas"
        ? items.value.filter((item) => item.idea)
        : items.value;
  const out = {};
  for (const item of list) (out[item.cat] = out[item.cat] || []).push(item);
  return out;
});

const setDecision = (id, value) => {
  if (decisions[id] === value) delete decisions[id];
  else decisions[id] = value;
  persist();
};

const iconNames = (() => {
  const seen = new Set();
  return [...Object.keys(rogueIcons), ...Object.keys(appIcons)].filter(
    (name) => {
      const key = iconKey(name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    },
  );
})();

const takenLooks = computed(() => {
  const out = new Set();
  for (const item of kept.value)
    if (item.id !== draft.id) out.add(lookKey(item));
  return out;
});

const pickIcons = computed(() =>
  iconNames.filter(
    (name) =>
      iconKey(name) === iconKey(draft.icon) ||
      !takenLooks.value.has(iconKey(name) + "|" + draft.rarity),
  ),
);

const draftTaken = computed(() =>
  takenLooks.value.has(iconKey(draft.icon) + "|" + draft.rarity),
);

const editing = ref(false);
const draft = reactive({});

const openEdit = (item) => {
  if (!item) return;
  Object.keys(draft).forEach((key) => delete draft[key]);
  Object.assign(draft, {
    newIcon: false,
    note: "",
    ...clone(item),
  });
  editing.value = true;
};
const closeEdit = () => {
  editing.value = false;
};

const setRarity = (r) => {
  if (draft.xp === rarityXp[draft.rarity]) draft.xp = rarityXp[r];
  draft.rarity = r;
};

const editable = [
  "name",
  "desc",
  "goal",
  "xp",
  "rarity",
  "cat",
  "icon",
  "pvp",
  "newIcon",
  "note",
];

const saveEdit = () => {
  const value = clone(draft);
  value.goal = Math.max(1, Number(value.goal) || 1);
  value.xp = Math.max(0, Number(value.xp) || 0);
  if (value.custom) {
    const at = customs.findIndex((row) => row.id === value.id);
    if (at >= 0) customs.splice(at, 1, value);
    else customs.push(value);
  } else {
    const base = basePool.find((row) => row.id === value.id);
    const diff = {};
    for (const key of editable) {
      const was = base[key] ?? (key === "newIcon" ? false : "");
      if (JSON.stringify(was) !== JSON.stringify(value[key]))
        diff[key] = value[key];
    }
    if (Object.keys(diff).length) edits[value.id] = diff;
    else delete edits[value.id];
  }
  persist();
  editing.value = false;
};

const revertEdit = () => {
  delete edits[draft.id];
  persist();
  editing.value = false;
};

const addCustom = () => {
  const cat = "special";
  openEdit({
    id: "custom" + Date.now().toString(36),
    custom: true,
    cat,
    rarity: "common",
    icon: "trophy",
    goal: 1,
    xp: rarityXp.common,
    pvp: true,
    newIcon: false,
    note: "",
    name: { en: "", ua: "" },
    desc: { en: "", ua: "" },
  });
};

const removeCustom = () => {
  const at = customs.findIndex((row) => row.id === draft.id);
  if (at >= 0) customs.splice(at, 1);
  delete decisions[draft.id];
  persist();
  editing.value = false;
};

const note = ref("");
const flash = (text) => {
  note.value = text;
  setTimeout(() => (note.value = ""), 2500);
};

const exportItem = (item) => ({
  id: item.id,
  cat: item.cat,
  rarity: item.rarity,
  icon: item.icon,
  goal: item.goal,
  xp: item.xp,
  pvp: item.pvp,
  name: item.name,
  desc: item.desc,
  ...(item.newIcon ? { newIcon: true } : {}),
  ...(item.note ? { note: item.note } : {}),
  ...(item.custom ? { custom: true } : {}),
  ...(edits[item.id] ? { edited: Object.keys(edits[item.id]) } : {}),
});

const copy = async (data) => {
  const text = JSON.stringify(data, null, 1);
  try {
    await navigator.clipboard.writeText(text);
    flash(L.value.copied);
  } catch {
    window.prompt("", text);
  }
};

const copyKept = () =>
  copy(
    items.value.filter((item) => decisions[item.id] === "yes").map(exportItem),
  );

const copyAll = () =>
  copy({
    kept: items.value
      .filter((item) => decisions[item.id] === "yes")
      .map(exportItem),
    dropped: items.value
      .filter((item) => decisions[item.id] === "no")
      .map((item) => item.id),
    left: items.value
      .filter((item) => !decisions[item.id])
      .map((item) => item.id),
    edits,
    customs,
  });

const resetAll = () => {
  if (!window.confirm(L.value.resetAsk)) return;
  Object.keys(decisions).forEach((key) => delete decisions[key]);
  Object.keys(edits).forEach((key) => delete edits[key]);
  Object.assign(decisions, clone(savedPicks.decisions));
  Object.assign(edits, clone(savedPicks.edits));
  customs.splice(0);
  persist();
};

const onKey = (event) => {
  if (editing.value && event.key === "Escape") closeEdit();
};

onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<style scoped>
.ap {
  padding: 24px 16px 60px;
  color: #e5e7eb;
  --c-common: #d58a45;
  --c-rare: #c9d1d9;
  --c-epic: #f0494b;
  --c-legendary: #f2c94c;
}
.ap-wrap {
  max-width: 760px;
  margin: 0 auto;
  text-align: center;
}
.ap-title {
  font-size: 28px;
  margin: 0 0 6px;
}
.ap-sub {
  color: #94a3b8;
  margin: 0 auto 12px;
  max-width: 560px;
  font-size: 14px;
}
.ap-stat {
  display: flex;
  justify-content: center;
  gap: 18px;
  flex-wrap: wrap;
  font-size: 14px;
  color: #94a3b8;
}
.ap-stat b {
  color: #fff;
}
.ap-stat .yes b {
  color: #4ade80;
}
.ap-stat .no b {
  color: #f87171;
}
.ap-bar {
  display: flex;
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
  max-width: 360px;
  margin: 10px auto 16px;
  background: rgba(255, 255, 255, 0.06);
}
.ap-bar i.r-common {
  background: var(--c-common);
}
.ap-bar i.r-rare {
  background: var(--c-rare);
}
.ap-bar i.r-epic {
  background: var(--c-epic);
}
.ap-bar i.r-legendary {
  background: var(--c-legendary);
}
.r-common {
  --edge: rgba(213, 138, 69, 0.6);
  --glow: rgba(213, 138, 69, 0.22);
}
.r-rare {
  --edge: rgba(201, 209, 217, 0.65);
  --glow: rgba(160, 190, 230, 0.22);
}
.r-epic {
  --edge: rgba(240, 73, 75, 0.7);
  --glow: rgba(240, 73, 75, 0.25);
}
.r-legendary {
  --edge: rgba(242, 201, 76, 0.9);
  --glow: rgba(242, 201, 76, 0.32);
}
.ap-done {
  color: #94a3b8;
  padding: 40px 0;
}
.ap-group {
  text-align: left;
  margin: 20px 0 8px;
  color: #fbbf24;
  font-size: 15px;
  text-transform: uppercase;
  letter-spacing: 1px;
}
.ap-row {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  padding: 10px 12px;
  margin-bottom: 6px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border-left: 3px solid var(--edge);
}
.ap-row.st-yes {
  background: rgba(74, 222, 128, 0.07);
}
.ap-row.st-no {
  opacity: 0.45;
}
.ap-row-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.ap-row-text b {
  color: #fff;
}
.ap-row-text span {
  color: #cbd5e1;
  font-size: 14px;
}
.ap-row-text small {
  color: #64748b;
  font-size: 12px;
}
.ap-mini-flag {
  margin-left: 6px;
  color: #111827 !important;
  background: #f59e0b;
  border-radius: 5px;
  padding: 0 5px;
  font-size: 10px !important;
}
.ap-row-btns {
  display: flex;
  gap: 6px;
}
.ap-row-btns button {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: transparent;
  color: #94a3b8;
  font-weight: 900;
  cursor: pointer;
}
.ap-row-btns button.yes.on {
  background: #4ade80;
  color: #111827;
  border-color: #4ade80;
}
.ap-row-btns button.no.on {
  background: #f87171;
  color: #111827;
  border-color: #f87171;
}
.ap-export {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 30px;
}
.ap-ghost {
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: transparent;
  color: #cbd5e1;
  border-radius: 10px;
  padding: 8px 14px;
  cursor: pointer;
}
.ap-ghost.danger {
  color: #f87171;
  border-color: rgba(248, 113, 113, 0.4);
}
.ap-note-flash {
  color: #4ade80;
  font-size: 13px;
}
.ap-modal {
  position: fixed;
  inset: 0;
  z-index: 5000;
  background: rgba(3, 6, 12, 0.75);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow-y: auto;
  padding: 30px 12px;
}
.ap-sheet {
  width: 100%;
  max-width: 560px;
  background: #141a26;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 18px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
  color: #e5e7eb;
}
.ap-sheet-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.ap-sheet-head div {
  display: flex;
  flex-direction: column;
}
.ap-sheet-head b {
  font-size: 20px;
}
.ap-sheet-head small {
  color: #64748b;
}
.ap-sheet label,
.ap-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: #94a3b8;
}
.ap-sheet input[type="text"],
.ap-sheet input[type="number"],
.ap-sheet select,
.ap-sheet textarea {
  background: #0d121c;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #fff;
  border-radius: 9px;
  padding: 8px 10px;
  font: inherit;
  font-size: 15px;
}
.ap-two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  align-items: end;
}
.ap-sheet label.ap-check {
  flex-direction: row;
  align-items: center;
  gap: 8px;
  color: #e5e7eb;
  font-size: 14px;
}
.ap-seg {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.ap-seg button {
  border: 1px solid var(--edge);
  background: transparent;
  color: #e5e7eb;
  border-radius: 9px;
  padding: 7px 4px;
  cursor: pointer;
  font-size: 13px;
}
.ap-seg button.on {
  background: var(--edge);
  color: #111827;
  font-weight: 800;
}
.ap-icons {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(42px, 1fr));
  gap: 4px;
  max-height: 200px;
  overflow-y: auto;
  padding: 6px;
  border-radius: 10px;
  background: #0d121c;
}
.ap-icons button {
  height: 42px;
  border: 1px solid transparent;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ap-icons button.on {
  border-color: #fbbf24;
  background: rgba(251, 191, 36, 0.12);
}
.ap-sheet-btns {
  display: flex;
  gap: 8px;
  align-items: center;
}
.ap-sheet-btns .grow {
  flex: 1;
}
.ap-ok {
  border: 0;
  background: #fbbf24;
  color: #111827;
  font-weight: 800;
  border-radius: 10px;
  padding: 9px 18px;
  cursor: pointer;
}
@media (max-width: 520px) {
  .ap {
    padding-top: 14px;
  }
  .ap-sub {
    font-size: 12px;
  }
  .ap-two {
    grid-template-columns: 1fr;
  }
}
.ap-list {
  margin-top: 16px;
}
.ap-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin: 4px 0 10px;
}
.ap-tabs button {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: #cbd5e1;
  border-radius: 999px;
  padding: 7px 14px;
  font-weight: 700;
  cursor: pointer;
}
.ap-tabs button small {
  color: #64748b;
  margin-left: 4px;
}
.ap-tabs button.warn small {
  color: #f87171;
}
.ap-tabs button.on {
  background: #fbbf24;
  border-color: #fbbf24;
  color: #111827;
}
.ap-tabs button.on small {
  color: #111827;
}
.ap-hint {
  color: #94a3b8;
  font-size: 13px;
  margin: 0 0 6px;
}
.ap-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ap-group small {
  color: #f87171;
}
.ap-taken {
  color: #f87171;
  margin-left: 6px;
}
.ap-icons button.taken {
  border-color: #f87171;
  background: rgba(248, 113, 113, 0.15);
}
</style>
