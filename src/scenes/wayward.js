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

const swirl = (g, x, y, r, t, hue, alpha) =>
  layer(
    g,
    alpha,
    () => {
      for (let i = 0; i < 3; i++) {
        const a = t / 160 + (i * TAU) / 3;
        g.beginPath();
        for (let j = 0; j <= 24; j++) {
          const q = j / 24;
          const rr = r * (0.15 + q * 0.85);
          const aa = a + q * 4;
          const px = x + Math.cos(aa) * rr;
          const py = y + Math.sin(aa) * rr * 0.6;
          if (j) g.lineTo(px, py);
          else g.moveTo(px, py);
        }
        g.strokeStyle = `rgba(${hue},0.8)`;
        g.lineWidth = 4;
        g.stroke();
      }
    },
    true,
  );

const effect = (g, s, t) => {
  const hue = HUES[s.spell] || HUES.brew;
  const unit = s.hurt?.[0] || s.me;
  const end = s.ms;
  const r = (unit?.r || 38) * 2;
  const fade = 1 - easeIn(seg(t, end - 300, end));
  if (!unit) return;

  if (s.spell === "brew") {
    const k = seg(t, 0, 1400);
    glow(
      g,
      unit.x,
      unit.y,
      r * mix(1.2, 2.4, easeOut(k)),
      hue,
      fade * 0.7 * Math.sin(Math.PI * k),
    );
    for (let i = 0; i < 10; i++) {
      const q = seg(t, i * 90, i * 90 + 900);
      if (q <= 0 || q >= 1) continue;
      const a = rnd(i * 7) * TAU;
      const x = unit.x + Math.cos(a) * r * 0.8;
      const y = unit.y + Math.sin(a) * r * 0.5 - easeOut(q) * r * 1.4;
      layer(g, (1 - q) * fade, () => {
        g.fillStyle = `rgb(${hue})`;
        const w = r * 0.09;
        g.fillRect(x - w, y - w * 3, w * 2, w * 6);
        g.fillRect(x - w * 3, y - w, w * 6, w * 2);
      });
    }
    ring(
      g,
      unit.x,
      unit.y,
      r * mix(0.8, 1.8, easeOut(k)),
      hue,
      5 * (1 - k),
      1 - k,
    );
    number(g, "+1", unit.x, unit.y - r * 0.9, r * 0.7, hue, seg(t, 200, 1500));
    const c = seg(t, 600, 1500);
    if (c > 0 && c < 1) {
      const cx = s.me.x + r * 0.9;
      const cy = s.me.y - easeOut(c) * r * 2;
      layer(g, Math.sin(Math.PI * c) * fade, () =>
        place(g, cx, cy, (1 - c) * 0.4, 1, () => {
          g.fillStyle = "#3a2a4a";
          g.strokeStyle = `rgb(${hue})`;
          g.lineWidth = 3;
          g.beginPath();
          g.roundRect(-r * 0.3, -r * 0.42, r * 0.6, r * 0.84, r * 0.06);
          g.fill();
          g.stroke();
        }),
      );
    }
  } else if (s.spell === "stir") {
    const from = s.from || unit;
    const k = seg(t, 100, 1100);
    swirl(
      g,
      from.x,
      from.y,
      r * 1.2,
      t,
      hue,
      gate(t, 0, 200, 700, 1100) * fade,
    );
    for (let i = 0; i < 18; i++) {
      const q = clamp(k * 1.3 - i * 0.02);
      if (q <= 0) continue;
      const x =
        mix(from.x, unit.x, easeBoth(q)) +
        Math.sin(i * 1.3 + t / 120) * r * 0.25;
      const y =
        mix(from.y, unit.y, easeBoth(q)) +
        Math.cos(i * 1.7 + t / 140) * r * 0.25;
      glow(
        g,
        x,
        y,
        r * 0.35,
        hue,
        (1 - i / 18) * 0.6 * gate(t, 0, 200, 1100, 1600) * fade,
      );
    }
    swirl(
      g,
      unit.x,
      unit.y,
      r * 1.2,
      -t,
      hue,
      gate(t, 700, 1000, 1500, 1900) * fade,
    );
    const land = seg(t, 1000, 1600);
    ring(
      g,
      unit.x,
      unit.y,
      r * mix(0.6, 1.8, easeOut(land)),
      hue,
      5 * (1 - land),
      land > 0 ? 1 - land : 0,
    );
  } else if (s.spell === "curse") {
    const k = seg(t, 0, 800);
    layer(g, gate(t, 0, 250, 800, 1100) * fade, () => {
      g.save();
      g.translate(unit.x, unit.y - r * 0.2);
      g.rotate(t / 300);
      g.scale(mix(1.8, 1, easeOut(k)), mix(1.8, 1, easeOut(k)) * 0.6);
      g.strokeStyle = `rgba(${hue},0.9)`;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(0, 0, r * 1.2, 0, TAU);
      g.stroke();
      g.beginPath();
      for (let i = 0; i <= 5; i++) {
        const a = (i * 2 * TAU) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r * 1.2;
        const py = Math.sin(a) * r * 1.2;
        if (i) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.stroke();
      g.restore();
    });
    const hit = seg(t, 800, 1400);
    if (hit > 0 && hit < 1) {
      glow(g, unit.x, unit.y, r * 2.2, hue, 1 - hit);
      ring(
        g,
        unit.x,
        unit.y,
        r * mix(0.5, 2.2, easeOut(hit)),
        hue,
        8 * (1 - hit),
        1 - hit,
      );
      sparks(g, unit.x, unit.y, hit, {
        count: 18,
        reach: r * 2,
        color: hue,
        seed: 7,
        width: 4,
      });
    }
    number(
      g,
      "−1",
      unit.x,
      unit.y - r * 0.9,
      r * 0.7,
      "255,110,150",
      seg(t, 850, 1900),
    );
  } else {
    const k = seg(t, 0, 1200);
    glow(g, unit.x, unit.y, r * 2, hue, Math.sin(Math.PI * k) * 0.7 * fade);
    layer(g, gate(t, 0, 200, 1000, 1400) * fade, () => {
      g.strokeStyle = `rgba(${hue},0.95)`;
      g.lineWidth = 5;
      g.beginPath();
      g.arc(
        unit.x,
        unit.y,
        r * 1.3,
        -Math.PI / 2,
        -Math.PI / 2 + TAU * easeOut(k),
      );
      g.stroke();
      const a = -Math.PI / 2 + TAU * 2 * easeOut(k);
      g.beginPath();
      g.moveTo(unit.x, unit.y);
      g.lineTo(unit.x + Math.cos(a) * r * 1.1, unit.y + Math.sin(a) * r * 1.1);
      g.stroke();
    });
    sparks(g, unit.x, unit.y, seg(t, 900, 1500), {
      count: 14,
      reach: r * 2,
      color: hue,
      seed: 3,
      width: 4,
    });
    number(g, "+1", unit.x, unit.y - r * 0.9, r * 0.7, hue, seg(t, 700, 1900));
  }
};

export const waywardScenes = {
  "wayward-sisters/spell": { ms: 6000, draw: spell },
  "wayward-sisters/effect": { ms: 2000, draw: effect },
};
