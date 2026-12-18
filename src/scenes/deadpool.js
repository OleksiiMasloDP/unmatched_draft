import {
  TAU,
  bend,
  box,
  card,
  clamp,
  dim,
  easeBack,
  easeBoth,
  easeIn,
  easeOut,
  gate,
  glow,
  layer,
  line,
  mix,
  place,
  portrait,
  puff,
  rgba,
  ring,
  rnd,
  seg,
  shock,
  sparks,
  star,
} from "./draw.js";
import { above, deal, flame, many, signs } from "./tokens.js";

const RED = "226,38,44";
const INK = "#15100f";
const WHITE = "255,255,255";
const FONT = '"Bangers", Impact, "Arial Black", Inter, sans-serif';
const beat = (t, ms) => Math.floor(t / ms);

const stage = (s, point, mx = 210, my = 150) => ({
  x: clamp(point.x, mx, s.width - mx),
  y: clamp(point.y, my, s.height - my),
});
const between = (a, b, k = 0.5) => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
});
const paintShape = (g, fill, width = 4, stroke = INK) => {
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (!width) return;
  g.strokeStyle = stroke;
  g.lineWidth = width;
  g.lineJoin = "round";
  g.stroke();
};
const shape = (g, points, fill, width) => {
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  paintShape(g, fill, width);
};
const disc = (g, x, y, r, fill, width) => {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, TAU);
  paintShape(g, fill, width);
};

