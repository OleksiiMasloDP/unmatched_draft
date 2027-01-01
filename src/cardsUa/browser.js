import { reactive } from "vue";
import { cardLang } from "./cardLang.js";
import { renderUaCard, UA_FONT_FILES, DP_FONTS } from "./render.js";
import { textsFor, layoutFor, cardKey, editFor } from "./texts.js";
import { buildAllCards } from "../packDraftData.js";
import { UA_ICONS, ICON_TOKENS, prepIcons } from "./icons.js";
import { cardLook } from "../battlepass/cosmetics.js";

export const LOCAL_EDITS = "uaCardEdits";

const ALT_ART = new Set([
  "Dracula/beastform",
  "Leonardo/spatial_awareness",
  "Krang/iq",
  "Robin Hood/a_hunters_eye",
  "Ciri/blink",
  "Donatello/quick_strike",
]);
export const altArtKeys = () => [...ALT_ART];
const cosmeticKey = (image) =>
  cardKey(image)
    .replace(/^.*images\/cards\//, "")
    .replace(/\.webp$/, "");
export const hasAltArt = (card) =>
  Boolean(card?.image && ALT_ART.has(cosmeticKey(card.image))) &&
  cardLook(card).includes("alt");
export const isHoloCard = (card) => cardLook(card).includes("holo");
const altSrc = (image) => String(image).replace(/\.webp(\?.*)?$/, "_alt.webp");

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

const dpLoaded = new Map();
export function loadDpFonts(indices = []) {
  if (typeof FontFace === "undefined" || typeof document === "undefined")
    return Promise.resolve();
  return Promise.all(
    indices.map((index) => {
      const entry = DP_FONTS[Math.round(index)];
      if (!entry?.file) return null;
      if (!dpLoaded.has(entry.family)) {
        const face = new FontFace(
          entry.family,
          `url(${base()}fonts/ua/dp/${entry.file}.woff2)`,
        );
        dpLoaded.set(
          entry.family,
          face
            .load()
            .then(() => document.fonts.add(face))
            .catch(() => {}),
        );
      }
      return dpLoaded.get(entry.family);
    }),
  );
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

function manualReady(card) {
  if (!layoutFor(card.image)?.manual) return true;
  const edit = editFor(card.image, readLocalEdits());
  return Array.isArray(edit.patches) && edit.patches.length > 0;
}

export const UA_OFF = ["deadpool"];

export function hasUaCard(card) {
  if (UA_OFF.includes(card?.heroId)) return false;
  return Boolean(card?.image && layoutFor(card.image));
}

export function uaBackground(image) {
  return cardKey(image).replace("images/cards/", "images/cards-ua/");
}

function sampleFill(data, w, x, y, rw, rh) {
  const px = [];
  for (let j = y; j < y + rh; j++)
    for (let i = x; i < x + rw; i++) {
      const o = (j * w + i) * 4;
      px.push([data[o], data[o + 1], data[o + 2]]);
    }
  if (!px.length) return "#000";
  px.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  const dark = px.slice(0, Math.max(1, Math.round(px.length * 0.4)));
  const mid = (k) =>
    dark.map((p) => p[k]).sort((a, b) => a - b)[dark.length >> 1];
  return `rgb(${mid(0)},${mid(1)},${mid(2)})`;
}

function healPatch(ctx, w, h, poly, x, y, rw, rh, t) {
  const mask = makeCanvas(rw, rh);
  const mctx = mask.getContext("2d", { willReadFrequently: true });
  mctx.fillStyle = "#fff";
  mctx.beginPath();
  poly.forEach(([px, py], i) =>
    i
      ? mctx.lineTo(px * w - x, py * h - y)
      : mctx.moveTo(px * w - x, py * h - y),
  );
  mctx.closePath();
  mctx.fill();
  const inside = mctx.getImageData(0, 0, rw, rh).data;
  const img = ctx.getImageData(x, y, rw, rh);
  const d = img.data;
  const n = rw * rh;
  const ins = new Uint8Array(n);
  const cols = [[], [], []];
  for (let i = 0; i < n; i++) {
    if (inside[i * 4 + 3] < 128) continue;
    ins[i] = 1;
    for (let k = 0; k < 3; k++) cols[k].push(d[i * 4 + k]);
  }
  if (!cols[0].length) return;
  const med = cols.map((c) => c.sort((a, b) => a - b)[c.length >> 1]);
  const ink = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!ins[i]) continue;
    const dr = d[i * 4] - med[0];
    const dg = d[i * 4 + 1] - med[1];
    const db = d[i * 4 + 2] - med[2];
    if (Math.sqrt(dr * dr + dg * dg + db * db) > t) ink[i] = 1;
  }
  const hole = new Uint8Array(n);
  for (let j = 0; j < rh; j++)
    for (let i = 0; i < rw; i++) {
      const o = j * rw + i;
      if (!ins[o]) continue;
      let hit = 0;
      for (let dy = -1; dy <= 1 && !hit; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const a = i + dx;
          const b = j + dy;
          if (a >= 0 && b >= 0 && a < rw && b < rh && ink[b * rw + a]) {
            hit = 1;
            break;
          }
        }
      hole[o] = hit;
    }
  let left = hole.reduce((s, v) => s + v, 0);
  for (let pass = 0; left > 0 && pass < 400; pass++) {
    const done = [];
    for (let j = 0; j < rh; j++)
      for (let i = 0; i < rw; i++) {
        const o = j * rw + i;
        if (!hole[o]) continue;
        let r = 0;
        let g = 0;
        let b = 0;
        let c = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const a = i + dx;
            const e = j + dy;
            if (a < 0 || e < 0 || a >= rw || e >= rh) continue;
            const q = e * rw + a;
            if (hole[q]) continue;
            r += d[q * 4];
            g += d[q * 4 + 1];
            b += d[q * 4 + 2];
            c++;
          }
        if (c >= (pass < 200 ? 2 : 1)) done.push([o, r / c, g / c, b / c]);
      }
    for (const [o, r, g, b] of done) {
      d[o * 4] = r;
      d[o * 4 + 1] = g;
      d[o * 4 + 2] = b;
      hole[o] = 0;
    }
    left -= done.length;
  }
  ctx.putImageData(img, x, y);
}

