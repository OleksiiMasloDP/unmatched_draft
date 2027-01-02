import Zdog from "zdog";
import Matter from "matter-js";
import { Delaunay } from "d3-delaunay";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceRadial,
  forceCollide,
} from "d3-force";
import { interpolate } from "flubber";
import { Bezier } from "bezier-js";

const TAU = Math.PI * 2;

const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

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

const pearl = (ctx, x, y, r, [hi, mid, low]) => {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r);
  g.addColorStop(0, hi);
  g.addColorStop(0.45, mid);
  g.addColorStop(1, low);
  circle(ctx, x, y, r, g);
};

const perState = (create) => {
  const states = new WeakMap();
  return (ctx, dark) => {
    if (!states.has(ctx)) states.set(ctx, create(dark));
    return states.get(ctx);
  };
};

const orreryState = perState((dark) => {
  const metal = dark ? "#8a1024" : "#e8b84a";
  const shine = dark ? "#ff3a4a" : "#fff0c0";
  const gem = dark ? ["#22121a", "#ff2a3a"] : ["#3aa8ff", "#e8f8ff"];
  const root = new Zdog.Anchor();
  const orbits = [
    [1900, 34, metal],
    [1760, 18, shine],
    [1840, 24, metal],
  ].map(([diameter, stroke, color]) => {
    const group = new Zdog.Anchor({ addTo: root });
    new Zdog.Ellipse({ addTo: group, diameter, stroke, color });
    const moon = new Zdog.Anchor({
      addTo: group,
      translate: { y: -diameter / 2 },
    });
    new Zdog.Shape({ addTo: moon, stroke: 110, color: gem[0] });
    new Zdog.Shape({
      addTo: moon,
      stroke: 40,
      color: gem[1],
      translate: { x: -18, y: -20, z: 30 },
    });
    return group;
  });
  const crown = new Zdog.Anchor({ addTo: root });
  const spikes = [];
  const count = dark ? 14 : 12;
  for (let i = 0; i < count; i++) {
    const a = (i * TAU) / count;
    const arm = new Zdog.Anchor({ addTo: crown, rotate: { z: a } });
    const tip = new Zdog.Anchor({ addTo: arm, translate: { y: -790 } });
    const spin = new Zdog.Anchor({ addTo: tip, rotate: { x: TAU / 4 } });
    const length = dark ? (i % 2 ? 110 : 185) : i % 2 ? 90 : 140;
    new Zdog.Cone({
      addTo: spin,
      diameter: dark ? 90 : 120,
      length,
      stroke: 14,
      color: i % 2 ? metal : gem[0],
      backface: i % 2 ? shine : gem[1],
    });
    spikes.push(spin);
  }
  return { root, orbits, spikes };
});

const orrery = (ctx, t, dark) => {
  const { root, orbits, spikes } = orreryState(ctx, dark);
  const speed = dark ? 1.7 : 0.7;
  orbits.forEach((orbit, i) => {
    orbit.rotate.x = Math.sin(t * speed * 0.4 + i * 2.1) * (0.35 + i * 0.12);
    orbit.rotate.y = Math.cos(t * speed * 0.3 + i * 1.7) * 0.4;
    orbit.rotate.z = t * speed * (i % 2 ? -0.5 : 0.4) + i * 2;
  });
  spikes.forEach((spin, i) => {
    spin.rotate.z = t * speed + i * 0.5;
  });
  ringLine(ctx, 745, 46, dark ? "#2a0810" : "#9a6a18");
  ringLine(ctx, 745, 14, dark ? "#b0162c" : "#ffe6a0");
  root.updateGraph();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  root.renderGraphCanvas(ctx);
};

const { Engine, Bodies, Composite, Constraint, Body } = Matter;

const beadsState = perState((dark) => {
  const engine = Engine.create();
  engine.gravity.y = 0;
  const bead = (x, y, r) =>
    Bodies.circle(x, y, r, {
      frictionAir: 0.06,
      collisionFilter: { group: -1 },
    });
  const ring = [];
  const N = 44;
  for (let i = 0; i < N; i++) {
    const [x, y] = polar((i * TAU) / N, 780);
    const body = bead(x, y, i % 4 ? 42 : 56);
    ring.push({ body, home: [x, y] });
    Composite.add(
      engine.world,
      Constraint.create({
        pointA: { x, y },
        bodyB: body,
        length: 0,
        stiffness: 0.015,
        damping: 0.03,
      }),
    );
    Composite.add(engine.world, body);
  }
  const strands = (
    dark ? [1.75, 2.55, 3.14, 3.73, 4.53] : [2.45, 3.14, 3.83]
  ).map((a) => {
    const [ax, ay] = polar(a, 815);
    let previous = null;
    const links = [];
    for (let k = 0; k < 4; k++) {
      const body = bead(ax, ay + (k + 1) * 30, k === 3 ? 30 : 16);
      Composite.add(engine.world, [
        body,
        Constraint.create({
          ...(previous ? { bodyA: previous } : { pointA: { x: ax, y: ay } }),
          bodyB: body,
          length: 30,
          stiffness: 0.7,
        }),
      ]);
      links.push(body);
      previous = body;
    }
    return { anchor: [ax, ay], links };
  });
  return { engine, ring, strands, last: 0 };
});

