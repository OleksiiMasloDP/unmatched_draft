import { autoDetectRenderer, BlurFilter, Container, Graphics } from "pixi.js";
import { W, H, dpr, ringPoint } from "./shape.js";

const rr = (g, inset, r = Math.max(4, 16 - inset)) =>
  g.roundRect(inset, inset, W - inset * 2, H - inset * 2, r);

const along = (t, inset) => {
  const a = ringPoint(t - 0.002, inset);
  const b = ringPoint(t + 0.002, inset);
  const p = ringPoint(t, inset);
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { ...p, tx: (b.x - a.x) / len, ty: (b.y - a.y) / len };
};

const corners = [
  [13, 13],
  [W - 13, 13],
  [13, H - 13],
  [W - 13, H - 13],
];

const glowBox = (stage, strength = 6) => {
  const box = new Container();
  box.filters = [new BlurFilter({ strength, quality: 3 })];
  box.blendMode = "add";
  stage.addChild(box);
  return box;
};

const hsl = (h, s = 0.85, l = 0.6) => {
  const k = (n) => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return (
    (Math.round(f(0) * 255) << 16) |
    (Math.round(f(8) * 255) << 8) |
    Math.round(f(4) * 255)
  );
};

const gem = (g, x, y, s, color, dark) => {
  g.poly([x, y - s, x + s * 0.8, y, x, y + s, x - s * 0.8, y])
    .fill(color)
    .stroke({ width: 1.2, color: dark });
  g.poly([x, y - s, x + s * 0.8, y, x, y]).fill({
    color: 0xffffff,
    alpha: 0.35,
  });
  g.poly([x, y + s, x - s * 0.8, y, x, y]).fill({
    color: 0x000000,
    alpha: 0.25,
  });
};

const star = (g, x, y, s, k = 0.42, n = 5) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const r = i % 2 ? s * k : s;
    pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  return g.poly(pts);
};

const sparkle = (g, x, y, s, color, alpha) => {
  g.poly([
    x,
    y - s,
    x + s * 0.18,
    y - s * 0.18,
    x + s,
    y,
    x + s * 0.18,
    y + s * 0.18,
    x,
    y + s,
    x - s * 0.18,
    y + s * 0.18,
    x - s,
    y,
    x - s * 0.18,
    y - s * 0.18,
  ]).fill({ color, alpha });
};

