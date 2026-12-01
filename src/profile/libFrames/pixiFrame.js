import { Application, BlurFilter, Container, Graphics } from "pixi.js";
import { W, H, dpr, ringPoint } from "./shape.js";

const comets = [
  { color: 0x22d3ee, speed: 0.11, phase: 0 },
  { color: 0xf0abfc, speed: 0.11, phase: 0.5 },
  { color: 0xfacc15, speed: -0.07, phase: 0.25 },
];

export default async (host) => {
  const app = new Application();
  let alive = true;
  let ready = false;
  const destroy = () => {
    alive = false;
    if (ready) app.destroy(true, { children: true });
  };
  await app.init({
    width: W,
    height: H,
    backgroundAlpha: 0,
    antialias: true,
    resolution: dpr(),
    autoDensity: true,
  });
  ready = true;
  if (!alive) {
    app.destroy(true, { children: true });
    return destroy;
  }
  host.appendChild(app.canvas);

  const base = new Graphics()
    .roundRect(8, 8, W - 16, H - 16, 12)
    .stroke({ width: 6, color: 0x0f172a })
    .roundRect(8, 8, W - 16, H - 16, 12)
    .stroke({ width: 1.5, color: 0x334155 });
  app.stage.addChild(base);

  const glow = new Container();
  glow.filters = [new BlurFilter({ strength: 6 })];
  glow.blendMode = "add";
  const sharp = new Container();
  sharp.blendMode = "add";
  app.stage.addChild(glow, sharp);
  const gGlow = new Graphics();
  const gSharp = new Graphics();
  glow.addChild(gGlow);
  sharp.addChild(gSharp);

  app.ticker.add(() => {
    const t = performance.now() / 1000;
    gGlow.clear();
    gSharp.clear();
    comets.forEach((comet) => {
      const head = comet.phase + t * comet.speed;
      for (let i = 0; i < 40; i++) {
        const k = 1 - i / 40;
        const p = ringPoint(head - Math.sign(comet.speed) * i * 0.004);
        gGlow
          .circle(p.x, p.y, 2 + k * 6)
          .fill({ color: comet.color, alpha: k * 0.6 });
        gSharp
          .circle(p.x, p.y, 0.6 + k * 2.4)
          .fill({ color: i < 3 ? 0xffffff : comet.color, alpha: k });
      }
    });
  });

  return destroy;
};