const beads = (ctx, t, dark) => {
  const state = beadsState(ctx, dark);
  const { engine, ring, strands } = state;
  const wave = t * (dark ? 5 : 2.2);
  ring.forEach(({ body, home }, i) => {
    const a = (i * TAU) / ring.length;
    const push = Math.sin(wave - a * (dark ? 5 : 3)) * (dark ? 0.0011 : 0.0005);
    Body.applyForce(body, body.position, {
      x: (home[0] / 780) * push * body.mass,
      y: (home[1] / 780) * push * body.mass,
    });
  });
  strands.forEach(({ links }, i) => {
    const end = links[links.length - 1];
    Body.applyForce(end, end.position, {
      x: Math.sin(t * (dark ? 3.4 : 1.6) + i * 2) * 0.0016 * end.mass,
      y: 0.0009 * end.mass,
    });
    for (const link of links)
      Body.applyForce(link, link.position, { x: 0, y: 0.0008 * link.mass });
  });
  Engine.update(engine, 16);
  const big = dark
    ? ["#b8a6c0", "#2a1a30", "#050206"]
    : ["#ffffff", "#f0e4d6", "#a08a80"];
  const small = dark
    ? ["#ffb0b8", "#c1122f", "#3a0008"]
    : ["#fff6d0", "#e8b84a", "#6a4408"];
  ringLine(ctx, 780, 12, dark ? "#5a0a18" : "#b88a30");
  for (const { anchor, links } of strands) {
    ctx.beginPath();
    ctx.moveTo(...anchor);
    for (const link of links) ctx.lineTo(link.position.x, link.position.y);
    ctx.lineWidth = 10;
    ctx.strokeStyle = dark ? "#7a1426" : "#d8aa48";
    ctx.stroke();
    links.forEach((link, k) =>
      pearl(
        ctx,
        link.position.x,
        link.position.y,
        link.circleRadius * 1.15,
        k === 3 ? small : big,
      ),
    );
  }
  ring.forEach(({ body }, i) =>
    pearl(
      ctx,
      body.position.x,
      body.position.y,
      body.circleRadius,
      i % 4 ? big : small,
    ),
  );
};

const mosaicSeeds = (() => {
  const rand = seeded(4321);
  return Array.from({ length: 96 }, (_, i) => ({
    a: (i / 96) * TAU * 3 + rand() * 0.4,
    r: 755 + (i % 3) * 95 + rand() * 45,
    phase: rand() * TAU,
    tone: rand(),
  }));
})();

const mosaic = (ctx, t, dark) => {
  const points = mosaicSeeds.map((s) =>
    polar(
      s.a + Math.sin(t * (dark ? 0.9 : 0.35) + s.phase) * 0.05 + t * 0.04,
      s.r + Math.cos(t * (dark ? 1.3 : 0.5) + s.phase) * 22,
    ),
  );
  const voronoi = Delaunay.from(points).voronoi([-1000, -1000, 1000, 1000]);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 975, 0, TAU);
  ctx.arc(0, 0, 725, 0, TAU, true);
  ctx.clip();
  mosaicSeeds.forEach((s, i) => {
    const light = Math.max(0, Math.cos(s.a - t * 0.9)) ** 6;
    ctx.beginPath();
    voronoi.renderCell(i, ctx);
    if (dark) {
      const heat = Math.max(0, Math.sin(t * 1.4 + s.phase));
      ctx.fillStyle = `hsl(${350 + s.tone * 30} ${40 + heat * 45}% ${5 + heat * s.tone * 20 + light * 12}%)`;
    } else {
      const hue = [205, 45, 172, 330][i % 4];
      ctx.fillStyle = `hsl(${hue} 75% ${48 + s.tone * 22 + light * 24}%)`;
    }
    ctx.fill();
  });
  ctx.beginPath();
  voronoi.render(ctx);
  ctx.lineJoin = "round";
  if (dark) {
    ctx.lineWidth = 22;
    ctx.strokeStyle = "rgba(255,40,10,0.35)";
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.strokeStyle = `hsl(28 100% ${55 + Math.sin(t * 3) * 12}%)`;
  } else {
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#6a4c14";
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#ffe29a";
  }
  ctx.stroke();
  ctx.restore();
  ringLine(ctx, 978, 18, dark ? "#1a0506" : "#c89a3a");
  ringLine(ctx, 728, 18, dark ? "#ff5a14" : "#ffe29a");
};

