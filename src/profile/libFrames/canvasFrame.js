import { W, H, dpr, makeCanvas, ringPoint } from "./shape.js";

const hash = (x, y, z) => {
  let h =
    Math.imul(x, 374761393) ^
    Math.imul(y, 668265263) ^
    Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const fade = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const noise = (x, y, z = 0) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
};

const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const along = (t, inset) => {
  const a = ringPoint(t - 0.002, inset);
  const b = ringPoint(t + 0.002, inset);
  const p = ringPoint(t, inset);
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return {
    ...p,
    tx: (b.x - a.x) / len,
    ty: (b.y - a.y) / len,
    nx: (b.y - a.y) / len,
    ny: -(b.x - a.x) / len,
  };
};

const ringPath = (ctx) => {
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 16);
  ctx.roundRect(16, 16, W - 32, H - 32, 8);
};

const fillAll = (ctx, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
};

const smoothClosed = (ctx, pts) => {
  const n = pts.length;
  ctx.beginPath();
  const m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2];
  ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  ctx.closePath();
};

const rgba = ([r, g, b], a) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

const cornerSpots = [
  [14, 14],
  [W - 14, 14],
  [14, H - 14],
  [W - 14, H - 14],
];

const styles = {
  fire: {
    init: () => ({ parts: [] }),
    warm: 45,
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 22; i++) {
        const q = ringPoint(Math.random(), 3 + Math.random() * 11);
        s.parts.push({
          x: q.x,
          y: q.y,
          vy: -0.5 - Math.random() * 1.3,
          life: 1,
          r: 1.5 + Math.random() * 2.5,
          seed: Math.random() * 100,
        });
      }
      for (let i = s.parts.length - 1; i >= 0; i--) {
        const f = s.parts[i];
        f.x += (noise(f.seed, f.y * 0.03, t * 1.2) - 0.5) * 2.4;
        f.y += f.vy;
        f.life -= 0.03;
        if (f.life <= 0) {
          s.parts.splice(i, 1);
          continue;
        }
        const k = f.life;
        const [r, g, b] = o.hot;
        ctx.fillStyle = rgba(
          [r, g * (0.2 + 0.8 * k * k), b * k * k * k],
          0.37 * k,
        );
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * (0.4 + k), 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  marble: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      for (let i = 0; i < 420; i++) {
        const q = ringPoint(i / 420, (i * 7.3) % 16);
        let x = q.x;
        let y = q.y;
        ctx.strokeStyle = rgba(
          o.veins[i % o.veins.length],
          0.24 + (i % 5) * 0.07,
        );
        ctx.lineWidth = 0.5 + (i % 3) * 0.35;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let k = 0; k < 22; k++) {
          const a = noise(x * 0.018, y * 0.018, o.seed) * Math.PI * 4;
          x += Math.cos(a) * 2.2;
          y += Math.sin(a) * 2.2;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
  },
  ribbons: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      o.colors.forEach((c, j) => {
        const pts = [];
        for (let i = 0; i < 120; i++) {
          const u = i / 120;
          const off =
            (noise(
              Math.cos(u * Math.PI * 2) * 1.5 + 5,
              Math.sin(u * Math.PI * 2) * 1.5 + 5 + j * 3,
              t * 0.35,
            ) -
              0.5) *
            22;
          const q = along(u, 8);
          pts.push([q.x + q.nx * off, q.y + q.ny * off]);
        }
        smoothClosed(ctx, pts);
        ctx.strokeStyle = rgba(c, 0.85);
        ctx.lineWidth = 2.4 - j * 0.4;
        ctx.stroke();
      });
    },
  },
  mosaic: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.grout);
      const rnd = seeded(o.seed);
      const n = 70;
      ctx.strokeStyle = o.grout;
      ctx.lineWidth = 1.2;
      for (let row = 0; row < 2; row++) {
        const a = row ? 8 : -1;
        const b = row ? 17 : 8;
        for (let i = 0; i < n; i++) {
          const u0 = (i + row * 0.5) / n;
          const u1 = (i + 1 + row * 0.5) / n;
          const c = o.colors[Math.floor(rnd() * o.colors.length)];
          const k = 0.75 + rnd() * 0.4;
          ctx.fillStyle = rgba([c[0] * k, c[1] * k, c[2] * k], 1);
          const q = [
            ringPoint(u0, a),
            ringPoint(u1, a),
            ringPoint(u1, b),
            ringPoint(u0, b),
          ];
          ctx.beginPath();
          q.forEach((p, j) =>
            j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y),
          );
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
    },
  },
  liquid: {
    init: () => ({
      base: Array.from({ length: 140 }, (_, i) => along(i / 140, 8)),
    }),
    draw(ctx, s, t, o) {
      if (o.bg) fillAll(ctx, o.bg);
      ctx.globalCompositeOperation = "screen";
      o.colors.forEach((color, j) => {
        const speed = [1, -1.4, 0.7][j];
        const amp = [4.5, 3.5, 2][j];
        const pts = s.base.map((p, i) => {
          const off =
            Math.sin(i * 0.33 + t * 3 * speed) * amp * 0.6 +
            Math.sin(i * 0.11 - t * 2 * speed) * amp * 0.4;
          return [p.x + p.nx * off, p.y + p.ny * off];
        });
        smoothClosed(ctx, pts);
        ctx.strokeStyle = color;
        ctx.lineWidth = [3.2, 2.2, 1][j];
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.stroke();
      });
      ctx.shadowBlur = 8;
      ctx.shadowColor = o.colors[0];
      ctx.fillStyle = o.drop;
      for (let i = 0; i < 10; i++) {
        const q = ringPoint(i / 10 + t * 0.05);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    },
  },
  vines: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      const n = 90;
      const pts = [];
      for (let i = 0; i < n; i++) {
        const q = along(i / n, 8);
        const off = Math.sin(i * 0.7) * 3;
        pts.push([q.x + q.nx * off, q.y + q.ny * off]);
      }
      smoothClosed(ctx, pts);
      ctx.strokeStyle = o.stem;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      for (let i = 0; i < n; i += 2) {
        const q = along((i + 0.5) / n, 8);
        const side = (i / 2) % 2 ? 1 : -1;
        ctx.save();
        ctx.translate(q.x + q.nx * side * 4, q.y + q.ny * side * 4);
        ctx.rotate(Math.atan2(q.ty, q.tx) + (side * 40 * Math.PI) / 180);
        ctx.fillStyle = o.leaves[i % o.leaves.length];
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      [...cornerSpots, [W / 2, 8], [W / 2, H - 8]].forEach(([x, y], i) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((Math.sin(t + i) * 12 * Math.PI) / 180);
        ctx.fillStyle = o.petal;
        for (let k = 0; k < 5; k++) {
          const a = (k * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(a) * 4.5,
            Math.sin(a) * 4.5,
            4.5,
            3,
            a,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        ctx.fillStyle = o.heart;
        ctx.beginPath();
        ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    },
  },
  ribbon: {
    init: () => ({
      base: Array.from({ length: 150 }, (_, i) => along(i / 150, 8)),
    }),
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      const n = s.base.length;
      const edge = (i) => {
        const p = s.base[i % n];
        const ph = (i / n) * Math.PI * 2 * 5 + t * 1.6;
        const a = Math.sin(ph) * 6;
        return [
          p.x + p.nx * a,
          p.y + p.ny * a,
          p.x - p.nx * a,
          p.y - p.ny * a,
          Math.cos(ph),
        ];
      };
      for (let i = 0; i < n; i++) {
        const [ax, ay, bx, by, c] = edge(i);
        const [cx, cy, dx, dy] = edge(i + 1);
        const k = 0.45 + 0.55 * Math.abs(c);
        const base = c > 0 ? o.front : o.back;
        ctx.fillStyle = rgba([base[0] * k, base[1] * k, base[2] * k], 1);
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(cx, cy);
        ctx.lineTo(dx, dy);
        ctx.lineTo(bx, by);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    },
  },
  lace: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      ctx.strokeStyle = o.lace;
      ctx.fillStyle = o.lace;
      ctx.lineWidth = 1.3;
      const n = 44;
      for (let i = 0; i < n; i++) {
        const a = along(i / n, 15);
        const b = along((i + 1) / n, 15);
        const m = along((i + 0.5) / n, 4);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(
          2 * m.x - (a.x + b.x) / 2,
          2 * m.y - (a.y + b.y) / 2,
          b.x,
          b.y,
        );
        ctx.stroke();
        const d = along((i + 0.5) / n, 10);
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
        const e = along(i / n, 3);
        ctx.beginPath();
        ctx.arc(e.x, e.y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(15.5, 15.5, W - 31, H - 31, 8);
      ctx.stroke();
      cornerSpots.forEach(([x, y]) => {
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          ctx.beginPath();
          ctx.ellipse(
            x + Math.cos(a) * 6,
            y + Math.sin(a) * 6,
            4,
            2,
            a,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }
        ctx.fillStyle = o.gem;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = o.lace;
      });
    },
  },
  waves: {
    draw(ctx, s, t, o) {
      const n = 120;
      const layers = [
        [15, 2.5, 0.8, 18],
        [10, 2.2, -1.1, 26],
        [5, 1.8, 1.5, 34],
      ];
      const wave = ([inset, amp, speed, freq]) =>
        Array.from({ length: n }, (_, i) => {
          const q = along(i / n, inset);
          const off =
            Math.sin((i / n) * Math.PI * 2 * freq + t * speed * 3) * amp;
          return [q.x + q.nx * off, q.y + q.ny * off];
        });
      layers.forEach((l, j) => {
        const pts = wave(l);
        ctx.beginPath();
        ctx.roundRect(-4, -4, W + 8, H + 8, 18);
        pts.forEach((p, i) =>
          i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]),
        );
        ctx.closePath();
        ctx.fillStyle = o.colors[j];
        ctx.fill("evenodd");
        if (j === layers.length - 1) {
          smoothClosed(ctx, pts);
          ctx.strokeStyle = o.foam;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      });
    },
  },
  stars: {
    init: () => {
      const rnd = seeded(9);
      return {
        stars: Array.from({ length: 110 }, (_, i) => ({
          ...ringPoint(rnd(), 1 + rnd() * 14),
          ph: i * 1.3,
          s: 0.4 + rnd() * 1,
        })),
      };
    },
    draw(ctx, s, t, o) {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, o.bg[0]);
      g.addColorStop(1, o.bg[1]);
      fillAll(ctx, g);
      s.stars.forEach((st) => {
        const k = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + st.ph));
        ctx.fillStyle = `rgba(255,255,255,${k})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.s * (0.6 + k * 0.6), 0, Math.PI * 2);
        ctx.fill();
      });
      const head = (t * 0.09) % 1;
      for (let i = 0; i < 26; i++) {
        const q = ringPoint(head - i * 0.003, 8);
        ctx.fillStyle = rgba(o.comet, 1 - i / 26);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 1.7 * (1 - i / 26) + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  pearls: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      ctx.strokeStyle = o.metal;
      ctx.lineWidth = 1.6;
      [3, 15].forEach((i) => {
        ctx.beginPath();
        ctx.roundRect(i, i, W - i * 2, H - i * 2, Math.max(6, 16 - i));
        ctx.stroke();
      });
      const n = 62;
      for (let i = 0; i < n; i++) {
        const q = ringPoint(i / n, 9);
        const g = ctx.createRadialGradient(
          q.x - 1.2,
          q.y - 1.2,
          0.3,
          q.x,
          q.y,
          3.6,
        );
        g.addColorStop(0, "#fff");
        g.addColorStop(0.5, o.pearl);
        g.addColorStop(1, o.shade);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      cornerSpots.forEach(([x, y]) => {
        const g = ctx.createRadialGradient(x - 2, y - 2, 0.5, x, y, 7);
        g.addColorStop(0, "#fff7d6");
        g.addColorStop(0.5, o.metal);
        g.addColorStop(1, "#5c3b0a");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  },
  aurora: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      const [c1, c2, c3] = o.colors;
      const mix = (a, b, k) => [
        lerp(a[0], b[0], k),
        lerp(a[1], b[1], k),
        lerp(a[2], b[2], k),
      ];
      const n = 160;
      for (let i = 0; i < n; i++) {
        const u = i / n;
        const k = noise(u * 7 + t * 0.25, t * 0.15);
        const k2 = noise(u * 11 - t * 0.3, 4.5);
        const c = mix(mix(c1, c2, k), c3, fade(Math.max(0, k2 * 1.6 - 0.6)));
        const q = ringPoint(u, 8 + (k - 0.5) * 6);
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 9 + k * 6);
        g.addColorStop(0, rgba(c, 0.35 + k * 0.55));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 9 + k * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  circuit: {
    init: () => {
      const rnd = seeded(21);
      const traces = Array.from({ length: 38 }, () => {
        const u = rnd();
        const lane = 4 + Math.floor(rnd() * 3) * 4;
        const len = 0.015 + rnd() * 0.04;
        const jog = rnd() > 0.5 ? 4 : -4;
        return { u, lane, len, jog };
      });
      return { traces };
    },
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      ctx.strokeStyle = o.trace;
      ctx.fillStyle = o.trace;
      ctx.lineWidth = 1;
      s.traces.forEach(({ u, lane, len, jog }) => {
        const a = ringPoint(u, lane);
        const m = ringPoint(u + len * 0.5, lane);
        const m2 = ringPoint(
          u + len * 0.5 + 0.004,
          Math.min(14, Math.max(2, lane + jog)),
        );
        const b = ringPoint(u + len, Math.min(14, Math.max(2, lane + jog)));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(m.x, m.y);
        ctx.lineTo(m2.x, m2.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        [a, b].forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      ctx.lineWidth = 1.2;
      [2, 14].forEach((i) => {
        ctx.beginPath();
        ctx.roundRect(i, i, W - i * 2, H - i * 2, Math.max(6, 16 - i));
        ctx.stroke();
      });
      ctx.shadowColor = o.pulse;
      ctx.shadowBlur = 8;
      ctx.fillStyle = o.pulse;
      for (let i = 0; i < 6; i++) {
        const q = ringPoint(
          (i / 6 + t * (i % 2 ? 0.05 : -0.04)) % 1,
          i % 2 ? 2 : 14,
        );
        ctx.beginPath();
        ctx.arc(q.x, q.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    },
  },
  matrix: {
    init: () => {
      const rnd = seeded(5);
      const glyphs = "01アイウエオカキクケコサシスセソ";
      return {
        lanes: [3.5, 8, 12.5].map((inset) => ({
          inset,
          streams: Array.from({ length: 5 }, () => ({
            u: rnd(),
            sp: 0.03 + rnd() * 0.05,
          })),
        })),
        glyphs,
      };
    },
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      s.lanes.forEach((lane) =>
        lane.streams.forEach((st, j) => {
          const head = st.u + t * st.sp;
          for (let i = 0; i < 18; i++) {
            const q = ringPoint(head - i * 0.006, lane.inset);
            const k = 1 - i / 18;
            ctx.fillStyle = i === 0 ? "#f0fff4" : rgba(o.color, k * 0.9);
            ctx.fillText(
              s.glyphs[(Math.floor(t * 8) + i * 7 + j * 3) % s.glyphs.length],
              q.x,
              q.y,
            );
          }
        }),
      );
    },
  },
  snow: {
    init: () => {
      const rnd = seeded(13);
      return {
        flakes: Array.from({ length: 150 }, () => ({
          x: rnd() * W,
          y: rnd() * H,
          r: 0.5 + rnd() * 1.4,
          sp: 8 + rnd() * 16,
          ph: rnd() * 6,
        })),
      };
    },
    draw(ctx, s, t, o) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, o.bg[0]);
      g.addColorStop(1, o.bg[1]);
      fillAll(ctx, g);
      ctx.fillStyle = "rgba(255,255,255,.9)";
      s.flakes.forEach((f) => {
        const y = (f.y + t * f.sp) % H;
        const x = f.x + Math.sin(t + f.ph) * 3;
        ctx.beginPath();
        ctx.arc(x, y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(15.5, 15.5, W - 31, H - 31, 8);
      ctx.stroke();
    },
  },
  prism: {
    draw(ctx, s, t, o) {
      const g = ctx.createConicGradient(t * 0.6, W / 2, H / 2);
      const n = 7;
      for (let i = 0; i <= n; i++)
        g.addColorStop(i / n, `hsl(${(i * 360) / n},90%,62%)`);
      fillAll(ctx, g);
      ctx.fillStyle = "rgba(10,10,20,.35)";
      ctx.beginPath();
      ctx.roundRect(5, 5, W - 10, H - 10, 12);
      ctx.roundRect(11, 11, W - 22, H - 22, 9);
      ctx.fill("evenodd");
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(15.5, 15.5, W - 31, H - 31, 8);
      ctx.stroke();
    },
  },
  honeycomb: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      const r = 5.2;
      const dx = r * Math.sqrt(3);
      const rnd = seeded(31);
      ctx.lineWidth = 1;
      for (let row = 0, y = 0; y < H + r; row++, y += r * 1.5) {
        for (let x = row % 2 ? dx / 2 : 0; x < W + dx; x += dx) {
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k + Math.PI / 6;
            const px = x + Math.cos(a) * r;
            const py = y + Math.sin(a) * r;
            if (k) ctx.lineTo(px, py);
            else ctx.moveTo(px, py);
          }
          ctx.closePath();
          const v = rnd();
          if (v > 0.55) {
            ctx.fillStyle = rgba(o.honey, 0.35 + v * 0.6);
            ctx.fill();
          }
          ctx.strokeStyle = o.wax;
          ctx.stroke();
        }
      }
    },
  },
  scales: {
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      const r = 6;
      for (let row = 0, y = -r; y < H + r; row++, y += r * 0.9) {
        for (let x = row % 2 ? r : 0; x < W + r * 2; x += r * 2) {
          const g = ctx.createRadialGradient(
            x,
            y + r * 0.2,
            0.5,
            x,
            y,
            r * 1.2,
          );
          g.addColorStop(0, o.light);
          g.addColorStop(1, o.dark);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = o.edge;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    },
  },
  lightning: {
    init: () => ({ bolts: [], next: 0 }),
    warm: 20,
    draw(ctx, s, t, o) {
      fillAll(ctx, o.bg);
      ctx.strokeStyle = rgba(o.color, 0.35);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(8, 8, W - 16, H - 16, 12);
      ctx.stroke();
      if (t > s.next || s.bolts.length === 0) {
        const u = Math.random();
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const q = ringPoint(u + i * 0.012, 8);
          const a = along(u + i * 0.012, 8);
          const off = (Math.random() - 0.5) * 12;
          pts.push([q.x + a.nx * off, q.y + a.ny * off]);
        }
        s.bolts.push({ pts, born: t });
        s.next = t + 0.25 + Math.random() * 0.5;
      }
      s.bolts = s.bolts.filter((b) => t - b.born < 0.45);
      s.bolts.forEach((b) => {
        const k = 1 - (t - b.born) / 0.45;
        ctx.shadowColor = rgba(o.color, 1);
        ctx.shadowBlur = 10;
        ctx.strokeStyle = `rgba(255,255,255,${k})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        b.pts.forEach((p, i) =>
          i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]),
        );
        ctx.stroke();
      });
      ctx.shadowBlur = 0;
    },
  },
};

