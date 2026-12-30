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

const fairy = (g, x, y, size, t, hue, alpha, seed = 0) =>
  layer(g, alpha, () => {
    glow(g, x, y, size * 3.2, hue, 0.7);
    const flap = Math.abs(Math.sin(t / 45 + seed)) * 0.9 + 0.1;
    g.save();
    g.translate(x, y);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side * flap, 1);
      g.fillStyle = `rgba(${hue},0.45)`;
      g.strokeStyle = "rgba(255,255,255,0.7)";
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(
        size * 0.75,
        -size * 0.45,
        size * 0.8,
        size * 0.45,
        -0.5,
        0,
        TAU,
      );
      g.fill();
      g.stroke();
      g.beginPath();
      g.ellipse(size * 0.55, size * 0.35, size * 0.5, size * 0.28, 0.6, 0, TAU);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.beginPath();
    g.arc(0, 0, size * 0.28, 0, TAU);
    g.fillStyle = "#fffdf2";
    g.fill();
    g.restore();
  });

const butterfly = (g, x, y, size, t, hue, alpha, turn, seed = 0) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, 1, () => {
      const flap = 0.25 + 0.75 * Math.abs(Math.sin(t / 70 + seed));
      for (const side of [-1, 1]) {
        g.save();
        g.scale(side * flap, 1);
        const fill = g.createLinearGradient(0, -size, size, size);
        fill.addColorStop(0, `rgba(${hue},0.95)`);
        fill.addColorStop(1, "rgba(255,255,255,0.85)");
        g.fillStyle = fill;
        g.strokeStyle = "rgba(60,20,70,0.8)";
        g.lineWidth = Math.max(1, size * 0.06);
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(
          size * 0.4,
          -size * 1.1,
          size * 1.2,
          -size * 0.9,
          size,
          -size * 0.1,
        );
        g.bezierCurveTo(
          size * 1.1,
          size * 0.5,
          size * 0.5,
          size * 0.9,
          0,
          size * 0.2,
        );
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      g.fillStyle = "#3a1840";
      g.fillRect(-size * 0.05, -size * 0.35, size * 0.1, size * 0.75);
    }),
  );

const petal = (g, x, y, size, turn, hue, alpha) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, 1, () => {
      g.beginPath();
      g.moveTo(0, -size);
      g.quadraticCurveTo(size * 0.8, -size * 0.2, 0, size);
      g.quadraticCurveTo(-size * 0.8, -size * 0.2, 0, -size);
      g.fillStyle = `rgba(${hue},0.92)`;
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.5)";
      g.lineWidth = 1;
      g.stroke();
    }),
  );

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

const note = (g, x, y, size, hue, alpha, turn) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, 1, () => {
      glow(g, 0, 0, size * 2, hue, 0.5);
      g.fillStyle = `rgb(${hue})`;
      g.strokeStyle = `rgb(${hue})`;
      g.lineWidth = size * 0.14;
      g.beginPath();
      g.ellipse(
        -size * 0.35,
        size * 0.45,
        size * 0.32,
        size * 0.22,
        -0.4,
        0,
        TAU,
      );
      g.fill();
      g.beginPath();
      g.ellipse(
        size * 0.45,
        size * 0.3,
        size * 0.32,
        size * 0.22,
        -0.4,
        0,
        TAU,
      );
      g.fill();
      g.beginPath();
      g.moveTo(-size * 0.06, size * 0.4);
      g.lineTo(-size * 0.06, -size * 0.55);
      g.lineTo(size * 0.74, -size * 0.7);
      g.lineTo(size * 0.74, size * 0.25);
      g.stroke();
    }),
  );

const vine = (g, x0, y0, x1, y1, bend, k, hue, alpha, seed) => {
  if (k <= 0) return;
  const cx = (x0 + x1) / 2 + bend.x;
  const cy = (y0 + y1) / 2 + bend.y;
  const at = (q) => ({
    x: (1 - q) ** 2 * x0 + 2 * (1 - q) * q * cx + q * q * x1,
    y: (1 - q) ** 2 * y0 + 2 * (1 - q) * q * cy + q * q * y1,
  });
  layer(g, alpha, () => {
    g.strokeStyle = "#2f6b3a";
    g.lineCap = "round";
    g.lineWidth = 4;
    g.beginPath();
    for (let i = 0; i <= 30; i++) {
      const p = at((i / 30) * k);
      if (i) g.lineTo(p.x, p.y);
      else g.moveTo(p.x, p.y);
    }
    g.stroke();
    for (let i = 1; i < 7; i++) {
      const q = i / 7;
      if (q > k) break;
      const p = at(q);
      const next = at(Math.min(1, q + 0.02));
      const a = Math.atan2(next.y - p.y, next.x - p.x) + (i % 2 ? 1 : -1) * 0.9;
      const grow = clamp((k - q) * 6);
      place(g, p.x, p.y, a, grow, () => {
        g.beginPath();
        g.ellipse(9, 0, 9, 4.5, 0, 0, TAU);
        g.fillStyle = "#5fbf6a";
        g.fill();
      });
    }
    const tip = at(k);
    flower(g, tip.x, tip.y, 9, hue, 1, seed + k * 3, clamp((k - 0.7) * 3.3));
  });
};