const outline = (petals, inner, outer, sharp) => {
  const points = [];
  const total = petals * 16;
  for (let i = 0; i < total; i++) {
    const u = (i % 16) / 16;
    const shape = Math.abs(Math.sin(u * Math.PI)) ** sharp;
    points.push(polar((i / total) * TAU, inner + (outer - inner) * shape));
  }
  return points;
};

const morphLayers = (() => {
  const layer = (from, to, fill, edge, spin) => ({
    morph: interpolate(outline(...from), outline(...to), {
      maxSegmentLength: 40,
    }),
    fill,
    edge,
    spin,
  });
  return {
    light: [
      layer(
        [10, 900, 990, 0.6],
        [10, 800, 990, 0.35],
        "#f4e2ae",
        "#b88a2a",
        0.06,
      ),
      layer(
        [10, 860, 930, 0.6],
        [10, 780, 945, 0.5],
        "#ffffff",
        "#d9a6c0",
        -0.09,
      ),
      layer([20, 800, 840, 1], [20, 770, 870, 0.6], "#ff9ec4", "#fff0f6", 0.14),
    ],
    dark: [
      layer([10, 860, 960, 0.6], [10, 780, 995, 5], "#3a0a14", "#ff2a4a", 0.25),
      layer([14, 830, 900, 0.8], [14, 760, 950, 7], "#12060c", "#8a2ac8", -0.4),
      layer([24, 780, 830, 1], [24, 750, 880, 3], "#b0102a", "#ff8a6a", 0.5),
    ],
  };
})();

const morph = (ctx, t, dark) => {
  morphLayers[dark ? "dark" : "light"].forEach((layer, i) => {
    const beat = 0.5 + 0.5 * Math.sin(t * (dark ? 2.4 : 0.9) - i * 0.8);
    const path = new Path2D(layer.morph(dark ? beat ** 3 : beat));
    ctx.save();
    ctx.rotate(t * layer.spin);
    ctx.fillStyle = layer.fill;
    ctx.fill(path);
    ctx.lineWidth = 12;
    ctx.lineJoin = "round";
    ctx.strokeStyle = layer.edge;
    ctx.stroke(path);
    ctx.restore();
  });
  ringLine(ctx, 738, 26, dark ? "#1a060a" : "#c89a3a");
  ringLine(ctx, 738, 8, dark ? "#ff2a4a" : "#fff4d0");
};

const webState = perState((dark) => {
  const rand = seeded(dark ? 515 : 99);
  const nodes = Array.from({ length: 64 }, (_, i) => {
    const [x, y] = polar((i / 64) * TAU, 760 + rand() * 210);
    return {
      x,
      y,
      home: 765 + rand() * 200,
      size: 9 + rand() ** 3 * 34,
      phase: rand() * TAU,
    };
  });
  const links = [];
  nodes.forEach((_, i) => {
    links.push({ source: i, target: (i + 1) % 64 });
    if (i % 2) links.push({ source: i, target: (i + 3) % 64 });
  });
  const simulation = forceSimulation(nodes)
    .force("link", forceLink(links).distance(110).strength(0.15))
    .force("charge", forceManyBody().strength(-260).distanceMax(260))
    .force("radial", forceRadial((d) => d.home).strength(0.22))
    .velocityDecay(0.3)
    .alphaDecay(0)
    .alpha(0.35)
    .stop();
  return { nodes, links, simulation, rand };
});

const web = (ctx, t, dark) => {
  const { nodes, links, simulation, rand } = webState(ctx, dark);
  const force = dark ? 7 : 2.2;
  nodes.forEach((node) => {
    node.vx += Math.sin(t * 1.3 + node.phase) * force * 0.25;
    node.vy += Math.cos(t * 1.1 + node.phase * 2) * force * 0.25;
    if (dark && rand() < 0.01) node.vx += (rand() - 0.5) * 90;
    const r = Math.hypot(node.x, node.y) || 1;
    const clamped = Math.max(755, Math.min(975, r));
    node.x *= clamped / r;
    node.y *= clamped / r;
  });
  simulation.tick();
  ctx.beginPath();
  ctx.arc(0, 0, 985, 0, TAU);
  ctx.arc(0, 0, 725, 0, TAU, true);
  ctx.fillStyle = dark ? "rgba(30,0,10,0.85)" : "rgba(6,16,48,0.86)";
  ctx.fill();
  ctx.beginPath();
  for (const { source, target } of links) {
    ctx.moveTo(source.x, source.y);
    ctx.lineTo(target.x, target.y);
  }
  ctx.lineWidth = dark ? 9 : 5;
  ctx.strokeStyle = dark ? "#c1122f" : "rgba(170,210,255,0.75)";
  ctx.stroke();
  for (const node of nodes) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 3 + node.phase);
    const r = node.size * pulse;
    const g = ctx.createRadialGradient(
      node.x,
      node.y,
      0,
      node.x,
      node.y,
      r * 2.4,
    );
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.3, dark ? "#ff4a3a" : "#8ac8ff");
    g.addColorStop(1, "rgba(0,0,0,0)");
    circle(ctx, node.x, node.y, r * 2.4, g);
  }
  ringLine(ctx, 732, 14, dark ? "#ff2a3a" : "#bfe0ff");
  ringLine(ctx, 978, 14, dark ? "#5a0a14" : "#4a6ab8");
};

