import Delaunator from "delaunator";
import rough from "roughjs";
import getStroke from "perfect-freehand";
import { createNoise3D } from "simplex-noise";
import { curveCatmullRomClosed, lineRadial, areaRadial } from "d3-shape";

const TAU = Math.PI * 2;

const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const noise = createNoise3D(seeded(7));

const polar = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];

const circle = (ctx, x, y, r, fill) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
};

const ringLine = (ctx, r, width, color) => {
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
};

const glowDot = (ctx, x, y, r, color) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  circle(ctx, x, y, r, g);
};

const spark = (ctx, x, y, r, color) => {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const d = i % 2 ? r * 0.18 : r;
    const [px, py] = polar((i * TAU) / 8, d);
    ctx.lineTo(x + px, y + py);
  }
  ctx.fillStyle = color;
  ctx.fill();
};

const metalGradient = (ctx, t, stops) => {
  const g = ctx.createConicGradient(t, 0, 0);
  const all = [...stops, ...stops, stops[0]];
  all.forEach((color, i) => g.addColorStop(i / (all.length - 1), color));
  return g;
};

const brush = (points, size, taper = true) =>
  getStroke(points, {
    size,
    thinning: 0.75,
    smoothing: 0.6,
    streamline: 0.4,
    simulatePressure: false,
    start: { taper: taper ? 160 : 0 },
    end: { taper: taper ? 220 : 0 },
  });

const fillOutline = (ctx, outline, fill) => {
  if (!outline.length) return;
  ctx.beginPath();
  ctx.moveTo(...outline[0]);
  for (let i = 1; i < outline.length; i++) ctx.lineTo(...outline[i]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
};

const ink = (ctx, t, dark) => {
  const gold = ["#7a5312", "#ffe7a3", "#c8922f", "#fff6d6", "#8a6018"];
  const blood = ["#2a0006", "#e0132f", "#5a0010", "#ff5a6a", "#1a0004"];
  const main = metalGradient(ctx, t * 0.4, dark ? blood : gold);
  const second = dark ? "#0b0710" : "#fffdf4";
  ringLine(ctx, 742, 22, dark ? "rgba(20,8,14,0.9)" : "rgba(255,244,214,0.85)");
  const strokes = [
    { r: 815, from: 0, len: 5.4, size: 105, speed: 0.22, fill: main },
    { r: 855, from: 2.6, len: 4.2, size: 66, speed: -0.15, fill: main },
    { r: 790, from: 4.1, len: 3.4, size: 34, speed: 0.34, fill: second },
    { r: 905, from: 1.2, len: 2.2, size: 30, speed: 0.28, fill: second },
  ];
  strokes.forEach((s, n) => {
    const points = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const a = s.from + u * s.len + t * s.speed;
      const wobble = noise(Math.cos(a) * 1.6, Math.sin(a) * 1.6, n * 3);
      const r = s.r + wobble * (dark ? 75 : 42) + u * 25;
      const [x, y] = polar(a, r);
      points.push([x, y, 0.25 + 0.75 * Math.sin(u * Math.PI) ** 0.6]);
    }
    fillOutline(ctx, brush(points, s.size), s.fill);
    if (n < 2) {
      const dry = points.map(([x, y, p]) => [x * 1.035, y * 1.035, p * 0.6]);
      ctx.globalAlpha = 0.6;
      fillOutline(ctx, brush(dry.slice(20), s.size * 0.16), s.fill);
      ctx.globalAlpha = 1;
    }
  });
  const rand = seeded(dark ? 91 : 33);
  for (let i = 0; i < 70; i++) {
    const a = rand() * TAU + t * (dark ? 0.08 : 0.16);
    const r = 760 + rand() * 225;
    const [x, y] = polar(a, r);
    const size = 4 + rand() ** 3 * (dark ? 34 : 18);
    const pulse = 0.6 + 0.4 * Math.sin(t * 2 + i);
    if (dark) {
      const drip = size * (1 + Math.max(0, Math.sin(t * 0.7 + i)) * 2.4);
      ctx.beginPath();
      ctx.ellipse(x, y + (drip - size) / 2, size * 0.7, drip, 0, 0, TAU);
      ctx.fillStyle = i % 3 ? "#8e0718" : "#16060c";
      ctx.fill();
    } else {
      spark(ctx, x, y, size * 1.8 * pulse, i % 4 ? "#ffe9ad" : "#ffffff");
    }
  }
};

