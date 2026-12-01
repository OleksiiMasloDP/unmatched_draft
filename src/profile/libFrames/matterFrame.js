import Matter from "matter-js";
import { W, H, dpr, makeCanvas, ringPoint, rrPath } from "./shape.js";

const { Engine, Bodies, Composite } = Matter;

export default (host) => {
  const scale = dpr();
  const canvas = makeCanvas(host, scale);
  const ctx = canvas.getContext("2d");
  const engine = Engine.create();
  const wall = { isStatic: true, friction: 0, restitution: 0.4 };
  const t = 40;
  const pad = 16;
  Composite.add(engine.world, [
    Bodies.rectangle(W / 2, 2 - t / 2, W + t * 2, t, wall),
    Bodies.rectangle(W / 2, H - 2 + t / 2, W + t * 2, t, wall),
    Bodies.rectangle(2 - t / 2, H / 2, t, H + t * 2, wall),
    Bodies.rectangle(W - 2 + t / 2, H / 2, t, H + t * 2, wall),
    Bodies.rectangle(W / 2, H / 2, W - pad * 2, H - pad * 2, {
      ...wall,
      chamfer: { radius: 8 },
    }),
  ]);
  const colors = ["#34d399", "#22d3ee", "#a3e635", "#facc15", "#f472b6"];
  const balls = Array.from({ length: 70 }, (_, index) => {
    const p = ringPoint(index / 70, 9);
    const ball = Bodies.circle(p.x, p.y, 4.5, {
      restitution: 0.5,
      friction: 0.002,
      frictionAir: 0.01,
      density: 0.002,
    });
    ball.color = colors[index % colors.length];
    return ball;
  });
  Composite.add(engine.world, balls);
  const channel = new Path2D(
    rrPath(2, 2, W - 4, H - 4, 14) +
      rrPath(pad, pad, W - pad * 2, H - pad * 2, 8),
  );

  let raf = 0;
  let last = performance.now();
  const loop = (now) => {
    const time = now / 1000;
    engine.gravity.x = Math.cos(time * 0.9) * 0.8;
    engine.gravity.y = Math.sin(time * 0.9) * 0.8;
    Engine.update(engine, Math.min(now - last, 32) || 16);
    last = now;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(2,6,23,.85)";
    ctx.fill(channel, "evenodd");
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 1.5;
    ctx.stroke(channel);
    balls.forEach((ball) => {
      const { x, y } = ball.position;
      const g = ctx.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 4.5);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.35, ball.color);
      g.addColorStop(1, "#064e3b");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    Engine.clear(engine);
    canvas.remove();
  };
};
