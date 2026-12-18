import {
  GOLD,
  HAND,
  INK,
  PAPER,
  RED,
  art,
  beat,
  burst,
  caption,
  cracks,
  cut,
  dash,
  dots,
  fill,
  focus,
  hole,
  impact,
  many,
  page,
  panel,
  piece,
  sfx,
  shards,
  splat,
  still,
  streaks,
  stroke,
  wash,
} from "./comic.js";
import {
  TAU,
  clamp,
  easeBack,
  easeIn,
  easeOut,
  gate,
  layer,
  mix,
  place,
  portrait,
  rnd,
  seg,
} from "./draw.js";

const FACE = [0.27, 0, 0.48, 0.46];
const EYES = [0.2, 0.08, 0.62, 0.22];
const BODY = [0.06, 0, 0.88, 0.8];
const FOE = [0.08, 0, 0.84, 0.8];
const NEAR = [0.22, 0.02, 0.56, 0.5];

const WHOLE = [
  [3, 5],
  [97, 4],
  [97, 95],
  [3, 96],
];
const DUO = [
  [
    [3, 5],
    [57, 4],
    [43, 96],
    [3, 95],
  ],
  [
    [60.5, 4],
    [97, 5],
    [97, 95],
    [46.5, 96],
  ],
];
const TRIO = [
  [
    [3, 5],
    [41, 4],
    [33, 96],
    [3, 95],
  ],
  [
    [44.5, 4],
    [97, 5],
    [97, 53],
    [40, 47],
  ],
  [
    [39.5, 52.5],
    [97, 58.5],
    [97, 95],
    [36, 96],
  ],
];
const STRIP = [
  [
    [3, 5],
    [97, 8],
    [97, 33],
    [3, 27],
  ],
  [
    [3, 32.5],
    [52, 35.5],
    [44, 96],
    [3, 95],
  ],
  [
    [55.5, 36],
    [97, 38.5],
    [97, 95],
    [47.5, 96],
  ],
];

const px = (s, x, y) => ({ x: (x / 100) * s.width, y: (y / 100) * s.height });
const push = (age, from = 1.3, to = 1.05) =>
  mix(from, to, easeOut(seg(age, 0, 420)));

const eyes = (g, s, t, q, at, options = {}) =>
  panel(
    g,
    s,
    t,
    { q, at, from: options.from || "left", seed: 4 },
    (box, age) => {
      fill(g, box, options.back || RED);
      art(g, s, box, "me", options.crop || EYES, {
        tone: options.tone || "red",
        zoom: push(age, 1.35, 1.08),
      });
      focus(g, box, {
        seed: beat(t),
        inner: 0.4,
        count: 30,
        color: INK,
        y: 0.5,
      });
    },
  );

const victim = (g, s, t, q, at, options = {}) =>
  panel(
    g,
    s,
    t,
    { q, at, from: options.from || "right", seed: 8 },
    (box, age) => {
      fill(g, box, options.back || GOLD);
      art(g, s, box, "foe", options.crop || NEAR, {
        tone: options.tone || "ink",
        zoom: push(age, 1.5, 1.12),
        x: (rnd(beat(t, 42)) - 0.5) * 0.03 * (options.shake ?? 1),
      });
      if (options.lines !== false)
        focus(g, box, {
          seed: beat(t) + 3,
          inner: 0.38,
          color: options.line || INK,
        });
      options.over?.(box, age);
    },
  );

const hit = (g, s, t, start, options = {}) => {
  if (s.target) impact(g, s, s.target, t, start, options);
};

const regen = (g, s, t) => {
  const { me } = s;
  const wide = 33;
  const high = 17;
  const x = clamp((me.x / s.width) * 100, wide / 2 + 2, 98 - wide / 2);
  const up = me.y / s.height > 0.34;
  const y = (me.y / s.height) * 100 + (up ? -22 : 22);
  const out = gate(t, 0, 20, 760, 900);
  layer(g, out, () =>
    panel(
      g,
      s,
      t,
      {
        q: [
          [x - wide / 2, y - high / 2 + 1],
          [x + wide / 2, y - high / 2 - 1],
          [x + wide / 2 - 1, y + high / 2 + 1],
          [x - wide / 2 + 1, y + high / 2 - 1],
        ],
        from: "punch",
      },
      (box, age) => {
        fill(g, box, RED);
        art(g, s, box, "me", EYES, { tone: "red", zoom: push(age, 1.3, 1.1) });
        const line = [
          [box.x + box.w * 0.2, box.y + box.h * 0.98],
          [box.x + box.w * 0.36, box.y + box.h * 0.62],
          [box.x + box.w * 0.46, box.y + box.h * 0.52],
          [box.x + box.w * 0.64, box.y + box.h * 0.06],
        ];
        const heal = seg(age, 220, 620);
        stroke(g, line, 1 - heal, INK, 22, 3);
        many(6, (i) => {
          if (age < 160 + i * 55) return;
          const u = (i + 0.5) / 6;
          const cx = mix(line[0][0], line[3][0], u);
          const cy = mix(line[0][1], line[3][1], u);
          place(g, cx, cy, 0.75, 1, () => {
            g.fillStyle = PAPER;
            g.fillRect(-17, -4.5, 34, 9);
          });
        });
      },
    ),
  );
  many(9, (i) => {
    const k = seg(t, 300 + i * 20, 720 + i * 20);
    if (k <= 0 || k >= 1) return;
    const angle = (i / 9) * TAU;
    const far = mix(120, me.r, easeIn(k));
    splat(
      g,
      me.x + Math.cos(angle) * far,
      me.y + Math.sin(angle) * far,
      13 * (1 - k * 0.5),
      i,
      RED,
    );
  });
};

const barrage = (g, s, t) => {
  const shots = [520, 600, 680, 760, 850, 930, 1010, 1100, 1180];
  page(g, s, t, { out: 1420, way: "zoom" }, () => {
    eyes(g, s, t, STRIP[0], 0);
    panel(g, s, t, { q: STRIP[1], at: 190, from: "left" }, (box, age) => {
      fill(g, box, GOLD);
      const kick = t > 500 && beat(t, 42) % 2 ? 0.035 : 0;
      art(g, s, box, "underrated-super-heroes", [0.2, 0.1, 0.75, 0.46], {
        zoom: push(age, 1.35, 1.1),
        x: -kick,
        y: kick,
      });
      if (t > 500) {
        const flash = beat(t, 42) % 2;
        if (flash) {
          const at = { x: box.x + box.w * 0.82, y: box.y + box.h * 0.2 };
          burst(g, at.x, at.y, 150, beat(t), INK, 11);
          burst(g, at.x, at.y, 120, beat(t) + 1, GOLD, 11);
          burst(g, at.x, at.y, 62, beat(t) + 2, PAPER, 9);
        }
      }
    });
    victim(g, s, t, STRIP[2], 350, {
      over: (box) =>
        shots.forEach((at, i) => {
          if (t < at) return;
          hole(
            g,
            box.x + box.w * (0.15 + 0.72 * rnd(i + 3)),
            box.y + box.h * (0.12 + 0.74 * rnd(i + 21)),
            29,
            i + 2,
          );
        }),
    });
    caption(g, s, s.words.capHero, { ...px(s, 24, 12), t, at: 260 });
    [0, 1, 2].forEach((i) =>
      sfx(g, s, s.words.shot, {
        ...px(s, 38 + i * 17, 88 - i * 19),
        size: 96 + i * 14,
        turn: -0.22 + i * 0.07,
        color: i === 1 ? GOLD : RED,
        t,
        at: 540 + i * 230,
      }),
    );
  });
  hit(g, s, t, 1530, { seed: 4 });
};

const invoice = (g, s, t) => {
  page(g, s, t, { out: 1500, way: "down" }, () => {
    panel(g, s, t, { q: DUO[0], at: 0, from: "top" }, (box, age) => {
      fill(g, box, PAPER);
      art(g, s, box, "deadpool-merc-for-hire-llc", [0.12, 0.02, 0.84, 0.52], {
        zoom: push(age, 1.2, 1.02),
        turn: -0.05,
      });
      const draw = seg(age, 330, 620);
      const cx = box.x + box.w * 0.55;
      const cy = box.y + box.h * 0.6;
      stroke(
        g,
        Array.from({ length: 17 }, (_, i) => [
          cx + Math.cos((i / 15) * TAU - 1) * 180,
          cy + Math.sin((i / 15) * TAU - 1) * 92,
        ]),
        draw,
        RED,
        20,
        6,
      );
    });
    victim(g, s, t, DUO[1], 240, { tone: "red", back: RED });
    caption(g, s, s.words.capInvoice, { ...px(s, 26, 12), t, at: 200 });
    sfx(g, s, s.words.pay, {
      ...px(s, 55, 72),
      size: 178,
      turn: -0.16,
      t,
      at: 780,
    });
    many(3, (i) => {
      const at = px(s, 30 + i * 22, 92 - i * 7);
      if (t > 790) splat(g, at.x, at.y, 34, i + 5, INK);
    });
  });
  hit(g, s, t, 1610, { seed: 9, size: 0.85, color: GOLD });
};

const sole = (g) => {
  const heel = new Path2D();
  heel.ellipse(0, 118, 52, 60, 0, 0, TAU);
  const front = new Path2D();
  front.moveTo(-52, 30);
  front.bezierCurveTo(-96, -60, -74, -190, 6, -192);
  front.bezierCurveTo(84, -190, 82, -60, 50, 30);
  front.closePath();
  [heel, front].forEach((path) => {
    g.save();
    g.fillStyle = INK;
    g.fill(path);
    g.clip(path);
    g.strokeStyle = PAPER;
    g.lineWidth = 11;
    many(16, (i) => {
      g.beginPath();
      g.moveTo(-110, -190 + i * 25);
      g.lineTo(0, -166 + i * 25);
      g.lineTo(110, -190 + i * 25);
      g.stroke();
    });
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = 13;
    g.stroke(path);
  });
};

