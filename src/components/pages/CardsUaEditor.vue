<template>
  <div class="cue">
    <header class="cue-head">
      <h1>{{ L.title }}</h1>
      <div class="cue-tabs">
        <button
          type="button"
          :class="{ on: tab === 'texts' }"
          @click="tab = 'texts'"
        >
          {{ L.tabTexts }}
        </button>
        <button
          type="button"
          :class="{ on: tab === 'alt' }"
          @click="tab = 'alt'"
        >
          {{ L.tabAlt }}
        </button>
        <button
          type="button"
          :class="{ on: tab === 'done' }"
          @click="tab = 'done'"
        >
          {{ L.tabDone }}
        </button>
      </div>
      <div class="cue-tools">
        <HeroPicker
          v-model="heroId"
          :heroes="heroes"
          :note="(hero) => `${editedCount(hero.id)}/${cardsOf(hero.id).length}`"
          :done="(hero) => heroDone(hero.id)"
          :placeholder="L.searchHero"
          :done-label="L.doneGroup"
        />
        <label v-if="tab === 'texts'" class="form-check cue-done">
          <input
            type="checkbox"
            class="form-check-input"
            :checked="heroDone(heroId)"
            @change="setHeroDone(heroId, $event.target.checked)"
          />
          <span class="form-check-label">{{ L.heroDone }}</span>
        </label>
        <button
          class="btn btn-sm btn-outline-light"
          :style="{ visibility: tab === 'texts' ? 'visible' : 'hidden' }"
          @click="showExport = !showExport"
        >
          {{ L.export }}
        </button>
      </div>
    </header>

    <section v-if="tab === 'done'" class="cue-alts">
      <p class="cue-small">{{ L.doneAltHint }}</p>
      <div class="cue-alt-grid">
        <button
          v-for="item in doneAlts"
          :key="item.key"
          type="button"
          class="cue-alt"
          @click="openAltCard(item)"
        >
          <img :src="item.src" :alt="item.card.name" loading="lazy" />
          <span>{{ item.card.name }}</span>
        </button>
      </div>
    </section>
    <AltArtEditor
      v-if="tab === 'alt'"
      :heroes="heroes"
      :cards-of="cardsOf"
      :hero="heroId"
      :open="openAlt"
    />

    <section v-if="tab === 'texts' && showExport" class="cue-export">
      <p>{{ L.exportHint }}</p>
      <textarea class="form-control" rows="8" readonly :value="exportText" />
      <div class="cue-row">
        <button class="btn btn-sm btn-primary" @click="copyExport">
          {{ copied ? L.copied : L.copy }}
        </button>
      </div>
      <p class="mt-3">{{ L.importHint }}</p>
      <textarea v-model="importText" class="form-control" rows="4" />
      <div class="cue-row">
        <button class="btn btn-sm btn-outline-light" @click="applyImport">
          {{ L.import }}
        </button>
        <span v-if="importError" class="text-danger">{{ L.importBad }}</span>
      </div>
    </section>

    <div v-if="tab === 'texts'" class="cue-strip">
      <button
        v-for="card in cardsOf(heroId)"
        :key="card.image"
        class="cue-thumb"
        :class="{
          on: current && current.image === card.image,
          edited: isEdited(card),
        }"
        @click="pick(card)"
      >
        <img :src="thumb(card)" :alt="card.name" loading="lazy" />
        <span v-if="!hasUaCard(card)" class="cue-none">EN</span>
      </button>
    </div>

    <section v-if="tab === 'texts' && current" class="cue-main">
      <div class="cue-view">
        <div class="cue-pair">
          <figure>
            <div class="cue-paint">
              <canvas
                ref="canvas"
                class="cue-canvas"
                :class="{ brush: painting }"
                @pointerdown="dragStart"
                @pointermove="dragMove"
                @pointerup="dragEnd"
                @pointercancel="dragEnd"
                @dblclick="finishPoly"
              />
              <svg
                v-if="painting && pts.length"
                class="cue-poly"
                :class="patchMode()"
                viewBox="0 0 1 1"
                preserveAspectRatio="none"
              >
                <polygon
                  :points="pts.map((q) => q.join(',')).join(' ')"
                  vector-effect="non-scaling-stroke"
                />
                <circle
                  v-for="(q, i) in pts"
                  :key="i"
                  :cx="q[0]"
                  :cy="q[1]"
                  r="0.006"
                />
              </svg>
              <div
                v-if="sel"
                class="cue-sel"
                :class="sel.m"
                :style="{
                  left: sel.x * 100 + '%',
                  top: sel.y * 100 + '%',
                  width: sel.w * 100 + '%',
                  height: sel.h * 100 + '%',
                }"
              />
            </div>
          </figure>
          <figure v-if="showOriginal">
            <img :src="current.image" class="cue-canvas" :alt="current.name" />
          </figure>
        </div>
        <div class="cue-row">
          <label class="form-check">
            <input
              v-model="showOriginal"
              type="checkbox"
              class="form-check-input"
            />
            <span class="form-check-label">{{ L.showOriginal }}</span>
          </label>
          <span class="cue-block">{{ L.dragBlock }}</span>
          <select
            v-model="dragBlock"
            class="form-select form-select-sm cue-narrow"
          >
            <option v-for="block in blocks" :key="block" :value="block">
              {{ L[block] }}
            </option>
          </select>
        </div>
        <div class="cue-row">
          <button
            class="btn btn-sm"
            :class="
              dragBlock === 'blockErase' ? 'btn-light' : 'btn-outline-light'
            "
            @click="dragBlock = 'blockErase'"
          >
            {{ L.blockErase }}
          </button>
          <button
            class="btn btn-sm"
            :class="
              dragBlock === 'blockRestore' ? 'btn-light' : 'btn-outline-light'
            "
            @click="dragBlock = 'blockRestore'"
          >
            {{ L.blockRestore }}
          </button>
          <button
            class="btn btn-sm"
            :class="
              dragBlock === 'blockHeal' ? 'btn-light' : 'btn-outline-light'
            "
            @click="dragBlock = 'blockHeal'"
          >
            {{ L.blockHeal }}
          </button>
          <label v-if="dragBlock === 'blockHeal'" class="cue-heal">
            {{ L.healT }} {{ healT }}
            <input
              v-model.number="healT"
              type="range"
              min="20"
              max="160"
              step="5"
            />
          </label>
          <span class="cue-shape">
            <button
              class="btn btn-sm"
              :class="shape === 'rect' ? 'btn-light' : 'btn-outline-light'"
              @click="setShape('rect')"
            >
              {{ L.shapeRect }}
            </button>
            <button
              class="btn btn-sm"
              :class="shape === 'poly' ? 'btn-light' : 'btn-outline-light'"
              @click="setShape('poly')"
            >
              {{ L.shapePoly }}
            </button>
            <button
              v-if="shape === 'poly' && pts.length >= 3"
              class="btn btn-sm btn-warning"
              @click="finishPoly"
            >
              {{ L.closePoly }}
            </button>
          </span>
          <button
            class="btn btn-sm btn-outline-secondary"
            :disabled="!patches.length"
            @click="undoPatch"
          >
            {{ L.undoPatch }}
          </button>
          <button
            class="btn btn-sm btn-outline-info"
            :disabled="!patches.length"
            :title="L.patchesToDeckHint"
            @click="patchesToDeck"
          >
            {{ L.patchesToDeck }}
          </button>
          <button
            class="btn btn-sm btn-outline-warning"
            :disabled="!patches.length"
            @click="clearPatches"
          >
            {{ L.clearPatches }} ({{ patches.length }})
          </button>
        </div>
      </div>

      <div class="cue-form">
        <p v-if="!hasUaCard(current)" class="text-warning">{{ L.noLayout }}</p>
        <div v-for="field in fields" :key="field" class="cue-field">
          <div class="cue-label">
            <span>{{ fieldName(field) }}</span>
            <button
              v-if="edit[field] !== undefined"
              class="btn btn-link btn-sm"
              @click="resetField(field)"
            >
              {{ L.reset }}
            </button>
          </div>
          <textarea
            v-if="field === 'body'"
            class="form-control"
            rows="5"
            :value="value(field)"
            @input="setField(field, $event.target.value)"
          />
          <input
            v-else
            class="form-control"
            :value="value(field)"
            @input="setField(field, $event.target.value)"
          />
        </div>
        <p class="cue-small">{{ L.bodyHint }}</p>

        <div v-if="UA_OFF.length === 0" class="cue-subtabs">
          <button
            type="button"
            :class="{ on: subTab === 'tune' }"
            @click="subTab = 'tune'"
          >
            {{ L.subTune }}
          </button>
          <button
            type="button"
            :class="{ on: subTab === 'dp' }"
            @click="subTab = 'dp'"
          >
            {{ L.subDp }}
          </button>
        </div>

        <div v-if="subTab === 'dp'" class="cue-dp">
          <label class="form-check">
            <input
              type="checkbox"
              class="form-check-input"
              :checked="tuneValue('dpOn') >= 0.5"
              @change="setTune('dpOn', $event.target.checked ? 1 : 0)"
            />
            <span class="form-check-label">{{ L.dpOn }}</span>
          </label>
          <p class="cue-small">{{ L.dpHint }}</p>
          <div class="cue-dp-grid">
            <label>
              <span>{{ L.dpInk }}</span>
              <select
                class="form-select form-select-sm"
                :value="tuneValue('dpInk') >= 0.5 ? 1 : 0"
                @change="setTune('dpInk', Number($event.target.value))"
              >
                <option :value="1">{{ L.dpBlack }}</option>
                <option :value="0">{{ L.dpWhite }}</option>
              </select>
            </label>
            <label>
              <span>{{ L.dpTitleFont }}</span>
              <select
                class="form-select form-select-sm"
                :value="Math.round(tuneValue('dpTitleFont'))"
                @change="setTune('dpTitleFont', Number($event.target.value))"
              >
                <option v-for="(f, i) in DP_FONTS" :key="i" :value="i">
                  {{ f.label }}
                </option>
              </select>
            </label>
            <label>
              <span>{{ L.dpBodyFont }}</span>
              <select
                class="form-select form-select-sm"
                :value="Math.round(tuneValue('dpBodyFont'))"
                @change="setTune('dpBodyFont', Number($event.target.value))"
              >
                <option v-for="(f, i) in DP_FONTS" :key="i" :value="i">
                  {{ f.label }}
                </option>
              </select>
            </label>
          </div>
          <div class="cue-tune">
            <div v-for="knob in dpKnobs" :key="knob.key" class="cue-knob">
              <span>{{ L[knob.key] }}</span>
              <input
                type="range"
                :min="knob.min"
                :max="knob.max"
                :step="knob.step"
                :value="tuneValue(knob.key)"
                @input="setTune(knob.key, Number($event.target.value))"
              />
              <output>
                <input
                  type="number"
                  class="cue-num"
                  :step="knob.step"
                  :value="tuneValue(knob.key)"
                  @change="
                    Number.isFinite(Number($event.target.value)) &&
                    setTune(knob.key, Number($event.target.value))
                  "
                />
              </output>
            </div>
          </div>
        </div>

        <div v-if="subTab === 'tune'" class="cue-tune">
          <div v-for="knob in knobs" :key="knob.key" class="cue-knob">
            <span>{{ L[knob.key] }}</span>
            <input
              type="range"
              :min="knob.min"
              :max="knob.max"
              :step="knob.step"
              :value="tuneValue(knob.key)"
              @input="setTune(knob.key, Number($event.target.value))"
            />
            <output>
              <input
                type="number"
                class="cue-num"
                :min="knob.min"
                :max="knob.max"
                :step="knob.step"
                :value="tuneValue(knob.key)"
                @change="
                  Number.isFinite(Number($event.target.value)) &&
                  setTune(knob.key, Number($event.target.value))
                "
              />
              <button
                type="button"
                class="cue-deck"
                :title="L.toDeck"
                @click="applyToDeck([knob.key])"
              >
                ⇉
              </button>
            </output>
          </div>
        </div>
        <div v-if="subTab === 'tune'" class="cue-row">
          <button
            class="btn btn-sm btn-outline-info"
            @click="applyToDeck(knobs.map((k) => k.key))"
          >
            {{ L.allToDeck }}
          </button>
          <span class="cue-small">{{ deckFlash || L.toDeckHint }}</span>
        </div>
        <div class="cue-row">
          <button class="btn btn-sm btn-outline-warning" @click="resetCard">
            {{ L.resetCard }}
          </button>
          <button
            class="btn btn-sm btn-outline-light"
            :disabled="!prev"
            @click="pick(prev)"
          >
            ←
          </button>
          <button
            class="btn btn-sm btn-outline-light"
            :disabled="!next"
            @click="pick(next)"
          >
            →
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useRoute } from "vue-router";
import AltArtEditor from "../../cardsUa/AltArtEditor.vue";
import HeroPicker from "../../cardsUa/HeroPicker.vue";
import { everyHero, buildAllCards } from "../../packDraftData";
import { useDraftState } from "../../composables/useDraftState";
import { DEFAULT_TUNE, DP_FONTS } from "../../cardsUa/render.js";
import { defaultTexts, cardKey, layoutFor } from "../../cardsUa/texts.js";
import committed from "../../cardsUa/edits.json";
import {
  uaCardSrc,
  hasUaCard,
  UA_OFF,
  renderUaCanvas,
  readLocalEdits,
  writeLocalEdits,
  refreshUaCard,
  countOf,
  altArtKeys,
} from "../../cardsUa/browser.js";