const aurora = (ctx, t, dark) => {
  const colors = dark
    ? ["#ff1440", "#7a14ff", "#ff5a1a", "#b0005a"]
    : ["#3dffd0", "#4aa8ff", "#c9a8ff", "#f4fffb"];
  ringLine(ctx, 748, 30, dark ? "rgba(30,0,20,0.85)" : "rgba(10,60,90,0.75)");
  ctx.globalCompositeOperation = "lighter";
  const speed = dark ? 0.55 : 0.22;
  const scale = dark ? 2.6 : 1.5;
  for (let k = 0; k < 26; k++) {
    const base = 760 + (k % 7) * 26;
    const points = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      const n = noise(
        Math.cos(a) * scale + k * 0.13,
        Math.sin(a) * scale,
        t * speed + k * 0.07,
      );
      const spikes = dark
        ? Math.max(0, noise(a * 7, k, t * 1.2)) * 90 * (k % 3 === 0)
        : 0;
      points.push([a, Math.max(735, Math.min(990, base + n * 105 + spikes))]);
    }
    ctx.beginPath();
    lineRadial().curve(curveCatmullRomClosed).context(ctx)(points);
    ctx.strokeStyle = colors[k % colors.length];
    ctx.globalAlpha = 0.14 + (k % 4) * 0.07;
    ctx.lineWidth = k % 5 ? 5 : 20;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 40; i++) {
    const a = i * 2.4 + t * (0.1 + (i % 5) * 0.03);
    const r = 780 + noise(i, t * 0.3, 0) * 60 + (i % 6) * 30;
    const [x, y] = polar(a, Math.min(975, r));
    glowDot(ctx, x, y, 14 + (i % 3) * 9, colors[(i + 1) % colors.length]);
  }
  ctx.globalCompositeOperation = "source-over";
  ringLine(ctx, 732, 9, dark ? "#ff2a55" : "#d8fff4");
};

const crystalMesh = (() => {
  const rand = seeded(1234);
  const points = [];
  const N = 36;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    points.push(polar(a, 718));
    points.push(polar(a + 0.06 + rand() * 0.05, 790 + rand() * 40));
    const spike = i % 3 === 0;
    points.push(polar(a + rand() * 0.04, spike ? 920 + rand() * 75 : 855));
  }
  const tri = Delaunator.from(points).triangles;
  const faces = [];
  for (let i = 0; i < tri.length; i += 3) {
    const v = [points[tri[i]], points[tri[i + 1]], points[tri[i + 2]]];
    const cx = (v[0][0] + v[1][0] + v[2][0]) / 3;
    const cy = (v[0][1] + v[1][1] + v[2][1]) / 3;
    const r = Math.hypot(cx, cy);
    const longest = Math.max(
      ...v.map((p, k) =>
        Math.hypot(p[0] - v[(k + 1) % 3][0], p[1] - v[(k + 1) % 3][1]),
      ),
    );
    if (r < 730 || longest > 300) continue;
    faces.push({ v, a: Math.atan2(cx, -cy), tilt: rand() * TAU, tone: rand() });
  }
  return faces;
})();

const crystal = (ctx, t, dark) => {
  for (const f of crystalMesh) {
    const light = Math.max(0, Math.cos(f.tilt + t * 0.9 + f.a));
    const flash = Math.max(0, Math.cos(f.a - t * 1.1)) ** 30;
    const l = dark
      ? 5 + f.tone * 9 + light * 20 + flash * 35
      : 42 + f.tone * 22 + light * 22 + flash * 30;
    const h = dark ? 270 + f.tone * 60 : 190 + f.tone * 35;
    ctx.beginPath();
    ctx.moveTo(...f.v[0]);
    ctx.lineTo(...f.v[1]);
    ctx.lineTo(...f.v[2]);
    ctx.closePath();
    ctx.fillStyle = `hsl(${h} ${dark ? 35 : 85}% ${Math.min(96, l)}%)`;
    ctx.fill();
    ctx.lineJoin = "round";
    ctx.lineWidth = dark ? 5 : 3;
    ctx.strokeStyle = dark
      ? `rgba(255,${Math.round(60 + light * 90)},20,${0.35 + 0.65 * Math.max(0, Math.sin(t * 1.5 + f.tilt))})`
      : "rgba(255,255,255,0.8)";
    ctx.stroke();
  }
  ringLine(ctx, 728, 12, dark ? "#ff5a1f" : "#eefaff");
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 14; i++) {
    const life = (t * 0.25 + i * 0.173) % 1;
    const a = i * 2.39;
    const [x, y] = polar(a, 760 + ((i * 53) % 220) - (dark ? 0 : life * 20));
    const size = Math.sin(life * Math.PI) * 60;
    if (dark) glowDot(ctx, x, y - life * 90, size * 0.5, "#ff7a2a");
    else spark(ctx, x, y, size, "#ffffff");
  }
  ctx.globalCompositeOperation = "source-over";
};

