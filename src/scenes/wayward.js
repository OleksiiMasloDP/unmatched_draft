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
const DROP_EVERY = 240;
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

const BOOK = { w: 498, h: 626, cx: 245, cy: 249, r: 172 };
const COLUMNS = [
  [65, 161],
  [161, 249],
  [249, 340],
  [340, 432],
];
const PAGE = [392, 606];
const ORDER = ["brew", "stir", "curse", "haste"];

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

  layer(g, gate(t, 0, 350, end - 500, end) * 0.72, () => {
    g.fillStyle = "rgba(10,6,16,0.9)";
    g.fillRect(0, 0, W, H);
  });

  const appear = easeOut(seg(t, 100, 550)) * out;
  if (appear <= 0.01) return;
  const k = Math.min((H * 0.92) / BOOK.h, (W * 0.9) / BOOK.w);
  const left = W / 2 - (BOOK.w * k) / 2;
  const topY = H / 2 - (BOOK.h * k) / 2 + (1 - appear) * H * 0.04;
  const at = (x, y) => ({ x: left + x * k, y: topY + y * k });
  const pool = at(BOOK.cx, BOOK.cy);
  const R = BOOK.r * k;

  const landed = brewed.map((_, i) =>
    seg(t, 900 + i * DROP_EVERY + FALL, 900 + i * DROP_EVERY + FALL + 1),
  );
  const done = easeOut(seg(t, burst - 150, burst + 350));
  const boil = clamp(
    0.2 +
      (landed.reduce((sum, v) => sum + v, 0) / Math.max(1, brewed.length)) *
        0.4 +
      gate(t, ready, ready + 300, burst + 600, burst + 1600) * 0.4,
  );

  layer(g, appear, () => {
    const book = s.book;
    if (book?.complete && book.naturalWidth)
      g.drawImage(book, left, topY, BOOK.w * k, BOOK.h * k);

    g.save();
    g.beginPath();
    g.arc(pool.x, pool.y, R, 0, TAU);
    g.clip();
    layer(g, done * 0.6, () => {
      g.fillStyle = `rgb(${hue})`;
      g.fillRect(pool.x - R, pool.y - R, R * 2, R * 2);
    });
    layer(
      g,
      0.25 + boil * 0.35,
      () => {
        for (let i = 0; i < 4; i++) {
          const a = t / (900 - i * 120) + i * 1.7;
          g.beginPath();
          g.arc(pool.x, pool.y, R * (0.3 + i * 0.17), a, a + Math.PI * 1.2);
          g.strokeStyle = `rgba(${done > 0.2 ? hue : "220,255,170"},0.5)`;
          g.lineWidth = R * 0.025;
          g.stroke();
        }
        const count = 6 + Math.round(boil * 14);
        for (let i = 0; i < count; i++) {
          const speed = 420 + rnd(i * 5) * 520;
          const q = ((t + rnd(i * 11) * speed) / speed) % 1;
          const a = rnd(i * 17) * TAU;
          const d = Math.sqrt(rnd(i * 23)) * R * 0.85;
          const br = R * (0.03 + rnd(i * 29) * 0.05) * Math.sin(Math.PI * q);
          if (br < 0.5) continue;
          g.beginPath();
          g.arc(pool.x + Math.cos(a) * d, pool.y + Math.sin(a) * d, br, 0, TAU);
          g.strokeStyle = "rgba(240,255,220,0.8)";
          g.lineWidth = Math.max(1, R * 0.008);
          g.stroke();
        }
      },
      true,
    );
    g.restore();
    glow(
      g,
      pool.x,
      pool.y,
      R * 1.3,
      hue,
      done * (0.35 + 0.15 * Math.sin(t / 160)),
    );
  });

  brewed.forEach((kind, i) => {
    const start = 900 + i * DROP_EVERY;
    const q = seg(t, start, start + FALL);
    const a = rnd(i * 31 + 3) * TAU;
    const d = (0.25 + rnd(i * 37) * 0.45) * R;
    const spot = { x: pool.x + Math.cos(a) * d, y: pool.y + Math.sin(a) * d };
    if (q > 0 && q < 1) {
      const e = easeIn(q);
      const r = R * 0.2 * mix(1.6, 0.7, e);
      layer(g, Math.min(1, q * 4), () => {
        glow(
          g,
          spot.x,
          spot.y,
          r * 2,
          needs.has(kind) ? hue : "255,240,210",
          0.35,
        );
        icon(
          g,
          images[kind],
          spot.x,
          spot.y,
          r,
          (1 - e) * (i % 2 ? 1.2 : -1.2),
        );
      });
    }
    const sink = seg(t, start + FALL, start + FALL + 600);
    if (sink > 0 && sink < 1) {
      layer(g, (1 - sink) * 0.8, () =>
        icon(g, images[kind], spot.x, spot.y, R * 0.14 * (1 - sink * 0.6), 0),
      );
      for (let j = 0; j < 2; j++) {
        const w = clamp(sink * 1.2 - j * 0.25);
        ring(
          g,
          spot.x,
          spot.y,
          R * mix(0.08, 0.35, easeOut(w)),
          "235,255,200",
          3 * (1 - w),
          (1 - w) * 0.9,
        );
      }
    }
  });

  const pulse = 0.5 + 0.5 * Math.sin(t / 150);
  const row = at(BOOK.cx, BOOK.cy + BOOK.r * 0.62);
  layer(g, gate(t, 600, 900, end - 520, end) * appear, () => {
    g.fillStyle = "rgba(10,7,5,0.6)";
    g.beginPath();
    g.roundRect(
      row.x - R * 0.62,
      row.y - R * 0.17,
      R * 1.24,
      R * 0.44,
      R * 0.1,
    );
    g.fill();
    KINDS.forEach((kind, i) => {
      const x = row.x + (i - 1) * R * 0.4;
      const count = brewed.filter(
        (item, j) => item === kind && landed[j] > 0,
      ).length;
      const lastHit = brewed.reduce(
        (when, item, j) => (item === kind ? 900 + j * DROP_EVERY + FALL : when),
        -1e9,
      );
      const bump =
        lastHit > 0 && t > lastHit ? 1 - seg(t, lastHit, lastHit + 260) : 0;
      const lit = t >= 450 && needs.has(kind);
      badge(
        g,
        images[kind],
        x,
        row.y - R * 0.02,
        R * 0.11,
        count,
        t < 450 || lit,
        lit ? pulse : 0,
        hue,
        bump,
      );
    });
  });

  const pick = ORDER.indexOf(s.spell);
  const mark = easeOut(seg(t, 450, 850)) * gate(t, 0, 1, end - 520, end);
  if (pick >= 0 && mark > 0) {
    COLUMNS.forEach(([x0, x1], i) => {
      const a = at(x0, PAGE[0]);
      const b = at(x1, PAGE[1]);
      if (i === pick) {
        glow(
          g,
          (a.x + b.x) / 2,
          (a.y + b.y) / 2,
          (b.y - a.y) * 0.8,
          hue,
          mark * (0.3 + 0.25 * pulse),
        );
        layer(g, mark, () => {
          g.beginPath();
          g.roundRect(a.x + 2, a.y, b.x - a.x - 4, b.y - a.y, 8);
          g.strokeStyle = `rgba(${hue},${0.75 + 0.25 * pulse})`;
          g.lineWidth = 5;
          g.stroke();
        });
      } else {
        layer(g, mark * 0.55, () => {
          g.fillStyle = "rgba(20,12,8,0.85)";
          g.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
        });
      }
    });
  }

  const steam = gate(t, burst - 100, burst + 300, end - 600, end);
  if (steam > 0) {
    for (let i = 0; i < 20; i++) {
      const speed = 1500 + rnd(i * 7) * 900;
      const q = ((t + rnd(i * 13) * speed) / speed) % 1;
      const a = rnd(i * 3) * TAU;
      const d = rnd(i * 19) * R * 0.8;
      puff(
        g,
        pool.x + Math.cos(a) * d,
        pool.y + Math.sin(a) * d - q * R * 0.6,
        R * (0.15 + q * 0.3),
        hue,
        steam * 0.3 * (1 - q),
      );
    }
  }

  const blast = seg(t, burst, burst + 700);
  if (blast > 0 && blast < 1) {
    ring(
      g,
      pool.x,
      pool.y,
      R * mix(0.4, 1.5, easeOut(blast)),
      hue,
      10 * (1 - blast),
      1 - blast,
    );
    sparks(g, pool.x, pool.y, blast, {
      count: 34,
      reach: R * 1.4,
      color: hue,
      seed: 91,
      width: 5,
    });
  }

  const word = seg(t, 500, 1000);
  const fade = gate(t, 500, 700, end - 520, end);
  const lift = mix(
    R * 0.55,
    R * 0.12,
    easeBoth(seg(t, burst - 200, burst + 300)),
  );
  title(
    g,
    s.title,
    pool.x,
    pool.y - lift,
    mix(R * 0.24, R * 0.3, seg(t, burst, burst + 300)),
    hue,
    word,
    fade,
  );
};

