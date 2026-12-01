import p5 from "p5";
import { W, H, ringPoint } from "./shape.js";

export default (host) => {
  const sketch = (p) => {
    const parts = [];
    p.setup = () => {
      p.pixelDensity(1);
      p.createCanvas(W, H);
      p.noStroke();
    };
    p.draw = () => {
      p.background(18, 4, 2);
      p.blendMode(p.ADD);
      for (let i = 0; i < 22; i++) {
        const q = ringPoint(Math.random(), 4 + Math.random() * 10);
        parts.push({
          x: q.x,
          y: q.y,
          vy: -0.5 - Math.random() * 1.4,
          life: 1,
          r: 3 + Math.random() * 5,
          seed: Math.random() * 100,
        });
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const f = parts[i];
        f.x += (p.noise(f.seed, f.y * 0.03, p.frameCount * 0.03) - 0.5) * 2.4;
        f.y += f.vy;
        f.life -= 0.03;
        if (f.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        const k = f.life;
        p.fill(255, 40 + 200 * k * k, 30 * k * k * k, 90 * k);
        p.circle(f.x, f.y, f.r * (0.4 + k));
      }
      p.blendMode(p.BLEND);
    };
  };
  const inst = new p5(sketch, host);
  return () => inst.remove();
};