const kick = (g, s, t) => {
  const { target } = s;
  const goal = s.to || target;
  page(g, s, t, { out: 1080, way: "right" }, () => {
    eyes(g, s, t, TRIO[0], 0, { crop: FACE });
    panel(g, s, t, { q: TRIO[1], at: 170, from: "top" }, (box, age) => {
      fill(g, box, PAPER);
      art(g, s, box, "rob-s-pouch-shoe-emporium", [0.15, 0, 0.82, 0.42], {
        tone: "gold",
        zoom: push(age),
      });
    });
    victim(g, s, t, TRIO[2], 330, {
      over: (box) => {
        const k = seg(t, 600, 690);
        if (k <= 0) return;
        place(g, box.cx, box.cy, 1.25, mix(3.2, 1.25, easeIn(k)), () =>
          sole(g),
        );
      },
    });
    caption(g, s, s.words.capKick, { ...px(s, 70, 13), t, at: 260 });
    sfx(g, s, s.words.kick, {
      ...px(s, 46, 62),
      size: 170,
      turn: -0.13,
      t,
      at: 690,
    });
  });
  if (t < 1180) return;
  dash(g, s, target, target, goal, t, 1200, 1560, {
    spin: goal.x < target.x ? -TAU : TAU,
    lift: 60,
    hold: 1200,
  });
  if (t >= 1560 && t < 1900) portrait(g, target, goal.x, goal.y, 1, 0, 1);
  impact(g, s, target, t, 1190, { seed: 3, size: 0.7 });
  impact(g, s, goal, t, 1560, { seed: 7, size: 0.6, color: GOLD });
};

const bonk = (g, s, t) => {
  const units = s.hurt.length > 1 ? s.hurt : [s.target, s.target];
  const page1 = (g2) => {
    const clash = easeIn(seg(t, 420, 600));
    const back = easeOut(seg(t, 600, 900)) * 0.16;
    units.slice(0, 2).forEach((unit, i) => {
      const side = i ? 1 : -1;
      const slide = side * s.width * (0.2 * (1 - clash) + back * 0.3);
      g2.save();
      g2.translate(slide, 0);
      const view = { ...s, target: unit };
      victim(g2, view, t, i ? MEET[1] : MEET[0], 0, {
        from: i ? "right" : "left",
        tone: i ? "gold" : "ink",
        back: i ? GOLD : RED,
      });
      g2.restore();
    });
  };
  page(g, s, t, { out: 1480, way: "down" }, () => {
    page1(g);
    const mid = px(s, 50, 50);
    if (t > 600) {
      cracks(g, mid.x, mid.y, 420, 5, { color: PAPER, width: 15, count: 10 });
      cracks(g, mid.x, mid.y, 420, 5, { color: INK, width: 8, count: 10 });
      impact(g, s, mid, t, 600, { seed: 2, size: 1.5 });
    }
    caption(g, s, s.words.capBonk, { ...px(s, 22, 12), t, at: 220 });
    sfx(g, s, s.words.bonk, {
      ...px(s, 50, 72),
      size: 205,
      turn: -0.09,
      t,
      at: 620,
    });
  });
  s.hurt
    .slice(1)
    .forEach((unit, i) =>
      impact(g, s, unit, t, 1590 + i * 80, { seed: i + 3, size: 0.8 }),
    );
};
const MEET = [
  [
    [3, 5],
    [52, 4],
    [46, 96],
    [3, 95],
  ],
  [
    [54, 4],
    [97, 5],
    [97, 95],
    [48, 96],
  ],
];

const badge = (g, s, t) => {
  page(g, s, t, { out: 1400, way: "left" }, () => {
    panel(g, s, t, { q: DUO[0], at: 0, from: "left" }, (box, age) => {
      fill(g, box, RED);
      streaks(g, box, { angle: -0.2, seed: beat(t), color: INK, count: 30 });
      art(g, s, box, "xavier-institute-faculty", [0.44, 0.18, 0.54, 0.46], {
        zoom: push(age, 1.4, 1.08),
        tone: "blue",
      });
    });
    victim(g, s, t, DUO[1], 230, {
      back: PAPER,
      over: (box) => {
        const k = seg(t, 560, 760);
        if (k <= 0) return;
        const flat = { x: -70, y: -98, w: 140, h: 196, cx: 0, cy: 0 };
        streaks(g, box, {
          angle: 0.15,
          seed: beat(t, 50),
          color: INK,
          count: k < 1 ? 20 : 0,
        });
        place(
          g,
          mix(box.x - 200, box.cx, easeIn(k)),
          mix(box.y - 60, box.cy, k),
          k < 1 ? t / 40 : 0.42,
          1.5,
          () => {
            g.fillStyle = INK;
            g.fillRect(-80, -106, 172, 226);
            g.save();
            g.beginPath();
            g.rect(-70, -98, 140, 196);
            g.clip();
            art(
              g,
              s,
              flat,
              "xavier-institute-faculty",
              [0.02, 0.01, 0.96, 0.97],
            );
            g.restore();
          },
        );
        if (k >= 1) cracks(g, box.cx, box.cy, 330, 6, { width: 10 });
      },
    });
    caption(g, s, s.words.capBadge, { ...px(s, 25, 12), t, at: 190 });
    sfx(g, s, s.words.thunk, {
      ...px(s, 66, 78),
      size: 150,
      turn: -0.14,
      t,
      at: 770,
    });
  });
  hit(g, s, t, 1510, { seed: 6 });
};

const heartAt = (g, x, y, r, seed, color = RED) => {
  const path = new Path2D();
  path.moveTo(0, 0.86);
  path.bezierCurveTo(-1.45, -0.12, -0.86, -1.2, 0, -0.46);
  path.bezierCurveTo(0.86, -1.2, 1.45, -0.12, 0, 0.86);
  place(g, x, y, (rnd(seed) - 0.5) * 0.4, r, () => {
    g.lineWidth = 0.28;
    g.strokeStyle = INK;
    g.stroke(path);
    g.fillStyle = color;
    g.fill(path);
    g.save();
    g.clip(path);
    g.fillStyle = INK;
    many(7, (i) => {
      g.beginPath();
      g.moveTo(1.2, -0.5 + i * 0.2);
      g.lineTo(0.12 + 0.08 * i, 0.16 + i * 0.16);
      g.lineTo(1.2, -0.42 + i * 0.2);
      g.fill();
    });
    g.restore();
  });
};

const THIRDS = [0, 1, 2].map((i) => [
  [3 + i * 32.2 + (i ? 1.5 : 0), 5],
  [i === 2 ? 97 : 33.5 + i * 32.2, 5],
  [i === 2 ? 97 : 31 + i * 32.2, 95],
  [3 + i * 32.2 - (i ? 1 : 0), 95],
]);

const trio = (g, s, t) => {
  const views = [
    ["me", FACE, "red", RED],
    ["three-of-hearts", [0.26, 0.17, 0.5, 0.36], "ink", PAPER],
    ["foe", NEAR, "pink", "#e03c84"],
  ];
  page(g, s, t, { out: 1500, way: "up" }, () => {
    views.forEach(([name, crop, tone, back], i) =>
      panel(
        g,
        s,
        t,
        {
          q: THIRDS[i],
          at: i * 130,
          from: i % 2 ? "bottom" : "top",
          seed: i + 2,
        },
        (box, age) => {
          fill(g, box, back);
          art(g, s, box, name, crop, { tone, zoom: push(age, 1.4, 1.1) });
          const at = 560 + i * 170;
          if (t < at) return;
          focus(g, box, { seed: beat(t) + i, inner: 0.42, count: 30 });
          const k = easeBack(seg(t, at, at + 140));
          heartAt(g, box.cx, box.cy, 118 * k, i + 3);
        },
      ),
    );
    caption(g, s, s.words.capHearts, { ...px(s, 20, 13), t, at: 330 });
    [0, 1, 2].forEach((i) =>
      sfx(g, s, s.words.shot, {
        ...px(s, 17 + i * 33, 85 - (i % 2) * 10),
        size: 92,
        turn: -0.12 + i * 0.08,
        color: GOLD,
        t,
        at: 575 + i * 170,
      }),
    );
  });
  gain(g, s, t, 1580);
};

const gain = (g, s, t, start, count = 1) => {
  const { me } = s;
  const up = me.y > 190 ? -1 : 1;
  const k = seg(t, start, start + 130);
  if (k <= 0) return;
  const off = seg(t, s.ms - 170, s.ms - 20);
  many(count, (i) =>
    layer(g, 1 - off, () =>
      place(
        g,
        me.x + (i - (count - 1) / 2) * 66,
        me.y + up * 104 - (1 - easeOut(k)) * 180,
        (i - (count - 1) / 2) * 0.16 - 0.06,
        1,
        () => {
          g.fillStyle = INK;
          g.fillRect(-30, -46, 78, 108);
          g.fillStyle = PAPER;
          g.fillRect(-38, -54, 76, 106);
          g.strokeStyle = INK;
          g.lineWidth = 6;
          g.strokeRect(-38, -54, 76, 106);
          g.fillStyle = RED;
          g.fillRect(-29, -45, 58, 88);
          const box = { x: -29, y: -45, w: 58, h: 88, cx: 0, cy: 0 };
          dots(g, box, INK, { step: 10, angle: 1, from: 0.1 });
        },
      ),
    ),
  );
  if (t < start + 420) {
    many(12, (i) => {
      const angle = (i / 12) * TAU;
      const near = 78 + 50 * seg(t, start, start + 420);
      cut(
        g,
        {
          x: me.x + Math.cos(angle) * near,
          y: me.y + up * 104 + Math.sin(angle) * near,
        },
        {
          x: me.x + Math.cos(angle) * (near + 44),
          y: me.y + up * 104 + Math.sin(angle) * (near + 44),
        },
        1,
        { width: 5, rim: PAPER },
      );
    });
  }
};

