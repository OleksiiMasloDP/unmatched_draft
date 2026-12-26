export const UA_FONTS = {
  title: "UaTitle",
  body: "UaBody",
  key: "UaKey",
  ital: "UaItal",
  pill: "UaPill",
};

export const UA_FONT_FILES = [
  ["UaTitle", "FiraSansExtraCondensed-Bold"],
  ["UaBody", "FiraSansCondensed-SemiBold"],
  ["UaKey", "FiraSansCondensed-Bold"],
  ["UaItal", "FiraSansCondensed-MediumItalic"],
  ["UaPill", "FiraSansExtraCondensed-Medium"],
];

export const DEFAULT_TUNE = {
  titleSize: 1,
  titleDx: 0,
  titleDy: 0,
  titleLine: 1,
  bodySize: 1,
  bodyDx: 0,
  bodyDy: 0,
  bodyLine: 1,
  pillSize: 1,
  pillDy: 0,
  labelSize: 1,
  labelDy: 0,
  footerSize: 1.2,
  ruleDy: 0,
};

const KEYWORDS =
  /^(Одразу|Під час бою|Після бою|Перед боєм|На початку ходу|Наприкінці ходу|Наприкінці вашого ходу|На початку вашого ходу)\s*:\s*/i;

const font = (family, px) => `${px}px "${family}"`;

const capOf = (px) => px * 0.689;

function words(text) {
  const out = [];
  for (const para of String(text || "").split("\n")) {
    const tokens = [];
    let rest = para.trim();
    const key = rest.match(KEYWORDS);
    if (key) {
      tokens.push([key[1].toUpperCase() + ":", "key"]);
      rest = rest.slice(key[0].length);
    }
    for (const part of rest.split(/(\([^)]*\))/)) {
      if (!part) continue;
      const kind = part.startsWith("(") ? "ital" : "body";
      for (const word of part.split(/\s+/)) if (word) tokens.push([word, kind]);
    }
    if (tokens.length) out.push(tokens);
  }
  return out;
}

function wrap(ctx, paras, px, width, squeeze) {
  const fam = { body: UA_FONTS.body, key: UA_FONTS.key, ital: UA_FONTS.ital };
  const measure = (text, kind) => {
    ctx.font = font(fam[kind], px);
    return ctx.measureText(text).width * squeeze;
  };
  const space = measure(" ", "body");
  const lines = [];
  for (const tokens of paras) {
    let line = [];
    let used = 0;
    for (const [text, kind] of tokens) {
      const size = measure(text, kind);
      const add = size + (line.length ? space : 0);
      if (line.length && used + add > width) {
        lines.push({ line, end: false });
        line = [];
        used = 0;
        line.push([text, kind, size]);
        used = size;
        continue;
      }
      line.push([text, kind, size]);
      used += add;
    }
    lines.push({ line, end: true });
  }
  return { lines, space, fam };
}

