import {
  TAU,
  bend,
  bolt,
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
  tile,
} from "./draw.js";

const WHITE = "255,255,255";
const many = (count, each) => {
  for (let i = 0; i < count; i++) each(i);
};
const beat = (t, ms) => Math.floor(t / ms);

const wake = (g, s, t, color, leave = 520) => {
  const up = easeBack(seg(t, 0, 240));
  const out = seg(t, leave, leave + 260);
  const x = mix(s.tile.x, clamp(s.tile.x, 72, s.width - 72), up);
  const y = mix(s.tile.y, clamp(s.tile.y, 82, s.height - 62), up);
  glow(g, x, y, 150, color, gate(t, 0, 180, leave, leave + 300) * 0.9);
  tile(g, s, x, y - 10 * up, mix(1, 1.7, up) + out * 0.5, {
    alpha: 1 - out,
    rim: color,
    flash: Math.max(gate(t, 40, 140, 140, 360) * 0.55, out),
  });
  shock(g, x, y, seg(t, leave, leave + 420), 130, color, 9);
};

const above = (s, unit, gap) => (unit.y > gap + 45 ? -gap : gap);

const deal = (g, s, t, start, options = {}) => {
  const { from = s.tile, count = 1, color, gap = 110, icon } = options;
  many(count, (i) => {
    const k = seg(t, start + i * gap, start + 560 + i * gap);
    if (k <= 0) return;
    const side = i - (count - 1) / 2;
    const rest = {
      x: s.me.x + side * 58,
      y: s.me.y + above(s, s.me, s.radius + 26),
    };
    const spot = bend(from, rest, 90)(easeOut(k));
    const off = seg(t, s.ms - 320, s.ms - 40);
    glow(g, spot.x, spot.y, 70, color, 0.7 * (1 - off));
    card(g, spot.x, spot.y - off * 26, mix(40, 76, k), {
      turn: side * 0.14 + (1 - easeOut(k)) * 4,
      alpha: 1 - off,
      color,
      icon,
    });
  });
};

const flame = (g, x, y, size, turn, seed, alpha = 1) =>
  place(g, x, y, turn, 1, () => {
    const long = size * (0.85 + 0.35 * rnd(seed));
    glow(g, 0, long * 0.5, size * 1.1, "255,110,20", alpha * 0.8);
    [
      ["255,92,16", 1, 0.42],
      ["255,176,40", 0.72, 0.29],
      ["255,246,200", 0.42, 0.16],
    ].forEach(([color, far, wide]) =>
      layer(g, alpha, () => {
        g.beginPath();
        g.moveTo(-size * wide, 0);
        g.quadraticCurveTo(-size * wide * 0.9, long * far * 0.5, 0, long * far);
        g.quadraticCurveTo(size * wide * 0.9, long * far * 0.5, size * wide, 0);
        g.closePath();
        g.fillStyle = rgba(color, 1);
        g.fill();
      }),
    );
  });

const rocket = (g, s, t) => {
  const { me } = s;
  const goal = s.to || me;
  const fire = beat(t, 45);
  dim(g, s, 0.42 * gate(t, 0, 250, 1650, 2150), [me, goal]);
  wake(g, s, t, "255,150,50", 320);
  const far = Math.hypot(goal.x - me.x, goal.y - me.y);
  const route = bend(me, goal, 90 + far * 0.22);
  const fly = easeBoth(seg(t, 620, 1450));
  const spot = route(fly);
  const next = route(Math.min(1, fly + 0.03));
  const lean = clamp((next.x - spot.x) / 26, -1, 1) * 0.65 * (fly < 1 ? 1 : 0);
  const aim = gate(t, 620, 800, 1300, 1450);
  many(3, (i) =>
    layer(g, aim, () =>
      place(g, goal.x, goal.y, t / 500 + (i * TAU) / 3, 1, () => {
        g.beginPath();
        g.arc(0, 0, mix(130, s.radius, seg(t, 620, 1250)), 0, 1.3);
        g.strokeStyle = rgba("255,190,70", 1);
        g.lineWidth = 7;
        g.stroke();
      }),
    ),
  );
  many(22, (i) => {
    const k = seg(t, 300 + i * 12, 1150 + i * 22);
    const angle = TAU * rnd(i + 5);
    puff(
      g,
      me.x + Math.cos(angle) * 95 * easeOut(k),
      me.y + 30 + Math.sin(angle) * 34 * easeOut(k),
      24 + 44 * k,
      "196,190,186",
      gate(k, 0, 0.1, 0.35, 1) * 0.75,
    );
  });
  if (t > 620 && t < 1900) {
    many(30, (i) => {
      const part = i / 30;
      if (part > fly) return;
      const at = route(part);
      const past = t - (620 + 830 * (0.18 + 0.64 * part));
      if (past < 0) return;
      const cool = seg(past, 0, 520);
      puff(g, at.x, at.y + 30, 22 + 34 * cool, "150,146,150", (1 - cool) * 0.6);
      glow(
        g,
        at.x,
        at.y + 26,
        42 * (1 - cool * 0.6),
        "255,130,30",
        1 - cool * 1.6,
      );
    });
  }
  const gone = seg(t, 1950, 2150);
  if (t > 200 && gone < 1) {
    const shake = t < 620 ? seg(t, 250, 620) * 5 : 0;
    const x = spot.x + (rnd(fire) - 0.5) * shake;
    const y = spot.y + (rnd(fire + 9) - 0.5) * shake;
    const grow = 1 + 0.35 * Math.sin(Math.PI * fly);
    const burn = gate(t, 260, 620, 1430, 1520);
    place(g, x, y, lean, grow * (me.r / 38), () =>
      [-1, 1].forEach((side) => {
        flame(g, side * 34, 40, 34 + 52 * burn, 0, fire + side, burn);
        layer(g, 1 - seg(t, 1500, 1800), () => {
          box(g, side * 34 - 13, -26, 26, 68, 11);
          const metal = g.createLinearGradient(
            side * 34 - 13,
            0,
            side * 34 + 13,
            0,
          );
          metal.addColorStop(0, "#4d5966");
          metal.addColorStop(0.45, "#d7e0e8");
          metal.addColorStop(1, "#37414d");
          g.fillStyle = metal;
          g.fill();
          g.strokeStyle = "#141920";
          g.lineWidth = 3;
          g.stroke();
          g.fillStyle = "#f59e0b";
          g.fillRect(side * 34 - 12, 8, 24, 6);
        });
      }),
    );
    if (me.flies || fly < 1) portrait(g, me, x, y, grow, lean, 1 - gone);
  }
  const land = seg(t, 1450, 2000);
  if (land > 0) {
    shock(g, goal.x, goal.y, land, 190, "255,196,90", 18);
    shock(g, goal.x, goal.y, seg(t, 1520, 2100), 130, WHITE, 8);
    sparks(g, goal.x, goal.y, land, { count: 20, reach: 170, seed: 8 });
    many(14, (i) => {
      const angle = (i / 14) * TAU;
      const far = 50 + 100 * easeOut(land);
      puff(
        g,
        goal.x + Math.cos(angle) * far,
        goal.y + 14 + Math.sin(angle) * far * 0.6,
        30 + 22 * land,
        "205,196,184",
        (1 - land) * 0.8,
      );
    });
  }
};