const vineCurves = (radius, swing, waves, shift) => {
  const curves = [];
  const step = TAU / waves;
  for (let i = 0; i < waves; i++) {
    const a = i * step + shift;
    const side = i % 2 ? -1 : 1;
    const handle = (4 / 3) * Math.tan(step / 4) * radius;
    const [x0, y0] = polar(a, radius);
    const [x3, y3] = polar(a + step, radius);
    const out = (angle, x, y, sign, amount) => {
      const [nx, ny] = polar(angle, 1);
      return {
        x: x + Math.cos(angle) * handle * sign + nx * amount,
        y: y + Math.sin(angle) * handle * sign + ny * amount,
      };
    };
    curves.push(
      new Bezier(
        { x: x0, y: y0 },
        out(a, x0, y0, 1, side * swing),
        out(a + step, x3, y3, -1, side * swing),
        { x: x3, y: y3 },
      ),
    );
  }
  return curves;
};

const vines = [
  vineCurves(850, 110, 8, 0),
  vineCurves(850, -110, 8, 0),
  vineCurves(790, 45, 12, 0.2),
];

const vineOutlines = vines.map((curves, v) => {
  const path = new Path2D();
  const width = [20, 16, 9][v];
  for (const curve of curves) {
    const shape = curve.outline(width, width, width, width).curves;
    path.moveTo(shape[0].points[0].x, shape[0].points[0].y);
    for (const part of shape) {
      const p = part.points;
      if (p.length === 4)
        path.bezierCurveTo(p[1].x, p[1].y, p[2].x, p[2].y, p[3].x, p[3].y);
      else if (p.length === 3)
        path.quadraticCurveTo(p[1].x, p[1].y, p[2].x, p[2].y);
      else path.lineTo(p[1].x, p[1].y);
    }
    path.closePath();
  }
  return path;
});

const leaf = (ctx, length, width, fill, vein) => {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length * 0.8, 0);
  ctx.lineWidth = 5;
  ctx.strokeStyle = vein;
  ctx.stroke();
};

const vine = (ctx, t, dark) => {
  ctx.fillStyle = dark ? "#6a2a38" : "#6a4a1c";
  ctx.fill(vineOutlines[2]);
  ctx.fillStyle = dark ? "#8a2438" : "#a87a2c";
  ctx.fill(vineOutlines[0]);
  ctx.fillStyle = dark ? "#4a3a48" : "#4a7a2a";
  ctx.fill(vineOutlines[1]);
  vines.slice(0, 2).forEach((curves, v) => {
    curves.forEach((curve, i) => {
      [0.22, 0.5, 0.78].forEach((u, k) => {
        const p = curve.get(u);
        const n = curve.normal(u);
        const side = (i + k + v) % 2 ? 1 : -1;
        const sway = Math.sin(t * (dark ? 3 : 1.4) + i * 2 + k) * 0.18;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(n.y * side, n.x * side) + sway + side * 0.5);
        if (dark) {
          leaf(
            ctx,
            70 + k * 12,
            20,
            k === 1 ? "#d01830" : "#9a1428",
            "#ff8a8a",
          );
        } else {
          leaf(ctx, 85, 42, k === 1 ? "#8ac04a" : "#4f8a2e", "#d8f0a0");
        }
        ctx.restore();
      });
    });
  });
  vines[0].forEach((curve, i) => {
    const p = curve.get(0.5);
    const open = 0.85 + 0.15 * Math.sin(t * 1.5 + i);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(t * (dark ? 0.8 : 0.25) + i);
    for (let k = 0; k < (dark ? 8 : 5); k++) {
      ctx.save();
      ctx.rotate((k * TAU) / (dark ? 8 : 5));
      if (dark) leaf(ctx, 85 * open, 13, "#2a1420", "#c1122f");
      else leaf(ctx, 66 * open, 46, "#fff6f8", "#ffb0c8");
      ctx.restore();
    }
    pearl(
      ctx,
      0,
      0,
      22,
      dark
        ? ["#ffb0b0", "#ff1a30", "#4a0008"]
        : ["#fff8d0", "#ffc830", "#8a5a08"],
    );
    ctx.restore();
  });
  ringLine(ctx, 732, 14, dark ? "#7a1022" : "#d8aa48");
};

