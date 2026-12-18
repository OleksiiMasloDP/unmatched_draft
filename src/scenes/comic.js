import {
  TAU,
  bend,
  clamp,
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

export const INK = "#0c0908";
export const PAPER = "#f4ead4";
export const RED = "#cf1720";
export const GOLD = "#f4bd12";
export const LOUD = '"Dela Gothic One"';
export const HAND = '"Neucha"';

export const beat = (t, ms = 83) => Math.floor(t / ms);
export const many = (count, each) => {
  for (let i = 0; i < count; i++) each(i);
};
const base = import.meta.env?.BASE_URL || "/";
let fonts = null;
export const loadFonts = () => {
  if (fonts || typeof FontFace === "undefined") return fonts;
  const ranges = { latin: "U+0000-00FF,U+2000-206F", cyrillic: "U+0400-04FF" };
  fonts = Promise.all(
    [
      ["Dela Gothic One", "dela-gothic-one"],
      ["Neucha", "neucha"],
    ].flatMap(([family, file]) =>
      Object.entries(ranges).map(async ([part, unicodeRange]) => {
        const face = new FontFace(
          family,
          `url(${base}fonts/${file}-${part}.woff2)`,
          { unicodeRange },
        );
        await face.load();
        document.fonts.add(face);
      }),
    ),
  ).catch(() => {});
  return fonts;
};

const TONES = {
  red: [12, 9, 8, 207, 23, 32, 244, 234, 212],
  gold: [12, 9, 8, 226, 152, 10, 255, 232, 150],
  grey: [16, 16, 18, 122, 122, 118, 226, 224, 214],
  green: [6, 16, 8, 46, 158, 62, 214, 246, 190],
  violet: [14, 6, 26, 122, 44, 178, 238, 214, 250],
  blue: [6, 12, 26, 30, 104, 164, 214, 238, 244],
  pink: [24, 6, 18, 224, 60, 132, 255, 222, 232],
  night: [4, 4, 8, 110, 12, 18, 226, 40, 44],
};

const plates = new Map();
const plateOf = (image, crop, tone) => {
  const key = `${image.src}|${crop}|${tone}`;
  if (plates.has(key)) return plates.get(key);
  const [cx, cy, cw, ch] = crop;
  const iw = image.naturalWidth;
  const ih = image.naturalHeight;
  const width = 460;
  const height = Math.round((width * ch * ih) / (cw * iw));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingQuality = "high";
  g.drawImage(image, cx * iw, cy * ih, cw * iw, ch * ih, 0, 0, width, height);
  const data = g.getImageData(0, 0, width, height);
  const px = data.data;
  const histogram = new Uint32Array(256);
  for (let i = 0; i < px.length; i += 16) {
    histogram[(px[i] * 77 + px[i + 1] * 151 + px[i + 2] * 28) >> 8] += 1;
  }
  const total = px.length / 16;
  let low = 0;
  let high = 255;
  for (let sum = 0; low < 255 && sum < total * 0.05; low++)
    sum += histogram[low];
  for (let sum = 0; high > 0 && sum < total * 0.05; high--)
    sum += histogram[high];
  const span = Math.max(40, high - low);
  const ramp = TONES[tone];
  const pitch = TAU / 7.5;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const light =
        ((px[i] * 77 + px[i + 1] * 151 + px[i + 2] * 28) / 256 - low) / span;
      const dot =
        (Math.cos((x + y) * pitch * 0.7) + Math.cos((x - y) * pitch * 0.7)) / 4;
      if (ramp) {
        const value = light + dot * 0.42;
        const step = value < 0.27 ? 0 : value < 0.63 ? 3 : 6;
        px[i] = ramp[step];
        px[i + 1] = ramp[step + 1];
        px[i + 2] = ramp[step + 2];
      } else {
        const vivid =
          (Math.max(px[i], px[i + 1], px[i + 2]) -
            Math.min(px[i], px[i + 1], px[i + 2])) /
          255;
        const value = light + vivid * 0.42 + dot * 0.24;
        if (value < 0.2) {
          px[i] = 12;
          px[i + 1] = 9;
          px[i + 2] = 8;
        } else {
          const mean = (px[i] + px[i + 1] + px[i + 2]) / 3;
          const lift = value < 0.42 ? 0.78 : value < 0.72 ? 1.04 : 1.28;
          for (let j = 0; j < 3; j++) {
            const rich = mean + (px[i + j] - mean) * 1.45;
            px[i + j] = Math.round((rich * lift) / 22) * 22;
          }
        }
      }
    }
  }
  g.putImageData(data, 0, 0);
  if (plates.size > 60) plates.delete(plates.keys().next().value);
  plates.set(key, canvas);
  return canvas;
};