const laser = (g, s, t) => {
  const { tile: gun, target } = s;
  dim(g, s, 0.48 * gate(t, 0, 250, 1350, 1700), [target]);
  const angle = Math.atan2(target.y - gun.y, target.x - gun.x);
  const away = seg(t, 1350, 1600);
  const kick = Math.max(
    gate(t, 800, 815, 815, 930),
    gate(t, 1020, 1035, 1035, 1150),
  );
  glow(g, gun.x, gun.y, 130, "90,200,255", gate(t, 100, 700, 1200, 1500) * 0.8);
  tile(g, s, gun.x, gun.y, mix(1, 1.25, easeBack(seg(t, 0, 240))), {
    alpha: 1 - away,
    rim: "120,215,255",
  });
  const up = easeBack(seg(t, 180, 460));
  layer(g, 1 - away, () =>
    place(g, gun.x, gun.y, angle, up, () => {
      const back = -kick * 12;
      [-17, 17].forEach((side) => {
        box(g, 6 + back, side - 7, 62, 14, 5);
        g.fillStyle = "#8d99a6";
        g.fill();
        g.strokeStyle = "#161b22";
        g.lineWidth = 3;
        g.stroke();
        g.fillStyle = "#d8e6f0";
        g.fillRect(12 + back, side - 4, 48, 3);
        g.fillStyle = "#313b47";
        g.fillRect(58 + back, side - 9, 10, 18);
      });
      g.beginPath();
      g.arc(0, 0, 31, 0, TAU);
      const shell = g.createRadialGradient(-10, -10, 4, 0, 0, 32);
      shell.addColorStop(0, "#dfe8ef");
      shell.addColorStop(1, "#4a5663");
      g.fillStyle = shell;
      g.fill();
      g.strokeStyle = "#161b22";
      g.lineWidth = 3.5;
      g.stroke();
      g.beginPath();
      g.arc(9, 0, 11, 0, TAU);
      g.fillStyle = "#7de3ff";
      g.fill();
    }),
  );
  const muzzle = (side) => ({
    x: gun.x + Math.cos(angle) * 70 - Math.sin(angle) * side * 17,
    y: gun.y + Math.sin(angle) * 70 + Math.cos(angle) * side * 17,
  });
  const charge = gate(t, 480, 790, 790, 830);
  [-1, 1].forEach((side) => {
    const tip = muzzle(side);
    glow(g, tip.x, tip.y, 50 * charge, "110,220,255", charge);
    many(7, (i) => {
      const k = (seg(t, 480, 800) * 2 + rnd(i + 40)) % 1;
      const turn = TAU * rnd(i + 60);
      const far = 44 * (1 - k);
      glow(
        g,
        tip.x + Math.cos(turn) * far,
        tip.y + Math.sin(turn) * far,
        7,
        "190,240,255",
        charge,
      );
    });
  });
  const lock = seg(t, 380, 760);
  const seen = gate(t, 380, 480, 1150, 1300);
  line(g, [muzzle(0), target], "255,70,70", 2.5, gate(t, 420, 480, 770, 810));
  layer(g, seen, () =>
    place(g, target.x, target.y, (1 - easeOut(lock)) * 2.2, 1, () => {
      const r = mix(150, target.r + 20, easeOut(lock));
      g.strokeStyle = rgba("255,80,80", 1);
      g.lineWidth = 6;
      many(4, (i) => {
        g.beginPath();
        g.arc(0, 0, r, (i * TAU) / 4 + 0.25, ((i + 1) * TAU) / 4 - 0.25);
        g.stroke();
        g.beginPath();
        g.moveTo(
          Math.cos((i * TAU) / 4) * (r - 14),
          Math.sin((i * TAU) / 4) * (r - 14),
        );
        g.lineTo(
          Math.cos((i * TAU) / 4) * (r + 16),
          Math.sin((i * TAU) / 4) * (r + 16),
        );
        g.stroke();
      });
    }),
  );
  [
    [800, -1],
    [1020, 1],
  ].forEach(([at, side], shot) => {
    const power = gate(t, at, at + 25, at + 110, at + 230);
    if (power > 0) {
      const tip = muzzle(side);
      const flick = 0.85 + 0.3 * rnd(beat(t, 30));
      line(g, [tip, target], "40,150,255", 46 * power * flick, 0.35, true);
      line(g, [tip, target], "90,210,255", 22 * power * flick, 0.9, true);
      line(g, [tip, target], WHITE, 9 * power, 1);
      glow(g, tip.x, tip.y, 80, "130,225,255", power);
      glow(g, target.x, target.y, 150, "130,225,255", power);
    }
    const hit = seg(t, at + 30, at + 560);
    shock(g, target.x, target.y, hit, 130, "150,230,255", 13);
    sparks(g, target.x, target.y, hit, {
      count: 18,
      reach: 170,
      seed: 21 + shot * 7,
      color: "255,205,120",
      drop: 60,
    });
    many(6, (i) =>
      puff(
        g,
        target.x + (rnd(i + shot * 9) - 0.5) * 70,
        target.y - 80 * hit,
        26 + 26 * hit,
        "90,92,104",
        gate(hit, 0.05, 0.2, 0.4, 1) * 0.55,
      ),
    );
  });
};

const emp = (g, s, t) => {
  const { x, y } = s.tile;
  const step = beat(t, 55);
  dim(g, s, 0.55 * gate(t, 0, 350, 1500, 2000), s.heroes);
  const burst = t - 680;
  wake(g, s, t, "110,200,255", 640);
  many(30, (i) => {
    const k = seg(t, 120 + 300 * rnd(i), 660);
    if (k <= 0 || k >= 1) return;
    const turn = TAU * rnd(i + 80);
    const far = (90 + 190 * rnd(i + 30)) * (1 - easeIn(k));
    line(
      g,
      [0, 26].map((add) => ({
        x: x + Math.cos(turn) * (far + add),
        y: y + Math.sin(turn) * (far + add),
      })),
      "130,215,255",
      4,
      k,
      true,
    );
  });
  if (burst < 0) {
    many(4, (i) =>
      bolt(
        g,
        { x, y },
        {
          x: x + Math.cos(i * 1.6 + step) * 90,
          y: y + Math.sin(i * 1.6 + step) * 90,
        },
        step * 7 + i,
        "90,180,255",
        2.4,
        seg(t, 250, 500),
        10,
      ),
    );
    return;
  }
  const full = Math.hypot(s.width, s.height);
  const front = full * easeOut(seg(burst, 0, 1000)) * 0.95;
  const left = 1 - seg(burst, 650, 1150);
  glow(g, x, y, 420, "160,225,255", 1 - seg(burst, 0, 320));
  layer(g, gate(burst, 0, 60, 60, 320) * 0.35, () => {
    g.fillStyle = "#e7f7ff";
    g.fillRect(0, 0, s.width, s.height);
  });
  const size = 46;
  for (let row = 0; row * size * 0.87 < s.height + size; row++) {
    for (let col = 0; col * size < s.width + size; col++) {
      const cx = col * size + (row % 2) * size * 0.5;
      const cy = row * size * 0.87;
      const gap = front - Math.hypot(cx - x, cy - y);
      if (gap < 0 || gap > 260) continue;
      layer(
        g,
        (1 - gap / 260) * 0.75 * left * (0.4 + 0.6 * rnd(row * 50 + col)),
        () => {
          g.beginPath();
          many(6, (i) => {
            const turn = (i / 6) * TAU + TAU / 12;
            g.lineTo(cx + Math.cos(turn) * 25, cy + Math.sin(turn) * 25);
          });
          g.closePath();
          g.strokeStyle = rgba("110,210,255", 1);
          g.lineWidth = 2.5;
          g.stroke();
        },
        true,
      );
    }
  }
  [0, 0.16].forEach((lag, wave) => {
    const r = front * (1 - lag);
    const points = Array.from({ length: 73 }, (_, i) => {
      const turn = (i / 72) * TAU;
      const far = r + (rnd(step * 80 + (i % 72) + wave * 900) - 0.5) * 26;
      return { x: x + Math.cos(turn) * far, y: y + Math.sin(turn) * far };
    });
    line(g, points, "60,160,255", 26, left * 0.3, true);
    line(g, points, "120,215,255", 9, left * 0.85, true);
    line(g, points, WHITE, 3, left);
  });
  const noise = gate(burst, 80, 200, 600, 900);
  many(9, (i) => {
    const high = 4 + 20 * rnd(step * 13 + i);
    layer(g, noise * 0.28 * rnd(step + i * 5), () => {
      g.fillStyle = i % 2 ? "#7ee7ff" : "#ff5fa8";
      g.fillRect(
        rnd(step * 3 + i) * s.width * 0.7,
        rnd(step * 17 + i) * s.height,
        s.width * 0.45 * rnd(i + step * 2),
        high,
      );
    });
  });
  s.heroes.forEach((unit, who) => {
    const reach = Math.hypot(unit.x - x, unit.y - y) / full;
    const at = 680 + 1000 * (1 - Math.cbrt(Math.max(0, 1 - reach / 0.95)));
    const k = seg(t, at, at + 800);
    if (k <= 0 || k >= 1) return;
    many(3, (i) => {
      const turn = rnd(step + i * 11 + who) * TAU;
      bolt(
        g,
        { x: unit.x + Math.cos(turn) * 52, y: unit.y + Math.sin(turn) * 52 },
        {
          x: unit.x + Math.cos(turn + 1.3) * 52,
          y: unit.y + Math.sin(turn + 1.3) * 52,
        },
        step + i,
        "90,190,255",
        2.2,
        1 - k,
        9,
      );
    });
    [-1, 1].forEach((side) =>
      card(
        g,
        unit.x + side * (26 + 70 * easeOut(k)),
        unit.y -
          70 -
          70 * Math.sin(Math.PI * Math.min(1, k * 0.9)) +
          110 * k * k,
        66,
        {
          turn: side * (0.2 + 2.2 * k),
          alpha: (1 - k ** 3) * (rnd(step + side) > 0.2 ? 1 : 0.45),
          color: "110,210,255",
        },
      ),
    );
  });
};