const generator = rough.generator();
const grimoireCache = new Map();

const grimoireShapes = (dark, seed) => {
  const key = `${dark}-${seed}`;
  if (grimoireCache.has(key)) return grimoireCache.get(key);
  const color = dark ? "#ff2436" : "#ffdf8a";
  const soft = dark ? "#8a0f22" : "#c8953a";
  const o = { seed, stroke: color, strokeWidth: 7, roughness: 1.1, bowing: 1 };
  const shapes = [
    generator.circle(0, 0, 1960, { ...o, strokeWidth: 10 }),
    generator.circle(0, 0, 1860, { ...o, stroke: soft }),
    generator.circle(0, 0, 1510, o),
    generator.circle(0, 0, 1458, { ...o, stroke: soft }),
  ];
  const n = dark ? 7 : 6;
  const skip = dark ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = polar((i * TAU) / n, 930);
    const [x2, y2] = polar(((i + skip) * TAU) / n, 930);
    shapes.push(
      generator.line(x1, y1, x2, y2, { ...o, stroke: soft, strokeWidth: 5 }),
    );
    shapes.push(
      generator.circle(x1, y1, 120, {
        ...o,
        fill: dark ? "#2a0008" : "#4a3208",
        fillStyle: "solid",
      }),
    );
    shapes.push(
      generator.circle(x1, y1, 46, {
        ...o,
        fill: color,
        fillStyle: "solid",
      }),
    );
  }
  grimoireCache.set(key, shapes);
  return shapes;
};

const runeSet = (() => {
  const rand = seeded(777);
  return Array.from({ length: 24 }, () =>
    Array.from({ length: 3 }, () => [
      [Math.round(rand() * 2) - 1, Math.round(rand() * 2) - 1],
      [Math.round(rand() * 2) - 1, Math.round(rand() * 2) - 1],
    ]),
  );
})();