const pictureOf = (s, name) =>
  name === "me"
    ? s.me.image
    : name === "foe"
      ? s.target?.image
      : s.arts?.[name];

export const art = (g, s, box, name, crop, options = {}) => {
  const { tone = "ink", zoom = 1, x = 0, y = 0, flip = 1, turn = 0 } = options;
  const image = pictureOf(s, name);
  if (!image?.complete || !image.naturalWidth) return;
  const plate = plateOf(image, crop, tone);
  const scale = Math.max(box.w / plate.width, box.h / plate.height) * zoom;
  g.save();
  g.translate(box.cx + x * box.w, box.cy + y * box.h);
  g.rotate(turn);
  g.scale(scale * flip, scale);
  g.drawImage(plate, -plate.width / 2, -plate.height / 2);
  g.restore();
};

export const fill = (g, box, color) => {
  g.fillStyle = color;
  g.fillRect(box.x - 4, box.y - 4, box.w + 8, box.h + 8);
};

export const focus = (g, box, options = {}) => {
  const {
    x = 0.5,
    y = 0.5,
    color = INK,
    inner = 0.34,
    count = 46,
    seed = 1,
    wide = 0.05,
  } = options;
  const cx = box.x + box.w * x;
  const cy = box.y + box.h * y;
  const far = Math.hypot(box.w, box.h);
  g.fillStyle = color;
  g.beginPath();
  many(count, (i) => {
    const angle = ((i + rnd(seed * 31 + i) * 0.9) / count) * TAU;
    const near = far * inner * (0.75 + 0.6 * rnd(seed * 17 + i));
    const half = wide * (0.25 + rnd(seed * 7 + i));
    g.moveTo(cx + Math.cos(angle) * near, cy + Math.sin(angle) * near);
    g.lineTo(
      cx + Math.cos(angle - half) * far,
      cy + Math.sin(angle - half) * far,
    );
    g.lineTo(
      cx + Math.cos(angle + half) * far,
      cy + Math.sin(angle + half) * far,
    );
    g.closePath();
  });
  g.fill();
};

export const streaks = (g, box, options = {}) => {
  const { angle = 0, color = INK, count = 26, seed = 1, thick = 9 } = options;
  const far = Math.hypot(box.w, box.h);
  place(g, box.cx, box.cy, angle, 1, () => {
    g.fillStyle = color;
    g.beginPath();
    many(count, (i) => {
      const y = (rnd(seed * 13 + i) - 0.5) * far;
      const x = (rnd(seed * 29 + i) - 0.5) * far;
      const long = far * (0.25 + 0.5 * rnd(seed * 5 + i));
      const high = thick * (0.3 + rnd(seed * 3 + i));
      g.moveTo(x - long / 2, y);
      g.lineTo(x + long / 2, y - high / 2);
      g.lineTo(x + long / 2, y + high / 2);
      g.closePath();
    });
    g.fill();
  });
};

export const dots = (g, box, color, options = {}) => {
  const { step = 17, from = 0, to = 1, angle = -1 } = options;
  g.fillStyle = color;
  g.beginPath();
  for (let row = 0; row * step * 0.5 < box.h + step; row++) {
    for (let col = 0; col * step < box.w + step; col++) {
      const x = col * step + (row % 2) * step * 0.5;
      const y = row * step * 0.5;
      const part = angle < 0 ? 1 - y / box.h : y / box.h;
      const r = step * 0.46 * clamp((part - from) / (to - from));
      if (r < 0.8) continue;
      g.moveTo(box.x + x + r, box.y + y);
      g.arc(box.x + x, box.y + y, r, 0, TAU);
    }
  }
  g.fill();
};

