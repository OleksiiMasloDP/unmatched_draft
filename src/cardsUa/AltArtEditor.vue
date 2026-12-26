<template>
  <div class="aa">
    <div class="aa-pickers">
      <select v-model="heroId" class="form-select form-select-sm aa-hero">
        <option v-for="hero in heroes" :key="hero.id" :value="hero.id">
          {{ hero.name }}
        </option>
      </select>
      <span class="aa-dim">{{ L.pickCard }}</span>
    </div>
    <div class="aa-strip">
      <button
        v-for="card in cardsOf(heroId)"
        :key="card.image"
        type="button"
        class="aa-thumb"
        :class="{
          on: current?.image === card.image,
          saved: saves[keyOf(card)],
        }"
        @click="pick(card)"
      >
        <img :src="src(card.image)" :alt="card.name" loading="lazy" />
      </button>
    </div>

    <section v-if="current" class="aa-main">
      <div class="aa-preview">
        <div
          class="aa-stage"
          @dragover.prevent
          @drop.prevent="onDrop"
          @pointerdown="dragStart"
          @pointermove="dragMove"
          @pointerup="dragEnd"
          @pointercancel="dragEnd"
          @wheel.prevent="onWheel"
        >
          <canvas ref="view" class="aa-canvas" :class="{ grab: art }" />
          <div v-if="!art" class="aa-empty">
            <b>{{ L.dropTitle }}</b>
            <span>{{ L.dropHint }}</span>
            <label class="aa-btn gold">
              {{ L.chooseFile }}
              <input type="file" accept="image/*" hidden @change="onFile" />
            </label>
          </div>
        </div>
        <div class="aa-row">
          <label class="form-check">
            <input
              v-model="showMask"
              type="checkbox"
              class="form-check-input"
            />
            <span class="form-check-label">{{ L.showMask }}</span>
          </label>
          <button
            type="button"
            class="aa-btn"
            @pointerdown="peek = true"
            @pointerup="peek = false"
            @pointerleave="peek = false"
          >
            {{ L.holdOriginal }}
          </button>
          <label class="aa-btn">
            {{ L.otherFile }}
            <input type="file" accept="image/*" hidden @change="onFile" />
          </label>
        </div>
        <p class="aa-dim">{{ L.previewHint }}</p>
      </div>

      <div class="aa-panels">
        <details class="aa-panel" open>
          <summary>{{ L.source }}</summary>
          <div class="aa-seg">
            <button
              type="button"
              :class="{ on: mode === 'art' }"
              @click="setMode('art')"
            >
              {{ L.modeArt }}
            </button>
            <button
              type="button"
              :class="{ on: mode === 'card' }"
              @click="setMode('card')"
            >
              {{ L.modeCard }}
            </button>
          </div>
          <p class="aa-dim">
            {{ mode === "art" ? L.modeArtHint : L.modeCardHint }}
          </p>
          <div v-if="mode === 'card' && sourceImg" class="aa-source">
            <img ref="sourceEl" :src="sourceUrl" alt="" draggable="false" />
            <svg viewBox="0 0 1 1" preserveAspectRatio="none" class="aa-quad">
              <polygon :points="quad.map((p) => p.join(',')).join(' ')" />
            </svg>
            <span
              v-for="(point, i) in quad"
              :key="i"
              class="aa-handle"
              :style="{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }"
              @pointerdown.stop="handleStart(i, $event)"
            >
              {{ ["↖", "↗", "↘", "↙"][i] }}
            </span>
          </div>
          <div v-if="mode === 'card' && sourceImg" class="aa-row">
            <label class="form-check">
              <input
                v-model="s.sourceFix"
                type="checkbox"
                class="form-check-input"
                @change="rebuildArt"
              />
              <span class="form-check-label">{{ L.sourceFix }}</span>
            </label>
            <button type="button" class="aa-btn" @click="resetQuad">
              {{ L.resetQuad }}
            </button>
          </div>
          <div v-if="mode === 'card' && sourceImg" class="aa-knob">
            <span>{{ L.inset }}</span>
            <input
              v-model.number="s.inset"
              type="range"
              min="0"
              max="6"
              step="0.1"
              @change="rebuildArt"
            />
            <output>{{ s.inset }}%</output>
          </div>
        </details>

        <details class="aa-panel" open>
          <summary>{{ L.position }}</summary>
          <div v-for="knob in posKnobs" :key="knob.key" class="aa-knob">
            <span>{{ L[knob.key] }}</span>
            <input
              v-model.number="s[knob.key]"
              type="range"
              :min="knob.min"
              :max="knob.max"
              :step="knob.step"
            />
            <output>{{ fmt(s[knob.key], knob) }}</output>
          </div>
          <div class="aa-row">
            <label class="form-check">
              <input
                v-model="s.flip"
                type="checkbox"
                class="form-check-input"
              />
              <span class="form-check-label">{{ L.flip }}</span>
            </label>
            <button
              type="button"
              class="aa-btn"
              @click="resetGroup(posKnobs, ['flip'])"
            >
              {{ L.reset }}
            </button>
          </div>
        </details>

        <details class="aa-panel">
          <summary>{{ L.color }}</summary>
          <div v-for="knob in colorKnobs" :key="knob.key" class="aa-knob">
            <span>{{ L[knob.key] }}</span>
            <input
              v-model.number="s[knob.key]"
              type="range"
              :min="knob.min"
              :max="knob.max"
              :step="knob.step"
            />
            <output>{{ s[knob.key] }}</output>
          </div>
          <button type="button" class="aa-btn" @click="resetGroup(colorKnobs)">
            {{ L.reset }}
          </button>
        </details>

        <details class="aa-panel">
          <summary>{{ L.mask }}</summary>
          <p class="aa-dim">{{ L.maskHint }}</p>
          <div v-for="knob in maskKnobs" :key="knob.key" class="aa-knob">
            <span>{{ L[knob.key] }}</span>
            <input
              v-model.number="s[knob.key]"
              type="range"
              :min="knob.min"
              :max="knob.max"
              :step="knob.step"
            />
            <output>{{ s[knob.key] }}</output>
          </div>
          <button type="button" class="aa-btn" @click="resetGroup(maskKnobs)">
            {{ L.reset }}
          </button>
        </details>

        <div class="aa-panel">
          <div class="aa-row">
            <button
              type="button"
              class="aa-btn gold"
              :disabled="!art"
              @click="download"
            >
              {{ L.download }}
            </button>
            <button
              type="button"
              class="aa-btn"
              :disabled="!art"
              @click="saveLocal"
            >
              {{ savedFlash ? L.saved : L.saveLocal }}
            </button>
          </div>
          <p class="aa-dim">{{ L.downloadHint }}</p>
        </div>

        <div v-if="savedList.length" class="aa-panel">
          <b>{{ L.savedTitle }}</b>
          <div class="aa-saves">
            <div v-for="item in savedList" :key="item.key" class="aa-save">
              <img :src="item.dataUrl" alt="" />
              <small>{{ item.name }}</small>
              <div class="aa-save-btns">
                <button
                  type="button"
                  class="aa-btn"
                  @click="downloadSaved(item)"
                >
                  ⬇
                </button>
                <button
                  type="button"
                  class="aa-btn danger"
                  @click="removeSaved(item)"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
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
  reactive,
  ref,
  shallowRef,
  watch,
} from "vue";
import { useDraftState } from "../composables/useDraftState";
import {
  OUT_W,
  DEFAULTS,
  loadImage,
  drawScaled,
  detectGeometry,
  compose,
  warpQuad,
  artFromCard,
} from "./altArt.js";