const cloud = (g, x, y, r, alpha) =>
  layer(g, alpha, () => {
    g.fillStyle = "rgba(235,230,255,0.92)";
    for (const [dx, dy, rr] of [
      [-0.6, 0.1, 0.45],
      [-0.2, -0.2, 0.6],
      [0.3, -0.1, 0.55],
      [0.7, 0.15, 0.4],
      [0, 0.2, 0.5],
    ]) {
      g.beginPath();
      g.arc(x + dx * r, y + dy * r, rr * r, 0, TAU);
      g.fill();
    }
    glow(g, x, y, r * 1.6, LILAC, 0.4);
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

const circleOf = (g, x, y, r, t, alpha, seed, hue = PINK) => {
  for (let i = 0; i < 4; i++) {
    const a = t / 520 + (i / 4) * TAU + seed;
    fairy(
      g,
      x + Math.cos(a) * r,
      y + Math.sin(a) * r * 0.45 - Math.sin(t / 200 + i) * r * 0.1,
      r * 0.09,
      t,
      PALETTE[(i + seed) % PALETTE.length] || hue,
      alpha,
      i,
    );
  }
};

const moonlight = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r, "10,12,40");
  const f = gate(t, 0, 400, s.ms - 450, s.ms);
  const mx = u.x;
  const my = Math.max(r * 0.8, u.y - r * 3.2);
  moon(g, mx, my - (1 - easeOut(seg(t, 0, 700))) * r, r * 0.6, f, true, t);
  const beam = easeOut(seg(t, 400, 1000)) * f;
  layer(
    g,
    beam * 0.6,
    () => {
      const fill = g.createLinearGradient(0, my, 0, u.y);
      fill.addColorStop(0, `rgba(${SILVER},0.7)`);
      fill.addColorStop(1, `rgba(${SILVER},0.15)`);
      g.fillStyle = fill;
      g.beginPath();
      g.moveTo(mx - r * 0.25, my);
      g.lineTo(mx + r * 0.25, my);
      g.lineTo(u.x + r * 0.8, u.y + r * 0.2);
      g.lineTo(u.x - r * 0.8, u.y + r * 0.2);
      g.closePath();
      g.fill();
    },
    true,
  );
  dust(g, u.x, (my + u.y) / 2, r * 0.7, t, beam, 3, 1.4);
  ring(
    g,
    u.x,
    u.y + r * 0.3,
    r * (0.9 + 0.08 * Math.sin(t / 180)),
    SILVER,
    3,
    beam * 0.8,
    0.4,
  );
  circleOf(
    g,
    u.x,
    u.y + r * 0.1,
    r * 1.1,
    t,
    gate(t, 700, 1000, s.ms - 500, s.ms),
    1,
  );
};

const queen = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const drop = easeBack(seg(t, 200, 900));
  const cy = u.y - r * 1.15 - (1 - drop) * r * 1.5;
  layer(g, f * clamp(drop * 2), () =>
    place(g, u.x, cy, Math.sin(t / 300) * 0.05, 1, () => {
      glow(g, 0, 0, r * 1.2, GOLD, 0.7);
      g.beginPath();
      g.moveTo(-r * 0.45, r * 0.18);
      g.lineTo(-r * 0.5, -r * 0.2);
      g.lineTo(-r * 0.25, 0);
      g.lineTo(0, -r * 0.32);
      g.lineTo(r * 0.25, 0);
      g.lineTo(r * 0.5, -r * 0.2);
      g.lineTo(r * 0.45, r * 0.18);
      g.closePath();
      const fill = g.createLinearGradient(0, -r * 0.3, 0, r * 0.2);
      fill.addColorStop(0, "#fff3c2");
      fill.addColorStop(1, "#d9a632");
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = "#7a5410";
      g.lineWidth = 2;
      g.stroke();
      for (const [px, py, hue] of [
        [-0.5, -0.2, PINK],
        [0, -0.32, LILAC],
        [0.5, -0.2, MINT],
      ]) {
        g.beginPath();
        g.arc(px * r, py * r, r * 0.06, 0, TAU);
        g.fillStyle = `rgb(${hue})`;
        g.fill();
      }
    }),
  );
  const n = Math.min(6, s.count || 0);
  for (let i = 0; i < n; i++) {
    const a = t / 600 + (i / Math.max(1, n)) * TAU;
    const show = seg(t, 700 + i * 120, 1000 + i * 120) * f;
    card(
      g,
      u.x + Math.cos(a) * r * 1.2,
      u.y + Math.sin(a) * r * 0.5,
      r * 0.4,
      Math.cos(a) * 0.3,
      PALETTE[i % 5],
      show,
    );
  }
  dust(g, u.x, u.y - r * 0.6, r, t, f, 7);
  if (n)
    words(
      g,
      `+${n}`,
      u.x + r * 0.95,
      u.y - r * 1.1,
      r * 0.5,
      GOLD,
      seg(t, 1100, 2400),
    );
};