export async function patchBackground(card, background, patches) {
  if (!patches?.length) return background;
  const w = background.naturalWidth || background.width;
  const h = background.naturalHeight || background.height;
  const out = makeCanvas(w, h);
  const ctx = out.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(background, 0, 0);
  const base = ctx.getImageData(0, 0, w, h).data;
  let original = null;
  for (const patch of patches) {
    const poly =
      Array.isArray(patch?.p) && patch.p.length >= 3 ? patch.p : null;
    const r = poly
      ? (() => {
          const xs = poly.map((q) => q[0]);
          const ys = poly.map((q) => q[1]);
          const x0 = Math.min(...xs);
          const y0 = Math.min(...ys);
          return [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0];
        })()
      : patch?.r;
    if (!Array.isArray(r) || r.length !== 4) continue;
    const x = Math.max(0, Math.floor(r[0] * w));
    const y = Math.max(0, Math.floor(r[1] * h));
    const rw = Math.min(w - x, Math.ceil(r[2] * w) + 1);
    const rh = Math.min(h - y, Math.ceil(r[3] * h) + 1);
    if (rw < 1 || rh < 1) continue;
    if (patch.m === "heal") {
      const shape = poly || [
        [r[0], r[1]],
        [r[0] + r[2], r[1]],
        [r[0] + r[2], r[1] + r[3]],
        [r[0], r[1] + r[3]],
      ];
      healPatch(ctx, w, h, shape, x, y, rw, rh, patch.t || 60);
      continue;
    }
    ctx.save();
    if (poly) {
      ctx.beginPath();
      poly.forEach(([px, py], i) =>
        i ? ctx.lineTo(px * w, py * h) : ctx.moveTo(px * w, py * h),
      );
      ctx.closePath();
      ctx.clip();
    }
    if (patch.m === "restore") {
      if (!original) original = await loadImage(card.image).catch(() => null);
      if (original) {
        const sx = (original.naturalWidth || original.width) / w;
        const sy = (original.naturalHeight || original.height) / h;
        ctx.drawImage(original, x * sx, y * sy, rw * sx, rh * sy, x, y, rw, rh);
      }
    } else {
      ctx.fillStyle = Array.isArray(patch.c)
        ? `rgb(${patch.c.join(",")})`
        : sampleFill(base, w, x, y, rw, rh);
      ctx.fillRect(x, y, rw, rh);
    }
    ctx.restore();
  }
  return out;
}