const number = (g, text, x, y, size, hue, k) => {
  if (k <= 0 || k >= 1) return;
  layer(g, 1 - easeIn(seg(k, 0.6, 1)), () =>
    place(
      g,
      x,
      y - easeOut(k) * size * 1.6,
      0,
      mix(0.5, 1, easeBack(seg(k, 0, 0.35))),
      () => {
        g.font = `bold ${size}px ${HAND}, cursive`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineJoin = "round";
        g.lineWidth = size * 0.2;
        g.strokeStyle = "rgba(14,8,18,0.95)";
        g.strokeText(text, 0, 0);
        g.fillStyle = `rgb(${hue})`;
        g.fillText(text, 0, 0);
      },
    ),
  );
};

const SMOKE = "46,24,58";
const GREEN = "150,255,120";
const VIOLET = "190,110,255";

const smoke = (g, x, y, r, t, hue, alpha, seed, rise = 1) => {
  if (alpha <= 0) return;
  for (let i = 0; i < 14; i++) {
    const speed = 1300 + rnd(seed + i * 3) * 900;
    const q = ((t + rnd(seed + i * 5) * speed) / speed) % 1;
    const a = rnd(seed + i * 7) * TAU;
    const px = x + Math.cos(a) * r * 0.7 + Math.sin(q * 5 + i) * r * 0.2;
    const py = y + Math.sin(a) * r * 0.3 - q * r * 1.6 * rise;
    const size = r * (0.35 + q * 0.6);
    puff(g, px, py, size, SMOKE, alpha * 0.55 * Math.sin(Math.PI * q));
    puff(g, px, py, size * 0.6, hue, alpha * 0.22 * Math.sin(Math.PI * q));
  }
};