const active = new Set();
let raf = 0;
let last = 0;

const paint = (inst, t) => {
  const { ctx, scale, style, state, def } = inst;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, inst.canvas.width, inst.canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.save();
  ringPath(ctx);
  ctx.clip("evenodd");
  style.draw(ctx, state, t, def.opts);
  ctx.restore();
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowBlur = 0;
};

const tick = (now) => {
  raf = 0;
  let live = false;
  if (now - last > 30) {
    last = now;
    active.forEach((inst) => {
      if (!inst.moving) return;
      paint(inst, now / 1000);
    });
  }
  active.forEach((inst) => (live ||= inst.moving));
  if (live) raf = requestAnimationFrame(tick);
};

export default (host, def) => {
  const scale = dpr();
  const canvas = makeCanvas(host, scale);
  const style = styles[def.style];
  const inst = {
    canvas,
    ctx: canvas.getContext("2d"),
    scale,
    style,
    def,
    state: style.init ? style.init() : {},
    moving: false,
    shown: true,
    motion: false,
  };
  active.add(inst);
  const still = () => {
    const steps = style.warm || 1;
    for (let i = 0; i < steps; i++) paint(inst, 1.3 + i / 30);
  };
  return {
    set: (next) => {
      inst.shown = next.shown ?? inst.shown;
      inst.motion = next.motion ?? inst.motion;
      const was = inst.moving;
      inst.moving = inst.shown && inst.motion && !def.still;
      if (inst.moving && !raf) raf = requestAnimationFrame(tick);
      if (!inst.moving && (was || !inst.painted)) still();
      inst.painted = true;
    },
    destroy: () => {
      active.delete(inst);
      canvas.remove();
    },
  };
};