const grimoire = (ctx, t, dark) => {
  const rc = rough.canvas(ctx.canvas);
  ctx.beginPath();
  ctx.arc(0, 0, 985, 0, TAU);
  ctx.arc(0, 0, 725, 0, TAU, true);
  ctx.fillStyle = dark ? "rgba(28,2,8,0.88)" : "rgba(54,36,10,0.82)";
  ctx.fill();
  const seed = 1 + (Math.floor(t * (dark ? 9 : 3)) % 4);
  ctx.save();
  ctx.rotate(t * (dark ? -0.12 : 0.05));
  for (const shape of grimoireShapes(dark, seed)) rc.draw(shape);
  ctx.restore();
  ctx.save();
  ctx.rotate(-t * (dark ? -0.2 : 0.09));
  ctx.lineCap = "round";
  ctx.lineWidth = 10;
  runeSet.forEach((rune, i) => {
    const lit =
      0.45 + 0.55 * Math.max(0, Math.sin(t * (dark ? 5 : 1.5) - i * 0.6));
    ctx.save();
    ctx.rotate((i * TAU) / runeSet.length);
    ctx.translate(0, -840);
    ctx.strokeStyle = dark
      ? `rgba(255,120,110,${lit})`
      : `rgba(255,246,205,${lit})`;
    ctx.beginPath();
    for (const [[x1, y1], [x2, y2]] of rune) {
      ctx.moveTo(x1 * 24, y1 * 36);
      ctx.lineTo(x2 * 24, y2 * 36);
    }
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
};

const silk = (ctx, t, dark) => {
  const palettes = dark
    ? [
        ["#12060a", "#6a0a1c", "#c1122f"],
        ["#050407", "#2a2230", "#6a5a78"],
        ["#3a0010", "#e0203a", "#ff8a8a"],
      ]
    : [
        ["#b9c4da", "#ffffff", "#e6ecf8"],
        ["#a8761c", "#ffd66a", "#fff0bd"],
        ["#7aa8d8", "#cfe6ff", "#ffffff"],
      ];
  ringLine(ctx, 740, 22, dark ? "#1a0a10" : "#f6e6bd");
  const speed = dark ? 0.9 : 0.45;
  palettes.forEach((colors, k) => {
    const points = [];
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * TAU;
      const mid =
        850 + Math.sin(a * 3 + t * speed + (k * TAU) / 3) * (dark ? 85 : 70);
      const twist = Math.sin(a * 4 - t * speed * 1.4 + k * 2);
      const half = 8 + Math.abs(twist) * 48;
      const torn = dark ? noise(a * 14, k, t * 0.5) * 16 : 0;
      points.push({ a, inner: mid - half, outer: mid + half + torn, twist });
    }
    const shape = areaRadial()
      .angle((d) => d.a)
      .innerRadius((d) => d.inner)
      .outerRadius((d) => d.outer)
      .curve(curveCatmullRomClosed)
      .context(ctx);
    ctx.beginPath();
    shape(points);
    const g = ctx.createConicGradient(t * 0.3 + k * 2, 0, 0);
    for (let s = 0; s <= 8; s++)
      g.addColorStop(s / 8, colors[[0, 1, 2, 1][s % 4]]);
    ctx.fillStyle = g;
    ctx.globalAlpha = 0.93;
    ctx.fill("evenodd");
    ctx.globalAlpha = 1;
    ctx.beginPath();
    lineRadial()
      .angle((d) => d.a)
      .radius((d) => d.outer - 7)
      .curve(curveCatmullRomClosed)
      .context(ctx)(points);
    ctx.lineWidth = 5;
    ctx.strokeStyle = colors[2];
    ctx.stroke();
  });
  for (let i = 0; i < 12; i++) {
    const [x, y] = polar((i * TAU) / 12 - t * 0.1, 960);
    const pulse = Math.max(0, Math.sin(t * 2 + i * 1.9));
    spark(ctx, x, y, 12 + pulse * 30, dark ? "#ff4a5a" : "#ffffff");
  }
};

const beat = (x) => {
  const g = (c, w) => Math.exp(-(((x - c) / w) ** 2));
  return (
    g(0.3, 0.035) * 0.2 -
    g(0.43, 0.012) * 0.25 +
    g(0.47, 0.016) -
    g(0.52, 0.014) * 0.45 +
    g(0.68, 0.05) * 0.28
  );
};

const pulseFrame = (ctx, t, dark) => {
  const color = dark ? "#ff2440" : "#3dffb0";
  ctx.beginPath();
  ctx.arc(0, 0, 980, 0, TAU);
  ctx.arc(0, 0, 725, 0, TAU, true);
  ctx.fillStyle = dark ? "rgba(34,2,10,0.92)" : "rgba(3,30,28,0.9)";
  ctx.fill();
  for (let r = 770; r < 960; r += 60)
    ringLine(ctx, r, 3, dark ? "#4a0a18" : "#0d5a4a");
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 48; i++) {
    ctx.moveTo(...polar((i * TAU) / 48, 728));
    ctx.lineTo(...polar((i * TAU) / 48, 975));
  }
  ctx.stroke();
  const beats = dark ? 9 : 4;
  const head = (t * (dark ? 0.42 : 0.2)) % 1;
  const samples = 360;
  const points = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const phase = (u * beats) % 1;
    const jitter = dark
      ? noise(u * 40, Math.floor(t * 8), 0) * 0.16 +
        (noise(Math.floor(u * beats), Math.floor(t * 2), 3) * 0.5 + 0.2) *
          beat(phase)
      : 0;
    points.push([u * TAU, 825 + (beat(phase) + jitter) * 135]);
  }
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (let i = 0; i < samples; i++) {
    const age = (head - i / samples + 1) % 1;
    const alpha = 0.16 + 0.84 * (1 - age) ** 2;
    ctx.beginPath();
    ctx.moveTo(...polar(...points[i]));
    ctx.lineTo(...polar(...points[i + 1]));
    ctx.globalAlpha = alpha * 0.3;
    ctx.strokeStyle = color;
    ctx.lineWidth = 42;
    ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 13;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const [hx, hy] = polar(...points[Math.floor(head * samples)]);
  glowDot(ctx, hx, hy, 85, color);
  circle(ctx, hx, hy, 20, "#ffffff");
  const chrome = metalGradient(
    ctx,
    t * 0.5,
    dark
      ? ["#1a1216", "#8a6a72", "#2a1a20"]
      : ["#5a7a80", "#f4ffff", "#8aa8b0"],
  );
  ringLine(ctx, 732, 24, chrome);
  ringLine(ctx, 976, 28, chrome);
};

export const canvasDesigns = {
  ink,
  aurora,
  crystal,
  grimoire,
  silk,
  pulse: pulseFrame,
};