async function iconsFor(text) {
  const out = {};
  const ids = ICON_TOKENS.filter(([re]) => {
    re.lastIndex = 0;
    return re.test(prepIcons(text));
  }).map(([, id]) => id);
  await Promise.all(
    [...new Set(ids)].map(async (id) => {
      try {
        out[id] = await loadImage(encodeURI(`${base()}${UA_ICONS[id].src}`));
      } catch {
        out[id] = null;
      }
    }),
  );
  return out;
}

export async function renderUaCanvas(
  card,
  edits = readLocalEdits(),
  scale = 4,
) {
  const layout = layoutFor(card.image);
  if (!layout) return null;
  await loadUaFonts();
  const plain = await loadImage(encodeURI(uaBackground(card.image)));
  const { texts, tune, patches } = textsFor(card, edits, countOf(card.image));
  if (tune.dpOn >= 0.5)
    await loadDpFonts([tune.dpTitleFont ?? 1, tune.dpBodyFont ?? 1]);
  const background = await patchBackground(card, plain, patches);
  const icons = await iconsFor(texts.body);
  return renderUaCard({
    createCanvas: makeCanvas,
    background,
    layout,
    texts,
    tune,
    scale,
    icons,
  });
}

async function withAltArt(card, canvas) {
  try {
    const [alt, plain] = await Promise.all([
      loadImage(altSrc(card.image)),
      loadImage(card.image),
    ]);
    const { detectGeometry, drawScaled, overlayAltArt } =
      await import("./altArt.js");
    const W = alt.naturalWidth;
    const H = alt.naturalHeight;
    const geo = detectGeometry(drawScaled(plain, W));
    const out = makeCanvas(W, H);
    const ctx = out.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, 0, W, H);
    overlayAltArt(ctx, alt, W, H, geo);
    return out;
  } catch {
    return canvas;
  }
}

async function produce(card, alt) {
  const key = cardKey(card.image) + (alt ? "#alt" : "");
  try {
    let canvas = await renderUaCanvas(card);
    if (!canvas) return;
    if (alt) canvas = await withAltArt(card, canvas);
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

const BLANK = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="398" height="556"><rect width="398" height="556" rx="24" fill="#131a2a"/></svg>')}`;

const urgent = new Map();
const later = new Map();
let working = false;

const keyOf = (card, alt) => cardKey(card.image) + (alt ? "#alt" : "");

async function work() {
  if (working) return;
  working = true;
  while (urgent.size || later.size) {
    const queue = urgent.size ? urgent : later;
    const [key, job] = queue.entries().next().value;
    queue.delete(key);
    pending.set(key, true);
    await produce(job.card, job.alt);
    await new Promise((resolve) => setTimeout(resolve));
  }
  working = false;
}

function enqueue(card, alt, now) {
  const key = keyOf(card, alt);
  if (cache[key] !== undefined || pending.has(key) || urgent.has(key)) return;
  if (now) {
    later.delete(key);
    urgent.set(key, { card, alt });
  } else later.set(key, { card, alt });
  queueMicrotask(work);
}

const wantsUa = (card, uiLang, force) =>
  (force || cardLang.value === "auto" ? uiLang : cardLang.value) === "ua" &&
  hasUaCard(card) &&
  manualReady(card);

function placeholder(card, alt) {
  if (
    alt ||
    textsFor(card, readLocalEdits(), countOf(card.image)).patches?.length
  )
    return BLANK;
  return `${base()}${encodeURI(uaBackground(card.image))}`;
}

export function uaCardSrc(card, uiLang, force = false) {
  if (!card?.image) return card?.image;
  if (!wantsUa(card, uiLang, force))
    return hasAltArt(card) ? altSrc(card.image) : card.image;
  const alt = hasAltArt(card);
  const key = keyOf(card, alt);
  const ready = cache[key];
  if (ready) return ready;
  if (ready === "") return card.image;
  enqueue(card, alt, true);
  return placeholder(card, alt);
}

export function warmUaCards(heroIds, uiLang) {
  for (const card of buildAllCards())
    if (heroIds.includes(card.heroId) && wantsUa(card, uiLang))
      enqueue(card, hasAltArt(card), false);
}

export function refreshUaCard(card) {
  const key = cardKey(card.image);
  for (const k of [key, `${key}#alt`]) {
    delete cache[k];
    pending.delete(k);
    urgent.delete(k);
    later.delete(k);
  }
  localEdits = null;
}