const limbs = (g, s, t) => {
  const bits = [
    [[0.36, 0.36, 0.27, 0.22], 17, 34],
    [[0.57, 0.17, 0.3, 0.2], 46, 26],
    [[0.68, 0.33, 0.24, 0.2], 78, 34],
    [[0.24, 0.55, 0.5, 0.21], 34, 74],
    [[0.66, 0.68, 0.27, 0.24], 77, 73],
  ];
  page(g, s, t, { out: 1560, way: "zoom" }, () => {
    panel(g, s, t, { q: WHOLE, at: 0, from: "punch" }, (box) => {
      fill(g, box, "#8e1016");
      dots(g, box, INK, { step: 24, from: 0.15 });
      focus(g, box, { seed: beat(t), inner: 0.3, count: 40 });
    });
    bits.forEach(([crop, x, y], i) => {
      const start = 180 + i * 130;
      const at = px(s, x, y);
      const size = s.width * (i === 3 ? 0.42 : 0.27);
      const high = (size * crop[3] * 348) / (crop[2] * 249);
      if (t < start) return;
      const k = easeBack(seg(t, start, start + 150));
      place(g, at.x, at.y, (rnd(i + 2) - 0.5) * 0.4, k, () => {
        const box = {
          x: -size / 2,
          y: -high / 2,
          w: size,
          h: high,
          cx: 0,
          cy: 0,
        };
        g.fillStyle = INK;
        g.fillRect(box.x + 12, box.y + 14, box.w, box.h);
        g.fillStyle = PAPER;
        g.fillRect(box.x - 11, box.y - 11, box.w + 22, box.h + 22);
        g.save();
        g.beginPath();
        g.rect(box.x, box.y, box.w, box.h);
        g.clip();
        art(g, s, box, "excuse-me-while-i-grow-some-limbs", crop, {
          zoom: 1.03,
        });
        g.restore();
        g.strokeStyle = INK;
        g.lineWidth = 8;
        g.strokeRect(box.x, box.y, box.w, box.h);
      });
      if (t < start + 260)
        splat(g, at.x, at.y + high / 2, 50, i + 4, "#5c080c");
    });
    caption(g, s, s.words.capLimbs, { ...px(s, 24, 11), t, at: 230 });
    sfx(g, s, s.words.snap, {
      ...px(s, 55, 52),
      size: 190,
      turn: -0.12,
      color: GOLD,
      t,
      at: 880,
    });
  });
  const { target } = s;
  if (target && t > 1640) {
    const count = s.count || 1;
    many(count, (i) => {
      const at = 1660 + i * 90;
      impact(
        g,
        s,
        { x: target.x + (i - (count - 1) / 2) * 60, y: target.y - 10 },
        t,
        at,
        {
          seed: i + 5,
          size: 0.55,
        },
      );
    });
  }
};

const drinks = (g, s, t) => {
  page(g, s, t, { out: 1620, way: "down" }, () => {
    panel(g, s, t, { q: STRIP[0], at: 0, from: "right" }, (box, age) => {
      fill(g, box, PAPER);
      art(g, s, box, "wanna-bet", [0.2, 0.06, 0.78, 0.3], {
        tone: "green",
        zoom: push(age),
      });
    });
    eyes(g, s, t, STRIP[1], 190, { crop: FACE });
    victim(g, s, t, STRIP[2], 340, {
      tone: "blue",
      back: "#1e68a4",
      crop: FOE,
    });
    const mid = px(s, 50, 63);
    const k = easeIn(seg(t, 640, 800));
    if (k > 0)
      place(g, mid.x, mid.y, -0.13, mix(2.6, 1, k), () => {
        const size = s.width * 0.4;
        const box = {
          x: -size / 2,
          y: -size * 0.24,
          w: size,
          h: size * 0.48,
          cx: 0,
          cy: 0,
        };
        g.fillStyle = INK;
        g.fillRect(box.x + 14, box.y + 18, box.w, box.h);
        g.save();
        g.beginPath();
        g.rect(box.x, box.y, box.w, box.h);
        g.clip();
        art(g, s, box, "wanna-bet", [0.16, 0.05, 0.8, 0.34], { zoom: 1.05 });
        g.restore();
        g.strokeStyle = INK;
        g.lineWidth = 11;
        g.strokeRect(box.x, box.y, box.w, box.h);
      });
    if (t > 800 && t < 1050) impactRing(g, mid, t, 800);
    caption(g, s, s.words.capBet, { ...px(s, 25, 31), t, at: 420 });
    sfx(g, s, s.words.bet, {
      ...px(s, 50, 84),
      size: 138,
      turn: -0.06,
      color: GOLD,
      t,
      at: 840,
    });
  });
};

const impactRing = (g, at, t, start) =>
  many(18, (i) => {
    const angle = (i / 18) * TAU + rnd(i);
    const near = 260 + 160 * seg(t, start, start + 250);
    cut(
      g,
      {
        x: at.x + Math.cos(angle) * near,
        y: at.y + Math.sin(angle) * near * 0.7,
      },
      {
        x: at.x + Math.cos(angle) * (near + 90),
        y: at.y + Math.sin(angle) * (near + 90) * 0.7,
      },
      1,
      { width: 11, rim: PAPER },
    );
  });

const GRID = (seed, cols = 4, rows = 3) => {
  const at = (c, r) => [
    (c / cols) * 100 + (c && c < cols ? (rnd(seed + c * 7 + r) - 0.5) * 15 : 0),
    (r / rows) * 100 +
      (r && r < rows ? (rnd(seed + c * 5 + r * 3) - 0.5) * 18 : 0),
  ];
  return Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return [at(c, r), at(c + 1, r), at(c + 1, r + 1), at(c, r + 1)];
  });
};

const stone = (g, s, t) => {
  const layout = (g2, time, rock) => {
    panel(g2, s, time, { q: DUO[0], at: 0, from: "left" }, (box, age) => {
      fill(g2, box, "#2e9e3e");
      art(g2, s, box, "gaze-of-stone", [0.24, 0.28, 0.42, 0.36], {
        tone: rock ? "grey" : "green",
        zoom: push(age, 1.5, 1.08),
      });
      focus(g2, box, {
        seed: rock ? 2 : beat(time),
        inner: 0.36,
        x: 0.5,
        y: 0.45,
      });
    });
    victim(g2, { ...s }, time, DUO[1], 260, {
      tone: rock ? "grey" : "ink",
      back: rock ? "#7a7a76" : GOLD,
      shake: rock ? 0 : 1,
    });
  };
  if (t < 820) {
    page(g, s, t, { out: 9e9 }, () => {
      layout(g, t, false);
      caption(g, s, s.words.capStone, { ...px(s, 25, 12), t, at: 190 });
      const ray = gate(t, 520, 560, 780, 830);
      if (ray > 0) {
        const from = px(s, 27, 42);
        const to = px(s, 74, 40);
        [-16, 16].forEach((off) =>
          cut(
            g,
            { x: from.x + off * 3, y: from.y },
            { x: to.x, y: to.y + off },
            ray,
            {
              width: 34,
              rim: "#8dff4a",
            },
          ),
        );
      }
    });
    return;
  }
  wash(g, s, 1 - seg(t, 1500, 1680));
  const rock = still(s, "rock", (g2) => layout(g2, 800, true));
  const fall = seg(t, 1120, 1640);
  if (fall <= 0) {
    const split = seg(t, 860, 1080);
    const jolt = beat(t, 42) % 2 ? 4 : -4;
    g.drawImage(rock, t < 1080 ? jolt : 0, 0, s.width, s.height);
    const at = px(s, 72, 45);
    cracks(g, at.x, at.y, 640 * split, 4, {
      color: PAPER,
      width: 17,
      count: 11,
    });
    cracks(g, at.x, at.y, 640 * split, 4, { color: INK, width: 10, count: 11 });
  } else {
    GRID(3).forEach((points, i) => {
      const lag = rnd(i + 2) * 0.3;
      const k = clamp((fall - lag) / (1 - lag));
      piece(g, s, rock, points, {
        y: s.height * 1.3 * k * k,
        x: (points[0][0] - 45) * 2.4 * k,
        turn: (rnd(i) - 0.5) * 1.6 * k,
      });
    });
  }
  sfx(g, s, s.words.crack, {
    ...px(s, 52, 70),
    size: 190,
    turn: -0.1,
    color: "#b9b8ae",
    t,
    at: 900,
    end: 1400,
  });
  hit(g, s, t, 1600, { seed: 12, size: 1.25, color: "#8f8e86" });
};