const layers = {
  band(stage, o) {
    const g = new Graphics();
    rr(g, 0, 16).fill({ color: o.color, alpha: o.alpha ?? 1 });
    g.roundRect(16, 16, W - 32, H - 32, 8).cut();
    stage.addChild(g);
  },
  lines(stage, o) {
    const g = new Graphics();
    o.items.forEach(([inset, width, color, alpha = 1]) =>
      rr(g, inset).stroke({ width, color, alpha }),
    );
    stage.addChild(g);
  },
  glow(stage, o) {
    const box = glowBox(stage, o.blur || 6);
    const g = new Graphics();
    box.addChild(g);
    const sharp = new Graphics();
    stage.addChild(sharp);
    const draw = (k) => {
      g.clear();
      sharp.clear();
      o.items.forEach(([inset, width, color]) => {
        rr(g, inset).stroke({
          width: width * 2.5,
          color,
          alpha: 0.4 + 0.6 * k,
        });
        rr(sharp, inset).stroke({
          width,
          color: o.core ?? color,
          alpha: 0.85 + 0.15 * k,
        });
      });
    };
    draw(1);
    if (!o.pulse) return null;
    return (t) => draw(0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * o.pulse)));
  },
  comets(stage, o) {
    const box = glowBox(stage, 6);
    const gGlow = new Graphics();
    box.addChild(gGlow);
    const gSharp = new Graphics();
    gSharp.blendMode = "add";
    stage.addChild(gSharp);
    return (t) => {
      gGlow.clear();
      gSharp.clear();
      o.items.forEach(([color, speed, phase]) => {
        const head = phase + t * speed;
        for (let i = 0; i < 40; i++) {
          const k = 1 - i / 40;
          const p = ringPoint(
            head - Math.sign(speed) * i * 0.004,
            o.inset ?? 8,
          );
          gGlow.circle(p.x, p.y, 2 + k * 6).fill({ color, alpha: k * 0.6 });
          gSharp
            .circle(p.x, p.y, 0.6 + k * 2.4)
            .fill({ color: i < 3 ? 0xffffff : color, alpha: k });
        }
      });
    };
  },
  beads(stage, o) {
    const g = new Graphics();
    stage.addChild(g);
    const box = o.chase ? glowBox(stage, 4) : null;
    const lit = new Graphics();
    if (box) box.addChild(lit);
    const pts = Array.from({ length: o.count }, (_, i) =>
      ringPoint(i / o.count, o.inset ?? 8),
    );
    pts.forEach((p) => {
      g.circle(p.x, p.y, o.size)
        .fill(o.color)
        .stroke({ width: 1, color: o.dark });
      g.circle(p.x - o.size * 0.35, p.y - o.size * 0.35, o.size * 0.35).fill({
        color: 0xffffff,
        alpha: 0.7,
      });
    });
    if (!o.chase) return null;
    return (t) => {
      lit.clear();
      pts.forEach((p, i) => {
        const k = Math.max(0, Math.sin(i * o.chase - t * 4));
        if (o.flicker) {
          const f =
            0.5 + 0.5 * Math.sin(t * 7 + i * 2.3) * Math.sin(t * 3.1 + i);
          lit
            .circle(p.x, p.y, o.size * 2)
            .fill({ color: o.lit, alpha: 0.25 + 0.75 * f });
        } else
          lit
            .circle(p.x, p.y, o.size * 2.2)
            .fill({ color: o.lit, alpha: k * k });
      });
    };
  },
  sparkles(stage, o) {
    const box = glowBox(stage, 3);
    const g = new Graphics();
    box.addChild(g);
    const sharp = new Graphics();
    stage.addChild(sharp);
    const spots = Array.from({ length: o.count }, (_, i) => ({
      ...ringPoint((i * 0.618) % 1, 4 + ((i * 7) % 9)),
      ph: i * 1.7,
      s: 3 + (i % 3) * 2,
    }));
    return (t) => {
      g.clear();
      sharp.clear();
      spots.forEach((p) => {
        const k = Math.max(0, Math.sin(t * 2.2 + p.ph));
        if (k < 0.05) return;
        sparkle(g, p.x, p.y, p.s * 2 * k, o.color, k);
        sparkle(sharp, p.x, p.y, p.s * k, 0xffffff, k);
      });
    };
  },
  ants(stage, o) {
    const g = new Graphics();
    stage.addChild(g);
    const n = o.count;
    return (t) => {
      g.clear();
      for (let i = 0; i < n; i++) {
        const tt = (i + ((t * o.speed) % 1)) / n;
        const a = along(tt, o.inset);
        const b = along(tt + 0.5 / n, o.inset);
        g.moveTo(a.x, a.y).lineTo(b.x, b.y);
      }
      g.stroke({ width: o.width, color: o.color, cap: "round" });
    };
  },
  dashes(stage, o) {
    const g = new Graphics();
    for (let i = 0; i < o.count; i++) {
      const a = along(i / o.count, o.inset);
      g.moveTo(a.x - a.tx * o.size, a.y - a.ty * o.size).lineTo(
        a.x + a.tx * o.size,
        a.y + a.ty * o.size,
      );
    }
    g.stroke({ width: o.width, color: o.color, alpha: o.alpha ?? 1 });
    stage.addChild(g);
  },
  embers(stage, o) {
    const box = glowBox(stage, 4);
    const g = new Graphics();
    box.addChild(g);
    const sharp = new Graphics();
    sharp.blendMode = "add";
    stage.addChild(sharp);
    const parts = Array.from({ length: 70 }, (_, i) => ({
      t: (i * 0.618) % 1,
      off: (i * 0.37) % 1,
      sp: 0.6 + (i % 5) * 0.2,
      s: 1.2 + (i % 3),
    }));
    return (time) => {
      g.clear();
      sharp.clear();
      parts.forEach((p) => {
        const life = (time * p.sp * 0.5 + p.off) % 1;
        const q = ringPoint(p.t, 4 + 9 * ((p.off * 7) % 1));
        const y = q.y - life * 22;
        const x = q.x + Math.sin(time * 3 + p.off * 10) * 2;
        const k = 1 - life;
        g.circle(x, y, p.s * 2.5).fill({ color: o.colors[0], alpha: k * 0.7 });
        sharp
          .circle(x, y, p.s * k + 0.4)
          .fill({ color: k > 0.6 ? o.colors[2] : o.colors[1], alpha: k });
      });
    };
  },
  rainbow(stage, o) {
    const box = glowBox(stage, 5);
    const g = new Graphics();
    box.addChild(g);
    const sharp = new Graphics();
    stage.addChild(sharp);
    const n = 120;
    const draw = (t) => {
      g.clear();
      sharp.clear();
      for (let i = 0; i < n; i++) {
        const a = ringPoint(i / n, o.inset);
        const b = ringPoint((i + 1.2) / n, o.inset);
        const c = hsl((i / n + t * 0.08) % 1);
        g.moveTo(a.x, a.y)
          .lineTo(b.x, b.y)
          .stroke({ width: o.width * 2.5, color: c, alpha: 0.6 });
        sharp
          .moveTo(a.x, a.y)
          .lineTo(b.x, b.y)
          .stroke({ width: o.width, color: c });
      }
    };
    draw(0);
    return o.still ? null : draw;
  },
  corners(stage, o) {
    const g = new Graphics();
    stage.addChild(g);
    corners.forEach(([x, y], i) => {
      const color = Array.isArray(o.color)
        ? o.color[i % o.color.length]
        : o.color;
      if (o.shape === "gem") gem(g, x, y, o.size || 10, color, o.dark);
      if (o.shape === "stud") {
        g.circle(x, y, o.size || 7)
          .fill(color)
          .stroke({ width: 1.5, color: o.dark });
        g.circle(x - 2, y - 2, 2).fill({ color: 0xffffff, alpha: 0.8 });
      }
      if (o.shape === "star")
        star(g, x, y, o.size || 10)
          .fill(color)
          .stroke({ width: 1.2, color: o.dark });
      if (o.shape === "bracket") {
        const sx = x < W / 2 ? 1 : -1;
        const sy = y < H / 2 ? 1 : -1;
        const bx = x - sx * 9;
        const by = y - sy * 9;
        g.moveTo(bx, by + sy * 26)
          .lineTo(bx, by)
          .lineTo(bx + sx * 26, by)
          .stroke({ width: 3, color });
        g.circle(bx + sx * 6, by + sy * 6, 2).fill(color);
      }
      if (o.shape === "crystal") {
        const sx = x < W / 2 ? 1 : -1;
        const sy = y < H / 2 ? 1 : -1;
        [0, -0.6, 0.6].forEach((da, k) => {
          const ang = Math.atan2(sy, sx) + Math.PI + da;
          const len = k ? 10 : 15;
          const cx = x + Math.cos(ang) * -2;
          const cy = y + Math.sin(ang) * -2;
          const px = -Math.sin(ang) * 3.5;
          const py = Math.cos(ang) * 3.5;
          g.poly([
            cx + px,
            cy + py,
            cx + Math.cos(ang) * -len,
            cy + Math.sin(ang) * -len,
            cx - px,
            cy - py,
            cx + Math.cos(ang) * 4,
            cy + Math.sin(ang) * 4,
          ])
            .fill({ color, alpha: 0.85 })
            .stroke({ width: 1, color: 0xffffff, alpha: 0.8 });
        });
      }
    });
    if (!o.pulse) return null;
    const box = glowBox(stage, 6);
    const lit = new Graphics();
    box.addChild(lit);
    return (t) => {
      lit.clear();
      corners.forEach(([x, y], i) => {
        const k = 0.5 + 0.5 * Math.sin(t * o.pulse + i * 1.6);
        lit.circle(x, y, (o.size || 10) * 1.6).fill({
          color: Array.isArray(o.color) ? o.color[i % o.color.length] : o.color,
          alpha: k * 0.8,
        });
      });
    };
  },
  medallion(stage, o) {
    const g = new Graphics();
    stage.addChild(g);
    [8, H - 8].forEach((y) => {
      g.ellipse(W / 2, y, 26, 9)
        .fill(o.metal)
        .stroke({ width: 1.5, color: o.dark });
      if (o.star)
        star(g, W / 2, y, 8)
          .fill(o.gem)
          .stroke({ width: 1, color: o.dark });
      else gem(g, W / 2, y, 7, o.gem, o.dark);
    });
  },
};