const whisked = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  const from = s.from || u;
  veil(g, s, t, (u.x + from.x) / 2, (u.y + from.y) / 2, r * 1.5);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  for (let i = 0; i < 36; i++) {
    const start = rnd(i * 7) * 500;
    const q = seg(t, start, start + 1500);
    if (q <= 0 || q >= 1) continue;
    const e = easeBoth(q);
    const spin = q * TAU * 2 + i;
    const radius = r * 0.6 * Math.sin(Math.PI * e) + r * 0.25;
    const x = mix(from.x, u.x, e) + Math.cos(spin) * radius;
    const y =
      mix(from.y, u.y, e) +
      Math.sin(spin) * radius * 0.5 -
      Math.sin(Math.PI * e) * r * 1.4;
    petal(
      g,
      x,
      y,
      r * (0.07 + rnd(i * 3) * 0.06),
      spin * 1.5,
      i % 3 ? PINK : i % 2 ? LILAC : "255,255,255",
      f * Math.sin(Math.PI * q) * 1.5,
    );
  }
  dust(g, from.x, from.y, r * 0.8, t, gate(t, 0, 200, 700, 1100) * f, 2);
  dust(g, u.x, u.y, r * 0.9, t, gate(t, 1100, 1400, s.ms - 450, s.ms), 9);
  const land = seg(t, 1400, 2000);
  if (land > 0 && land < 1) {
    ring(
      g,
      u.x,
      u.y + r * 0.3,
      r * mix(0.4, 1.6, easeOut(land)),
      PINK,
      4 * (1 - land),
      1 - land,
      0.45,
    );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      flower(
        g,
        u.x + Math.cos(a) * r * 0.9,
        u.y + r * 0.3 + Math.sin(a) * r * 0.4,
        r * 0.12,
        PALETTE[i % 5],
        1 - land,
        a,
        easeBack(clamp(land * 2)),
      );
    }
  }
};

const moonLooks = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r, "10,12,40");
  const f = gate(t, 0, 400, s.ms - 450, s.ms);
  const mx = s.width / 2;
  const my = r * 1.3;
  moon(g, mx, my + (1 - easeOut(seg(t, 0, 700))) * -r, r * 1.1, f, true, t);
  dust(g, mx, my + r * 0.5, r * 1.4, t, f, 4, 1);
  const q = seg(t, 700, 1900);
  if (q > 0) {
    const e = easeBoth(q);
    const x = mix(mx - r * 0.3, u.x, e) + Math.sin(q * 9) * r * 0.4 * (1 - e);
    const y = mix(my + r, u.y - r * 0.4, e);
    card(
      g,
      x,
      y,
      r * 0.6,
      Math.sin(q * 7) * 0.5,
      LILAC,
      f * (1 - easeIn(seg(q, 0.85, 1))),
    );
    twinkle(g, x, y - r * 0.4, r * 0.15, SILVER, f, t / 200);
  }
  const land = seg(t, 1850, 2400);
  if (land > 0 && land < 1)
    ring(
      g,
      u.x,
      u.y,
      r * mix(0.4, 1.4, easeOut(land)),
      LILAC,
      4 * (1 - land),
      1 - land,
      0.5,
    );
};

const song = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  for (let i = 0; i < 14; i++) {
    const start = i * 110;
    const q = seg(t, start, start + 1500);
    if (q <= 0 || q >= 1) continue;
    const a = (i / 14) * TAU + q * 2.5;
    const d = r * mix(0.4, 1.8, easeOut(q));
    note(
      g,
      u.x + Math.cos(a) * d,
      u.y + Math.sin(a) * d * 0.6 - q * r * 0.6,
      r * 0.18,
      i % 2 ? GOLD : PINK,
      f * Math.sin(Math.PI * q),
      Math.sin(q * 6 + i) * 0.4,
    );
  }
  for (let i = 0; i < 3; i++) {
    const q = (t / 900 + i / 3) % 1;
    ring(
      g,
      u.x,
      u.y,
      r * mix(0.6, 2.2, q),
      GOLD,
      3 * (1 - q),
      f * (1 - q) * 0.8,
      0.55,
    );
  }
  dust(g, u.x, u.y - r * 0.3, r * 1.2, t, f, 5);
  words(
    g,
    "5",
    u.x + r * 0.9,
    u.y - r * 1.1,
    r * 0.75,
    GOLD,
    seg(t, 900, 2300),
  );
};

