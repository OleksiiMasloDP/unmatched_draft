import rough from "roughjs";
import { W, H, dpr, makeCanvas, ringPoint } from "./shape.js";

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

const starPts = (cx, cy, r, n = 5, k = 0.45) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const rr = i % 2 ? r * k : r;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });

const shapes = {
  circle: (rc, x, y, s, o) => rc.circle(x, y, s, o),
  square: (rc, x, y, s, o) => rc.rectangle(x - s / 2, y - s / 2, s, s, o),
  diamond: (rc, x, y, s, o) =>
    rc.polygon(
      [
        [x, y - s / 2],
        [x + s / 2.6, y],
        [x, y + s / 2],
        [x - s / 2.6, y],
      ],
      o,
    ),
  star: (rc, x, y, s, o) => rc.polygon(starPts(x, y, s / 2), o),
  sun: (rc, x, y, s, o) => {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      rc.line(
        x + Math.cos(a) * s * 0.34,
        y + Math.sin(a) * s * 0.34,
        x + Math.cos(a) * s * 0.58,
        y + Math.sin(a) * s * 0.58,
        o,
      );
    }
    rc.circle(x, y, s * 0.55, o);
  },
  heart: (rc, x, y, s, o) => {
    const k = s / 2;
    rc.path(
      `M${x} ${y + k * 0.8}C${x - k * 1.4} ${y - k * 0.1} ${x - k * 0.7} ${y - k * 1.1} ${x} ${y - k * 0.35}C${x + k * 0.7} ${y - k * 1.1} ${x + k * 1.4} ${y - k * 0.1} ${x} ${y + k * 0.8}Z`,
      o,
    );
  },
  spiral: (rc, x, y, s, o) =>
    rc.curve(
      Array.from({ length: 22 }, (_, i) => {
        const a = i * 0.55;
        const r = (i / 22) * s * 0.55;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r];
      }),
      { ...o, fill: undefined },
    ),
  leaf: (rc, x, y, s, o) => {
    const k = s / 2;
    rc.path(
      `M${x - k} ${y + k * 0.4}Q${x - k * 0.2} ${y - k * 1.1} ${x + k} ${y - k * 0.4}Q${x + k * 0.2} ${y + k * 1.1} ${x - k} ${y + k * 0.4}Z`,
      o,
    );
  },
  flower: (rc, x, y, s, o) => {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      rc.circle(
        x + Math.cos(a) * s * 0.3,
        y + Math.sin(a) * s * 0.3,
        s * 0.42,
        o,
      );
    }
    rc.circle(x, y, s * 0.3, { ...o, fill: o.stroke, fillStyle: "solid" });
  },
  crown: (rc, x, y, s, o) => {
    const k = s / 2;
    rc.polygon(
      [
        [x - k, y + k * 0.6],
        [x - k, y - k * 0.5],
        [x - k * 0.5, y],
        [x, y - k * 0.8],
        [x + k * 0.5, y],
        [x + k, y - k * 0.5],
        [x + k, y + k * 0.6],
      ],
      o,
    );
  },
  bolt: (rc, x, y, s, o) => {
    const k = s / 2;
    rc.polygon(
      [
        [x + k * 0.2, y - k],
        [x - k * 0.6, y + k * 0.15],
        [x - k * 0.05, y + k * 0.15],
        [x - k * 0.25, y + k],
        [x + k * 0.6, y - k * 0.2],
        [x + k * 0.05, y - k * 0.2],
      ],
      o,
    );
  },
  skull: (rc, x, y, s, o) => {
    rc.circle(x, y - s * 0.08, s * 0.8, o);
    rc.rectangle(x - s * 0.22, y + s * 0.2, s * 0.44, s * 0.22, o);
    rc.circle(x - s * 0.16, y - s * 0.1, s * 0.2, {
      ...o,
      fill: "#000",
      fillStyle: "solid",
    });
    rc.circle(x + s * 0.16, y - s * 0.1, s * 0.2, {
      ...o,
      fill: "#000",
      fillStyle: "solid",
    });
  },
};

