import {
  GOLD,
  INK,
  PAPER,
  RED,
  art,
  beat,
  beside,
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
  inset,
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
const FOE = [0.08, 0, 0.84, 0.8];
const NEAR = [0.22, 0.02, 0.56, 0.5];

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
const px = (s, x, y) => ({ x: (x / 100) * s.width, y: (y / 100) * s.height });
const push = (age, from = 1.3, to = 1.05) =>
  mix(from, to, easeOut(seg(age, 0, 420)));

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

const dodge = (g, s, t) => {
  const name = "feint";
  const crop = [0.24, 0.05, 0.72, 0.56];
  const out = 1250;
  page(g, s, t, { out, way: "right" }, () => {
    panel(g, s, t, { q: DUO[0], at: 0, from: "left" }, (box, age) => {
      fill(g, box, RED);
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
      tone: "grey",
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
    caption(g, s, s.words.capFeint, {
      ...px(s, 24, 12),
      t,
      at: 170,
    });
    sfx(g, s, s.words.nope, {
      ...px(s, 70, 74),
      size: 130,
      turn: -0.12,
      color: PAPER,
      edge: RED,
      t,
      at: 790,
    });
  });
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

const tile = (g, s, t, options, name, crop, look = {}) =>
  inset(g, s, t, options, (box, age) => {
    fill(g, box, look.back || RED);
    art(g, s, box, name, crop, {
      tone: look.tone || "ink",
      zoom: push(age, look.from || 1.4, look.to || 1.08),
      turn: look.turn || 0,
      x: look.x || 0,
      y: look.y || 0,
    });
    if (look.lines)
      focus(g, box, { seed: beat(t), inner: 0.42, count: 26, color: INK });
    look.over?.(box, age);
  });
const between = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });
const foeOf = (s) => s.target || s.me;

const barrage = (g, s, t) => {
  const { me } = s;
  const target = foeOf(s);
  const away = target.x < me.x ? "right" : "left";
  tile(
    g,
    s,
    t,
    {
      at: beside(s, me, 205, 290, away),
      w: 205,
      h: 290,
      shape: "slant",
      from: away === "left" ? "left" : "right",
      end: 1300,
    },
    "underrated-super-heroes",
    [0.4, 0.06, 0.46, 0.4],
    { back: GOLD },
  );
  const angle = Math.atan2(target.y - me.y, target.x - me.x);
  many(6, (i) => {
    const at = 380 + i * 140;
    const k = seg(t, at, at + 90);
    const spot = {
      x: target.x + (rnd(i + 3) - 0.5) * 92,
      y: target.y + (rnd(i + 21) - 0.5) * 92,
    };
    const from = {
      x: me.x + Math.cos(angle) * 52,
      y: me.y + Math.sin(angle) * 52,
    };
    if (k > 0 && k < 1) {
      burst(g, from.x, from.y, 74, i + 1, INK, 10);
      burst(g, from.x, from.y, 56, i + 2, GOLD, 10);
      burst(g, from.x, from.y, 28, i + 3, PAPER, 8);
      cut(g, between(from, spot, Math.max(0, k - 0.5)), spot, k, {
        width: 10,
        rim: GOLD,
      });
    }
    if (t > at + 80)
      layer(g, 1 - seg(t, 1380, 1520), () =>
        hole(g, spot.x, spot.y, 15, i + 2),
      );
  });
  [0, 1, 2].forEach((i) => {
    const spot = between(me, target, 0.3 + i * 0.3);
    sfx(g, s, s.words.shot, {
      x: spot.x,
      y: spot.y - 74 - (i % 2) * 46,
      size: 56 + i * 12,
      turn: -0.2 + i * 0.12,
      color: i === 1 ? GOLD : RED,
      t,
      at: 400 + i * 280,
      end: 1250,
    });
  });
};

const invoice = (g, s, t) => {
  const target = foeOf(s);
  const w = 230;
  const full = 290;
  const at = beside(
    s,
    target,
    w,
    full,
    target.x > s.width / 2 ? "left" : "right",
  );
  const h = Math.max(50, full * easeOut(seg(t, 60, 520)));
  tile(
    g,
    s,
    t,
    {
      at: { x: at.x, y: at.y - (full - h) / 2 },
      w,
      h,
      shape: "torn",
      from: "punch",
      end: 1380,
      turn: 0.04,
    },
    "deadpool-merc-for-hire-llc",
    [0.14, 0.01, 0.8, 0.62],
    {
      back: PAPER,
      from: 1,
      to: 1,
      over: (box) =>
        stroke(
          g,
          Array.from({ length: 17 }, (_, i) => [
            box.cx + 20 + Math.cos((i / 15) * TAU - 1) * 82,
            box.cy + 62 + Math.sin((i / 15) * TAU - 1) * 40,
          ]),
          seg(t, 560, 780),
          RED,
          12,
          6,
        ),
    },
  );
  sfx(g, s, s.words.pay, {
    x: at.x,
    y: at.y + 26,
    size: 88,
    turn: -0.2,
    t,
    at: 880,
    end: 1380,
  });
  impact(g, s, target, t, 1080, { seed: 9, size: 0.6, color: GOLD });
};

const kick = (g, s, t) => {
  const target = foeOf(s);
  const goal = s.to || target;
  const k = seg(t, 260, 400);
  if (t < 900) portrait(g, target, target.x, target.y, 1, 0, 1);
  if (t > 120 && t < 900) {
    layer(g, gate(t, 120, 200, 760, 880), () => {
      g.fillStyle = "rgba(0,0,0,0.45)";
      g.beginPath();
      g.ellipse(target.x, target.y + 20, 90 * k + 30, 60 * k + 20, 0, 0, TAU);
      g.fill();
      place(
        g,
        target.x,
        target.y - 330 * (1 - easeIn(k)),
        0.5,
        mix(1.5, 0.62, easeIn(k)),
        () => {
          g.lineJoin = "round";
          sole(g);
        },
      );
    });
  }
  impactLines(g, target, t, 400);
  sfx(g, s, s.words.kick, {
    x: target.x + 40,
    y: target.y + (target.y > 190 ? -140 : 140),
    size: 92,
    turn: -0.14,
    t,
    at: 410,
    end: 1080,
  });
  dash(g, s, target, target, goal, t, 900, 1220, {
    spin: goal.x < target.x ? -TAU : TAU,
    lift: 60,
    hold: 0,
  });
  if (t >= 1220 && t < 1560) portrait(g, target, goal.x, goal.y, 1, 0, 1);
  impact(g, s, goal, t, 1220, { seed: 7, size: 0.5, color: GOLD });
};

const impactLines = (g, at, t, start, near = 100) => {
  if (t < start || t > start + 260) return;
  const k = seg(t, start, start + 260);
  many(14, (i) => {
    const angle = ((i + rnd(i)) / 14) * TAU;
    const a = near + 70 * k;
    const b = a + 60 * (1 - k);
    cut(
      g,
      { x: at.x + Math.cos(angle) * a, y: at.y + Math.sin(angle) * a },
      { x: at.x + Math.cos(angle) * b, y: at.y + Math.sin(angle) * b },
      1,
      { width: 7, rim: PAPER },
    );
  });
};

const bonk = (g, s, t) => {
  const units = s.hurt.length > 1 ? s.hurt : [foeOf(s), foeOf(s)];
  const mid = between(units[0], units[1], 0.5);
  const size = 178;
  const spot = {
    x: clamp(mid.x, size + 30, s.width - size - 30),
    y: clamp(mid.y, size / 2 + 90, s.height - size / 2 - 60),
  };
  const come = easeIn(seg(t, 260, 480));
  const back = easeOut(seg(t, 480, 800));
  units.slice(0, 2).forEach((unit, i) => {
    const side = i ? 1 : -1;
    const gap = mix(190, size * 0.44, come) + back * 34;
    const at = { x: spot.x + side * gap, y: spot.y + back * 12 };
    tile(
      g,
      { ...s, target: unit },
      t,
      {
        at,
        w: size,
        h: size,
        shape: "round",
        end: 1320,
        turn: side * (0.5 * come - 0.3 * back),
        seed: i + 3,
      },
      "foe",
      NEAR,
      { back: i ? GOLD : RED, tone: i ? "gold" : "ink" },
    );
  });
  impact(g, s, spot, t, 480, { seed: 2, size: 0.75 });
  sfx(g, s, s.words.bonk, {
    x: spot.x,
    y: spot.y - size * 0.62,
    size: 104,
    turn: -0.08,
    t,
    at: 500,
    end: 1320,
  });
  s.hurt
    .slice(1)
    .forEach((unit, i) =>
      impact(g, s, unit, t, 1120 + i * 80, { seed: i + 3, size: 0.5 }),
    );
};

const badge = (g, s, t) => {
  const { me } = s;
  const target = foeOf(s);
  const k = seg(t, 360, 660);
  const from = { x: me.x, y: me.y - 40 };
  const at = between(from, target, easeIn(k));
  const run = k > 0 && k < 1;
  const angle = Math.atan2(target.y - from.y, target.x - from.x);
  if (run)
    many(7, (i) => {
      const off = (i - 3) * 19;
      const a = {
        x: at.x - Math.cos(angle) * (130 + 90 * rnd(i)) - Math.sin(angle) * off,
        y: at.y - Math.sin(angle) * (130 + 90 * rnd(i)) + Math.cos(angle) * off,
      };
      cut(
        g,
        a,
        { x: at.x - Math.sin(angle) * off, y: at.y + Math.cos(angle) * off },
        1,
        { width: 7, rim: RED },
      );
    });
  if (k >= 1) {
    layer(g, 1 - seg(t, 1280, 1400), () =>
      cracks(g, target.x, target.y, 135, 6, { color: PAPER, width: 11 }),
    );
    layer(g, 1 - seg(t, 1280, 1400), () =>
      cracks(g, target.x, target.y, 135, 6, { width: 6 }),
    );
  }
  tile(
    g,
    s,
    t,
    {
      at,
      w: 118,
      h: 164,
      shape: "strip",
      from: "bottom",
      turn: run ? t / 34 : k ? 0.32 : -0.06,
      end: 1290,
    },
    "xavier-institute-faculty",
    [0.02, 0.01, 0.96, 0.97],
    { from: 1, to: 1, back: PAPER },
  );
  impactLines(g, target, t, 660, 110);
  sfx(g, s, s.words.thunk, {
    x: target.x + 30,
    y: target.y + (target.y > 200 ? -145 : 145),
    size: 88,
    turn: -0.12,
    t,
    at: 670,
    end: 1290,
  });
};

const trio = (g, s, t) => {
  const { me } = s;
  const w = 122;
  const h = 172;
  const at = beside(s, me, w * 3 + 40, h, "up");
  const looks = [
    ["three-of-hearts", [0.27, 0.17, 0.48, 0.2], PAPER],
    ["three-of-hearts", [0.27, 0.35, 0.48, 0.2], PAPER],
    ["me", FACE, RED],
  ];
  looks.forEach(([name, crop, back], i) => {
    const start = i * 150;
    const shot = 560 + i * 170;
    tile(
      g,
      s,
      t,
      {
        at: {
          x: at.x + (i - 1) * (w + 16),
          y: at.y + Math.abs(i - 1) * 14,
        },
        w,
        h,
        shape: "strip",
        start,
        from: "top",
        turn: (i - 1) * 0.12,
        end: 1240 + i * 40,
        seed: i + 2,
      },
      name,
      crop,
      {
        back,
        tone: name === "me" ? "red" : "ink",
        over: (box) => {
          if (t < shot) return;
          heartAt(
            g,
            box.cx,
            box.cy,
            44 * easeBack(seg(t, shot, shot + 130)),
            i + 3,
          );
        },
      },
    );
    sfx(g, s, s.words.shot, {
      x: at.x + (i - 1) * (w + 16),
      y: at.y + h * 0.42,
      size: 44,
      turn: -0.14 + i * 0.1,
      color: GOLD,
      t,
      at: shot + 10,
      end: 1240,
    });
  });
  gain(g, s, t, 1330);
};

const limbs = (g, s, t) => {
  const { me } = s;
  const target = foeOf(s);
  const bits = [
    [[0.57, 0.17, 0.3, 0.2], -1, -0.62],
    [[0.68, 0.33, 0.24, 0.2], 1, -0.62],
    [[0.66, 0.68, 0.27, 0.24], -1, 0.62],
    [[0.24, 0.55, 0.5, 0.21], 1, 0.62],
  ];
  const cx = clamp(me.x, 250, s.width - 250);
  const cy = clamp(me.y, 190, s.height - 190);
  const grab = easeIn(seg(t, 980, 1180));
  bits.forEach(([crop, dx, dy], i) => {
    const w = i === 3 ? 196 : 136;
    const h = i === 3 ? 112 : 132;
    const home = { x: cx + dx * (w * 0.5 + 62), y: cy + dy * 150 };
    const start = 80 + i * 170;
    const at = between(home, target, grab * 0.86);
    tile(
      g,
      s,
      t,
      {
        at,
        w: w * (1 - grab * 0.4),
        h: h * (1 - grab * 0.4),
        shape: "strip",
        start,
        turn: dx * dy * 0.16 + grab * dx,
        end: 1180,
        seed: i + 4,
      },
      "excuse-me-while-i-grow-some-limbs",
      crop,
      { from: 1.5, to: 1.03 },
    );
    const pop = seg(t, start, start + 220);
    if (pop > 0 && pop < 1)
      splat(
        g,
        mix(me.x, home.x, 0.4),
        mix(me.y, home.y, 0.4),
        34 * (1 - pop * 0.6),
        i + 4,
        "#8e1016",
      );
  });
  sfx(g, s, s.words.snap, {
    x: cx,
    y: cy - 10,
    size: 82,
    turn: -0.1,
    color: GOLD,
    t,
    at: 640,
    end: 960,
  });
  many(s.target ? s.count || 1 : 0, (i) =>
    impact(
      g,
      s,
      { x: target.x + (i - ((s.count || 1) - 1) / 2) * 56, y: target.y },
      t,
      1180 + i * 90,
      { seed: i + 5, size: 0.45 },
    ),
  );
};

const drinks = (g, s, t) => {
  const mid = between(s.me, foeOf(s), 0.5);
  const at = {
    x: clamp(mid.x, 190, s.width - 190),
    y: clamp(mid.y - 30, 120, s.height - 130),
  };
  const spin = seg(t, 0, 620);
  const high = Math.sin(spin * Math.PI) * 150;
  tile(
    g,
    s,
    t,
    {
      at: { x: at.x, y: Math.max(90, at.y - high) },
      w: 320,
      h: 162,
      shape: "strip",
      from: "punch",
      flip: spin < 1 ? spin * Math.PI * 4 : 0,
      turn: -0.09,
      end: 1350,
    },
    "wanna-bet",
    [0.16, 0.05, 0.8, 0.3],
    { from: 1.08, to: 1.08, tone: "green", back: PAPER },
  );
  impactLines(g, at, t, 620, 180);
  sfx(g, s, s.words.bet, {
    x: at.x,
    y: at.y + 92,
    size: 78,
    turn: -0.07,
    color: GOLD,
    t,
    at: 700,
    end: 1350,
  });
};

const stone = (g, s, t) => {
  const { me } = s;
  const target = foeOf(s);
  const at = beside(s, me, 330, 176, "up");
  const open = easeOut(seg(t, 0, 260));
  tile(
    g,
    s,
    t,
    { at, w: 330, h: Math.max(16, 176 * open), shape: "eye", end: 1000 },
    "gaze-of-stone",
    [0.27, 0.36, 0.38, 0.15],
    { tone: "green", back: "#2e9e3e", from: 1.2, to: 1.12 },
  );
  const ray = gate(t, 440, 500, 820, 900);
  if (ray > 0)
    [-24, 24].forEach((off) =>
      cut(
        g,
        { x: at.x + off * 2, y: at.y },
        { x: target.x, y: target.y + off * 0.3 },
        easeOut(ray),
        {
          width: 17,
          rim: "#8dff4a",
        },
      ),
    );
  if (t > 520 && s.target) {
    const r = 76;
    const draw = (g2, rock) => {
      g2.save();
      g2.translate(target.x, target.y);
      g2.beginPath();
      g2.arc(0, 0, r, 0, TAU);
      g2.lineWidth = 17;
      g2.strokeStyle = PAPER;
      g2.stroke();
      g2.save();
      g2.clip();
      const box = { x: -r, y: -r, w: r * 2, h: r * 2, cx: 0, cy: 0 };
      fill(g2, box, "#8f8e86");
      art(g2, s, box, "foe", NEAR, { tone: rock ? "grey" : "ink", zoom: 1.08 });
      g2.restore();
      g2.strokeStyle = INK;
      g2.lineWidth = 8;
      g2.stroke();
      g2.restore();
    };
    const fall = seg(t, 1160, 1560);
    if (fall <= 0) {
      draw(g, t > 700);
      const split = seg(t, 900, 1100);
      if (split > 0) {
        cracks(g, target.x, target.y, r * split, 4, {
          color: PAPER,
          width: 8,
          count: 9,
        });
        cracks(g, target.x, target.y, r * split, 4, { width: 5, count: 9 });
      }
    } else if (fall < 1) {
      const rock = still(s, "rock", (g2) => draw(g2, true));
      const cx = (target.x / s.width) * 100;
      const cy = (target.y / s.height) * 100;
      const rx = (r / s.width) * 108;
      const ry = (r / s.height) * 108;
      many(9, (i) => {
        const a = (i / 9) * TAU;
        const b = ((i + 1) / 9) * TAU;
        piece(
          g,
          s,
          rock,
          [
            [cx, cy],
            [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry],
            [cx + Math.cos(b) * rx, cy + Math.sin(b) * ry],
          ],
          {
            x: Math.cos(a) * 60 * fall,
            y: -70 * fall + 330 * fall * fall + 40 * rnd(i) * fall,
            turn: (rnd(i) - 0.5) * 4 * fall,
            alpha: 1 - seg(fall, 0.7, 1),
          },
        );
      });
    }
  }
  sfx(g, s, s.words.crack, {
    x: target.x,
    y: target.y + (target.y > 210 ? -138 : 138),
    size: 92,
    turn: -0.1,
    color: "#b9b8ae",
    t,
    at: 930,
    end: 1400,
  });
  impact(g, s, target, t, 1150, { seed: 12, size: 0.7, color: "#8f8e86" });
};

const explode = (g, s, t) => {
  const { me } = s;
  const target = foeOf(s);
  const from = beside(s, me, 120, 168, "up");
  const k = seg(t, 420, 740);
  const at = between(from, target, easeIn(k));
  const glow = 1 + 0.14 * Math.sin(t / 40);
  if (t < 740) {
    burst(g, at.x, at.y, 128 * glow * seg(t, 60, 260), beat(t), "#e94cff", 15);
    burst(g, at.x, at.y, 100 * glow * seg(t, 60, 260), beat(t) + 4, INK, 15);
    tile(
      g,
      s,
      t,
      {
        at,
        w: 112,
        h: 158,
        shape: "strip",
        turn: k ? t / 38 : Math.sin(t / 32) * 0.07,
        from: "bottom",
      },
      "exploding-card",
      [0.2, 0.28, 0.5, 0.42],
      { tone: "violet", back: PAPER, from: 1.1, to: 1.02 },
    );
    return;
  }
  const boom = seg(t, 740, 1300);
  const r = [150, 245, 232, 214, 190, 160][Math.min(5, beat(t - 740, 75))];
  if (boom < 0.85) {
    burst(g, target.x, target.y, r * 1.16, beat(t) + 1, INK, 18);
    burst(g, target.x, target.y, r, beat(t) + 2, "#e94cff", 18);
    burst(g, target.x, target.y, r * 0.78, beat(t) + 3, GOLD, 15);
    burst(g, target.x, target.y, r * 0.46, beat(t) + 4, PAPER, 12);
  }
  shards(g, target, boom, 5, {
    reach: 300,
    count: 22,
    size: 17,
    color: "#7a2cb2",
  });
  sfx(g, s, s.words.boom, {
    x: target.x,
    y: target.y - 8,
    size: 136,
    turn: -0.1,
    t,
    at: 780,
    end: 1380,
  });
};

const cash = (g, s, t) => {
  const { me } = s;
  const at = beside(s, me, 360, 150, "up", 34);
  const slide = easeOut(seg(t, 60, 380));
  const swipe = easeIn(seg(t, 420, 620));
  tile(
    g,
    s,
    t,
    {
      at: { x: mix(at.x - 150, at.x + 60, slide) - swipe * 190, y: at.y },
      w: 250,
      h: 150,
      shape: "strip",
      from: "left",
      turn: -0.12 + swipe * 0.1,
      end: 1250,
    },
    "cha-ching",
    [0.14, 0.04, 0.82, 0.36],
    { tone: "green", back: "#14381f" },
  );
  if (t > 420 && t < 800)
    cut(
      g,
      { x: at.x + 260, y: at.y - 60 },
      { x: at.x - 250, y: at.y + 66 },
      swipe,
      {
        width: 22 * (1 - seg(t, 640, 800)),
        rim: GOLD,
      },
    );
  many(8, (i) => {
    const start = 640 + i * 45;
    const k = seg(t, start, start + 620);
    if (k <= 0 || k >= 1) return;
    const angle = -Math.PI * (0.1 + 0.8 * rnd(i + 4));
    sfx(g, s, "$", {
      x: me.x + Math.cos(angle) * 190 * easeOut(k),
      y: me.y + Math.sin(angle) * 90 * easeOut(k) + 160 * k * k,
      size: 44 + 20 * rnd(i),
      turn: (rnd(i + 8) - 0.5) * 1.2,
      color: i % 2 ? GOLD : "#2e9e3e",
      t,
      at: start,
    });
  });
  sfx(g, s, s.words.cash, {
    x: at.x,
    y: at.y + 70,
    size: 88,
    turn: -0.08,
    color: GOLD,
    t,
    at: 640,
    end: 1280,
  });
};

const superFeint = (g, s, t) => {
  const { me } = s;
  const target = foeOf(s);
  const a = beside(s, me, 270, 270, me.x < target.x ? "left" : "right", -10);
  tile(
    g,
    s,
    t,
    { at: a, w: 290, h: 290, shape: "spiky", end: 1380, seed: 5 },
    "super-feint",
    [0.24, 0.08, 0.68, 0.44],
    { back: "#2e9e3e", from: 1.6, to: 1 },
  );
  const b = beside(s, target, 150, 190, "up");
  const torn = seg(t, 900, 1300);
  [-1, 1].forEach((side) =>
    layer(g, 1 - seg(torn, 0.6, 1), () => {
      g.translate(side * 90 * torn, 120 * torn * torn);
      g.save();
      g.beginPath();
      g.moveTo(b.x + 120, b.y - 170);
      g.lineTo(b.x - 120, b.y + 170);
      g.lineTo(b.x + side * 320, b.y + 170);
      g.lineTo(b.x + side * 320, b.y - 170);
      g.closePath();
      if (torn > 0) g.clip();
      if (side < 0 || torn > 0)
        tile(
          g,
          s,
          t,
          { at: b, w: 140, h: 188, shape: "strip", start: 200, from: "top" },
          "foe",
          NEAR,
          { tone: "gold", back: GOLD },
        );
      g.restore();
    }),
  );
  if (t > 560 && t < 1020)
    cut(
      g,
      { x: b.x + 150, y: b.y - 200 },
      { x: b.x - 150, y: b.y + 200 },
      easeOut(seg(t, 600, 720)),
      { width: 26 * (1 - seg(t, 860, 1020)) },
    );
  sfx(g, s, s.words.nope, {
    x: b.x,
    y: b.y + 20,
    size: 124,
    turn: -0.12,
    color: GOLD,
    edge: RED,
    t,
    at: 760,
    end: 1400,
  });
};

const access = (g, s, t) => {
  const target = foeOf(s);
  const r = 190;
  const x = mix(target.x - 190, target.x, easeOut(seg(t, 60, 520)));
  const at = {
    x: clamp(x, r / 2 + 16, s.width - r / 2 - 16),
    y: clamp(target.y, r / 2 + 16, s.height - r / 2 - 16),
  };
  tile(
    g,
    s,
    t,
    { at, w: r, h: r, shape: "round", from: "punch", end: 1380 },
    "foe",
    NEAR,
    {
      tone: t > 480 ? "green" : "ink",
      back: PAPER,
      over: (box) => {
        if (t < 480) return;
        const y = box.y + box.h * (((t - 480) / 420) % 1);
        g.fillStyle = "#d8ffe0";
        g.fillRect(box.x, y, box.w, 8);
      },
    },
  );
  layer(g, gate(t, 120, 220, 1380, 1480), () => {
    g.strokeStyle = "#3cff6e";
    g.lineWidth = 7;
    many(4, (i) => {
      g.beginPath();
      g.arc(
        at.x,
        at.y,
        r * 0.62,
        t / 500 + (i * TAU) / 4,
        t / 500 + (i * TAU) / 4 + 0.9,
      );
      g.stroke();
    });
  });
  const up = at.y > 260 ? -1 : 1;
  many(3, (i) => {
    const start = 640 + i * 110;
    if (t < start) return;
    const k = easeBack(seg(t, start, start + 140));
    layer(g, 1 - seg(t, 1380, 1480), () =>
      place(
        g,
        at.x + (i - 1) * 74,
        at.y + up * (r * 0.5 + 66),
        (i - 1) * 0.16,
        k * 0.62,
        () => {
          g.fillStyle = INK;
          g.fillRect(-58, -80, 132, 180);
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
      ),
    );
  });
  sfx(g, s, s.words.beep, {
    x: at.x + r * 0.5,
    y: at.y - up * r * 0.5,
    size: 58,
    turn: 0.08,
    color: "#3cff6e",
    edge: INK,
    t,
    at: 480,
    end: 900,
  });
};

const snack = (g, s, t) => {
  const at = beside(s, s.me, 250, 250, s.me.x > s.width / 2 ? "left" : "right");
  tile(
    g,
    s,
    t,
    {
      at,
      w: 240,
      h: 230,
      shape: "torn",
      from: "bottom",
      turn: 0.07,
      end: 1250,
    },
    "gimme-gimme-chimichanga",
    [0.5, 0.08, 0.46, 0.34],
    {
      back: GOLD,
      from: 1.1,
      to: 1.02,
      over: (box) =>
        many(4, (i) => {
          const start = 300 + i * 150;
          if (t < start) return;
          place(
            g,
            box.x + box.w * (0.28 + (i % 2) * 0.42),
            box.y + box.h * (0.28 + Math.floor(i / 2) * 0.42),
            i * 0.7,
            mix(2.6, 1, easeIn(seg(t, start, start + 80))),
            () => {
              burst(g, 0, 0, 50, i + 2, INK, 5);
              burst(g, 0, 0, 39, i + 2, RED, 5);
            },
          );
        }),
    },
  );
  sfx(g, s, s.words.yum, {
    x: at.x,
    y: at.y + 100,
    size: 92,
    turn: -0.1,
    color: GOLD,
    t,
    at: 900,
    end: 1280,
  });
  gain(g, s, t, 1240);
};

const feast = (g, s, t) => {
  const at = beside(s, s.me, 350, 190, "up");
  const bites = [
    [460, 0.9, 0.35],
    [660, 0.62, 0.7],
    [860, 0.4, 0.3],
    [1060, 0.12, 0.6],
  ];
  const w = 350;
  const h = 190;
  if (t < 1240)
    tile(
      g,
      s,
      t,
      { at, w, h, shape: "wedge", from: "right", turn: -0.05, seed: 6 },
      "chimichanga-break",
      [0.08, 0.1, 0.84, 0.34],
      { back: GOLD, from: 1.3, to: 1.04 },
    );
  bites.forEach(([start, x, y], i) => {
    if (t < start || t > 1240) return;
    const spot = { x: at.x + (x - 0.5) * w, y: at.y + (y - 0.5) * h };
    const r = 76;
    g.beginPath();
    many(18, (j) => {
      const angle = (j / 18) * TAU;
      const far = r * (j % 2 ? 0.84 : 1.06);
      g.lineTo(spot.x + Math.cos(angle) * far, spot.y + Math.sin(angle) * far);
    });
    g.closePath();
    g.save();
    g.globalCompositeOperation = "destination-out";
    g.fill();
    g.restore();
  });
  bites.forEach(([start, x, y], i) => {
    const spot = { x: at.x + (x - 0.5) * w, y: at.y + (y - 0.5) * h };
    shards(g, spot, seg(t, start, start + 420), i + 4, {
      reach: 150,
      count: 10,
      size: 11,
      color: GOLD,
      edge: INK,
    });
    sfx(g, s, s.words.chomp, {
      x: spot.x,
      y: spot.y,
      size: 58 + i * 11,
      turn: -0.2 + i * 0.13,
      t,
      at: start,
      end: start + (i === 3 ? 420 : 130),
    });
  });
};

const chatter = (g, s, t) => {
  const { me } = s;
  const target = foeOf(s);
  many(5, (i) => {
    const u = (i + 0.6) / 5.4;
    const mid = between(me, target, u);
    const wave = (i % 2 ? 1 : -1) * 62;
    const size = 104 + i * 13;
    tile(
      g,
      s,
      t,
      {
        at: {
          x: clamp(mid.x, 80, s.width - 80),
          y: clamp(mid.y - 46 + wave, 60, s.height - 60),
        },
        w: size * 1.35,
        h: size,
        shape: "round",
        start: 60 + i * 140,
        turn: (rnd(i) - 0.5) * 0.3,
        end: 900 + i * 25,
        seed: i + 2,
      },
      "i-always-get-the-last-word",
      [
        [0.5, 0.02],
        [0.28, 0.1],
        [0.55, 0.2],
        [0.3, 0.26],
        [0.58, 0.34],
      ][i].concat([0.32, 0.15]),
      { back: PAPER, from: 1.3, to: 1 },
    );
  });
  sfx(g, s, s.words.last, {
    x: target.x,
    y: target.y - 20,
    size: 132,
    turn: -0.1,
    t,
    at: 960,
    end: 1450,
  });
  impactLines(g, target, t, 970, 130);
};

const signature = (g, s, t) => {
  const target = foeOf(s);
  const at = beside(s, target, 350, 200, "up");
  tile(
    g,
    s,
    t,
    { at, w: 350, h: 200, shape: "torn", from: "top", turn: -0.05, end: 1420 },
    "call-me",
    [0.2, 0.34, 0.6, 0.24],
    { back: PAPER, from: 1.06, to: 1 },
  );
  layer(g, 1 - seg(t, 1400, 1500), () => {
    const y = at.y + 46;
    stroke(
      g,
      Array.from({ length: 30 }, (_, i) => {
        const u = i / 29;
        return [
          at.x - 130 + 250 * u + Math.sin(u * 26) * 17,
          y + Math.cos(u * 26) * 27 * (1 - u * 0.5) - Math.sin(u * 7) * 10,
        ];
      }),
      seg(t, 380, 980),
      INK,
      10,
      4,
    );
    stroke(
      g,
      [
        [at.x - 140, y + 42],
        [at.x + 140, y + 30],
      ],
      seg(t, 1010, 1130),
      RED,
      14,
      7,
    );
  });
  sfx(g, s, s.words.scratch, {
    x: at.x + 120,
    y: at.y - 84,
    size: 52,
    turn: 0.1,
    t,
    at: 460,
    end: 1380,
  });
};

const slash = (g, s, t) => {
  const { me } = s;
  if (s.mode === "move") {
    const at = beside(s, me, 260, 260, "up", -30);
    tile(
      g,
      s,
      t,
      {
        at,
        w: 270,
        h: 270,
        shape: "round",
        turn: Math.sin(t / 150) * 0.2,
        end: 1250,
      },
      "and-for-my-next-move",
      [0.3, 0.1, 0.62, 0.5],
      { back: "#e03c84", from: 1.6, to: 1.02 },
    );
    sfx(g, s, s.words.tada, {
      x: at.x,
      y: at.y + 130,
      size: 94,
      turn: -0.07,
      color: PAPER,
      edge: "#e03c84",
      t,
      at: 520,
      end: 1250,
    });
    return;
  }
  const target = foeOf(s);
  tile(
    g,
    s,
    t,
    {
      at: beside(s, me, 400, 112, "up"),
      w: 400,
      h: 112,
      shape: "strip",
      from: "left",
      end: 560,
    },
    "me",
    EYES,
    { tone: "night", from: 1.3, to: 1.06 },
  );
  const r = 190;
  const fade = seg(t, 1060, 1260);
  if (fade < 1) {
    cut(
      g,
      { x: target.x - r, y: target.y - r * 0.8 },
      { x: target.x + r, y: target.y + r * 0.8 },
      easeOut(seg(t, 620, 710)),
      { width: 30 * (1 - fade) },
    );
    cut(
      g,
      { x: target.x + r, y: target.y - r * 0.8 },
      { x: target.x - r, y: target.y + r * 0.8 },
      easeOut(seg(t, 820, 910)),
      { width: 30 * (1 - fade) },
    );
  }
  many(7, (i) => {
    const k = seg(t, 700 + (i % 2) * 200, 1100 + (i % 2) * 200);
    if (k <= 0 || k >= 1) return;
    const angle = TAU * rnd(i + 2);
    splat(
      g,
      target.x + Math.cos(angle) * 110 * easeOut(k),
      target.y + Math.sin(angle) * 90 * easeOut(k),
      24 * (1 - k),
      i,
      RED,
    );
  });
  sfx(g, s, s.words.slash, {
    x: target.x,
    y: target.y + (target.y > 220 ? -150 : 150),
    size: 96,
    turn: -0.14,
    t,
    at: 900,
    end: 1300,
  });
};

const pants = (g, s, t) => {
  const { me } = s;
  const at = beside(s, me, 210, 310, me.x > s.width / 2 ? "left" : "right");
  tile(
    g,
    s,
    t,
    { at, w: 210, h: 310, shape: "slant", from: "top", end: 1380 },
    "me",
    [0.2, 0.36, 0.6, 0.64],
    {
      tone: "red",
      from: 1.06,
      to: 1.06,
      y: mix(0.4, 0, easeOut(seg(t, 0, 560))),
      over: (box) => {
        const k = seg(t, 620, 710);
        if (k <= 0) return;
        place(g, box.cx - 4, box.cy + 62, -0.1, mix(2.6, 1, easeIn(k)), () => {
          g.fillStyle = INK;
          g.fillRect(-92, -29, 184, 58);
          g.fillStyle = PAPER;
          g.font = `34px "Dela Gothic One", Impact, sans-serif`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(s.words.censored, 0, 2, 166);
        });
      },
    },
  );
  sfx(g, s, s.words.oops, {
    x: at.x + 20,
    y: at.y - 130,
    size: 78,
    turn: 0.1,
    color: GOLD,
    t,
    at: 860,
    end: 1380,
  });
};

const button = (g, s, t) => {
  const { me } = s;
  const at = beside(s, me, 210, 210, me.x > s.width / 2 ? "left" : "right");
  const press = gate(t, 480, 560, 620, 760);
  const size = 206 * (1 - press * 0.14);
  tile(
    g,
    s,
    t,
    {
      at: { x: at.x, y: at.y + press * 8 },
      w: size,
      h: size,
      shape: "round",
      end: 860,
    },
    "push-to-teleport",
    [0.22, 0.24, 0.6, 0.42],
    { tone: press > 0.5 ? "red" : "ink", back: PAPER, from: 1.2, to: 1.06 },
  );
  impactLines(g, at, t, 560, 125);
  const k = seg(t, 660, 1240);
  if (k > 0 && k < 1)
    many(10, (i) => {
      const angle = (i / 10) * TAU;
      const far = 24 + 120 * easeOut(k);
      splat(
        g,
        me.x + Math.cos(angle) * far,
        me.y + Math.sin(angle) * far,
        (62 - 50 * k) * (0.7 + 0.6 * rnd(i)),
        i + beat(t),
        i % 3 ? "#7a2cb2" : INK,
      );
    });
  sfx(g, s, s.words.poof, {
    x: me.x,
    y: me.y + (me.y > 200 ? -118 : 118),
    size: 96,
    turn: -0.12,
    color: "#b25cff",
    t,
    at: 700,
    end: 1200,
  });
  gain(g, s, t, 1200);
};

const hacked = (g, s, t) => {
  const { me } = s;
  const w = 350;
  const h = 210;
  const at = beside(s, me, w, h, "up");
  const step = beat(t, 110);
  const jolt =
    t > 700 && t < 1000 && rnd(step) > 0.45 ? (rnd(step + 3) - 0.5) * 44 : 0;
  inset(
    g,
    s,
    t,
    {
      at: { x: at.x + jolt, y: at.y },
      w,
      h,
      shape: "strip",
      from: "punch",
      end: 1380,
    },
    (box) => {
      fill(g, box, "#04140a");
      g.fillStyle = "#3cff6e";
      g.font = `27px "Neucha", monospace`;
      g.textAlign = "left";
      g.textBaseline = "top";
      many(Math.min(6, Math.floor((t - 120) / 95)), (i) =>
        g.fillText(
          `> ${"*".repeat(5 + Math.floor(rnd(i) * 9))}  ${i === 5 ? "OK!" : "ERROR"}`,
          box.x + 26,
          box.y + 22 + i * 30,
        ),
      );
      if (t < 700) return;
      layer(g, 0.55, () =>
        art(g, s, box, "me", EYES, { tone: "green", zoom: 1.1 }),
      );
      many(5, (i) => {
        g.fillStyle = i % 2 ? "rgba(60,255,110,0.65)" : "rgba(255,40,90,0.6)";
        g.fillRect(
          box.x + (rnd(step + i) - 0.4) * box.w * 0.6,
          box.y + box.h * rnd(step * 3 + i),
          box.w * 0.6,
          5 + 13 * rnd(i + step),
        );
      });
    },
  );
  sfx(g, s, s.words.hacked, {
    x: at.x + jolt * 0.6,
    y: at.y + 24,
    size: 90,
    turn: -0.03,
    color: "#3cff6e",
    edge: INK,
    t,
    at: 800,
    end: 1380,
  });
};

const buffet = (g, s, t) => {
  const { me } = s;
  const high = gate(t, 100, 420, 1150, 1400);
  [
    [INK, 1.16],
    [RED, 1],
    ["#f07a12", 0.76],
    [GOLD, 0.5],
  ].forEach(([color, part], layerNo) => {
    if (high <= 0) return;
    g.beginPath();
    many(40, (i) => {
      const angle = (i / 40) * TAU;
      const flick = i % 2 ? 0 : 0.5 + 0.8 * rnd(i + beat(t) * 7 + layerNo);
      const far = 46 + (14 + 66 * flick) * part * high;
      g.lineTo(
        me.x + Math.cos(angle) * far,
        me.y + Math.sin(angle) * far * 0.9 - flick * 34 * part * high,
      );
    });
    g.closePath();
    g.fillStyle = color;
    g.fill();
  });
  if (high > 0) portrait(g, me, me.x, me.y, 1, 0, Math.min(1, high * 3));
  tile(
    g,
    s,
    t,
    {
      at: beside(s, me, 250, 180, "right", 74),
      w: 250,
      h: 180,
      shape: "kite",
      start: 220,
      from: "right",
      end: 1200,
    },
    "dumpster-divin-deadpool",
    [0.3, 0.2, 0.6, 0.32],
    { tone: "night", back: INK, from: 1.5, to: 1.2 },
  );
  sfx(g, s, s.count ? s.words.ouch : s.words.yum, {
    x: me.x,
    y: me.y + (me.y > 230 ? -150 : 150),
    size: 100,
    turn: -0.1,
    color: s.count ? PAPER : GOLD,
    edge: RED,
    t,
    at: 820,
    end: 1320,
  });
};

const train = (g, s, t) => {
  const { me } = s;
  const goal = s.to || me;
  const dir = goal.x < me.x ? -1 : 1;
  const y = clamp(me.y, 90, s.height - 90);
  const ride = seg(t, 0, 1050);
  const x = me.x + dir * mix(-1000, 1300, ride);
  if (t < 1050) {
    many(9, (i) => {
      const long = 190 + 260 * rnd(i + beat(t, 60));
      const sx = rnd(i * 3 + beat(t, 60)) * s.width;
      const sy = y + (rnd(i + 8) - 0.5) * 170;
      cut(
        g,
        { x: sx - (dir * long) / 2, y: sy },
        { x: sx + (dir * long) / 2, y: sy },
        1,
        {
          width: 5,
          rim: PAPER,
        },
      );
    });
    many(4, (i) => {
      const at = { x: x - dir * i * 218, y };
      if (at.x < -130 || at.x > s.width + 130) return;
      inset(
        g,
        s,
        500,
        { at, w: 206, h: 122, shape: "strip", seed: i + 2 },
        (box) => {
          fill(g, box, "#b9c2ca");
          g.fillStyle = RED;
          g.fillRect(box.x, box.y + box.h * 0.78, box.w, 12);
          const pane = {
            x: box.x + 24,
            y: box.y + 18,
            w: box.w - 48,
            h: box.h * 0.54,
          };
          pane.cx = pane.x + pane.w / 2;
          pane.cy = pane.y + pane.h / 2;
          g.save();
          g.beginPath();
          g.rect(pane.x, pane.y, pane.w, pane.h);
          g.clip();
          fill(g, pane, GOLD);
          if (i === 1) art(g, s, pane, "me", EYES, { tone: "red" });
          else
            art(g, s, pane, "transit-card", [0.1, 0.04, 0.5, 0.3], {
              tone: "blue",
            });
          g.restore();
          g.strokeStyle = INK;
          g.lineWidth = 6;
          g.strokeRect(pane.x, pane.y, pane.w, pane.h);
        },
      );
    });
  }
  sfx(g, s, s.words.rumble, {
    x: me.x,
    y: y + (y > 190 ? -112 : 112),
    size: 84,
    turn: -0.05,
    color: GOLD,
    t,
    at: 240,
    end: 900,
  });
  if (t < 430) portrait(g, me, me.x, me.y, 1, 0, 1 - seg(t, 380, 430));
  dash(g, s, me, me, goal, t, 960, 1260, { lift: 10 });
  if (t >= 1260 && t < 1600) portrait(g, me, goal.x, goal.y, 1, 0, 1);
  impact(g, s, goal, t, 1260, { seed: 5, size: 0.5, color: GOLD });
};

const cupcake = (g, s, t) => {
  const { me } = s;
  const w = 290;
  const h = 210;
  const at = beside(s, me, w, h, "up", 46);
  const pulse = 1 + 0.05 * Math.sin(t / 60);
  const show = easeBack(seg(t, 0, 180)) * (1 - easeIn(seg(t, 1380, 1520)));
  const up = at.y < me.y ? 1 : -1;
  const tail = (grow, color) => {
    g.beginPath();
    g.moveTo(at.x - 34 - grow, at.y + up * h * 0.36);
    g.lineTo(mix(at.x, me.x, 0.6), at.y + up * (h * 0.5 + 44 + grow));
    g.lineTo(at.x + 30 + grow, at.y + up * h * 0.36);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  };
  if (show > 0.6) {
    tail(17, PAPER);
    tail(9, INK);
  }
  tile(
    g,
    s,
    t,
    { at, w: w * pulse, h: h * pulse, shape: "round", end: 1380 },
    "eat-me",
    [0.2, 0.07, 0.7, 0.4],
    {
      back: "#7a2cb2",
      from: 1.7,
      to: 1.02,
      tone: beat(t, 330) % 2 ? "pink" : "ink",
    },
  );
  sfx(g, s, s.words.eat, {
    x: at.x,
    y: at.y + h * 0.34,
    size: 82,
    turn: -0.07,
    color: PAPER,
    edge: "#e03c84",
    t,
    at: 560,
    end: 1380,
  });
};

const sweet = (g, s, t) => {
  const { me } = s;
  const goal = s.to || me;
  const k = seg(t, 0, 320);
  const off = 1 - seg(t, 900, 1080);
  layer(g, off, () => {
    const x = goal.x;
    const y = goal.y;
    const points = [
      [x - 150, y - 34],
      [x + 140, y - 62],
      [x - 130, y + 14],
      [x + 150, y - 8],
      [x - 110, y + 56],
      [x + 120, y + 48],
    ];
    stroke(g, points, k, INK, 62, 3);
    stroke(g, points, k, GOLD, 46, 4);
  });
  if (t < 420) portrait(g, me, me.x, me.y, 1 + 0.08 * Math.sin(t / 50), 0, 1);
  dash(g, s, me, me, goal, t, 420, 800, {
    lift: 150,
    spin: goal.x < me.x ? -TAU : TAU,
  });
  if (t >= 800 && t < 1180) portrait(g, me, goal.x, goal.y, 1, 0, 1);
  impact(g, s, goal, t, 800, { seed: 3, size: 0.5, color: GOLD });
  sfx(g, s, s.words.sweet, {
    x: goal.x,
    y: goal.y + (goal.y > 190 ? -122 : 122),
    size: 88,
    turn: -0.1,
    t,
    at: 820,
    end: 1250,
  });
};

const trash = (g, s, t) => {
  const { me } = s;
  const at = beside(s, me, 330, 210, "up");
  tile(
    g,
    s,
    t,
    { at, w: 330, h: 210, shape: "wedge", from: "bottom", end: 1400 },
    "dumpster-divin-deadpool",
    [0.2, 0.17, 0.72, 0.34],
    { back: "#22381f", from: 1.5, to: 1.05, lines: true },
  );
  const count = Math.min(5, s.count || 5);
  many(count, (i) => {
    const start = 420 + i * 120;
    const k = seg(t, start, start + 420);
    if (k <= 0 || k >= 1) return;
    const side = i % 2 ? 1 : -1;
    const u = easeIn(k);
    place(
      g,
      mix(me.x + side * (190 + 22 * i), me.x, u),
      mix(me.y + 70, me.y, u) - Math.sin(k * Math.PI) * 120,
      k * 7 * side,
      0.74 * (1 - u * 0.45),
      () => {
        g.fillStyle = INK;
        g.fillRect(-36, -52, 86, 118);
        g.fillStyle = PAPER;
        g.fillRect(-43, -60, 86, 120);
        g.fillStyle = RED;
        g.fillRect(-34, -51, 68, 102);
      },
    );
  });
  sfx(g, s, s.words.crash, {
    x: at.x + 60,
    y: at.y - 92,
    size: 84,
    turn: 0.08,
    color: GOLD,
    t,
    at: 360,
    end: 1400,
  });
};

const id = (key) => `deadpool/${key}`;

export const deadpoolScenes = {
  [id("regen")]: { ms: 950, hit: 420, quiet: true, draw: regen },
  [id("underrated-super-heroes")]: { ms: 1520, draw: barrage },
  [id("deadpool-merc-for-hire-llc")]: { ms: 1640, hit: 1080, draw: invoice },
  [id("rob-s-pouch-shoe-emporium")]: { ms: 1700, land: 1540, draw: kick },
  [id("klunkin-heads")]: { ms: 1700, hit: 1120, draw: bonk },
  [id("xavier-institute-faculty")]: { ms: 1420, draw: badge },
  [id("three-of-hearts")]: { ms: 1900, draw: trio },
  [id("excuse-me-while-i-grow-some-limbs")]: { ms: 1700, draw: limbs },
  [id("wanna-bet")]: { ms: 1500, draw: drinks },
  [id("gaze-of-stone")]: { ms: 1640, hit: 1160, draw: stone },
  [id("exploding-card")]: { ms: 1500, draw: explode },
  [id("cha-ching")]: { ms: 1500, draw: cash },
  [id("super-feint")]: { ms: 1560, draw: superFeint },
  [id("feint")]: { ms: 1450, draw: dodge },
  [id("non-retinal-scan-access-to-danger")]: {
    ms: 1520,
    hit: 1200,
    draw: access,
  },
  [id("gimme-gimme-chimichanga")]: { ms: 1800, hit: 1240, draw: snack },
  [id("i-always-get-the-last-word")]: { ms: 1580, hit: 980, draw: chatter },
  [id("call-me")]: { ms: 1580, draw: signature },
  [id("and-for-my-next-move")]: { ms: 1420, hit: 840, draw: slash },
  [id("chimichanga-break")]: { ms: 1600, draw: feast },
  [id("i-m-not-wearing-pants")]: { ms: 1540, draw: pants },
  [id("push-to-teleport")]: { ms: 1760, draw: button },
  [id("time-out-time-out-time-out")]: {
    ms: 1850,
    uses: ["underrated-super-heroes"],
    draw: pause,
  },
  [id("passwords")]: { ms: 1540, draw: hacked },
  [id("they-have-an-amazing-buffet")]: {
    ms: 1460,
    hit: 820,
    uses: ["dumpster-divin-deadpool"],
    draw: buffet,
  },
  [id("transit-card")]: { ms: 1760, land: 1560, draw: train },
  [id("eat-me")]: { ms: 1560, draw: cupcake },
  [id("sweeet")]: { ms: 1380, land: 1140, draw: sweet },
  [id("dumpster-divin-deadpool")]: { ms: 1560, hit: 1250, draw: trash },
  [id("faint")]: { ms: 2300, hit: 1850, land: 2150, draw: swoon },
  [id("holy-mackerel")]: { ms: 2100, draw: mackerel },
};
