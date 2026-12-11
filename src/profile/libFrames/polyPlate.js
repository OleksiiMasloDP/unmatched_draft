import Delaunator from "delaunator";
import { dpr } from "./shape.js";
import { gem, scale, seeded } from "./polyFrame.js";

const BAND = 7;
const CUT = 14;

const chamfer = (ctx, x, y, w, h, c) => {
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + w - c, y);
  ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w, y + h - c);
  ctx.lineTo(x + w - c, y + h);
  ctx.lineTo(x + c, y + h);
  ctx.lineTo(x, y + h - c);
  ctx.lineTo(x, y + c);
  ctx.closePath();
};

const build = (o, W, H) => {
  const rnd = seeded(o.seed || 1);
  const cell = 10;
  const pts = [];
  for (let y = -cell; y <= H + cell; y += cell)
    for (let x = -cell; x <= W + cell; x += cell)
      pts.push([
        x + (rnd() - 0.5) * cell * 0.9,
        y + (rnd() - 0.5) * cell * 0.9,
      ]);
  const tri = Delaunator.from(pts).triangles;
  const color = scale(o.colors);
  const out = [];
  for (let i = 0; i < tri.length; i += 3) {
    const a = pts[tri[i]];
    const b = pts[tri[i + 1]];
    const c = pts[tri[i + 2]];
    const cx = (a[0] + b[0] + c[0]) / 3;
    const cy = (a[1] + b[1] + c[1]) / 3;
    let k;
    if (o.mode === "ring")
      k = (Math.atan2(cy - H / 2, cx - W / 2) / (Math.PI * 2) + 0.5) % 1;
    else if (o.mode === "radial")
      k = Math.hypot((cx - W / 2) / W, (cy - H / 2) / H) * 1.5;
    else if (o.mode === "vertical") k = cy / H;
    else k = cx / W;
    const shade = 1 + (rnd() - 0.5) * (o.variance ?? 0.35);
    const side =
      (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
        ? 1
        : -1;
    out.push({
      a,
      b,
      c,
      cx,
      cy,
      rgb: color(k).map((v) => v * shade * (1 + side * 0.05)),
      ph: rnd() * 6.28,
    });
  }
  return out;
};

const paint = (inst, t) => {
  const { ctx, k, tris, o, W, H } = inst;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, inst.canvas.width, inst.canvas.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.save();
  ctx.beginPath();
  chamfer(ctx, 0, 0, W, H, CUT);
  ctx.clip();
  const sweep = ((t * (o.sweep || 0.3)) % 1.6) - 0.3;
  tris.forEach((tr) => {
    const d = (tr.cx / W) * 0.7 + (tr.cy / H) * 0.3 - sweep;
    let boost = inst.moving ? Math.max(0, 1 - Math.abs(d) * 7) * 0.8 : 0;
    if (o.twinkle && inst.moving)
      boost += Math.max(0, Math.sin(t * o.twinkle + tr.ph * 3)) ** 12 * 0.7;
    const [r, g, b] = tr.rgb.map(
      (v) => Math.min(255, v + (255 - v) * boost) | 0,
    );
    const fill = `rgb(${r},${g},${b})`;
    ctx.fillStyle = fill;
    ctx.strokeStyle = o.lines || fill;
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
  const inner = ctx.createLinearGradient(0, BAND, 0, H - BAND);
  inner.addColorStop(0, "rgba(8,8,16,.58)");
  inner.addColorStop(1, "rgba(8,8,16,.78)");
  ctx.fillStyle = inner;
  ctx.beginPath();
  chamfer(ctx, BAND, BAND, W - BAND * 2, H - BAND * 2, CUT - 4);
  ctx.fill();
  ctx.strokeStyle = o.rim || "rgba(255,255,255,.55)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  chamfer(ctx, 0.6, 0.6, W - 1.2, H - 1.2, CUT);
  ctx.stroke();
  ctx.beginPath();
  chamfer(
    ctx,
    BAND - 0.5,
    BAND - 0.5,
    W - BAND * 2 + 1,
    H - BAND * 2 + 1,
    CUT - 4,
  );
  ctx.stroke();
  if (o.gem) {
    gem(ctx, W / 2, 4.5, 5.5, o.gem);
    gem(ctx, W / 2, H - 4.5, 5.5, o.gem);
  }
};

export default (host, opts, W, H) => {
  const k = dpr();
  const canvas = document.createElement("canvas");
  canvas.width = W * k;
  canvas.height = H * k;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  host.appendChild(canvas);
  const inst = {
    canvas,
    ctx: canvas.getContext("2d"),
    k,
    o: opts,
    W,
    H,
    tris: build(opts, W, H),
    moving: false,
  };
  let raf = 0;
  let last = 0;
  const tick = (now) => {
    raf = 0;
    if (!inst.moving) return;
    if (now - last > 33) {
      last = now;
      paint(inst, now / 1000);
    }
    raf = requestAnimationFrame(tick);
  };
  paint(inst, 0);
  return {
    set: (moving) => {
      inst.moving = moving;
      if (moving && !raf) raf = requestAnimationFrame(tick);
      if (!moving) paint(inst, 0);
    },
    destroy: () => {
      inst.moving = false;
      cancelAnimationFrame(raf);
      canvas.remove();
    },
  };
};