const glyph = (g, size, seed) => {
  g.beginPath();
  const n = 2 + Math.floor(rnd(seed) * 3);
  for (let i = 0; i < n; i++) {
    const x0 = (rnd(seed + i * 3 + 1) - 0.5) * size;
    const y0 = (rnd(seed + i * 3 + 2) - 0.5) * size * 1.4;
    const x1 = (rnd(seed + i * 3 + 3) - 0.5) * size;
    const y1 = (rnd(seed + i * 3 + 4) - 0.5) * size * 1.4;
    g.moveTo(x0, y0);
    if (rnd(seed + i * 9) > 0.6) g.arc(x0, y0, size * 0.22, 0, Math.PI * 1.3);
    else g.lineTo(x1, y1);
  }
  g.stroke();
};

const sigil = (g, x, y, r, t, hue, alpha, squash = 0.5) =>
  layer(
    g,
    alpha,
    () => {
      g.save();
      g.translate(x, y);
      g.scale(1, squash);
      g.shadowColor = `rgba(${hue},1)`;
      g.shadowBlur = 14;
      g.strokeStyle = `rgba(${hue},0.95)`;
      g.lineCap = "round";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(0, 0, r * 0.78, 0, TAU);
      g.stroke();
      g.save();
      g.rotate(t / 1800);
      for (let i = 0; i < 14; i++) {
        g.save();
        g.rotate((i / 14) * TAU);
        g.translate(0, -r * 0.89);
        glyph(g, r * 0.09, i * 13 + 5);
        g.restore();
      }
      g.restore();
      g.save();
      g.rotate(-t / 1200);
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i <= 5; i++) {
        const a = (i * 2 * TAU) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r * 0.78;
        const py = Math.sin(a) * r * 0.78;
        if (i) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.stroke();
      g.beginPath();
      g.arc(0, 0, r * 0.3, 0, TAU);
      g.stroke();
      g.restore();
      g.restore();
    },
    true,
  );