const sides = {
  zigzag: (rc, d, o) =>
    rc.linearPath(
      Array.from({ length: d.count + 1 }, (_, i) => {
        const p = along(i / d.count, d.inset);
        const off = i % 2 ? d.amp : -d.amp;
        return [p.x + p.nx * off, p.y + p.ny * off];
      }),
      { ...o, fill: undefined },
    ),
  waves: (rc, d, o) =>
    rc.curve(
      Array.from({ length: d.count + 1 }, (_, i) => {
        const p = along(i / d.count, d.inset);
        const off = Math.sin(i * 1.3) * d.amp;
        return [p.x + p.nx * off, p.y + p.ny * off];
      }),
      { ...o, fill: undefined },
    ),
  dots: (rc, d, o) => {
    for (let i = 0; i < d.count; i++) {
      const p = along(i / d.count, d.inset);
      rc.circle(p.x, p.y, d.size, { ...o, fill: o.stroke, fillStyle: "solid" });
    }
  },
  stitches: (rc, d, o) => {
    for (let i = 0; i < d.count; i++) {
      const p = along(i / d.count, d.inset);
      rc.line(
        p.x - p.nx * d.amp + p.tx * 2,
        p.y - p.ny * d.amp + p.ty * 2,
        p.x + p.nx * d.amp - p.tx * 2,
        p.y + p.ny * d.amp - p.ty * 2,
        o,
      );
    }
  },
  dashes: (rc, d, o) => {
    for (let i = 0; i < d.count; i++) {
      const p = along(i / d.count, d.inset);
      rc.line(
        p.x - p.tx * d.size,
        p.y - p.ty * d.size,
        p.x + p.tx * d.size,
        p.y + p.ty * d.size,
        o,
      );
    }
  },
  shapes: (rc, d, o) => {
    for (let i = 0; i < d.count; i++) {
      const p = along((i + 0.5) / d.count, d.inset);
      shapes[d.shape](rc, p.x, p.y, d.size, o);
    }
  },
  vines: (rc, d, o) => {
    sides.waves(rc, d, o);
    for (let i = 0; i < d.count; i += 2) {
      const p = along((i + 0.5) / d.count, d.inset);
      shapes.leaf(rc, p.x + p.nx * d.amp, p.y + p.ny * d.amp, d.size, {
        ...o,
        fill: d.fill,
        fillStyle: "solid",
      });
    }
  },
  chain: (rc, d, o) => {
    for (let i = 0; i < d.count; i++) {
      const p = along(i / d.count, d.inset);
      if (i % 2)
        rc.ellipse(
          p.x,
          p.y,
          Math.abs(p.tx) * d.size + 3,
          Math.abs(p.ty) * d.size + 3,
          o,
        );
      else
        rc.ellipse(
          p.x,
          p.y,
          Math.abs(p.ty) * d.size * 0.5 + 3,
          Math.abs(p.tx) * d.size * 0.5 + 3,
          o,
        );
    }
  },
};

export default (host, def) => {
  const scale = dpr();
  const canvas = makeCanvas(host, scale);
  const ctx = canvas.getContext("2d");
  const rc = rough.canvas(canvas);
  const fills = def.fills || ["hachure", "cross-hatch", "zigzag"];
  let tick = 0;

  const draw = () => {
    const seed = 1 + (tick % 3);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (def.band) {
      ctx.fillStyle = def.band;
      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, 16);
      ctx.roundRect(16, 16, W - 32, H - 32, 8);
      ctx.fill("evenodd");
    }
    def.lines.forEach(
      ([inset, stroke, strokeWidth, roughness, bowing = 1], index) =>
        rc.rectangle(inset, inset, W - inset * 2, H - inset * 2, {
          stroke,
          strokeWidth,
          roughness,
          bowing,
          seed: seed + index * 5,
        }),
    );
    if (def.side) {
      const { stroke, width = 1.4, roughness = 1.4 } = def.side;
      sides[def.side.type](rc, def.side, {
        stroke,
        strokeWidth: width,
        roughness,
        seed,
        fill: def.side.fill,
        fillStyle: "solid",
      });
    }
    if (def.corner) {
      const c = def.corner;
      [
        [14, 14],
        [W - 14, 14],
        [14, H - 14],
        [W - 14, H - 14],
      ].forEach(([x, y], index) =>
        shapes[c.shape](rc, x, y, c.size || 24, {
          stroke: c.stroke,
          strokeWidth: c.width || 1.4,
          fill: Array.isArray(c.fill) ? c.fill[index % c.fill.length] : c.fill,
          fillStyle: c.fillStyle || fills[(index + tick) % fills.length],
          hachureGap: c.gap || 3,
          roughness: c.roughness || 1.6,
          seed: seed + index,
        }),
      );
    }
    if (def.top) {
      const c = def.top;
      [
        [W / 2, 10],
        [W / 2, H - 10],
      ].forEach(([x, y]) =>
        shapes[c.shape](rc, x, y, c.size || 26, {
          stroke: c.stroke,
          strokeWidth: c.width || 1.4,
          fill: c.fill,
          fillStyle: c.fillStyle || "solid",
          hachureGap: 3,
          roughness: c.roughness || 1.5,
          seed,
        }),
      );
    }
    tick++;
  };

  draw();
  let timer = 0;
  let shown = true;
  let motion = false;
  return {
    set: (next) => {
      shown = next.shown ?? shown;
      motion = next.motion ?? motion;
      clearInterval(timer);
      timer =
        shown && motion && !def.still ? setInterval(draw, def.boil || 140) : 0;
    },
    destroy: () => {
      clearInterval(timer);
      canvas.remove();
    },
  };
};