const { lang } = useDraftState();
const route = useRoute();
const tab = ref(
  route.query.tab === "alt" || route.query.tab === "done"
    ? route.query.tab
    : "texts",
);
const openAlt = ref("");
const doneAlts = computed(() => {
  const out = [];
  for (const key of altArtKeys()) {
    for (const hero of heroes) {
      const card = cardsOf(hero.id).find((c) =>
        decodeURIComponent(c.image).endsWith(`/${key}.webp`),
      );
      if (card) {
        out.push({
          key,
          card,
          hero: hero.id,
          src: `${import.meta.env.BASE_URL || "/"}images/cards/${key}_alt.webp`.replace(
            /\/{2,}/g,
            "/",
          ),
        });
        break;
      }
    }
  }
  return out;
});
function openAltCard(item) {
  heroId.value = item.hero;
  openAlt.value = item.card.image;
  tab.value = "alt";
}

const TEXT = {
  en: {
    title: "Ukrainian cards",
    tabTexts: "Ukrainian texts",
    tabAlt: "Alternative art",
    tabDone: "Finished alt arts",
    doneAltHint:
      "Click a card to open it with its alt art and adjust the outline.",
    export: "Export / import",
    exportHint:
      "Your changes are saved in this browser. Copy them and send to Claude to put them into the game for everyone. After copying, only newer changes show up here.",
    importHint: "Paste exported changes here to load them:",
    copy: "Copy",
    copied: "Copied",
    import: "Load",
    importBad: "Could not read this text",
    showOriginal: "Show original",
    dragBlock: "Drag moves:",
    noLayout: "This card has no clean background yet, it stays in English.",
    reset: "default",
    resetCard: "Reset card",
    subTune: "Settings",
    subDp: "Deadpool mode",
    dpOn: "Deadpool mode for this card",
    dpHint:
      "Free placement: any font, white or black text, move and rotate title and text anywhere. Erase the English text with the eraser first.",
    dpInk: "Text colour",
    dpBlack: "Black",
    dpWhite: "White",
    dpTitleFont: "Title font",
    dpBodyFont: "Text font",
    dpTitleX: "Title ←→",
    dpTitleY: "Title ↑↓",
    dpTitleSize: "Title size",
    dpTitleRot: "Title rotation",
    dpTitleW: "Title width",
    dpBodyX: "Text ←→",
    dpBodyY: "Text ↑↓",
    dpBodySize: "Text size",
    dpBodyRot: "Text rotation",
    dpBodyW: "Text width",
    dpBodyLine: "Line spacing",
    bodyHint:
      "New paragraph: line break. Keywords like «Негайно:» at the start of a paragraph become bold. Text in (brackets) is italic.",
    title_: "Title (| breaks the line)",
    body: "Text",
    pill: "Boost text",
    label: "Ribbon",
    footer: "Footer name",
    titleSize: "Title size",
    titleDx: "Title ←→",
    titleDy: "Title ↑↓",
    bodySize: "Text size",
    bodyDx: "Text ←→",
    bodyDy: "Text ↑↓",
    bodyLine: "Line spacing",
    titleLine: "Title line spacing",
    pillSize: "Boost text size",
    pillDy: "Boost text ↑↓",
    labelSize: "Ribbon size",
    labelDy: "Ribbon ↑↓",
    labelDx: "Ribbon ←→",
    labelRot: "Ribbon rotation",
    bodyRight: "Text right edge",
    comboSize: "Bonus attack text size",
    iconSize: "Icon size in text",
    iconDy: "Paragraph icons: up/down",
    iconDx: "Paragraph icons: left/right",
    flameSize: "Title flame size",
    flameDx: "Title flame: left/right",
    flameDy: "Title flame: up/down",
    comboDy: "Bonus attack text: up/down",
    ink: "Dark text (0/1)",
    ruleDy: "Line ↑↓",
    blockRule: "Line",
    blockErase: "Eraser (fill with background)",
    shapeRect: "Rectangle",
    patchesToDeck: "Patches → whole deck",
    patchesToDeckHint:
      "Copy this card's patches to every other card of this hero (their own patches are replaced)",
    patchesDone: "Patches copied to {n} cards",
    shapePoly: "Points",
    closePoly: "Close shape",
    blockRestore: "Restore original",
    blockHeal: "Erase text (keep background)",
    healT: "Sensitivity",
    undoPatch: "Undo last patch",
    clearPatches: "Remove patches",
    searchHero: "Search hero…",
    heroDone: "Hero is done",
    doneGroup: "Done",
    toDeck: "Apply this value to every card of the deck",
    allToDeck: "All settings of this card → whole deck",
    toDeckHint: "⇉ next to a slider applies only that value to the deck",
    toDeckDone: "Applied to {n} cards",
    footerSize: "Footer size",
    blockTitle: "Title",
    blockBody: "Text",
    blockPill: "Boost text",
    blockLabel: "Ribbon",
  },
  ua: {
    title: "Українські карти",
    tabTexts: "Українські тексти",
    tabAlt: "Альтернативні арти",
    tabDone: "Готові альт-арти",
    doneAltHint:
      "Натисніть на карту, щоб відкрити її з альт-артом і поправити контур.",
    export: "Експорт / імпорт",
    exportHint:
      "Зміни зберігаються в цьому браузері. Скопіюйте їх і надішліть Claude, щоб вони потрапили в гру для всіх. Після копіювання тут лишаються тільки новіші зміни.",
    importHint: "Вставте сюди експортовані зміни, щоб завантажити їх:",
    copy: "Скопіювати",
    copied: "Скопійовано",
    import: "Завантажити",
    importBad: "Не вдалося прочитати цей текст",
    showOriginal: "Показати оригінал",
    dragBlock: "Перетягування рухає:",
    noLayout:
      "Для цієї карти ще немає чистого фону, вона лишається англійською.",
    reset: "типово",
    resetCard: "Скинути карту",
    subTune: "Налаштування",
    subDp: "Режим Дедпула",
    dpOn: "Режим Дедпула для цієї карти",
    dpHint:
      "Вільне розміщення: будь-який шрифт, білий чи чорний текст, назву й текст можна рухати й крутити будь-де. Спершу зітріть англійський текст гумкою.",
    dpInk: "Колір тексту",
    dpBlack: "Чорний",
    dpWhite: "Білий",
    dpTitleFont: "Шрифт назви",
    dpBodyFont: "Шрифт тексту",
    dpTitleX: "Назва ←→",
    dpTitleY: "Назва ↑↓",
    dpTitleSize: "Розмір назви",
    dpTitleRot: "Поворот назви",
    dpTitleW: "Ширина назви",
    dpBodyX: "Текст ←→",
    dpBodyY: "Текст ↑↓",
    dpBodySize: "Розмір тексту",
    dpBodyRot: "Поворот тексту",
    dpBodyW: "Ширина тексту",
    dpBodyLine: "Міжрядковий інтервал",
    bodyHint:
      "Новий абзац — з нового рядка. Ключові слова на кшталт «Негайно:» на початку абзацу стають жирними. Текст у (дужках) — курсивом.",
    title_: "Назва (| — новий рядок)",
    body: "Текст",
    pill: "Текст поліпшення",
    label: "Стрічка",
    footer: "Імʼя внизу",
    titleSize: "Розмір назви",
    titleDx: "Назва ←→",
    titleDy: "Назва ↑↓",
    bodySize: "Розмір тексту",
    bodyDx: "Текст ←→",
    bodyDy: "Текст ↑↓",
    bodyLine: "Міжрядковий інтервал",
    titleLine: "Міжрядковий інтервал назви",
    pillSize: "Розмір тексту поліпшення",
    pillDy: "Текст поліпшення ↑↓",
    labelSize: "Розмір стрічки",
    labelDy: "Стрічка ↑↓",
    labelDx: "Стрічка ←→",
    labelRot: "Поворот стрічки",
    bodyRight: "Правий край тексту",
    comboSize: "Розмір тексту додаткової атаки",
    iconSize: "Розмір значків у тексті",
    iconDy: "Значки абзаців: вгору/вниз",
    iconDx: "Значки абзаців: вліво/вправо",
    flameSize: "Вогник біля назви: розмір",
    flameDx: "Вогник біля назви: вліво/вправо",
    flameDy: "Вогник біля назви: вгору/вниз",
    comboDy: "Текст додаткової атаки: вгору/вниз",
    ink: "Темний текст (0/1)",
    ruleDy: "Лінія ↑↓",
    blockRule: "Лінія",
    blockErase: "Гумка (залити фоном)",
    shapeRect: "Прямокутник",
    patchesToDeck: "Латки → вся колода",
    patchesToDeckHint:
      "Скопіювати латки цієї карти на всі інші карти героя (їхні власні латки замінюються)",
    patchesDone: "Латки скопійовано на {n} карт",
    shapePoly: "Точки",
    closePoly: "Замкнути фігуру",
    blockRestore: "Повернути оригінал",
    blockHeal: "Стерти текст (фон лишається)",
    healT: "Чутливість",
    undoPatch: "Скасувати латку",
    clearPatches: "Прибрати латки",
    searchHero: "Пошук героя…",
    heroDone: "Герой готовий",
    doneGroup: "Готові",
    toDeck: "Застосувати це значення до всіх карт колоди",
    allToDeck: "Усі налаштування цієї карти → на всю колоду",
    toDeckHint: "⇉ біля повзунка застосовує лише це значення до колоди",
    toDeckDone: "Застосовано до {n} карт",
    footerSize: "Розмір імені внизу",
    blockTitle: "Назва",
    blockBody: "Текст",
    blockPill: "Текст поліпшення",
    blockLabel: "Стрічка",
  },
};