const maskPath = (happy) => {
  const mouth = happy
    ? [
        { move: { x: -34, y: 30, z: 8 } },
        {
          bezier: [
            { x: -18, y: 66, z: 8 },
            { x: 18, y: 66, z: 8 },
            { x: 34, y: 30, z: 8 },
          ],
        },
      ]
    : [
        { move: { x: -34, y: 58, z: 8 } },
        {
          bezier: [
            { x: -18, y: 24, z: 8 },
            { x: 18, y: 24, z: 8 },
            { x: 34, y: 58, z: 8 },
          ],
        },
      ];
  const face = [
    { x: -70, y: -70 },
    {
      bezier: [
        { x: -30, y: -96 },
        { x: 30, y: -96 },
        { x: 70, y: -70 },
      ],
    },
    {
      bezier: [
        { x: 82, y: 20 },
        { x: 44, y: 92 },
        { x: 0, y: 96 },
      ],
    },
    {
      bezier: [
        { x: -44, y: 92 },
        { x: -82, y: 20 },
        { x: -70, y: -70 },
      ],
    },
  ];
  return { face, mouth };
};

const masksState = perState((dark) => {
  const root = new Zdog.Anchor();
  const count = 6;
  const masks = Array.from({ length: count }, (_, i) => {
    const happy = i % 2 === 0;
    const a = (i * TAU) / count;
    const [x, y] = polar(a, 838);
    const group = new Zdog.Anchor({ addTo: root, translate: { x, y } });
    const skin = dark
      ? happy
        ? "#9a0f22"
        : "#1c1218"
      : happy
        ? "#fff6e6"
        : "#e8b84a";
    const line = dark ? "#ff4a3a" : happy ? "#a8761c" : "#5a3a08";
    const { face, mouth } = maskPath(happy);
    new Zdog.Shape({
      addTo: group,
      path: face,
      stroke: 22,
      fill: true,
      color: skin,
    });
    for (const side of [-1, 1]) {
      new Zdog.Shape({
        addTo: group,
        path: [
          { x: side * 14, y: happy === dark ? -8 : -24, z: 8 },
          { x: side * 50, y: happy === dark ? -30 : -12, z: 8 },
        ],
        stroke: 20,
        color: line,
      });
      if (dark) {
        new Zdog.Shape({
          addTo: group,
          path: [
            { x: side * 52, y: -76 },
            {
              arc: [
                { x: side * 96, y: -96 },
                { x: side * 74, y: -146 },
              ],
            },
          ],
          closed: false,
          stroke: 22,
          color: "#d8c8b0",
        });
      }
    }
    new Zdog.Shape({
      addTo: group,
      path: mouth,
      closed: false,
      stroke: 16,
      color: line,
    });
    return group;
  });
  return { root, masks };
});

const masks = (ctx, t, dark) => {
  const state = masksState(ctx, dark);
  ringLine(ctx, 760, 40, dark ? "#3a0812" : "#a8761c");
  ringLine(ctx, 760, 10, dark ? "#ff2a3a" : "#ffe6a0");
  ctx.setLineDash(dark ? [40, 30] : []);
  ringLine(ctx, 850, 22, dark ? "#6a0a1c" : "#c01830");
  ctx.setLineDash([]);
  state.masks.forEach((mask, i) => {
    const speed = dark ? 2.6 : 1.1;
    mask.rotate.y = Math.sin(t * speed + i * 1.4) * (dark ? 0.9 : 0.6);
    mask.rotate.z = Math.sin(t * speed * 0.7 + i) * 0.18;
    const s = 1.5 + Math.sin(t * speed + i * 2) * 0.08;
    mask.scale = { x: s, y: s, z: s };
  });
  state.root.updateGraph();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  state.root.renderGraphCanvas(ctx);
};

const feathersState = perState((dark) => {
  const engine = Engine.create();
  engine.gravity.y = 0;
  const angles = dark
    ? [-1.35, -0.8, -0.28, 0.28, 0.8, 1.35, Math.PI]
    : [-1.2, -0.6, 0, 0.6, 1.2, Math.PI - 0.5, Math.PI + 0.5];
  const quills = angles.map((offset, i) => {
    const a = i === angles.length - 1 && dark ? Math.PI : offset;
    const [ax, ay] = polar(a, 748);
    const [hx, hy] = polar(a, 858);
    const body = Bodies.circle(hx, hy, 20, {
      frictionAir: 0.08,
      collisionFilter: { group: -1 },
    });
    Composite.add(engine.world, [
      body,
      Constraint.create({
        pointA: { x: ax, y: ay },
        bodyB: body,
        length: 110,
        stiffness: 0.5,
        damping: 0.05,
      }),
    ]);
    return { body, anchor: [ax, ay], home: [hx, hy], phase: i * 1.9 };
  });
  return { engine, quills };
});