const props = defineProps({
  heroes: { type: Array, required: true },
  cardsOf: { type: Function, required: true },
});

const { lang } = useDraftState();
const STORE = "altArtSaves-v1";
const base = import.meta.env.BASE_URL || "/";
const src = (path) => `${base}${path}`.replace(/\/{2,}/g, "/");
const keyOf = (card) => card.image;

const heroId = ref(
  props.heroes.find((h) => h.id === "dracula")?.id || props.heroes[0]?.id,
);
const current = ref(null);
const view = ref(null);
const sourceEl = ref(null);
const baseCanvas = shallowRef(null);
const geo = ref({ line: 0.627, banner: 0.455 });
const art = shallowRef(null);
const sourceImg = shallowRef(null);
const sourceUrl = ref("");
const mode = ref("art");
const quad = ref(defaultQuad());
const showMask = ref(false);
const peek = ref(false);
const s = reactive({ ...DEFAULTS });
const dragging = ref(false);

function defaultQuad() {
  return [
    [0.1, 0.08],
    [0.9, 0.08],
    [0.9, 0.92],
    [0.1, 0.92],
  ];
}

const posKnobs = [
  { key: "zoom", min: 0.3, max: 4, step: 0.01 },
  { key: "dx", min: -0.6, max: 0.6, step: 0.002 },
  { key: "dy", min: -0.6, max: 0.6, step: 0.002 },
  { key: "rotate", min: -20, max: 20, step: 0.1 },
];
const colorKnobs = [
  { key: "brightness", min: 50, max: 150, step: 1 },
  { key: "contrast", min: 50, max: 150, step: 1 },
  { key: "saturate", min: 0, max: 200, step: 1 },
  { key: "sharpen", min: 0, max: 100, step: 1 },
];
const maskKnobs = [
  { key: "lineShift", min: -60, max: 60, step: 1 },
  { key: "bannerShift", min: -80, max: 120, step: 1 },
  { key: "bannerPad", min: -6, max: 20, step: 0.5 },
  { key: "circlePad", min: -6, max: 20, step: 0.5 },
];
const fmt = (value, knob) => (knob.step < 0.01 ? value.toFixed(3) : value);