const L = computed(() => TEXT[lang.value] || TEXT.ua);
const fieldName = (field) =>
  field === "title" ? L.value.title_ : L.value[field];

const fields = ["title", "body", "pill", "label", "footer"];
const blocks = [
  "blockTitle",
  "blockBody",
  "blockRule",
  "blockPill",
  "blockLabel",
  "blockErase",
  "blockRestore",
  "blockHeal",
];
const subTab = ref("tune");
const dpKnobs = [
  { key: "dpTitleX", min: -200, max: 200, step: 0.5 },
  { key: "dpTitleY", min: -300, max: 150, step: 0.5 },
  { key: "dpTitleSize", min: 0.3, max: 3, step: 0.02 },
  { key: "dpTitleRot", min: -90, max: 90, step: 0.5 },
  { key: "dpTitleW", min: 0.3, max: 2, step: 0.02 },
  { key: "dpBodyX", min: -200, max: 200, step: 0.5 },
  { key: "dpBodyY", min: -300, max: 150, step: 0.5 },
  { key: "dpBodySize", min: 0.3, max: 3, step: 0.02 },
  { key: "dpBodyRot", min: -90, max: 90, step: 0.5 },
  { key: "dpBodyW", min: 0.3, max: 2, step: 0.02 },
  { key: "dpBodyLine", min: 0.6, max: 2, step: 0.02 },
];
const knobs = [
  { key: "titleSize", min: 0.6, max: 1.4, step: 0.02 },
  { key: "titleDx", min: -20, max: 20, step: 0.5 },
  { key: "titleDy", min: -30, max: 30, step: 0.5 },
  { key: "titleLine", min: 0.7, max: 1.5, step: 0.02 },
  { key: "bodySize", min: 0.6, max: 1.4, step: 0.02 },
  { key: "bodyDx", min: -20, max: 20, step: 0.5 },
  { key: "bodyDy", min: -30, max: 30, step: 0.5 },
  { key: "bodyLine", min: 0.8, max: 1.4, step: 0.02 },
  { key: "bodyRight", min: -120, max: 20, step: 0.5 },
  { key: "comboSize", min: 0.6, max: 1.6, step: 0.02 },
  { key: "iconSize", min: 0.4, max: 1.6, step: 0.02 },
  { key: "iconDy", min: -20, max: 20, step: 0.5 },
  { key: "iconDx", min: -20, max: 20, step: 0.5 },
  { key: "flameSize", min: 0.5, max: 1.6, step: 0.02 },
  { key: "flameDx", min: -20, max: 20, step: 0.5 },
  { key: "flameDy", min: -20, max: 20, step: 0.5 },
  { key: "comboDy", min: -20, max: 20, step: 0.5 },
  { key: "ink", min: 0, max: 1, step: 1 },
  { key: "pillSize", min: 0.5, max: 1.4, step: 0.02 },
  { key: "pillDy", min: -10, max: 10, step: 0.5 },
  { key: "labelSize", min: 0.5, max: 1.4, step: 0.02 },
  { key: "labelDy", min: -80, max: 80, step: 0.5 },
  { key: "labelDx", min: -20, max: 20, step: 0.5 },
  { key: "labelRot", min: -45, max: 45, step: 1 },
  { key: "footerSize", min: 0.6, max: 1.6, step: 0.02 },
  { key: "ruleDy", min: -120, max: 60, step: 1 },
];