const wise = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const n = Math.max(1, s.count || 1);
  for (let i = 0; i < 10; i++) {
    const start = i * 90;
    const q = seg(t, start, start + 1600);
    if (q <= 0 || q >= 1) continue;
    const a = rnd(i * 13) * TAU;
    const x = u.x + Math.cos(a) * r * 0.5 + Math.sin(q * 7 + i) * r * 0.5;
    const y = u.y - easeOut(q) * r * 2.4;
    butterfly(
      g,
      x,
      y,
      r * 0.2,
      t,
      PALETTE[i % 5],
      f * Math.sin(Math.PI * q) * 1.4,
      Math.sin(q * 5 + i) * 0.4,
      i,
    );
  }
  for (let i = 0; i < n; i++) {
    const q = seg(t, 600 + i * 300, 1800 + i * 300);
    if (q <= 0 || q >= 1) continue;
    const x = u.x + (i - (n - 1) / 2) * r * 0.7 + Math.sin(q * 6) * r * 0.2;
    const y = u.y - r * 0.4 - easeOut(q) * r * 1.6;
    card(
      g,
      x,
      y,
      r * 0.55,
      Math.sin(q * 8) * 0.3,
      PINK,
      f * Math.sin(Math.PI * q) * 1.5,
    );
  }
  dust(g, u.x, u.y - r * 0.5, r, t, f, 6);
  words(
    g,
    `+${n}`,
    u.x + r * 0.95,
    u.y - r * 1.1,
    r * 0.55,
    PINK,
    seg(t, 1000, 2300),
  );
};

const gift = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  const hits = s.hurt.length ? s.hurt : [u];
  const cx = hits.reduce((sum, h) => sum + h.x, 0) / hits.length;
  const cy = hits.reduce((sum, h) => sum + h.y, 0) / hits.length - r * 0.9;
  veil(g, s, t, cx, cy, r * 1.4);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const pop = easeBack(seg(t, 100, 600));
  const open = seg(t, 900, 1200);
  layer(g, f * clamp(pop * 2) * (1 - seg(t, 1300, 1700)), () =>
    place(
      g,
      cx,
      cy,
      Math.sin(t / 60) * 0.06 * seg(t, 500, 900) * (1 - open),
      pop,
      () => {
        const w = r * 0.55;
        glow(g, 0, 0, w * 2.4, PINK, 0.6);
        g.fillStyle = "#b03070";
        g.fillRect(-w / 2, -w / 2, w, w);
        g.fillStyle = `rgb(${GOLD})`;
        g.fillRect(-w * 0.08, -w / 2, w * 0.16, w);
        place(g, 0, -w / 2 - open * w * 0.8, -open * 0.8, 1, () => {
          g.fillStyle = "#c8407f";
          g.fillRect(-w * 0.58, -w * 0.18, w * 1.16, w * 0.2);
          g.fillStyle = `rgb(${GOLD})`;
          g.fillRect(-w * 0.08, -w * 0.18, w * 0.16, w * 0.2);
          g.beginPath();
          g.ellipse(-w * 0.18, -w * 0.3, w * 0.18, w * 0.1, 0.4, 0, TAU);
          g.ellipse(w * 0.18, -w * 0.3, w * 0.18, w * 0.1, -0.4, 0, TAU);
          g.fill();
        });
      },
    ),
  );
  hits.forEach((h, i) => {
    vine(
      g,
      cx,
      cy,
      h.x,
      h.y,
      { x: (i ? 1 : -1) * r * 0.8, y: -r * 0.5 },
      easeOut(seg(t, 1100, 1600)),
      ROSE,
      f,
      i * 3,
    );
    const hit = seg(t, 1550, 2100);
    if (hit > 0 && hit < 1) {
      glow(g, h.x, h.y, r * 1.6, ROSE, 1 - hit);
      for (let j = 0; j < 10; j++) {
        const a = (j / 10) * TAU;
        petal(
          g,
          h.x + Math.cos(a) * r * easeOut(hit),
          h.y + Math.sin(a) * r * 0.6 * easeOut(hit),
          r * 0.1,
          a + hit * 4,
          j % 2 ? ROSE : PINK,
          1 - hit,
        );
      }
    }
    words(
      g,
      "−2",
      h.x + r * 0.7,
      h.y - r * 0.6,
      r * 0.5,
      "255,140,170",
      seg(t, 1600, 2700),
    );
  });
  for (let i = 0; i < 20; i++) {
    const q = seg(t, 1000 + i * 20, 1900 + i * 20);
    if (q <= 0 || q >= 1) continue;
    const a = rnd(i * 5) * TAU;
    petal(
      g,
      cx + Math.cos(a) * r * 1.5 * easeOut(q),
      cy + Math.sin(a) * r * easeOut(q) + q * q * r,
      r * 0.08,
      a + q * 6,
      i % 2 ? ROSE : PINK,
      1 - q,
    );
  }
};