const cross = (g, x, y, size, alpha, turn = 0, back = "34,197,94") =>
  layer(g, alpha, () =>
    place(g, x, y, turn, size / 20, () => {
      const path = (grow) => {
        g.beginPath();
        g.roundRect(-4 - grow, -11 - grow, 8 + grow * 2, 22 + grow * 2, 2);
        g.roundRect(-11 - grow, -4 - grow, 22 + grow * 2, 8 + grow * 2, 2);
        g.fill();
      };
      g.fillStyle = rgba(back, 1);
      path(2.5);
      g.fillStyle = "#fff";
      path(0);
    }),
  );

const aid = (g, s, t) => {
  const { me } = s;
  dim(g, s, 0.38 * gate(t, 0, 250, 1500, 1900), [me]);
  wake(g, s, t, "70,220,120", 420);
  const on = gate(t, 480, 700, 1500, 1850);
  const pump =
    gate((t - 500) % 520, 0, 70, 70, 200) +
    0.6 * gate((t - 500) % 520, 190, 250, 250, 400);
  glow(g, me.x, me.y, 170 + 40 * pump, "50,230,120", on * 0.75);
  ring(g, me.x, me.y, me.r + 14 + pump * 8, "134,255,178", 7, on);
  ring(g, me.x, me.y, me.r + 34 + pump * 18, "134,255,178", 3, on * 0.6);
  const wide = 210;
  const head = seg(t, 560, 1300);
  const shape = (u) => {
    const q = (u * 2) % 1;
    if (q < 0.3 || q > 0.72) return 0;
    if (q < 0.38) return -10 * Math.sin(((q - 0.3) / 0.08) * Math.PI);
    if (q < 0.43) return 14 * ((q - 0.38) / 0.05);
    if (q < 0.5) return mix(14, -62, (q - 0.43) / 0.07);
    if (q < 0.57) return mix(-62, 26, (q - 0.5) / 0.07);
    if (q < 0.61) return mix(26, 0, (q - 0.57) / 0.04);
    return -12 * Math.sin(((q - 0.61) / 0.11) * Math.PI);
  };
  const wave = [];
  for (let u = Math.max(0, head - 0.7); u <= head; u += 0.008) {
    wave.push({ x: me.x - wide + wide * 2 * u, y: me.y + shape(u) });
  }
  const trace = gate(t, 560, 600, 1300, 1600);
  line(g, wave, "20,120,60", 13, trace * 0.6);
  line(g, wave, "110,255,160", 6, trace);
  const tip = wave[wave.length - 1];
  if (tip) glow(g, tip.x, tip.y, 34, "210,255,225", trace);
  many(13, (i) => {
    const k = seg(t, 480 + i * 60, 1280 + i * 60);
    if (k <= 0) return;
    const turn = rnd(i + 3) * TAU;
    const far = 34 + 62 * rnd(i + 17);
    cross(
      g,
      me.x + Math.cos(turn) * far + Math.sin(k * 6 + i) * 8,
      me.y + 34 + Math.sin(turn) * 26 - 150 * easeOut(k),
      15 + 15 * rnd(i + 9),
      gate(k, 0, 0.15, 0.55, 1),
      Math.sin(k * 5 + i) * 0.25,
    );
  });
  deal(g, s, t, 900, { color: "90,230,140" });
};

const atlas = (g, s, t) => {
  const { me } = s;
  dim(g, s, 0.55 * gate(t, 0, 300, 1750, 2200), []);
  wake(g, s, t, "250,204,21", 420);
  const steps = s.route.depth || 1;
  const speed = 820 / steps;
  const out = 1 - seg(t, 1800, 2150);
  for (const { from, to, level } of s.route.edges) {
    const k = easeOut(seg(t, 450 + level * speed, 450 + (level + 1.3) * speed));
    if (k <= 0) continue;
    const tip = { x: mix(from.x, to.x, k), y: mix(from.y, to.y, k) };
    line(g, [from, tip], "20,24,40", 15, out * 0.75);
    line(g, [from, tip], "250,204,21", 8, out);
    layer(g, out, () => {
      g.setLineDash([12, 14]);
      g.lineDashOffset = -t / 14;
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.lineTo(tip.x, tip.y);
      g.strokeStyle = "#fff8dc";
      g.lineWidth = 2.5;
      g.stroke();
    });
    if (k < 1) glow(g, tip.x, tip.y, 44, "255,232,140", out);
  }
  for (const { x, y, level } of s.route.stops) {
    if (!level) continue;
    const at = 450 + level * speed;
    const k = seg(t, at, at + 300);
    if (k <= 0) continue;
    const drop = (1 - easeBack(k)) * -90;
    ring(g, x, y + 8, 8 + 26 * k, "255,90,90", 4, (1 - k) * out);
    layer(g, out * Math.min(1, k * 4), () =>
      place(g, x, y + drop, 0, 1.15, () => {
        g.fillStyle = "rgba(0,0,0,0.4)";
        g.beginPath();
        g.ellipse(0, 10 - drop, 11, 4, 0, 0, TAU);
        g.fill();
        g.beginPath();
        g.moveTo(0, 10);
        g.bezierCurveTo(-5, -4, -19, -12, -19, -25);
        g.arc(0, -25, 19, Math.PI, 0);
        g.bezierCurveTo(19, -12, 5, -4, 0, 10);
        g.closePath();
        g.fillStyle = "#ef4444";
        g.fill();
        g.strokeStyle = "#fff";
        g.lineWidth = 3;
        g.stroke();
        g.beginPath();
        g.arc(0, -25, 7, 0, TAU);
        g.fillStyle = "#fff";
        g.fill();
      }),
    );
  }
  const scope = easeOut(seg(t, 1050, 1450)) * out;
  glow(g, me.x, me.y, 150, "250,204,21", scope * 0.35);
  layer(g, scope, () =>
    place(g, me.x, me.y, t / 700, 1, () => {
      const r = mix(150, me.r + 20, easeOut(seg(t, 1050, 1450)));
      g.strokeStyle = rgba("250,204,21", 1);
      g.lineWidth = 6;
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
      many(4, (i) => {
        g.rotate(TAU / 4);
        g.beginPath();
        g.moveTo(r - 13, 0);
        g.lineTo(r + 20, 0);
        g.stroke();
      });
    }),
  );
};