const all = buildAllCards();
const unique = [];
const seen = new Set();
for (const card of all) {
  if (seen.has(card.image)) continue;
  seen.add(card.image);
  unique.push(card);
}
const heroes = everyHero.filter(
  (hero) =>
    !UA_OFF.includes(hero.id) && unique.some((card) => card.heroId === hero.id),
);
const cardsOf = (id) => unique.filter((card) => card.heroId === id);

const local = ref(readLocalEdits());
const heroId = ref(
  heroes.find((h) => h.id === "harry-houdini")?.id || heroes[0]?.id,
);
const current = ref(null);
const canvas = ref(null);
const showOriginal = ref(true);
const showExport = ref(false);
const importText = ref("");
const importError = ref(false);
const copied = ref(false);
const dragBlock = ref("blockTitle");
const tick = ref(0);

const keyOf = (card) => cardKey(card.image);
const edit = computed(() =>
  current.value ? local.value[keyOf(current.value)] || {} : {},
);
const isEdited = (card) =>
  Boolean(local.value[keyOf(card)] || committed[keyOf(card)]);
const editedCount = (id) => cardsOf(id).filter(isEdited).length;
const DONE = "_done";
const heroDone = (id) => {
  const mine = local.value[DONE];
  if (mine && id in mine) return Boolean(mine[id]);
  return Boolean(committed[DONE]?.[id]);
};
function setHeroDone(id, value) {
  const next = { ...local.value };
  const map = { ...(next[DONE] || {}) };
  if (value === Boolean(committed[DONE]?.[id])) delete map[id];
  else map[id] = value;
  if (Object.keys(map).length) next[DONE] = map;
  else delete next[DONE];
  local.value = next;
  writeLocalEdits(next);
}

