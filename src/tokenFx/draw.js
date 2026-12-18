export const TAU = Math.PI * 2;
export const clamp = (value, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));
export const seg = (t, from, to) => clamp((t - from) / (to - from));
export const mix = (a, b, k) => a + (b - a) * k;
export const easeOut = (k) => 1 - (1 - k) ** 3;
export const easeIn = (k) => k ** 3;
export const easeBoth = (k) =>
  k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
export const easeBack = (k) =>
  Math.max(0, 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
export const gate = (t, a, b, c, d) => Math.min(seg(t, a, b), 1 - seg(t, c, d));
export const rnd = (seed) => {
  let x = Math.imul((seed + 1) | 0, 0x9e3779b1);
  x = Math.imul(x ^ (x >>> 15), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};
export const bend = (from, to, lift) => {
  const peak = {
    x: (from.x + to.x) / 2,
    y: Math.max(20, Math.min(from.y, to.y) - lift),
  };
  return (k) => ({
    x: (1 - k) ** 2 * from.x + 2 * k * (1 - k) * peak.x + k ** 2 * to.x,
    y: (1 - k) ** 2 * from.y + 2 * k * (1 - k) * peak.y + k ** 2 * to.y,
  });
};

const sprites = new Map();
const sprite = (color) => {
  if (sprites.has(color)) return sprites.get(color);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d");
  const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fill.addColorStop(0, `rgba(${color},1)`);
  fill.addColorStop(0.35, `rgba(${color},0.5)`);
  fill.addColorStop(0.7, `rgba(${color},0.12)`);
  fill.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = fill;
  g.fillRect(0, 0, 128, 128);
  sprites.set(color, canvas);
  return canvas;
};

export const rgba = (color, alpha) => `rgba(${color},${clamp(alpha)})`;

export const layer = (g, alpha, paint, add = false) => {
  if (alpha <= 0.004) return;
  g.save();
  g.globalAlpha *= clamp(alpha);
  if (add) g.globalCompositeOperation = "lighter";
  paint();
  g.restore();
};

export const place = (g, x, y, turn, scale, paint) => {
  if (Math.abs(scale) < 0.001) return;
  g.save();
  g.translate(x, y);
  if (turn) g.rotate(turn);
  g.scale(scale, scale);
  paint();
  g.restore();
};

export const glow = (g, x, y, r, color, alpha = 1) =>
  layer(
    g,
    alpha,
    () => g.drawImage(sprite(color), x - r, y - r, r * 2, r * 2),
    true,
  );

export const puff = (g, x, y, r, color, alpha = 1) =>
  layer(g, alpha, () => g.drawImage(sprite(color), x - r, y - r, r * 2, r * 2));

export const ring = (g, x, y, r, color, width, alpha = 1, squash = 1) => {
  if (r <= 0 || width <= 0) return;
  layer(g, alpha, () => {
    g.beginPath();
    g.ellipse(x, y, r, r * squash, 0, 0, TAU);
    g.strokeStyle = rgba(color, 1);
    g.lineWidth = width;
    g.stroke();
  });
};

export const line = (g, points, color, width, alpha = 1, add = false) => {
  if (points.length < 2) return;
  layer(
    g,
    alpha,
    () => {
      g.beginPath();
      points.forEach((point, i) =>
        i ? g.lineTo(point.x, point.y) : g.moveTo(point.x, point.y),
      );
      g.strokeStyle = rgba(color, 1);
      g.lineWidth = width;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.stroke();
    },
    add,
  );
};

export const jagged = (from, to, seed, size) => {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const steps = Math.max(3, Math.round(length / 20));
  const side = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
  return Array.from({ length: steps + 1 }, (_, i) => {
    const off = i && i < steps ? (rnd(seed * 71 + i) - 0.5) * 2 * size : 0;
    return {
      x: mix(from.x, to.x, i / steps) + side.x * off,
      y: mix(from.y, to.y, i / steps) + side.y * off,
    };
  });
};

export const bolt = (g, from, to, seed, color, width, alpha = 1, size = 12) => {
  const path = jagged(from, to, seed, size);
  line(g, path, color, width * 4, alpha * 0.28, true);
  line(g, path, color, width * 1.9, alpha * 0.9, true);
  line(g, path, "255,255,255", width * 0.8, alpha);
};

export const sparks = (g, x, y, k, options) => {
  const {
    count = 16,
    reach = 120,
    color = "255,220,140",
    seed = 1,
    width = 4,
    drop = 0,
    from = 0,
    span = TAU,
  } = options;
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < count; i++) {
    const angle = from + span * ((i + rnd(seed + i)) / count);
    const far = reach * (0.45 + 0.75 * rnd(seed * 3 + i));
    const at = (q) => ({
      x: x + Math.cos(angle) * far * easeOut(clamp(q)),
      y: y + Math.sin(angle) * far * easeOut(clamp(q)) + drop * q * q,
    });
    line(
      g,
      [at(k - 0.09), at(k)],
      color,
      width * (1 - k * 0.7),
      1 - k ** 2,
      true,
    );
  }
};

export const shock = (g, x, y, k, reach, color, width = 12) => {
  if (k <= 0 || k >= 1) return;
  ring(g, x, y, reach * easeOut(k), color, width * (1 - k) + 1, (1 - k) ** 1.3);
};

export const dim = (g, s, alpha, spots = []) => {
  if (alpha <= 0.004) return;
  g.fillStyle = rgba("5,8,20", alpha);
  g.fillRect(0, 0, s.width, s.height);
  g.save();
  g.globalCompositeOperation = "destination-out";
  for (const spot of spots) {
    const r = s.radius * 1.9;
    g.drawImage(sprite("0,0,0"), spot.x - r, spot.y - r, r * 2, r * 2);
  }
  g.restore();
};

export const box = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};

