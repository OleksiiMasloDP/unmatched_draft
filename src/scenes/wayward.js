import { HAND } from "./comic.js";
import {
  TAU,
  clamp,
  easeBack,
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

const seq = (seed) => {
  let i = 0;
  return () => rnd(seed * 97 + i++);
};
const rgb = (text) => text.split(",").map(Number);
const blend = (a, b, k) =>
  a.map((value, i) => Math.round(mix(value, b[i], k))).join(",");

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

const KINDS = ["snake", "bat", "claw"];
const DROP_EVERY = 300;
const FALL = 520;

const badge = (g, image, x, y, r, count, on, pulse, hue, bump) => {
  layer(g, on ? 1 : 0.45, () => {
    if (on) glow(g, x, y, r * 2.4, hue, 0.35 + 0.45 * pulse);
    place(g, x, y, 0, 1 + bump * 0.25, () => {
      icon(g, image, 0, 0, r, 0);
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.strokeStyle = on
        ? `rgba(${hue},${0.7 + 0.3 * pulse})`
        : "rgba(255,255,255,0.35)";
      g.lineWidth = r * 0.12;
      g.stroke();
    });
    g.font = `${r * 0.95}px ${HAND}, "Segoe Print", cursive`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.lineWidth = r * 0.22;
    g.strokeStyle = "rgba(12,8,6,0.95)";
    const text = `×${count}`;
    g.strokeText(text, x, y + r * 1.55);
    g.fillStyle = count ? "#fff3d6" : "rgba(255,255,255,0.5)";
    g.fillText(text, x, y + r * 1.55);
  });
};

const spell = (g, s, t) => {
  const W = s.width;
  const H = s.height;
  const hue = HUES[s.spell] || HUES.brew;
  const needs = new Set((s.ingredients || []).map((item) => item.key));
  const images = Object.fromEntries(
    (s.kinds || []).map((item) => [item.key, item.image]),
  );
  const brewed = (s.cauldron || []).slice(0, 12);
  const end = s.ms;
  const dropsEnd = 900 + brewed.length * DROP_EVERY + FALL;
  const ready = dropsEnd + 250;
  const burst = ready + 700;
  const out = 1 - easeIn(seg(t, end - 520, end));

  layer(g, gate(t, 0, 350, end - 500, end) * 0.7, () => {
    g.fillStyle = "rgba(10,6,16,0.9)";
    g.fillRect(0, 0, W, H);
  });

  const size = Math.min(W * 0.34, H * 0.5);
  const cx = W / 2;
  const cy = H * 0.62;
  const rise =
    mix(0.85, 1, easeOut(seg(t, 100, 600))) * easeOut(seg(t, 100, 400)) * out;
  if (rise <= 0.01) return;

  const landed = brewed.map((_, i) =>
    seg(t, 900 + i * DROP_EVERY + FALL, 900 + i * DROP_EVERY + FALL + 1),
  );
  const share = brewed.length
    ? landed.reduce((sum, k) => sum + k, 0) / brewed.length
    : 1;
  const done = easeOut(seg(t, burst - 150, burst + 350));
  const liquid = blend(MURK, rgb(hue), clamp(share * 0.12 + done * 0.88));
  const boil = clamp(
    0.2 +
      share * 0.45 +
      gate(t, ready, ready + 300, burst + 600, burst + 1600) * 0.45,
  );

  runes(
    g,
    cx,
    cy + size * 0.45,
    size * 0.95,
    t,
    hue,
    gate(t, ready, ready + 400, end - 700, end) * 0.9,
  );

  place(g, cx, cy, 0, rise, () => {
    flames(g, 0, size * 0.5, size, t, 0.6 + boil * 0.5);
    const shake = boil > 0.75 ? Math.sin(t / 28) * size * 0.01 : 0;
    place(g, shake, 0, 0, 1, () => pot(g, size, t, liquid, boil, 5));
  });

  const mouth = { x: cx, y: cy - size * 0.28 * rise };
  brewed.forEach((kind, i) => {
    const start = 900 + i * DROP_EVERY;
    const k = seg(t, start, start + FALL);
    const spread = (i % 5) / 4 - 0.5;
    if (k > 0 && k < 1) {
      const e = easeIn(k);
      const x = mix(cx + spread * size * 0.9, mouth.x + spread * size * 0.3, e);
      const y = mix(cy - size * 1.2, mouth.y, e);
      const r = size * 0.12 * mix(1.1, 0.75, e);
      glow(g, x, y, r * 2.2, needs.has(kind) ? hue : "255,240,210", 0.4);
      icon(g, images[kind], x, y, r, k * TAU * (i % 2 ? 1 : -1));
    }
    const splash = seg(t, start + FALL, start + FALL + 420);
    if (splash > 0 && splash < 1) {
      ring(
        g,
        mouth.x + spread * size * 0.3,
        mouth.y,
        size * mix(0.05, 0.25, easeOut(splash)),
        "255,255,255",
        3 * (1 - splash),
        (1 - splash) * 0.8,
        0.3,
      );
      sparks(g, mouth.x + spread * size * 0.3, mouth.y, splash, {
        count: 8,
        reach: size * 0.25,
        color: blend(MURK, [255, 255, 255], 0.4),
        seed: 40 + i,
        from: Math.PI * 1.1,
        span: Math.PI * 0.8,
        drop: size * 0.4,
        width: 3,
      });
    }
  });

  const pulse = 0.5 + 0.5 * Math.sin(t / 150);
  const slots = gate(t, 600, 900, end - 520, end) * rise;
  layer(g, slots, () => {
    const plateY = cy + size * 0.06;
    g.fillStyle = "rgba(10,7,5,0.55)";
    g.beginPath();
    g.roundRect(
      cx - size * 0.44,
      plateY - size * 0.11,
      size * 0.88,
      size * 0.3,
      size * 0.06,
    );
    g.fill();
    KINDS.forEach((kind, i) => {
      const x = cx + (i - 1) * size * 0.29;
      const count = brewed.filter(
        (item, j) => item === kind && landed[j] > 0,
      ).length;
      const lastHit = brewed.reduce(
        (at, item, j) => (item === kind ? 900 + j * DROP_EVERY + FALL : at),
        -1e9,
      );
      const bump = 1 - seg(t, lastHit, lastHit + 260);
      const lit = t >= ready && needs.has(kind);
      badge(
        g,
        images[kind],
        x,
        plateY,
        size * 0.085,
        count,
        t < ready || lit,
        lit ? pulse : 0,
        hue,
        lastHit > 0 && t > lastHit ? bump : 0,
      );
    });
  });

  const steam = gate(t, burst - 100, burst + 300, end - 600, end);
  if (steam > 0) {
    for (let i = 0; i < 22; i++) {
      const speed = 1500 + rnd(i * 7) * 900;
      const k = ((t + rnd(i * 13) * speed) / speed) % 1;
      const a = rnd(i * 3) * TAU + k * 3;
      const x = mouth.x + Math.cos(a) * size * 0.28 * k;
      const y = mouth.y - k * size * 1.3;
      puff(g, x, y, size * (0.1 + k * 0.28), hue, steam * 0.35 * (1 - k));
    }
  }

  const blast = seg(t, burst, burst + 700);
  if (blast > 0 && blast < 1) {
    ring(
      g,
      mouth.x,
      mouth.y,
      size * mix(0.3, 1.8, easeOut(blast)),
      hue,
      10 * (1 - blast),
      1 - blast,
      0.45,
    );
    glow(
      g,
      mouth.x,
      mouth.y,
      size * mix(0.6, 1.6, blast),
      hue,
      0.9 * (1 - blast),
    );
    sparks(g, mouth.x, mouth.y - size * 0.1, blast, {
      count: 34,
      reach: size * 1.3,
      color: hue,
      seed: 91,
      width: 5,
    });
  }

  const word = seg(t, burst + 80, burst + 620);
  const fade = gate(t, burst, burst + 200, end - 520, end);
  const top = cy - size * 0.98;
  title(g, s.title, cx, top, size * 0.2, hue, word, fade);
  const recipe = seg(t, burst + 350, burst + 800);
  if (recipe > 0) {
    const list = [...needs];
    const r = size * 0.075;
    const gap = r * 3;
    layer(g, fade * easeOut(recipe), () => {
      list.forEach((kind, i) => {
        const x = cx + (i - (list.length - 1) / 2) * gap;
        const y = top + size * 0.22;
        icon(g, images[kind], x, y, r, 0);
        if (i < list.length - 1) {
          g.font = `${r * 1.3}px ${HAND}, cursive`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillStyle = "#fff3d6";
          g.fillText("+", x + gap / 2, y);
        }
      });
      if (s.effect) {
        g.font = `${size * 0.085}px ${HAND}, "Segoe Print", cursive`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineJoin = "round";
        g.lineWidth = size * 0.016;
        g.strokeStyle = "rgba(12,8,6,0.9)";
        g.strokeText(s.effect, cx, top + size * 0.4);
        g.fillStyle = "#fff3d6";
        g.fillText(s.effect, cx, top + size * 0.4);
      }
    });
  }
};

export const waywardScenes = {
  "wayward-sisters/spell": { ms: 6800, draw: spell },
};
