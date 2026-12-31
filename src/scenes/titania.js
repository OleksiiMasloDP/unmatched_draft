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
  ring,
  rnd,
  seg,
} from "./draw.js";

const PINK = "255,170,220";
const LILAC = "200,170,255";
const MINT = "160,255,215";
const GOLD = "255,224,140";
const SILVER = "225,235,255";
const ROSE = "235,70,120";
const PALETTE = [PINK, LILAC, MINT, GOLD, SILVER];

const sizeOf = (unit) => (unit?.r || 38) * 2.8;

const veil = (g, s, t, x, y, r, tint = "18,10,40") =>
  layer(g, gate(t, 0, 350, s.ms - 450, s.ms) * 0.55, () => {
    const dim = g.createRadialGradient(
      x,
      y,
      r * 0.8,
      x,
      y,
      Math.max(s.width, s.height) * 0.65,
    );
    dim.addColorStop(0, `rgba(${tint},0)`);
    dim.addColorStop(1, `rgba(${tint},0.92)`);
    g.fillStyle = dim;
    g.fillRect(0, 0, s.width, s.height);
  });

const twinkle = (g, x, y, size, hue, alpha, turn = 0) => {
  if (alpha <= 0.01 || size <= 0.3) return;
  layer(
    g,
    alpha,
    () => {
      glow(g, x, y, size * 2.6, hue, 0.6);
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        const d = i % 2 ? size * 0.22 : size;
        g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      g.closePath();
      g.fillStyle = "rgba(255,255,255,0.95)";
      g.fill();
      g.restore();
    },
    true,
  );
};

const dust = (g, x, y, r, t, alpha, seed, fall = -1, count = 26) => {
  if (alpha <= 0) return;
  for (let i = 0; i < count; i++) {
    const speed = 1100 + rnd(seed + i * 3) * 1300;
    const q = ((t + rnd(seed + i * 5) * speed) / speed) % 1;
    const a = rnd(seed + i * 7) * TAU;
    const d = Math.sqrt(rnd(seed + i * 11)) * r;
    const px = x + Math.cos(a) * d + Math.sin(q * 6 + i) * r * 0.08;
    const py = y + Math.sin(a) * d * 0.6 + fall * q * r * 0.9;
    const tw = 0.5 + 0.5 * Math.sin(t / 90 + i * 1.9);
    twinkle(
      g,
      px,
      py,
      r * (0.03 + rnd(seed + i * 13) * 0.05) * (0.6 + tw * 0.6),
      PALETTE[i % PALETTE.length],
      alpha * Math.sin(Math.PI * q),
      t / 400 + i,
    );
  }
};

const flower = (g, x, y, size, hue, alpha, turn = 0, open = 1) => {
  if (open <= 0.01) return;
  layer(g, alpha, () =>
    place(g, x, y, turn, open, () => {
      for (let i = 0; i < 5; i++) {
        g.save();
        g.rotate((i / 5) * TAU);
        g.beginPath();
        g.ellipse(0, -size * 0.55, size * 0.36, size * 0.55, 0, 0, TAU);
        g.fillStyle = `rgba(${hue},0.95)`;
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.6)";
        g.lineWidth = 1;
        g.stroke();
        g.restore();
      }
      g.beginPath();
      g.arc(0, 0, size * 0.25, 0, TAU);
      g.fillStyle = `rgb(${GOLD})`;
      g.fill();
    }),
  );
};

const moon = (g, x, y, r, alpha, face = false, t = 0) =>
  layer(g, alpha, () => {
    glow(g, x, y, r * 3.4, SILVER, 0.55);
    g.save();
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.arc(x + r * 0.45, y - r * 0.18, r * 0.88, 0, TAU, true);
    const fill = g.createLinearGradient(x - r, y - r, x + r, y + r);
    fill.addColorStop(0, "#fffbe8");
    fill.addColorStop(1, "#d9dcff");
    g.fillStyle = fill;
    g.fill("evenodd");
    g.restore();
    if (face) {
      const blink = Math.sin(t / 500) > 0.92 ? 0.2 : 1;
      g.strokeStyle = "#7a6fa8";
      g.lineWidth = r * 0.07;
      g.lineCap = "round";
      g.beginPath();
      g.ellipse(
        x - r * 0.55,
        y - r * 0.2,
        r * 0.13,
        r * 0.08 * blink,
        0,
        0,
        Math.PI,
      );
      g.stroke();
      g.beginPath();
      g.arc(x - r * 0.45, y + r * 0.25, r * 0.18, 0.2, Math.PI - 0.6);
      g.stroke();
      glow(g, x - r * 0.6, y + r * 0.05, r * 0.2, PINK, 0.5);
    }
  });