const index = computed(() =>
  cardsOf(heroId.value).findIndex((c) => c.image === current.value?.image),
);
const prev = computed(() => cardsOf(heroId.value)[index.value - 1] || null);
const next = computed(() => cardsOf(heroId.value)[index.value + 1] || null);

function thumb(card) {
  void tick.value;
  return uaCardSrc(card, "ua", true);
}

function value(field) {
  const card = current.value;
  const mine = edit.value[field];
  if (typeof mine === "string") return mine;
  const saved = committed[keyOf(card)]?.[field];
  if (typeof saved === "string") return saved;
  return defaultTexts(card, countOf(card.image))[field] || "";
}

function tuneValue(key) {
  const card = current.value;
  return (
    edit.value.tune?.[key] ??
    committed[keyOf(card)]?.tune?.[key] ??
    DEFAULT_TUNE[key]
  );
}

function save(card, change) {
  const key = keyOf(card);
  const next = { ...local.value };
  const entry = { ...(next[key] || {}) };
  change(entry);
  if (entry.tune && !Object.keys(entry.tune).length) delete entry.tune;
  if (Object.keys(entry).length) next[key] = entry;
  else delete next[key];
  local.value = next;
  writeLocalEdits(next);
  refreshUaCard(card);
  tick.value += 1;
  draw();
}