const woods = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  veil(g, s, t, u.x, u.y, r, "8,24,16");
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const grow = easeOut(seg(t, 150, 1100));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const x0 = u.x + Math.cos(a) * r * 1.1;
    const y0 = u.y + r * 0.3 + Math.sin(a) * r * 0.5;
    vine(
      g,
      x0,
      y0,
      u.x + Math.cos(a) * r * 0.35,
      u.y - r * 1.1,
      { x: Math.cos(a) * r * 0.4, y: -r * 0.2 },
      clamp(grow * 1.15 - i * 0.03),
      PALETTE[i % 5],
      f,
      i,
    );
  }
  layer(g, f * grow * (0.55 + 0.2 * Math.sin(t / 200)), () => {
    g.beginPath();
    g.ellipse(u.x, u.y - r * 0.3, r * 1.15, r * 1.3, 0, Math.PI, 0);
    g.strokeStyle = `rgba(${MINT},0.8)`;
    g.lineWidth = 3;
    g.stroke();
    glow(g, u.x, u.y - r * 0.3, r * 1.6, MINT, 0.35);
  });
  const foe = s.target;
  if (foe) {
    for (let i = 0; i < 18; i++) {
      const q = seg(t, 700 + i * 40, 1700 + i * 40);
      if (q <= 0 || q >= 1) continue;
      const e = easeOut(q);
      const a = rnd(i * 9) * TAU + q * 6;
      const x = mix(u.x, foe.x, e) + Math.cos(a) * r * 0.5 * (1 - e * 0.5);
      const y =
        mix(u.y, foe.y, e) +
        Math.sin(a) * r * 0.3 -
        Math.sin(Math.PI * e) * r * 0.8;
      layer(g, f * Math.sin(Math.PI * q), () =>
        place(g, x, y, a, 1, () => {
          g.beginPath();
          g.ellipse(0, 0, r * 0.12, r * 0.055, 0, 0, TAU);
          g.fillStyle = i % 3 ? "#6fcf78" : "#a8e86a";
          g.fill();
        }),
      );
    }
    const k = seg(t, 1500, 2100);
    if (k > 0) {
      layer(g, f * (1 - seg(t, 2100, s.ms)), () => {
        g.strokeStyle = "#3e8f48";
        g.lineWidth = r * 0.12;
        g.lineCap = "round";
        const d = r * 0.5 * easeBack(clamp(k * 1.3));
        g.beginPath();
        g.moveTo(foe.x - d, foe.y - d);
        g.lineTo(foe.x + d, foe.y + d);
        g.moveTo(foe.x + d, foe.y - d);
        g.lineTo(foe.x - d, foe.y + d);
        g.stroke();
      });
      flower(
        g,
        foe.x,
        foe.y,
        r * 0.16,
        PINK,
        f,
        t / 400,
        easeBack(clamp(k * 1.5)),
      );
    }
  }
  dust(g, u.x, u.y - r * 0.4, r * 1.1, t, f, 8);
};

const dream = (g, s, t) => {
  const u = s.me;
  const foe = s.target || u;
  const r = sizeOf(foe);
  veil(g, s, t, foe.x, foe.y, r * 1.2, "16,14,52");
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  layer(g, f * easeOut(seg(t, 200, 900)) * 0.55, () => {
    g.beginPath();
    g.arc(foe.x, foe.y, r * 0.8, 0, TAU);
    g.fillStyle = "rgba(30,30,90,0.7)";
    g.fill();
  });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + t / 1500;
    const k = easeOut(seg(t, 100 + i * 120, 700 + i * 120));
    cloud(
      g,
      foe.x + Math.cos(a) * r * 1.05,
      foe.y + Math.sin(a) * r * 0.55 + r * 0.15,
      r * 0.38 * k,
      f * k,
    );
  }
  moon(
    g,
    foe.x - r * 0.9,
    foe.y - r * 1.3,
    r * 0.3,
    f * easeOut(seg(t, 300, 900)),
    false,
  );
  for (let i = 0; i < 4; i++) {
    const q = ((t - 400) / 1300 + i / 4) % 1;
    if (t < 400) continue;
    const size = r * (0.22 + i * 0.05);
    layer(g, f * Math.sin(Math.PI * q), () => {
      g.font = `bold ${size}px ${HAND}, cursive`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = size * 0.18;
      g.strokeStyle = "rgba(30,20,70,0.9)";
      const x = foe.x + r * 0.5 + q * r * 0.8 + Math.sin(q * 6) * r * 0.15;
      const y = foe.y - r * 0.5 - q * r * 1.4;
      g.strokeText("z", x, y);
      g.fillStyle = `rgb(${SILVER})`;
      g.fillText("z", x, y);
    });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t / 900;
    twinkle(
      g,
      foe.x + Math.cos(a) * r * 1.4,
      foe.y + Math.sin(a) * r * 0.8,
      r * 0.07 * (0.6 + 0.4 * Math.sin(t / 120 + i)),
      i % 2 ? GOLD : SILVER,
      f,
      t / 300,
    );
  }
};