const phone = (g, s, t) => {
  const { x, y } = s.tile;
  dim(g, s, 0.4 * gate(t, 0, 250, 1700, 2100), [s.me]);
  const rings = Math.max(
    gate(t, 200, 240, 560, 600),
    gate(t, 760, 800, 1100, 1140),
  );
  const shake = rings * Math.sin(t / 11);
  const out = seg(t, 1650, 1950);
  const up = easeBack(seg(t, 0, 240));
  glow(g, x, y, 150, "255,190,60", up * (0.45 + 0.5 * rings) * (1 - out));
  tile(g, s, x + shake * 4, y, mix(1, 1.95, up), {
    turn: shake * 0.07,
    alpha: 1 - out,
    rim: "255,200,80",
  });
  many(3, (i) => {
    const k = ((t / 300 + i / 3) % 1) * 1;
    [-1, 1].forEach((side) =>
      layer(g, rings * (1 - k), () => {
        g.beginPath();
        const mid = side > 0 ? 0 : Math.PI;
        g.arc(x, y, 72 + 74 * k, mid - 0.6, mid + 0.6);
        g.strokeStyle = rgba("255,214,92", 1);
        g.lineWidth = 8 * (1 - k) + 2;
        g.lineCap = "round";
        g.stroke();
      }),
    );
  });
  const lift = easeBack(seg(t, 150, 420)) * (1 - seg(t, 1500, 1750));
  place(g, x, y - 88 - Math.abs(shake) * 8, -0.35 + shake * 0.22, lift, () => {
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, 30, 44, Math.PI * 1.2, Math.PI * 1.8);
    g.strokeStyle = "#3b2a05";
    g.lineWidth = 25;
    g.stroke();
    g.strokeStyle = "#f5a623";
    g.lineWidth = 18;
    g.stroke();
    [-1, 1].forEach((side) =>
      place(g, side * 38, 11, side * 0.45, 1, () => {
        box(g, -15, -8, 30, 25, 8);
        g.fillStyle = "#f5a623";
        g.fill();
        g.strokeStyle = "#3b2a05";
        g.lineWidth = 3.5;
        g.stroke();
        g.fillStyle = "#3b2a05";
        g.fillRect(-9, 9, 18, 4);
      }),
    );
    g.beginPath();
    g.arc(0, 26, 46, Math.PI * 1.32, Math.PI * 1.6);
    g.strokeStyle = "#ffe1a3";
    g.lineWidth = 4;
    g.stroke();
  });
  many(5, (i) => {
    const k = seg(t, 480 + i * 110, 900 + i * 110);
    if (k <= 0 || k >= 1) return;
    const at = bend({ x: s.me.x, y: s.me.y - 20 }, { x, y }, 90)(k);
    place(g, at.x, at.y, 0, 1, () => {
      g.scale(Math.max(0.12, Math.abs(Math.cos(k * 14 + i))), 1);
      g.beginPath();
      g.arc(0, 0, 12, 0, TAU);
      g.fillStyle = "#ffd75e";
      g.fill();
      g.strokeStyle = "#8a5a00";
      g.lineWidth = 3;
      g.stroke();
    });
  });
  if (t > 1080) {
    const k = seg(t, 1150, 1710);
    many(9, (i) => {
      const back = clamp(easeOut(k) - i * 0.045);
      if (k <= 0 || k >= 1) return;
      const at = bend(
        s.tile,
        { x: s.me.x, y: s.me.y + above(s, s.me, s.radius + 26) },
        90,
      )(back);
      star(
        g,
        at.x + (rnd(i) - 0.5) * 34,
        at.y + (rnd(i + 8) - 0.5) * 34,
        15 - i,
        "255,224,130",
        1 - i / 9,
        i,
      );
    });
    deal(g, s, t, 1150, { color: "255,200,80" });
  }
};

const BALLOONS = [
  "#7ed348",
  "#2fb5a6",
  "#8e3fb0",
  "#e8962e",
  "#ef4f7b",
  "#4f8dff",
];
const balloons = (g, s, t) => {
  const { me } = s;
  dim(g, s, 0.3 * gate(t, 0, 250, 1700, 2200), [me]);
  wake(g, s, t, "160,230,110", 320);
  glow(g, me.x, me.y, 160, "190,255,170", gate(t, 350, 600, 1300, 1800) * 0.6);
  const sink = Math.max(0, 400 - me.y);
  const room = 1 - sink / 400;
  const lean =
    me.x < 230 ? 230 - me.x : me.x > s.width - 230 ? s.width - 230 - me.x : 0;
  many(22, (i) => {
    const start = 320 + i * 38;
    const k = seg(t, start, start + 1350);
    if (k <= 0 || k >= 1) return;
    const pops = i % 4 === 1;
    const wide = (rnd(i + 2) - 0.5) * mix(320, 60, room);
    const x =
      me.x +
      lean * mix(0.9, 0.3, room) +
      wide +
      (rnd(i + 12) - 0.5) * 260 * easeOut(k) +
      Math.sin(k * 7 + i) * 14;
    const y = me.y + 10 + sink - (190 + 260 * rnd(i + 22)) * k ** 1.25;
    const size = (24 + 12 * rnd(i + 32)) * easeBack(clamp(k * 5));
    const color = BALLOONS[i % BALLOONS.length];
    if (pops && k > 0.6) {
      const boom = seg(k, 0.6, 0.85);
      many(9, (j) => {
        const turn = (j / 9) * TAU + i;
        place(
          g,
          x + Math.cos(turn) * 62 * easeOut(boom),
          y + Math.sin(turn) * 62 * easeOut(boom) + 50 * boom * boom,
          turn * 3 + boom * 8,
          1,
          () =>
            layer(g, 1 - boom, () => {
              g.fillStyle = BALLOONS[(i + j) % BALLOONS.length];
              g.fillRect(-6, -3, 12, 6);
            }),
        );
      });
      ring(g, x, y, 14 + 38 * boom, WHITE, 4, 1 - boom);
      return;
    }
    layer(g, gate(k, 0, 0.08, 0.75, 1), () =>
      place(g, x, y, Math.sin(k * 7 + i) * 0.16, size / 24, () => {
        g.beginPath();
        g.moveTo(0, 32);
        g.bezierCurveTo(-9, 48, 10, 58, Math.sin(t / 150 + i) * 7, 82);
        g.strokeStyle = "rgba(255,255,255,0.85)";
        g.lineWidth = 2;
        g.stroke();
        g.beginPath();
        g.moveTo(0, 28);
        g.bezierCurveTo(-34, 8, -27, -30, 0, -30);
        g.bezierCurveTo(27, -30, 34, 8, 0, 28);
        g.fillStyle = color;
        g.fill();
        g.strokeStyle = "rgba(0,0,0,0.45)";
        g.lineWidth = 2.5;
        g.stroke();
        g.beginPath();
        g.moveTo(-5, 33);
        g.lineTo(0, 27);
        g.lineTo(5, 33);
        g.closePath();
        g.fillStyle = color;
        g.fill();
        g.beginPath();
        g.ellipse(-9, -13, 4.5, 9, 0.5, 0, TAU);
        g.fillStyle = "rgba(255,255,255,0.75)";
        g.fill();
      }),
    );
  });
  const plus = gate(t, 1150, 1350, 1800, 2150);
  place(g, me.x, me.y + above(s, me, 88), 0, easeBack(seg(t, 1150, 1400)), () =>
    layer(g, plus, () => {
      glow(g, 0, 0, 72, "255,210,70", 0.9);
      g.beginPath();
      [
        [6, -34],
        [-20, 6],
        [-3, 6],
        [-8, 34],
        [20, -8],
        [3, -8],
      ].forEach(([px, py]) => g.lineTo(px, py));
      g.closePath();
      g.fillStyle = "#ffd23f";
      g.fill();
      g.strokeStyle = "#5c3b00";
      g.lineWidth = 4;
      g.lineJoin = "round";
      g.stroke();
    }),
  );
};