const witchfire = (g, x, y, w, h, t, hue, alpha, seed) =>
  layer(
    g,
    alpha,
    () => {
      for (let i = 0; i < 5; i++) {
        const k = (i / 4 - 0.5) * 2;
        const flick = 0.7 + 0.3 * Math.sin(t / 60 + seed + i * 2.1);
        const fh = h * flick * (1 - Math.abs(k) * 0.4);
        const fx = x + k * w * 0.35;
        const sway = Math.sin(t / 110 + i + seed) * w * 0.12;
        g.beginPath();
        g.moveTo(fx - w * 0.16, y);
        g.bezierCurveTo(
          fx - w * 0.2,
          y - fh * 0.5,
          fx + sway - w * 0.05,
          y - fh * 0.7,
          fx + sway,
          y - fh,
        );
        g.bezierCurveTo(
          fx + sway + w * 0.06,
          y - fh * 0.6,
          fx + w * 0.2,
          y - fh * 0.4,
          fx + w * 0.16,
          y,
        );
        g.closePath();
        const fill = g.createLinearGradient(0, y, 0, y - fh);
        fill.addColorStop(0, "rgba(255,255,255,0.9)");
        fill.addColorStop(0.25, `rgba(${hue},0.9)`);
        fill.addColorStop(1, `rgba(${hue},0)`);
        g.fillStyle = fill;
        g.fill();
      }
    },
    true,
  );

const bat = (g, x, y, size, flap, turn, alpha) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, 1, () => {
      const lift = Math.sin(flap) * size * 0.5;
      g.fillStyle = "#120a16";
      g.strokeStyle = "rgba(190,140,255,0.5)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, -size * 0.15);
      g.quadraticCurveTo(-size * 0.5, -size * 0.3 - lift, -size, -lift * 1.2);
      g.quadraticCurveTo(
        -size * 0.8,
        size * 0.05,
        -size * 0.65,
        size * 0.15 - lift * 0.3,
      );
      g.quadraticCurveTo(-size * 0.5, size * 0.05, -size * 0.35, size * 0.22);
      g.quadraticCurveTo(-size * 0.2, size * 0.1, 0, size * 0.25);
      g.quadraticCurveTo(size * 0.2, size * 0.1, size * 0.35, size * 0.22);
      g.quadraticCurveTo(
        size * 0.5,
        size * 0.05,
        size * 0.65,
        size * 0.15 - lift * 0.3,
      );
      g.quadraticCurveTo(size * 0.8, size * 0.05, size, -lift * 1.2);
      g.quadraticCurveTo(size * 0.5, -size * 0.3 - lift, 0, -size * 0.15);
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(0, -size * 0.05, size * 0.14, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(255,90,90,0.9)";
      g.fillRect(-size * 0.07, -size * 0.09, size * 0.04, size * 0.04);
      g.fillRect(size * 0.03, -size * 0.09, size * 0.04, size * 0.04);
    }),
  );

const skull = (g, x, y, size, hue, glowing, alpha) =>
  layer(g, alpha, () => {
    glow(g, x, y, size * 2.2, hue, 0.5 * alpha);
    g.fillStyle = "rgba(235,225,245,0.92)";
    g.strokeStyle = "#1a0c22";
    g.lineWidth = size * 0.06;
    g.beginPath();
    g.arc(x, y - size * 0.15, size * 0.55, Math.PI * 0.85, Math.PI * 0.15);
    g.lineTo(x + size * 0.32, y + size * 0.45);
    g.lineTo(x - size * 0.32, y + size * 0.45);
    g.closePath();
    g.fill();
    g.stroke();
    for (const side of [-1, 1]) {
      g.beginPath();
      g.ellipse(
        x + side * size * 0.22,
        y - size * 0.08,
        size * 0.15,
        size * 0.18,
        0,
        0,
        TAU,
      );
      g.fillStyle = "#14081a";
      g.fill();
      glow(
        g,
        x + side * size * 0.22,
        y - size * 0.08,
        size * 0.22,
        hue,
        glowing,
      );
      g.beginPath();
      g.arc(x + side * size * 0.22, y - size * 0.08, size * 0.06, 0, TAU);
      g.fillStyle = `rgba(${hue},${glowing})`;
      g.fill();
    }
    g.beginPath();
    g.moveTo(x, y + size * 0.08);
    g.lineTo(x - size * 0.07, y + size * 0.24);
    g.lineTo(x + size * 0.07, y + size * 0.24);
    g.closePath();
    g.fillStyle = "#14081a";
    g.fill();
    g.strokeStyle = "#14081a";
    g.lineWidth = size * 0.04;
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(x + i * size * 0.1, y + size * 0.32);
      g.lineTo(x + i * size * 0.1, y + size * 0.45);
      g.stroke();
    }
  });