const loadSaves = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
};
const saves = ref(loadSaves());
const savedList = computed(() =>
  Object.entries(saves.value)
    .map(([key, item]) => ({ key, ...item }))
    .sort((a, b) => b.at - a.at),
);

function render() {
  if (!view.value || !baseCanvas.value) return;
  const settings = { ...s, sharpen: dragging.value ? 0 : s.sharpen };
  const out = peek.value
    ? baseCanvas.value
    : compose(baseCanvas.value, art.value, geo.value, settings, showMask.value);
  const el = view.value;
  el.width = out.width;
  el.height = out.height;
  el.getContext("2d").drawImage(out, 0, 0);
}

let frame = 0;
const schedule = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    render();
  });
};
watch(s, schedule, { deep: true });
watch([showMask, peek, art, dragging], schedule);

async function pick(card) {
  current.value = card;
  const img = await loadImage(src(card.image));
  if (current.value?.image !== card.image) return;
  const scaled = drawScaled(img, OUT_W);
  baseCanvas.value = scaled;
  geo.value = detectGeometry(scaled);
  const saved = saves.value[keyOf(card)]?.settings;
  Object.assign(s, DEFAULTS, saved?.s || {});
  if (saved?.quad) quad.value = saved.quad;
  await nextTick();
  if (sourceImg.value) rebuildArt();
  else schedule();
}

async function useFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  if (sourceUrl.value) URL.revokeObjectURL(sourceUrl.value);
  sourceUrl.value = URL.createObjectURL(file);
  sourceImg.value = await loadImage(sourceUrl.value);
  quad.value = defaultQuad();
  Object.assign(s, { dx: 0, dy: 0, zoom: 1, rotate: 0 });
  rebuildArt();
}
const onFile = (event) => useFile(event.target.files?.[0]);
const onDrop = (event) => useFile(event.dataTransfer?.files?.[0]);
const onPaste = (event) => {
  const item = [...(event.clipboardData?.items || [])].find((it) =>
    it.type.startsWith("image/"),
  );
  if (item) useFile(item.getAsFile());
};

function rebuildArt() {
  if (!sourceImg.value || !baseCanvas.value) return;
  if (mode.value === "art") {
    art.value = sourceImg.value;
  } else {
    const card = warpQuad(
      sourceImg.value,
      quad.value,
      baseCanvas.value.width,
      baseCanvas.value.height,
    );
    art.value = artFromCard(card, geo.value, s);
  }
  schedule();
}