const explode = (g, s, t) => {
  const layout = (g2, time) => {
    eyes(g2, s, time, TRIO[0], 0, {
      crop: FACE,
      tone: "violet",
      back: "#7a2cb2",
    });
    panel(g2, s, time, { q: TRIO[1], at: 170, from: "top" }, (box, age) => {
      fill(g2, box, PAPER);
      art(g2, s, box, "exploding-card", [0.18, 0.12, 0.72, 0.36], {
        tone: "violet",
        zoom: push(age, 1.5, 1.08) + 0.5 * seg(time, 560, 760),
      });
      focus(g2, box, {
        seed: beat(time),
        inner: 0.36,
        color: "#e94cff",
        count: 34,
      });
    });
    victim(g2, s, time, TRIO[2], 320, {
      crop: FOE,
      over: (box) => {
        const k = seg(time, 520, 760);
        if (k <= 0) return;
        streaks(g2, box, {
          angle: -0.35,
          color: INK,
          seed: beat(time, 42),
          count: 24,
        });
        place(
          g2,
          mix(box.x - 80, box.cx, k),
          mix(box.y + box.h, box.cy, k),
          time / 45,
          1,
          () => {
            g2.fillStyle = INK;
            g2.fillRect(-58, -82, 124, 174);
            g2.fillStyle = "#e94cff";
            g2.fillRect(-56, -80, 112, 160);
            g2.fillStyle = PAPER;
            g2.fillRect(-44, -68, 88, 136);
            burst(g2, 0, 0, 40, 4, INK, 5);
          },
        );
      },
    });
  };
  if (t < 780) {
    page(g, s, t, { out: 9e9 }, () => {
      layout(g, t);
      caption(g, s, s.words.capCatch, { ...px(s, 71, 13), t, at: 260 });
    });
    return;
  }
  const k = seg(t, 860, 1420);
  wash(g, s, 1 - seg(t, 1250, 1450));
  const shot = still(s, "boom", (g2) => layout(g2, 770));
  if (t < 860) {
    g.fillStyle = PAPER;
    g.fillRect(0, 0, s.width, s.height);
    const at = px(s, 60, 55);
    burst(g, at.x, at.y, 620, 3, INK, 18);
    burst(g, at.x, at.y, 380, 8, "#e94cff", 15);
  } else if (k < 1) {
    GRID(7).forEach((points, i) => {
      const cx = (points[0][0] + points[2][0]) / 2 - 58;
      const cy = (points[0][1] + points[2][1]) / 2 - 55;
      piece(g, s, shot, points, {
        x: cx * 16 * easeOut(k),
        y: cy * 13 * easeOut(k) + 220 * k * k,
        turn: (rnd(i + 3) - 0.5) * 5 * k,
        size: 1 - k * 0.35,
      });
    });
    const at = px(s, 58, 55);
    const r = 430 * (1 - k * 0.5);
    layer(g, 1 - seg(k, 0.6, 1), () => {
      burst(g, at.x, at.y, r * 1.2, beat(t) + 1, INK, 18);
      burst(g, at.x, at.y, r, beat(t) + 2, RED, 18);
      burst(g, at.x, at.y, r * 0.75, beat(t) + 3, GOLD, 15);
    });
  }
  sfx(g, s, s.words.boom, {
    ...px(s, 52, 50),
    size: 290,
    turn: -0.1,
    color: RED,
    t,
    at: 850,
    end: 1480,
  });
  hit(g, s, t, 1580, { seed: 5, size: 1.1, color: "#e94cff" });
};

const cash = (g, s, t) => {
  page(g, s, t, { out: 1400, way: "left" }, () => {
    panel(g, s, t, { q: WHOLE, at: 0, from: "bottom" }, (box, age) => {
      fill(g, box, "#14381f");
      art(g, s, box, "cha-ching", [0.14, 0.02, 0.84, 0.5], {
        tone: "green",
        zoom: push(age, 1.3, 1.05),
        turn: -0.05,
      });
      dots(g, box, INK, { step: 22, angle: 1, from: 0.45 });
    });
    panel(
      g,
      s,
      t,
      {
        q: [
          [60, 10],
          [93, 8],
          [91, 52],
          [57, 49],
        ],
        at: 220,
        from: "right",
        turn: 0.05,
      },
      (box, age) => {
        fill(g, box, RED);
        art(g, s, box, "me", FACE, { tone: "red", zoom: push(age) });
      },
    );
    const k = seg(t, 500, 640);
    if (k > 0)
      cut(g, px(s, -4, 88), px(s, 104, 20), easeOut(k), {
        width: 46,
        rim: GOLD,
      });
    caption(g, s, s.words.capCash, { ...px(s, 27, 13), t, at: 300 });
    sfx(g, s, s.words.cash, {
      ...px(s, 48, 70),
      size: 178,
      turn: -0.12,
      color: GOLD,
      t,
      at: 640,
    });
    many(9, (i) => {
      const at = 660 + i * 30;
      if (t < at) return;
      const spot = px(s, 10 + 82 * rnd(i + 2), 18 + 70 * rnd(i + 30));
      if (spot.y > s.height * 0.52 && spot.y < s.height * 0.86) return;
      sfx(g, s, "$", {
        ...spot,
        size: 84,
        turn: (rnd(i) - 0.5) * 0.8,
        color: "#2e9e3e",
        t,
        at,
      });
    });
  });
  impact(g, s, s.me, t, 1510, { seed: 8, size: 0.8, color: GOLD });
};

const dodge = (loud) => (g, s, t) => {
  const name = loud ? "super-feint" : "feint";
  const crop = loud ? [0.22, 0.06, 0.76, 0.54] : [0.24, 0.05, 0.72, 0.56];
  const out = loud ? 1500 : 1250;
  page(g, s, t, { out, way: loud ? "zoom" : "right" }, () => {
    panel(g, s, t, { q: DUO[0], at: 0, from: "left" }, (box, age) => {
      fill(g, box, loud ? "#2e9e3e" : RED);
      [2, 1, 0].forEach((i) =>
        layer(g, i ? 0.4 : 1, () =>
          art(g, s, box, name, crop, {
            zoom: push(age, 1.3, 1.06),
            x: i * 0.16 * Math.sin(seg(age, 150, 650) * Math.PI),
            tone: i ? "night" : "ink",
          }),
        ),
      );
      streaks(g, box, { seed: beat(t), angle: -0.08, count: 13, color: INK });
    });
    victim(g, s, t, DUO[1], 210, {
      tone: loud ? "gold" : "grey",
      back: PAPER,
      crop: FOE,
    });
    const a = px(s, 55, 14);
    const b = px(s, 93, 84);
    const c = px(s, 92, 12);
    const d = px(s, 50, 88);
    stroke(
      g,
      [
        [a.x, a.y],
        [b.x, b.y],
      ],
      seg(t, 560, 650),
      "#7d070c",
      64,
      2,
    );
    stroke(
      g,
      [
        [a.x, a.y],
        [b.x, b.y],
      ],
      seg(t, 560, 650),
      RED,
      46,
      3,
    );
    stroke(
      g,
      [
        [c.x, c.y],
        [d.x, d.y],
      ],
      seg(t, 680, 770),
      "#7d070c",
      64,
      4,
    );
    stroke(
      g,
      [
        [c.x, c.y],
        [d.x, d.y],
      ],
      seg(t, 680, 770),
      RED,
      46,
      5,
    );
    caption(g, s, loud ? s.words.capSuper : s.words.capFeint, {
      ...px(s, 24, 12),
      t,
      at: 170,
    });
    sfx(g, s, s.words.nope, {
      ...px(s, loud ? 52 : 70, loud ? 62 : 74),
      size: loud ? 250 : 130,
      turn: -0.12,
      color: loud ? GOLD : PAPER,
      edge: loud ? PAPER : RED,
      t,
      at: 790,
    });
  });
};

const access = (g, s, t) => {
  page(g, s, t, { out: 1500, way: "up" }, () => {
    panel(g, s, t, { q: STRIP[0], at: 0, from: "left" }, (box, age) => {
      fill(g, box, "#8f8e86");
      art(
        g,
        s,
        box,
        "non-retinal-scan-access-to-danger",
        [0.18, 0.28, 0.7, 0.36],
        {
          tone: "grey",
          zoom: push(age),
          x: mix(-0.25, 0.25, seg(age, 200, 620)),
        },
      );
      const x = mix(box.x - 60, box.x + box.w + 60, seg(age, 240, 620));
      g.fillStyle = age < 620 ? RED : "#3cff6e";
      g.fillRect(x, box.y, 20, box.h);
    });
    eyes(g, s, t, STRIP[1], 190, { crop: FACE });
    victim(g, s, t, STRIP[2], 340, {
      tone: t > 700 ? "green" : "ink",
      lines: false,
      back: PAPER,
      over: (box) => {
        if (t < 700) return;
        g.strokeStyle = "rgba(60,255,110,0.55)";
        g.lineWidth = 3;
        for (let q = 0; q < box.h; q += 26) {
          g.beginPath();
          g.moveTo(box.x, box.y + q);
          g.lineTo(box.x + box.w, box.y + q);
          g.stroke();
        }
        const y = box.y + box.h * (((t - 700) / 420) % 1);
        g.fillStyle = "#d8ffe0";
        g.fillRect(box.x, y, box.w, 12);
        many(3, (i) => {
          const at = 800 + i * 90;
          if (t < at) return;
          place(
            g,
            box.x + box.w * (0.28 + i * 0.24),
            box.cy + 60,
            (i - 1) * 0.16,
            easeBack(seg(t, at, at + 120)),
            () => {
              g.fillStyle = INK;
              g.fillRect(-48, -70, 112, 156);
              g.fillStyle = "#3cff6e";
              g.fillRect(-54, -76, 108, 152);
              g.fillStyle = INK;
              g.fillRect(-45, -67, 90, 134);
              g.fillStyle = "#3cff6e";
              g.beginPath();
              g.moveTo(-34, 0);
              g.quadraticCurveTo(0, -36, 34, 0);
              g.quadraticCurveTo(0, 36, -34, 0);
              g.fill();
              g.fillStyle = INK;
              g.beginPath();
              g.arc(0, 0, 11, 0, TAU);
              g.fill();
            },
          );
        });
      },
    });
    caption(g, s, s.words.capAccess, { ...px(s, 27, 90), t, at: 420 });
    sfx(g, s, s.words.beep, {
      ...px(s, 75, 22),
      size: 110,
      turn: 0.04,
      color: "#3cff6e",
      edge: INK,
      t,
      at: 640,
    });
  });
};