const slushie = (g, s, t) => {
  const { me } = s;
  dim(g, s, 0.35 * gate(t, 0, 250, 1700, 2100), [me]);
  wake(g, s, t, "255,90,190", 380);
  const pour = seg(t, 420, 1150);
  const out = 1 - seg(t, 1650, 2000);
  const r = s.radius + 8;
  if (pour > 0 && pour < 1) {
    many(16, (i) => {
      const k = (pour * 2.4 + i / 16) % 1;
      if (pour * 2.4 + i / 16 - k > 2.1) return;
      const at = bend(s.tile, me, 80)(k);
      glow(g, at.x, at.y, 30, i % 2 ? "255,80,190" : "70,190,255", 0.9);
      puff(g, at.x, at.y, 17, i % 2 ? "255,130,210" : "150,225,255", 1);
    });
  }
  const level = me.y + r - 2 * r * easeBoth(pour) * 0.96;
  layer(g, 0.8 * out * Math.min(1, pour * 6), () => {
    g.beginPath();
    g.arc(me.x, me.y, r, 0, TAU);
    g.clip();
    [
      ["#ff4fb4", 0],
      ["#37a8f0", 30],
    ].forEach(([color, down], i) => {
      g.beginPath();
      g.moveTo(me.x - r, me.y + r);
      for (let x = -r; x <= r; x += 6) {
        g.lineTo(
          me.x + x,
          level +
            down +
            Math.sin(x / 17 + t / 130 + i * 2) * 7 * (1 - pour * 0.5),
        );
      }
      g.lineTo(me.x + r, me.y + r);
      g.closePath();
      g.globalAlpha *= i ? 0.8 : 1;
      g.fillStyle = color;
      g.fill();
    });
    many(16, (i) => {
      const k = (t / 900 + rnd(i)) % 1;
      const by = me.y + r - 2 * r * k;
      if (by < level) return;
      g.beginPath();
      g.arc(
        me.x + (rnd(i + 6) - 0.5) * r * 1.5,
        by,
        3 + 5 * rnd(i + 4),
        0,
        TAU,
      );
      g.strokeStyle = "rgba(255,255,255,0.9)";
      g.lineWidth = 2;
      g.stroke();
    });
  });
  ring(g, me.x, me.y, r, "214,244,255", 6, out * Math.min(1, pour * 5));
  const ice = easeBack(seg(t, 1120, 1400));
  if (t > 1120) {
    many(14, (i) => {
      const turn = (i / 14) * TAU + 0.1;
      const long = (34 + 34 * rnd(i + 70)) * ice;
      place(g, me.x, me.y, turn, 1, () =>
        layer(g, out, () => {
          g.beginPath();
          g.moveTo(r - 4, -11);
          g.lineTo(r + long, 0);
          g.lineTo(r - 4, 11);
          g.closePath();
          const fill = g.createLinearGradient(r, 0, r + long, 0);
          fill.addColorStop(0, "#8fdcff");
          fill.addColorStop(1, "#ffffff");
          g.fillStyle = fill;
          g.fill();
          g.strokeStyle = "#3d9fd8";
          g.lineWidth = 2;
          g.stroke();
        }),
      );
    });
    shock(g, me.x, me.y, seg(t, 1120, 1650), 190, "190,238,255", 14);
    sparks(g, me.x, me.y, seg(t, 1120, 1700), {
      count: 22,
      reach: 180,
      seed: 5,
      color: "170,230,255",
      drop: 50,
    });
  }
  many(14, (i) => {
    const k = seg(t, 1100 + i * 25, 1900 + i * 12);
    if (k <= 0 || k >= 1) return;
    const x = me.x + (rnd(i + 90) - 0.5) * 300 + Math.sin(k * 6 + i) * 14;
    const y = me.y - 130 + 190 * k + (rnd(i + 99) - 0.5) * 120;
    layer(g, gate(k, 0, 0.2, 0.7, 1), () =>
      place(g, x, y, k * 2 + i, 0.7 + 0.6 * rnd(i), () => {
        g.strokeStyle = "#f2fbff";
        g.lineWidth = 2.8;
        g.lineCap = "round";
        many(6, () => {
          g.rotate(TAU / 6);
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, -15);
          g.moveTo(-5, -13);
          g.lineTo(0, -8);
          g.lineTo(5, -13);
          g.stroke();
        });
      }),
    );
  });
};

const signs = [
  (g) => {
    g.beginPath();
    many(10, (i) => {
      const far = i % 2 ? 8 : 19;
      const turn = (i / 10) * TAU - TAU / 4;
      g.lineTo(Math.cos(turn) * far, Math.sin(turn) * far);
    });
    g.closePath();
    g.fillStyle = "#ffd75e";
    g.fill();
  },
  (g) => {
    g.beginPath();
    g.moveTo(-23, 0);
    g.quadraticCurveTo(0, -24, 23, 0);
    g.quadraticCurveTo(0, 24, -23, 0);
    g.fillStyle = "#f5f0ff";
    g.fill();
    g.beginPath();
    g.arc(0, 0, 10, 0, TAU);
    g.fillStyle = "#9b5cff";
    g.fill();
    g.beginPath();
    g.arc(0, 0, 4, 0, TAU);
    g.fillStyle = "#12082a";
    g.fill();
  },
  (g) => {
    g.beginPath();
    g.arc(0, 0, 18, 0.9, TAU - 0.9);
    g.quadraticCurveTo(-8, 0, Math.cos(0.9) * 18, Math.sin(0.9) * 18);
    g.closePath();
    g.fillStyle = "#b9e6ff";
    g.fill();
  },
];

const fortune = (g, s, t) => {
  const center = {
    x: clamp(s.tile.x, 190, s.width - 190),
    y: clamp(s.tile.y, 210, s.height - 130),
  };
  const move = easeBoth(seg(t, 60, 420));
  const x = mix(s.tile.x, center.x, move);
  const y = mix(s.tile.y, center.y, move);
  const on = gate(t, 250, 600, 1950, 2300);
  dim(g, s, 0.55 * gate(t, 0, 350, 1950, 2350), []);
  many(16, (i) => {
    const turn = (i / 16) * TAU + t / 2400;
    const wide = 0.1 + 0.05 * Math.sin(t / 260 + i * 2);
    layer(
      g,
      on * 0.3,
      () => {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(
          x + Math.cos(turn - wide) * 330,
          y + Math.sin(turn - wide) * 330,
        );
        g.lineTo(
          x + Math.cos(turn + wide) * 330,
          y + Math.sin(turn + wide) * 330,
        );
        g.closePath();
        const fill = g.createRadialGradient(x, y, 30, x, y, 330);
        fill.addColorStop(0, rgba(i % 2 ? "255,200,90" : "178,100,255", 0.9));
        fill.addColorStop(1, rgba("140,60,255", 0));
        g.fillStyle = fill;
        g.fill();
      },
      true,
    );
  });
  many(20, (i) => {
    const turn = rnd(i) * TAU + t / 1300;
    const far = 85 + 85 * rnd(i + 4);
    puff(
      g,
      x + Math.cos(turn) * far,
      y + 30 + Math.sin(turn) * far * 0.5,
      56,
      i % 2 ? "112,58,190" : "60,40,140",
      on * 0.5,
    );
  });
  const out = seg(t, 1950, 2250);
  tile(g, s, x, y, mix(1, 1.9, easeBack(seg(t, 0, 420))), {
    alpha: 1 - out,
    rim: "255,205,90",
  });
  many(20, (i) => {
    const side = Math.floor(i / 5);
    const part = (i % 5) / 5;
    const half = 77;
    const spot = [
      [-half + part * 2 * half, -half],
      [half, -half + part * 2 * half],
      [half - part * 2 * half, half],
      [-half, half - part * 2 * half],
    ][side];
    const lit = (i + beat(t, 90)) % 4 < 2;
    const bx = x + spot[0];
    const by = y + spot[1];
    layer(g, on, () => {
      g.beginPath();
      g.arc(bx, by, 6.5, 0, TAU);
      g.fillStyle = lit ? "#fff3c4" : "#8a5a12";
      g.fill();
    });
    if (lit) glow(g, bx, by, 24, "255,200,80", on * 0.9);
  });
  const orb = easeBack(seg(t, 420, 700)) * (1 - out);
  const oy = y + 40;
  if (orb > 0) {
    glow(g, x, oy, 110 * orb, "190,130,255", 0.9);
    place(g, x, oy, 0, orb, () => {
      g.beginPath();
      g.arc(0, 0, 36, 0, TAU);
      const fill = g.createRadialGradient(-10, -12, 3, 0, 0, 37);
      fill.addColorStop(0, "#ffffff");
      fill.addColorStop(0.35, "#d6b4ff");
      fill.addColorStop(1, "#4b1c8f");
      g.fillStyle = fill;
      g.fill();
      g.save();
      g.clip();
      many(5, (i) =>
        glow(
          g,
          Math.cos(t / 260 + i * 1.3) * 20,
          Math.sin(t / 210 + i * 2.1) * 20,
          20,
          i % 2 ? "120,230,255" : "255,140,230",
          0.75,
        ),
      );
      g.restore();
      g.strokeStyle = "rgba(255,255,255,0.8)";
      g.lineWidth = 2.5;
      g.stroke();
    });
  }
  many(3, (i) => {
    const k = easeBack(seg(t, 760 + i * 130, 1180 + i * 130));
    if (t < 760 + i * 130) return;
    const side = i - 1;
    const turn = seg(t, 1050 + i * 130, 1350 + i * 130);
    card(
      g,
      x + side * 112 * k,
      y + 20 - (140 - Math.abs(side) * 22) * k,
      112 * Math.max(0.2, k),
      {
        turn: side * 0.24 * k,
        flip: Math.cos(turn * Math.PI),
        alpha: 1 - out,
        color: "255,205,90",
        icon: turn > 0.5 ? () => signs[i](g) : undefined,
      },
    );
  });
  many(18, (i) => {
    const k = (t / 900 + rnd(i + 50)) % 1;
    star(
      g,
      x + (rnd(i + 60) - 0.5) * 380,
      y + (rnd(i + 70) - 0.62) * 330,
      17 * Math.sin(k * Math.PI),
      i % 3 ? "255,226,140" : "214,170,255",
      on,
      k,
    );
  });
};

