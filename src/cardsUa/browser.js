import { reactive } from "vue";
import { renderUaCard, UA_FONT_FILES } from "./render.js";
import { textsFor, layoutFor, cardKey } from "./texts.js";
import { buildAllCards } from "../packDraftData.js";

export const LOCAL_EDITS = "uaCardEdits";

const cache = reactive({});
const pending = new Map();
let fonts = null;
let counts = null;
let localEdits = null;
const images = new Map();

const base = () => import.meta.env?.BASE_URL || "/";

export function readLocalEdits() {
  if (localEdits) return localEdits;
  try {
    localEdits = JSON.parse(localStorage.getItem(LOCAL_EDITS) || "{}") || {};
  } catch {
    localEdits = {};
  }
  return localEdits;
}

export function writeLocalEdits(next) {
  localEdits = next;
  try {
    localStorage.setItem(LOCAL_EDITS, JSON.stringify(next));
  } catch {
    return;
  }
}

export function countOf(image) {
  if (!counts) {
    counts = {};
    for (const card of buildAllCards()) {
      const key = cardKey(card.image);
      counts[key] = (counts[key] || 0) + 1;
    }
  }
  return counts[cardKey(image)] || 0;
}

export function loadUaFonts() {
  if (fonts) return fonts;
  if (typeof FontFace === "undefined" || typeof document === "undefined") {
    fonts = Promise.resolve();
    return fonts;
  }
  fonts = Promise.all(
    UA_FONT_FILES.map(async ([family, file]) => {
      const face = new FontFace(family, `url(${base()}fonts/ua/${file}.woff2)`);
      await face.load();
      document.fonts.add(face);
    }),
  ).catch(() => {});
  return fonts;
}

function loadImage(src) {
  if (images.has(src)) return images.get(src);
  const job = new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  images.set(src, job);
  return job;
}

const makeCanvas = (w, h) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
};

export function hasUaCard(card) {
  return Boolean(card?.image && layoutFor(card.image));
}

export function uaBackground(image) {
  return cardKey(image).replace("images/cards/", "images/cards-ua/");
}

export async function renderUaCanvas(
  card,
  edits = readLocalEdits(),
  scale = 4,
) {
  const layout = layoutFor(card.image);
  if (!layout) return null;
  await loadUaFonts();
  const background = await loadImage(encodeURI(uaBackground(card.image)));
  const { texts, tune } = textsFor(card, edits, countOf(card.image));
  return renderUaCard({
    createCanvas: makeCanvas,
    background,
    layout,
    texts,
    tune,
    scale,
  });
}

async function produce(card) {
  const key = cardKey(card.image);
  try {
    const canvas = await renderUaCanvas(card);
    if (!canvas) return;
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.97),
    );
    if (!blob) return;
    if (cache[key]?.startsWith("blob:")) URL.revokeObjectURL(cache[key]);
    cache[key] = URL.createObjectURL(blob);
  } catch {
    cache[key] = "";
  } finally {
    pending.delete(key);
  }
}

let chain = Promise.resolve();

export function uaCardSrc(card, lang) {
  if (!card?.image) return card?.image;
  if (lang !== "ua" || !hasUaCard(card)) return card.image;
  const key = cardKey(card.image);
  const ready = cache[key];
  if (ready) return ready;
  if (ready === undefined && !pending.has(key)) {
    pending.set(key, true);
    chain = chain.then(() => produce(card));
  }
  return card.image;
}

export function refreshUaCard(card) {
  const key = cardKey(card.image);
  delete cache[key];
  pending.delete(key);
  localEdits = null;
}