const slash = (g, x, y, r, k, hue) => {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 3; i++) {
    const q = clamp(k * 1.6 - i * 0.15);
    if (q <= 0) continue;
    const off = (i - 1) * r * 0.35;
    const x0 = x - r * 0.9 + off;
    const y0 = y - r * 1;
    const x1 = x + r * 0.6 + off;
    const y1 = y + r * 0.9;
    const e = easeOut(clamp(q * 2));
    layer(g, 1 - easeIn(clamp(q * 1.4 - 0.4)), () => {
      g.save();
      g.shadowColor = `rgba(${hue},1)`;
      g.shadowBlur = 18;
      g.strokeStyle = "rgba(255,240,255,0.95)";
      g.lineCap = "round";
      g.lineWidth = r * 0.1 * (1 - Math.abs(e - 0.5));
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(
        x0 + r * 0.6,
        mix(y0, y1, 0.4),
        mix(x0, x1, e),
        mix(y0, y1, e),
      );
      g.stroke();
      g.restore();
    });
  }
};

const hourglass = (g, x, y, size, k, hue, alpha) =>
  layer(g, alpha, () =>
    place(g, x, y, Math.PI * easeBoth(seg(k, 0.55, 0.8)), 1, () => {
      glow(g, 0, 0, size * 1.6, hue, 0.6);
      g.strokeStyle = "#d9b870";
      g.lineWidth = size * 0.08;
      g.beginPath();
      g.moveTo(-size * 0.45, -size * 0.7);
      g.lineTo(size * 0.45, -size * 0.7);
      g.moveTo(-size * 0.45, size * 0.7);
      g.lineTo(size * 0.45, size * 0.7);
      g.stroke();
      g.beginPath();
      g.moveTo(-size * 0.35, -size * 0.66);
      g.quadraticCurveTo(-size * 0.35, -size * 0.1, -size * 0.05, 0);
      g.quadraticCurveTo(-size * 0.35, size * 0.1, -size * 0.35, size * 0.66);
      g.lineTo(size * 0.35, size * 0.66);
      g.quadraticCurveTo(size * 0.35, size * 0.1, size * 0.05, 0);
      g.quadraticCurveTo(size * 0.35, -size * 0.1, size * 0.35, -size * 0.66);
      g.closePath();
      g.fillStyle = "rgba(255,240,220,0.18)";
      g.fill();
      g.lineWidth = size * 0.04;
      g.strokeStyle = "rgba(255,240,220,0.8)";
      g.stroke();
      const sand = clamp(seg(k, 0, 0.55));
      g.fillStyle = `rgb(${hue})`;
      g.beginPath();
      g.moveTo(-size * 0.3 * (1 - sand), -size * 0.1 - size * 0.5 * (1 - sand));
      g.lineTo(size * 0.3 * (1 - sand), -size * 0.1 - size * 0.5 * (1 - sand));
      g.lineTo(0, -size * 0.05);
      g.fill();
      g.beginPath();
      g.moveTo(-size * 0.32, size * 0.64);
      g.lineTo(size * 0.32, size * 0.64);
      g.lineTo(0, size * 0.64 - size * 0.5 * sand);
      g.fill();
      if (sand > 0 && sand < 1)
        g.fillRect(-size * 0.015, -size * 0.05, size * 0.03, size * 0.68);
    }),
  );

const spiral = (g, image, cx, cy, r, k, alpha, seed) => {
  for (let i = 0; i < 3; i++) {
    const q = clamp(k * 1.3 - i * 0.12);
    if (q <= 0 || q >= 1) continue;
    const a = q * TAU * 1.6 + (i * TAU) / 3 + seed;
    const rr = r * mix(1.1, 0.3, q);
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr * 0.45 - q * r * 1.2;
    layer(g, alpha * Math.sin(Math.PI * q), () =>
      icon(g, image, x, y, r * 0.22, a),
    );
  }
};