const plume = (ctx, length, width, colors) => {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.2, -width, length * 0.75, -width, length, 0);
  ctx.bezierCurveTo(length * 0.75, width * 0.8, length * 0.2, width, 0, 0);
  const g = ctx.createLinearGradient(0, -width, length, width);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.55, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  for (let u = 0.15; u < 0.9; u += 0.09) {
    for (const side of [-1, 1]) {
      ctx.moveTo(length * u, 0);
      ctx.lineTo(length * (u + 0.12), side * width * 0.62);
    }
  }
  ctx.moveTo(0, 0);
  ctx.lineTo(length * 0.93, 0);
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors[3];
  ctx.stroke();
};

const feathers = (ctx, t, dark) => {
  const { engine, quills } = feathersState(ctx, dark);
  for (const { body, home, phase } of quills) {
    const len = Math.hypot(...home);
    const [tx, ty] = [-home[1] / len, home[0] / len];
    const gust = Math.sin(t * (dark ? 2.8 : 1.3) + phase) * (dark ? 2 : 1);
    Body.applyForce(body, body.position, {
      x:
        (tx * gust * 0.0009 + (home[0] - body.position.x) * 0.000006) *
        body.mass,
      y:
        (ty * gust * 0.0009 + (home[1] - body.position.y) * 0.000006) *
        body.mass,
    });
  }
  Engine.update(engine, 16);
  const colors = dark
    ? ["#3a2a44", "#0c0810", "#7a0a1e", "#b8506a"]
    : ["#ffffff", "#f4ecd8", "#e8b84a", "#c09a50"];
  ringLine(ctx, 755, 34, dark ? "#1c0c14" : "#b88a30");
  ringLine(ctx, 755, 10, dark ? "#c1122f" : "#fff0c0");
  for (const { body, anchor } of quills) {
    const angle = Math.atan2(
      body.position.y - anchor[1],
      body.position.x - anchor[0],
    );
    for (const [spread, length] of [
      [-0.62, 205],
      [0.62, 205],
      [0, 250],
    ]) {
      ctx.save();
      ctx.translate(...anchor);
      ctx.rotate(angle + spread);
      plume(ctx, length, spread ? 66 : 88, colors);
      ctx.restore();
    }
    pearl(
      ctx,
      ...anchor,
      34,
      dark
        ? ["#ffb0b0", "#c1122f", "#2a0008"]
        : ["#ffffff", "#4ab8e8", "#0a4a7a"],
    );
  }
};

const gemSeeds = (() => {
  const rand = seeded(2468);
  return Array.from({ length: 62 }, (_, i) => {
    const inner = i < 30;
    const a = inner ? (i / 30) * TAU : ((i - 30) / 32) * TAU + 0.1;
    return polar(
      a + rand() * 0.06,
      inner ? 795 + rand() * 25 : 915 + rand() * 25,
    );
  });
})();

const gemCells = (() => {
  const voronoi = Delaunay.from(gemSeeds).voronoi([-1000, -1000, 1000, 1000]);
  return gemSeeds.map((seed, i) => {
    const corners = voronoi
      .cellPolygon(i)
      .slice(0, -1)
      .map(([x, y]) => {
        const r = Math.hypot(x, y);
        const k = Math.max(738, Math.min(985, r)) / r;
        return [x * k, y * k];
      });
    const cx = corners.reduce((sum, p) => sum + p[0], 0) / corners.length;
    const cy = corners.reduce((sum, p) => sum + p[1], 0) / corners.length;
    const shrink = (k) =>
      corners.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
    return {
      outer: shrink(0.9),
      table: shrink(0.46),
      center: [cx, cy],
      tone: ((i * 37) % 100) / 100,
      a: Math.atan2(cx, -cy),
    };
  });
})();

const poly = (ctx, points, fill) => {
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
};

