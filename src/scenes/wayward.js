import { HAND } from "./comic.js";
import {
  TAU,
  clamp,
  easeBack,
  easeBoth,
  easeIn,
  easeOut,
  gate,
  glow,
  layer,
  mix,
  place,
  puff,
  ring,
  rnd,
  seg,
  sparks,
} from "./draw.js";

const HUES = {
  brew: "120,232,120",
  stir: "110,190,255",
  curse: "196,110,255",
  haste: "255,170,70",
};
const MURK = [92, 120, 70];
const FIRE = "255,140,40";
const DROP_FROM = 1000;
const DROP_GAP = 620;
const DROP_FLY = 760;

const seq = (seed) => {
  let i = 0;
  return () => rnd(seed * 97 + i++);
};
const rgb = (text) => text.split(",").map(Number);
const blend = (a, b, k) =>
  a.map((value, i) => Math.round(mix(value, b[i], k))).join(",");

const spot = (s) => {
  const mine = (s.fighters || []).filter((unit) => unit.owner === s.me.owner);
  const sisters = mine.length ? mine : [s.me];
  const cx = sisters.reduce((sum, unit) => sum + unit.x, 0) / sisters.length;
  const cy = sisters.reduce((sum, unit) => sum + unit.y, 0) / sisters.length;
  const size = Math.max(70, Math.min(s.width, s.height) * 0.17);
  const far = Math.max(
    ...sisters.map((unit) => Math.hypot(unit.x - cx, unit.y - cy)),
  );
  const lift = far < size ? size * 1.2 : 0;
  const px = mix(cx, s.width / 2, 0.3);
  const py = mix(cy - lift, s.height / 2, 0.3);
  return {
    sisters,
    size,
    x: clamp(px, size * 1.4, s.width - size * 1.4),
    y: clamp(py, size * 2.2, s.height - size * 0.9),
  };
};

const flames = (g, x, y, w, t, power) => {
  for (let i = 0; i < 7; i++) {
    const k = (i / 6 - 0.5) * 2;
    const flick = 0.75 + 0.25 * Math.sin(t / 70 + i * 1.7);
    const h = w * 0.42 * flick * (1 - Math.abs(k) * 0.45) * power;
    const fx = x + k * w * 0.36;
    g.beginPath();
    g.moveTo(fx - w * 0.07, y);
    g.quadraticCurveTo(
      fx - w * 0.05,
      y - h * 0.6,
      fx + Math.sin(t / 90 + i) * w * 0.03,
      y - h,
    );
    g.quadraticCurveTo(fx + w * 0.05, y - h * 0.6, fx + w * 0.07, y);
    g.closePath();
    const fill = g.createLinearGradient(0, y, 0, y - h);
    fill.addColorStop(0, "rgba(255,230,150,0.95)");
    fill.addColorStop(0.5, `rgba(${FIRE},0.85)`);
    fill.addColorStop(1, "rgba(200,40,10,0)");
    g.fillStyle = fill;
    g.fill();
  }
  glow(g, x, y - w * 0.1, w * 0.7, FIRE, 0.45 * power);
};