const trace = (g, points, rough = 0, seed = 1) => {
  g.beginPath();
  points.forEach((point, i) => {
    const next = points[(i + 1) % points.length];
    many(rough ? 5 : 1, (j) => {
      const k = j / 5;
      const off = j ? rough : 0;
      g.lineTo(
        mix(point.x, next.x, k) + (rnd(seed + i * 9 + j) - 0.5) * off,
        mix(point.y, next.y, k) + (rnd(seed + i * 9 + j + 50) - 0.5) * off,
      );
    });
  });
  g.closePath();
};

const SIDES = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };

export const panel = (g, s, t, options, paint) => {
  const { q, at = 0, from = "left", turn = 0, seed = 3, rough = 7 } = options;
  const small = options.points ? 0.72 : 1;
  if (t < at) return;
  const k = easeOut(seg(t, at, at + 150));
  const thud = gate(t, at + 120, at + 135, at + 150, at + 300);
  const points =
    options.points ||
    q.map(([x, y]) => ({
      x: (x / 100) * s.width,
      y: (y / 100) * s.height,
    }));
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const box = { x: Math.min(...xs), y: Math.min(...ys) };
  box.w = Math.max(...xs) - box.x;
  box.h = Math.max(...ys) - box.y;
  box.cx = box.x + box.w / 2;
  box.cy = box.y + box.h / 2;
  const side = SIDES[from];
  g.save();
  g.translate(
    box.cx + (side ? side[0] * (1 - k) * s.width : 0),
    box.cy + (side ? side[1] * (1 - k) * s.height : 0),
  );
  g.rotate(turn + (1 - k) * 0.12);
  const size = side ? 1 + thud * 0.025 : mix(1.7, 1, k) + thud * 0.02;
  g.scale(size, size);
  g.translate(-box.cx, -box.cy);
  if (!side) g.globalAlpha *= Math.min(1, k * 2);
  g.save();
  g.translate(13 * small, 15 * small);
  trace(g, points);
  g.fillStyle = "rgba(0,0,0,0.75)";
  g.fill();
  g.restore();
  trace(g, points, rough * 0.7, seed);
  g.lineJoin = "miter";
  g.strokeStyle = PAPER;
  g.lineWidth = 25 * small;
  g.stroke();
  g.fillStyle = INK;
  g.fill();
  g.save();
  g.clip();
  paint(box, t - at);
  g.restore();
  [
    [11, 0],
    [4, 40],
  ].forEach(([width, shift]) => {
    trace(g, points, rough, seed + shift);
    g.strokeStyle = INK;
    g.lineWidth = width * small;
    g.stroke();
  });
  g.restore();
};

export const wash = (g, s, alpha) => {
  if (alpha <= 0) return;
  layer(g, alpha, () => {
    g.fillStyle = "rgba(8,6,6,0.8)";
    g.fillRect(0, 0, s.width, s.height);
  });
};