const fools = (g, s, t) => {
  const foe = s.target || s.me;
  const r = sizeOf(foe);
  veil(g, s, t, foe.x, foe.y, r);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const pop = easeBack(seg(t, 500, 1000));
  dust(g, foe.x, foe.y - r * 0.4, r, t, gate(t, 0, 300, 900, 1300) * f, 11);
  const burst = seg(t, 400, 900);
  if (burst > 0 && burst < 1) {
    ring(
      g,
      foe.x,
      foe.y,
      r * mix(0.3, 1.5, easeOut(burst)),
      PINK,
      5 * (1 - burst),
      1 - burst,
    );
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      twinkle(
        g,
        foe.x + Math.cos(a) * r * 1.2 * easeOut(burst),
        foe.y + Math.sin(a) * r * 0.8 * easeOut(burst),
        r * 0.1,
        PALETTE[i % 5],
        1 - burst,
        burst * 3,
      );
    }
  }
  layer(g, f * clamp(pop * 3), () => {
    for (const side of [-1, 1]) {
      const wiggle = Math.sin(t / 140 + side) * 0.12;
      place(
        g,
        foe.x + side * r * 0.3,
        foe.y - r * 0.55,
        side * 0.35 + wiggle,
        pop,
        () => {
          g.beginPath();
          g.ellipse(0, -r * 0.45, r * 0.16, r * 0.5, 0, 0, TAU);
          g.fillStyle = "#8a7a74";
          g.fill();
          g.strokeStyle = "#3d2e2a";
          g.lineWidth = 2.5;
          g.stroke();
          g.beginPath();
          g.ellipse(0, -r * 0.42, r * 0.08, r * 0.36, 0, 0, TAU);
          g.fillStyle = "#c9a59a";
          g.fill();
        },
      );
    }
  });
  for (let i = 0; i < 3; i++) {
    const q = seg(t, 1000 + i * 200, 2000 + i * 200);
    if (q <= 0 || q >= 1) continue;
    note(
      g,
      foe.x + r * (0.7 + i * 0.25),
      foe.y - r * (0.6 + q * 1.2),
      r * 0.16,
      PINK,
      f * Math.sin(Math.PI * q),
      Math.sin(q * 8) * 0.4,
    );
  }
};

const glance = (g, s, t) => {
  const u = s.me;
  const foe = s.target || u;
  const r = sizeOf(u);
  veil(g, s, t, (u.x + foe.x) / 2, (u.y + foe.y) / 2, r * 1.6);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const ex = u.x;
  const ey = u.y - r * 1.25;
  const open = easeOut(seg(t, 200, 600)) * (1 - easeIn(seg(t, 1500, 1800)));
  layer(g, f, () => {
    glow(g, ex, ey, r * 1.2, LILAC, 0.6 * open);
    g.save();
    g.beginPath();
    g.moveTo(ex - r * 0.55, ey);
    g.quadraticCurveTo(ex, ey - r * 0.42 * open, ex + r * 0.55, ey);
    g.quadraticCurveTo(ex, ey + r * 0.42 * open, ex - r * 0.55, ey);
    g.closePath();
    g.fillStyle = "#fffaf2";
    g.fill();
    g.strokeStyle = "#5a2d7a";
    g.lineWidth = 3;
    g.stroke();
    g.clip();
    const look = Math.atan2(foe.y - ey, foe.x - ex);
    const ix = ex + Math.cos(look) * r * 0.12;
    const iy = ey + Math.sin(look) * r * 0.08;
    g.beginPath();
    g.arc(ix, iy, r * 0.2, 0, TAU);
    g.fillStyle = "#8b5cd6";
    g.fill();
    g.beginPath();
    g.arc(ix, iy, r * 0.09, 0, TAU);
    g.fillStyle = "#1a0a26";
    g.fill();
    g.beginPath();
    g.arc(ix - r * 0.05, iy - r * 0.05, r * 0.04, 0, TAU);
    g.fillStyle = "#fff";
    g.fill();
    g.restore();
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      g.beginPath();
      g.moveTo(ex + Math.cos(a) * r * 0.5, ey + Math.sin(a) * r * 0.32 * open);
      g.lineTo(ex + Math.cos(a) * r * 0.66, ey + Math.sin(a) * r * 0.5 * open);
      g.strokeStyle = "#5a2d7a";
      g.lineWidth = 2;
      g.stroke();
    }
  });
  const shot = seg(t, 700, 1100);
  if (shot > 0 && shot < 1) {
    const e = easeIn(shot);
    for (let i = 0; i < 10; i++) {
      const q = clamp(e - i * 0.04);
      twinkle(
        g,
        mix(ex, foe.x, q),
        mix(ey, foe.y, q),
        r * 0.14 * (1 - i / 10),
        i % 2 ? LILAC : SILVER,
        1 - i / 10,
        t / 100,
      );
    }
  }
  const hit = seg(t, 1100, 1700);
  if (hit > 0 && hit < 1) {
    glow(g, foe.x, foe.y, r * 1.8, LILAC, 1 - hit);
    ring(
      g,
      foe.x,
      foe.y,
      r * mix(0.3, 1.8, easeOut(hit)),
      LILAC,
      6 * (1 - hit),
      1 - hit,
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      twinkle(
        g,
        foe.x + Math.cos(a) * r * 1.3 * easeOut(hit),
        foe.y + Math.sin(a) * r * 0.9 * easeOut(hit),
        r * 0.1,
        PALETTE[i % 5],
        1 - hit,
        hit * 4,
      );
    }
  }
  words(
    g,
    "−2",
    foe.x + r * 0.7,
    foe.y - r * 0.6,
    r * 0.55,
    "255,150,190",
    seg(t, 1150, 2200),
  );
};