const snack = (g, s, t) => {
  page(g, s, t, { out: 1420, way: "left" }, () => {
    panel(g, s, t, { q: DUO[0], at: 0, from: "bottom" }, (box, age) => {
      fill(g, box, GOLD);
      art(g, s, box, "gimme-gimme-chimichanga", [0.5, 0.08, 0.46, 0.44], {
        zoom: push(age, 1.3, 1.02),
      });
      many(4, (i) => {
        const at = 330 + i * 100;
        if (t < at) return;
        const x = box.x + box.w * (0.22 + (i % 2) * 0.38);
        const y = box.y + box.h * (0.25 + Math.floor(i / 2) * 0.36);
        const k = easeIn(seg(t, at, at + 70));
        place(g, x, y, i * 0.7, mix(2.4, 1, k), () =>
          burst(g, 0, 0, 84, i + 2, RED, 5),
        );
      });
    });
    panel(g, s, t, { q: DUO[1], at: 240, from: "right" }, (box, age) => {
      fill(g, box, "#2c4a2a");
      art(g, s, box, "dumpster-divin-deadpool", [0.28, 0.18, 0.64, 0.4], {
        zoom: push(age, 1.5, 1.1) + (beat(t, 84) % 2 ? 0.04 : 0),
      });
      focus(g, box, { seed: beat(t), inner: 0.4, color: INK });
    });
    caption(g, s, s.words.capSnack, { ...px(s, 25, 12), t, at: 200 });
    sfx(g, s, s.words.yum, {
      ...px(s, 66, 76),
      size: 180,
      turn: -0.1,
      color: GOLD,
      t,
      at: 760,
    });
  });
  gain(g, s, t, 1500);
};

const feast = (g, s, t) => {
  const bites = [
    [620, 88, 24],
    [800, 80, 64],
    [980, 54, 40],
    [1120, 24, 55],
  ];
  page(g, s, t, { out: 1560, way: "zoom" }, () => {
    panel(g, s, t, { q: WHOLE, at: 0, from: "punch" }, (box, age) => {
      fill(g, box, GOLD);
      focus(g, box, { seed: beat(t), inner: 0.2, color: "#c9820a", count: 34 });
      art(g, s, box, "chimichanga-break", [0.06, 0.08, 0.88, 0.5], {
        zoom: push(age, 1.6, 1.02),
      });
      bites.forEach(([at, x, y], i) => {
        if (t < at) return;
        const spot = px(s, x, y);
        const r = s.width * 0.17;
        g.beginPath();
        many(18, (j) => {
          const angle = (j / 18) * TAU;
          const far =
            r * (j % 2 ? 0.86 : 1.06) * (0.94 + 0.12 * rnd(i * 20 + j));
          g.lineTo(
            spot.x + Math.cos(angle) * far,
            spot.y + Math.sin(angle) * far,
          );
        });
        g.closePath();
        g.fillStyle = INK;
        g.fill();
        g.strokeStyle = PAPER;
        g.lineWidth = 13;
        g.stroke();
        shards(g, spot, seg(t, at, at + 420), i + 4, {
          reach: 260,
          count: 12,
          color: GOLD,
          edge: INK,
        });
      });
    });
    caption(g, s, s.words.capFeast, { ...px(s, 24, 12), t, at: 220 });
    bites.slice(0, 3).forEach(([at], i) =>
      sfx(g, s, s.words.chomp, {
        ...px(s, 30 + i * 18, 78 - i * 22),
        size: 108 + i * 26,
        turn: -0.18 + i * 0.1,
        color: RED,
        t,
        at,
        end: at + (i === 2 ? 700 : 260),
      }),
    );
  });
};

const chatter = (g, s, t) => {
  const tiles = [
    [5, 8, 34, 40],
    [36, 5, 32, 34],
    [66, 9, 30, 42],
    [4, 48, 28, 44],
    [30, 40, 36, 38],
    [63, 50, 33, 42],
    [28, 66, 36, 30],
  ];
  page(g, s, t, { out: 1580, way: "up" }, () => {
    victim(g, s, t, WHOLE, 0, { crop: FOE, tone: "grey", back: PAPER });
    tiles.forEach(([x, y, w, h], i) => {
      panel(
        g,
        s,
        t,
        {
          q: [
            [x, y],
            [x + w, y + 1],
            [x + w - 1, y + h],
            [x + 1, y + h - 1],
          ],
          at: 170 + i * 85,
          from: "punch",
          turn: (rnd(i + 4) - 0.5) * 0.2,
          seed: i + 3,
        },
        (box) => {
          fill(g, box, PAPER);
          art(g, s, box, "i-always-get-the-last-word", [
            (i % 3) * 0.3 + 0.02,
            Math.floor(i / 3) * 0.17 + 0.02,
            0.36,
            0.2,
          ]);
        },
      );
    });
    if (t > 860) {
      wash(g, s, 0.55);
      const at = px(s, 50, 50);
      burst(g, at.x, at.y, 560, beat(t, 84) + 1, INK, 20);
      burst(g, at.x, at.y, 510, beat(t, 84) + 1, GOLD, 20);
    }
    caption(g, s, s.words.capWord, { ...px(s, 22, 10), t, at: 120, end: 860 });
    sfx(g, s, s.words.last, {
      ...px(s, 50, 50),
      size: 270,
      turn: -0.09,
      t,
      at: 870,
    });
  });
  hit(g, s, t, 1690, { seed: 14 });
};

const signature = (g, s, t) => {
  page(g, s, t, { out: 1560, way: "right" }, () => {
    panel(g, s, t, { q: WHOLE, at: 0, from: "right" }, (box, age) => {
      fill(g, box, PAPER);
      art(g, s, box, "call-me", [0.16, 0.28, 0.8, 0.42], {
        zoom: push(age, 1.25, 1.02),
        turn: -0.04,
      });
    });
    victim(
      g,
      s,
      t,
      [
        [62, 46],
        [95, 44],
        [93, 92],
        [59, 90],
      ],
      240,
      { from: "bottom" },
    );
    const at = px(s, 32, 74);
    const k = seg(t, 480, 1000);
    const sign = Array.from({ length: 34 }, (_, i) => {
      const u = i / 33;
      return [
        at.x - 250 + 520 * u + Math.sin(u * 26) * 34,
        at.y + Math.cos(u * 26) * 62 * (1 - u * 0.5) - Math.sin(u * 7) * 22,
      ];
    });
    stroke(g, sign, k, INK, 15, 4);
    stroke(
      g,
      [
        [at.x - 270, at.y + 92],
        [at.x + 290, at.y + 70],
      ],
      seg(t, 1020, 1130),
      RED,
      24,
      7,
    );
    caption(g, s, s.words.capSign, { ...px(s, 24, 12), t, at: 220 });
    sfx(g, s, s.words.scratch, {
      ...px(s, 76, 24),
      size: 112,
      turn: -0.15,
      t,
      at: 560,
    });
  });
};

const slash = (g, s, t) => {
  if (s.mode === "move") {
    page(g, s, t, { out: 1250, way: "left" }, () => {
      panel(g, s, t, { q: WHOLE, at: 0, from: "punch" }, (box, age) => {
        fill(g, box, "#e03c84");
        focus(g, box, {
          seed: beat(t),
          inner: 0.3,
          color: "#f9a8cb",
          count: 30,
        });
        [3, 2, 1, 0].forEach((i) =>
          layer(g, i ? 0.35 : 1, () =>
            art(g, s, box, "and-for-my-next-move", [0.2, 0.06, 0.78, 0.5], {
              zoom: push(age, 1.5, 1.04),
              tone: i ? "pink" : "ink",
              turn: i * 0.12 * Math.sin(age / 190),
              x: i * 0.05,
            }),
          ),
        );
      });
      caption(g, s, s.words.capNext, { ...px(s, 24, 12), t, at: 200 });
      sfx(g, s, s.words.tada, {
        ...px(s, 58, 80),
        size: 190,
        turn: -0.08,
        color: PAPER,
        edge: "#e03c84",
        t,
        at: 520,
      });
    });
    return;
  }
  const layout = (g2, time) => {
    eyes(g2, s, time, STRIP[0], 0);
    panel(g2, s, time, { q: STRIP[1], at: 170, from: "left" }, (box, age) => {
      fill(g2, box, RED);
      art(g2, s, box, "me", BODY, {
        tone: "night",
        zoom: push(age, 1.4, 1.08),
      });
      streaks(g2, box, { angle: 0.6, seed: beat(time), count: 14, color: RED });
    });
    victim(g2, s, time, STRIP[2], 320, {});
  };
  if (t < 720) {
    page(g, s, t, { out: 9e9 }, () => {
      layout(g, t);
      caption(g, s, s.words.capNext, { ...px(s, 25, 13), t, at: 220 });
    });
    return;
  }
  wash(g, s, 1 - seg(t, 1250, 1400));
  const shot = still(s, "cut", (g2) => layout(g2, 700));
  const open = easeIn(seg(t, 900, 1380));
  const parts = [
    [
      [0, 0],
      [100, 0],
      [50, 50],
    ],
    [
      [100, 0],
      [100, 100],
      [50, 50],
    ],
    [
      [100, 100],
      [0, 100],
      [50, 50],
    ],
    [
      [0, 100],
      [0, 0],
      [50, 50],
    ],
  ];
  const moves = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  const gapOne = 10 * seg(t, 800, 840) + 14 * seg(t, 880, 900);
  parts.forEach((points, i) =>
    piece(g, s, shot, points, {
      x: moves[i][0] * (gapOne + open * s.width),
      y: moves[i][1] * (gapOne + open * s.height * 1.1),
      turn: (i % 2 ? 0.12 : -0.12) * open,
    }),
  );
  const fade = t < 1060;
  if (fade) {
    cut(g, px(s, -3, -2), px(s, 103, 102), easeOut(seg(t, 720, 800)), {
      width: 52,
    });
    cut(g, px(s, 103, -2), px(s, -3, 102), easeOut(seg(t, 820, 900)), {
      width: 52,
    });
  }
  sfx(g, s, s.words.slash, {
    ...px(s, 50, 50),
    size: 230,
    turn: -0.12,
    t,
    at: 910,
    end: 1330,
  });
  hit(g, s, t, 1430, { seed: 10, size: 1.1 });
};