const letters = new Map();
const lettering = (text, size, color, edge) => {
  const key = [text, size, color, edge].join("|");
  if (letters.has(key)) return letters.get(key);
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d");
  const font = `${size}px ${LOUD}, Impact, "Arial Black", sans-serif`;
  g.font = font;
  const signs = [...text].map((sign, i) => ({
    sign,
    wide: g.measureText(sign).width * 0.93,
    grow: 0.9 + 0.28 * rnd(i * 3 + size + text.length),
    turn: (rnd(i * 5 + 7) - 0.5) * 0.18,
    lift: (rnd(i * 7 + 2) - 0.5) * size * 0.16,
  }));
  const wide = signs.reduce((sum, item) => sum + item.wide * item.grow, 0);
  const pad = size * 0.6;
  canvas.width = Math.ceil(wide + pad * 2);
  canvas.height = Math.ceil(size * 2.1);
  const pass = (paint) => {
    let x = pad;
    g.font = font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "miter";
    g.miterLimit = 3;
    for (const item of signs) {
      const step = item.wide * item.grow;
      g.save();
      g.translate(x + step / 2, canvas.height / 2 + item.lift);
      g.rotate(item.turn);
      g.transform(1, 0, -0.14, 1, 0, 0);
      g.scale(item.grow, item.grow);
      paint(item.sign);
      g.restore();
      x += step;
    }
  };
  pass((sign) => {
    g.fillStyle = color;
    g.fillText(sign, 0, 0);
  });
  g.globalCompositeOperation = "source-atop";
  const step = Math.max(7, size / 11);
  g.fillStyle = "rgba(12,9,8,0.5)";
  for (let row = 0; row * step * 0.5 < canvas.height; row++) {
    const part = (row * step * 0.5) / canvas.height;
    const r = step * 0.5 * clamp((part - 0.42) * 2.6);
    if (r < 0.7) continue;
    for (let col = 0; col * step < canvas.width; col++) {
      g.beginPath();
      g.arc(col * step + (row % 2) * step * 0.5, row * step * 0.5, r, 0, TAU);
      g.fill();
    }
  }
  g.globalCompositeOperation = "destination-over";
  pass((sign) => {
    g.strokeStyle = edge;
    g.lineWidth = size * 0.13;
    g.strokeText(sign, 0, 0);
  });
  pass((sign) => {
    g.strokeStyle = INK;
    g.lineWidth = size * 0.26;
    g.strokeText(sign, 0, 0);
  });
  for (let i = 1; i <= 8; i++) {
    g.save();
    g.translate(i * size * 0.016, i * size * 0.02);
    pass((sign) => {
      g.strokeStyle = INK;
      g.lineWidth = size * 0.24;
      g.strokeText(sign, 0, 0);
    });
    g.restore();
  }
  if (!document.fonts || document.fonts.check(`40px ${LOUD}`, text)) {
    letters.set(key, canvas);
  }
  return canvas;
};

export const sfx = (g, s, text, options) => {
  const {
    x,
    y,
    size = 120,
    turn = -0.1,
    color = RED,
    edge = PAPER,
    t,
    at,
    end = 9e9,
    wide = 0.94,
  } = options;
  if (t < at || t > end + 120) return;
  const image = lettering(text, Math.round(size), color, edge);
  const fit = Math.min(1, (s.width * wide) / image.width);
  const k = seg(t, at, at + 110);
  const shake = (1 - seg(t, at, at + 380)) * 11;
  const half = {
    x: Math.min(s.width / 2, (image.width * fit) / 2 - size * 0.3),
    y: size * fit * 0.62,
  };
  const px = clamp(x, half.x, s.width - half.x);
  const py = clamp(y, half.y, s.height - half.y);
  layer(g, Math.min(1, k * 2) * (1 - seg(t, end, end + 120)), () =>
    place(
      g,
      px + (rnd(beat(t, 42)) - 0.5) * shake,
      py + (rnd(beat(t, 42) + 5) - 0.5) * shake,
      turn,
      fit * mix(2.1, 1, easeOut(k)),
      () => g.drawImage(image, -image.width / 2, -image.height / 2),
    ),
  );
};

export const caption = (g, s, text, options) => {
  const {
    x,
    y,
    t,
    at,
    end = 9e9,
    size = 43,
    color = GOLD,
    turn = -0.02,
  } = options;
  if (!text || t < at || t > end) return;
  const k = easeOut(seg(t, at, at + 110));
  g.font = `${size}px ${HAND}, "Comic Sans MS", sans-serif`;
  const line = text.toUpperCase();
  const half = g.measureText(line).width / 2 + size * 0.42;
  const px = clamp(x, half + 14, s.width - half - 14);
  layer(g, k, () =>
    place(g, px - (1 - k) * 60, y, turn, 1, () => {
      const high = size * 0.66;
      const points = [
        { x: -half, y: -high },
        { x: half + 5, y: -high - 4 },
        { x: half, y: high },
        { x: -half - 6, y: high + 3 },
      ];
      g.save();
      g.translate(7, 8);
      trace(g, points);
      g.fillStyle = INK;
      g.fill();
      g.restore();
      trace(g, points, 3, 5);
      g.fillStyle = color;
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.stroke();
      g.fillStyle = INK;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(line, 0, 3);
    }),
  );
};

