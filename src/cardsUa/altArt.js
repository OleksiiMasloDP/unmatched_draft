export const OUT_W = 500;

export const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

export const canvasOf = (w, h) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

export function drawScaled(img, w) {
  const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
  let src = img;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  while (sw * 2 < w) {
    const step = canvasOf(sw * 2, sh * 2);
    const ctx = step.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(src, 0, 0, step.width, step.height);
    src = step;
    sw = step.width;
    sh = step.height;
  }
  const out = canvasOf(w, h);
  const ctx = out.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, w, h);
  return out;
}

export function detectGeometry(canvas) {
  const W = canvas.width;
  const H = canvas.height;
  const data = canvas.getContext("2d").getImageData(0, 0, W, H).data;
  const px = (x, y) => {
    const i = (y * W + x) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  let line = Math.round(H * 0.627);
  for (let y = Math.round(H * 0.5); y < Math.round(H * 0.75); y += 1) {
    let white = 0;
    const x0 = Math.round(W * 0.06);
    const x1 = Math.round(W * 0.36);
    for (let x = x0; x < x1; x += 1) {
      const [r, g, b] = px(x, y);
      if (Math.min(r, g, b) > 185) white += 1;
    }
    if (white / (x1 - x0) > 0.7) {
      line = y;
      break;
    }
  }
  let banner = 0.455;
  const bx = Math.round(W * 0.07);
  for (let y = Math.round(H * 0.3); y < Math.round(H * 0.7); y += 1) {
    const [r, g, b] = px(bx, y);
    const hi = Math.max(r, g, b);
    if (!(hi < 70 && hi - Math.min(r, g, b) < 40)) {
      banner = y / H + 0.004;
      break;
    }
  }
  const bright = (x, y) => Math.min(...px(x, y)) > 185;
  const scanOutline = (fx, from) => {
    const x = Math.round(W * fx);
    for (let y = Math.round(from); y < Math.round(line - H * 0.02); y += 1) {
      if (bright(x, y) && bright(x, y + 1)) return y;
    }
    return null;
  };
  const left = scanOutline(0.056, H * 0.25);
  const right = scanOutline(0.19, H * 0.25);
  if (left && right && Math.abs(left - right) < H * 0.04) {
    const top = Math.min(left, right);
    const tip = scanOutline(0.131, top);
    if (tip && tip > top && (tip - top) / H < 0.08) {
      return { line: line / H, banner: top / H + 0.004, tip: tip / H + 0.004 };
    }
  }
  return { line: line / H, banner };
}

export const DEFAULTS = {
  dx: 0,
  dy: 0,
  zoom: 1,
  rotate: 0,
  flip: false,
  brightness: 100,
  contrast: 100,
  saturate: 100,
  sharpen: 0,
  bannerPad: 0,
  circlePad: 0,
  lineShift: 0,
  bannerShift: 0,
  bannerTip: 0,
  sourceFix: true,
  inset: 1,
  poly: null,
};

export function defaultPoly(W, H, geo, s) {
  const win = windowRect(W, H, geo, { ...s, poly: null });
  const by = geo.banner + s.bannerShift / 1000;
  const depth =
    (geo.tip ? geo.tip - geo.banner : 0.042) + (s.bannerTip || 0) / 1000;
  const r = (v) => Math.round(v * 10000) / 10000;
  return [
    [0.218, 0.033],
    [0.953, 0.033],
    [0.953, win.y1 / H],
    [0.047, win.y1 / H],
    [0.047, by],
    [0.131, by + depth],
    [0.218, by],
  ].map(([x, y]) => [r(x), r(y)]);
}

function polyPath(ctx, W, H, poly) {
  ctx.beginPath();
  poly.forEach(([x, y], i) =>
    i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H),
  );
  ctx.closePath();
}

export function windowRect(W, H, geo, s) {
  const line = (geo.line + s.lineShift / 1000) * H;
  if (Array.isArray(s.poly) && s.poly.length >= 3) {
    return {
      x0: W * 0.022,
      y0: H * 0.013,
      x1: W * 0.978,
      y1: line - 1 + H * 0.02,
      line,
    };
  }
  return { x0: W * 0.047, y0: H * 0.033, x1: W * 0.953, y1: line - 1, line };
}

export function bannerPath(ctx, W, H, geo, s, pad = 0) {
  const by = geo.banner + s.bannerShift / 1000;
  const depth =
    (geo.tip ? geo.tip - geo.banner : 0.042) + (s.bannerTip || 0) / 1000;
  const right = W * 0.218 + pad;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(right, -10);
  ctx.lineTo(right, H * by + pad);
  ctx.lineTo(W * 0.131, H * (by + depth) + pad);
  ctx.lineTo(-10, H * by + pad);
  ctx.closePath();
}