const words = (g, text, x, y, size, hue, k) => {
  if (k <= 0 || k >= 1) return;
  layer(g, 1 - easeIn(seg(k, 0.65, 1)), () =>
    place(
      g,
      x,
      y - easeOut(k) * size * 1.2,
      0,
      mix(0.5, 1, easeBack(seg(k, 0, 0.3))),
      () => {
        g.font = `bold ${size}px ${HAND}, cursive`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        glow(g, 0, 0, size * 1.6, hue, 0.5);
        g.lineJoin = "round";
        g.lineWidth = size * 0.18;
        g.strokeStyle = "rgba(40,16,60,0.9)";
        g.strokeText(text, 0, 0);
        g.fillStyle = `rgb(${hue})`;
        g.fillText(text, 0, 0);
      },
    ),
  );
};

const card = (g, x, y, size, turn, hue, alpha) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, 1, () => {
      glow(g, 0, 0, size * 1.6, hue, 0.5);
      g.beginPath();
      g.roundRect(-size * 0.36, -size * 0.5, size * 0.72, size, size * 0.08);
      const fill = g.createLinearGradient(0, -size / 2, 0, size / 2);
      fill.addColorStop(0, "#5b3d8f");
      fill.addColorStop(1, "#2b1a4d");
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = `rgb(${GOLD})`;
      g.lineWidth = Math.max(1.5, size * 0.04);
      g.stroke();
      flower(g, 0, 0, size * 0.18, hue, 1);
    }),
  );

const EMERALD = "120,235,140";
const heart = (g, x, y, size, hue, alpha, turn = 0) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, 1, () => {
      glow(g, 0, 0, size * 2, hue, 0.5);
      g.beginPath();
      g.moveTo(0, size * 0.35);
      g.bezierCurveTo(
        -size * 1.1,
        -size * 0.3,
        -size * 0.45,
        -size * 1.05,
        0,
        -size * 0.45,
      );
      g.bezierCurveTo(
        size * 0.45,
        -size * 1.05,
        size * 1.1,
        -size * 0.3,
        0,
        size * 0.35,
      );
      g.fillStyle = `rgb(${hue})`;
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.7)";
      g.lineWidth = Math.max(1, size * 0.08);
      g.stroke();
    }),
  );

const coin = (g, x, y, size, spin, alpha) =>
  layer(g, alpha, () => {
    glow(g, x, y, size * 1.8, GOLD, 0.5);
    g.save();
    g.translate(x, y);
    g.scale(Math.max(0.15, Math.abs(Math.cos(spin))), 1);
    g.beginPath();
    g.arc(0, 0, size, 0, TAU);
    const fill = g.createRadialGradient(
      -size * 0.3,
      -size * 0.3,
      0,
      0,
      0,
      size,
    );
    fill.addColorStop(0, "#fff6c8");
    fill.addColorStop(1, "#d39a22");
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = "#8a5a10";
    g.lineWidth = Math.max(1, size * 0.12);
    g.stroke();
    twinkle(g, 0, 0, size * 0.45, GOLD, 0.9);
    g.restore();
  });

const greed = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r, "30,20,6");
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  for (let i = 0; i < 16; i++) {
    const start = i * 70;
    const q = seg(t, start, start + 1300);
    if (q <= 0 || q >= 1) continue;
    const a = rnd(i * 9) * TAU;
    const d = r * (0.3 + rnd(i * 5) * 0.9) * easeOut(q);
    const x = u.x + Math.cos(a) * d;
    const y =
      u.y -
      r * 0.2 +
      Math.sin(a) * d * 0.4 -
      Math.sin(Math.PI * q) * r * 1.4 +
      q * q * r * 0.6;
    coin(g, x, y, r * 0.11, t / 80 + i, f * (1 - easeIn(seg(q, 0.8, 1))));
  }
  const c = seg(t, 600, 1900);
  if (c > 0 && c < 1)
    card(
      g,
      u.x,
      u.y - r * 0.5 - easeOut(c) * r * 1.3,
      r * 0.6,
      Math.sin(c * 6) * 0.25,
      GOLD,
      f * Math.sin(Math.PI * c) * 1.4,
    );
  dust(g, u.x, u.y - r * 0.5, r, t, f, 12);
  words(
    g,
    "+1",
    u.x + r * 0.9,
    u.y - r * 1.1,
    r * 0.55,
    GOLD,
    seg(t, 900, 2200),
  );
};