const pot = (g, size, t, liquid, boil, seed) => {
  const w = size;
  const rimY = -w * 0.28;
  g.fillStyle = "#15110f";
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(side * w * 0.34, w * 0.2);
    g.lineTo(side * w * 0.46, w * 0.5);
    g.lineTo(side * w * 0.36, w * 0.5);
    g.lineTo(side * w * 0.26, w * 0.26);
    g.fill();
  }
  const body = g.createRadialGradient(
    -w * 0.2,
    -w * 0.1,
    w * 0.05,
    0,
    0,
    w * 0.62,
  );
  body.addColorStop(0, "#5b5550");
  body.addColorStop(0.55, "#2a2522");
  body.addColorStop(1, "#0d0a09");
  g.beginPath();
  g.ellipse(0, rimY, w * 0.5, w * 0.13, 0, Math.PI, 0, true);
  g.bezierCurveTo(w * 0.62, w * 0.05, w * 0.5, w * 0.36, 0, w * 0.38);
  g.bezierCurveTo(-w * 0.5, w * 0.36, -w * 0.62, w * 0.05, -w * 0.5, rimY);
  g.fillStyle = body;
  g.fill();
  g.strokeStyle = "rgba(255,255,255,0.08)";
  g.lineWidth = w * 0.02;
  g.beginPath();
  g.ellipse(0, w * 0.02, w * 0.5, w * 0.12, 0, 0.2, Math.PI - 0.2);
  g.stroke();
  g.beginPath();
  g.ellipse(0, rimY, w * 0.5, w * 0.13, 0, 0, TAU);
  g.fillStyle = "#0c0908";
  g.fill();
  g.save();
  g.beginPath();
  g.ellipse(0, rimY + w * 0.015, w * 0.45, w * 0.105, 0, 0, TAU);
  g.clip();
  const surf = g.createRadialGradient(0, rimY, w * 0.02, 0, rimY, w * 0.46);
  surf.addColorStop(0, `rgba(${liquid},1)`);
  surf.addColorStop(1, `rgba(${blend(rgb(liquid), [10, 20, 10], 0.55)},1)`);
  g.fillStyle = surf;
  g.fillRect(-w * 0.5, rimY - w * 0.15, w, w * 0.3);
  const rand = seq(seed);
  const count = 4 + Math.round(boil * 10);
  for (let i = 0; i < count; i++) {
    const speed = 380 + rand() * 420;
    const k = ((t + rand() * speed) / speed) % 1;
    const bx = (rand() - 0.5) * w * 0.8;
    const by = rimY + (rand() - 0.5) * w * 0.14;
    const br =
      w * (0.025 + rand() * 0.04) * Math.sin(Math.PI * k) * (0.5 + boil);
    if (br <= 0.3) continue;
    g.beginPath();
    g.arc(bx, by, br, 0, TAU);
    g.fillStyle = `rgba(${blend(rgb(liquid), [255, 255, 255], 0.35)},0.9)`;
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.5)";
    g.lineWidth = Math.max(1, w * 0.006);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = "#3d3632";
  g.lineWidth = w * 0.045;
  g.beginPath();
  g.ellipse(0, rimY, w * 0.5, w * 0.13, 0, 0, TAU);
  g.stroke();
  glow(g, 0, rimY, w * 0.6, liquid, 0.25 + 0.35 * boil);
};

const runes = (g, x, y, r, t, hue, alpha) =>
  layer(
    g,
    alpha,
    () => {
      g.save();
      g.translate(x, y);
      g.scale(1, 0.42);
      g.rotate(t / 2400);
      g.strokeStyle = `rgba(${hue},0.75)`;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(0, 0, r * 0.84, 0, TAU);
      g.stroke();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        const b = a + TAU / 3;
        g.beginPath();
        g.moveTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
        g.lineTo(
          Math.cos(b + TAU / 6) * r * 0.84,
          Math.sin(b + TAU / 6) * r * 0.84,
        );
        g.stroke();
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        g.save();
        g.rotate(a);
        g.translate(r * 0.92, 0);
        g.beginPath();
        g.moveTo(-4, -5);
        g.lineTo(4, 0);
        g.lineTo(-4, 5);
        if (i % 2) g.lineTo(-4, -5);
        g.stroke();
        g.restore();
      }
      g.restore();
    },
    true,
  );

const stream = (g, from, to, t, hue, alpha, seed) => {
  const rand = seq(seed);
  for (let i = 0; i < 14; i++) {
    const k = (t / 900 + i / 14 + rand() * 0.05) % 1;
    const sway = Math.sin(k * Math.PI) * 40 * (rand() - 0.5);
    const x = mix(from.x, to.x, k) + sway;
    const y = mix(from.y, to.y, k) - Math.sin(k * Math.PI) * 60;
    glow(g, x, y, 10 + 6 * Math.sin(k * Math.PI), hue, alpha * (1 - k * 0.6));
  }
};