export const splat = (g, x, y, r, seed = 1, color = INK, alpha = 1) => {
  if (r <= 0) return;
  layer(g, alpha, () => {
    g.fillStyle = color;
    g.beginPath();
    many(34, (i) => {
      const angle = (i / 34) * TAU;
      const far =
        i % 3 === 0
          ? r * (0.9 + 1.15 * rnd(seed * 11 + i) ** 2)
          : r * (0.52 + 0.16 * rnd(seed * 5 + i));
      g.lineTo(x + Math.cos(angle) * far, y + Math.sin(angle) * far);
    });
    g.closePath();
    g.fill();
    many(16, (i) => {
      const angle = TAU * rnd(seed * 3 + i);
      const far = r * (1.1 + 1.1 * rnd(seed * 7 + i));
      g.beginPath();
      g.ellipse(
        x + Math.cos(angle) * far,
        y + Math.sin(angle) * far,
        r * 0.12 * rnd(seed + i),
        r * 0.05 * rnd(seed + i + 9),
        angle,
        0,
        TAU,
      );
      g.fill();
    });
  });
};

export const burst = (g, x, y, r, seed, color, spikes = 15) => {
  g.beginPath();
  many(spikes * 2, (i) => {
    const angle = ((i + (rnd(seed + i) - 0.5) * 0.7) / (spikes * 2)) * TAU;
    const far = i % 2 ? r * 0.46 : r * (0.75 + 0.5 * rnd(seed * 9 + i));
    g.lineTo(x + Math.cos(angle) * far, y + Math.sin(angle) * far);
  });
  g.closePath();
  g.fillStyle = color;
  g.fill();
};

export const cracks = (g, x, y, r, seed, options = {}) => {
  const { color = INK, width = 6, count = 8 } = options;
  g.strokeStyle = color;
  g.lineJoin = "miter";
  many(count, (i) => {
    const angle = ((i + rnd(seed + i) * 0.8) / count) * TAU;
    let px = x;
    let py = y;
    many(5, (j) => {
      const far = (r * (j + 1)) / 5;
      const lean = angle + (rnd(seed * 3 + i * 7 + j) - 0.5) * 0.7;
      const nx = x + Math.cos(lean) * far;
      const ny = y + Math.sin(lean) * far;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(nx, ny);
      g.lineWidth = width * (1 - j / 6);
      g.stroke();
      px = nx;
      py = ny;
    });
  });
};

export const hole = (g, x, y, r, seed) => {
  cracks(g, x, y, r * 3.2, seed, { color: PAPER, width: 5, count: 7 });
  cracks(g, x, y, r * 2.6, seed + 4, { color: INK, width: 4, count: 6 });
  burst(g, x, y, r * 1.5, seed, PAPER, 8);
  burst(g, x, y, r * 1.05, seed + 2, INK, 8);
};

export const cut = (g, from, to, k, options = {}) => {
  const { width = 30, color = PAPER, rim = RED } = options;
  if (k <= 0) return;
  const tip = { x: mix(from.x, to.x, k), y: mix(from.y, to.y, k) };
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const blade = (wide, paint) => {
    const mid = { x: mix(from.x, tip.x, 0.6), y: mix(from.y, tip.y, 0.6) };
    g.beginPath();
    g.moveTo(from.x, from.y);
    g.lineTo(mid.x - Math.sin(angle) * wide, mid.y + Math.cos(angle) * wide);
    g.lineTo(tip.x, tip.y);
    g.lineTo(
      mid.x + Math.sin(angle) * wide * 0.5,
      mid.y - Math.cos(angle) * wide * 0.5,
    );
    g.closePath();
    g.fillStyle = paint;
    g.fill();
  };
  blade(width * 1.5, INK);
  blade(width, rim);
  blade(width * 0.5, color);
};