function setMode(next) {
  mode.value = next;
  Object.assign(s, { dx: 0, dy: 0, zoom: 1, rotate: 0 });
  rebuildArt();
}
function resetQuad() {
  quad.value = defaultQuad();
  rebuildArt();
}
function resetGroup(knobs, extra = []) {
  for (const knob of knobs) s[knob.key] = DEFAULTS[knob.key];
  for (const key of extra) s[key] = DEFAULTS[key];
  if (knobs === maskKnobs && mode.value === "card") rebuildArt();
}

let drag = null;
function dragStart(event) {
  if (!art.value || event.button > 0) return;
  event.currentTarget.setPointerCapture?.(event.pointerId);
  const rect = view.value.getBoundingClientRect();
  drag = {
    x: event.clientX,
    y: event.clientY,
    dx: s.dx,
    dy: s.dy,
    w: rect.width,
  };
  dragging.value = true;
}
function dragMove(event) {
  if (!drag) return;
  s.dx = drag.dx + (event.clientX - drag.x) / drag.w;
  s.dy = drag.dy + (event.clientY - drag.y) / drag.w;
}
function dragEnd() {
  drag = null;
  dragging.value = false;
}
function onWheel(event) {
  if (!art.value) return;
  const factor = event.deltaY < 0 ? 1.04 : 1 / 1.04;
  s.zoom = Math.min(4, Math.max(0.3, s.zoom * factor));
}

let handle = null;
function handleStart(i, event) {
  const box = sourceEl.value.getBoundingClientRect();
  handle = { i, box };
  window.addEventListener("pointermove", handleMove);
  window.addEventListener("pointerup", handleEnd, { once: true });
  event.preventDefault();
}
function handleMove(event) {
  if (!handle) return;
  const { box, i } = handle;
  const x = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  const y = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
  const next = quad.value.map((p) => [...p]);
  next[i] = [x, y];
  quad.value = next;
}
function handleEnd() {
  handle = null;
  window.removeEventListener("pointermove", handleMove);
  rebuildArt();
}
watch(
  () => [s.lineShift, s.bannerShift],
  () => {
    if (mode.value === "card") rebuildArt();
  },
);

function fileName(card) {
  const name = decodeURI(card.image)
    .split("/")
    .pop()
    .replace(/\.webp$/, "");
  return `${name}_alt.webp`;
}
function finalCanvas() {
  return compose(baseCanvas.value, art.value, geo.value, s, false);
}
function download() {
  finalCanvas().toBlob(
    (blob) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName(current.value);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    },
    "image/webp",
    0.93,
  );
}
const savedFlash = ref(false);
function saveLocal() {
  const card = current.value;
  const dataUrl = finalCanvas().toDataURL("image/webp", 0.9);
  const next = {
    ...saves.value,
    [keyOf(card)]: {
      name: `${props.heroes.find((h) => h.id === card.heroId)?.name || ""} · ${card.name}`,
      file: fileName(card),
      dataUrl,
      at: Date.now(),
      settings: { s: { ...s }, quad: quad.value, mode: mode.value },
    },
  };
  try {
    localStorage.setItem(STORE, JSON.stringify(next));
    saves.value = next;
    savedFlash.value = true;
    setTimeout(() => (savedFlash.value = false), 1500);
  } catch {
    savedFlash.value = false;
  }
}
function downloadSaved(item) {
  const link = document.createElement("a");
  link.href = item.dataUrl;
  link.download = item.file;
  link.click();
}
function removeSaved(item) {
  const next = { ...saves.value };
  delete next[item.key];
  saves.value = next;
  try {
    localStorage.setItem(STORE, JSON.stringify(next));
  } catch {
    return;
  }
}

watch(heroId, () => pick(props.cardsOf(heroId.value)[0]));
onMounted(() => {
  window.addEventListener("paste", onPaste);
  pick(props.cardsOf(heroId.value)[0]);
});
onBeforeUnmount(() => {
  window.removeEventListener("paste", onPaste);
  if (sourceUrl.value) URL.revokeObjectURL(sourceUrl.value);
});

