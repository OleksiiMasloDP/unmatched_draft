import paper from "paper";
import { W, H, ringPoint } from "./shape.js";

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

const styles = {
  liquid(S, group, o) {
    const count = 140;
    const base = Array.from({ length: count }, (_, i) => along(i / count, 8));
    const layers = o.colors.map(
      (color, j) =>
        new S.Path({
          parent: group,
          segments: base.map((p) => [p.x, p.y]),
          closed: true,
          strokeColor: color,
          strokeWidth: [3.2, 2.2, 1][j],
          shadowColor: color,
          shadowBlur: 10,
          blendMode: "screen",
        }),
    );
    const drops = Array.from(
      { length: 10 },
      () =>
        new S.Path.Circle({
          parent: group,
          center: [0, 0],
          radius: 2.5,
          fillColor: o.drop,
          shadowColor: o.colors[0],
          shadowBlur: 8,
        }),
    );
    return (t) => {
      layers.forEach((path, j) => {
        const speed = [1, -1.4, 0.7][j];
        const amp = [4.5, 3.5, 2][j];
        path.segments.forEach((seg, i) => {
          const p = base[i];
          const off =
            Math.sin(i * 0.33 + t * 3 * speed) * amp * 0.6 +
            Math.sin(i * 0.11 - t * 2 * speed) * amp * 0.4;
          seg.point.x = p.x + p.nx * off;
          seg.point.y = p.y + p.ny * off;
        });
        path.smooth({ type: "continuous" });
      });
      drops.forEach((drop, i) => {
        const q = ringPoint(i / 10 + t * 0.05);
        drop.position = new S.Point(q.x, q.y);
      });
    };
  },
  vines(S, group, o) {
    const n = 90;
    const stem = new S.Path({
      parent: group,
      strokeColor: o.stem,
      strokeWidth: 1.6,
      closed: true,
    });
    for (let i = 0; i < n; i++) {
      const q = along(i / n, 8);
      const off = Math.sin(i * 0.7) * 3;
      stem.add(new S.Point(q.x + q.nx * off, q.y + q.ny * off));
    }
    stem.smooth({ type: "continuous" });
    for (let i = 0; i < n; i += 2) {
      const q = along((i + 0.5) / n, 8);
      const side = (i / 2) % 2 ? 1 : -1;
      const leaf = new S.Path({
        parent: group,
        segments: [
          [0, 0],
          [
            [6, -3.2],
            [-2.5, 0],
            [2.5, 0],
          ],
          [12, 0],
          [
            [6, 3.2],
            [2.5, 0],
            [-2.5, 0],
          ],
        ],
        closed: true,
        fillColor: o.leaves[i % o.leaves.length],
      });
      leaf.position = new S.Point(q.x + q.nx * side * 4, q.y + q.ny * side * 4);
      leaf.rotate((Math.atan2(q.ty, q.tx) * 180) / Math.PI + side * 40);
    }
    const blooms = [
      [14, 14],
      [W - 14, 14],
      [14, H - 14],
      [W - 14, H - 14],
      [W / 2, 8],
      [W / 2, H - 8],
    ].map(([x, y]) => {
      const bloom = new S.Group({ parent: group });
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5;
        new S.Path.Ellipse({
          parent: bloom,
          center: [x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5],
          radius: [4.5, 3],
          fillColor: o.petal,
        }).rotate((a * 180) / Math.PI);
      }
      new S.Path.Circle({
        parent: bloom,
        center: [x, y],
        radius: 2.4,
        fillColor: o.heart,
      });
      return bloom;
    });
    return (t) => blooms.forEach((b, i) => (b.rotation = Math.sin(t + i) * 12));
  },
  ribbon(S, group, o) {
    const n = 150;
    const base = Array.from({ length: n }, (_, i) => along(i / n, 8));
    const quads = base.map(
      () =>
        new S.Path({
          parent: group,
          segments: [
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
          ],
          closed: true,
        }),
    );
    return (t) => {
      const edge = (i) => {
        const p = base[i % n];
        const a = Math.sin((i / n) * Math.PI * 2 * 5 + t * 1.6) * 6;
        return [
          [p.x + p.nx * a, p.y + p.ny * a],
          [p.x - p.nx * a, p.y - p.ny * a],
          Math.cos((i / n) * Math.PI * 2 * 5 + t * 1.6),
        ];
      };
      quads.forEach((quad, i) => {
        const [a1, b1, c] = edge(i);
        const [a2, b2] = edge(i + 1);
        quad.segments[0].point.set(a1[0], a1[1]);
        quad.segments[1].point.set(a2[0], a2[1]);
        quad.segments[2].point.set(b2[0], b2[1]);
        quad.segments[3].point.set(b1[0], b1[1]);
        const k = 0.45 + 0.55 * Math.abs(c);
        quad.fillColor =
          c > 0
            ? new S.Color(o.front).multiply(k)
            : new S.Color(o.back).multiply(k);
        quad.strokeColor = quad.fillColor;
        quad.strokeWidth = 0.6;
      });
    };
  },
  lace(S, group, o) {
    new S.Path.Rectangle({
      parent: group,
      rectangle: [0, 0, W, H],
      radius: 16,
      fillColor: o.bg,
    });
    const n = 44;
    for (let i = 0; i < n; i++) {
      const a = along(i / n, 15);
      const b = along((i + 1) / n, 15);
      const m = along((i + 0.5) / n, 5);
      new S.Path.Arc({
        parent: group,
        from: [a.x, a.y],
        through: [m.x, m.y],
        to: [b.x, b.y],
        strokeColor: o.lace,
        strokeWidth: 1.3,
      });
      const d = along((i + 0.5) / n, 10);
      new S.Path.Circle({
        parent: group,
        center: [d.x, d.y],
        radius: 1.4,
        fillColor: o.lace,
      });
      const e = along(i / n, 3.5);
      new S.Path.Circle({
        parent: group,
        center: [e.x, e.y],
        radius: 1,
        fillColor: o.lace,
      });
    }
    new S.Path.Rectangle({
      parent: group,
      rectangle: [15.5, 15.5, W - 31, H - 31],
      radius: 8,
      strokeColor: o.lace,
      strokeWidth: 1,
    });
    [
      [14, 14],
      [W - 14, 14],
      [14, H - 14],
      [W - 14, H - 14],
    ].forEach(([x, y]) => {
      for (let k = 0; k < 8; k++) {
        new S.Path.Ellipse({
          parent: group,
          center: [
            x + Math.cos((k * Math.PI) / 4) * 6,
            y + Math.sin((k * Math.PI) / 4) * 6,
          ],
          radius: [4, 2],
          strokeColor: o.lace,
          strokeWidth: 1,
        }).rotate(k * 45);
      }
      new S.Path.Circle({
        parent: group,
        center: [x, y],
        radius: 3,
        fillColor: o.gem,
      });
    });
    return null;
  },
  waves(S, group, o) {
    const n = 120;
    const outer = () =>
      new S.Path.Rectangle({ rectangle: [-4, -4, W + 8, H + 8], radius: 18 });
    const layers = o.colors.map((color, j) => {
      const wave = new S.Path({
        closed: true,
        segments: Array.from({ length: n }, () => [0, 0]),
      });
      const shape = new S.CompoundPath({
        parent: group,
        children: [outer(), wave],
        fillColor: color,
        fillRule: "evenodd",
      });
      return {
        wave,
        inset: [15, 10, 5][j],
        amp: [2.5, 2.2, 1.8][j],
        speed: [0.8, -1.1, 1.5][j],
        freq: [18, 26, 34][j],
      };
    });
    const foam = new S.Path({
      parent: group,
      closed: true,
      strokeColor: o.foam,
      strokeWidth: 1.2,
      segments: Array.from({ length: n }, () => [0, 0]),
    });
    const shapeWave = (path, inset, amp, speed, freq, t) => {
      path.segments.forEach((seg, i) => {
        const q = along(i / n, inset);
        const off =
          Math.sin((i / n) * Math.PI * 2 * freq + t * speed * 3) * amp;
        seg.point.set(q.x + q.nx * off, q.y + q.ny * off);
      });
      path.smooth({ type: "continuous" });
    };
    return (t) => {
      layers.forEach((l) =>
        shapeWave(l.wave, l.inset, l.amp, l.speed, l.freq, t),
      );
      const last = layers[layers.length - 1];
      shapeWave(foam, last.inset, last.amp, last.speed, last.freq, t);
    };
  },
};