const effect = (g, s, t) => {
  const hue = HUES[s.spell] || HUES.brew;
  const unit = s.hurt?.[0] || s.me;
  if (!unit) return;
  const end = s.ms;
  const r = (unit.r || 38) * 2.5;
  const fade = 1 - easeIn(seg(t, end - 400, end));
  const images = Object.fromEntries(
    (s.kinds || []).map((item) => [item.key, item.image]),
  );
  const under = unit.y + r * 0.35;
  layer(g, gate(t, 0, 300, end - 500, end) * 0.55, () => {
    const dim = g.createRadialGradient(
      unit.x,
      unit.y,
      r * 0.8,
      unit.x,
      unit.y,
      Math.max(s.width, s.height) * 0.6,
    );
    dim.addColorStop(0, "rgba(14,6,20,0)");
    dim.addColorStop(1, "rgba(14,6,20,0.9)");
    g.fillStyle = dim;
    g.fillRect(0, 0, s.width, s.height);
  });

  if (s.spell === "brew") {
    sigil(
      g,
      unit.x,
      under,
      r * 1.1,
      t,
      GREEN,
      gate(t, 0, 300, end - 700, end) * fade,
    );
    smoke(
      g,
      unit.x,
      under,
      r,
      t,
      GREEN,
      gate(t, 0, 400, end - 700, end) * fade,
      3,
    );
    witchfire(
      g,
      unit.x,
      under,
      r * 1.4,
      r * 1.3,
      t,
      GREEN,
      gate(t, 150, 450, 1500, 2000) * fade,
      1,
    );
    spiral(g, images.snake, unit.x, unit.y, r, seg(t, 200, 1800), fade, 0);
    const k = seg(t, 900, 1500);
    if (k > 0 && k < 1)
      ring(
        g,
        unit.x,
        unit.y,
        r * mix(0.6, 1.7, easeOut(k)),
        GREEN,
        5 * (1 - k),
        1 - k,
        0.5,
      );
    number(
      g,
      "+1",
      unit.x,
      unit.y - r * 0.9,
      r * 0.6,
      GREEN,
      seg(t, 1000, 2400),
    );
    const c = seg(t, 1200, 2300);
    if (c > 0 && c < 1 && s.me) {
      const cx = s.me.x - r * 0.8;
      const cy = s.me.y - r * 0.4 - easeOut(c) * r * 1.2;
      smoke(
        g,
        cx,
        cy + r * 0.3,
        r * 0.5,
        t,
        VIOLET,
        Math.sin(Math.PI * c) * fade,
        9,
      );
      layer(g, Math.sin(Math.PI * c) * fade, () =>
        place(
          g,
          cx,
          cy,
          Math.sin(c * 4) * 0.15,
          mix(0.4, 1, easeBack(clamp(c * 2))),
          () => {
            glow(g, 0, 0, r * 0.6, VIOLET, 0.6);
            g.fillStyle = "#2a1636";
            g.strokeStyle = "#d9b870";
            g.lineWidth = 3;
            g.beginPath();
            g.roundRect(-r * 0.25, -r * 0.36, r * 0.5, r * 0.72, r * 0.05);
            g.fill();
            g.stroke();
            g.strokeStyle = `rgba(${VIOLET},0.9)`;
            g.lineWidth = 2;
            glyph(g, r * 0.3, 77);
          },
        ),
      );
    }
  } else if (s.spell === "stir") {
    const from = s.from || unit;
    sigil(
      g,
      from.x,
      from.y + r * 0.35,
      r,
      -t,
      hue,
      gate(t, 0, 250, 900, 1300) * fade,
    );
    smoke(
      g,
      from.x,
      from.y + r * 0.3,
      r,
      t,
      hue,
      gate(t, 0, 300, 900, 1400) * fade,
      4,
      0.6,
    );
    const dx = unit.x - from.x;
    const dy = unit.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 0; i < 13; i++) {
      const start = 150 + i * 55;
      const q = seg(t, start, start + 1100);
      if (q <= 0 || q >= 1) continue;
      const e = easeBoth(q);
      const bend = Math.sin(Math.PI * e) * (rnd(i * 11) - 0.5) * r * 2.4;
      const x = mix(from.x, unit.x, e) + nx * bend;
      const y =
        mix(from.y, unit.y, e) + ny * bend - Math.sin(Math.PI * e) * r * 0.8;
      puff(g, x, y, r * 0.3, SMOKE, 0.35 * fade);
      bat(
        g,
        x,
        y,
        r * (0.22 + rnd(i * 5) * 0.12),
        t / 45 + i,
        Math.atan2(dy, dx) * 0.2,
        fade * Math.min(1, Math.sin(Math.PI * q) * 3),
      );
    }
    sigil(
      g,
      unit.x,
      under,
      r * 1.1,
      t,
      hue,
      gate(t, 900, 1200, end - 600, end) * fade,
    );
    smoke(
      g,
      unit.x,
      under,
      r,
      t,
      hue,
      gate(t, 1000, 1300, end - 600, end) * fade,
      8,
      0.6,
    );
    const land = seg(t, 1250, 1900);
    if (land > 0 && land < 1)
      ring(
        g,
        unit.x,
        under,
        r * mix(0.6, 1.8, easeOut(land)),
        hue,
        6 * (1 - land),
        1 - land,
        0.5,
      );
  } else if (s.spell === "curse") {
    smoke(
      g,
      unit.x,
      unit.y - r * 0.6,
      r * 1.2,
      t,
      VIOLET,
      gate(t, 0, 400, end - 700, end) * fade,
      5,
      -0.3,
    );
    sigil(
      g,
      unit.x,
      under,
      r * 1.15,
      t,
      VIOLET,
      gate(t, 100, 400, end - 700, end) * fade,
    );
    const rise = easeBack(seg(t, 200, 800));
    skull(
      g,
      unit.x,
      unit.y - r * 1.25 - (1 - rise) * r * 0.5,
      r * 0.55,
      VIOLET,
      0.5 + 0.5 * seg(t, 700, 1000),
      gate(t, 200, 500, 1700, 2100) * fade,
    );
    slash(g, unit.x, unit.y, r * 0.9, seg(t, 1000, 1700), VIOLET);
    witchfire(
      g,
      unit.x,
      under,
      r * 1.3,
      r * 1.1,
      t,
      VIOLET,
      gate(t, 1050, 1250, 1900, 2400) * fade,
      3,
    );
    const hit = seg(t, 1000, 1600);
    if (hit > 0 && hit < 1) {
      glow(g, unit.x, unit.y, r * 2, VIOLET, 0.8 * (1 - hit));
      sparks(g, unit.x, unit.y, hit, {
        count: 20,
        reach: r * 1.8,
        color: VIOLET,
        seed: 7,
        width: 4,
      });
    }
    number(
      g,
      "−1",
      unit.x + r * 0.7,
      unit.y - r * 0.5,
      r * 0.6,
      "255,110,170",
      seg(t, 1100, 2500),
    );
  } else {
    sigil(
      g,
      unit.x,
      under,
      r * 1.15,
      t * 3,
      hue,
      gate(t, 0, 300, end - 600, end) * fade,
    );
    witchfire(
      g,
      unit.x,
      under,
      r * 1.6,
      r * 1.2,
      t,
      hue,
      gate(t, 200, 500, 1700, 2300) * fade,
      2,
    );
    smoke(
      g,
      unit.x,
      under,
      r,
      t,
      hue,
      gate(t, 0, 400, end - 600, end) * fade,
      6,
    );
    hourglass(
      g,
      unit.x,
      unit.y - r * 1.25,
      r * 0.45,
      seg(t, 150, 1700),
      hue,
      gate(t, 100, 400, 1800, 2200) * fade,
    );
    for (let i = 0; i < 6; i++) {
      const q = seg(t, 1200 + i * 60, 2200 + i * 60);
      if (q <= 0 || q >= 1) continue;
      const a = (i / 6) * TAU;
      bat(
        g,
        unit.x + Math.cos(a) * r * mix(0.4, 2, q),
        unit.y + Math.sin(a) * r * mix(0.3, 1.2, q) - q * r,
        r * 0.25,
        t / 40 + i,
        0,
        Math.sin(Math.PI * q) * fade,
      );
    }
    number(
      g,
      "+1",
      unit.x + r * 0.8,
      unit.y - r * 0.6,
      r * 0.6,
      hue,
      seg(t, 1300, 2500),
    );
  }
};

export const waywardScenes = {
  "wayward-sisters/spell": { ms: 6000, draw: spell },
  "wayward-sisters/effect": { ms: 2600, draw: effect },
};