function setField(field, text) {
  save(current.value, (entry) => {
    entry[field] = text;
  });
}

function resetField(field) {
  save(current.value, (entry) => {
    delete entry[field];
  });
}

function setTune(key, number) {
  save(current.value, (entry) => {
    entry.tune = { ...(entry.tune || {}), [key]: number };
    if (
      number === DEFAULT_TUNE[key] &&
      committed[keyOf(current.value)]?.tune?.[key] === undefined
    )
      delete entry.tune[key];
  });
}

const deckFlash = ref("");
function patchesToDeck() {
  const card = current.value;
  if (!card) return;
  const list = JSON.parse(JSON.stringify(patches.value));
  const next = { ...local.value };
  const deck = cardsOf(card.heroId).filter((o) => keyOf(o) !== keyOf(card));
  for (const other of deck) {
    const key = keyOf(other);
    next[key] = {
      ...(next[key] || {}),
      patches: JSON.parse(JSON.stringify(list)),
    };
  }
  local.value = next;
  writeLocalEdits(next);
  deck.forEach((other) => refreshUaCard(other));
  tick.value += 1;
  draw();
  deckFlash.value = L.value.patchesDone.replace("{n}", deck.length);
  setTimeout(() => (deckFlash.value = ""), 2500);
}

function applyToDeck(keys) {
  const card = current.value;
  if (!card) return;
  const values = Object.fromEntries(keys.map((k) => [k, tuneValue(k)]));
  const next = { ...local.value };
  const deck = cardsOf(card.heroId);
  for (const other of deck) {
    const key = keyOf(other);
    const entry = { ...(next[key] || {}) };
    const tune = { ...(entry.tune || {}) };
    for (const [k, v] of Object.entries(values)) {
      const base = committed[key]?.tune?.[k];
      if (v === DEFAULT_TUNE[k] && base === undefined) delete tune[k];
      else tune[k] = v;
    }
    if (Object.keys(tune).length) entry.tune = tune;
    else delete entry.tune;
    if (Object.keys(entry).length) next[key] = entry;
    else delete next[key];
  }
  local.value = next;
  writeLocalEdits(next);
  deck.forEach((other) => refreshUaCard(other));
  tick.value += 1;
  draw();
  deckFlash.value = L.value.toDeckDone.replace("{n}", deck.length);
  setTimeout(() => (deckFlash.value = ""), 2500);
}

function resetCard() {
  save(current.value, (entry) => {
    for (const k of Object.keys(entry)) delete entry[k];
  });
}

let drawing = 0;
async function draw() {
  const card = current.value;
  if (!card || !canvas.value) return;
  const job = ++drawing;
  const merged = {};
  for (const [key, value] of Object.entries(committed)) merged[key] = value;
  for (const [key, value] of Object.entries(local.value)) {
    merged[key] = {
      ...(committed[key] || {}),
      ...value,
      tune: { ...(committed[key]?.tune || {}), ...(value.tune || {}) },
    };
  }
  const out = await renderUaCanvas(card, merged, 4);
  if (job !== drawing || !canvas.value) return;
  const el = canvas.value;
  if (!out) {
    el.width = 0;
    return;
  }
  const [w, h] = [out.width, out.height];
  const zoom = w < 700 ? 2 : 1;
  el.width = w * zoom;
  el.height = h * zoom;
  const ctx = el.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(out, 0, 0, el.width, el.height);
}

function pick(card) {
  if (!card) return;
  current.value = card;
  nextTick(draw);
}

const painting = computed(
  () =>
    dragBlock.value === "blockErase" ||
    dragBlock.value === "blockRestore" ||
    dragBlock.value === "blockHeal",
);
const healT = ref(60);
function patchMode() {
  if (dragBlock.value === "blockRestore") return "restore";
  if (dragBlock.value === "blockHeal") return "heal";
  return "fill";
}
function newPatch(extra) {
  const m = patchMode();
  return m === "heal" ? { m, t: healT.value, ...extra } : { m, ...extra };
}
const sel = ref(null);
const shape = ref("rect");
const pts = ref([]);
function setShape(next) {
  shape.value = next;
  pts.value = [];
  if (!painting.value) dragBlock.value = "blockErase";
}
function finishPoly() {
  if (pts.value.length < 3) return;
  const p = pts.value.map((q) => q.map((v) => Math.round(v * 10000) / 10000));
  pts.value = [];
  setPatches([...patches.value, newPatch({ p })]);
}
function polyKeys(event) {
  if (shape.value !== "poly" || !pts.value.length) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
  if (event.key === "Enter") finishPoly();
  if (event.key === "Escape") pts.value = [];
  if (event.key === "Backspace") pts.value = pts.value.slice(0, -1);
}
onMounted(() => window.addEventListener("keydown", polyKeys));
onBeforeUnmount(() => window.removeEventListener("keydown", polyKeys));
const patches = computed(() => {
  if (!current.value) return [];
  const key = keyOf(current.value);
  const mine = local.value[key];
  if (mine && Array.isArray(mine.patches)) return mine.patches;
  return committed[key]?.patches || [];
});
function setPatches(list) {
  save(current.value, (entry) => {
    entry.patches = list;
    if (!list.length && !committed[keyOf(current.value)]?.patches)
      delete entry.patches;
  });
}
function undoPatch() {
  setPatches(patches.value.slice(0, -1));
}
function clearPatches() {
  setPatches([]);
}
const frac = (event) => {
  const rect = event.target.getBoundingClientRect();
  return [
    Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
    Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
  ];
};
let paint = null;