const pants = (g, s, t) => {
  page(g, s, t, { out: 1560, way: "down" }, () => {
    panel(g, s, t, { q: DUO[1], at: 170, from: "right" }, (box, age) => {
      fill(g, box, "#1e68a4");
      art(g, s, box, "i-m-not-wearing-pants", [0.3, 0.07, 0.66, 0.5], {
        zoom: push(age, 1.4, 1.05),
      });
    });
    panel(g, s, t, { q: DUO[0], at: 0, from: "left" }, (box, age) => {
      fill(g, box, RED);
      art(g, s, box, "me", [0.14, 0.3, 0.74, 0.7], {
        tone: "red",
        zoom: 1.08,
        y: mix(0.45, -0.02, easeOut(seg(age, 0, 620))),
      });
      const k = seg(t, 640, 720);
      if (k <= 0) return;
      place(
        g,
        box.cx - box.w * 0.1,
        box.cy + box.h * 0.17,
        -0.08,
        mix(2.4, 1, easeIn(k)),
        () => {
          const wide = box.w * 0.74;
          g.fillStyle = INK;
          g.fillRect(-wide / 2, -62, wide, 124);
          g.fillStyle = PAPER;
          g.font = `84px ${'"Dela Gothic One"'}, Impact, sans-serif`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(s.words.censored, 0, 5, wide * 0.84);
        },
      );
    });
    caption(g, s, s.words.capPants, { ...px(s, 25, 12), t, at: 190 });
    sfx(g, s, s.words.oops, {
      ...px(s, 73, 80),
      size: 150,
      turn: -0.1,
      color: GOLD,
      t,
      at: 900,
    });
  });
};

const button = (g, s, t) => {
  const press = gate(t, 520, 590, 640, 760);
  page(g, s, t, { out: 1430, way: "up" }, () => {
    panel(g, s, t, { q: DUO[0], at: 0, from: "bottom" }, (box, age) => {
      fill(g, box, PAPER);
      art(g, s, box, "push-to-teleport", [0.14, 0.2, 0.74, 0.5], {
        zoom: push(age, 1.35, 1.06) * (1 - press * 0.12),
        tone: press > 0.5 ? "red" : "ink",
      });
      if (press > 0)
        focus(g, box, { seed: beat(t, 42), inner: 0.34, count: 40 });
    });
    panel(g, s, t, { q: DUO[1], at: 230, from: "right" }, (box, age) => {
      const gone = t > 760;
      fill(g, box, gone ? PAPER : RED);
      if (!gone) art(g, s, box, "me", BODY, { tone: "red", zoom: push(age) });
      else {
        g.setLineDash([24, 18]);
        g.strokeStyle = INK;
        g.lineWidth = 8;
        g.beginPath();
        g.ellipse(
          box.cx,
          box.cy - box.h * 0.17,
          box.w * 0.15,
          box.h * 0.13,
          0,
          0,
          TAU,
        );
        g.moveTo(box.cx - box.w * 0.3, box.y + box.h);
        g.quadraticCurveTo(box.cx - box.w * 0.28, box.cy, box.cx, box.cy - 10);
        g.quadraticCurveTo(
          box.cx + box.w * 0.28,
          box.cy,
          box.cx + box.w * 0.3,
          box.y + box.h,
        );
        g.stroke();
        g.setLineDash([]);
        const k = seg(t, 760, 1200);
        many(9, (i) => {
          const angle = (i / 9) * TAU;
          const far = 60 + 210 * easeOut(k);
          splat(
            g,
            box.cx + Math.cos(angle) * far,
            box.cy + Math.sin(angle) * far,
            (120 - 80 * k) * (0.7 + 0.5 * rnd(i)),
            i + beat(t),
            i % 3 ? "#7a2cb2" : INK,
          );
        });
      }
    });
    caption(g, s, s.words.capButton, { ...px(s, 25, 12), t, at: 200 });
    sfx(g, s, s.words.poof, {
      ...px(s, 68, 74),
      size: 190,
      turn: -0.12,
      color: "#b25cff",
      t,
      at: 770,
    });
  });
  const k = seg(t, 1540, 1900);
  if (k > 0 && k < 1)
    many(9, (i) => {
      const angle = (i / 9) * TAU;
      const far = 100 * easeOut(k);
      splat(
        g,
        s.me.x + Math.cos(angle) * far,
        s.me.y + Math.sin(angle) * far,
        46 * (1 - k),
        i + beat(t),
        i % 3 ? "#7a2cb2" : INK,
      );
    });
  gain(g, s, t, 1640);
};

const pause = (g, s, t) => {
  page(g, s, t, { out: 1650, way: "up" }, () => {
    const frozen = t > 620;
    const time = frozen ? 620 : t;
    const tone = frozen ? "grey" : "ink";
    panel(g, s, time, { q: TRIO[0], at: 0, from: "left" }, (box, age) => {
      fill(g, box, frozen ? "#8f8e86" : RED);
      art(g, s, box, "me", FACE, {
        tone: frozen ? "grey" : "red",
        zoom: push(age),
      });
      focus(g, box, { seed: beat(time), inner: 0.38 });
    });
    victim(g, s, time, TRIO[1], 130, {
      tone,
      from: "top",
      back: frozen ? "#b5b4aa" : GOLD,
    });
    panel(g, s, time, { q: TRIO[2], at: 260, from: "bottom" }, (box, age) => {
      fill(g, box, frozen ? "#b5b4aa" : GOLD);
      streaks(g, box, { seed: beat(time), angle: -0.2, count: 30 });
      art(g, s, box, "underrated-super-heroes", [0.2, 0.08, 0.75, 0.3], {
        tone,
        zoom: push(age),
      });
    });
    if (frozen) {
      const k = easeOut(seg(t, 640, 800));
      const at = px(s, 50, 48);
      const size = s.height * 0.78;
      place(g, at.x, at.y, -0.06 + (1 - k) * 0.5, mix(2, 1, k), () => {
        const box = {
          x: -size / 2,
          y: -size / 2,
          w: size,
          h: size,
          cx: 0,
          cy: 0,
        };
        g.beginPath();
        g.arc(12, 16, size / 2 + 10, 0, TAU);
        g.fillStyle = INK;
        g.fill();
        g.save();
        g.beginPath();
        g.arc(0, 0, size / 2, 0, TAU);
        g.clip();
        art(g, s, box, "time-out-time-out-time-out", [0.18, 0.18, 0.54, 0.4], {
          zoom: 1.12,
        });
        g.restore();
        g.beginPath();
        g.arc(0, 0, size / 2, 0, TAU);
        g.strokeStyle = PAPER;
        g.lineWidth = 22;
        g.stroke();
        g.strokeStyle = INK;
        g.lineWidth = 10;
        g.stroke();
      });
    }
    caption(g, s, s.words.capTime, { ...px(s, 23, 12), t, at: 700 });
    sfx(g, s, s.words.timeout, {
      ...px(s, 50, 78),
      size: 200,
      turn: -0.07,
      color: "#ff4c9a",
      t,
      at: 900,
    });
  });
};

const hacked = (g, s, t) => {
  const layout = (g2, time) => {
    panel(g2, s, time, { q: DUO[0], at: 0, from: "left" }, (box, age) => {
      fill(g2, box, PAPER);
      art(g2, s, box, "passwords", [0.12, 0.02, 0.84, 0.5], {
        zoom: push(age, 1.25, 1.03),
      });
    });
    panel(g2, s, time, { q: DUO[1], at: 200, from: "right" }, (box, age) => {
      fill(g2, box, RED);
      art(g2, s, box, "me", FACE, { tone: "red", zoom: push(age) });
    });
  };
  if (t < 600) {
    page(g, s, t, { out: 9e9 }, () => {
      layout(g, t);
      caption(g, s, s.words.capHack, { ...px(s, 26, 12), t, at: 180 });
    });
    return;
  }
  page(g, s, t, { out: 1580, way: "zoom" }, () => {
    const shot = still(s, "hack", (g2) => layout(g2, 600));
    const step = beat(t, 120);
    const rows = 22;
    many(rows, (i) => {
      const wild = rnd(step * 9 + i) > 0.55;
      const off = wild ? (rnd(step * 3 + i) - 0.5) * s.width * 0.18 : 0;
      const sy = (shot.height * i) / rows;
      const high = shot.height / rows;
      g.drawImage(
        shot,
        0,
        sy,
        shot.width,
        high,
        off,
        (s.height * i) / rows,
        s.width,
        s.height / rows + 1,
      );
      if (wild && rnd(step + i * 5) > 0.5) {
        g.fillStyle =
          rnd(i + step) > 0.5 ? "rgba(60,255,110,0.6)" : "rgba(255,40,90,0.55)";
        g.fillRect(
          off,
          (s.height * i) / rows,
          s.width * rnd(i * 7 + step),
          s.height / rows,
        );
      }
    });
    g.fillStyle = "rgba(4,20,8,0.42)";
    g.fillRect(0, 0, s.width, s.height);
    g.fillStyle = "#3cff6e";
    g.font = `30px ${HAND}, monospace`;
    g.textAlign = "left";
    g.textBaseline = "top";
    many(Math.min(13, Math.floor((t - 600) / 45)), (i) => {
      g.fillText(
        `> ${"*".repeat(4 + Math.floor(rnd(i) * 9))} ${i % 3 ? "OK" : "FAIL"}`,
        34,
        28 + i * 62,
      );
    });
    const jump = rnd(step) > 0.7 ? 16 : 0;
    sfx(g, s, s.words.hacked, {
      x: s.width / 2 - 12 - jump,
      y: s.height * 0.5,
      size: 208,
      turn: 0,
      color: "#ff285a",
      edge: INK,
      t,
      at: 760,
    });
    sfx(g, s, s.words.hacked, {
      x: s.width / 2 + jump,
      y: s.height * 0.5,
      size: 208,
      turn: 0,
      color: "#3cff6e",
      edge: INK,
      t,
      at: 790,
    });
  });
};