export const stroke = (g, points, k, color, width, seed = 1) => {
  const total = Math.floor((points.length - 1) * clamp(k) * 8);
  if (total < 1) return;
  const at = (i) => {
    const u = i / 8;
    const a = Math.min(points.length - 2, Math.floor(u));
    return {
      x: mix(points[a][0], points[a + 1][0], u - a),
      y: mix(points[a][1], points[a + 1][1], u - a),
    };
  };
  many(5, (hair) => {
    g.beginPath();
    for (let i = 0; i <= total; i++) {
      const p = at(i);
      const off = (hair - 2) * width * 0.2;
      g.lineTo(
        p.x + off + (rnd(seed + i + hair * 40) - 0.5) * width * 0.16,
        p.y + off * 0.7 + (rnd(seed + i + hair * 70) - 0.5) * width * 0.16,
      );
    }
    g.strokeStyle = color;
    g.lineWidth = width * (0.28 + 0.2 * rnd(seed + hair));
    g.lineCap = "round";
    g.lineJoin = "round";
    g.stroke();
  });
};

export const impact = (g, s, at, t, start, options = {}) => {
  const { seed = 1, size = 1, color = RED } = options;
  if (t < start) return;
  const frame = beat(t - start, 60);
  const r = 190 * size;
  if (frame < 5) {
    const grow = [0.7, 1.15, 1.05, 0.95, 0.8][frame];
    burst(g, at.x, at.y, r * grow * 1.22, seed + frame, INK, 16);
    burst(
      g,
      at.x,
      at.y,
      r * grow,
      seed + frame + 3,
      frame % 2 ? color : PAPER,
      16,
    );
    burst(
      g,
      at.x,
      at.y,
      r * grow * 0.58,
      seed + frame + 7,
      frame % 2 ? PAPER : INK,
      12,
    );
    if (frame > 1)
      burst(g, at.x, at.y, r * grow * 0.4, seed + frame + 9, GOLD, 11);
  }
  const k = seg(t, start + 60, start + 560);
  if (k > 0 && k < 1) {
    many(15, (i) => {
      const angle = ((i + rnd(seed + i)) / 15) * TAU;
      const near = r * (0.5 + 0.75 * easeOut(k));
      const long = r * 0.55 * (1 - k) * (0.5 + rnd(seed * 3 + i));
      g.beginPath();
      g.moveTo(at.x + Math.cos(angle) * near, at.y + Math.sin(angle) * near);
      g.lineTo(
        at.x + Math.cos(angle - 0.035) * (near + long),
        at.y + Math.sin(angle - 0.035) * (near + long),
      );
      g.lineTo(
        at.x + Math.cos(angle + 0.035) * (near + long),
        at.y + Math.sin(angle + 0.035) * (near + long),
      );
      g.closePath();
      g.fillStyle = i % 3 ? INK : color;
      g.strokeStyle = PAPER;
      g.lineWidth = 3;
      g.stroke();
      g.fill();
    });
    shards(g, at, k, seed, { reach: r, count: 9, size: 13 });
  }
};

export const shards = (g, at, k, seed, options = {}) => {
  const {
    reach = 200,
    count = 12,
    size = 16,
    color = INK,
    edge = PAPER,
  } = options;
  if (k <= 0 || k >= 1) return;
  many(count, (i) => {
    const angle = TAU * rnd(seed * 3 + i);
    const far = reach * (0.4 + 0.9 * rnd(seed * 7 + i)) * easeOut(k);
    place(
      g,
      at.x + Math.cos(angle) * far,
      at.y + Math.sin(angle) * far + reach * 0.7 * k * k,
      i + k * 8,
      (1 - k * 0.6) * (0.5 + rnd(seed + i)),
      () => {
        g.beginPath();
        many(4, (j) =>
          g.lineTo(
            Math.cos((j / 4) * TAU) * size * (0.6 + rnd(seed + i * 4 + j)),
            Math.sin((j / 4) * TAU) * size * (0.6 + rnd(seed + i * 4 + j + 9)),
          ),
        );
        g.closePath();
        g.strokeStyle = edge;
        g.lineWidth = 5;
        g.stroke();
        g.fillStyle = color;
        g.fill();
      },
    );
  });
};