export default (host, def) => {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  host.appendChild(canvas);
  const S = new paper.PaperScope();
  S.setup(canvas);
  const view = S.view;
  const project = S.project;

  const ring = new S.CompoundPath({
    children: [
      new S.Path.Rectangle({ rectangle: [0, 0, W, H], radius: 16 }),
      new S.Path.Rectangle({ rectangle: [16, 16, W - 32, H - 32], radius: 8 }),
    ],
    fillRule: "evenodd",
    clipMask: true,
  });
  const group = new S.Group({ children: [ring] });
  group.clipped = true;
  if (def.opts.bg && def.style !== "lace")
    new S.Path.Rectangle({
      parent: group,
      rectangle: [0, 0, W, H],
      fillColor: def.opts.bg,
    });
  const update = styles[def.style](S, group, def.opts);

  let shown = true;
  let motion = false;
  const apply = () => {
    if (update && shown && motion && !def.still)
      view.onFrame = (e) => update(e.time);
    else {
      view.onFrame = null;
      if (update) update(1.3);
      view.update();
    }
  };

  return {
    set: (next) => {
      shown = next.shown ?? shown;
      motion = next.motion ?? motion;
      apply();
    },
    destroy: () => {
      view.onFrame = null;
      view.remove();
      project.remove();
      canvas.remove();
    },
  };
};
