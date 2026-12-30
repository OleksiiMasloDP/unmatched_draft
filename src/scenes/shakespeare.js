import { HAND } from "./comic.js";
import {
  TAU,
  clamp,
  easeBoth,
  easeIn,
  easeOut,
  gate,
  glow,
  layer,
  mix,
  place,
  rnd,
  seg,
} from "./draw.js";

const INK = "#2a1608";
const GILT = "232,184,92";
const WARM = "255,214,140";
const SHEET = "#f2e2bd";
const SHADE = "#d9c091";
const EDGE = "#8a5a2b";

const WRITE_FROM = 950;
const WRITE_SPAN = 2800;

const phraseOf = (s) => {
  const parts = (s.phrase || []).filter((item) => item.text);
  return parts.length ? parts : [{ text: "…", n: 10 }];
};

const lineText = (parts) =>
  parts
    .map((part, i) => {
      const text = part.text.replace(/\s*\|\s*/g, " ").trim();
      const last = i === parts.length - 1;
      if (last) return /[.!?…]$/.test(text) ? text : `${text}!`;
      return /[,.!?…]$/.test(text) ? text : `${text},`;
    })
    .join(" ");

const fitFont = (g, text, size, room) => {
  let px = size;
  g.font = `${px}px ${HAND}, "Segoe Print", cursive`;
  while (g.measureText(text).width > room && px > size * 0.45) {
    px *= 0.95;
    g.font = `${px}px ${HAND}, "Segoe Print", cursive`;
  }
  return px;
};

const quill = (g, x, y, size, sway) =>
  place(g, x, y, -0.95 + sway, size, () => {
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(10, -30, 34, -86, 30, -132);
    g.bezierCurveTo(16, -98, 2, -54, 0, 0);
    g.fillStyle = "#fbf6ea";
    g.fill();
    g.strokeStyle = "rgba(120,96,70,0.55)";
    g.lineWidth = 1.6;
    g.stroke();
    g.beginPath();
    g.moveTo(1, -4);
    g.quadraticCurveTo(14, -60, 29, -128);
    g.strokeStyle = "rgba(90,70,50,0.6)";
    g.lineWidth = 1.2;
    g.stroke();
    for (let i = 0; i < 9; i++) {
      const k = 0.18 + i * 0.085;
      g.beginPath();
      g.moveTo(4 + 22 * k, -12 - 110 * k);
      g.lineTo(-6 + 24 * k, -2 - 104 * k);
      g.strokeStyle = "rgba(150,128,100,0.35)";
      g.lineWidth = 0.9;
      g.stroke();
    }
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(2, -9);
    g.strokeStyle = INK;
    g.lineWidth = 2.2;
    g.stroke();
  });

const scroll = (g, cx, cy, w, h, open) => {
  const half = (w / 2) * open;
  const left = cx - half;
  const right = cx + half;
  const wave = h * 0.06;
  g.beginPath();
  g.moveTo(left, cy - h / 2);
  g.bezierCurveTo(
    mix(left, right, 0.33),
    cy - h / 2 - wave,
    mix(left, right, 0.66),
    cy - h / 2 + wave,
    right,
    cy - h / 2,
  );
  g.lineTo(right, cy + h / 2);
  g.bezierCurveTo(
    mix(left, right, 0.66),
    cy + h / 2 + wave,
    mix(left, right, 0.33),
    cy + h / 2 - wave,
    left,
    cy + h / 2,
  );
  g.closePath();
  const fill = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  fill.addColorStop(0, SHADE);
  fill.addColorStop(0.18, SHEET);
  fill.addColorStop(0.82, SHEET);
  fill.addColorStop(1, SHADE);
  g.save();
  g.shadowColor = "rgba(0,0,0,0.45)";
  g.shadowBlur = h * 0.35;
  g.shadowOffsetY = h * 0.08;
  g.fillStyle = fill;
  g.fill();
  g.restore();
  g.strokeStyle = "rgba(138,90,43,0.55)";
  g.lineWidth = Math.max(1.5, h * 0.025);
  g.stroke();
  for (const [x, dir] of [
    [left, -1],
    [right, 1],
  ]) {
    const r = h * 0.16;
    const rod = g.createLinearGradient(x - r, 0, x + r, 0);
    rod.addColorStop(0, "#5a3417");
    rod.addColorStop(0.5, "#c08a4c");
    rod.addColorStop(1, "#5a3417");
    g.fillStyle = rod;
    g.beginPath();
    g.ellipse(x, cy, r, h / 2 + r * 0.5, 0, 0, TAU);
    g.fill();
    g.fillStyle = EDGE;
    for (const end of [-1, 1]) {
      g.beginPath();
      g.arc(
        x + dir * r * 0.15,
        cy + end * (h / 2 + r * 0.55),
        r * 0.62,
        0,
        TAU,
      );
      g.fill();
    }
  }
};