export const still = (s, key, draw) => {
  if (s.stills[key]) return s.stills[key];
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1000 / s.width);
  canvas.width = Math.round(s.width * scale);
  canvas.height = Math.round(s.height * scale);
  const g = canvas.getContext("2d");
  g.scale(scale, scale);
  draw(g);
  s.stills[key] = canvas;
  return canvas;
};

export const piece = (g, s, image, points, motion = {}) => {
  const { x = 0, y = 0, turn = 0, size = 1, alpha = 1 } = motion;
  const cx = points.reduce((sum, p) => sum + p[0], 0) / points.length;
  const cy = points.reduce((sum, p) => sum + p[1], 0) / points.length;
  layer(g, alpha, () => {
    g.translate((cx / 100) * s.width + x, (cy / 100) * s.height + y);
    g.rotate(turn);
    g.scale(size, size);
    g.translate((-cx / 100) * s.width, (-cy / 100) * s.height);
    g.beginPath();
    points.forEach(([px, py]) =>
      g.lineTo((px / 100) * s.width, (py / 100) * s.height),
    );
    g.closePath();
    g.save();
    g.clip();
    g.drawImage(image, 0, 0, s.width, s.height);
    g.restore();
    g.strokeStyle = PAPER;
    g.lineWidth = 5;
    g.stroke();
  });
};

export const page = (g, s, t, options, draw) => {
  const { out = 1500, way = "up" } = options;
  const k = easeIn(seg(t, out, out + 170));
  wash(g, s, gate(t, 0, 110, out + 30, out + 190));
  if (k >= 1) return;
  g.save();
  if (k > 0) {
    const [dx, dy, turn] = {
      up: [0.1, -1.15, -0.15],
      left: [-1.15, 0.05, -0.12],
      right: [1.15, -0.05, 0.12],
      down: [0, 1.15, 0.2],
      zoom: [0, 0, 0],
    }[way];
    g.translate(s.width * (0.5 + dx * k), s.height * (0.5 + dy * k));
    g.rotate(turn * k);
    if (way === "zoom") {
      g.scale(1 + k * 1.6, 1 + k * 1.6);
      g.globalAlpha *= 1 - k;
    }
    g.translate(-s.width / 2, -s.height / 2);
  }
  draw();
  g.restore();
};

export const dash = (g, s, unit, from, to, t, start, end, options = {}) => {
  const { lift = 110, spin = 0, hold = 0 } = options;
  const k = seg(t, start, end);
  const eased = k * k * (3 - 2 * k);
  const path = bend(from, to, lift);
  const angle = (u) => {
    const a = path(clamp(u - 0.03));
    const b = path(clamp(u + 0.03));
    return Math.atan2(b.y - a.y, b.x - a.x);
  };
  const run = k > 0 && k < 1;
  if (run) {
    const tip = path(eased);
    place(g, tip.x, tip.y, angle(eased), 1, () => {
      many(13, (i) => {
        const y = (rnd(i + beat(t, 50) * 7) - 0.5) * unit.r * 2.5;
        const long = 110 + 240 * rnd(i * 3 + beat(t, 50));
        g.beginPath();
        g.moveTo(-unit.r * 0.5 - long, y);
        g.lineTo(-unit.r * 0.5, y - 5);
        g.lineTo(-unit.r * 0.5, y + 5);
        g.closePath();
        g.strokeStyle = INK;
        g.lineWidth = 6;
        g.stroke();
        g.fillStyle = i % 3 ? PAPER : RED;
        g.fill();
      });
    });
    many(3, (i) => {
      const u = clamp(eased - 0.1 * (3 - i));
      const at = path(u);
      portrait(g, unit, at.x, at.y, 1, spin * u, 0.2 + i * 0.12);
    });
  }
  const at = path(eased);
  if (t < hold || run)
    portrait(
      g,
      unit,
      at.x,
      at.y,
      1 + 0.3 * Math.sin(eased * Math.PI),
      spin * eased,
      1,
    );
};

