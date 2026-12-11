import Delaunator from "delaunator";
import { W, H, dpr, makeCanvas } from "./shape.js";

export const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const hex = (c) => [
  parseInt(c.slice(1, 3), 16),
  parseInt(c.slice(3, 5), 16),
  parseInt(c.slice(5, 7), 16),
];

export const scale = (colors) => {
  const stops = colors.map(hex);
  return (k) => {
    const x = Math.min(0.9999, Math.max(0, k)) * (stops.length - 1);
    const i = Math.floor(x);
    const f = x - i;
    const a = stops[i];
    const b = stops[i + 1];
    return [
      a[0] + (b[0] - a[0]) * f,
      a[1] + (b[1] - a[1]) * f,
      a[2] + (b[2] - a[2]) * f,
    ];
  };
};

const BAND = 16;

const inBand = (x, y, m) =>
  !(x > BAND + m && x < W - BAND - m && y > BAND + m && y < H - BAND - m);

const build = (o) => {
  const rnd = seeded(o.seed || 1);
  const cell = o.cell || 11;
  const pts = [];
  for (let y = -cell; y <= H + cell; y += cell) {
    for (let x = -cell; x <= W + cell; x += cell) {
      const px = x + (rnd() - 0.5) * cell * (o.jitter ?? 0.9);
      const py = y + (rnd() - 0.5) * cell * (o.jitter ?? 0.9);
      pts.push([px, py]);
    }
  }
  const tri = Delaunator.from(pts).triangles;
  const color = scale(o.colors);
  const out = [];
  for (let i = 0; i < tri.length; i += 3) {
    const a = pts[tri[i]];
    const b = pts[tri[i + 1]];
    const c = pts[tri[i + 2]];
    const cx = (a[0] + b[0] + c[0]) / 3;
    const cy = (a[1] + b[1] + c[1]) / 3;
    if (![a, b, c].some((p) => inBand(p[0], p[1], 0))) continue;
    const u = Math.atan2(cy - H / 2, cx - W / 2) / (Math.PI * 2) + 0.5;
    let k;
    if (o.mode === "ring") k = u;
    else if (o.mode === "radial")
      k = Math.hypot((cx - W / 2) / W, (cy - H / 2) / H) * 1.5;
    else if (o.mode === "vertical") k = cy / H;
    else k = (cx / W + cy / H) / 2;
    const rgb = color(o.mode === "ring" ? (k + (o.shift || 0)) % 1 : k);
    const shade = 1 + (rnd() - 0.5) * (o.variance ?? 0.35);
    const lightA =
      (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
        ? 1
        : -1;
    const facet = 1 + lightA * 0.05 * (o.facet ?? 1);
    out.push({
      a,
      b,
      c,
      cx,
      cy,
      u,
      rgb: rgb.map((v) => v * shade * facet),
      ph: rnd() * 6.28,
    });
  }
  return out;
};

const ringClip = (ctx) => {
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 16);
  ctx.roundRect(BAND, BAND, W - BAND * 2, H - BAND * 2, 8);
  ctx.clip("evenodd");
};

export const gem = (ctx, x, y, s, color) => {
  const [r, g, b] = hex(color);
  const shade = (k) =>
    `rgb(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0})`;
  const top = [x, y - s];
  const right = [x + s * 0.8, y];
  const bottom = [x, y + s];
  const left = [x - s * 0.8, y];
  const mid = [x, y];
  [
    [top, right, mid, 1.45],
    [right, bottom, mid, 0.75],
    [bottom, left, mid, 0.55],
    [left, top, mid, 1.15],
  ].forEach(([p, q, m, k]) => {
    ctx.fillStyle = shade(k);
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(q[0], q[1]);
    ctx.lineTo(m[0], m[1]);
    ctx.closePath();
    ctx.fill();
  });
  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(top[0], top[1]);
  ctx.lineTo(right[0], right[1]);
  ctx.lineTo(bottom[0], bottom[1]);
  ctx.lineTo(left[0], left[1]);
  ctx.closePath();
  ctx.stroke();
};

const paint = (inst, t) => {
  const { ctx, k, tris, o } = inst;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, inst.canvas.width, inst.canvas.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.save();
  ringClip(ctx);
  const sweep = o.sweep ? ((t * o.sweep) % 1.6) - 0.3 : -9;
  tris.forEach((tr) => {
    let boost = 0;
    if (o.sweep) {
      const d = (tr.cx / W) * 0.55 + (tr.cy / H) * 0.45 - sweep;
      boost += Math.max(0, 1 - Math.abs(d) * 9) * 0.9;
    }
    if (o.twinkle)
      boost += Math.max(0, Math.sin(t * o.twinkle + tr.ph * 3)) ** 12 * 0.8;
    const [r, g, b] = tr.rgb.map(
      (v) => Math.min(255, v + (255 - v) * boost) | 0,
    );
    const fill = `rgb(${r},${g},${b})`;
    ctx.fillStyle = fill;
    ctx.strokeStyle = o.lines ? o.lines : fill;
    ctx.lineWidth = o.lines ? 0.5 : 0.6;
    ctx.beginPath();
    ctx.moveTo(tr.a[0], tr.a[1]);
    ctx.lineTo(tr.b[0], tr.b[1]);
    ctx.lineTo(tr.c[0], tr.c[1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
  if (o.rim) {
    ctx.strokeStyle = o.rim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(0.7, 0.7, W - 1.4, H - 1.4, 15.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(
      BAND - 0.5,
      BAND - 0.5,
      W - BAND * 2 + 1,
      H - BAND * 2 + 1,
      8.5,
    );
    ctx.stroke();
  }
  if (o.gem) {
    [
      [14, 14],
      [W - 14, 14],
      [14, H - 14],
      [W - 14, H - 14],
    ].forEach(([x, y]) => gem(ctx, x, y, 9, o.gem));
  }
};

const active = new Set();
let raf = 0;
let last = 0;

const tick = (now) => {
  raf = 0;
  if (now - last > 30) {
    last = now;
    active.forEach((inst) => inst.moving && paint(inst, now / 1000));
  }
  if ([...active].some((inst) => inst.moving))
    raf = requestAnimationFrame(tick);
};

export default (host, def) => {
  const k = dpr();
  const canvas = makeCanvas(host, k);
  const o = def.opts;
  const inst = {
    canvas,
    ctx: canvas.getContext("2d"),
    k,
    o,
    tris: build(o),
    moving: false,
    shown: true,
    motion: false,
  };
  const animated = Boolean(o.sweep || o.twinkle);
  active.add(inst);
  paint(inst, 0.2);
  return {
    set: (next) => {
      inst.shown = next.shown ?? inst.shown;
      inst.motion = next.motion ?? inst.motion;
      const was = inst.moving;
      inst.moving = inst.shown && inst.motion && animated && !def.still;
      if (inst.moving && !raf) raf = requestAnimationFrame(tick);
      if (was && !inst.moving) paint(inst, 0.2);
    },
    destroy: () => {
      active.delete(inst);
      canvas.remove();
    },
  };
};