const jealousy = (g, s, t) => {
  const a = s.me;
  const b = s.hurt?.[0] || a;
  const r = sizeOf(a);
  veil(g, s, t, (a.x + b.x) / 2, (a.y + b.y) / 2, r * 1.4, "6,26,14");
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const ex = (a.x + b.x) / 2;
  const ey = Math.min(a.y, b.y) - r * 1.3;
  const open = easeOut(seg(t, 100, 500)) * (1 - easeIn(seg(t, 1700, 2000)));
  layer(g, f, () => {
    glow(g, ex, ey, r * 1.3, EMERALD, 0.7 * open);
    g.save();
    g.beginPath();
    g.moveTo(ex - r * 0.6, ey);
    g.quadraticCurveTo(ex, ey - r * 0.45 * open, ex + r * 0.6, ey);
    g.quadraticCurveTo(ex, ey + r * 0.45 * open, ex - r * 0.6, ey);
    g.closePath();
    g.fillStyle = "#f4fff2";
    g.fill();
    g.strokeStyle = "#1f5a2a";
    g.lineWidth = 3;
    g.stroke();
    g.clip();
    const look = Math.sin(t / 220) * r * 0.15;
    g.beginPath();
    g.arc(ex + look, ey, r * 0.22, 0, TAU);
    g.fillStyle = "#2fbf5a";
    g.fill();
    g.beginPath();
    g.ellipse(ex + look, ey, r * 0.05, r * 0.18, 0, 0, TAU);
    g.fillStyle = "#0b2410";
    g.fill();
    g.restore();
  });
  for (let i = 0; i < 2; i++) {
    const p0 = i ? b : a;
    const from = i ? a : b;
    for (let j = 0; j < 8; j++) {
      const q = seg(t, 400 + j * 60, 1300 + j * 60);
      if (q <= 0 || q >= 1) continue;
      const e = easeBoth(q);
      const side = i ? 1 : -1;
      const x = mix(from.x, p0.x, e);
      const y = mix(from.y, p0.y, e) + side * Math.sin(Math.PI * e) * r * 0.9;
      heart(
        g,
        x,
        y,
        r * 0.13 * (1 - j * 0.07),
        EMERALD,
        f * Math.sin(Math.PI * q),
        Math.sin(q * 8) * 0.4,
      );
    }
  }
  for (const unit of [a, b]) {
    const land = seg(t, 1300, 1900);
    if (land > 0 && land < 1)
      ring(
        g,
        unit.x,
        unit.y,
        r * mix(0.4, 1.3, easeOut(land)),
        EMERALD,
        5 * (1 - land),
        1 - land,
        0.5,
      );
    dust(
      g,
      unit.x,
      unit.y,
      r * 0.8,
      t,
      gate(t, 1200, 1500, s.ms - 450, s.ms),
      40,
      -0.6,
      10,
    );
  }
};

const love = (g, s, t) => {
  const foe = s.hurt?.[0] || s.me;
  const r = sizeOf(foe);
  const from = s.from || foe;
  veil(g, s, t, foe.x, foe.y, r * 1.2, "40,10,30");
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const u = s.me;
  for (let i = 0; i < 10; i++) {
    const q = seg(t, i * 60, 900 + i * 60);
    if (q <= 0 || q >= 1) continue;
    const e = easeOut(q);
    const x = mix(u.x, from.x, e);
    const y = mix(u.y, from.y, e) - Math.sin(Math.PI * e) * r * 0.9;
    heart(
      g,
      x,
      y,
      r * 0.12,
      i % 2 ? PINK : ROSE,
      f * Math.sin(Math.PI * q),
      Math.sin(q * 6) * 0.5,
    );
  }
  const pull = seg(t, 800, 1600);
  for (let i = 0; i < 6; i++) {
    const q = clamp(pull * 1.3 - i * 0.06);
    if (q <= 0 || q >= 1) continue;
    heart(
      g,
      mix(from.x, foe.x, q),
      mix(from.y, foe.y, q),
      r * 0.1,
      PINK,
      f * (1 - q),
      0,
    );
  }
  const k = seg(t, 1400, 2200);
  if (k > 0 && k < 1) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + k;
      heart(
        g,
        foe.x + Math.cos(a) * r * 0.9 * easeOut(k),
        foe.y + Math.sin(a) * r * 0.5 * easeOut(k) - k * r * 0.4,
        r * 0.11,
        i % 2 ? PINK : ROSE,
        1 - k,
        a,
      );
    }
  }
  heart(
    g,
    foe.x,
    foe.y - r * 1,
    r * 0.3 * easeBack(seg(t, 1200, 1700)),
    ROSE,
    gate(t, 1200, 1400, s.ms - 500, s.ms) * f,
    Math.sin(t / 200) * 0.15,
  );
};