const OUTLINES = {
  strip: [
    [0.02, 0.1],
    [1, 0],
    [0.97, 1],
    [0, 0.9],
  ],
  slant: [
    [0.16, 0],
    [1, 0.03],
    [0.84, 1],
    [0, 0.96],
  ],
  wedge: [
    [0, 0.16],
    [1, 0],
    [0.86, 1],
    [0.1, 0.8],
  ],
  kite: [
    [0.5, 0],
    [1, 0.42],
    [0.56, 1],
    [0, 0.5],
  ],
  eye: Array.from({ length: 22 }, (_, i) => {
    const u = i < 11 ? i / 11 : (22 - i) / 11;
    const lift = Math.sin(u * Math.PI) * 0.5;
    return [u, i < 11 ? 0.5 - lift : 0.5 + lift];
  }),
  round: Array.from({ length: 26 }, (_, i) => [
    0.5 + Math.cos((i / 26) * TAU) * 0.5,
    0.5 + Math.sin((i / 26) * TAU) * 0.5,
  ]),
  torn: [
    ...Array.from({ length: 13 }, (_, i) => [i / 12, 0.03 + 0.06 * rnd(i)]),
    ...Array.from({ length: 13 }, (_, i) => [
      1 - i / 12,
      0.9 + 0.1 * rnd(i + 20),
    ]),
  ],
  spiky: Array.from({ length: 30 }, (_, i) => {
    const far = i % 2 ? 0.37 : 0.44 + 0.07 * rnd(i);
    return [
      0.5 + Math.cos((i / 30) * TAU) * far,
      0.5 + Math.sin((i / 30) * TAU) * far,
    ];
  }),
};

export const beside = (s, unit, w, h, side = "up", gap = 20) => {
  const far = unit.r + gap;
  const spots = {
    up: [0, -far - h / 2],
    down: [0, far + h / 2],
    left: [-far - w / 2, 0],
    right: [far + w / 2, 0],
  };
  const fits = ([x, y]) =>
    unit.x + x - w / 2 > 12 &&
    unit.x + x + w / 2 < s.width - 12 &&
    unit.y + y - h / 2 > 12 &&
    unit.y + y + h / 2 < s.height - 12;
  const slides = ([x, y]) =>
    x
      ? unit.x + x - w / 2 > 12 && unit.x + x + w / 2 < s.width - 12
      : unit.y + y - h / 2 > 12 && unit.y + y + h / 2 < s.height - 12;
  const order = [side, "up", "down", "right", "left"];
  const pick =
    order.find((name) => fits(spots[name])) ||
    order.find((name) => slides(spots[name])) ||
    side;
  return {
    x: clamp(unit.x + spots[pick][0], w / 2 + 14, s.width - w / 2 - 14),
    y: clamp(unit.y + spots[pick][1], h / 2 + 14, s.height - h / 2 - 14),
  };
};

export const inset = (g, s, t, options, paint) => {
  const { at, w, h, shape = "strip", end = 9e9, leave = 140, flip } = options;
  if (t < (options.start || 0) || t > end + leave) return;
  const off = easeIn(seg(t, end, end + leave));
  const wide = flip ? Math.max(0.04, Math.abs(Math.cos(flip))) : 1;
  const points = OUTLINES[shape].map(([x, y]) => ({
    x: (x - 0.5) * w,
    y: (y - 0.5) * h,
  }));
  layer(g, 1 - off, () => {
    g.translate(at.x, at.y);
    g.scale((1 - off * 0.4) * wide, 1 - off * 0.4);
    panel(
      g,
      s,
      t,
      {
        points,
        at: options.start || 0,
        from: options.from || "punch",
        turn: options.turn,
        seed: options.seed,
        rough: ["eye", "round", "torn", "spiky"].includes(shape) ? 0 : 6,
      },
      paint,
    );
  });
};