const icon = (g, image, x, y, r, turn) =>
  place(g, x, y, turn, 1, () => {
    g.save();
    g.shadowColor = "rgba(0,0,0,0.6)";
    g.shadowBlur = r * 0.5;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fillStyle = "#1a1410";
    g.fill();
    g.restore();
    g.save();
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.clip();
    if (image?.complete && image.naturalWidth)
      g.drawImage(image, -r, -r, r * 2, r * 2);
    g.restore();
  });

const title = (g, text, x, y, size, hue, k, fade) => {
  if (!text || k <= 0) return;
  const pop = easeBack(clamp(k));
  layer(g, fade, () =>
    place(g, x, y, Math.sin(k * 6) * 0.02, mix(0.4, 1, pop), () => {
      g.font = `${size}px ${HAND}, "Segoe Print", cursive`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      glow(g, 0, 0, size * 2.4, hue, 0.45);
      g.lineJoin = "round";
      g.lineWidth = size * 0.16;
      g.strokeStyle = "rgba(20,8,24,0.92)";
      g.strokeText(text, 0, 0);
      const fill = g.createLinearGradient(0, -size / 2, 0, size / 2);
      fill.addColorStop(0, "#ffffff");
      fill.addColorStop(1, `rgb(${hue})`);
      g.fillStyle = fill;
      g.fillText(text, 0, 0);
    }),
  );
};