const fairFolk = (g, s, t) => {
  const u = s.me;
  const aim = s.gift === "heal" ? s.target || u : u;
  const r = sizeOf(aim);
  veil(g, s, t, aim.x, aim.y, r);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.4;
    const q = easeOut(seg(t, i * 80, 900 + i * 80));
    const d = mix(Math.max(s.width, s.height) * 0.5, r * 1.1, q);
    const spin = t / 500 + (i / 6) * TAU;
    const x = mix(aim.x + Math.cos(a) * d, aim.x + Math.cos(spin) * r * 1.1, q);
    const y = mix(aim.y + Math.sin(a) * d, aim.y + Math.sin(spin) * r * 0.5, q);
    fairy(g, x, y, r * 0.1, t, PALETTE[i % 5], f, i);
    dust(g, x, y, r * 0.25, t, f * 0.6, i * 17, 0.6, 5);
  }
  if (s.gift === "heal") {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      flower(
        g,
        aim.x + Math.cos(a) * r * 0.85,
        aim.y + r * 0.25 + Math.sin(a) * r * 0.4,
        r * 0.13,
        PALETTE[i % 5],
        f,
        a + t / 900,
        easeBack(seg(t, 800 + i * 60, 1200 + i * 60)),
      );
    }
    glow(g, aim.x, aim.y, r * 1.5, MINT, f * 0.5 * seg(t, 900, 1300));
    words(
      g,
      "+2",
      aim.x + r * 0.8,
      aim.y - r * 0.9,
      r * 0.55,
      MINT,
      seg(t, 1100, 2400),
    );
  } else {
    for (let i = 0; i < 2; i++) {
      const q = seg(t, 900 + i * 250, 2100 + i * 250);
      if (q <= 0 || q >= 1) continue;
      card(
        g,
        aim.x + (i ? 1 : -1) * r * 0.45 + Math.sin(q * 6) * r * 0.15,
        aim.y - r * 0.4 - easeOut(q) * r * 1.4,
        r * 0.55,
        Math.sin(q * 7 + i) * 0.3,
        PINK,
        f * Math.sin(Math.PI * q) * 1.5,
      );
    }
    words(
      g,
      "+2",
      aim.x + r * 0.9,
      aim.y - r * 1.1,
      r * 0.55,
      PINK,
      seg(t, 1100, 2400),
    );
  }
};

const EMERALD = "120,235,140";
const KIND_HUE = {
  greed: GOLD,
  jealousy: EMERALD,
  invisibility: SILVER,
  love: PINK,
  rhyme: LILAC,
  sleep: "150,170,255",
};

const glamourCard = (g, image, x, y, w, turn, flip, hue, alpha) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, 1, () => {
      const h = w * 1.4;
      glow(g, 0, 0, w * 1.6, hue, 0.7);
      g.save();
      g.scale(Math.max(0.02, Math.abs(Math.cos(flip * Math.PI))), 1);
      g.beginPath();
      g.roundRect(-w / 2, -h / 2, w, h, w * 0.06);
      g.save();
      g.shadowColor = "rgba(0,0,0,0.5)";
      g.shadowBlur = w * 0.15;
      if (flip < 0.5) {
        const back = g.createLinearGradient(0, -h / 2, 0, h / 2);
        back.addColorStop(0, "#6b4aa8");
        back.addColorStop(1, "#2b1a4d");
        g.fillStyle = back;
        g.fill();
      } else {
        g.fillStyle = "#1b1030";
        g.fill();
      }
      g.restore();
      if (flip < 0.5) {
        flower(g, 0, 0, w * 0.18, hue, 1, flip * 6);
        twinkle(g, 0, -h * 0.3, w * 0.08, GOLD, 1);
        twinkle(g, 0, h * 0.3, w * 0.08, GOLD, 1);
      } else {
        g.save();
        g.clip();
        if (image?.complete && image.naturalWidth)
          g.drawImage(image, -w / 2, -h / 2, w, h);
        g.restore();
      }
      g.beginPath();
      g.roundRect(-w / 2, -h / 2, w, h, w * 0.06);
      g.strokeStyle = `rgb(${GOLD})`;
      g.lineWidth = Math.max(2, w * 0.025);
      g.stroke();
      g.restore();
    }),
  );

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