const buffet = (g, s, t) => {
  page(g, s, t, { out: 1420, way: "down" }, () => {
    panel(g, s, t, { q: STRIP[0], at: 0, from: "top" }, (box, age) => {
      fill(g, box, INK);
      art(g, s, box, "they-have-an-amazing-buffet", [0.1, 0.2, 0.86, 0.36], {
        tone: "night",
        zoom: push(age),
      });
    });
    panel(g, s, t, { q: STRIP[1], at: 180, from: "left" }, (box, age) => {
      fill(g, box, "#2c4a2a");
      art(g, s, box, "dumpster-divin-deadpool", [0.2, 0.16, 0.74, 0.42], {
        tone: "gold",
        zoom: push(age),
      });
    });
    eyes(g, s, t, STRIP[2], 330, {
      crop: FACE,
      tone: "night",
      from: "right",
      back: INK,
    });
    const high = easeOut(seg(t, 560, 1000)) * s.height * 0.62;
    if (high > 0)
      [
        [INK, 1.1],
        ["#8e1016", 1],
        [RED, 0.8],
        ["#f07a12", 0.56],
        [GOLD, 0.32],
      ].forEach(([color, part], i) => {
        g.beginPath();
        g.moveTo(-20, s.height + 20);
        many(15, (j) => {
          const x = (j / 14) * s.width;
          const tip = high * part * (0.55 + 0.6 * rnd(j * 3 + beat(t) * 5 + i));
          g.lineTo(x - s.width * 0.035, s.height - tip * 0.35);
          g.quadraticCurveTo(
            x - 8,
            s.height - tip * 0.6,
            x + 12,
            s.height - tip,
          );
          g.quadraticCurveTo(
            x + 18,
            s.height - tip * 0.5,
            x + s.width * 0.035,
            s.height - tip * 0.35,
          );
        });
        g.lineTo(s.width + 20, s.height + 20);
        g.closePath();
        g.fillStyle = color;
        g.fill();
      });
    caption(g, s, s.words.capBuffet, { ...px(s, 25, 12), t, at: 200 });
    sfx(g, s, s.count ? s.words.ouch : s.words.yum, {
      ...px(s, 54, 56),
      size: 200,
      turn: -0.09,
      color: s.count ? PAPER : GOLD,
      edge: RED,
      t,
      at: 830,
    });
  });
  if (s.count) impact(g, s, s.me, t, 1540, { seed: 4, size: 0.9 });
};

const train = (g, s, t) => {
  const goal = s.to || s.me;
  page(g, s, t, { out: 1000, way: "left" }, () => {
    panel(g, s, t, { q: WHOLE, at: 0, from: "right" }, (box) => {
      fill(g, box, INK);
      streaks(g, box, {
        seed: beat(t, 42),
        color: "#3a4450",
        count: 46,
        thick: 16,
      });
      streaks(g, box, {
        seed: beat(t, 42) + 4,
        color: GOLD,
        count: 16,
        thick: 8,
      });
      const run = (t * 2.6) % (s.width * 0.48);
      many(5, (i) => {
        const x = s.width * 0.48 * (i - 1) - run + s.width * 0.48;
        const name = i % 2 ? "me" : "transit-card";
        const crop = i % 2 ? FACE : [0.08, 0.04, 0.6, 0.5];
        const cell = {
          x,
          y: box.y + box.h * 0.2,
          w: s.width * 0.42,
          h: box.h * 0.52,
        };
        cell.cx = cell.x + cell.w / 2;
        cell.cy = cell.y + cell.h / 2;
        g.fillStyle = "#b9c2ca";
        g.fillRect(cell.x - 26, cell.y - 46, cell.w + 52, cell.h + 128);
        g.fillStyle = RED;
        g.fillRect(cell.x - 26, cell.y + cell.h + 28, cell.w + 52, 26);
        g.save();
        g.beginPath();
        g.rect(cell.x, cell.y, cell.w, cell.h);
        g.clip();
        fill(g, cell, GOLD);
        art(g, s, cell, name, crop, {
          tone: i % 2 ? "red" : "ink",
          zoom: 1.05,
        });
        g.restore();
        g.strokeStyle = INK;
        g.lineWidth = 11;
        g.strokeRect(cell.x, cell.y, cell.w, cell.h);
      });
    });
    caption(g, s, s.words.capTrain, { ...px(s, 25, 12), t, at: 180 });
    sfx(g, s, s.words.rumble, {
      ...px(s, 52, 82),
      size: 170,
      turn: -0.04,
      color: GOLD,
      t,
      at: 420,
    });
  });
  if (t < 1180) return;
  dash(g, s, s.me, s.me, goal, t, 1200, 1500, { lift: 10, hold: 1200 });
  if (t >= 1500 && t < 1760) portrait(g, s.me, goal.x, goal.y, 1, 0, 1);
  impact(g, s, goal, t, 1500, { seed: 5, size: 0.75, color: GOLD });
};

const cupcake = (g, s, t) => {
  page(g, s, t, { out: 1580, way: "zoom" }, () => {
    const steps = [0, 260, 480, 700];
    const now = steps.filter((at) => t >= at).length;
    many(now, (i) => {
      const gap = i * 6.5;
      panel(
        g,
        s,
        t,
        {
          q: [
            [3 + gap, 5 + gap],
            [97 - gap, 4 + gap],
            [97 - gap, 95 - gap],
            [3 + gap, 96 - gap],
          ],
          at: steps[i],
          from: "punch",
          turn: (i % 2 ? 1 : -1) * 0.035 * i,
          seed: i + 2,
        },
        (box, age) => {
          fill(g, box, i % 2 ? "#e03c84" : "#7a2cb2");
          art(g, s, box, "eat-me", [0.14, 0.05, 0.82, 0.5], {
            tone: i % 2 ? "pink" : "ink",
            zoom: push(age, 1.6, 1.05) + i * 0.32,
          });
          focus(g, box, {
            seed: beat(t) + i,
            inner: 0.42,
            color: INK,
            count: 34,
          });
        },
      );
    });
    sfx(g, s, s.words.eat, {
      ...px(s, 50, 72),
      size: 210,
      turn: -0.08,
      color: PAPER,
      edge: "#e03c84",
      t,
      at: 860,
    });
  });
};

const sweet = (g, s, t) => {
  const { me } = s;
  const goal = s.to || me;
  page(g, s, t, { out: 470, way: "zoom" }, () => {
    panel(g, s, t, { q: STRIPE, at: 0, from: "left" }, (box, age) => {
      fill(g, box, GOLD);
      art(g, s, box, "sweeet", [0.14, 0.14, 0.82, 0.36], {
        tone: "gold",
        zoom: push(age, 1.4, 1.05),
      });
      focus(g, box, { seed: beat(t), inner: 0.42, count: 34 });
    });
    sfx(g, s, s.words.sweet, {
      ...px(s, 50, 52),
      size: 190,
      turn: -0.09,
      t,
      at: 150,
    });
  });
  if (t < 640) return;
  many(12, (i) => {
    const angle = (i / 12) * TAU + 0.2;
    const k = gate(t, 660, 720, 1100, 1220);
    cut(
      g,
      { x: goal.x + Math.cos(angle) * 150, y: goal.y + Math.sin(angle) * 150 },
      { x: goal.x + Math.cos(angle) * 78, y: goal.y + Math.sin(angle) * 78 },
      k,
      { width: 11, rim: GOLD, color: GOLD },
    );
  });
  dash(g, s, me, me, goal, t, 660, 1010, {
    lift: 150,
    hold: 660,
    spin: goal.x < me.x ? -TAU : TAU,
  });
  if (t >= 1010 && t < 1300) portrait(g, me, goal.x, goal.y, 1, 0, 1);
  impact(g, s, goal, t, 1010, { seed: 3, size: 0.75, color: GOLD });
};
const STRIPE = [
  [0, 24],
  [100, 14],
  [100, 78],
  [0, 88],
];

const trash = (g, s, t) => {
  const count = Math.min(5, s.count || 5);
  page(g, s, t, { out: 1600, way: "up" }, () => {
    panel(g, s, t, { q: WHOLE, at: 0, from: "bottom" }, (box, age) => {
      fill(g, box, "#22381f");
      art(g, s, box, "dumpster-divin-deadpool", [0.12, 0.17, 0.84, 0.42], {
        zoom: push(age, 1.35, 1.04),
      });
      dots(g, box, INK, { step: 24, angle: 1, from: 0.4 });
      focus(g, box, { seed: beat(t), inner: 0.44, count: 36 });
    });
    many(count, (i) => {
      const at = 430 + i * 95;
      const k = easeOut(seg(t, at, at + 170));
      if (k <= 0) return;
      const spot = px(s, 15 + i * 17.5, mix(125, 70 + (i % 2) * 7, k));
      place(g, spot.x, spot.y, (i - 2) * 0.13 + (1 - k) * 2, 1.65, () => {
        g.fillStyle = INK;
        g.fillRect(-36, -52, 86, 118);
        g.fillStyle = PAPER;
        g.fillRect(-43, -60, 86, 120);
        g.fillStyle = RED;
        g.fillRect(-35, -52, 70, 104);
        const box = { x: -35, y: -52, w: 70, h: 104, cx: 0, cy: 0 };
        g.save();
        g.beginPath();
        g.rect(box.x, box.y, box.w, box.h);
        g.clip();
        art(g, s, box, "me", EYES, { tone: "red", zoom: 1.05 });
        g.restore();
      });
      if (t < at + 300)
        splat(
          g,
          spot.x,
          spot.y - 60,
          40 * (1 - seg(t, at, at + 300)),
          i + 3,
          "#4b6b26",
        );
    });
    caption(g, s, s.words.capTrash, { ...px(s, 24, 12), t, at: 220 });
    sfx(g, s, s.words.crash, {
      ...px(s, 56, 32),
      size: 190,
      turn: -0.1,
      color: GOLD,
      t,
      at: 900,
    });
  });
};