export function circleOf(W, H, geo, s, pad = 0) {
  const line = (geo.line + s.lineShift / 1000) * H;
  return { x: W * 0.869, y: line + H * 0.003, r: W * 0.072 + pad };
}

function roundedTop(ctx, x0, y0, x1, y1, r) {
  ctx.beginPath();
  ctx.moveTo(x0, y1);
  ctx.lineTo(x0, y0 + r);
  ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
  ctx.lineTo(x1 - r, y0);
  ctx.quadraticCurveTo(x1, y0, x1, y0 + r);
  ctx.lineTo(x1, y1);
  ctx.closePath();
}

function sharpenCanvas(canvas, amount) {
  if (!amount) return canvas;
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext("2d");
  const src = ctx.getImageData(0, 0, W, H);
  const out = ctx.createImageData(W, H);
  const s = src.data;
  const d = out.data;
  const k = amount / 100;
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = (y * W + x) * 4;
      for (let c = 0; c < 3; c += 1) {
        const n =
          (s[i - 4 + c] ?? s[i + c]) +
          (s[i + 4 + c] ?? s[i + c]) +
          (s[i - W * 4 + c] ?? s[i + c]) +
          (s[i + W * 4 + c] ?? s[i + c]);
        d[i + c] = Math.max(
          0,
          Math.min(255, s[i + c] + k * (4 * s[i + c] - n)),
        );
      }
      d[i + 3] = s[i + 3];
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas;
}

export function coverFit(art, w, h) {
  return Math.max(w / art.width, h / art.height);
}