let rendererPromise = null;
let raf = 0;
const active = new Set();
let renderer = null;

const getRenderer = () =>
  (rendererPromise ||= autoDetectRenderer({
    width: W,
    height: H,
    backgroundAlpha: 0,
    antialias: true,
    resolution: dpr(),
    preference: "webgl",
    preserveDrawingBuffer: true,
  }).then((r) => (renderer = r)));

const paint = (inst, t) => {
  inst.ups.forEach((up) => up(t));
  renderer.render({ container: inst.stage });
  inst.ctx.clearRect(0, 0, inst.canvas.width, inst.canvas.height);
  inst.ctx.drawImage(
    renderer.canvas,
    0,
    0,
    inst.canvas.width,
    inst.canvas.height,
  );
};

const tick = (now) => {
  const t = now / 1000;
  let live = false;
  active.forEach((inst) => {
    if (!inst.shown || !inst.moving) return;
    live = true;
    paint(inst, t);
  });
  raf = live ? requestAnimationFrame(tick) : 0;
};

const wake = () => {
  if (!raf) raf = requestAnimationFrame(tick);
};

export default async (host, def) => {
  await getRenderer();
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * dpr());
  canvas.height = Math.round(H * dpr());
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  host.appendChild(canvas);
  const stage = new Container();
  const ups = def.layers
    .map(([type, o]) => layers[type](stage, o))
    .filter(Boolean);
  const inst = {
    canvas,
    ctx: canvas.getContext("2d"),
    stage,
    ups,
    shown: true,
    moving: false,
  };
  active.add(inst);
  const refresh = () => {
    if (inst.moving && inst.shown) wake();
    else paint(inst, 1.3);
  };
  return {
    set: ({ shown = inst.shown, motion = inst.motion }) => {
      inst.shown = shown;
      inst.motion = motion;
      inst.moving = motion && !def.still && ups.length > 0;
      refresh();
    },
    destroy: () => {
      active.delete(inst);
      stage.destroy({ children: true });
      canvas.remove();
    },
  };
};