const gems = (ctx, t, dark) => {
  ringLine(ctx, 862, 250, dark ? "#14060a" : "#7a5a1c");
  const lightAngle = t * (dark ? 1.4 : 0.7);
  gemCells.forEach((cell, i) => {
    const hue = dark
      ? [350, 355, 280][i % 3] + cell.tone * 12
      : [350, 210, 140, 42, 285][i % 5];
    const sat = dark ? 70 : 78;
    const flash = Math.max(0, Math.cos(cell.a - lightAngle)) ** 16;
    const base = (dark ? 14 : 48) + cell.tone * 8 + flash * 24;
    const { outer, table } = cell;
    outer.forEach((p, k) => {
      const q = outer[(k + 1) % outer.length];
      const u = table[k];
      const v = table[(k + 1) % table.length];
      const mx = (p[0] + q[0]) / 2 - cell.center[0];
      const my = (p[1] + q[1]) / 2 - cell.center[1];
      const facing = Math.cos(Math.atan2(mx, -my) - lightAngle);
      poly(
        ctx,
        [p, q, v, u],
        `hsl(${hue} ${sat}% ${Math.max(4, base + facing * 20)}%)`,
      );
    });
    poly(ctx, table, `hsl(${hue} ${sat}% ${Math.min(92, base + 10)}%)`);
  });
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 6; i++) {
    const cell = gemCells[(i * 11 + Math.floor(t * 0.8)) % gemCells.length];
    const size = Math.sin(((t * 0.8) % 1) * Math.PI) * 75;
    ctx.save();
    ctx.translate(...cell.center);
    ctx.fillStyle = dark ? "#ff8a8a" : "#ffffff";
    ctx.fillRect(-size, -4, size * 2, 8);
    ctx.fillRect(-4, -size, 8, size * 2);
    ctx.restore();
  }
  ctx.globalCompositeOperation = "source-over";
  ringLine(ctx, 732, 16, dark ? "#c1122f" : "#ffe29a");
};

const heartPath =
  "M0,80 C-30,55 -95,15 -95,-35 C-95,-70 -68,-90 -45,-90 C-22,-90 -6,-72 0,-55 C6,-72 22,-90 45,-90 C68,-90 95,-70 95,-35 C95,15 30,55 0,80 Z";
const dropPath =
  "M0,95 C-40,95 -68,68 -68,30 C-68,-12 -24,-52 0,-100 C24,-52 68,-12 68,30 C68,68 40,95 0,95 Z";
const skullPath =
  "M-38,92 L-40,52 C-78,42 -96,8 -96,-24 C-96,-72 -55,-100 0,-100 C55,-100 96,-72 96,-24 C96,8 78,42 40,52 L38,92 L22,92 L18,66 L6,92 L-6,92 L-18,66 L-22,92 Z";

const toSkull = interpolate(heartPath, skullPath, { maxSegmentLength: 8 });
const toDrop = interpolate(heartPath, dropPath, { maxSegmentLength: 8 });

const hearts = (ctx, t, dark) => {
  ringLine(
    ctx,
    850,
    230,
    dark ? "rgba(26,4,10,0.9)" : "rgba(255,238,240,0.92)",
  );
  ringLine(ctx, 965, 16, dark ? "#6a0a1c" : "#e0607a");
  ringLine(ctx, 736, 20, dark ? "#ff2a3a" : "#e0607a");
  const count = 10;
  for (let i = 0; i < count; i++) {
    const wave = 0.5 + 0.5 * Math.sin(t * (dark ? 1.8 : 1) - i * 0.63);
    const morphing = Math.min(1, Math.max(0, wave * 1.8 - 0.4));
    const path = new Path2D((dark ? toSkull : toDrop)(morphing));
    const beat =
      1 + Math.max(0, Math.sin(t * (dark ? 9 : 4) - i * 0.6)) ** 8 * 0.16;
    ctx.save();
    ctx.rotate((i * TAU) / count + t * (dark ? -0.1 : 0.06));
    ctx.translate(0, -852);
    ctx.scale(beat * 1.15, beat * 1.15);
    ctx.fillStyle = dark
      ? `hsl(${350 + morphing * 40} ${90 - morphing * 75}% ${34 + morphing * 48}%)`
      : `hsl(${345 - morphing * 150} 85% ${62 + morphing * 4}%)`;
    ctx.fill(path);
    ctx.lineWidth = 10;
    ctx.strokeStyle = dark ? "#ff3a4a" : "#a82a48";
    ctx.stroke(path);
    if (dark && morphing > 0.75) {
      ctx.globalAlpha = (morphing - 0.75) * 4;
      for (const side of [-36, 36]) circle(ctx, side, -20, 24, "#1a0408");
      ctx.globalAlpha = 1;
    } else if (!dark) {
      circle(ctx, -38, -38, 16, "rgba(255,255,255,0.75)");
    }
    ctx.restore();
  }
};

const bubblesState = perState((dark) => {
  const rand = seeded(dark ? 808 : 303);
  const nodes = Array.from({ length: 70 }, (_, i) => {
    const [x, y] = polar((i / 70) * TAU, 770 + rand() * 190);
    return {
      x,
      y,
      size: 24 + rand() ** 2 * 48,
      home: 780 + rand() * 170,
      phase: rand() * TAU,
    };
  });
  const simulation = forceSimulation(nodes)
    .force("collide", forceCollide((d) => d.size * 0.92).strength(0.5))
    .force("radial", forceRadial((d) => d.home).strength(0.08))
    .velocityDecay(0.25)
    .alphaDecay(0)
    .alpha(0.4)
    .stop();
  return { nodes, simulation };
});