const TEXT = {
  ua: {
    pickCard: "Оберіть карту, на яку ставите новий арт",
    dropTitle: "Перетягніть сюди картинку",
    dropHint: "або вставте з буфера (Ctrl+V), або оберіть файл",
    chooseFile: "Обрати файл",
    otherFile: "Інша картинка",
    showMask: "Показати межі",
    holdOriginal: "Утримуйте — оригінал",
    previewHint:
      "Тягніть арт мишкою або пальцем, колесо миші — масштаб. Плашка героя, кружок зі значенням і текст лишаються з оригінальної карти.",
    source: "Джерело",
    modeArt: "Чистий арт",
    modeCard: "Фото або скрін карти",
    modeArtHint: "Звичайна ілюстрація без рамки карти.",
    modeCardHint:
      "Картинка з усією картою: поставте 4 кути на кути карти, і з неї візьметься лише вікно з артом.",
    sourceFix: "Замазати плашку й кружок на джерелі",
    resetQuad: "Скинути кути",
    inset: "Обрізати краї джерела",
    position: "Положення",
    zoom: "Масштаб",
    dx: "Зсув ←→",
    dy: "Зсув ↑↓",
    rotate: "Поворот",
    flip: "Віддзеркалити",
    reset: "Скинути",
    color: "Колір і різкість",
    brightness: "Яскравість",
    contrast: "Контраст",
    saturate: "Насиченість",
    sharpen: "Різкість",
    mask: "Межі карти",
    maskHint:
      "Визначаються автоматично. Підправте, якщо арт залазить на плашку чи текст.",
    lineShift: "Низ арту",
    bannerShift: "Довжина плашки",
    bannerPad: "Запас біля плашки",
    circlePad: "Запас біля кружка",
    download: "Завантажити WebP",
    saveLocal: "Зберегти в браузері",
    saved: "Збережено ✓",
    downloadHint:
      "Готову картинку (500 px завширшки) надішліть Claude, щоб вона з'явилась у грі.",
    savedTitle: "Збережені альтернативні карти",
  },
  en: {
    pickCard: "Pick the card that gets the new art",
    dropTitle: "Drop an image here",
    dropHint: "or paste from the clipboard (Ctrl+V), or choose a file",
    chooseFile: "Choose file",
    otherFile: "Another image",
    showMask: "Show bounds",
    holdOriginal: "Hold — original",
    previewHint:
      "Drag the art with the mouse or finger, mouse wheel zooms. The hero ribbon, value circle and text stay from the original card.",
    source: "Source",
    modeArt: "Clean art",
    modeCard: "Photo or screenshot of a card",
    modeArtHint: "A plain illustration without the card frame.",
    modeCardHint:
      "An image with the whole card: put the 4 corners on the card corners and only the art window is taken.",
    sourceFix: "Paint over the source ribbon and circle",
    resetQuad: "Reset corners",
    inset: "Trim source edges",
    position: "Position",
    zoom: "Zoom",
    dx: "Shift ←→",
    dy: "Shift ↑↓",
    rotate: "Rotate",
    flip: "Mirror",
    reset: "Reset",
    color: "Color and sharpness",
    brightness: "Brightness",
    contrast: "Contrast",
    saturate: "Saturation",
    sharpen: "Sharpness",
    mask: "Card bounds",
    maskHint:
      "Found automatically. Adjust if the art covers the ribbon or the text.",
    lineShift: "Art bottom",
    bannerShift: "Ribbon length",
    bannerPad: "Ribbon margin",
    circlePad: "Circle margin",
    download: "Download WebP",
    saveLocal: "Save in browser",
    saved: "Saved ✓",
    downloadHint:
      "Send the finished image (500 px wide) to Claude to put it into the game.",
    savedTitle: "Saved alternative cards",
  },
};
const L = computed(() => TEXT[lang.value] || TEXT.ua);
</script>

