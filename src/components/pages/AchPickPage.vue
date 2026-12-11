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
          v-for="t in ['swipe', 'list']"
          :key="t"
          type="button"
          :class="{ on: tab === t }"
          @click="tab = t"
        >
          {{ L[t] }}
        </button>
      </div>

      <div v-if="tab === 'swipe'" class="ap-swipe">
        <div class="ap-filters">
          <button
            type="button"
            :class="{ on: !swipeCat }"
            @click="swipeCat = ''"
          >
            {{ L.allCats }}
          </button>
          <button
            v-for="(c, key) in poolCats"
            :key="key"
            type="button"
            :class="{ on: swipeCat === key }"
            @click="swipeCat = key"
          >
            {{ c[lk] }}
            <small>{{ catLeft(key) }}</small>
          </button>
        </div>

        <div v-if="current" class="ap-stage">
          <div v-if="nextUp" class="ap-card back" :class="'r-' + nextUp.rarity">
            <RogueIcon
              :name="nextUp.icon"
              :metal="rarityMetal[nextUp.rarity]"
              size="96px"
            />
          </div>
          <div
            ref="cardEl"
            class="ap-card"
            :class="['r-' + current.rarity, fly, { drag: dragging }]"
            :style="cardStyle"
            @pointerdown="onDown"
            @pointermove="onMove"
            @pointerup="onUp"
            @pointercancel="onUp"
          >
            <span class="ap-stamp yes" :style="{ opacity: stampYes }">
              {{ L.take }}
            </span>
            <span class="ap-stamp no" :style="{ opacity: stampNo }">
              {{ L.nope }}
            </span>
            <div class="ap-chips">
              <span class="ap-chip" :class="'r-' + current.rarity">
                {{ rarityName(current.rarity) }}
              </span>
              <span class="ap-chip">{{ poolCats[current.cat]?.[lk] }}</span>
              <span v-if="current.pvp" class="ap-chip pvp">{{ L.pvp }}</span>
              <span v-if="current.custom" class="ap-chip">{{ L.custom }}</span>
            </div>
            <div class="ap-icon" :class="{ flag: current.newIcon }">
              <RogueIcon
                :name="current.icon"
                :metal="rarityMetal[current.rarity]"
                size="120px"
              />
              <span v-if="current.newIcon" class="ap-flag">
                {{ L.needIcon }}
              </span>
            </div>
            <h2 class="ap-name">{{ current.name[lk] }}</h2>
            <p class="ap-desc">{{ descOf(current) }}</p>
            <div class="ap-meta">
              <span>
                {{ L.goal }}: <b>{{ current.goal }}</b>
              </span>
              <span>
                +<b>{{ current.xp }}</b> XP
              </span>
            </div>
            <p v-if="current.note" class="ap-note">{{ current.note }}</p>
          </div>
        </div>
        <p v-else class="ap-done">{{ L.done }}</p>

        <div class="ap-actions">
          <button
            type="button"
            class="ap-round undo"
            :disabled="!history.length"
            :title="L.undo"
            @click="undo"
          >
            ↶
          </button>
          <button
            type="button"
            class="ap-round no"
            :disabled="!current"
            :title="L.nope"
            @click="decide('no')"
          >
            ✕
          </button>
          <button
            type="button"
            class="ap-round edit"
            :disabled="!current"
            :title="L.edit"
            @click="openEdit(current)"
          >
            ✎
          </button>
          <button
            type="button"
            class="ap-round yes"
            :disabled="!current"
            :title="L.take"
            @click="decide('yes')"
          >
            ✓
          </button>
          <button
            type="button"
            class="ap-round skip"
            :disabled="!current"
            :title="L.skip"
            @click="skip"
          >
            ↷
          </button>
        </div>
        <p class="ap-keys">{{ L.keys }}</p>
      </div>

      <div v-else class="ap-list">
        <div class="ap-filters">
          <button
            v-for="f in ['all', 'yes', 'no', 'left']"
            :key="f"
            type="button"
            :class="{ on: listFilter === f }"
            @click="listFilter = f"
          >
            {{ L["f_" + f] }}
          </button>
          <span class="ap-sep" />
          <button
            v-for="r in rarities"
            :key="r"
            type="button"
            :class="['r-' + r, { on: listRarity === r }]"
            @click="listRarity = listRarity === r ? '' : r"
          >
            {{ rarityName(r) }}
          </button>
          <span class="ap-sep" />
          <button type="button" class="add" @click="addCustom">
            + {{ L.add }}
          </button>
        </div>
        <template v-for="(group, key) in grouped" :key="key">
          <h3 class="ap-group">{{ poolCats[key]?.[lk] || key }}</h3>
          <div
            v-for="item in group"
            :key="item.id"
            class="ap-row"
            :class="['r-' + item.rarity, 'd-' + (decisions[item.id] || 'none')]"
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
        <p v-if="!Object.keys(grouped).length" class="ap-done">
          {{ L.empty }}
        </p>
      </div>

      <div class="ap-export">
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
          <span>{{ L.icon }}</span>
          <div class="ap-icons">
            <button
              v-for="name in iconNames"
              :key="name"
              type="button"
              :class="{ on: draft.icon === name }"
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
    sub: "Swipe right to keep, left to drop. Edit names, numbers, rarity and icons. Damage, healing and other game stats count only in games against players.",
    kept: "Kept",
    dropped: "Dropped",
    left: "Left",
    xpSum: "XP of kept",
    swipe: "Swipe",
    list: "List",
    allCats: "All",
    take: "KEEP",
    nope: "DROP",
    pvp: "vs players",
    custom: "custom",
    needIcon: "new icon",
    goal: "Goal",
    done: "Everything is sorted. Check the list or copy the result.",
    undo: "Undo",
    edit: "Edit",
    skip: "Later",
    keys: "← drop · → keep · E edit · Z undo · S later",
    f_all: "All",
    f_yes: "Kept",
    f_no: "Dropped",
    f_left: "Not sorted",
    add: "Add your own",
    empty: "Nothing here.",
    copyKept: "Copy kept JSON",
    copyAll: "Copy full JSON",
    reset: "Reset",
    resetAsk: "Reset all decisions and edits?",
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
    sub: "Свайп праворуч — залишити, ліворуч — прибрати. Можна змінити назви, числа, рідкість та іконки. Шкода, лікування та інша ігрова статистика рахуються лише в іграх проти гравців.",
    kept: "Залишено",
    dropped: "Прибрано",
    left: "Залишилось",
    xpSum: "XP залишених",
    swipe: "Свайп",
    list: "Список",
    allCats: "Усі",
    take: "БЕРУ",
    nope: "НІ",
    pvp: "проти гравців",
    custom: "своє",
    needIcon: "нова іконка",
    goal: "Ціль",
    done: "Усе розібрано. Перевір список або скопіюй результат.",
    undo: "Скасувати",
    edit: "Редагувати",
    skip: "Пізніше",
    keys: "← ні · → беру · E редагувати · Z скасувати · S пізніше",
    f_all: "Усі",
    f_yes: "Залишені",
    f_no: "Прибрані",
    f_left: "Не розібрані",
    add: "Додати своє",
    empty: "Тут порожньо.",
    copyKept: "Копіювати JSON залишених",
    copyAll: "Копіювати весь JSON",
    reset: "Скинути",
    resetAsk: "Скинути всі рішення та правки?",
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