const flipScene = (g, s, t) => {
  const u = s.me;
  const r = sizeOf(u);
  const key = s.glamour?.key;
  const hue = KIND_HUE[key] || LILAC;
  veil(g, s, t, u.x, u.y, r);
  const f = gate(t, 0, 300, s.ms - 450, s.ms);
  const w = Math.min(s.width, s.height) * 0.24;
  const cx = clamp(u.x, w, s.width - w);
  const cy = clamp(u.y - r * 2.2, w * 0.8, s.height - w * 0.8);
  const rise = easeBack(seg(t, 100, 700));
  const flip = easeBoth(seg(t, 700, 1200));
  const away = easeIn(seg(t, 2300, s.ms - 100));
  const x = mix(mix(u.x, cx, rise), u.x, away);
  const y = mix(mix(u.y, cy, rise), u.y, away);
  const size = w * mix(0.3, 1, rise) * mix(1, 0.15, away);
  circleOf(g, x, y, size * 0.9, t, gate(t, 600, 900, 2200, 2500) * f, 2, hue);
  glamourCard(
    g,
    s.glamour?.image,
    x,
    y,
    size,
    Math.sin(t / 400) * 0.04 * (1 - away),
    flip,
    hue,
    f * clamp(rise * 3),
  );
  const pop = seg(t, 1150, 1700);
  if (pop > 0 && pop < 1) {
    ring(g, x, y, w * mix(0.5, 1.4, easeOut(pop)), hue, 6 * (1 - pop), 1 - pop);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      twinkle(
        g,
        x + Math.cos(a) * w * 0.9 * easeOut(pop),
        y + Math.sin(a) * w * 1.1 * easeOut(pop),
        w * 0.05,
        PALETTE[i % 5],
        1 - pop,
        pop * 3,
      );
    }
  }
  dust(g, x, y, size * 0.9, t, f * 0.8, 21);
  if (key === "invisibility") {
    const fade = gate(t, 2400, 2700, s.ms - 300, s.ms);
    for (const unit of s.fighters.filter((one) => one.owner === u.owner)) {
      layer(g, fade * (0.5 + 0.3 * Math.sin(t / 90)), () => {
        g.beginPath();
        g.arc(unit.x, unit.y, unit.r * 1.05, 0, TAU);
        g.fillStyle = "rgba(225,235,255,0.55)";
        g.fill();
      });
      dust(g, unit.x, unit.y, unit.r * 1.6, t, fade, 31, -0.5, 10);
    }
  }
  const land = seg(t, s.ms - 450, s.ms);
  if (land > 0)
    ring(
      g,
      u.x,
      u.y,
      r * mix(0.4, 1.3, easeOut(land)),
      hue,
      4 * (1 - land),
      1 - land,
      0.5,
    );
};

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
  "titania/met-by-moonlight": { ms: 2600, draw: moonlight },
  "titania/queen-of-the-fairies": { ms: 2500, draw: queen },
  "titania/whisked-away": { ms: 2400, draw: whisked },
  "titania/the-moon-looks-down": { ms: 2600, draw: moonLooks },
  "titania/fairy-song": { ms: 2400, draw: song },
  "titania/as-wise-as-beautiful": { ms: 2400, draw: wise },
  "titania/parting-gift": { ms: 2800, draw: gift },
  "titania/protection-of-the-fairy-woods": { ms: 2600, draw: woods },
  "titania/but-a-dream": { ms: 2600, draw: dream },
  "titania/what-fools-these-mortals-be": { ms: 2400, draw: fools },
  "titania/a-momentary-glance": { ms: 2400, draw: glance },
  "titania/gift-of-the-fair-folk": { ms: 2500, draw: fairFolk },
  "titania/glamour-flip": { ms: 3200, draw: flipScene },
  "titania/glamour-greed": { ms: 2400, draw: greed },
  "titania/glamour-jealousy": { ms: 2400, draw: jealousy },
  "titania/glamour-love": { ms: 2600, draw: love },
  "titania/glamour-rhyme": { ms: 2600, draw: rhyme },
  "titania/glamour-sleep": { ms: 2300, draw: sleepy },
};