const brazier = (g, s, t) => {
  const move = easeBoth(seg(t, 0, 320));
  const x = mix(s.tile.x, clamp(s.tile.x, 150, s.width - 150), move);
  const y = mix(s.tile.y, clamp(s.tile.y, 340, s.height - 80), move);
  const power = gate(t, 250, 700, 1500, 2000);
  dim(g, s, 0.5 * gate(t, 0, 300, 1700, 2200), []);
  glow(g, x, y - 40, 330 + 24 * Math.sin(t / 45), "255,96,20", power * 0.8);
  tile(g, s, x, y, mix(1, 1.5, easeBack(seg(t, 0, 240))), {
    alpha: 1 - seg(t, 1750, 2050),
    rim: "255,140,50",
  });
  const lick = t / 70;
  many(7, (i) => {
    const side = i - 3;
    const wave = Math.sin(lick * (0.7 + 0.2 * rnd(i)) + i * 2.1);
    flame(
      g,
      x + side * 13,
      y - 4,
      (104 - Math.abs(side) * 18 + wave * 14) * power,
      Math.PI + side * 0.07 + wave * 0.09,
      i,
      power * 0.92,
    );
  });
  many(60, (i) => {
    const life = 520 + 380 * rnd(i);
    const age = (t + rnd(i + 300) * life) % life;
    const k = age / life;
    const born = t - age;
    const force = gate(born, 180, 650, 1350, 1800);
    if (force <= 0) return;
    const spread = (rnd(i + 600) - 0.5) * 100;
    const px =
      x + spread * (1 - k * 0.75) + Math.sin(t / 130 + i + k * 5) * 15 * k;
    const py = y - 8 - k * (120 + 210 * rnd(i + 900)) * force;
    const size = (44 - 34 * k) * (0.6 + 0.4 * force);
    const color =
      k < 0.25 ? "255,225,130" : k < 0.55 ? "255,140,36" : "220,44,14";
    glow(g, px, py, size, color, (1 - k) * 0.22 * force);
  });
  many(34, (i) => {
    const life = 900;
    const age = (t + rnd(i + 40) * life) % life;
    const k = age / life;
    if (t - age < 300 || t - age > 1500) return;
    glow(
      g,
      x + (rnd(i + 20) - 0.5) * 130 + Math.sin(k * 8 + i) * 34,
      y - 30 - 320 * k,
      7,
      "255,210,120",
      1 - k,
    );
  });
  const rise = easeOut(seg(t, 700, 1350));
  if (t > 700) {
    const out = seg(t, 1850, 2150);
    const cy = y - 175 * rise;
    const bob = Math.sin(t / 170) * 4;
    glow(g, x, cy, 150, "255,180,70", (1 - out) * 0.9);
    card(g, x, cy + bob, mix(50, 138, rise), {
      flip: Math.cos((1 - rise) * Math.PI * 3),
      alpha: 1 - out,
      color: "255,150,50",
      icon: () =>
        place(g, 0, -20, 0, 0.9, () => {
          g.beginPath();
          g.moveTo(0, -14);
          g.bezierCurveTo(4, 4, 24, 10, 18, 34);
          g.bezierCurveTo(14, 50, -14, 50, -18, 34);
          g.bezierCurveTo(-22, 20, -8, 16, 0, -14);
          g.fillStyle = "#ff7a1a";
          g.fill();
          g.beginPath();
          g.moveTo(1, 14);
          g.bezierCurveTo(3, 24, 12, 26, 9, 36);
          g.bezierCurveTo(6, 45, -8, 45, -9, 35);
          g.bezierCurveTo(-9, 27, 0, 26, 1, 14);
          g.fillStyle = "#ffe08a";
          g.fill();
        }),
    });
    const tall = mix(50, 138, rise);
    many(16, (i) => {
      const part = i / 16;
      const edge = part < 0.5 ? -1 : 1;
      const up = (part * 2) % 1;
      const k = (t / 420 + rnd(i)) % 1;
      glow(
        g,
        x + edge * tall * 0.37,
        cy + tall * (0.5 - up) - 30 * k,
        20 * (1 - k),
        "255,140,40",
        (1 - out) * (1 - k),
      );
    });
  }
};

const sheet = (g, w, h, title) => {
  g.fillStyle = "rgba(0,0,0,0.45)";
  g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  g.fillStyle = "#ece5d3";
  g.fillRect(-w / 2, -h / 2, w, h);
  g.strokeStyle = "#3c372c";
  g.lineWidth = 3;
  g.strokeRect(-w / 2, -h / 2, w, h);
  g.fillStyle = "#b3261e";
  g.fillRect(-w / 2 + 14, -h / 2 + 14, w - 28, 46);
  g.fillStyle = "#fff7e6";
  g.font = "900 36px Inter, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(title, 0, -h / 2 + 39, w - 44);
  g.fillStyle = "#2b2720";
  g.fillRect(-w / 2 + 14, -h / 2 + 70, w - 28, 12);
  g.fillRect(-w / 2 + 14, -h / 2 + 88, (w - 28) * 0.7, 12);
  g.fillStyle = "#5d6f86";
  g.fillRect(-w / 2 + 14, -h / 2 + 112, w * 0.46, h - 130);
  g.fillStyle = "rgba(20,24,34,0.55)";
  for (let row = 0; row * 9 < h - 134; row++) {
    for (let col = 0; col * 9 < w * 0.44; col++) {
      g.beginPath();
      g.arc(
        -w / 2 + 20 + col * 9,
        -h / 2 + 118 + row * 9,
        1 + 3 * Math.abs(Math.sin(col * 0.5 + row * 0.28)),
        0,
        TAU,
      );
      g.fill();
    }
  }
  g.fillStyle = "#8a8371";
  for (let i = 0; i * 12 < h - 134; i++) {
    g.fillRect(
      w * 0.02,
      -h / 2 + 114 + i * 12,
      w * (i % 4 === 3 ? 0.28 : 0.42),
      5,
    );
  }
};

const bugle = (g, s, t) => {
  const cx = s.width / 2;
  const cy = s.height / 2;
  dim(g, s, 0.6 * gate(t, 0, 350, 1600, 2150), [s.me]);
  wake(g, s, t, "255,90,70", 260);
  const come = easeOut(seg(t, 320, 1020));
  const slam = seg(t, 1020, 1300);
  const part = easeBoth(seg(t, 1480, 1980));
  const jolt = (1 - slam) * (slam > 0 ? 9 : 0);
  const wide = Math.min(1.15, s.height / 520);
  if (slam > 0) {
    shock(g, cx, cy, seg(t, 1020, 1500), 420, "255,240,210", 22);
    many(26, (i) => {
      const turn = (i / 26) * TAU;
      const near = 235 + 30 * rnd(i);
      const long = (60 + 110 * rnd(i + 7)) * easeOut(slam);
      line(
        g,
        [near, near + long].map((far) => ({
          x: cx + Math.cos(turn) * far,
          y: cy + Math.sin(turn) * far,
        })),
        "255,236,190",
        6,
        (1 - seg(t, 1100, 1450)) * 0.9,
      );
    });
  }
  if (t > 320 && part < 1) {
    many(3, (i) => {
      const lag = i * 0.07;
      const k = clamp(come - lag * (1 - come));
      if (i && come >= 1) return;
      const x = mix(s.tile.x, cx, k) + (rnd(beat(t, 30)) - 0.5) * jolt;
      const y = mix(s.tile.y, cy, k) + (rnd(beat(t, 30) + 4) - 0.5) * jolt;
      layer(g, (i ? 0.2 : 1) * (1 - seg(part, 0.1, 0.5)), () =>
        place(
          g,
          x,
          y,
          (1 - k) * -TAU * 2.5 - 0.09,
          mix(0.12, wide, k) * (1 - part * 0.35),
          () => sheet(g, 300, 330, s.words.extra),
        ),
      );
    });
  }
  [
    [1060, 0.18, 0.25],
    [1210, 0.82, 0.3],
    [1350, 0.7, 0.8],
  ].forEach(([at, fx, fy], i) => {
    const pop = gate(t, at, at + 20, at + 40, at + 260);
    glow(g, s.width * fx, s.height * fy, 240, WHITE, pop);
    star(g, s.width * fx, s.height * fy, 150 * pop, WHITE, pop, i * 0.3);
    layer(g, pop * 0.07, () => {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, s.width, s.height);
    });
  });
  deal(g, s, t, 1500, {
    from: { x: cx, y: cy },
    count: 3,
    gap: 80,
    color: "255,100,80",
  });
};

