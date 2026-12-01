export const W = 280;
export const H = 400;

export const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

export const rrPath = (x, y, w, h, r) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

export const ringMask = (pad) => {
  const outer = rrPath(0, 0, W, H, 16);
  const inner = rrPath(pad, pad, W - pad * 2, H - pad * 2, 8);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path fill-rule="evenodd" d="${outer}${inner}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

export const ringPoint = (t, inset = 8, r = 12) => {
  const w = W - inset * 2 - r * 2;
  const h = H - inset * 2 - r * 2;
  const arc = (Math.PI * r) / 2;
  const total = 2 * w + 2 * h + 4 * arc;
  let s = (((t % 1) + 1) % 1) * total;
  const corner = (cx, cy, from) => {
    const a = from + (s / arc) * (Math.PI / 2);
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  };
  const l = inset;
  const tp = inset;
  const rt = W - inset;
  const bt = H - inset;
  if (s < w) return { x: l + r + s, y: tp };
  s -= w;
  if (s < arc) return corner(rt - r, tp + r, -Math.PI / 2);
  s -= arc;
  if (s < h) return { x: rt, y: tp + r + s };
  s -= h;
  if (s < arc) return corner(rt - r, bt - r, 0);
  s -= arc;
  if (s < w) return { x: rt - r - s, y: bt };
  s -= w;
  if (s < arc) return corner(l + r, bt - r, Math.PI / 2);
  s -= arc;
  if (s < h) return { x: l, y: bt - r - s };
  s -= h;
  return corner(l + r, tp + r, Math.PI);
};

export const makeCanvas = (host, scale = dpr()) => {
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  host.appendChild(canvas);
  return canvas;
};