const cover = (g, image, x, y, size) => {
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  const side = Math.min(w, h);
  g.drawImage(image, (w - side) / 2, 0, side, side, x, y, size, size);
};
const ready = (image) => image?.complete && image.naturalWidth > 0;

export const tile = (g, s, x, y, scale, options = {}) => {
  const { turn = 0, alpha = 1, rim = "255,214,92", flash = 0 } = options;
  layer(g, alpha, () =>
    place(g, x, y, turn, scale, () => {
      g.fillStyle = "rgba(0,0,0,0.4)";
      box(g, -33, -27, 70, 70, 10);
      g.fill();
      box(g, -35, -35, 70, 70, 9);
      g.fillStyle = "#181a1f";
      g.fill();
      g.save();
      g.clip();
      if (ready(s.art)) g.drawImage(s.art, -35, -35, 70, 70);
      if (flash > 0) {
        g.fillStyle = rgba("255,255,255", flash);
        g.fillRect(-35, -35, 70, 70);
      }
      g.restore();
      g.strokeStyle = rgba(rim, 1);
      g.lineWidth = 3;
      g.stroke();
    }),
  );
};

export const portrait = (g, unit, x, y, scale = 1, turn = 0, alpha = 1) => {
  layer(g, alpha, () =>
    place(g, x, y, turn, scale, () => {
      g.beginPath();
      g.arc(0, 0, unit.r, 0, TAU);
      g.fillStyle = "#1e293b";
      g.fill();
      if (ready(unit.image)) {
        g.save();
        g.clip();
        cover(g, unit.image, -unit.r, -unit.r, unit.r * 2);
        g.restore();
      }
      g.strokeStyle = unit.owner === "p1" ? "#4f7cff" : "#ff4f6d";
      g.lineWidth = 5;
      g.stroke();
    }),
  );
};

export const card = (g, x, y, height, options = {}) => {
  const { turn = 0, alpha = 1, color = "250,204,21", flip = 1, icon } = options;
  layer(g, alpha, () =>
    place(g, x, y, turn, height / 100, () => {
      g.scale(Math.max(0.03, Math.abs(flip)), 1);
      g.fillStyle = "rgba(0,0,0,0.35)";
      box(g, -33, -45, 72, 100, 8);
      g.fill();
      box(g, -36, -50, 72, 100, 8);
      g.fillStyle = "#f3ead6";
      g.fill();
      box(g, -31, -45, 62, 90, 5);
      const fill = g.createLinearGradient(-30, -45, 30, 45);
      fill.addColorStop(0, "#2a3350");
      fill.addColorStop(1, "#10162a");
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = rgba(color, 1);
      g.lineWidth = 2.5;
      g.stroke();
      if (icon) icon();
      else {
        g.beginPath();
        g.moveTo(0, -20);
        g.lineTo(15, 0);
        g.lineTo(0, 20);
        g.lineTo(-15, 0);
        g.closePath();
        g.fillStyle = rgba(color, 1);
        g.fill();
      }
    }),
  );
};

export const star = (g, x, y, r, color, alpha, turn = 0) =>
  layer(
    g,
    alpha,
    () =>
      place(g, x, y, turn, r, () => {
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const far = i % 2 ? 0.2 : 1;
          const angle = (i / 8) * TAU;
          g.lineTo(Math.cos(angle) * far, Math.sin(angle) * far);
        }
        g.closePath();
        g.fillStyle = rgba(color, 1);
        g.fill();
      }),
    true,
  );