const spell = (g, s, t) => {
  const W = s.width;
  const H = s.height;
  const hue = HUES[s.spell] || HUES.brew;
  const drops = (s.ingredients || []).length ? s.ingredients : [{}, {}];
  const at = spot(s);
  const { size, sisters } = at;
  const lastIn = DROP_FROM + (drops.length - 1) * DROP_GAP + DROP_FLY;
  const burst = lastIn + 650;
  const end = s.ms;
  const out = 1 - easeIn(seg(t, end - 520, end));

  layer(g, gate(t, 0, 350, end - 500, end) * 0.6, () => {
    const dim = g.createRadialGradient(
      at.x,
      at.y,
      size * 0.6,
      at.x,
      at.y,
      Math.max(W, H) * 0.7,
    );
    dim.addColorStop(0, "rgba(8,4,14,0.05)");
    dim.addColorStop(1, "rgba(8,4,14,0.9)");
    g.fillStyle = dim;
    g.fillRect(0, 0, W, H);
  });

  const call = gate(t, 250, 650, lastIn, lastIn + 500);
  sisters.forEach((unit, i) => {
    glow(
      g,
      unit.x,
      unit.y,
      unit.r * 2.2,
      hue,
      call * (0.45 + 0.2 * Math.sin(t / 140 + i * 2)),
    );
    ring(
      g,
      unit.x,
      unit.y,
      unit.r * (1.15 + 0.1 * Math.sin(t / 160 + i)),
      hue,
      3,
      call * 0.8,
    );
    stream(
      g,
      unit,
      { x: at.x, y: at.y - size * 0.3 },
      t + i * 300,
      hue,
      call * 0.5,
      11 + i,
    );
  });

  const rise = easeBack(seg(t, 150, 700)) * out;
  if (rise <= 0.01) return;

  let filled = 0;
  drops.forEach((_, i) => {
    filled += seg(
      t,
      DROP_FROM + i * DROP_GAP + DROP_FLY,
      DROP_FROM + i * DROP_GAP + DROP_FLY + 250,
    );
  });
  const share = filled / drops.length;
  const liquid = blend(
    MURK,
    rgb(hue),
    clamp(share * 0.8 + easeOut(seg(t, burst - 200, burst + 300)) * 0.2),
  );
  const boil = clamp(
    0.15 +
      share * 0.6 +
      gate(t, lastIn, lastIn + 300, burst + 400, burst + 1200) * 0.4,
  );

  runes(
    g,
    at.x,
    at.y + size * 0.42,
    size * 1.15,
    t,
    hue,
    gate(t, 500, 1100, end - 700, end) * (0.5 + share * 0.5),
  );

  place(g, at.x, at.y, 0, rise, () => {
    flames(g, 0, size * 0.5, size, t, 0.6 + boil * 0.5);
    const shake =
      boil > 0.7 ? Math.sin(t / 30) * size * 0.012 * (boil - 0.7) * 3 : 0;
    place(g, shake, 0, 0, 1, () => pot(g, size, t, liquid, boil, 5));
  });

  const mouth = { x: at.x, y: at.y - size * 0.28 };
  drops.forEach((drop, i) => {
    const from = sisters[i % sisters.length];
    const start = DROP_FROM + i * DROP_GAP;
    const k = seg(t, start, start + DROP_FLY);
    if (k > 0 && k < 1) {
      const e = easeBoth(k);
      const x = mix(from.x, mouth.x, e);
      const top = Math.min(from.y, mouth.y) - size * 1.3;
      const y = (1 - e) ** 2 * from.y + 2 * (1 - e) * e * top + e * e * mouth.y;
      const r = size * 0.3 * mix(1.1, 0.5, easeIn(k));
      glow(g, x, y, r * 2.4, hue, 0.5);
      icon(g, drop.image, x, y, r, k * TAU * 1.5);
    }
    const hit = start + DROP_FLY;
    const splash = seg(t, hit, hit + 520);
    if (splash > 0 && splash < 1) {
      ring(
        g,
        mouth.x,
        mouth.y,
        size * mix(0.15, 0.6, easeOut(splash)),
        hue,
        4 * (1 - splash),
        1 - splash,
        0.32,
      );
      sparks(g, mouth.x, mouth.y - size * 0.05, splash, {
        count: 14,
        reach: size * 0.8,
        color: hue,
        seed: 40 + i,
        from: Math.PI * 1.1,
        span: Math.PI * 0.8,
        drop: size * 0.9,
      });
    }
  });

  const steam = gate(t, lastIn - 200, lastIn + 300, end - 600, end);
  if (steam > 0) {
    const rand = seq(77);
    for (let i = 0; i < 18; i++) {
      const speed = 1400 + rand() * 900;
      const k = ((t + rand() * speed) / speed) % 1;
      const a = rand() * TAU + k * 3;
      const x = mouth.x + Math.cos(a) * size * 0.35 * k;
      const y = mouth.y - k * size * 2.2;
      puff(g, x, y, size * (0.18 + k * 0.4), hue, steam * 0.35 * (1 - k));
    }
  }

  const blast = seg(t, burst, burst + 700);
  if (blast > 0 && blast < 1) {
    ring(
      g,
      at.x,
      at.y - size * 0.3,
      size * mix(0.3, 3.2, easeOut(blast)),
      hue,
      10 * (1 - blast),
      1 - blast,
    );
    glow(
      g,
      at.x,
      at.y - size * 0.4,
      size * mix(1, 3, blast),
      hue,
      0.9 * (1 - blast),
    );
    sparks(g, at.x, at.y - size * 0.35, blast, {
      count: 36,
      reach: size * 2.6,
      color: hue,
      seed: 91,
      width: 5,
    });
  }

  const word = seg(t, burst + 80, burst + 620);
  const size2 = clamp(size * 0.55, 30, 70);
  title(
    g,
    s.title,
    at.x,
    at.y - size * 1.55,
    size2,
    hue,
    word,
    gate(t, burst, burst + 200, end - 520, end),
  );
};

export const waywardScenes = {
  "wayward-sisters/spell": { ms: 5400, draw: spell },
};