let drag = null;
function dragStart(event) {
  if (!current.value) return;
  event.target.setPointerCapture?.(event.pointerId);
  if (painting.value && shape.value === "poly") {
    const q = frac(event);
    const first = pts.value[0];
    if (
      first &&
      pts.value.length >= 3 &&
      Math.hypot(q[0] - first[0], q[1] - first[1]) < 0.015
    ) {
      finishPoly();
      return;
    }
    if (event.detail > 1) return;
    pts.value = [...pts.value, q];
    return;
  }
  if (painting.value) {
    paint = frac(event);
    sel.value = {
      x: paint[0],
      y: paint[1],
      w: 0,
      h: 0,
      m: patchMode(),
    };
    return;
  }
  const rect = event.target.getBoundingClientRect();
  const w = layoutFor(current.value.image)?.size?.[0] || event.target.width / 2;
  drag = {
    x: event.clientX,
    y: event.clientY,
    scale: w / rect.width,
    start: { ...tuneSnapshot() },
  };
}
function tuneSnapshot() {
  const out = {};
  for (const knob of [...knobs, ...dpKnobs])
    out[knob.key] = tuneValue(knob.key);
  return out;
}
function dragMove(event) {
  if (paint) {
    const [x, y] = frac(event);
    sel.value = {
      ...sel.value,
      x: Math.min(x, paint[0]),
      y: Math.min(y, paint[1]),
      w: Math.abs(x - paint[0]),
      h: Math.abs(y - paint[1]),
    };
    return;
  }
  if (!drag) return;
  const dx = (event.clientX - drag.x) * drag.scale;
  const dy = (event.clientY - drag.y) * drag.scale;
  const free = tuneValue("dpOn") >= 0.5;
  const map = {
    blockTitle: free ? ["dpTitleX", "dpTitleY"] : ["titleDx", "titleDy"],
    blockBody: free ? ["dpBodyX", "dpBodyY"] : ["bodyDx", "bodyDy"],
    blockPill: [null, "pillDy"],
    blockLabel: ["labelDx", "labelDy"],
    blockRule: [null, "ruleDy"],
  }[dragBlock.value];
  save(current.value, (entry) => {
    const tune = { ...(entry.tune || {}) };
    if (map[0]) tune[map[0]] = Math.round((drag.start[map[0]] + dx) * 2) / 2;
    if (map[1])
      tune[map[1]] =
        Math.round(
          (drag.start[map[1]] + (dragBlock.value === "blockLabel" ? -dy : dy)) *
            2,
        ) / 2;
    entry.tune = tune;
  });
}
function dragEnd() {
  drag = null;
  if (!paint) return;
  paint = null;
  const box = sel.value;
  sel.value = null;
  if (!box || box.w < 0.004 || box.h < 0.004) return;
  const r = [box.x, box.y, box.w, box.h].map(
    (v) => Math.round(v * 10000) / 10000,
  );
  setPatches([
    ...patches.value,
    box.m === "heal" ? { m: box.m, t: healT.value, r } : { m: box.m, r },
  ]);
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const SENT = "uaCardEditsSent";
const readSent = () => {
  try {
    return JSON.parse(localStorage.getItem(SENT) || "{}") || {};
  } catch {
    return {};
  }
};
const sent = ref(readSent());
const baseOf = (key) => {
  const a = committed[key] || {};
  const b = sent.value[key] || {};
  return { ...a, ...b, tune: { ...(a.tune || {}), ...(b.tune || {}) } };
};
const exportData = computed(() => {
  const out = {};
  for (const [key, entry] of Object.entries(local.value)) {
    const base = baseOf(key);
    const next = {};
    for (const [field, value] of Object.entries(entry)) {
      if (field === "tune") {
        const tune = {};
        for (const [k, v] of Object.entries(value || {})) {
          const was = base.tune?.[k] ?? DEFAULT_TUNE[k];
          if (v !== was) tune[k] = v;
        }
        if (Object.keys(tune).length) next.tune = tune;
      } else if (!same(value, base[field])) next[field] = value;
    }
    if (Object.keys(next).length) out[key] = next;
  }
  return out;
});
const exportText = computed(() => JSON.stringify(exportData.value, null, 1));

async function copyExport() {
  try {
    await navigator.clipboard.writeText(exportText.value);
    const next = { ...sent.value };
    for (const [key, entry] of Object.entries(exportData.value)) {
      const was = next[key] || {};
      next[key] = {
        ...was,
        ...entry,
        tune: { ...(was.tune || {}), ...(entry.tune || {}) },
      };
    }
    sent.value = next;
    try {
      localStorage.setItem(SENT, JSON.stringify(next));
    } catch {
      sent.value = next;
    }
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  } catch {
    copied.value = false;
  }
}

function applyImport() {
  try {
    const data = JSON.parse(importText.value);
    if (!data || typeof data !== "object") throw new Error("bad");
    const next = { ...local.value, ...data };
    local.value = next;
    writeLocalEdits(next);
    for (const card of unique) if (data[keyOf(card)]) refreshUaCard(card);
    importError.value = false;
    importText.value = "";
    tick.value += 1;
    draw();
  } catch {
    importError.value = true;
  }
}

watch(heroId, () => pick(cardsOf(heroId.value)[0]));
onMounted(() => pick(cardsOf(heroId.value)[0]));
</script>

<style scoped>
.cue {
  max-width: 1240px;
  margin: 0 auto;
  padding: 16px;
  color: #ece8e0;
}
.cue-head {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}
.cue-head h1 {
  font-size: 28px;
  margin: 0;
}
.cue-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: rgb(255 255 255 / 0.06);
  border-radius: 10px;
}
.cue-tabs button {
  padding: 7px 14px;
  font-weight: 700;
  color: #cbd5e1;
  background: none;
  border: 0;
  border-radius: 8px;
}
.cue-tabs button.on {
  color: #1c1917;
  background: #f0c050;
}
.cue-tools {
  display: flex;
  gap: 8px;
  align-items: center;
}
.cue-tools select {
  min-width: 260px;
}
.cue-export {
  margin: 12px 0;
  padding: 12px;
  background: rgb(255 255 255 / 0.05);
  border-radius: 8px;
}
.cue-strip {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 12px 0;
}
.cue-thumb {
  position: relative;
  flex: none;
  width: 92px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 8px;
  background: none;
}
.cue-thumb img {
  display: block;
  width: 100%;
  border-radius: 6px;
}
.cue-thumb.on {
  border-color: #f0c050;
}
.cue-thumb.edited::after {
  content: "";
  position: absolute;
  top: 4px;
  right: 4px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #4caf50;
}
.cue-none {
  position: absolute;
  bottom: 4px;
  left: 4px;
  font-size: 11px;
  background: #c33;
  color: #fff;
  padding: 0 4px;
  border-radius: 3px;
}
.cue-main {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}
.cue-view {
  position: sticky;
  top: 70px;
}
.cue-deck {
  margin-left: 4px;
  padding: 0 5px;
  font-size: 12px;
  line-height: 1.4;
  color: #7dd3fc;
  background: rgb(125 211 252 / 0.12);
  border: 1px solid rgb(125 211 252 / 0.35);
  border-radius: 5px;
  cursor: pointer;
}
@media (max-width: 900px) {
  .cue-main {
    grid-template-columns: minmax(0, 1fr);
  }
  .cue-view {
    position: static;
  }
}
.cue-pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
}
.cue-pair figure {
  margin: 0;
}
.cue-paint {
  position: relative;
}
.cue-canvas.brush {
  cursor: crosshair;
}
.cue-alts {
  margin-top: 16px;
}
.cue-alt-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 14px;
  margin-top: 10px;
}
.cue-alt {
  display: grid;
  gap: 6px;
  padding: 0;
  color: #e2e8f0;
  background: none;
  border: 0;
  cursor: pointer;
  text-align: center;
}
.cue-alt img {
  width: 100%;
  border-radius: 6%/4.4%;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}