const syllableDots = (g, x0, x1, y, total, lit, r) => {
  for (let i = 0; i < total; i++) {
    const x = mix(x0, x1, total === 1 ? 0.5 : i / (total - 1));
    const on = clamp(lit - i);
    const stress = i % 2 === 1;
    g.beginPath();
    g.arc(x, y, r * (stress ? 1.25 : 0.85), 0, TAU);
    g.fillStyle =
      on > 0 ? `rgba(160,104,34,${0.35 + on * 0.6})` : "rgba(120,90,60,0.18)";
    g.fill();
    if (on > 0.5) glow(g, x, y, r * 4, GILT, 0.5 * on);
  }
};

const line = (g, s, t) => {
  const { me } = s;
  const W = s.width;
  const H = s.height;
  const parts = phraseOf(s);
  const text = lineText(parts);
  const total = parts.reduce((sum, part) => sum + (part.n || 0), 0) || 10;
  const each = Math.min(800, WRITE_SPAN / parts.length);
  const writeEnd = WRITE_FROM + parts.length * each;
  const shineAt = writeEnd + 150;
  const fadeAt = shineAt + 1500;

  const w = Math.min(W * 0.82, W - 40);
  const h = Math.max(H * 0.17, 100);
  const cx = W / 2;
  const above = me.y > H * 0.5;
  const ch = Math.min(H * 0.32, (w / parts.length / 1.1) * (348 / 249));
  const cw = (ch * 249) / 348;
  const block = ch + h * 0.35 + h;
  const mid = clamp(
    above ? H * 0.34 : H * 0.64,
    block / 2 + 10,
    H - block / 2 - 10,
  );
  const cardsY = mid - block / 2 + ch / 2;
  const cy = mid + block / 2 - h / 2;

  const veil = gate(t, 0, 260, fadeAt + 200, s.ms);
  layer(g, veil * 0.55, () => {
    const dim = g.createRadialGradient(cx, cy, h * 0.4, cx, cy, W * 0.75);
    dim.addColorStop(0, "rgba(10,6,2,0.1)");
    dim.addColorStop(1, "rgba(10,6,2,0.85)");
    g.fillStyle = dim;
    g.fillRect(0, 0, W, H);
  });

  const speak = gate(t, 80, 300, writeEnd, writeEnd + 300);
  layer(g, speak, () => {
    for (let i = 0; i < 3; i++) {
      const k = (t / 900 + i / 3) % 1;
      const r = mix(me.r * 1.1, me.r * 2.4, easeOut(k));
      g.beginPath();
      g.arc(
        me.x,
        me.y,
        r,
        above ? Math.PI * 1.15 : Math.PI * 0.15,
        above ? Math.PI * 1.85 : Math.PI * 0.85,
      );
      g.strokeStyle = `rgba(${WARM},${0.55 * (1 - k)})`;
      g.lineWidth = 3;
      g.stroke();
    }
    glow(g, me.x, me.y, me.r * 2.2, GILT, 0.35 + 0.15 * Math.sin(t / 120));
  });

  cards(g, s, t, parts, { cw, ch, cx, cardsY, each, writeEnd, fadeAt });

  const open =
    easeBoth(seg(t, 120, 520)) * (1 - easeIn(seg(t, fadeAt, fadeAt + 380)));
  if (open <= 0.01) return dust(g, s, t, cx, cy, w, h, fadeAt);
  scroll(g, cx, cy, w, h, open);

  const room = w * open - h * 0.9;
  const px = fitFont(g, text, h * 0.4, w - h * 1.1);
  g.font = `${px}px ${HAND}, "Segoe Print", cursive`;
  g.textBaseline = "alphabetic";
  const full = g.measureText(text).width;
  const startX = cx - full / 2;
  const baseY = cy + px * 0.22;

  let reveal = 0;
  const spans = [];
  let acc = "";
  parts.forEach((part, i) => {
    const before = g.measureText(acc).width;
    const piece = lineText(parts.slice(0, i + 1));
    acc = piece + " ";
    const after = g.measureText(piece).width;
    const k = easeOut(
      seg(t, WRITE_FROM + i * each, WRITE_FROM + (i + 1) * each - 40),
    );
    spans.push({ before, after, k });
    if (k > 0) reveal = mix(before, after, k);
  });

  g.save();
  g.beginPath();
  g.rect(cx - room / 2, cy - h / 2, room, h);
  g.clip();

  g.save();
  g.beginPath();
  g.rect(startX - 4, cy - h / 2, reveal + 4, h);
  g.clip();
  g.fillStyle = INK;
  g.fillText(text, startX, baseY);
  const shine = seg(t, shineAt, shineAt + 700);
  if (shine > 0 && shine < 1) {
    const sx = mix(startX - full * 0.2, startX + full * 1.2, easeBoth(shine));
    const band = g.createLinearGradient(
      sx - full * 0.12,
      0,
      sx + full * 0.12,
      0,
    );
    band.addColorStop(0, "rgba(255,226,150,0)");
    band.addColorStop(0.5, "rgba(255,226,150,0.95)");
    band.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = band;
    g.fillText(text, startX, baseY);
  }
  g.restore();

  const swash = easeOut(seg(t, shineAt - 60, shineAt + 520));
  if (swash > 0) {
    const y = baseY + px * 0.32;
    const x0 = startX + full * 0.08;
    const x1 = startX + full * 0.92;
    g.save();
    g.beginPath();
    g.rect(x0 - px, y - px, (x1 - x0 + px * 2) * swash, px * 2);
    g.clip();
    g.beginPath();
    g.moveTo(x0, y + px * 0.08);
    g.bezierCurveTo(
      mix(x0, x1, 0.3),
      y - px * 0.16,
      mix(x0, x1, 0.6),
      y + px * 0.22,
      x1,
      y - px * 0.04,
    );
    g.quadraticCurveTo(
      x1 + px * 0.35,
      y - px * 0.2,
      x1 + px * 0.12,
      y - px * 0.36,
    );
    g.strokeStyle = "rgba(122,70,20,0.85)";
    g.lineWidth = Math.max(1.5, px * 0.06);
    g.lineCap = "round";
    g.stroke();
    g.restore();
  }

  let lit = 0;
  parts.forEach((part, i) => (lit += (part.n || 0) * spans[i].k));
  syllableDots(
    g,
    startX + px * 0.2,
    startX + full - px * 0.2,
    cy + h * 0.33,
    total,
    lit,
    Math.max(2, h * 0.03),
  );
  g.restore();

  const writing = t >= WRITE_FROM && t < writeEnd;
  if (writing) {
    const tipX = startX + reveal;
    const bob = Math.sin(t / 45) * px * 0.12;
    const tipY = baseY - px * 0.25 + bob;
    glow(g, tipX, tipY, px * 0.9, WARM, 0.75);
    many(6, (i) => {
      const life = ((t + i * 97) % 520) / 520;
      const x = tipX - life * px * (0.4 + rnd(i) * 1.2);
      const y = tipY - life * px * (1.2 + rnd(i + 9) * 1.4);
      glow(g, x, y, px * 0.22 * (1 - life), GILT, 0.9 * (1 - life));
    });
    quill(g, tipX, tipY, px / 40, Math.sin(t / 70) * 0.08);
  }

  const done = gate(t, shineAt, shineAt + 200, fadeAt, fadeAt + 300);
  layer(g, done, () => {
    many(14, (i) => {
      const life = ((t - shineAt) / 1100 + rnd(i)) % 1;
      const x = mix(startX, startX + full, rnd(i + 31));
      const y = cy - h / 2 - life * h * 1.3;
      glow(g, x, y, h * 0.06 * (1 - life), GILT, 0.8 * (1 - life));
    });
  });

  dust(g, s, t, cx, cy, w, h, fadeAt);
};