export function compose(base, art, geo, s, overlay = false) {
  const W = base.width;
  const H = base.height;
  const out = canvasOf(W, H);
  const ctx = out.getContext("2d");
  ctx.drawImage(base, 0, 0);
  if (!art) return out;
  const win = windowRect(W, H, geo, s);
  const layer = canvasOf(W, H);
  const lc = layer.getContext("2d");
  lc.imageSmoothingQuality = "high";
  const ww = win.x1 - win.x0;
  const wh = win.y1 - win.y0;
  const scale = coverFit(art, ww, wh) * s.zoom;
  lc.save();
  lc.filter = `brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturate}%)`;
  lc.translate(win.x0 + ww / 2 + s.dx * W, win.y0 + wh / 2 + s.dy * W);
  lc.rotate((s.rotate * Math.PI) / 180);
  lc.scale(s.flip ? -scale : scale, scale);
  lc.drawImage(art, -art.width / 2, -art.height / 2);
  lc.restore();
  sharpenCanvas(layer, s.sharpen);
  const poly = Array.isArray(s.poly) && s.poly.length >= 3 ? s.poly : null;
  lc.globalCompositeOperation = "destination-in";
  if (poly) {
    polyPath(lc, W, H, poly);
    lc.fill();
    roundedTop(lc, win.x0, win.y0, win.x1, win.y1, W * 0.035);
    lc.fill();
  } else {
    roundedTop(lc, win.x0, win.y0, win.x1, win.y1, W * 0.03);
    lc.fill();
    lc.globalCompositeOperation = "destination-out";
    bannerPath(lc, W, H, geo, s, s.bannerPad);
    lc.fill();
  }
  lc.globalCompositeOperation = "destination-out";
  const c = circleOf(W, H, geo, s, s.circlePad);
  lc.beginPath();
  lc.arc(c.x, c.y, c.r, 0, Math.PI * 2);
  lc.fill();
  ctx.drawImage(layer, 0, 0);
  if (overlay) {
    ctx.save();
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = "#22e6ff";
    if (poly) {
      polyPath(ctx, W, H, poly);
      ctx.stroke();
    } else {
      ctx.strokeRect(win.x0, win.y0, ww, wh);
      ctx.strokeStyle = "#ff3df0";
      bannerPath(ctx, W, H, geo, s, s.bannerPad);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  return out;
}

function solve(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let r = col + 1; r < n; r += 1)
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    [M[col], M[pivot]] = [M[pivot], M[col]];
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const f = M[r][col] / M[col][col];
      for (let c = col; c <= n; c += 1) M[r][c] -= f * M[col][c];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}

function homography(from, to) {
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i += 1) {
    const [x, y] = from[i];
    const [u, v] = to[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const h = solve(A, b);
  return [...h, 1];
}

export function warpQuad(img, quad, W, H) {
  const src = canvasOf(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
  );
  const sctx = src.getContext("2d");
  sctx.drawImage(img, 0, 0);
  const sw = src.width;
  const sh = src.height;
  const sdata = sctx.getImageData(0, 0, sw, sh).data;
  const out = canvasOf(W, H);
  const octx = out.getContext("2d");
  const odata = octx.createImageData(W, H);
  const h = homography(
    [
      [0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ],
    quad.map(([x, y]) => [x * sw, y * sh]),
  );
  const d = odata.data;
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const den = h[6] * x + h[7] * y + h[8];
      const u = (h[0] * x + h[1] * y + h[2]) / den;
      const v = (h[3] * x + h[4] * y + h[5]) / den;
      const x0 = Math.max(0, Math.min(sw - 2, Math.floor(u)));
      const y0 = Math.max(0, Math.min(sh - 2, Math.floor(v)));
      const fx = Math.min(1, Math.max(0, u - x0));
      const fy = Math.min(1, Math.max(0, v - y0));
      const o = (y * W + x) * 4;
      for (let c = 0; c < 4; c += 1) {
        const a = sdata[(y0 * sw + x0) * 4 + c];
        const b2 = sdata[(y0 * sw + x0 + 1) * 4 + c];
        const c2 = sdata[((y0 + 1) * sw + x0) * 4 + c];
        const e = sdata[((y0 + 1) * sw + x0 + 1) * 4 + c];
        d[o + c] =
          (a * (1 - fx) + b2 * fx) * (1 - fy) + (c2 * (1 - fx) + e * fx) * fy;
      }
    }
  }
  octx.putImageData(odata, 0, 0);
  return out;
}

export function artFromCard(card, geo, s) {
  const W = card.width;
  const H = card.height;
  const win = windowRect(W, H, geo, s);
  const art = canvasOf(win.x1 - win.x0, win.y1 - win.y0);
  const ctx = art.getContext("2d");
  ctx.drawImage(card, -win.x0, -win.y0);
  if (s.sourceFix) {
    const bannerRight = W * 0.218 - win.x0 + W * 0.012;
    const by = (geo.banner + s.bannerShift / 1000 + 0.06) * H - win.y0;
    const strip = canvasOf(8, art.height);
    strip
      .getContext("2d")
      .drawImage(art, bannerRight, 0, 8, art.height, 0, 0, 8, art.height);
    ctx.save();
    ctx.filter = "blur(6px)";
    ctx.drawImage(
      strip,
      0,
      0,
      8,
      Math.min(art.height, by),
      0,
      0,
      bannerRight + 4,
      Math.min(art.height, by),
    );
    ctx.restore();
    const c = circleOf(W, H, geo, s, W * 0.02);
    const cx = c.x - win.x0;
    const cy = c.y - win.y0;
    const patch = canvasOf(c.r * 2, c.r);
    patch
      .getContext("2d")
      .drawImage(
        art,
        cx - c.r,
        cy - c.r * 2.2,
        c.r * 2,
        c.r,
        0,
        0,
        c.r * 2,
        c.r,
      );
    ctx.save();
    ctx.filter = "blur(4px)";
    ctx.drawImage(patch, cx - c.r, cy - c.r - 2, c.r * 2, c.r + 4);
    ctx.restore();
  }
  if (!s.inset) return art;
  const ix = (art.width * s.inset) / 100;
  const iy = (art.height * s.inset) / 100;
  const cropped = canvasOf(art.width - ix * 2, art.height - iy * 2);
  cropped.getContext("2d").drawImage(art, -ix, -iy);
  return cropped;
}

export function overlayAltArt(ctx, alt, W, H, geo) {
  const s = DEFAULTS;
  const win = windowRect(W, H, geo, s);
  const layer = canvasOf(W, H);
  const lc = layer.getContext("2d");
  lc.drawImage(alt, 0, 0, W, H);
  lc.globalCompositeOperation = "destination-in";
  roundedTop(lc, win.x0, win.y0, win.x1, win.y1, W * 0.03);
  lc.fill();
  lc.globalCompositeOperation = "destination-out";
  bannerPath(lc, W, H, geo, s, 0);
  lc.fill();
  const c = circleOf(W, H, geo, s, 0);
  lc.beginPath();
  lc.arc(c.x, c.y, c.r, 0, Math.PI * 2);
  lc.fill();
  ctx.drawImage(layer, 0, 0);
}