const astral = (g, s, t) => {
  const teal = "70,235,225";
  dim(g, s, 0.5 * gate(t, 0, 350, 1800, 2300), s.fighters);
  wake(g, s, t, teal, 480);
  const { x, y } = s.tile;
  const on = gate(t, 450, 750, 1850, 2250);
  many(3, (i) => {
    const k = seg(t, 480 + i * 120, 1200 + i * 120);
    if (k <= 0 || k >= 1) return;
    place(g, x, y, t / 400 + i, 1, () =>
      ring(g, 0, 0, 40 + 170 * easeOut(k), teal, 7 * (1 - k) + 1, 1 - k, 0.42),
    );
  });
  s.fighters.forEach((unit, who) => {
    const start = 560 + Math.min(400, who * 70);
    const grow = easeBack(seg(t, start, start + 380));
    if (t < start) return;
    const link = gate(t, start - 60, start + 60, start + 200, start + 520);
    const path = bend(s.tile, unit, 60);
    const thread = Array.from({ length: 25 }, (_, i) => {
      const at = path(i / 24);
      const off =
        Math.sin(i * 0.9 - t / 60) * 11 * Math.sin((i / 24) * Math.PI);
      return { x: at.x + off, y: at.y + off };
    });
    line(g, thread, teal, 11, link * 0.3, true);
    line(g, thread, "205,255,250", 3.5, link);
    const r = (unit.r + 24) * grow;
    glow(g, unit.x, unit.y, 150, teal, on * 0.55);
    layer(g, on, () =>
      place(g, unit.x, unit.y, t / 900, 1, () => {
        g.strokeStyle = rgba(teal, 1);
        g.lineWidth = 4;
        g.beginPath();
        g.arc(0, 0, r, 0, TAU);
        g.stroke();
        g.lineWidth = 2;
        g.beginPath();
        g.arc(0, 0, r + 13, 0, TAU);
        g.stroke();
        many(12, (i) => {
          g.rotate(TAU / 12);
          g.beginPath();
          if (i % 3) {
            g.moveTo(r + 3, 0);
            g.lineTo(r + 10, 0);
          } else {
            g.moveTo(r + 13, -7);
            g.lineTo(r + 25, 0);
            g.lineTo(r + 13, 7);
          }
          g.stroke();
        });
      }),
    );
    layer(g, on * 0.85, () =>
      place(g, unit.x, unit.y, -t / 700, 1, () => {
        g.strokeStyle = rgba("174,140,255", 1);
        g.lineWidth = 2.5;
        [0, TAU / 8].forEach((turn) => {
          g.save();
          g.rotate(turn);
          const q = r * 0.71;
          g.strokeRect(-q, -q, q * 2, q * 2);
          g.restore();
        });
      }),
    );
    const leave = seg(t, start + 260, start + 1150);
    const far = Math.sin(leave * Math.PI);
    const course = (who % 2 ? -1 : 1) * (0.5 + rnd(who + 3) * 0.5);
    many(4, (i) => {
      const lag = Math.sin(clamp(leave - i * 0.05) * Math.PI);
      const gx = unit.x + course * 74 * lag;
      const gy = unit.y - 66 * lag;
      portrait(
        g,
        unit,
        gx,
        gy,
        1 + 0.1 * lag,
        course * 0.16 * lag,
        on * far * (0.95 - i * 0.24),
      );
      glow(g, gx, gy, unit.r * 2.1, teal, on * far * (0.2 - i * 0.045));
    });
  });
  many(26, (i) => {
    const k = (t / 1300 + rnd(i)) % 1;
    const unit = s.fighters[i % s.fighters.length] || s.me;
    glow(
      g,
      unit.x + (rnd(i + 5) - 0.5) * 190,
      unit.y + 70 - 200 * k,
      9,
      i % 3 ? teal : "190,160,255",
      on * Math.sin(k * Math.PI),
    );
  });
};

const floor = (g, s, t) => {
  const step = beat(t, 55);
  const live = gate(t, 430, 500, 1250, 1650);
  const flick = 0.65 + 0.35 * rnd(step * 3);
  dim(g, s, 0.52 * gate(t, 0, 250, 1350, 1750), s.hurt);
  wake(g, s, t, "110,190,255", 400);
  s.zone.spots.forEach((spot, i) => {
    const far = Math.hypot(spot.x - s.tile.x, spot.y - s.tile.y);
    const on = live * seg(t, 400 + far * 0.22, 520 + far * 0.22);
    if (on <= 0) return;
    const r = s.radius;
    glow(g, spot.x, spot.y, r * 2, "40,130,255", on * flick * 0.9);
    layer(g, on * 0.55, () => {
      g.beginPath();
      g.arc(spot.x, spot.y, r, 0, TAU);
      g.fillStyle = "#12459a";
      g.fill();
      g.save();
      g.clip();
      g.strokeStyle = "#7fd0ff";
      g.lineWidth = 2.5;
      for (let q = -r; q <= r; q += r / 2) {
        g.beginPath();
        g.moveTo(spot.x - r, spot.y + q - r * 0.4);
        g.lineTo(spot.x + r, spot.y + q + r * 0.4);
        g.moveTo(spot.x + q - r * 0.4, spot.y + r);
        g.lineTo(spot.x + q + r * 0.4, spot.y - r);
        g.stroke();
      }
      g.restore();
    });
    ring(g, spot.x, spot.y, r, "160,225,255", 6, on * flick);
    many(3, (j) => {
      const a = rnd(step * 5 + i * 13 + j) * TAU;
      const b = a + 1.6 + 2 * rnd(step + i * 3 + j);
      bolt(
        g,
        {
          x: spot.x + Math.cos(a) * r * 0.95,
          y: spot.y + Math.sin(a) * r * 0.95,
        },
        {
          x: spot.x + Math.cos(b) * r * 0.95,
          y: spot.y + Math.sin(b) * r * 0.95,
        },
        step * 11 + i * 5 + j,
        "80,170,255",
        2.3,
        on,
        12,
      );
    });
  });
  s.zone.links.forEach(([from, to], i) => {
    if (rnd(step * 7 + i) < 0.42) return;
    const far = Math.hypot(from.x - s.tile.x, from.y - s.tile.y);
    bolt(
      g,
      from,
      to,
      step * 19 + i,
      "90,180,255",
      3.6,
      live * seg(t, 420 + far * 0.22, 540 + far * 0.22),
      16,
    );
  });
  s.hurt.forEach((unit, i) => {
    const k = seg(t, 560 + i * 60, 1250 + i * 60);
    if (k <= 0 || k >= 1) return;
    glow(g, unit.x, unit.y, 130, "210,240,255", (1 - k) * flick);
    shock(g, unit.x, unit.y, k, 140, "190,232,255", 13);
    sparks(g, unit.x, unit.y, k, {
      count: 20,
      reach: 160,
      seed: 31 + i,
      color: "170,225,255",
      drop: 70,
    });
    many(4, (j) => {
      const a = (j / 4) * TAU + rnd(step + j);
      bolt(
        g,
        { x: unit.x, y: unit.y },
        { x: unit.x + Math.cos(a) * 84, y: unit.y + Math.sin(a) * 84 },
        step * 3 + j + i,
        "120,200,255",
        3,
        1 - k,
        14,
      );
    });
  });
};