const word = (g, s, text, at, size, t, start, end, options = {}) => {
  const {
    burst = "#ffd92e",
    ink = "#e2262c",
    turn = -0.1,
    spikes = 14,
  } = options;
  if (t < start || t > end + 220) return;
  const k = easeBack(seg(t, start, start + 200));
  const out = 1 - seg(t, end, end + 220);
  const shake = (1 - seg(t, start, start + 420)) * 8;
  g.font = `italic 900 ${size}px ${FONT}`;
  const half = g.measureText(text).width / 2;
  const spot = stage(s, at, Math.min(s.width / 2, half + 60), size + 30);
  layer(g, out, () =>
    place(
      g,
      spot.x + (rnd(beat(t, 30)) - 0.5) * shake,
      spot.y + (rnd(beat(t, 30) + 5) - 0.5) * shake,
      turn,
      k * (1 + 0.15 * (1 - out)),
      () => {
        if (burst) {
          const path = (grow) => {
            g.beginPath();
            many(spikes * 2, (i) => {
              const far = i % 2 ? 1 : 1.22 + 0.2 * rnd(i);
              const angle = (i / (spikes * 2)) * TAU;
              g.lineTo(
                Math.cos(angle) * (half + 24 + grow) * far,
                Math.sin(angle) * (size * 0.62 + 16 + grow) * far,
              );
            });
            g.closePath();
          };
          path(0);
          g.save();
          g.translate(8, 9);
          g.fillStyle = "rgba(0,0,0,0.5)";
          g.fill();
          g.restore();
          path(0);
          paintShape(g, burst, 6);
        }
        g.font = `italic 900 ${size}px ${FONT}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineJoin = "round";
        g.strokeStyle = burst && !options.dark ? "#fff" : INK;
        g.lineWidth = size * 0.17;
        g.strokeText(text, 0, 3);
        g.fillStyle = ink;
        g.fillText(text, 0, 3);
      },
    ),
  );
};

const heart = (g, x, y, size, alpha = 1, color = "#e2262c", turn = 0) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, size / 20, () => {
      g.beginPath();
      g.moveTo(0, 17);
      g.bezierCurveTo(-28, -3, -17, -24, 0, -9);
      g.bezierCurveTo(17, -24, 28, -3, 0, 17);
      paintShape(g, color, 3);
      g.beginPath();
      g.ellipse(-8, -7, 2.6, 4, 0.7, 0, TAU);
      g.fillStyle = "rgba(255,255,255,0.8)";
      g.fill();
    }),
  );

const hearts = (g, at, t, start, count = 7, long = 800) =>
  many(count, (i) => {
    const k = seg(t, start + i * 55, start + long + i * 55);
    if (k <= 0 || k >= 1) return;
    heart(
      g,
      at.x + (rnd(i + 4) - 0.5) * 120 + Math.sin(k * 6 + i) * 9,
      at.y + 10 - 120 * easeOut(k),
      13 + 11 * rnd(i + 8),
      gate(k, 0, 0.12, 0.6, 1),
      undefined,
      Math.sin(k * 5 + i) * 0.25,
    );
  });

const rays = (g, s, at, t, color, alpha) =>
  many(14, (i) => {
    const angle = (i / 14) * TAU + t / 2600;
    layer(g, alpha, () => {
      g.beginPath();
      g.moveTo(at.x, at.y);
      g.lineTo(
        at.x + Math.cos(angle - 0.1) * s.width,
        at.y + Math.sin(angle - 0.1) * s.width,
      );
      g.lineTo(
        at.x + Math.cos(angle + 0.1) * s.width,
        at.y + Math.sin(angle + 0.1) * s.width,
      );
      g.closePath();
      g.fillStyle = rgba(color, 1);
      g.fill();
    });
  });

const smoke = (g, at, k, color, reach = 110, seed = 1, count = 18) => {
  if (k <= 0 || k >= 1) return;
  many(count, (i) => {
    const angle = TAU * rnd(i + seed);
    const far = reach * (0.25 + 0.8 * rnd(i + seed * 5)) * easeOut(k);
    puff(
      g,
      at.x + Math.cos(angle) * far,
      at.y + Math.sin(angle) * far - 24 * k,
      36 + 46 * k,
      i % 3 ? color : "240,232,246",
      gate(k, 0, 0.08, 0.35, 1) * 0.85,
    );
  });
};

const dizzy = (g, at, t, alpha, r = 46) =>
  many(5, (i) => {
    const angle = t / 190 + (i / 5) * TAU;
    star(
      g,
      at.x + Math.cos(angle) * r,
      at.y - 46 + Math.sin(angle) * 13,
      17,
      "255,226,80",
      alpha,
      angle,
    );
  });

const hurtBy = (g, at, t, start, seed = 1, color = "255,190,110") => {
  const k = seg(t, start, start + 520);
  shock(g, at.x, at.y, k, 130, color, 14);
  sparks(g, at.x, at.y, k, { count: 18, reach: 160, seed, color, drop: 50 });
};

const bubble = (g, x, y, text, size, k, options = {}) => {
  const {
    tail = 1,
    fill = "#fffbe0",
    ink = INK,
    turn = 0,
    alpha = 1,
  } = options;
  layer(g, alpha, () =>
    place(g, x, y, turn, k, () => {
      g.font = `italic 900 ${size}px ${FONT}`;
      const half = g.measureText(text).width / 2 + size * 0.5;
      const high = size * 0.82;
      g.beginPath();
      g.moveTo(-tail * half * 0.5, high * 0.7);
      g.lineTo(-tail * half * 0.75, high + 26);
      g.lineTo(-tail * half * 0.12, high * 0.85);
      g.closePath();
      paintShape(g, fill, 5);
      g.beginPath();
      g.ellipse(0, 0, half, high, 0, 0, TAU);
      paintShape(g, fill, 5);
      g.beginPath();
      g.moveTo(-tail * half * 0.47, high * 0.62);
      g.lineTo(-tail * half * 0.66, high + 12);
      g.lineTo(-tail * half * 0.16, high * 0.76);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      g.fillStyle = ink;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, 0, 2);
    }),
  );
};

const taco = (g, x, y, scale, turn, eaten = 0, tape = false, alpha = 1) =>
  layer(g, alpha, () =>
    place(g, x, y, turn, scale, () => {
      g.save();
      g.beginPath();
      g.rect(-90 + 180 * eaten, -60, 200, 120);
      g.clip();
      box(g, -62, -22, 124, 44, 20);
      const fill = g.createLinearGradient(0, -22, 0, 22);
      fill.addColorStop(0, "#ffd98a");
      fill.addColorStop(0.5, "#e8a23c");
      fill.addColorStop(1, "#a85f17");
      paintShape(g, fill, 4.5);
      many(9, (i) => {
        g.beginPath();
        g.ellipse(-48 + i * 12, (rnd(i) - 0.5) * 24, 4, 2.4, i, 0, TAU);
        g.fillStyle = "rgba(120,62,12,0.55)";
        g.fill();
      });
      g.beginPath();
      g.moveTo(-58, -8);
      g.quadraticCurveTo(0, -17, 58, -8);
      g.strokeStyle = "rgba(120,62,12,0.6)";
      g.lineWidth = 3;
      g.stroke();
      if (tape) {
        g.save();
        g.rotate(0.25);
        g.fillStyle = "#9aa1a8";
        g.fillRect(-15, -32, 32, 64);
        g.strokeStyle = INK;
        g.lineWidth = 3.5;
        g.strokeRect(-15, -32, 32, 64);
        g.fillStyle = "rgba(255,255,255,0.35)";
        g.fillRect(-9, -30, 6, 60);
        g.restore();
      }
      g.restore();
      if (eaten > 0 && eaten < 1) {
        const edge = -90 + 180 * eaten;
        many(3, (i) => {
          disc(g, edge + 4, -15 + i * 15, 9, i % 2 ? "#7bbf3a" : "#b8321f", 3);
        });
      }
    }),
  );

const coin = (g, x, y, r, spin) =>
  place(g, x, y, 0, r / 14, () => {
    g.scale(Math.max(0.14, Math.abs(Math.cos(spin))), 1);
    disc(g, 0, 0, 14, "#ffcf3d", 3.5);
    g.fillStyle = "#8a5a00";
    g.font = "900 20px Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("$", 0, 1);
  });

const bill = (g, x, y, scale, turn, flip) =>
  place(g, x, y, turn, scale, () => {
    g.scale(1, Math.max(0.15, Math.abs(flip)));
    box(g, -38, -18, 76, 36, 3);
    paintShape(g, "#9ccf8e", 3);
    g.strokeStyle = "#2f6b3a";
    g.lineWidth = 2;
    g.strokeRect(-32, -13, 64, 26);
    disc(g, 0, 0, 10, "#d8efcc", 2);
    g.fillStyle = "#2f6b3a";
    g.font = "900 15px Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("$2", 0, 1);
  });

const regen = (g, s, t) => {
  const { me } = s;
  const r = me.r + 12;
  const on = gate(t, 0, 120, 720, 950);
  glow(g, me.x, me.y, 130, RED, on * 0.75);
  many(16, (i) => {
    const k = seg(t, i * 14, 460 + i * 14);
    if (k >= 1) return;
    const angle = (i / 16) * TAU + k * 2.2;
    const far = mix(125, me.r, easeIn(k));
    puff(
      g,
      me.x + Math.cos(angle) * far,
      me.y + Math.sin(angle) * far,
      13,
      RED,
      k,
    );
  });
  const close = easeBoth(seg(t, 120, 620));
  layer(g, on, () => {
    g.beginPath();
    g.arc(me.x, me.y, r, -TAU / 4, -TAU / 4 + TAU * close);
    g.strokeStyle = "#ff5a5f";
    g.lineWidth = 8;
    g.lineCap = "round";
    g.stroke();
  });
  many(12, (i) => {
    if (i / 12 > close) return;
    place(g, me.x, me.y, (i / 12) * TAU - TAU / 4, 1, () =>
      layer(g, on, () => {
        g.beginPath();
        g.moveTo(r - 9, -5);
        g.lineTo(r + 9, 5);
        g.strokeStyle = "#fff";
        g.lineWidth = 3.5;
        g.stroke();
      }),
    );
  });
  hearts(g, { x: me.x, y: me.y - 20 }, t, 420, 2, 480);
};

const barrage = (g, s, t) => {
  const { me, target } = s;
  dim(g, s, 0.45 * gate(t, 0, 200, 1250, 1600), [me, target]);
  rays(g, s, me, t, "255,214,60", gate(t, 60, 250, 900, 1250) * 0.2);
  const angle = Math.atan2(target.y - me.y, target.x - me.x);
  many(2, (hand) => {
    const side = hand ? 1 : -1;
    const kick = ((t + hand * 45) % 90) / 90;
    const on = easeBack(seg(t, 60, 260)) * (1 - seg(t, 1200, 1400));
    place(g, me.x, me.y, angle, on, () => {
      g.translate(46 - (t > 280 && t < 1080 ? (1 - kick) * 9 : 0), side * 26);
      if (Math.abs(angle) > TAU / 4) g.scale(1, -1);
      shape(
        g,
        [
          [-12, -9],
          [46, -9],
          [46, 5],
          [10, 5],
          [5, 26],
          [-11, 26],
        ],
        "#3c4450",
        4,
      );
      g.fillStyle = "#aab5c2";
      g.fillRect(-6, -6, 46, 4);
    });
  });
  many(18, (i) => {
    const at = 280 + i * 45;
    const k = seg(t, at, at + 130);
    const side = i % 2 ? 1 : -1;
    const from = {
      x: me.x + Math.cos(angle) * 94 - Math.sin(angle) * side * 26,
      y: me.y + Math.sin(angle) * 94 + Math.cos(angle) * side * 26,
    };
    const to = {
      x: target.x + (rnd(i) - 0.5) * 60,
      y: target.y + (rnd(i + 30) - 0.5) * 60,
    };
    star(
      g,
      from.x,
      from.y,
      46 * gate(t, at, at + 15, at + 20, at + 70),
      "255,220,120",
      1,
      i,
    );
    if (k > 0 && k < 1) {
      line(
        g,
        [between(from, to, Math.max(0, k - 0.25)), between(from, to, k)],
        "255,214,110",
        8,
        1,
        true,
      );
    }
    const shell = seg(t, at, at + 480);
    if (shell > 0 && shell < 1) {
      place(
        g,
        me.x -
          Math.cos(angle) * 60 * shell +
          side * 20 +
          (rnd(i) - 0.5) * 60 * shell,
        me.y - 70 * Math.sin(shell * Math.PI) + 60 * shell,
        shell * 12 + i,
        1,
        () => {
          g.fillStyle = "#e0a93a";
          g.fillRect(-6, -2.5, 12, 5);
        },
      );
    }
    const hit = seg(t, at + 110, at + 420);
    sparks(g, to.x, to.y, hit, {
      count: 6,
      reach: 70,
      seed: i * 4,
      color: "255,200,90",
    });
  });
  shock(g, target.x, target.y, seg(t, 1080, 1550), 170, "255,200,90", 16);
};

const invoice = (g, s, t) => {
  const { me, target } = s;
  const at = stage(s, between(me, target), 150, 190);
  dim(g, s, 0.5 * gate(t, 0, 200, 1350, 1700), [me, target]);
  const out = seg(t, 1180, 1420);
  const long = 300 * easeOut(seg(t, 60, 620));
  const top = at.y - 165;
  layer(g, 1 - out, () =>
    place(g, at.x, top, -0.04, 1, () => {
      g.beginPath();
      g.moveTo(-82, 0);
      g.lineTo(82, 0);
      g.lineTo(82, long);
      many(11, (i) => g.lineTo(82 - (i + 0.5) * 15, long + (i % 2 ? 0 : 10)));
      g.lineTo(-82, long);
      g.closePath();
      paintShape(g, "#f6f1e6", 4);
      g.save();
      g.clip();
      g.fillStyle = INK;
      g.textBaseline = "middle";
      g.font = `italic 900 30px ${FONT}`;
      g.textAlign = "center";
      g.fillText(s.words.invoice, 0, 30);
      many(8, (i) => {
        g.fillStyle = "#77705f";
        g.fillRect(-66, 62 + i * 22, 50 + 34 * rnd(i), 6);
        g.fillStyle = "#b3261e";
        g.font = "900 16px Arial, sans-serif";
        g.textAlign = "right";
        g.fillText(`$${100 + Math.floor(rnd(i + 9) * 900)}`, 66, 65 + i * 22);
      });
      g.fillStyle = INK;
      g.fillRect(-66, 240, 132, 4);
      g.restore();
      const hit = seg(t, 700, 820);
      if (hit > 0) {
        layer(g, Math.min(1, hit * 2), () =>
          place(g, 0, 190, -0.28, mix(2.6, 1, easeIn(hit)), () => {
            g.font = `italic 900 46px ${FONT}`;
            const half = g.measureText(s.words.pay).width / 2 + 16;
            box(g, -half, -32, half * 2, 64, 8);
            paintShape(g, "rgba(255,255,255,0.75)", 7, "#d3222a");
            g.fillStyle = "#d3222a";
            g.textAlign = "center";
            g.fillText(s.words.pay, 0, 3);
          }),
        );
      }
    }),
  );
  many(3, (i) => {
    const k = seg(t, 880 + i * 60, 1080 + i * 60);
    if (k <= 0 || k >= 1) return;
    const spot = bend(at, target, 60)(k);
    coin(g, spot.x, spot.y, 22, k * 12 + i);
  });
  hurtBy(g, target, t, 1080, 3, "255,212,90");
};

const boot = (g) => {
  g.beginPath();
  g.moveTo(-30, -92);
  g.lineTo(22, -92);
  g.lineTo(20, -22);
  g.quadraticCurveTo(66, -22, 72, 12);
  g.lineTo(72, 26);
  g.lineTo(-34, 26);
  g.closePath();
  paintShape(g, "#b81f26", 6);
  g.fillStyle = "#241c1c";
  g.fillRect(-34, 20, 106, 14);
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.strokeRect(-34, 20, 106, 14);
  box(g, -34, -100, 60, 22, 6);
  paintShape(g, "#2b2424", 5);
  many(3, (i) => {
    box(g, -22 + i * 1, -66 + i * 20, 40, 11, 3);
    paintShape(g, "#e0b04a", 3);
  });
};

const kick = (g, s, t) => {
  const { target } = s;
  const goal = s.to || target;
  dim(g, s, 0.42 * gate(t, 0, 200, 1300, 1600), [target, goal]);
  const angle = Math.atan2(goal.y - target.y, goal.x - target.x);
  const side = Math.cos(angle) < 0 ? -1 : 1;
  const wind = easeOut(seg(t, 60, 380));
  const hit = easeIn(seg(t, 440, 560));
  const far = mix(mix(330, 190, wind), 58, hit) + seg(t, 800, 1150) * 260;
  const alpha = gate(t, 40, 180, 850, 1150);
  layer(g, alpha, () =>
    place(
      g,
      target.x - Math.cos(angle) * far,
      target.y - Math.sin(angle) * far,
      angle + (side < 0 ? Math.PI : 0) - side * mix(0.55, 0, hit),
      1.25,
      () => {
        g.scale(side, 1);
        boot(g);
      },
    ),
  );
  const fly = easeOut(seg(t, 560, 1080));
  const spot = bend(target, goal, 70)(fly);
  portrait(
    g,
    target,
    spot.x,
    spot.y,
    1 + 0.2 * Math.sin(fly * Math.PI),
    fly < 1 ? fly * TAU * side : 0,
    1 - seg(t, 1400, 1600),
  );
  star(
    g,
    target.x,
    target.y,
    150 * gate(t, 550, 590, 620, 800),
    "255,230,120",
    1,
    0.3,
  );
  sparks(g, target.x, target.y, seg(t, 560, 1000), {
    count: 14,
    reach: 150,
    seed: 6,
  });
  dizzy(g, spot, t, gate(t, 1000, 1080, 1350, 1580));
  word(
    g,
    s,
    s.words.kick,
    { x: target.x, y: target.y - 120 },
    58,
    t,
    560,
    1150,
  );
};

const bonk = (g, s, t) => {
  const [first, ...rest] = s.hurt.length ? s.hurt : [s.target];
  const pals = rest.length ? rest : [first];
  dim(g, s, 0.48 * gate(t, 0, 200, 1250, 1600), s.hurt);
  const mid = between(first, pals[0]);
  const run = seg(t, 120, 560);
  const bump = easeIn(run);
  const back = easeOut(seg(t, 560, 1000));
  const lean = (unit, i) => {
    const wide = unit.x < mid.x || (unit.x === mid.x && i) ? -1 : 1;
    const gap = { x: mid.x + wide * unit.r * 0.92, y: mid.y };
    const pull = 1 - 0.35 * Math.sin(run * Math.PI);
    const near = between(unit, gap, bump * pull + bump * (1 - pull));
    const spot = between(near, unit, back);
    portrait(
      g,
      unit,
      spot.x,
      spot.y,
      1.18,
      wide * 0.4 * bump * (1 - back),
      gate(t, 60, 160, 1300, 1550),
    );
    dizzy(g, spot, t, gate(t, 640, 760, 1300, 1550));
  };
  if (pals[0] !== first) lean(pals[0], 0);
  lean(first, 1);
  pals.slice(1).forEach((unit, i) => hurtBy(g, unit, t, 620 + i * 70, i + 4));
  hurtBy(g, mid, t, 560, 9, "255,226,90");
  word(
    g,
    s,
    s.words.bonk,
    {
      x: mid.x,
      y:
        Math.max(first.y, pals[0].y) +
        (mid.y > s.height / 2 + 160 ? -230 : 115),
    },
    74,
    t,
    560,
    1200,
  );
};

const badge = (g, s, t) => {
  const { me, target } = s;
  dim(g, s, 0.42 * gate(t, 0, 200, 1150, 1500), [me, target]);
  const pass = (scale) => {
    g.scale(scale, scale);
    box(g, -34, -46, 68, 92, 8);
    paintShape(g, "#eef2f6", 4.5);
    box(g, -34, -46, 68, 24, 8);
    paintShape(g, "#b3202a", 4);
    box(g, -9, -42, 18, 6, 3);
    paintShape(g, "#15100f", 0);
    g.fillStyle = "#7b93ad";
    g.fillRect(-22, -14, 30, 34);
    disc(g, -7, -3, 8, "#f0c8a0", 2);
    shape(
      g,
      [
        [-20, 20],
        [-15, 8],
        [1, 8],
        [6, 20],
      ],
      "#2f4056",
      2,
    );
    g.fillStyle = "#8a94a0";
    many(3, (i) => g.fillRect(-22, 27 + i * 6, 44 - i * 9, 3));
    disc(g, 19, 4, 9, "#e5b93c", 2.5);
  };
  const lift = easeBack(seg(t, 60, 320));
  const fly = easeIn(seg(t, 420, 800));
  const route = bend(me, target, 60);
  many(7, (i) => {
    const k = clamp(fly - i * 0.05);
    if (fly <= 0 || fly >= 1) return;
    const at = route(k);
    glow(g, at.x, at.y, 46 - i * 4, "255,90,90", 0.6 - i * 0.07);
  });
  if (fly < 1) {
    const at = fly ? route(fly) : { x: me.x, y: me.y - 60 * lift };
    place(g, at.x, at.y, t > 380 ? t / 38 : 0, 1.05 * lift, () => pass(1));
  }
  const stick = seg(t, 800, 900);
  if (stick > 0) {
    layer(g, 1 - seg(t, 1250, 1480), () =>
      place(g, target.x, target.y, 0.35 + (1 - stick) * 0.6, 1.1, () =>
        pass(1),
      ),
    );
  }
  hurtBy(g, target, t, 800, 12, "255,120,120");
  hurtBy(g, target, t, 900, 15, "255,220,150");
};

const trio = (g, s, t) => {
  const { me } = s;
  const at = stage(s, { x: me.x, y: me.y - 30 }, 230, 160);
  dim(g, s, 0.45 * gate(t, 0, 200, 1400, 1750), [me]);
  glow(g, at.x, at.y, 300, "255,70,110", gate(t, 100, 400, 900, 1300) * 0.6);
  many(3, (i) => {
    const start = 80 + i * 130;
    const k = easeBack(seg(t, start, start + 260));
    const burst = 760 + i * 90;
    const pump = 1 + 0.14 * Math.abs(Math.sin((t - i * 60) / 120));
    const x = at.x + (i - 1) * 128;
    if (t < burst)
      heart(
        g,
        x,
        at.y,
        52 * k * pump,
        Math.min(1, k),
        "#e2262c",
        (i - 1) * 0.14,
      );
    else {
      const pop = seg(t, burst, burst + 520);
      ring(
        g,
        x,
        at.y,
        40 + 60 * easeOut(pop),
        "255,130,160",
        9 * (1 - pop),
        1 - pop,
      );
      many(9, (j) => {
        const angle = (j / 9) * TAU + i;
        if (pop >= 1) return;
        heart(
          g,
          x + Math.cos(angle) * 110 * easeOut(pop),
          at.y + Math.sin(angle) * 90 * easeOut(pop) + 50 * pop * pop,
          17 * (1 - pop * 0.5),
          1 - pop,
          j % 2 ? "#ff6f91" : "#e2262c",
          angle,
        );
      });
    }
  });
  deal(g, s, t, 900, {
    from: at,
    color: "255,90,120",
    icon: () => heart(g, 0, 0, 22),
  });
};

const limbs = (g, s, t) => {
  const { me, target } = s;
  dim(g, s, 0.46 * gate(t, 0, 200, 1450, 1800), [me, target]);
  many(6, (i) => {
    const start = 80 + i * 90;
    const k =
      easeBack(seg(t, start, start + 260)) * (1 - easeIn(seg(t, 1350, 1650)));
    if (k <= 0) return;
    const angle = (i / 6) * TAU - 0.5 + Math.sin(t / 130 + i * 2) * 0.16;
    const long = (70 + 26 * rnd(i)) * k;
    place(g, me.x, me.y, angle, 1, () => {
      const wave = Math.sin(t / 110 + i) * 12;
      [
        [INK, 25],
        ["#c4232b", 17],
      ].forEach(([color, width]) => {
        g.beginPath();
        g.moveTo(me.r - 8, 0);
        g.quadraticCurveTo(me.r + long * 0.5, wave, me.r + long, 0);
        g.strokeStyle = color;
        g.lineWidth = width;
        g.lineCap = "round";
        g.stroke();
      });
      place(g, me.r + long, 0, 0, Math.min(1, k), () => {
        many(4, (f) => {
          g.beginPath();
          g.ellipse(16, -12 + f * 8, 11, 5, (f - 1.5) * 0.2, 0, TAU);
          paintShape(g, "#2a2324", 3.5);
        });
        disc(g, 3, 0, 14, "#2a2324", 4);
      });
    });
  });
  portrait(
    g,
    me,
    me.x,
    me.y,
    1 + 0.07 * Math.sin(t / 90),
    0,
    gate(t, 0, 80, 1600, 1780),
  );
  const count = s.count || 1;
  many(count, (i) => {
    const out = easeOut(seg(t, 560, 760));
    const pull = easeBoth(seg(t, 800 + i * 120, 1250 + i * 120));
    const from = {
      x: target.x + (i - (count - 1) / 2) * 60,
      y: target.y + above(s, target, 84) * out,
    };
    const at = pull ? bend(from, me, 70)(pull) : from;
    const alpha = gate(t, 560, 680, 1180 + i * 120, 1280 + i * 120);
    line(g, [me, at], "196,35,43", 11, alpha * (pull > 0 ? 1 : 0));
    card(g, at.x, at.y, 74, { turn: pull * 5 + i * 0.2, alpha, color: RED });
  });
  word(g, s, s.words.pop, { x: me.x, y: me.y - 135 }, 46, t, 180, 800, {
    burst: null,
    ink: "#ffe04a",
  });
};

const mug = (g, side) => {
  g.save();
  g.scale(side, 1);
  g.beginPath();
  g.arc(-36, 6, 20, 0, TAU);
  g.strokeStyle = INK;
  g.lineWidth = 17;
  g.stroke();
  g.strokeStyle = "#e9f1f6";
  g.lineWidth = 8;
  g.stroke();
  box(g, -34, -36, 68, 84, 9);
  const beer = g.createLinearGradient(0, -36, 0, 48);
  beer.addColorStop(0, "#ffd35a");
  beer.addColorStop(1, "#d98a14");
  paintShape(g, beer, 5);
  g.fillStyle = "rgba(255,255,255,0.4)";
  many(3, (i) => g.fillRect(-22 + i * 19, -14, 6, 52));
  many(5, (i) => disc(g, -30 + i * 15, -38 - (i % 2) * 7, 13, "#fffdf2", 3.5));
  g.fillStyle = "#fffdf2";
  g.fillRect(-30, -38, 60, 14);
  g.restore();
};

const drinks = (g, s, t) => {
  const at = stage(s, between(s.me, s.target), 230, 170);
  dim(g, s, 0.5 * gate(t, 0, 200, 1400, 1750), []);
  many(16, (i) => {
    const k = seg(t, i * 45, 1000 + i * 45);
    if (k <= 0 || k >= 1) return;
    layer(g, gate(k, 0, 0.1, 0.8, 1), () =>
      bill(
        g,
        at.x + (rnd(i) - 0.5) * 620 + Math.sin(k * 8 + i) * 26,
        at.y - 300 + 560 * k,
        1,
        Math.sin(k * 6 + i) * 0.6,
        Math.cos(k * 10 + i),
      ),
    );
  });
  const come = easeIn(seg(t, 150, 620));
  const back = Math.sin(seg(t, 620, 900) * Math.PI) * 16;
  const out = 1 - seg(t, 1350, 1600);
  [-1, 1].forEach((side) => {
    const gap = mix(330, 40, come) + back;
    layer(g, out, () =>
      place(
        g,
        at.x + side * gap,
        at.y,
        side * mix(0.5, -0.16, come),
        1.35,
        () => mug(g, -side),
      ),
    );
  });
  star(
    g,
    at.x,
    at.y - 40,
    120 * gate(t, 620, 650, 680, 850),
    "255,236,150",
    1,
    0.2,
  );
  many(16, (i) => {
    const k = seg(t, 620, 1200);
    if (k <= 0 || k >= 1) return;
    const angle = -Math.PI * rnd(i);
    disc(
      g,
      at.x + Math.cos(angle) * 170 * k * (0.5 + rnd(i + 5)),
      at.y - 50 + Math.sin(angle) * 170 * k * (0.5 + rnd(i + 9)) + 230 * k * k,
      (7 + 6 * rnd(i)) * (1 - k),
      i % 3 ? "#fffdf2" : "#ffc63f",
      2,
    );
  });
  word(g, s, s.words.bet, { x: at.x, y: at.y - 130 }, 54, t, 680, 1350);
};

const stone = (g, s, t) => {
  const { me, target } = s;
  const green = "120,255,90";
  dim(g, s, 0.58 * gate(t, 0, 200, 1500, 1900), [me, target]);
  const on = gate(t, 60, 350, 1000, 1250);
  many(11, (i) => {
    const base = (i / 11) * TAU;
    const points = Array.from({ length: 12 }, (_, j) => {
      const far = me.r - 4 + j * 6.6 * easeOut(seg(t, 60, 400));
      const angle = base + Math.sin(j * 0.75 - t / 90 + i * 2) * 0.16 * (j / 5);
      return {
        x: me.x + Math.cos(angle) * far,
        y: me.y + Math.sin(angle) * far,
      };
    });
    line(g, points, "16,32,14", 15, on);
    line(g, points, "82,176,58", 9, on);
    const tip = points[points.length - 1];
    layer(g, on, () => {
      disc(g, tip.x, tip.y, 8, "#62c447", 3);
      disc(g, tip.x, tip.y, 2.5, "#ffef5a", 0);
    });
  });
  portrait(g, me, me.x, me.y, 1, 0, on);
  const aim = Math.atan2(target.y - me.y, target.x - me.x);
  const ray = gate(t, 450, 520, 950, 1080) * (0.8 + 0.2 * rnd(beat(t, 40)));
  [-1, 1].forEach((side) => {
    const eye = { x: me.x + side * 12, y: me.y - 8 };
    const end = between(eye, target, easeOut(seg(t, 450, 560)));
    glow(g, eye.x, eye.y, 44, green, gate(t, 300, 450, 950, 1100));
    line(g, [eye, end], green, 30, ray * 0.35, true);
    line(g, [eye, end], green, 13, ray * 0.9, true);
    line(g, [eye, end], "245,255,225", 5, ray);
  });
  const turn = seg(t, 560, 1000);
  const crack = seg(t, 1080, 1230);
  const boom = seg(t, 1240, 1850);
  const rock = (alpha) =>
    layer(g, alpha, () => {
      g.save();
      g.beginPath();
      g.arc(target.x, target.y, target.r + 3, 0, TAU);
      g.clip();
      g.globalCompositeOperation = "saturation";
      g.fillStyle = "#777";
      g.fillRect(
        target.x - 60,
        target.y + target.r - 2 * target.r * turn,
        120,
        140,
      );
      g.globalCompositeOperation = "source-over";
      g.globalAlpha *= 0.62;
      g.fillStyle = "#8d9089";
      g.fillRect(
        target.x - 60,
        target.y + target.r - 2 * target.r * turn,
        120,
        140,
      );
      g.restore();
    });
  if (boom <= 0) {
    const shake = crack * 5;
    portrait(
      g,
      target,
      target.x + (rnd(beat(t, 25)) - 0.5) * shake,
      target.y,
      1,
      0,
      gate(t, 450, 560, 9e9, 9e9 + 1),
    );
    rock(1);
    many(6, (i) => {
      const angle = (i / 6) * TAU + 0.4;
      const points = Array.from({ length: 4 }, (_, j) => ({
        x:
          target.x +
          Math.cos(angle + (rnd(i * 4 + j) - 0.5) * 0.7) * j * 13 * crack,
        y:
          target.y +
          Math.sin(angle + (rnd(i * 4 + j) - 0.5) * 0.7) * j * 13 * crack,
      }));
      line(g, points, "20,20,18", 4, crack);
    });
  } else {
    many(20, (i) => {
      const angle = TAU * rnd(i + 3);
      const far = (70 + 130 * rnd(i + 13)) * easeOut(boom);
      place(
        g,
        target.x + Math.cos(angle) * far,
        target.y + Math.sin(angle) * far + 110 * boom * boom,
        boom * 9 + i,
        1 - boom * 0.4,
        () =>
          layer(g, 1 - boom ** 3, () =>
            shape(
              g,
              many5(i).map(([a, r]) => [Math.cos(a) * r, Math.sin(a) * r]),
              i % 2 ? "#a3a69c" : "#7e8178",
              3,
            ),
          ),
      );
    });
    shock(g, target.x, target.y, boom, 230, "214,220,204", 20);
    smoke(g, target, boom, "150,152,142", 100, 4, 12);
  }
  glow(g, target.x, target.y, 180, green, gate(t, 500, 620, 950, 1150) * 0.6);
  star(
    g,
    target.x,
    target.y,
    100 * gate(t, 1240, 1260, 1290, 1420),
    WHITE,
    1,
    aim,
  );
};
const many5 = (seed) =>
  Array.from({ length: 5 }, (_, i) => [
    (i / 5) * TAU,
    8 + 10 * rnd(seed * 7 + i),
  ]);

const explode = (g, s, t) => {
  const { me, target } = s;
  const pink = "236,72,255";
  dim(g, s, 0.5 * gate(t, 0, 200, 1300, 1650), [me, target]);
  const lift = easeBack(seg(t, 40, 280));
  const fly = easeIn(seg(t, 380, 780));
  const route = bend(me, target, 80);
  const spot = fly ? route(fly) : { x: me.x, y: me.y - 70 * lift };
  if (t < 780) {
    many(10, (i) => {
      const at = route(clamp(fly - i * 0.035));
      if (fly > 0) glow(g, at.x, at.y, 60 - i * 4, pink, 0.7 - i * 0.06);
    });
    glow(g, spot.x, spot.y, 110 + 18 * Math.sin(t / 30), pink, lift);
    card(g, spot.x, spot.y, 92 * lift, {
      turn: t > 340 ? t / 45 : 0,
      color: pink,
      icon: () => {
        g.beginPath();
        g.moveTo(0, -26);
        g.bezierCurveTo(30, -2, 24, 22, 4, 10);
        g.lineTo(10, 26);
        g.lineTo(-10, 26);
        g.lineTo(-4, 10);
        g.bezierCurveTo(-24, 22, -30, -2, 0, -26);
        paintShape(g, "#ff9bff", 2);
      },
    });
    return;
  }
  const boom = seg(t, 780, 1500);
  glow(g, target.x, target.y, 300 * easeOut(boom) + 60, "255,150,60", 1 - boom);
  glow(g, target.x, target.y, 190, pink, (1 - boom) * 0.9);
  many(20, (i) => {
    const angle = TAU * rnd(i);
    const far = 150 * rnd(i + 20) * easeOut(boom);
    const x = target.x + Math.cos(angle) * far;
    const y = target.y + Math.sin(angle) * far - 30 * boom;
    puff(
      g,
      x,
      y,
      50 + 30 * boom,
      "70,50,74",
      gate(boom, 0.05, 0.3, 0.5, 1) * 0.6,
    );
    puff(
      g,
      x,
      y,
      42 * (1 - boom) + 10,
      i % 2 ? "255,170,50" : "255,90,40",
      1 - boom * 1.6,
    );
  });
  shock(g, target.x, target.y, boom, 250, "255,190,240", 24);
  sparks(g, target.x, target.y, boom, {
    count: 28,
    reach: 250,
    seed: 2,
    color: "255,170,255",
    width: 6,
  });
  word(
    g,
    s,
    s.words.boom,
    { x: target.x, y: target.y - 16 },
    92,
    t,
    810,
    1400,
    { spikes: 17 },
  );
};

const cash = (g, s, t) => {
  const { me } = s;
  dim(g, s, 0.4 * gate(t, 0, 200, 1300, 1650), [me]);
  glow(g, me.x, me.y, 220, "255,206,60", gate(t, 80, 300, 1000, 1500) * 0.7);
  many(34, (i) => {
    const start = 120 + i * 18;
    const k = seg(t, start, start + 900);
    if (k <= 0 || k >= 1) return;
    const push = (rnd(i) - 0.5) * 460;
    const high = 170 + 130 * rnd(i + 40);
    layer(g, 1 - seg(k, 0.85, 1), () =>
      coin(
        g,
        me.x + push * k,
        me.y - high * 4 * k * (1 - k) + 90 * k * k,
        15 + 7 * rnd(i + 9),
        t / 70 + i,
      ),
    );
  });
  word(g, s, s.words.cash, { x: me.x, y: me.y - 40 }, 74, t, 260, 1250, {
    burst: "#39b54a",
    dark: true,
    ink: "#ffe04a",
  });
};

const dodge = (loud) => (g, s, t) => {
  const { me, target } = s;
  const end = loud ? 1500 : 1250;
  dim(g, s, 0.48 * gate(t, 0, 180, end - 250, end + 50), [me, target]);
  smoke(g, me, seg(t, 120, 900), loud ? "255,196,70" : "150,140,170", 120, 3);
  [-1, 1].forEach((side) => {
    const k = easeOut(seg(t, 140, 620));
    const alpha = gate(t, 140, 220, 560, 900) * 0.85;
    many(loud ? 2 : 1, (i) =>
      portrait(
        g,
        me,
        me.x + side * (96 + i * 70) * k,
        me.y - Math.sin(k * Math.PI) * 30,
        1 - i * 0.14,
        side * 0.3 * k,
        alpha / (i + 1),
      ),
    );
  });
  const top = { x: target.x, y: target.y + above(s, target, 96) };
  const show = easeBack(seg(t, 120, 360));
  const gone = seg(t, end - 350, end - 60);
  card(g, top.x, top.y + gone * 50, 108 * show, {
    alpha: 1 - gone,
    turn: gone * 0.7,
    color: "140,150,170",
  });
  const cut = [seg(t, 460, 560), seg(t, 580, 680)];
  cut.forEach((k, i) => {
    const side = i ? -1 : 1;
    const from = { x: top.x - 62 * side, y: top.y - 66 };
    const to = { x: top.x + 62 * side, y: top.y + 66 };
    line(
      g,
      [from, between(from, to, easeOut(k))],
      "70,6,8",
      26,
      k > 0 ? 1 - gone : 0,
    );
    line(
      g,
      [from, between(from, to, easeOut(k))],
      RED,
      17,
      k > 0 ? 1 - gone : 0,
    );
  });
  if (loud) {
    rays(g, s, top, t, "255,206,70", gate(t, 600, 760, 1100, 1400) * 0.16);
    word(g, s, s.words.nope, { x: top.x, y: top.y }, 82, t, 700, 1250);
  } else {
    word(g, s, s.words.nope, { x: top.x, y: top.y - 76 }, 44, t, 660, 980, {
      burst: null,
      ink: "#ff5d62",
    });
  }
};

const access = (g, s, t) => {
  const { me, target } = s;
  const at = stage(s, { x: target.x, y: target.y }, 130, 150);
  dim(g, s, 0.52 * gate(t, 0, 200, 1500, 1850), [me, target]);
  const open = t > 620;
  const tint = open ? "70,240,120" : "255,70,70";
  const on = gate(t, 60, 220, 1250, 1500);
  layer(g, on, () => {
    box(g, at.x + 62, at.y - 62, 48, 112, 8);
    paintShape(g, "#39424e", 5);
    g.fillStyle = "#12161c";
    g.fillRect(at.x + 81, at.y - 54, 8, 96);
    disc(g, at.x + 98, at.y - 44, 6, rgba(tint, 1), 2);
  });
  glow(g, at.x + 98, at.y - 44, 40, tint, on);
  const swipe = easeBoth(seg(t, 260, 600));
  layer(g, gate(t, 120, 240, 640, 820), () =>
    place(g, at.x + 104, at.y - 110 + 190 * swipe, 0, 1, () => {
      box(g, -21, -32, 64, 46, 5);
      paintShape(g, "#c9d0d8", 4);
      g.fillStyle = "#23282f";
      g.fillRect(-21, -24, 64, 9);
      disc(g, 24, 2, 7, "#d3222a", 2);
    }),
  );
  const scan = ((t - 620) / 420) % 1;
  if (open) {
    layer(g, gate(t, 620, 700, 1250, 1450), () => {
      g.save();
      g.beginPath();
      g.arc(target.x, target.y, 60, 0, TAU);
      g.clip();
      g.strokeStyle = "rgba(90,255,140,0.5)";
      g.lineWidth = 1.5;
      for (let q = -60; q <= 60; q += 12) {
        g.beginPath();
        g.moveTo(target.x - 60, target.y + q);
        g.lineTo(target.x + 60, target.y + q);
        g.moveTo(target.x + q, target.y - 60);
        g.lineTo(target.x + q, target.y + 60);
        g.stroke();
      }
      g.restore();
      ring(g, target.x, target.y, 60, "90,255,140", 5);
    });
    line(
      g,
      [-1, 1].map((side) => ({
        x: target.x + side * 62,
        y: target.y - 58 + 116 * scan,
      })),
      "150,255,180",
      7,
      gate(t, 620, 680, 1200, 1400),
      true,
    );
    many(3, (i) => {
      const k = easeBack(seg(t, 780 + i * 70, 1050 + i * 70));
      const side = i - 1;
      card(
        g,
        target.x + side * 58 * k,
        target.y + above(s, target, 102) * k,
        76,
        {
          turn: side * 0.2,
          alpha: gate(t, 780, 860, 1450, 1750),
          color: "90,240,130",
          icon: () => place(g, 0, 0, 0, 0.9, () => signs[1](g)),
        },
      );
    });
  }
  hearts(g, me, t, 1000, 6, 600);
};

const snack = (g, s, t) => {
  const { me } = s;
  dim(g, s, 0.38 * gate(t, 0, 200, 1300, 1650), [me]);
  many(9, (i) => {
    const start = 60 + i * 70;
    const k = seg(t, start, start + 520);
    if (k <= 0 || k >= 1) return;
    const angle = (i / 9) * TAU + 0.6;
    const far = 250 * (1 - easeIn(k));
    taco(
      g,
      me.x + Math.cos(angle + k) * far,
      me.y + Math.sin(angle + k) * far * 0.8 - 30 * Math.sin(k * Math.PI),
      0.85 * (1 - 0.55 * easeIn(k)),
      k * 7 + i,
      0,
      false,
      Math.min(1, k * 6),
    );
  });
  const chew = gate(t, 480, 560, 1080, 1200);
  portrait(
    g,
    me,
    me.x,
    me.y,
    1 + 0.12 * Math.abs(Math.sin(t / 60)),
    Math.sin(t / 60) * 0.06,
    chew,
  );
  many(14, (i) => {
    const k = ((t - 520) / 420 + rnd(i)) % 1;
    if (t < 520 || t > 1180) return;
    const angle = TAU * rnd(i + 5);
    disc(
      g,
      me.x + Math.cos(angle) * 70 * k,
      me.y + Math.sin(angle) * 60 * k + 40 * k * k,
      4 * (1 - k),
      "#e8a23c",
      1.5,
    );
  });
  word(
    g,
    s,
    s.words.yum,
    { x: me.x, y: me.y + above(s, me, 190) },
    56,
    t,
    640,
    1250,
  );
  hearts(g, me, t, 900, 5, 600);
  deal(g, s, t, 820, { color: "255,170,60" });
};

const feast = (g, s, t) => {
  const at = stage(s, s.me, 260, 170);
  dim(g, s, 0.5 * gate(t, 0, 200, 1400, 1750), []);
  rays(g, s, at, t, "255,190,70", gate(t, 100, 350, 1100, 1400) * 0.22);
  const come = easeBack(seg(t, 40, 420));
  const bites = [620, 820, 1020].filter((time) => t >= time).length;
  const last = [620, 820, 1020][bites - 1] ?? -999;
  const jolt = Math.max(0, 1 - (t - last) / 160) * 10;
  if (bites < 3 || t < 1050) {
    taco(
      g,
      at.x + (rnd(beat(t, 25)) - 0.5) * jolt,
      at.y + jolt * 0.5,
      mix(0.3, 2.7, come),
      (1 - come) * -5 - 0.18,
      [0, 0.36, 0.64, 1][bites],
      bites < 2,
      Math.min(1, come * 2),
    );
  }
  [620, 820, 1020].forEach((time, i) => {
    const k = seg(t, time, time + 420);
    if (k <= 0 || k >= 1) return;
    many(12, (j) => {
      const angle = TAU * rnd(j + i * 20);
      disc(
        g,
        at.x - 130 + i * 110 + Math.cos(angle) * 120 * easeOut(k),
        at.y + Math.sin(angle) * 90 * easeOut(k) + 120 * k * k,
        8 * (1 - k * 0.6),
        ["#e8a23c", "#7bbf3a", "#b8321f"][j % 3],
        2.5,
      );
    });
  });
  word(g, s, s.words.chomp, { x: at.x - 40, y: at.y - 100 }, 50, t, 620, 900, {
    burst: null,
    ink: "#ffe04a",
  });
  word(g, s, s.words.yum, at, 92, t, 1060, 1480);
};

const chatter = (g, s, t) => {
  const { me, target } = s;
  dim(g, s, 0.45 * gate(t, 0, 200, 1450, 1800), [me, target]);
  many(11, (i) => {
    const start = 40 + i * 72;
    const k = seg(t, start, start + 420);
    if (k <= 0) return;
    const angle = TAU * rnd(i + 2);
    const rest = {
      x: target.x + Math.cos(angle) * 78,
      y: target.y + Math.sin(angle) * 56,
    };
    const at = bend(
      { x: me.x, y: me.y - 20 },
      rest,
      70 + 60 * rnd(i),
    )(easeOut(k));
    bubble(
      g,
      at.x,
      at.y,
      i % 4 === 3 ? "#@%!" : s.words.bla,
      20 + 8 * rnd(i + 6),
      0.3 + 0.7 * easeOut(k),
      {
        tail: target.x > me.x ? 1 : -1,
        turn: (rnd(i + 12) - 0.5) * 0.4,
        alpha: Math.min(1, k * 5) * (1 - seg(t, 1080, 1180)),
      },
    );
  });
  const slam = seg(t, 980, 1100);
  if (slam > 0) {
    const spot = stage(s, { x: target.x, y: target.y - 40 }, 170, 110);
    bubble(
      g,
      spot.x,
      spot.y,
      s.words.last,
      62,
      mix(2.4, 1, easeIn(slam)) * (1 + 0.04 * Math.sin(t / 40)),
      {
        alpha: Math.min(1, slam * 2) * (1 - seg(t, 1500, 1720)),
        fill: "#ffe04a",
        ink: "#c81e26",
        turn: -0.07,
      },
    );
  }
  hurtBy(g, target, t, 1100, 7);
};

const signature = (g, s, t) => {
  const { target } = s;
  const at = stage(s, between(s.me, target), 220, 170);
  dim(g, s, 0.5 * gate(t, 0, 200, 1450, 1800), [s.me, target]);
  const show = easeBack(seg(t, 40, 340));
  const out = seg(t, 1400, 1650);
  layer(g, 1 - out, () =>
    place(g, at.x, at.y + out * 40, -0.07, show, () => {
      g.beginPath();
      many(40, (i) => {
        const side = Math.floor(i / 10);
        const part = (i % 10) / 10;
        const rough = 5 * (rnd(i) - 0.5);
        const [x, y] = [
          [-150 + 300 * part, -95],
          [150, -95 + 190 * part],
          [150 - 300 * part, 95],
          [-150, 95 - 190 * part],
        ][side];
        g.lineTo(x + rough, y + rough);
      });
      g.closePath();
      paintShape(g, "#fbf8f0", 4);
      g.strokeStyle = "rgba(150,140,120,0.35)";
      g.lineWidth = 2;
      [-50, 0, 50].forEach((x) => {
        g.beginPath();
        g.moveTo(x, -92);
        g.lineTo(x + 12, 92);
        g.stroke();
      });
      g.fillStyle = "#c81e26";
      g.font = `italic 900 50px ${FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(s.words.call, 0, -46);
      const draw = seg(t, 420, 1080);
      const sign = Array.from({ length: 90 }, (_, i) => {
        const u = i / 89;
        return {
          x: -105 + 200 * u + Math.sin(u * 34) * 13,
          y: 32 + Math.cos(u * 34) * 22 * (1 - u * 0.45) - Math.sin(u * 9) * 9,
        };
      }).slice(0, Math.ceil(draw * 90));
      line(g, sign, "30,52,140", 5.5);
      const under = seg(t, 1080, 1230);
      line(
        g,
        [
          { x: -110, y: 72 },
          { x: -110 + 220 * under, y: 64 },
        ],
        "200,30,38",
        6,
        under > 0 ? 1 : 0,
      );
      const tip = sign[sign.length - 1] || { x: -105, y: 32 };
      if (t < 1260) {
        place(
          g,
          under ? -110 + 220 * under : tip.x,
          under ? 66 : tip.y,
          0.6,
          1,
          () => {
            shape(
              g,
              [
                [0, 0],
                [-8, -20],
                [8, -20],
              ],
              "#f0d9a8",
              3,
            );
            box(g, -8, -92, 16, 72, 4);
            paintShape(g, "#2952c8", 3.5);
          },
        );
      }
      heart(g, 112, -48, 20 * easeBack(seg(t, 1200, 1400)), 1);
    }),
  );
};

const slash = (g, s, t) => {
  const { me, target } = s;
  if (s.mode === "move") {
    dim(g, s, 0.66 * gate(t, 0, 250, 1200, 1550), []);
    const on = gate(t, 80, 250, 1150, 1450);
    [-0.35, 0.35].forEach((lean, i) =>
      layer(
        g,
        on * 0.38,
        () => {
          const top = { x: me.x + lean * 700, y: -40 };
          g.beginPath();
          g.moveTo(top.x - 14, top.y);
          g.lineTo(top.x + 14, top.y);
          g.lineTo(me.x + 95, me.y + 30);
          g.lineTo(me.x - 95, me.y + 30);
          g.closePath();
          g.fillStyle = i ? "#ffd1e8" : "#fff2b8";
          g.fill();
        },
        true,
      ),
    );
    const spin = easeBoth(seg(t, 200, 1050)) * TAU * 3;
    layer(g, on, () =>
      place(g, me.x, me.y + 22, 0, easeBack(seg(t, 120, 380)), () => {
        g.beginPath();
        many(36, (i) => {
          const angle = (i / 36) * TAU;
          const far = 72 + 8 * Math.sin(i * 2.6 + spin * 2);
          g.lineTo(Math.cos(angle) * far, Math.sin(angle) * far * 0.42);
        });
        g.closePath();
        paintShape(g, "#ffa9cf", 4);
        ring(g, 0, 0, 46, "255,236,246", 5, 0.9, 0.42);
      }),
    );
    place(g, me.x, me.y - 12 - 14 * Math.abs(Math.sin(t / 130)), 0, 1, () => {
      g.scale(Math.cos(spin) || 0.05, 1);
      portrait(g, me, 0, 0, 1.05, 0, on);
    });
    many(16, (i) => {
      const k = (t / 1000 + rnd(i)) % 1;
      star(
        g,
        me.x + (rnd(i + 3) - 0.5) * 280,
        me.y + 60 - 220 * k,
        15 * Math.sin(k * Math.PI),
        "255,190,225",
        on,
        k * 2,
      );
    });
    return;
  }
  dim(g, s, 0.52 * gate(t, 0, 180, 1050, 1400), [target]);
  [0, 1].forEach((i) => {
    const start = 260 + i * 260;
    const side = i ? -1 : 1;
    const k = easeOut(seg(t, start, start + 130));
    const fade = 1 - seg(t, start + 220, start + 620);
    const from = { x: target.x - 190 * side, y: target.y - 140 };
    const to = { x: target.x + 190 * side, y: target.y + 140 };
    if (k > 0 && fade > 0) {
      const tip = between(from, to, k);
      const body = (wide, color, alpha, add) =>
        layer(
          g,
          alpha * fade,
          () => {
            const angle = Math.atan2(to.y - from.y, to.x - from.x);
            g.beginPath();
            g.moveTo(from.x, from.y);
            const mid = between(from, tip);
            g.lineTo(
              mid.x - Math.sin(angle) * wide,
              mid.y + Math.cos(angle) * wide,
            );
            g.lineTo(tip.x, tip.y);
            g.lineTo(
              mid.x + Math.sin(angle) * wide,
              mid.y - Math.cos(angle) * wide,
            );
            g.closePath();
            g.fillStyle = color;
            g.fill();
          },
          add,
        );
      body(24, "rgba(226,38,44,0.75)", 1, true);
      body(12, "#ffffff", 1);
    }
    const blade = gate(t, start - 200, start - 100, start + 120, start + 260);
    const tip = between(from, to, k);
    layer(g, blade, () =>
      place(
        g,
        tip.x,
        tip.y,
        Math.atan2(to.y - from.y, to.x - from.x),
        1,
        () => {
          shape(
            g,
            [
              [-104, -5],
              [-12, -5],
              [6, 3],
              [-104, 5],
            ],
            "#dfe7ee",
            3.5,
          );
          box(g, -112, -13, 8, 26, 3);
          paintShape(g, "#caa23b", 3);
          box(g, -152, -6, 40, 12, 4);
          paintShape(g, "#2a2324", 3.5);
        },
      ),
    );
    hurtBy(g, target, t, start + 90, i * 5 + 3, "255,110,110");
  });
  star(g, target.x, target.y, 130 * gate(t, 600, 630, 660, 820), WHITE, 1, 0.4);
};

const pants = (g, s, t) => {
  const { me } = s;
  const at = stage(s, { x: me.x, y: me.y - 40 }, 230, 200);
  dim(g, s, 0.42 * gate(t, 0, 200, 1350, 1700), [me]);
  const leg = (fill, dots) => {
    shape(
      g,
      dots
        ? [
            [-40, -34],
            [40, -34],
            [46, 22],
            [10, 26],
            [0, 0],
            [-10, 26],
            [-46, 22],
          ]
        : [
            [-38, -62],
            [38, -62],
            [48, 66],
            [12, 68],
            [0, -12],
            [-12, 68],
            [-48, 66],
          ],
      fill,
      5,
    );
    g.save();
    g.clip();
    if (dots) {
      many(14, (i) =>
        heart(
          g,
          -40 + (i % 7) * 13.5,
          -14 + Math.floor(i / 7) * 24 + (i % 2) * 6,
          7,
          1,
          "#e2262c",
        ),
      );
    } else {
      g.strokeStyle = "#e0b04a";
      g.lineWidth = 2.5;
      g.setLineDash([7, 5]);
      g.strokeRect(-32, -46, 24, 24);
      g.strokeRect(8, -46, 24, 24);
      g.setLineDash([]);
    }
    g.restore();
    box(g, dots ? -42 : -40, dots ? -42 : -70, dots ? 84 : 80, 13, 4);
    paintShape(g, dots ? "#fff" : "#6b3d1c", 4.5);
    if (!dots) disc(g, 0, -63, 6, "#ffd75e", 3);
  };
  const fly = seg(t, 150, 1150);
  const flap = Math.sin(t / 55) * 0.14;
  const ride = easeOut(fly);
  layer(g, 1 - seg(t, 1050, 1250), () =>
    place(
      g,
      me.x + Math.sin(fly * 4) * 150,
      me.y - 250 * ride * Math.min(1, me.y / 320) + 10,
      fly * 5 + flap,
      mix(0.7, 1.25, Math.sin(fly * Math.PI)),
      () => leg("#3f6fb5", false),
    ),
  );
  const shy = easeBack(seg(t, 420, 680)) * (1 - seg(t, 1400, 1620));
  place(g, me.x, me.y + 34, Math.sin(t / 90) * 0.06, shy, () =>
    leg("#fffdf6", true),
  );
  word(g, s, s.words.oops, { x: at.x, y: at.y - 110 }, 60, t, 620, 1300);
};

const button = (g, s, t) => {
  const { me } = s;
  const at = stage(s, me, 170, 170);
  dim(g, s, 0.5 * gate(t, 0, 200, 1400, 1750), [me]);
  const press = easeIn(seg(t, 430, 520)) * (1 - easeOut(seg(t, 620, 760)));
  const out = seg(t, 640, 800);
  const show = easeBack(seg(t, 40, 300));
  layer(g, 1 - out, () =>
    place(g, at.x, at.y, 0, show * 1.2, () => {
      g.beginPath();
      g.ellipse(0, 24, 96, 60, 0, 0, TAU);
      paintShape(g, "#8f9aa6", 6);
      g.beginPath();
      g.ellipse(0, 14, 84, 51, 0, 0, TAU);
      paintShape(g, "#d5dde5", 4);
      const high = 26 * (1 - press * 0.85);
      g.beginPath();
      g.ellipse(0, 10, 62, 37, 0, 0, Math.PI);
      g.lineTo(-62, 10 - high);
      g.ellipse(0, 10 - high, 62, 37, 0, Math.PI, 0, true);
      g.lineTo(62, 10);
      paintShape(g, "#8e1117", 5);
      g.beginPath();
      g.ellipse(0, 10 - high, 62, 37, 0, 0, TAU);
      paintShape(g, press > 0.5 ? "#ff6a6e" : "#e2262c", 5);
      g.beginPath();
      g.ellipse(-16, 0 - high, 26, 10, -0.2, 0, TAU);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fill();
      place(
        g,
        0,
        -118 + 78 * easeIn(seg(t, 300, 500)) - 120 * seg(t, 560, 700),
        0,
        1,
        () => {
          box(g, -11, -44, 22, 66, 11);
          paintShape(g, "#2a2324", 4.5);
          box(g, -32, -96, 64, 62, 16);
          paintShape(g, "#2a2324", 4.5);
          box(g, -26, -146, 52, 56, 8);
          paintShape(g, "#c4232b", 4.5);
        },
      );
    }),
  );
  glow(g, at.x, at.y, 240, RED, gate(t, 480, 530, 560, 800));
  smoke(g, me, seg(t, 560, 1250), "150,60,200", 150, 2, 26);
  many(3, (i) => {
    const k = seg(t, 600 + i * 90, 1000 + i * 90);
    ring(
      g,
      me.x,
      me.y,
      150 * (1 - easeOut(k)),
      "214,130,255",
      8,
      k > 0 && k < 1 ? 1 - k : 0,
      0.5 + 0.2 * i,
    );
  });
  star(g, me.x, me.y, 130 * gate(t, 600, 640, 680, 860), "230,180,255", 1, 0.3);
  word(
    g,
    s,
    s.words.poof,
    { x: me.x, y: me.y + above(s, me, 185) },
    66,
    t,
    640,
    1150,
    {
      burst: "#c88bff",
      ink: "#5a1a8c",
    },
  );
  deal(g, s, t, 900, { color: "200,110,255" });
};

const pause = (g, s, t) => {
  const at = { x: s.width / 2, y: s.height / 2 };
  const on = gate(t, 0, 200, 1550, 1850);
  layer(g, on * 0.95, () => {
    g.fillStyle = "rgba(96,98,108,0.72)";
    g.fillRect(0, 0, s.width, s.height);
  });
  const stop = t > 720;
  const spin = stop ? 0 : (t / 1000) * -TAU;
  const show = easeBack(seg(t, 40, 340)) * (1 - easeIn(seg(t, 1500, 1750)));
  const shake = stop ? 0 : Math.sin(t / 18) * 4;
  place(g, at.x + shake, at.y - 20, shake * 0.012, show * 1.5, () => {
    [-1, 1].forEach((side) => {
      place(g, side * 62, -92, side * 0.6, 1, () => {
        g.beginPath();
        g.arc(0, 0, 32, Math.PI, 0);
        g.closePath();
        paintShape(g, "#ffb1d2", 5);
      });
      line(
        g,
        [
          { x: side * 52, y: 84 },
          { x: side * 74, y: 116 },
        ],
        "21,16,15",
        18,
      );
      line(
        g,
        [
          { x: side * 52, y: 84 },
          { x: side * 74, y: 116 },
        ],
        "255,120,178",
        9,
      );
    });
    disc(g, 0, 0, 110, "#f0559b", 7);
    disc(g, 0, 0, 90, "#fff3f8", 5);
    many(12, (i) =>
      place(g, 0, 0, (i / 12) * TAU, 1, () => {
        g.fillStyle = INK;
        g.fillRect(-3, -84, i % 3 ? 5 : 8, i % 3 ? 11 : 19);
      }),
    );
    [
      [spin * 4, 70, 8],
      [spin * 0.8 + 0.9, 46, 11],
    ].forEach(([turn, long, wide]) =>
      place(g, 0, 0, turn, 1, () => {
        box(g, -wide / 2, -long, wide, long + 12, 4);
        paintShape(g, INK, 0);
      }),
    );
    disc(g, 0, 0, 10, "#e2262c", 4);
  });
  const ripple = seg(t, 720, 1250);
  shock(g, at.x, at.y, ripple, 620, "255,170,210", 26);
  const swap = easeBoth(seg(t, 900, 1350));
  const near = { x: at.x, y: at.y + 300 };
  layer(g, gate(t, 820, 920, 1500, 1750), () => {
    card(g, near.x + 64 * swap, near.y - 100 + 90 * swap, 92, {
      turn: swap * 1.1,
      alpha: 1 - swap,
      color: "140,145,155",
    });
    card(g, near.x - 64 * (1 - swap), near.y - 100, mix(60, 112, swap), {
      turn: (1 - swap) * -2,
      alpha: Math.min(1, swap * 2),
      color: "255,120,178",
    });
  });
  word(g, s, s.words.timeout, { x: at.x, y: at.y + 10 }, 92, t, 740, 1480, {
    burst: "#ffd92e",
    ink: "#e0357f",
  });
};

const hacked = (g, s, t) => {
  const { me } = s;
  const green = "80,255,120";
  dim(g, s, 0.72 * gate(t, 0, 250, 1400, 1800), [me]);
  const on = gate(t, 60, 300, 1300, 1700);
  const glyphs = "01XF$#*7<>?A9";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "900 25px monospace";
  const wide = 44;
  for (let col = 0; col * wide < s.width; col++) {
    const head = ((t / 900) * (0.7 + 0.7 * rnd(col)) + rnd(col + 50)) % 1.4;
    for (let i = 0; i < 9; i++) {
      const row = Math.floor((head * s.height) / 30) - i;
      if (row < 0) continue;
      const sign =
        glyphs[
          Math.floor(rnd(col * 31 + row * 7 + beat(t, 130)) * glyphs.length)
        ];
      layer(g, on * (1 - i / 9) * 0.85, () => {
        g.fillStyle = i ? rgba(green, 1) : "#eafff0";
        g.fillText(sign, col * wide + 20, row * 30);
      });
    }
  }
  const at = stage(
    s,
    { x: s.width / 2, y: s.height * (me.y > s.height / 2 ? 0.24 : 0.76) },
    300,
    120,
  );
  const glitch = rnd(beat(t, 55)) > 0.62 ? 9 : 2;
  [
    ["#ff2f6d", -glitch],
    ["#38e1ff", glitch],
    ["#eafff0", 0],
  ].forEach(([ink, off], i) =>
    layer(g, i < 2 ? 0.75 : 1, () =>
      word(
        g,
        s,
        s.words.hacked,
        { x: at.x + off, y: at.y },
        110,
        t,
        420,
        1250,
        { burst: null, ink, turn: 0 },
      ),
    ),
  );
  const pull = easeIn(seg(t, 900, 1350));
  const top = { x: me.x, y: me.y + above(s, me, 92) };
  many(3, (i) => {
    const side = i - 1;
    const taken = i === 1 ? pull : 0;
    card(g, mix(top.x + side * 50, at.x, taken), mix(top.y, -80, taken), 76, {
      turn: side * 0.2 + taken * 3,
      alpha: gate(t, 500, 640, 1350, 1600),
      color: i === 1 ? "255,70,90" : green,
    });
  });
};

const DISHES = [
  (g) => {
    g.beginPath();
    g.ellipse(6, 0, 24, 18, 0, 0, TAU);
    paintShape(g, "#c9722c", 4);
    box(g, -36, -5, 22, 10, 5);
    paintShape(g, "#fff3dc", 3.5);
  },
  (g) => {
    shape(
      g,
      [
        [-24, 14],
        [24, 14],
        [20, -12],
        [-22, -4],
      ],
      "#ffd98a",
      4,
    );
    g.fillStyle = "#ff7aa8";
    g.fillRect(-20, -1, 41, 7);
    disc(g, 2, -14, 7, "#e2262c", 3);
  },
  (g) => {
    g.beginPath();
    g.arc(0, 0, 20, 0.5, TAU - 0.9);
    g.strokeStyle = INK;
    g.lineWidth = 20;
    g.lineCap = "round";
    g.stroke();
    g.strokeStyle = "#ff8d5c";
    g.lineWidth = 12;
    g.stroke();
  },
  (g) => {
    disc(g, 0, 0, 22, "#e0a24b", 4);
    disc(g, 0, 0, 18, "#ff9ec7", 0);
    disc(g, 0, 0, 7, "#3a1c18", 3);
  },
];

const buffet = (g, s, t) => {
  const { me } = s;
  dim(g, s, 0.5 * gate(t, 0, 200, 1350, 1700), [me]);
  const burn = gate(t, 60, 350, 1250, 1600);
  glow(g, me.x, me.y + 20, 220, "255,80,20", burn * 0.8);
  many(18, (i) => {
    const angle = (i / 18) * TAU;
    flame(
      g,
      me.x + Math.cos(angle) * 88,
      me.y + 18 + Math.sin(angle) * 48,
      (44 + 12 * Math.sin(t / 60 + i * 2)) * burn,
      Math.PI + Math.cos(angle) * 0.2,
      i + beat(t, 70),
      burn,
    );
  });
  portrait(
    g,
    me,
    me.x,
    me.y,
    1 + 0.06 * Math.sin(t / 60),
    0,
    gate(t, 40, 160, 1500, 1680),
  );
  many(8, (i) => {
    const eat = easeIn(seg(t, 480 + i * 70, 800 + i * 70));
    if (eat >= 1) return;
    const angle = (i / 8) * TAU + t / 420;
    const far = 150 * easeBack(seg(t, 100, 420)) * (1 - eat);
    place(
      g,
      me.x + Math.cos(angle) * far,
      me.y + Math.sin(angle) * far * 0.75,
      Math.sin(t / 130 + i) * 0.3,
      1.15 * (1 - eat * 0.6),
      () => DISHES[i % 4](g),
    );
  });
  hearts(g, me, t, 820, 6, 600);
  if (s.count) {
    hurtBy(g, me, t, 1150, 4, "255,120,60");
    word(g, s, s.words.ouch, { x: me.x, y: me.y - 110 }, 60, t, 1150, 1480);
  } else word(g, s, s.words.yum, { x: me.x, y: me.y - 120 }, 56, t, 900, 1400);
};

const train = (g, s, t) => {
  const { me } = s;
  const goal = s.to || me;
  const gone = goal.x < me.x ? -1 : 1;
  const angle = Math.atan2(goal.y - me.y, goal.x - me.x);
  dim(g, s, 0.45 * gate(t, 0, 200, 1400, 1750), [me, goal]);
  const on = gate(t, 40, 220, 1400, 1650);
  const far = Math.hypot(goal.x - me.x, goal.y - me.y);
  layer(g, on, () =>
    place(g, me.x, me.y, angle, 1, () => {
      const grow = easeOut(seg(t, 40, 420));
      for (let x = -260; x < (far + 520) * grow - 260; x += 26) {
        g.fillStyle = "#6b4a2c";
        g.fillRect(x, -24, 11, 56);
      }
      [-15, 21].forEach((y) => {
        g.fillStyle = "#20242b";
        g.fillRect(-260, y - 2, (far + 520) * grow, 8);
        g.fillStyle = "#cbd4dd";
        g.fillRect(-260, y, (far + 520) * grow, 4);
      });
    }),
  );
  const ride = t < 1080 ? easeBoth(seg(t, 380, 1080)) : 1;
  const lead =
    mix(0, far, ride) +
    620 * easeIn(seg(t, 1080, 1480)) -
    340 * (1 - easeOut(seg(t, 140, 400)));
  place(g, me.x, me.y, angle, 1, () => {
    g.scale(1, gone);
    layer(g, gate(t, 140, 240, 1300, 1480), () =>
      many(3, (i) => {
        const x = lead - i * 148;
        place(g, x, 0, 0, 1, () => {
          box(g, -68, -46, 136, 82, i ? 10 : 22);
          paintShape(g, "#d7dee6", 5);
          g.fillStyle = "#c81e26";
          g.fillRect(-66, 6, 132, 11);
          many(3, (j) => {
            box(g, -56 + j * 40, -34, 30, 28, 5);
            paintShape(g, "#ffe9a8", 3.5);
          });
          [-38, 38].forEach((w) => disc(g, w, 38, 11, "#2a2f37", 4));
          if (!i) disc(g, 64, 16, 8, "#fff3b0", 3);
        });
      }),
    );
  });
  const seat = {
    x: me.x + Math.cos(angle) * far * ride,
    y: me.y + Math.sin(angle) * far * ride,
  };
  const inside = gate(t, 360, 430, 1060, 1120);
  if (t < 1600)
    portrait(
      g,
      me,
      seat.x,
      seat.y - 34 * inside,
      mix(1, 0.85, inside),
      0,
      1 - seg(t, 1400, 1600),
    );
  many(8, (i) => {
    const k = ((t - 380) / 500 + i / 8) % 1;
    if (t < 380 || t > 1150) return;
    puff(
      g,
      seat.x - Math.cos(angle) * (90 + 260 * k),
      seat.y - Math.sin(angle) * (90 + 260 * k) - 40 - 30 * k,
      20 + 34 * k,
      "220,224,230",
      (1 - k) * 0.6,
    );
  });
  shock(g, goal.x, goal.y, seg(t, 1080, 1500), 120, "255,232,150", 10);
};

const cupcake = (g, s, t) => {
  const at = stage(s, { x: s.me.x, y: s.me.y - 10 }, 220, 220);
  dim(g, s, 0.5 * gate(t, 0, 200, 1400, 1750), []);
  many(26, (i) => {
    const angle = (i / 26) * TAU + t / 1500;
    layer(g, gate(t, 80, 350, 1150, 1450) * 0.5, () => {
      g.beginPath();
      for (let r = 60; r < 330; r += 18) {
        g.lineTo(
          at.x + Math.cos(angle + r / 260) * r,
          at.y + Math.sin(angle + r / 260) * r,
        );
      }
      g.strokeStyle = i % 2 ? "#b94dff" : "#ff7ac2";
      g.lineWidth = 11;
      g.stroke();
    });
  });
  const beatIt = 1 + 0.07 * Math.sin(t / 55);
  const boom = seg(t, 1180, 1600);
  if (boom <= 0) {
    place(
      g,
      at.x,
      at.y + 30,
      Math.sin(t / 110) * 0.09,
      easeBack(seg(t, 60, 480)) * 1.75 * beatIt,
      () => {
        shape(
          g,
          [
            [-40, 0],
            [40, 0],
            [28, 50],
            [-28, 50],
          ],
          "#7a4a2a",
          4,
        );
        g.strokeStyle = "rgba(0,0,0,0.35)";
        g.lineWidth = 3;
        many(5, (i) => {
          g.beginPath();
          g.moveTo(-28 + i * 14, 2);
          g.lineTo(-20 + i * 10, 48);
          g.stroke();
        });
        [
          [0, 45, 17],
          [-18, 32, 14],
          [-34, 18, 11],
        ].forEach(([y, wide, high]) => {
          g.beginPath();
          g.ellipse(0, y, wide, high, 0, 0, TAU);
          paintShape(g, "#ff9ccd", 4);
        });
        disc(g, 0, -52, 9, "#e2262c", 3.5);
        many(10, (i) =>
          place(g, (rnd(i) - 0.5) * 56, -4 - 32 * rnd(i + 10), i, 1, () => {
            g.fillStyle = BRIGHT[i % BRIGHT.length];
            g.fillRect(-5, -1.8, 10, 3.6);
          }),
        );
      },
    );
  } else {
    many(46, (i) => {
      const angle = TAU * rnd(i);
      const far = (90 + 260 * rnd(i + 50)) * easeOut(boom);
      place(
        g,
        at.x + Math.cos(angle) * far,
        at.y + Math.sin(angle) * far + 130 * boom * boom,
        i + boom * 9,
        1.7,
        () =>
          layer(g, 1 - boom ** 2, () => {
            g.fillStyle = BRIGHT[i % BRIGHT.length];
            g.fillRect(-6, -2.4, 12, 4.8);
          }),
      );
    });
    shock(g, at.x, at.y, boom, 260, "255,160,210", 20);
  }
  const talk = easeBack(seg(t, 480, 700));
  if (t > 480) {
    const spot = stage(s, { x: at.x + 110, y: at.y - 130 }, 190, 80);
    bubble(g, spot.x, spot.y, s.words.eat, 46, talk * beatIt, {
      alpha: 1 - seg(t, 1250, 1450),
      turn: 0.06,
    });
  }
};
const BRIGHT = [
  "#ffe04a",
  "#4fd6ff",
  "#7bea6a",
  "#ff5f8f",
  "#ffffff",
  "#b98bff",
];

const sweet = (g, s, t) => {
  const { me } = s;
  const goal = s.to || me;
  const gold = "255,221,51";
  dim(g, s, 0.4 * gate(t, 0, 150, 950, 1250), [me, goal]);
  const fly = easeBoth(seg(t, 160, 760));
  const far = Math.hypot(goal.x - me.x, goal.y - me.y);
  const route = bend(me, goal, 80 + far * 0.2);
  many(20, (i) => {
    const part = i / 20;
    if (part > fly) return;
    const at = route(part);
    const age = seg(t, 200 + part * 560, 900 + part * 250);
    star(
      g,
      at.x + (rnd(i) - 0.5) * 24,
      at.y + (rnd(i + 9) - 0.5) * 24,
      22 * (1 - age),
      gold,
      1 - age,
      i,
    );
    glow(g, at.x, at.y, 34, gold, (1 - age) * 0.6);
  });
  const on = gate(t, 100, 300, 950, 1200);
  layer(g, on * 0.6, () => disc(g, goal.x, goal.y, s.radius, "#ffdd33", 0));
  ring(
    g,
    goal.x,
    goal.y,
    s.radius + 8 * Math.abs(Math.sin(t / 110)),
    gold,
    7,
    on,
  );
  const spot = route(fly);
  const squash = t > 760 ? 1 + 0.25 * Math.sin(seg(t, 760, 960) * Math.PI) : 1;
  place(g, spot.x, spot.y, 0, 1, () => {
    g.scale(squash, 2 - squash);
    portrait(
      g,
      me,
      0,
      0,
      1 + 0.35 * Math.sin(fly * Math.PI),
      fly * TAU * (goal.x < me.x ? -1 : 1),
      1 - seg(t, 1080, 1250),
    );
  });
  shock(g, goal.x, goal.y, seg(t, 760, 1180), 150, gold, 16);
  sparks(g, goal.x, goal.y, seg(t, 760, 1200), {
    count: 18,
    reach: 150,
    seed: 3,
    color: gold,
  });
  word(g, s, s.words.sweet, { x: goal.x, y: goal.y - 105 }, 52, t, 720, 1020);
};

const trash = (g, s, t) => {
  const { me } = s;
  const at = stage(s, { x: me.x, y: me.y + 10 }, 200, 230);
  dim(g, s, 0.45 * gate(t, 0, 200, 1500, 1850), [me]);
  const show = easeBack(seg(t, 40, 320));
  const out = seg(t, 1500, 1720);
  const rattle = gate(t, 320, 360, 520, 600) * Math.sin(t / 14) * 0.07;
  const lid = easeOut(seg(t, 560, 780)) * (1 - easeIn(seg(t, 1250, 1420)));
  const body = () => {
    shape(
      g,
      [
        [-52, -50],
        [52, -50],
        [43, 62],
        [-43, 62],
      ],
      "#8d99a5",
      5.5,
    );
    g.strokeStyle = "#5d6874";
    g.lineWidth = 6;
    many(4, (i) => {
      g.beginPath();
      g.moveTo(-32 + i * 21, -40);
      g.lineTo(-27 + i * 18, 54);
      g.stroke();
    });
  };
  const count = Math.min(5, s.count || 5);
  many(count, (i) => {
    const start = 620 + i * 90;
    const k = seg(t, start, start + 620);
    if (k <= 0 || k >= 1) return;
    const rest = { x: me.x + (i - (count - 1) / 2) * 12, y: me.y };
    const top = {
      x: at.x + (i - (count - 1) / 2) * 110,
      y: at.y - 230,
    };
    const a = between({ x: at.x, y: at.y - 40 }, top, easeOut(clamp(k * 2)));
    const b = between(top, rest, easeIn(clamp(k * 2 - 1)));
    const spot = k < 0.5 ? a : b;
    card(g, spot.x, spot.y, 74 * (1 - 0.35 * seg(k, 0.6, 1)), {
      turn: k * 9 + i,
      color: RED,
      alpha: Math.min(1, k * 8) * (1 - seg(k, 0.9, 1)),
    });
  });
  layer(g, 1 - out, () =>
    place(g, at.x, at.y + 34, rattle, show * 1.25, () => {
      const peek = easeBack(seg(t, 620, 860));
      if (t > 600)
        portrait(g, me, 0, -24 - 52 * peek, 1.05, Math.sin(t / 110) * 0.16, 1);
      body();
      place(g, 0 + 46 * lid, -56 - 120 * lid, lid * 1.1, 1, () => {
        box(g, -59, -8, 118, 16, 7);
        paintShape(g, "#aab5c0", 5);
        g.beginPath();
        g.arc(0, -10, 13, Math.PI, 0);
        g.strokeStyle = INK;
        g.lineWidth = 8;
        g.stroke();
      });
    }),
  );
  many(5, (i) => {
    const angle = t / 190 + i * 1.7;
    layer(g, gate(t, 350, 600, 1300, 1600), () =>
      disc(
        g,
        at.x + Math.cos(angle) * 96,
        at.y - 60 + Math.sin(angle * 1.7) * 44,
        4,
        "#2b2b22",
        0,
      ),
    );
  });
  hearts(g, me, t, 1150, 5, 560);
};

const swoon = (g, s, t) => {
  const { me } = s;
  dim(g, s, 0.4 * gate(t, 0, 200, 1500, 1800), [me]);
  const sway = Math.sin(seg(t, 0, 420) * 14) * 0.22 * (1 - seg(t, 340, 420));
  const fall = easeIn(seg(t, 420, 640));
  const bounce = Math.sin(seg(t, 640, 800) * Math.PI) * 0.14;
  const rise = easeBack(seg(t, 1280, 1560));
  const tip = sway + (fall * 1.57 - bounce) * (1 - rise);
  const lie = Math.max(0, Math.min(1, fall * (1 - rise)));
  const hop = Math.sin(seg(t, 1280, 1500) * Math.PI) * 46;
  const base = { x: me.x, y: me.y + me.r };
  layer(g, 1 - seg(t, 1700, 1850), () => {
    g.fillStyle = "rgba(0,0,0,0.4)";
    g.beginPath();
    g.ellipse(me.x + 28 * lie, base.y + 4, 40, 11, 0, 0, TAU);
    g.fill();
    place(g, base.x - 4 * lie, base.y - hop, tip, 1, () =>
      portrait(g, me, 0, -me.r * (1 - lie * 0.1), 1, 0, 1),
    );
  });
  smoke(
    g,
    { x: base.x + 36, y: base.y },
    seg(t, 620, 1050),
    "206,198,186",
    80,
    7,
    10,
  );
  const head = { x: me.x + 40 * lie, y: me.y + 18 * lie };
  dizzy(g, head, t, gate(t, 680, 800, 1200, 1320), 50);
  word(g, s, s.words.faint, { x: me.x, y: me.y - 112 }, 58, t, 460, 1080, {
    burst: null,
    ink: "#bfe8ff",
  });
  hearts(g, me, t, 1200, 7, 560);
  shock(g, me.x, me.y, seg(t, 1340, 1750), 130, "255,120,140", 12);
};

const fish = (g, flap) => {
  g.beginPath();
  g.moveTo(-40, 0);
  g.lineTo(-76, -26 + flap * 12);
  g.lineTo(-66, flap * 8);
  g.lineTo(-76, 26 + flap * 12);
  g.closePath();
  paintShape(g, "#2f7f9e", 4.5);
  g.beginPath();
  g.moveTo(-48, 0);
  g.quadraticCurveTo(0, -44, 58, -4);
  g.lineTo(48, 4);
  g.quadraticCurveTo(0, 42, -48, 0);
  const skin = g.createLinearGradient(0, -28, 0, 28);
  skin.addColorStop(0, "#2c86a8");
  skin.addColorStop(0.5, "#8fd8e8");
  skin.addColorStop(1, "#f4fbfb");
  paintShape(g, skin, 5);
  g.strokeStyle = "#174f66";
  g.lineWidth = 4;
  many(5, (i) => {
    g.beginPath();
    g.moveTo(-28 + i * 12, -19 - (i % 2) * 2);
    g.quadraticCurveTo(-22 + i * 12, -10, -28 + i * 12, -3);
    g.stroke();
  });
  disc(g, 36, -7, 7, "#fff", 3);
  disc(g, 38, -7, 3, INK, 0);
};

const mackerel = (g, s, t) => {
  const { me, target } = s;
  const blue = "110,205,255";
  const side = target.x < me.x ? -1 : 1;
  dim(g, s, 0.45 * gate(t, 0, 200, 1450, 1800), [me, target]);
  const splash = (at, start, seed) => {
    const k = seg(t, start, start + 560);
    if (k <= 0 || k >= 1) return;
    many(18, (i) => {
      const angle = -Math.PI * (0.12 + 0.76 * rnd(i + seed));
      const far = 150 * (0.4 + 0.7 * rnd(i + seed * 3)) * k;
      const x = at.x + Math.cos(angle) * far;
      const y = at.y + Math.sin(angle) * far * 1.2 + 190 * k * k;
      puff(g, x, y, 15 * (1 - k * 0.6), i % 2 ? blue : "236,250,255", 1 - k);
    });
    ring(g, at.x, at.y + 14, 110 * easeOut(k), blue, 8 * (1 - k), 1 - k, 0.4);
  };
  splash(me, 120, 2);
  const fly = seg(t, 160, 760);
  const route = bend(me, { x: target.x, y: target.y - 8 }, 190);
  const spot = route(fly);
  const next = route(Math.min(1, fly + 0.02));
  const air = Math.atan2(next.y - spot.y, next.x - spot.x);
  const slap = fly >= 1;
  const hopK = ((t - 760) % 230) / 230;
  const left = 1 - seg(t, 760, 1350);
  const y = slap ? spot.y - Math.sin(hopK * Math.PI) * 40 * left : spot.y;
  layer(g, gate(t, 140, 200, 1420, 1700), () =>
    place(
      g,
      spot.x,
      y,
      slap ? Math.sin(t / 45) * 0.45 * left : air + (side < 0 ? Math.PI : 0),
      1.45,
      () => {
        g.scale(side, 1);
        fish(g, Math.sin(t / 34));
      },
    ),
  );
  splash(target, 760, 5);
  star(g, target.x, target.y, 130 * gate(t, 755, 785, 810, 960), WHITE, 1, 0.2);
  word(
    g,
    s,
    s.words.slap,
    { x: target.x, y: target.y - 112 },
    64,
    t,
    770,
    1250,
    { burst: "#8fe0ff", ink: "#1c4fa0" },
  );
};

const id = (key) => `deadpool/${key}`;

export const deadpoolScenes = {
  [id("regen")]: { ms: 950, hit: 420, quiet: true, draw: regen },
  [id("underrated-super-heroes")]: { ms: 1600, draw: barrage },
  [id("deadpool-merc-for-hire-llc")]: { ms: 1700, hit: 1080, draw: invoice },
  [id("rob-s-pouch-shoe-emporium")]: { ms: 1600, land: 1420, draw: kick },
  [id("klunkin-heads")]: { ms: 1600, hit: 560, draw: bonk },
  [id("xavier-institute-faculty")]: { ms: 1500, draw: badge },
  [id("three-of-hearts")]: { ms: 1750, draw: trio },
  [id("excuse-me-while-i-grow-some-limbs")]: { ms: 1800, draw: limbs },
  [id("wanna-bet")]: { ms: 1750, draw: drinks },
  [id("gaze-of-stone")]: { ms: 1900, hit: 1240, draw: stone },
  [id("exploding-card")]: { ms: 1650, draw: explode },
  [id("cha-ching")]: { ms: 1650, draw: cash },
  [id("super-feint")]: { ms: 1550, draw: dodge(true) },
  [id("feint")]: { ms: 1300, draw: dodge(false) },
  [id("non-retinal-scan-access-to-danger")]: { ms: 1850, draw: access },
  [id("gimme-gimme-chimichanga")]: { ms: 1650, hit: 900, draw: snack },
  [id("i-always-get-the-last-word")]: { ms: 1800, hit: 1100, draw: chatter },
  [id("call-me")]: { ms: 1800, draw: signature },
  [id("and-for-my-next-move")]: { ms: 1550, hit: 350, draw: slash },
  [id("chimichanga-break")]: { ms: 1750, draw: feast },
  [id("i-m-not-wearing-pants")]: { ms: 1700, draw: pants },
  [id("push-to-teleport")]: { ms: 1750, draw: button },
  [id("time-out-time-out-time-out")]: { ms: 1850, draw: pause },
  [id("passwords")]: { ms: 1800, draw: hacked },
  [id("they-have-an-amazing-buffet")]: { ms: 1700, hit: 850, draw: buffet },
  [id("transit-card")]: { ms: 1750, land: 1420, draw: train },
  [id("eat-me")]: { ms: 1750, draw: cupcake },
  [id("sweeet")]: { ms: 1250, land: 1090, draw: sweet },
  [id("dumpster-divin-deadpool")]: { ms: 1850, hit: 1150, draw: trash },
  [id("faint")]: { ms: 1850, hit: 1300, land: 1710, draw: swoon },
  [id("holy-mackerel")]: { ms: 1800, draw: mackerel },
};