const cards = (g, s, t, parts, o) => {
  const { me } = s;
  const gap = o.cw * 0.1;
  const row = parts.length * o.cw + (parts.length - 1) * gap;
  parts.forEach((part, i) => {
    const start = WRITE_FROM + i * o.each - 420;
    const fly = easeOut(seg(t, start, start + 460));
    if (fly <= 0) return;
    const back = easeIn(seg(t, o.fadeAt + i * 60, o.fadeAt + i * 60 + 520));
    if (back >= 1) return;
    const sx = o.cx - row / 2 + o.cw / 2 + i * (o.cw + gap);
    const sy = o.cardsY;
    const tilt = (i - (parts.length - 1) / 2) * 0.05;
    let x = mix(me.x, sx, fly);
    let y = mix(me.y, sy, fly) - Math.sin(Math.PI * fly) * o.ch * 0.35;
    x = mix(x, me.x, back);
    y = mix(y, me.y, back);
    const scale = mix(0.25, 1, fly) * mix(1, 0.15, back);
    const writing = seg(
      t,
      WRITE_FROM + i * o.each,
      WRITE_FROM + (i + 1) * o.each,
    );
    const lift = writing > 0 && writing < 1 ? Math.sin(Math.PI * writing) : 0;
    const settled = seg(t, WRITE_FROM + (i + 1) * o.each, o.writeEnd + 400);
    place(
      g,
      x,
      y - lift * o.ch * 0.06,
      mix(-0.5, tilt, fly),
      scale * (1 + lift * 0.08),
      () => {
        if (lift > 0) glow(g, 0, 0, o.ch * 0.85, WARM, 0.55 * lift);
        if (settled > 0) glow(g, 0, 0, o.ch * 0.7, GILT, 0.18 * settled);
        const r = o.cw * 0.06;
        g.save();
        g.shadowColor = "rgba(0,0,0,0.55)";
        g.shadowBlur = o.ch * 0.12;
        g.shadowOffsetY = o.ch * 0.04;
        g.beginPath();
        g.roundRect(-o.cw / 2, -o.ch / 2, o.cw, o.ch, r);
        g.fillStyle = "#1b120a";
        g.fill();
        g.restore();
        g.save();
        g.beginPath();
        g.roundRect(-o.cw / 2, -o.ch / 2, o.cw, o.ch, r);
        g.clip();
        const image = part.image;
        if (image?.complete && image.naturalWidth)
          g.drawImage(image, -o.cw / 2, -o.ch / 2, o.cw, o.ch);
        g.restore();
        g.beginPath();
        g.roundRect(-o.cw / 2, -o.ch / 2, o.cw, o.ch, r);
        g.strokeStyle = `rgba(${GILT},${0.5 + 0.5 * lift})`;
        g.lineWidth = Math.max(1.5, o.cw * 0.02);
        g.stroke();
      },
    );
  });
};

const many = (count, each) => {
  for (let i = 0; i < count; i++) each(i);
};

const dust = (g, s, t, cx, cy, w, h, fadeAt) => {
  const k = seg(t, fadeAt, s.ms);
  if (k <= 0 || k >= 1) return;
  const { me } = s;
  many(36, (i) => {
    const delay = rnd(i) * 0.35;
    const u = clamp((k - delay) / (1 - delay));
    if (u <= 0 || u >= 1) return;
    const sx = cx + (rnd(i + 5) - 0.5) * w * 0.9;
    const sy = cy + (rnd(i + 11) - 0.5) * h * 0.6;
    const e = easeIn(u);
    const x = mix(sx, me.x, e) + Math.sin(u * 6 + i) * h * 0.15 * (1 - u);
    const y = mix(sy, me.y, e);
    glow(g, x, y, h * 0.07 * (1 - u * 0.6), GILT, 0.9 * (1 - u * 0.4));
  });
  glow(g, me.x, me.y, me.r * 2.8, WARM, 0.5 * Math.sin(Math.PI * k));
};

export const shakespeareScenes = {
  "shakespeare/line": { ms: 6400, draw: line },
};