function drawText(
  ctx,
  text,
  x,
  y,
  family,
  px,
  color,
  squeeze = 1,
  align = "left",
) {
  ctx.save();
  ctx.font = font(family, px);
  ctx.fillStyle = color;
  ctx.textBaseline = "alphabetic";
  const width = ctx.measureText(text).width * squeeze;
  let left = x;
  if (align === "center") left = x - width / 2;
  if (align === "right") left = x - width;
  ctx.translate(left, y);
  ctx.scale(squeeze, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
  return width;
}

function fitLines(ctx, text, family, px, width, squeeze) {
  ctx.font = font(family, px);
  const all = String(text || "")
    .split(/\s+/)
    .filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of all) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width * squeeze > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

const rgb = (c) =>
  Array.isArray(c) ? `rgb(${c[0]},${c[1]},${c[2]})` : c || "#eeeee8";

export function cardGeometry(layout) {
  const [x0, y0, x1, y1] = layout.frame;
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

export function drawCardText(ctx, scale, layout, texts, tuneIn = {}) {
  const tune = { ...DEFAULT_TUNE, ...tuneIn };
  const g = cardGeometry(layout);
  const S = scale;
  const color = rgb(layout.color);
  const white = "#f0efe9";
  const { x0, x1, y1, w, h } = g;

  let titlePx = h * 0.054 * tune.titleSize * S;
  const titleSq = 0.9;
  const titleLeft = (x0 + w * 0.058 + tune.titleDx) * S;
  const titleRight = (x1 - w * 0.05) * S;
  const titleText = String(texts.title || "").toUpperCase();
  let titleLines = fitLines(
    ctx,
    titleText,
    UA_FONTS.title,
    titlePx,
    titleRight - titleLeft,
    titleSq,
  );
  if (titleLines.length > 1) {
    titlePx *= 0.9;
    titleLines = fitLines(
      ctx,
      titleText,
      UA_FONTS.title,
      titlePx,
      (x1 - w * 0.2) * S - titleLeft,
      titleSq,
    );
  }
  const rule = layout.rule ? layout.rule + tune.ruleDy : 0;
  if (layout.rule && titleLines.length > 1) {
    const step = titlePx * 0.92 * (tune.titleLine ?? 1);
    const first = (rule - h * 0.023) * S - step * (titleLines.length - 1);
    if (first - capOf(titlePx) < (layout.title[1] + h * 0.004) * S) {
      const base = h * 0.054 * tune.titleSize * S;
      ctx.font = font(UA_FONTS.title, base);
      const width = ctx.measureText(titleText).width * titleSq;
      const fit = base * Math.min(1, (titleRight - titleLeft) / width);
      if (fit >= base * 0.6) {
        titlePx = fit;
        titleLines = [titleText];
      }
    }
  }
  const titleStep = titlePx * 0.92 * (tune.titleLine ?? 1);
  if (layout.rule) {
    let y = Math.min(
      (rule - h * 0.023 + tune.titleDy) * S -
        titleStep * (titleLines.length - 1),
      (layout.title[1] + h * 0.076 + tune.titleDy) * S,
    );
    for (const line of titleLines) {
      drawText(
        ctx,
        line,
        titleLeft,
        y,
        UA_FONTS.title,
        titlePx,
        color,
        titleSq,
      );
      y += titleStep;
    }
  } else {
    let y = ((layout.edge || layout.title[1]) + h * 0.076 + tune.titleDy) * S;
    for (const line of titleLines) {
      drawText(
        ctx,
        line,
        titleLeft,
        y,
        UA_FONTS.title,
        titlePx,
        color,
        titleSq,
      );
      y += titleStep;
    }
  }

  if (layout.rule && layout.split && texts.body) {
    const parts = String(texts.body)
      .split(/\s*Не Локі\s*:\s*/i)
      .map((t) => t.replace(/^\s*Локі\s*:\s*/i, "").trim());
    const [g0, g1] = layout.split;
    const left = (x0 + w * 0.11 + tune.bodyDx) * S;
    const right = (x1 - w * 0.045) * S;
    const boxes = [
      [(rule + h * 0.02 + tune.bodyDy) * S, (g0 - h * 0.012) * S],
      [(g1 + h * 0.02 + tune.bodyDy) * S, (y1 - h * 0.06) * S],
    ];
    const squeeze = 0.95;
    let px = h * 0.04 * tune.bodySize * S;
    let laid = [];
    let step;
    let gap;
    for (let guard = 0; guard < 60; guard += 1) {
      step = px * 1.22 * tune.bodyLine;
      gap = step * 0.22;
      laid = parts
        .slice(0, 2)
        .map((t) => wrap(ctx, words(t), px, right - left, squeeze));
      const fits = laid.every((l, i) => {
        const paras = l.lines.filter((x) => x.end).length;
        const total =
          capOf(px) + step * (l.lines.length - 1) + gap * (paras - 1);
        return total <= boxes[i][1] - boxes[i][0];
      });
      if (fits || px < h * 0.022 * S) break;
      px *= 0.97;
    }
    laid.forEach((l, i) => {
      let y = boxes[i][0] + capOf(px);
      for (const { line, end } of l.lines) {
        let x = left;
        for (const [text, kind, size] of line) {
          drawText(ctx, text, x, y, l.fam[kind], px, color, squeeze);
          x += size + l.space;
        }
        y += step + (end ? gap : 0);
      }
    });
    (layout.tabs || []).slice(0, 2).forEach(([tx0, ty0, tx1, ty1], i) => {
      const label = i ? "НЕ ЛОКІ" : "ЛОКІ";
      let size = (tx1 - tx0) * 1.25 * S;
      ctx.font = font(UA_FONTS.title, size);
      const room = (ty1 - ty0 + h * 0.012) * S;
      const len = ctx.measureText(label).width * 0.85;
      if (len > room) size *= room / len;
      ctx.save();
      ctx.translate(
        ((tx0 + tx1) / 2) * S + capOf(size) / 2,
        ((ty0 + ty1) / 2) * S,
      );
      ctx.rotate(-Math.PI / 2);
      drawText(ctx, label, 0, 0, UA_FONTS.title, size, white, 0.85, "center");
      ctx.restore();
    });
  } else if (layout.rule && texts.body) {
    const left = (x0 + w * 0.058 + tune.bodyDx) * S;
    const right = (x1 - w * 0.045) * S;
    const top = (rule + h * 0.0185 + tune.bodyDy) * S;
    const bottom = (y1 - h * 0.052) * S;
    const squeeze = 0.95;
    let px = h * 0.04 * tune.bodySize * S;
    let laid;
    let step;
    let gap;
    for (let guard = 0; guard < 60; guard += 1) {
      laid = wrap(ctx, words(texts.body), px, right - left, squeeze);
      step = px * 1.22 * tune.bodyLine;
      gap = step * 0.22;
      const paras = laid.lines.filter((l) => l.end).length;
      const total =
        capOf(px) + step * (laid.lines.length - 1) + gap * (paras - 1);
      if (total <= bottom - top || px < h * 0.022 * S) break;
      px *= 0.97;
    }
    let y = top + capOf(px);
    for (const { line, end } of laid.lines) {
      let x = left;
      for (const [text, kind, size] of line) {
        drawText(ctx, text, x, y, laid.fam[kind], px, color, squeeze);
        x += size + laid.space;
      }
      y += step + (end ? gap : 0);
    }
  }

  if (texts.footer) {
    const size = h * 0.0215 * tune.footerSize * S;
    const base = (y1 - h * 0.026) * S;
    let right = (x1 - w * 0.035) * S;
    if (texts.count) {
      right -= drawText(
        ctx,
        texts.count,
        right,
        base,
        UA_FONTS.pill,
        size * 1.05,
        white,
        1,
        "right",
      );
      right -= size * 0.35;
      ctx.fillStyle = white;
      ctx.fillRect(
        right - size * 0.08,
        base - size * 0.95,
        Math.max(1, size * 0.08),
        size * 1.25,
      );
      right -= size * 0.4;
    }
    drawText(
      ctx,
      String(texts.footer).toUpperCase(),
      right,
      base,
      UA_FONTS.title,
      size,
      white,
      1,
      "right",
    );
  }

  if (layout.pill && texts.pill) {
    const [px0, py0, px1, py1] = layout.pill;
    let size = h * 0.031 * tune.pillSize * S;
    const width = (px1 - px0) * S * 0.94;
    let lines = fitLines(ctx, texts.pill, UA_FONTS.pill, size, width, 1);
    const height = (py1 - py0) * S;
    for (let guard = 0; guard < 40; guard += 1) {
      lines = fitLines(ctx, texts.pill, UA_FONTS.pill, size, width, 1);
      if (lines.length * size * 1.12 <= height * 1.05 || size < h * 0.018 * S)
        break;
      size *= 0.96;
    }
    const step = size * 1.1;
    let y =
      ((py0 + py1) / 2 + tune.pillDy) * S -
      (step * (lines.length - 1)) / 2 +
      capOf(size) / 2;
    for (const line of lines) {
      drawText(
        ctx,
        line,
        ((px0 + px1) / 2) * S,
        y,
        UA_FONTS.pill,
        size,
        white,
        1,
        "center",
      );
      y += step;
    }
  }

  if (layout.band && texts.label) {
    const [b0, b1] = layout.band;
    const from = b0 + h * 0.012;
    const to = b1 - h * 0.014;
    const label = String(texts.label).toUpperCase();
    const squeeze = 0.8;
    let px = h * 0.062 * tune.labelSize * S;
    ctx.font = font(UA_FONTS.title, px);
    const room = (to - from) * S;
    const len = ctx.measureText(label).width * squeeze;
    if (len > room) px *= room / len;
    ctx.save();
    ctx.translate(
      (x0 + w * 0.088) * S + capOf(px) / 2,
      ((from + to) / 2 + tune.labelDy) * S,
    );
    ctx.rotate(-Math.PI / 2);
    drawText(ctx, label, 0, 0, UA_FONTS.title, px, white, squeeze, "center");
    ctx.restore();
  }
}

function moveRule(ctx, layout, shift) {
  const [x0, , x1] = layout.frame;
  const left = Math.round(x0 + 2);
  const width = Math.round(x1 - x0 - 4);
  const r = Math.round(layout.rule);
  const line = ctx.getImageData(left, r - 2, width, 5);
  const fill = ctx.getImageData(left, r + 5, width, 5);
  ctx.putImageData(fill, left, r - 2);
  const target = r - 2 + shift;
  const under = ctx.getImageData(left, target, width, 5);
  const a = line.data;
  const b = under.data;
  for (let i = 0; i < a.length; i += 4) {
    const lum = (a[i] + a[i + 1] + a[i + 2]) / 3;
    const k = Math.max(0, Math.min(1, (lum - 90) / 90));
    b[i] = b[i] * (1 - k) + a[i] * k;
    b[i + 1] = b[i + 1] * (1 - k) + a[i + 1] * k;
    b[i + 2] = b[i + 2] * (1 - k) + a[i + 2] * k;
  }
  ctx.putImageData(under, left, target);
}

export function renderUaCard({
  createCanvas,
  background,
  layout,
  texts,
  tune,
  scale = 4,
}) {
  const [W, H] = layout.size;
  const k = W < 450 ? 2 : 1;
  const OW = W * k;
  const OH = H * k;
  const big = createCanvas(W * scale, H * scale);
  const ctx = big.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  drawCardText(ctx, scale, layout, texts, tune);
  let src = big;
  let cw = W * scale;
  let ch = H * scale;
  while (cw / 2 >= OW) {
    const half = createCanvas(Math.round(cw / 2), Math.round(ch / 2));
    const hctx = half.getContext("2d");
    hctx.imageSmoothingEnabled = true;
    hctx.imageSmoothingQuality = "high";
    hctx.drawImage(src, 0, 0, half.width, half.height);
    src = half;
    cw = half.width;
    ch = half.height;
  }
  const bg = createCanvas(W, H);
  const bctx = bg.getContext("2d");
  bctx.drawImage(background, 0, 0, W, H);
  const shift = Math.round(tune?.ruleDy || 0);
  if (shift && layout.rule) moveRule(bctx, layout, shift);
  const out = createCanvas(OW, OH);
  const octx = out.getContext("2d");
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(bg, 0, 0, OW, OH);
  octx.drawImage(src, 0, 0, OW, OH);
  return out;
}