const KEY = "achPick_v1";
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
const saved = load();
const decisions = reactive(saved.decisions || {});
const edits = reactive(saved.edits || {});
const customs = reactive(saved.customs || []);
const history = reactive([]);
const skipped = ref([]);
const front = ref("");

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
    ...achievementPool.map((base) => {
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

const tab = ref("swipe");
const swipeCat = ref("");
const listFilter = ref("all");
const listRarity = ref("");

const pending = computed(() =>
  items.value.filter(
    (item) =>
      !decisions[item.id] && (!swipeCat.value || item.cat === swipeCat.value),
  ),
);

const catLeft = (cat) =>
  items.value.filter((item) => item.cat === cat && !decisions[item.id]).length;

const queue = computed(() => {
  const order = skipped.value;
  const fresh = pending.value.filter((item) => !order.includes(item.id));
  const rest = pending.value
    .filter((item) => order.includes(item.id))
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const list = [...fresh, ...rest];
  const at = list.findIndex((item) => item.id === front.value);
  if (at > 0) list.unshift(...list.splice(at, 1));
  return list;
});
const current = computed(() => queue.value[0] || null);
const nextUp = computed(() => queue.value[1] || null);

const grouped = computed(() => {
  const out = {};
  for (const item of items.value) {
    const d = decisions[item.id];
    if (listFilter.value === "yes" && d !== "yes") continue;
    if (listFilter.value === "no" && d !== "no") continue;
    if (listFilter.value === "left" && d) continue;
    if (listRarity.value && item.rarity !== listRarity.value) continue;
    (out[item.cat] = out[item.cat] || []).push(item);
  }
  return out;
});

const fly = ref("");
const dx = ref(0);
const dy = ref(0);
const dragging = ref(false);
let start = null;

const cardStyle = computed(() =>
  fly.value
    ? {}
    : {
        transform: `translate(${dx.value}px, ${dy.value}px) rotate(${dx.value / 18}deg)`,
      },
);
const stampYes = computed(() => Math.max(0, Math.min(1, dx.value / 110)));
const stampNo = computed(() => Math.max(0, Math.min(1, -dx.value / 110)));

const setDecision = (id, value) => {
  if (decisions[id] === value) delete decisions[id];
  else decisions[id] = value;
  persist();
};

const decide = (value) => {
  const item = current.value;
  if (!item || fly.value) return;
  fly.value = value === "yes" ? "go-yes" : "go-no";
  setTimeout(() => {
    decisions[item.id] = value;
    history.push(item.id);
    skipped.value = skipped.value.filter((id) => id !== item.id);
    persist();
    fly.value = "";
    dx.value = 0;
    dy.value = 0;
  }, 220);
};

const skip = () => {
  const item = current.value;
  if (!item) return;
  skipped.value = [...skipped.value.filter((id) => id !== item.id), item.id];
};

const undo = () => {
  const id = history.pop();
  if (!id) return;
  delete decisions[id];
  front.value = id;
  skipped.value = skipped.value.filter((row) => row !== id);
  persist();
};

const onDown = (event) => {
  if (fly.value || event.button > 0) return;
  start = { x: event.clientX, y: event.clientY };
  dragging.value = true;
  event.currentTarget.setPointerCapture?.(event.pointerId);
};
const onMove = (event) => {
  if (!start) return;
  dx.value = event.clientX - start.x;
  dy.value = (event.clientY - start.y) / 3;
};
const onUp = () => {
  if (!start) return;
  start = null;
  dragging.value = false;
  if (dx.value > 110) decide("yes");
  else if (dx.value < -110) decide("no");
  else {
    dx.value = 0;
    dy.value = 0;
  }
};

const iconNames = [
  ...Object.keys(rogueIcons),
  ...Object.keys(appIcons).filter((name) => !(name in rogueIcons)),
];

const editing = ref(false);
const draft = reactive({});
const clone = (item) => JSON.parse(JSON.stringify(item));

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
    const base = achievementPool.find((row) => row.id === value.id);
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
  const cat = swipeCat.value || "special";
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
  customs.splice(0);
  history.splice(0);
  skipped.value = [];
  persist();
};

const onKey = (event) => {
  if (editing.value) {
    if (event.key === "Escape") closeEdit();
    return;
  }
  if (event.target && /textarea|input|select/i.test(event.target.tagName))
    return;
  if (tab.value !== "swipe") return;
  const key = event.key.toLowerCase();
  if (event.key === "ArrowRight") decide("yes");
  else if (event.key === "ArrowLeft") decide("no");
  else if (key === "e") openEdit(current.value);
  else if (key === "z") undo();
  else if (key === "s") skip();
  else return;
  event.preventDefault();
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
.ap-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  margin-bottom: 14px;
}
.ap-tabs button {
  border: 0;
  background: transparent;
  color: #cbd5e1;
  padding: 8px 18px;
  border-radius: 9px;
  font-weight: 700;
  cursor: pointer;
}
.ap-tabs button.on {
  background: #fbbf24;
  color: #111827;
}
.ap-filters {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-bottom: 16px;
}
.ap-filters button {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: #cbd5e1;
  border-radius: 999px;
  padding: 5px 11px;
  font-size: 13px;
  cursor: pointer;
}
.ap-filters button small {
  color: #64748b;
  margin-left: 4px;
}
.ap-filters button.on {
  border-color: #fbbf24;
  color: #fbbf24;
}
.ap-filters button.add {
  border-style: dashed;
}
.ap-sep {
  width: 1px;
  background: rgba(255, 255, 255, 0.12);
  margin: 0 4px;
}
.ap-stage {
  position: relative;
  height: 470px;
  max-width: 360px;
  margin: 0 auto;
}
.ap-card {
  position: absolute;
  inset: 0;
  border-radius: 22px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  background:
    radial-gradient(120% 70% at 50% 0%, var(--glow) 0%, transparent 60%),
    linear-gradient(180deg, #1c2333 0%, #111622 100%);
  border: 2px solid var(--edge);
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.55),
    inset 0 0 0 1px rgba(255, 255, 255, 0.04);
  touch-action: none;
  user-select: none;
  cursor: grab;
  transition:
    transform 0.25s ease,
    opacity 0.25s ease;
}
.ap-card.drag {
  transition: none;
  cursor: grabbing;
}
.ap-card.back {
  transform: scale(0.94) translateY(14px);
  opacity: 0.55;
  justify-content: center;
  pointer-events: none;
}
.ap-card.go-yes {
  transform: translate(140%, -20px) rotate(18deg);
  opacity: 0;
}
.ap-card.go-no {
  transform: translate(-140%, -20px) rotate(-18deg);
  opacity: 0;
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
.ap-card.r-legendary {
  box-shadow:
    0 0 28px rgba(242, 201, 76, 0.35),
    0 18px 40px rgba(0, 0, 0, 0.55);
}
.ap-stamp {
  position: absolute;
  top: 26px;
  padding: 4px 12px;
  border: 3px solid;
  border-radius: 8px;
  font-weight: 900;
  font-size: 26px;
  letter-spacing: 2px;
  pointer-events: none;
}
.ap-stamp.yes {
  left: 18px;
  color: #4ade80;
  transform: rotate(-14deg);
}
.ap-stamp.no {
  right: 18px;
  color: #f87171;
  transform: rotate(14deg);
}
.ap-chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.ap-chip {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  color: #cbd5e1;
}
.ap-chip.r-common,
.ap-chip.r-rare,
.ap-chip.r-epic,
.ap-chip.r-legendary {
  color: #111827;
  font-weight: 800;
  background: var(--edge);
}
.ap-chip.pvp {
  color: #93c5fd;
}
.ap-icon {
  position: relative;
  margin: 18px 0 6px;
  padding: 18px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--glow) 0%, transparent 70%);
}
.ap-icon.flag {
  outline: 2px dashed #f59e0b;
  outline-offset: 2px;
}
.ap-flag {
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  font-size: 11px;
  background: #f59e0b;
  color: #111827;
  font-weight: 800;
  border-radius: 6px;
  padding: 1px 7px;
}
.ap-name {
  font-size: 24px;
  margin: 6px 0 0;
  color: #fff;
}
.ap-desc {
  margin: 0;
  color: #cbd5e1;
  font-size: 16px;
  line-height: 1.35;
  min-height: 44px;
}
.ap-meta {
  margin-top: auto;
  display: flex;
  gap: 18px;
  color: #94a3b8;
  font-size: 14px;
}
.ap-meta b {
  color: #fbbf24;
}
.ap-note {
  margin: 0;
  font-size: 12px;
  color: #f59e0b;
}
.ap-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 14px;
  margin-top: 22px;
}
.ap-round {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.15);
  background: #161c29;
  color: #cbd5e1;
  font-size: 22px;
  font-weight: 900;
  cursor: pointer;
  transition: transform 0.12s ease;
}
.ap-round:hover:not(:disabled) {
  transform: scale(1.08);
}
.ap-round:disabled {
  opacity: 0.35;
  cursor: default;
}
.ap-round.yes,
.ap-round.no {
  width: 68px;
  height: 68px;
  font-size: 30px;
}
.ap-round.yes {
  border-color: #4ade80;
  color: #4ade80;
}
.ap-round.no {
  border-color: #f87171;
  color: #f87171;
}
.ap-round.edit {
  color: #fbbf24;
  border-color: rgba(251, 191, 36, 0.5);
}
.ap-keys {
  color: #64748b;
  font-size: 12px;
  margin-top: 10px;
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
.ap-row.d-yes {
  background: rgba(74, 222, 128, 0.07);
}
.ap-row.d-no {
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
  z-index: 1000;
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
  .ap-swipe .ap-filters {
    flex-wrap: nowrap;
    justify-content: flex-start;
    overflow-x: auto;
    padding-bottom: 4px;
  }
  .ap-swipe .ap-filters button {
    flex: none;
  }
  .ap-stage {
    height: 440px;
  }
  .ap-two {
    grid-template-columns: 1fr;
  }
}
</style>