const spy = (g, s, t) => {
  const red = "255,60,60";
  const eye = { x: s.tile.x, y: s.tile.y };
  const goal = s.target || s.me;
  const base = Math.atan2(goal.y - eye.y, goal.x - eye.x);
  const reach = Math.hypot(goal.x - eye.x, goal.y - eye.y) + 130;
  const lock = easeBoth(seg(t, 450, 1050));
  const turn = base + (1 - lock) * Math.sin(seg(t, 300, 1050) * 7) * 0.75;
  const half = mix(0.3, Math.min(0.35, 95 / reach), lock);
  const on = gate(t, 280, 420, 1500, 1750);
  dim(g, s, 0.55 * gate(t, 0, 300, 1750, 2200), [goal]);
  layer(
    g,
    on * (0.75 + 0.2 * rnd(beat(t, 70))),
    () => {
      g.beginPath();
      g.moveTo(eye.x, eye.y);
      g.arc(eye.x, eye.y, reach, turn - half, turn + half);
      g.closePath();
      const fill = g.createRadialGradient(
        eye.x,
        eye.y,
        10,
        eye.x,
        eye.y,
        reach,
      );
      fill.addColorStop(0, rgba(red, 0.75));
      fill.addColorStop(0.7, rgba(red, 0.28));
      fill.addColorStop(1, rgba(red, 0.1));
      g.fillStyle = fill;
      g.fill();
      g.clip();
      const scan = ((t / 620) % 1) * reach;
      g.beginPath();
      g.arc(eye.x, eye.y, scan, 0, TAU);
      g.strokeStyle = rgba("255,160,160", 0.8);
      g.lineWidth = 8;
      g.stroke();
    },
    true,
  );
  glow(g, eye.x, eye.y, 120, red, gate(t, 100, 300, 1600, 1900));
  tile(g, s, eye.x, eye.y, mix(1, 1.6, easeBack(seg(t, 0, 240))), {
    alpha: 1 - seg(t, 1650, 1950),
    rim: red,
  });
  const seen = gate(t, 820, 1000, 1650, 1950);
  const size = mix(150, goal.r + 34, easeOut(seg(t, 820, 1120)));
  layer(g, seen, () => {
    g.save();
    g.beginPath();
    g.rect(goal.x - size, goal.y - size, size * 2, size * 2);
    g.clip();
    g.fillStyle = "rgba(255,40,40,0.16)";
    g.fillRect(goal.x - size, goal.y - size, size * 2, size * 2);
    g.fillStyle = "rgba(0,0,0,0.28)";
    for (let q = -size; q < size; q += 7) {
      g.fillRect(goal.x - size, goal.y + q, size * 2, 2.5);
    }
    g.restore();
    g.strokeStyle = "#fff";
    g.lineWidth = 6;
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].forEach(([px, py]) => {
      g.beginPath();
      g.moveTo(goal.x + px * size, goal.y + py * (size - 28));
      g.lineTo(goal.x + px * size, goal.y + py * size);
      g.lineTo(goal.x + px * (size - 28), goal.y + py * size);
      g.stroke();
    });
    const low = goal.y - size < 34;
    const ty = low ? goal.y + size + 20 : goal.y - size - 16;
    g.font = "900 23px Inter, Arial, sans-serif";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillStyle = "#fff";
    g.fillText("REC", goal.x - size + 24, ty);
    if (beat(t, 220) % 2) {
      g.beginPath();
      g.arc(goal.x - size + 9, ty, 8, 0, TAU);
      g.fillStyle = "#ff3030";
      g.fill();
    }
  });
  const snap = gate(t, 1250, 1275, 1290, 1520);
  layer(g, snap * 0.85, () => {
    g.fillStyle = "#fff";
    g.fillRect(goal.x - size, goal.y - size, size * 2, size * 2);
  });
  glow(g, goal.x, goal.y, 230, WHITE, snap * 0.8);
  if (s.target) {
    many(3, (i) => {
      const k = easeOut(seg(t, 1290 + i * 60, 1600 + i * 60));
      if (k <= 0) return;
      const side = i - 1;
      card(g, goal.x + side * 50 * k, goal.y + above(s, goal, 92) * k, 72, {
        turn: side * 0.22,
        alpha: gate(t, 1290, 1400, 1850, 2120) * 0.92,
        color: red,
        icon: () => place(g, 0, 0, 0, 0.9, () => signs[1](g)),
      });
    });
  }
  deal(g, s, t, 1400, { color: "255,110,110" });
};

const paper = (g, i) => {
  g.fillStyle = "rgba(0,0,0,0.35)";
  g.fillRect(-20, -26, 46, 60);
  g.fillStyle = i % 3 ? "#f7f3e8" : "#e8d28c";
  g.fillRect(-23, -30, 46, 60);
  g.strokeStyle = "rgba(60,50,30,0.6)";
  g.lineWidth = 1.5;
  g.strokeRect(-23, -30, 46, 60);
  many(6, (row) => {
    const black = rnd(i * 9 + row) > 0.55;
    g.fillStyle = black ? "#14120e" : "#a59c86";
    g.fillRect(-17, -22 + row * 8.5, 18 + 16 * rnd(i * 5 + row), black ? 6 : 3);
  });
};

const papers = (g, s, t) => {
  const { x, y } = s.tile;
  const { me } = s;
  const center = {
    x: clamp((x + me.x) / 2, 210, s.width - 210),
    y: clamp((y + me.y) / 2, 150, s.height - 150),
  };
  dim(g, s, 0.48 * gate(t, 0, 300, 1750, 2250), [me]);
  wake(g, s, t, "245,205,90", 360);
  many(30, (i) => {
    const start = 360 + i * 9;
    const k = seg(t, start, start + 1250);
    if (k <= 0 || k >= 1) return;
    const turn = TAU * rnd(i + 11) + k * 3.4;
    const far = (70 + 230 * rnd(i + 21)) * easeOut(clamp(k * 1.7));
    const ox = mix(x, center.x, easeOut(clamp(k * 2)));
    const oy = mix(y, center.y, easeOut(clamp(k * 2)));
    place(
      g,
      ox + Math.cos(turn) * far,
      oy + Math.sin(turn) * far * 0.68 + 60 * k * k,
      Math.sin(k * 9 + i) * 0.9 + i,
      0.9 + 0.5 * rnd(i + 31),
      () => {
        g.scale(Math.max(0.12, Math.abs(Math.cos(k * 8 + i))), 1);
        layer(g, gate(k, 0, 0.06, 0.7, 1), () => paper(g, i));
      },
    );
  });
  const hit = seg(t, 900, 1030);
  const out = seg(t, 1600, 1900);
  if (hit > 0 && out < 1) {
    const jolt = gate(t, 1030, 1040, 1040, 1200) * 7;
    shock(g, center.x, center.y, seg(t, 1030, 1500), 280, "255,120,100", 16);
    layer(g, Math.min(1, hit * 2) * (1 - out), () =>
      place(
        g,
        center.x + (rnd(beat(t, 30)) - 0.5) * jolt,
        center.y + (rnd(beat(t, 30) + 3) - 0.5) * jolt,
        -0.2,
        mix(2.6, 1, easeIn(hit)),
        () => {
          g.font = "900 46px Inter, Arial, sans-serif";
          const wide = Math.min(380, g.measureText(s.words.secret).width + 56);
          box(g, -wide / 2, -44, wide, 88, 10);
          g.fillStyle = "rgba(255,246,230,0.94)";
          g.fill();
          g.strokeStyle = "#c81e1e";
          g.lineWidth = 8;
          g.stroke();
          box(g, -wide / 2 + 10, -34, wide - 20, 68, 5);
          g.lineWidth = 2.5;
          g.stroke();
          g.fillStyle = "#c81e1e";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(s.words.secret, 0, 3, wide - 40);
        },
      ),
    );
  }
  deal(g, s, t, 1330, {
    from: center,
    count: 3,
    gap: 90,
    color: "245,205,90",
  });
};

export const SCENES = {
  "rocket-pack": { ms: 2150, draw: rocket },
  "laser-turret": { ms: 1700, hit: 830, draw: laser },
  "emp-pulse-array": { ms: 2000, draw: emp },
  "first-aid-kit": { ms: 1950, hit: 700, draw: aid },
  "map-token": { ms: 2200, draw: atlas },
  payphone: { ms: 2150, draw: phone },
  "helium-balloons": { ms: 2250, draw: balloons },
  "xl-slushie": { ms: 2050, hit: 1120, draw: slushie },
  zazoom: { ms: 2350, draw: fortune },
  brazier: { ms: 2200, draw: brazier },
  "daily-bugle": { ms: 2350, draw: bugle },
  "astral-ring": { ms: 2300, draw: astral },
  "electrified-floor": { ms: 1750, hit: 560, draw: floor },
  "security-camera": { ms: 2300, draw: spy },
  "secret-documents": { ms: 2250, draw: papers },
};

export const tokenFxMs = (id) => SCENES[id]?.ms || 0;
export const tokenHitAt = (id) => SCENES[id]?.hit || 0;
