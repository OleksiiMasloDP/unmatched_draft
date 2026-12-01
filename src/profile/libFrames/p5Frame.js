import p5 from "p5";
import { W, H, dpr, ringPoint } from "./shape.js";

const clipRing = (ctx) => {
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 16);
  ctx.roundRect(16, 16, W - 32, H - 32, 8);
  ctx.clip("evenodd");
};

const fillRing = (ctx, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
};

const along = (t, inset) => {
  const a = ringPoint(t - 0.002, inset);
  const b = ringPoint(t + 0.002, inset);
  const p = ringPoint(t, inset);
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { ...p, nx: (b.y - a.y) / len, ny: -(b.x - a.x) / len };
};

const styles = {
  fire: {
    init: () => ({ parts: [] }),
    frame(p, s, t, o) {
      fillRing(p.drawingContext, o.bg);
      p.blendMode(p.ADD);
      for (let i = 0; i < 22; i++) {
        const q = ringPoint(Math.random(), 3 + Math.random() * 11);
        s.parts.push({
          x: q.x,
          y: q.y,
          vy: -0.5 - Math.random() * 1.3,
          life: 1,
          r: 3 + Math.random() * 5,
          seed: Math.random() * 100,
        });
      }
      for (let i = s.parts.length - 1; i >= 0; i--) {
        const f = s.parts[i];
        f.x += (p.noise(f.seed, f.y * 0.03, t * 1.2) - 0.5) * 2.4;
        f.y += f.vy;
        f.life -= 0.03;
        if (f.life <= 0) {
          s.parts.splice(i, 1);
          continue;
        }
        const k = f.life;
        const [r, g, b] = o.hot;
        p.fill(r, g * (0.2 + 0.8 * k * k), b * k * k * k, 95 * k);
        p.circle(f.x, f.y, f.r * (0.4 + k));
      }
      p.blendMode(p.BLEND);
    },
    warm: 45,
  },
  marble: {
    init: () => ({}),
    frame(p, s, t, o) {
      fillRing(p.drawingContext, o.bg);
      p.noFill();
      p.noiseSeed(o.seed || 7);
      for (let i = 0; i < 420; i++) {
        const q = ringPoint(i / 420, (i * 7.3) % 16);
        let x = q.x;
        let y = q.y;
        const c = o.veins[i % o.veins.length];
        p.stroke(c[0], c[1], c[2], 60 + (i % 5) * 18);
        p.strokeWeight(0.5 + (i % 3) * 0.35);
        p.beginShape();
        for (let k = 0; k < 22; k++) {
          p.vertex(x, y);
          const a = p.noise(x * 0.018, y * 0.018, t * 0.15) * Math.PI * 4;
          x += Math.cos(a) * 2.2;
          y += Math.sin(a) * 2.2;
        }
        p.endShape();
      }
      p.noStroke();
    },
  },
  ribbons: {
    init: () => ({}),
    frame(p, s, t, o) {
      fillRing(p.drawingContext, o.bg);
      p.noFill();
      o.colors.forEach((c, j) => {
        p.stroke(c[0], c[1], c[2], 210);
        p.strokeWeight(2.4 - j * 0.4);
        p.beginShape();
        for (let i = 0; i <= 160; i++) {
          const u = i / 160;
          const off =
            (p.noise(
              Math.cos(u * Math.PI * 2) + 2,
              Math.sin(u * Math.PI * 2) + 2 + j * 3,
              t * 0.35,
            ) -
              0.5) *
            22;
          const q = along(u, 8);
          p.vertex(q.x + q.nx * off, q.y + q.ny * off);
        }
        p.endShape(p.CLOSE);
      });
      p.noStroke();
    },
  },
  mosaic: {
    init: () => ({}),
    frame(p, s, t, o) {
      fillRing(p.drawingContext, o.grout);
      p.randomSeed(o.seed || 3);
      const n = 70;
      p.stroke(o.grout);
      p.strokeWeight(1.2);
      for (let row = 0; row < 2; row++) {
        const a = row ? 8 : -1;
        const b = row ? 17 : 8;
        for (let i = 0; i < n; i++) {
          const u0 = (i + row * 0.5) / n;
          const u1 = (i + 1 + row * 0.5) / n;
          const c = o.colors[Math.floor(p.random(o.colors.length))];
          const shade = 0.75 + p.random(0.4);
          p.fill(c[0] * shade, c[1] * shade, c[2] * shade);
          const q0 = ringPoint(u0, a);
          const q1 = ringPoint(u1, a);
          const q2 = ringPoint(u1, b);
          const q3 = ringPoint(u0, b);
          p.quad(q0.x, q0.y, q1.x, q1.y, q2.x, q2.y, q3.x, q3.y);
        }
      }
      p.noStroke();
    },
  },
  stars: {
    init: () => ({
      stars: Array.from({ length: 110 }, (_, i) => ({
        ...ringPoint(Math.random(), 1 + Math.random() * 14),
        ph: i * 1.3,
        s: 0.6 + Math.random() * 1.8,
      })),
    }),
    frame(p, s, t, o) {
      const ctx = p.drawingContext;
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, o.bg[0]);
      g.addColorStop(1, o.bg[1]);
      fillRing(ctx, g);
      s.stars.forEach((st) => {
        const k = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + st.ph));
        p.fill(255, 255, 255, 255 * k);
        p.circle(st.x, st.y, st.s * (0.6 + k * 0.6));
      });
      const head = (t * 0.09) % 1;
      for (let i = 0; i < 26; i++) {
        const q = ringPoint(head - i * 0.003, 8);
        p.fill(o.comet[0], o.comet[1], o.comet[2], 255 * (1 - i / 26));
        p.circle(q.x, q.y, 3.4 * (1 - i / 26) + 0.5);
      }
    },
  },
};

export default (host, def) => {
  const style = styles[def.style];
  let shown = true;
  let motion = false;
  let inst = null;
  let ready = false;
  const state = style.init();
  const opts = def.opts;

  const render = (t) => {
    const p = inst;
    p.clear();
    p.push();
    p.drawingContext.save();
    clipRing(p.drawingContext);
    p.noStroke();
    style.frame(p, state, t, opts);
    p.drawingContext.restore();
    p.pop();
  };

  const still = () => {
    const steps = style.warm || 1;
    for (let i = 0; i < steps; i++) render(1.3 + i / 30);
  };

  const apply = () => {
    if (!ready) return;
    if (shown && motion && !def.still) inst.loop();
    else {
      inst.noLoop();
      still();
    }
  };

  inst = new p5((p) => {
    p.setup = () => {
      p.pixelDensity(dpr());
      p.createCanvas(W, H);
      p.frameRate(30);
      p.noLoop();
      ready = true;
      apply();
    };
    p.draw = () => {
      if (ready && motion && shown && !def.still) render(p.millis() / 1000);
    };
  }, host);

  return {
    set: (next) => {
      shown = next.shown ?? shown;
      motion = next.motion ?? motion;
      apply();
    },
    destroy: () => inst.remove(),
  };
};
