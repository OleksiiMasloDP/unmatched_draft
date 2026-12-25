import Delaunator from "delaunator";
import rough from "roughjs";
import { gsap } from "gsap";
import { seeded, scale } from "../profile/libFrames/polyFrame.js";

const RI = 0.74;
const RO = 0.94;

export const drawCrystal = (canvas, opts) => {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const c = size / 2;
  const random = seeded(opts.seed || 1);
  const color = scale(opts.colors);
  const points = [];
  const rings = 4;
  for (let k = 0; k <= rings; k += 1) {
    const rr = (RI + ((RO - RI) * k) / rings) * c;
    const count = 26 + k * 4;
    for (let i = 0; i < count; i += 1) {
      const angle = ((i + random() * 0.6) / count) * Math.PI * 2;
      const jitter = k === 0 || k === rings ? 0 : (random() - 0.5) * 0.04 * c;
      points.push([
        c + Math.cos(angle) * (rr + jitter),
        c + Math.sin(angle) * (rr + jitter),
      ]);
    }
  }
  const tri = Delaunator.from(points);
  const facets = [];
  for (let i = 0; i < tri.triangles.length; i += 3) {
    const a = points[tri.triangles[i]];
    const b = points[tri.triangles[i + 1]];
    const d = points[tri.triangles[i + 2]];
    const mx = (a[0] + b[0] + d[0]) / 3;
    const my = (a[1] + b[1] + d[1]) / 3;
    const mr = Math.hypot(mx - c, my - c) / c;
    if (mr < RI || mr > RO) continue;
    const angle = Math.atan2(my - c, mx - c);
    facets.push({ pts: [a, b, d], base: random(), angle });
  }
  const state = { phase: 0 };
  const paint = () => {
    ctx.clearRect(0, 0, size, size);
    for (const facet of facets) {
      const light = 0.5 + 0.5 * Math.cos(facet.angle - state.phase);
      const k = Math.min(1, facet.base * 0.55 + light * 0.6);
      const [r, g, b] = color(k);
      ctx.beginPath();
      ctx.moveTo(...facet.pts[0]);
      ctx.lineTo(...facet.pts[1]);
      ctx.lineTo(...facet.pts[2]);
      ctx.closePath();
      ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
      ctx.fill();
      ctx.strokeStyle = opts.lines || "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.lineWidth = Math.max(1.5, size / 90);
    ctx.strokeStyle = opts.rim;
    for (const rr of [RI, RO]) {
      ctx.beginPath();
      ctx.arc(c, c, rr * c, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i += 1) {
      const angle = state.phase + (i * Math.PI) / 2;
      const x = c + Math.cos(angle) * ((RI + RO) / 2) * c;
      const y = c + Math.sin(angle) * ((RI + RO) / 2) * c;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 0.06);
      glow.addColorStop(0, "rgba(255,255,255,0.95)");
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - size * 0.06, y - size * 0.06, size * 0.12, size * 0.12);
    }
  };
  const tween = gsap.to(state, {
    phase: Math.PI * 2,
    duration: opts.speed || 6,
    repeat: -1,
    ease: "none",
    onUpdate: paint,
  });
  paint();
  return () => tween.kill();
};

export const drawInk = (canvas, opts) => {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const c = size / 2;
  const sketch = rough.canvas(canvas);
  let seed = 1;
  const paint = () => {
    ctx.clearRect(0, 0, size, size);
    seed = (seed % 6) + 1;
    const mid = ((RI + RO) / 2) * size;
    sketch.circle(c, c, mid, {
      seed,
      stroke: opts.stroke,
      strokeWidth: size / 22,
      roughness: 1.6,
      bowing: 2,
    });
    sketch.circle(c, c, RO * size, {
      seed: seed + 10,
      stroke: opts.accent,
      strokeWidth: size / 70,
      roughness: 2.2,
    });
    sketch.circle(c, c, RI * size, {
      seed: seed + 20,
      stroke: opts.accent,
      strokeWidth: size / 80,
      roughness: 2.4,
    });
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2 + seed * 0.07;
      const x = c + Math.cos(angle) * mid * 0.5;
      const y = c + Math.sin(angle) * mid * 0.5;
      sketch.circle(x, y, size / 14, {
        seed: seed + i,
        fill: opts.fill,
        fillStyle: "solid",
        stroke: opts.stroke,
        strokeWidth: size / 120,
        roughness: 1.4,
      });
    }
  };
  paint();
  const timer = setInterval(paint, 180);
  return () => clearInterval(timer);
};