const swoon = (g, s, t) => {
  const { me } = s;
  const q = [
    [24, 8],
    [76, 7],
    [76, 92],
    [24, 93],
  ];
  const fall = easeIn(seg(t, 680, 930));
  const bounce = Math.sin(seg(t, 930, 1060) * Math.PI) * 0.09;
  wash(g, s, gate(t, 0, 110, 1420, 1580));
  if (t < 1580) {
    const base = px(s, 76, 92);
    const sway = Math.sin(seg(t, 320, 680) * 13) * 0.055;
    layer(g, 1 - seg(t, 1420, 1560), () => {
      g.translate(base.x, base.y);
      g.rotate(sway + fall * 1.35 - bounce);
      g.scale(1, 1 - fall * 0.25);
      g.translate(-base.x, -base.y);
      panel(g, s, t, { q, at: 0, from: "top" }, (box, age) => {
        fill(g, box, "#f07a12");
        art(g, s, box, "faint", [0.14, 0.04, 0.84, 0.54], {
          zoom: push(age, 1.3, 1.05),
          x: 0.02,
        });
      });
    });
    if (t > 930) {
      const k = seg(t, 930, 1350);
      many(11, (i) =>
        splat(
          g,
          s.width * (0.5 + 0.052 * i) + (i - 5) * 46 * k,
          s.height * 0.93 - 110 * k * rnd(i),
          (66 - 46 * k) * (1 - k * 0.4),
          i + beat(t),
          i % 2 ? PAPER : "#b9ab90",
        ),
      );
      many(9, (i) => {
        const from = px(s, 84 + i * 1.2, 80 - i * 7);
        if (k < 0.6)
          cut(g, from, { x: from.x + 60, y: from.y - 46 }, 1, {
            width: 7,
            rim: PAPER,
          });
      });
    }
    caption(g, s, s.words.capFaint, { ...px(s, 24, 13), t, at: 230 });
    sfx(g, s, s.words.thud, {
      ...px(s, 40, 52),
      size: 240,
      turn: -0.08,
      t,
      at: 945,
      end: 1400,
    });
  }
  if (t < 1480) return;
  const rise = easeBack(seg(t, 1620, 1850));
  const foot = me.y + me.r;
  place(g, me.x, foot, 1.5 * (1 - rise), 1, () =>
    portrait(g, me, 0, -me.r, 1, 0, 1),
  );
  impact(g, s, me, t, 1850, { seed: 6, size: 0.6, color: GOLD });
};

const fishShape = () => {
  const path = new Path2D();
  path.moveTo(-190, 4);
  path.quadraticCurveTo(-60, -104, 110, -58);
  path.quadraticCurveTo(196, -32, 226, 6);
  path.lineTo(190, 14);
  path.lineTo(214, 30);
  path.quadraticCurveTo(120, 84, -20, 74);
  path.quadraticCurveTo(-120, 62, -190, 10);
  path.lineTo(-306, 92);
  path.lineTo(-268, 6);
  path.lineTo(-312, -84);
  path.closePath();
  return path;
};
const fishInk = (g) => {
  const path = fishShape();
  g.lineJoin = "miter";
  g.strokeStyle = PAPER;
  g.lineWidth = 30;
  g.stroke(path);
  g.strokeStyle = INK;
  g.lineWidth = 17;
  g.stroke(path);
  g.fillStyle = "#b9d4da";
  g.fill(path);
  g.save();
  g.clip(path);
  g.fillStyle = "#1f5e7c";
  g.fillRect(-320, -120, 560, 112);
  g.fillStyle = INK;
  many(13, (i) => {
    g.beginPath();
    g.moveTo(-200 + i * 27, -120);
    g.quadraticCurveTo(-170 + i * 27, -40, -196 + i * 27, 6);
    g.quadraticCurveTo(-178 + i * 27, -50, -186 + i * 27, -120);
    g.fill();
  });
  many(22, (i) => {
    g.beginPath();
    g.moveTo(-190 + i * 15, 74);
    g.lineTo(-166 + i * 15, 30 + 16 * rnd(i));
    g.lineTo(-180 + i * 15, 78);
    g.fill();
  });
  many(5, (i) => {
    g.beginPath();
    g.moveTo(-310, -70 + i * 34);
    g.lineTo(-196, -2 + i * 3);
    g.lineTo(-308, -62 + i * 34);
    g.fill();
  });
  g.lineWidth = 8;
  g.strokeStyle = INK;
  g.beginPath();
  g.moveTo(112, -64);
  g.quadraticCurveTo(82, 4, 108, 66);
  g.stroke();
  g.restore();
  g.fillStyle = PAPER;
  g.beginPath();
  g.arc(160, -20, 19, 0, TAU);
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(164, -18, 8, 0, TAU);
  g.fill();
};

const mackerel = (g, s, t) => {
  page(g, s, t, { out: 1480, way: "right" }, () => {
    panel(g, s, t, { q: DUO[0], at: 0, from: "left" }, (box, age) => {
      fill(g, box, "#1e68a4");
      art(g, s, box, "holy-mackerel", [0.26, 0.08, 0.64, 0.48], {
        zoom: push(age, 1.4, 1.06),
      });
    });
    const swing = easeIn(seg(t, 560, 760));
    const after = seg(t, 760, 980);
    victim(g, s, t, DUO[1], 220, {
      back: PAPER,
      over: (box) => {
        if (t > 760) cracks(g, box.cx, box.cy, 260, 3, { width: 9 });
      },
    });
    if (t > 540) {
      const turn = mix(-2.3, 0.12, swing) - Math.sin(after * Math.PI) * 0.22;
      const pivot = px(s, 34, 78);
      if (swing > 0.1 && swing < 1)
        many(6, (i) => {
          g.beginPath();
          g.arc(
            pivot.x,
            pivot.y,
            s.width * (0.22 + i * 0.055),
            turn - 1 + i * 0.05,
            turn - 0.06,
          );
          g.strokeStyle = i % 2 ? PAPER : INK;
          g.lineWidth = 15 - i * 1.6;
          g.stroke();
        });
      place(g, pivot.x, pivot.y, turn - 0.36, s.width / 1000, () => {
        g.translate(330, 0);
        fishInk(g);
      });
    }
    const at = px(s, 73, 44);
    if (t > 760)
      impact(g, s, at, t, 760, { seed: 11, size: 1.25, color: "#57b7e8" });
    shards(g, at, seg(t, 770, 1250), 6, {
      reach: 330,
      count: 18,
      color: "#57b7e8",
      size: 14,
    });
    caption(g, s, s.words.capFish, { ...px(s, 25, 12), t, at: 190 });
    sfx(g, s, s.words.slap, {
      ...px(s, 60, 78),
      size: 210,
      turn: -0.11,
      t,
      at: 780,
    });
  });
  hit(g, s, t, 1590, { seed: 7, color: "#57b7e8" });
};

const id = (key) => `deadpool/${key}`;

export const deadpoolScenes = {
  [id("regen")]: { ms: 950, hit: 420, quiet: true, draw: regen },
  [id("underrated-super-heroes")]: { ms: 2050, draw: barrage },
  [id("deadpool-merc-for-hire-llc")]: { ms: 2100, hit: 1640, draw: invoice },
  [id("rob-s-pouch-shoe-emporium")]: { ms: 2000, land: 1880, draw: kick },
  [id("klunkin-heads")]: { ms: 2150, hit: 1620, draw: bonk },
  [id("xavier-institute-faculty")]: { ms: 2050, draw: badge },
  [id("three-of-hearts")]: { ms: 2150, draw: trio },
  [id("excuse-me-while-i-grow-some-limbs")]: { ms: 2200, draw: limbs },
  [id("wanna-bet")]: { ms: 1850, draw: drinks },
  [id("gaze-of-stone")]: { ms: 2200, hit: 1640, draw: stone },
  [id("exploding-card")]: { ms: 2150, draw: explode },
  [id("cha-ching")]: { ms: 2050, draw: cash },
  [id("super-feint")]: { ms: 1700, draw: dodge(true) },
  [id("feint")]: { ms: 1450, draw: dodge(false) },
  [id("non-retinal-scan-access-to-danger")]: {
    ms: 1700,
    hit: 1450,
    draw: access,
  },
  [id("gimme-gimme-chimichanga")]: {
    ms: 2050,
    hit: 1500,
    uses: ["dumpster-divin-deadpool"],
    draw: snack,
  },
  [id("i-always-get-the-last-word")]: { ms: 2200, hit: 1720, draw: chatter },
  [id("call-me")]: { ms: 1750, draw: signature },
  [id("and-for-my-next-move")]: { ms: 1950, hit: 1460, draw: slash },
  [id("chimichanga-break")]: { ms: 1750, draw: feast },
  [id("i-m-not-wearing-pants")]: { ms: 1750, draw: pants },
  [id("push-to-teleport")]: { ms: 2150, draw: button },
  [id("time-out-time-out-time-out")]: {
    ms: 1850,
    uses: ["underrated-super-heroes"],
    draw: pause,
  },
  [id("passwords")]: { ms: 1780, draw: hacked },
  [id("they-have-an-amazing-buffet")]: {
    ms: 2000,
    hit: 1560,
    uses: ["dumpster-divin-deadpool"],
    draw: buffet,
  },
  [id("transit-card")]: { ms: 2000, land: 1740, draw: train },
  [id("eat-me")]: { ms: 1780, draw: cupcake },
  [id("sweeet")]: { ms: 1500, land: 1280, draw: sweet },
  [id("dumpster-divin-deadpool")]: { ms: 1800, hit: 1600, draw: trash },
  [id("faint")]: { ms: 2300, hit: 1850, land: 2150, draw: swoon },
  [id("holy-mackerel")]: { ms: 2100, draw: mackerel },
};