<style scoped>
.aa-pickers {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-top: 8px;
}
.aa-hero {
  width: auto;
  min-width: 240px;
}
.aa-dim {
  margin: 6px 0 0;
  font-size: 13px;
  opacity: 0.7;
}
.aa-strip {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 12px 0;
}
.aa-thumb {
  position: relative;
  flex: none;
  width: 86px;
  padding: 0;
  background: none;
  border: 2px solid transparent;
  border-radius: 8px;
}
.aa-thumb img {
  display: block;
  width: 100%;
  border-radius: 6px;
}
.aa-thumb.on {
  border-color: #f0c050;
}
.aa-thumb.saved::after {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 10px;
  height: 10px;
  content: "";
  background: #4caf50;
  border-radius: 50%;
}
.aa-main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 22px;
  align-items: start;
}
.aa-preview {
  position: sticky;
  top: 70px;
}
.aa-stage {
  position: relative;
  max-width: 460px;
  margin: 0 auto;
  touch-action: none;
}
.aa-canvas {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 4.5% / 3.2%;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
}
.aa-canvas.grab {
  cursor: grab;
}
.aa-empty {
  position: absolute;
  inset: 4% 5% 40%;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 8px;
  padding: 16px;
  text-align: center;
  background: rgba(10, 13, 25, 0.82);
  border: 2px dashed rgba(240, 192, 80, 0.7);
  border-radius: 12px;
}
.aa-empty span {
  font-size: 13px;
  opacity: 0.8;
}
.aa-btn {
  display: inline-flex;
  align-items: center;
  padding: 7px 13px;
  font-size: 13px;
  font-weight: 700;
  color: #ece8e0;
  background: rgb(255 255 255 / 0.07);
  border: 1px solid rgb(255 255 255 / 0.16);
  border-radius: 9px;
  cursor: pointer;
}
.aa-btn:disabled {
  opacity: 0.45;
  cursor: default;
}
.aa-btn.gold {
  color: #1c1917;
  background: #f0c050;
  border-color: #f0c050;
}
.aa-btn.danger {
  color: #fecaca;
  border-color: rgb(248 113 113 / 0.5);
}
.aa-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 10px;
}
.aa-panels {
  display: grid;
  gap: 12px;
}
.aa-panel {
  padding: 12px 14px;
  background: rgb(255 255 255 / 0.05);
  border: 1px solid rgb(255 255 255 / 0.08);
  border-radius: 12px;
}
.aa-panel summary {
  font-weight: 700;
  cursor: pointer;
}
.aa-seg {
  display: flex;
  gap: 4px;
  margin-top: 10px;
  padding: 3px;
  background: rgb(0 0 0 / 0.3);
  border-radius: 9px;
}
.aa-seg button {
  flex: 1;
  padding: 7px 10px;
  font-size: 13px;
  font-weight: 700;
  color: #cbd5e1;
  background: none;
  border: 0;
  border-radius: 7px;
}
.aa-seg button.on {
  color: #1c1917;
  background: #f0c050;
}
.aa-source {
  position: relative;
  max-width: 360px;
  margin: 10px auto 0;
  user-select: none;
  touch-action: none;
}
.aa-source img {
  display: block;
  width: 100%;
  border-radius: 6px;
}
.aa-quad {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.aa-quad polygon {
  fill: rgb(240 192 80 / 0.12);
  stroke: #f0c050;
  stroke-width: 0.004;
}
.aa-handle {
  position: absolute;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin: -14px 0 0 -14px;
  font-size: 13px;
  color: #1c1917;
  background: #f0c050;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.5);
  cursor: grab;
  touch-action: none;
}
.aa-knob {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  margin-top: 8px;
  font-size: 13px;
}
.aa-knob input {
  grid-column: 1 / -1;
}
.aa-knob output {
  grid-row: 1;
  grid-column: 2;
  opacity: 0.7;
}
.aa-saves {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 10px;
  margin-top: 10px;
}
.aa-save {
  display: grid;
  gap: 4px;
  font-size: 11px;
}
.aa-save img {
  width: 100%;
  border-radius: 6px;
}
.aa-save-btns {
  display: flex;
  gap: 4px;
}
@media (max-width: 900px) {
  .aa-main {
    grid-template-columns: minmax(0, 1fr);
  }
  .aa-preview {
    position: static;
  }
}
</style>