.cue-alt:hover img {
  outline: 2px solid #fbbf24;
}
.cue-done {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  white-space: nowrap;
}
.cue-poly {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.cue-poly polygon {
  fill: rgba(251, 191, 36, 0.2);
  stroke: #fbbf24;
  stroke-width: 1.5;
}
.cue-poly circle {
  fill: #fbbf24;
}
.cue-poly.restore polygon {
  fill: rgba(56, 189, 248, 0.2);
  stroke: #38bdf8;
}
.cue-poly.restore circle {
  fill: #38bdf8;
}
.cue-poly.heal polygon {
  fill: rgba(74, 222, 128, 0.2);
  stroke: #4ade80;
}
.cue-poly.heal circle {
  fill: #4ade80;
}
.cue-sel.heal {
  border-color: #4ade80;
  background: rgba(74, 222, 128, 0.18);
}
.cue-heal {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
}
.cue-shape {
  display: inline-flex;
  gap: 6px;
  margin-left: 6px;
}
.cue-sel {
  position: absolute;
  pointer-events: none;
  border: 1.5px dashed #fbbf24;
  background: rgba(251, 191, 36, 0.18);
}
.cue-sel.restore {
  border-color: #38bdf8;
  background: rgba(56, 189, 248, 0.18);
}
.cue-canvas {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 12px;
  touch-action: none;
  cursor: grab;
}
.cue-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 10px;
}
.cue-narrow {
  width: auto;
}
.cue-block {
  font-size: 14px;
  opacity: 0.8;
}
.cue-field {
  margin-bottom: 10px;
}
.cue-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  opacity: 0.85;
}
.cue-small {
  font-size: 13px;
  opacity: 0.7;
}
.cue-subtabs {
  display: flex;
  gap: 6px;
  margin: 8px 0 10px;
}
.cue-subtabs button {
  border: 1px solid rgb(255 255 255 / 0.25);
  background: none;
  color: inherit;
  border-radius: 6px;
  padding: 4px 12px;
  font-size: 14px;
}
.cue-subtabs button.on {
  background: #f0c050;
  color: #1a1a1a;
  border-color: #f0c050;
}
.cue-dp-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 8px;
  margin-bottom: 10px;
}
.cue-dp-grid label {
  display: grid;
  gap: 2px;
  font-size: 13px;
}
.cue-tune {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 6px 16px;
}
.cue-knob {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  font-size: 13px;
}
.cue-knob input {
  grid-column: 1 / -1;
}
.cue-knob output {
  grid-row: 1;
  grid-column: 2;
}
.cue-num {
  width: 64px;
  padding: 1px 4px;
  font-size: 12px;
  color: #f1f5f9;
  text-align: right;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 6px;
}
</style>
