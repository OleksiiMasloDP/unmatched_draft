import Zdog from "zdog";
import Matter from "matter-js";
import { Delaunay } from "d3-delaunay";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceRadial,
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

export const canvasDesigns2 = { orrery, beads, mosaic, morph, web, vine };