const bubbles = (ctx, t, dark) => {
  const { nodes, simulation } = bubblesState(ctx, dark);
  for (const node of nodes) {
    const r = Math.hypot(node.x, node.y) || 1;
    const push = dark ? 2.4 : 0.9;
    node.vx +=
      (-node.y / r) * push * 0.35 + Math.sin(t * 2 + node.phase) * push;
    node.vy +=
      (node.x / r) * push * 0.35 + Math.cos(t * 1.7 + node.phase) * push;
  }
  simulation.tick();
  ringLine(ctx, 740, 22, dark ? "#5a0612" : "#7ac8f0");
  for (const node of nodes) {
    const r = Math.hypot(node.x, node.y) || 1;
    const k = Math.max(760, Math.min(995 - node.size, r)) / r;
    node.x *= k;
    node.y *= k;
    const { x, y, size } = node;
    const g = ctx.createRadialGradient(x, y, size * 0.1, x, y, size);
    if (dark) {
      g.addColorStop(0, "#3a0008");
      g.addColorStop(0.55, "#a00a1c");
      g.addColorStop(0.85, "#ff3a3a");
      g.addColorStop(1, "#6a0010");
    } else {
      g.addColorStop(0, "rgba(255,255,255,0.06)");
      g.addColorStop(0.65, "rgba(140,210,255,0.22)");
      g.addColorStop(
        0.9,
        `hsla(${(node.phase * 57 + t * 30) % 360},90%,75%,0.85)`,
      );
      g.addColorStop(1, "rgba(255,255,255,0.95)");
    }
    circle(ctx, x, y, size, g);
    ctx.beginPath();
    ctx.arc(x, y, size * 0.68, Math.PI * 1.05, Math.PI * 1.45);
    ctx.lineWidth = size * 0.14;
    ctx.lineCap = "round";
    ctx.strokeStyle = dark ? "rgba(255,170,170,0.7)" : "rgba(255,255,255,0.95)";
    ctx.stroke();
  }
};

const tentacles = (ctx, t, dark) => {
  const count = 8;
  const speed = dark ? 1.9 : 0.8;
  const fill = dark ? ["#2a0a34", "#6a1a6a"] : ["#0a6a7a", "#3ad0c0"];
  ringLine(ctx, 765, 56, dark ? "#1c0624" : "#0a5a6a");
  for (let i = 0; i < count * 2; i++) {
    const dir = i < count ? 1 : -1;
    const a = ((i % count) * TAU) / count + (dir < 0 ? 0.28 : 0);
    const wave = Math.sin(t * speed + i * 1.7);
    const at = (angle, r) => {
      const [x, y] = polar(angle, r);
      return { x, y };
    };
    const curve = new Bezier(
      at(a, 760),
      at(a + dir * 0.28, 890 + wave * 40),
      at(a + dir * 0.55, 990 + wave * 10),
      at(a + dir * (0.5 + wave * 0.12), 850 + wave * 55),
    );
    const thick = dir > 0 ? 62 : 38;
    const left = [];
    const right = [];
    const suckers = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const p = curve.get(u);
      const n = curve.normal(u);
      const w = thick * (1 - u) ** 0.8 + 4;
      left.push([p.x + n.x * w, p.y + n.y * w]);
      right.push([p.x - n.x * w, p.y - n.y * w]);
      if (k % 3 === 1 && k < 20)
        suckers.push([p.x - n.x * w * 0.4 * dir, p.y - n.y * w * 0.4 * dir, w]);
    }
    const g = ctx.createRadialGradient(0, 0, 740, 0, 0, 980);
    g.addColorStop(0, fill[0]);
    g.addColorStop(1, fill[1]);
    poly(ctx, [...left, ...right.reverse()], g);
    ctx.lineWidth = 7;
    ctx.strokeStyle = dark ? "#ff2a5a" : "#c8fff4";
    ctx.stroke();
    for (const [x, y, w] of suckers) {
      circle(ctx, x, y, w * 0.26, dark ? "#ff5a6a" : "#ffffff");
      circle(ctx, x, y, w * 0.11, dark ? "#3a0010" : "#5ab8c8");
    }
  }
  ringLine(ctx, 736, 18, dark ? "#c1122f" : "#e8c25a");
};

export const canvasDesigns2 = {
  orrery,
  beads,
  mosaic,
  morph,
  web,
  vine,
  masks,
  feathers,
  gems,
  hearts,
  bubbles,
  tentacles,
};