const rhyme = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const letters = ["♪", "✦", "♫", "✧", "♪", "✦", "♫", "✧", "♪"];
  const qx = u.x + r * 0.9;
  const qy = u.y - r * 1.2;
  const write = seg(t, 200, 1600);
  layer(g, f, () => {
    const n = Math.floor(write * letters.length);
    letters.slice(0, n).forEach((ch, i) => {
      const a = Math.PI * 1.1 + (i / letters.length) * Math.PI * 0.8;
      const x = u.x + Math.cos(a) * r * 1.3;
      const y = u.y - r * 0.2 + Math.sin(a) * r * 1.1;
      g.font = `${r * 0.28}px ${HAND}, cursive`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      glow(g, x, y, r * 0.3, LILAC, 0.4);
      g.fillStyle = `rgb(${GOLD})`;
      g.fillText(ch, x, y + Math.sin(t / 200 + i) * 2);
    });
  });
  const nib = (() => {
    const i = Math.min(letters.length - 1, Math.floor(write * letters.length));
    const a = Math.PI * 1.1 + (i / letters.length) * Math.PI * 0.8;
    return {
      x: u.x + Math.cos(a) * r * 1.3,
      y: u.y - r * 0.2 + Math.sin(a) * r * 1.1,
    };
  })();
  layer(g, f * (1 - seg(t, 1600, 1900)), () =>
    place(
      g,
      write > 0 && write < 1 ? nib.x : qx,
      write > 0 && write < 1 ? nib.y : qy,
      -0.6,
      1,
      () => {
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(r * 0.25, -r * 0.6, r * 0.1, -r * 0.95);
        g.quadraticCurveTo(-r * 0.1, -r * 0.5, 0, 0);
        g.fillStyle = "#f5eefc";
        g.fill();
        g.strokeStyle = `rgb(${LILAC})`;
        g.lineWidth = 2;
        g.stroke();
        twinkle(g, 0, 0, r * 0.08, GOLD, 1, t / 100);
      },
    ),
  );
  dust(g, u.x, u.y - r * 0.4, r * 1.1, t, f, 14);
  words(g, "+1", u.x, u.y - r * 1.5, r * 0.6, LILAC, seg(t, 1500, 2500));
};

const sleepy = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r, "12,14,48");
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const grow = easeBack(seg(t, 0, 500));
  layer(g, f * grow, () => {
    const fill = g.createRadialGradient(
      u.x - r * 0.3,
      u.y - r * 0.4,
      r * 0.1,
      u.x,
      u.y,
      r * 0.95,
    );
    fill.addColorStop(0, "rgba(255,255,255,0.35)");
    fill.addColorStop(0.7, "rgba(150,170,255,0.18)");
    fill.addColorStop(1, "rgba(150,170,255,0.55)");
    g.beginPath();
    g.arc(u.x, u.y, r * 0.95 * grow, 0, TAU);
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = "rgba(220,230,255,0.85)";
    g.lineWidth = 2.5;
    g.stroke();
    g.beginPath();
    g.arc(
      u.x - r * 0.35,
      u.y - r * 0.45,
      r * 0.18,
      Math.PI * 1.1,
      Math.PI * 1.6,
    );
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 3;
    g.stroke();
  });
  const hit = seg(t, 500, 1100);
  if (hit > 0 && hit < 1) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.3;
      const d = r * mix(1.8, 0.98, easeOut(clamp(hit * 2)));
      const bounce = clamp(hit * 2 - 1);
      twinkle(
        g,
        u.x + Math.cos(a) * (d + bounce * r * 0.6),
        u.y + Math.sin(a) * (d + bounce * r * 0.6),
        r * 0.08,
        "255,120,140",
        1 - hit,
        t / 80,
      );
    }
    ring(g, u.x, u.y, r * 0.95, "220,230,255", 6 * (1 - hit), 1 - hit);
  }
  moon(
    g,
    u.x + r * 0.8,
    u.y - r * 1.1,
    r * 0.26,
    f * easeOut(seg(t, 300, 800)),
    true,
    t,
  );
  for (let i = 0; i < 4; i++) {
    if (t < 600) continue;
    const q = ((t - 600) / 1200 + i / 4) % 1;
    const size = r * (0.2 + i * 0.05);
    layer(g, f * Math.sin(Math.PI * q), () => {
      g.font = `bold ${size}px ${HAND}, cursive`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = size * 0.18;
      g.strokeStyle = "rgba(30,20,70,0.9)";
      const x = u.x - r * 0.6 - q * r * 0.6;
      const y = u.y - r * 0.6 - q * r * 1.2;
      g.strokeText("z", x, y);
      g.fillStyle = `rgb(${SILVER})`;
      g.fillText("z", x, y);
    });
  }
};

export const titaniaScenes = {
  "titania/glamour-greed": { ms: 2400, draw: greed },
  "titania/glamour-jealousy": { ms: 2400, draw: jealousy },
  "titania/glamour-love": { ms: 2600, draw: love },
  "titania/glamour-rhyme": { ms: 2600, draw: rhyme },
  "titania/glamour-sleep": { ms: 2300, draw: sleepy },
};
