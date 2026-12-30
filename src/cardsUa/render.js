import { UA_ICONS, ICON_TOKENS, DROP_TOKENS, prepIcons } from "./icons.js";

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

export const DP_FONTS = [
  { family: "UaBody", bold: "UaKey", label: "Fira (звичайний)", file: null },
  { family: "UaDpNeucha", label: "Neucha (рукопис)", file: "Neucha" },
  { family: "UaDpCaveat", label: "Caveat (маркер)", file: "Caveat" },
  {
    family: "UaDpAmatic",
    label: "Amatic SC (високий маркер)",
    file: "AmaticSC-Bold",
  },
  {
    family: "UaDpBadScript",
    label: "Bad Script (каліграфія)",
    file: "BadScript-Regular",
  },
  {
    family: "UaDpMarck",
    label: "Marck Script (розчерк)",
    file: "MarckScript-Regular",
  },
  { family: "UaDpMono", label: "PT Mono (чек, машинка)", file: "PTM55FT" },
  {
    family: "UaDpRusso",
    label: "Russo One (комікс)",
    file: "RussoOne-Regular",
  },
  { family: "UaDpOswald", label: "Oswald (вузький друк)", file: "Oswald" },
  { family: "UaDpComfortaa", label: "Comfortaa (округлий)", file: "Comfortaa" },
  { family: "UaDpKurale", label: "Kurale (книжковий)", file: "Kurale-Regular" },
  { family: "UaTitle", label: "Fira вузький жирний", file: null },
];

export const DEFAULT_TUNE = {
  titleSize: 1,
  titleDx: 0,
  titleDy: 0,
  titleLine: 1,
  bodySize: 1,
  bodyDx: 0,
  bodyDy: 2.5,
  bodyLine: 1,
  pillSize: 1,
  pillDy: 0,
  labelSize: 1,
  labelDy: 4,
  labelDx: 0,
  labelRot: 0,
  bodyRight: 0,
  comboSize: 1,
  iconSize: 1,
  iconDx: 0,
  iconDy: 0,
  flameSize: 1,
  flameDx: 0,
  flameDy: 0,
  comboDy: 0,
  ink: 0,
  footerSize: 1.2,
  ruleDy: 0,
  dpOn: 0,
  dpInk: 1,
  dpTitleFont: 1,
  dpBodyFont: 1,
  dpTitleX: 0,
  dpTitleY: 0,
  dpTitleSize: 1,
  dpTitleRot: 0,
  dpTitleW: 1,
  dpBodyX: 0,
  dpBodyY: 0,
  dpBodySize: 1,
  dpBodyRot: 0,
  dpBodyW: 1,
  dpBodyLine: 1,
};

const dpFont = (index) => DP_FONTS[Math.round(index)] || DP_FONTS[1];

function freeLines(ctx, paras, family, px, width) {
  const lines = [];
  for (const tokens of paras) {
    let line = [];
    let used = 0;
    for (const [text, kind] of tokens) {
      ctx.font = font(
        kind === "key" && family.bold ? family.bold : family.family,
        px,
      );
      const size = ctx.measureText(text).width;
      const space = ctx.measureText(" ").width;
      const add = size + (line.length ? space : 0);
      if (line.length && used + add > width) {
        lines.push({ line, end: false });
        line = [[text, kind, size, space]];
        used = size;
        continue;
      }
      line.push([text, kind, size, space]);
      used += add;
    }
    lines.push({ line, end: true });
  }
  return lines;
}

function freeParas(text) {
  return String(text || "")
    .split("\n")
    .map((raw) => {
      let rest = raw.trim();
      const tokens = [];
      const key = rest.match(KEYWORDS);
      if (key) {
        tokens.push([key[1].toUpperCase() + ":", "key"]);
        rest = rest.slice(key[0].length).trim();
      }
      for (const part of rest.split(/(\([^)]*\))/)) {
        if (!part) continue;
        const kind = part.startsWith("(") ? "ital" : "body";
        for (const word of part.split(/\s+/))
          if (word) tokens.push([word, kind]);
      }
      return tokens;
    })
    .filter((tokens) => tokens.length);
}

function drawFreeBlock(ctx, lines, family, px, step, gap, box, rot, ink) {
  const height =
    px * 0.75 +
    step * (lines.length - 1) +
    gap * (lines.filter((l) => l.end).length - 1);
  const cx = box.x + box.w / 2;
  const cy = box.y + height / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.textBaseline = "alphabetic";
  let y = box.y + px * 0.75;
  for (const { line, end } of lines) {
    let x = box.x;
    for (const [text, kind, size, space] of line) {
      ctx.font = font(
        kind === "key" && family.bold ? family.bold : family.family,
        px,
      );
      ctx.save();
      ctx.translate(x, y);
      if (kind === "ital") ctx.transform(1, 0, -0.2, 1, 0, 0);
      ctx.fillText(text, 0, 0);
      if (kind === "key" && !family.bold) {
        ctx.lineWidth = px * 0.045;
        ctx.strokeText(text, 0, 0);
      }
      ctx.restore();
      x += size + space;
    }
    y += step + (end ? gap : 0);
  }
  ctx.restore();
}

export function drawFreeText(ctx, scale, layout, texts, tune) {
  const S = scale;
  const g = cardGeometry(layout);
  const ink = tune.dpInk >= 0.5 ? "#151515" : "#f6f4ee";
  const titleBox = layout.title || [
    g.x0 + g.w * 0.06,
    g.y1 - g.h * 0.36,
    g.x1 - g.w * 0.05,
    g.y1 - g.h * 0.3,
  ];
  const bodyBox = layout.body || [
    g.x0 + g.w * 0.06,
    g.y1 - g.h * 0.28,
    g.x1 - g.w * 0.05,
    g.y1 - g.h * 0.04,
  ];
  const title = String(texts.title || "").trim();
  if (title) {
    const fam = dpFont(tune.dpTitleFont);
    const px = g.h * 0.06 * tune.dpTitleSize * S;
    const width = (titleBox[2] - titleBox[0]) * tune.dpTitleW * S;
    const paras = title.split(/\s*\|\s*|\n/).map((line) =>
      line
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => [w, "body"]),
    );
    const lines = freeLines(ctx, paras, fam, px, width);
    drawFreeBlock(
      ctx,
      lines,
      fam,
      px,
      px * 1.02,
      0,
      {
        x: (titleBox[0] + tune.dpTitleX) * S,
        y: (titleBox[1] + tune.dpTitleY) * S,
        w: width,
      },
      tune.dpTitleRot,
      ink,
    );
  }
  const body = String(texts.body || "").trim();
  if (body) {
    const fam = dpFont(tune.dpBodyFont);
    const px = g.h * 0.042 * tune.dpBodySize * S;
    const width = (bodyBox[2] - bodyBox[0]) * tune.dpBodyW * S;
    const step = px * 1.18 * tune.dpBodyLine;
    const lines = freeLines(ctx, freeParas(body), fam, px, width);
    drawFreeBlock(
      ctx,
      lines,
      fam,
      px,
      step,
      step * 0.2,
      {
        x: (bodyBox[0] + tune.dpBodyX) * S,
        y: (bodyBox[1] + tune.dpBodyY) * S,
        w: width,
      },
      tune.dpBodyRot,
      ink,
    );
  }
  return {};
}

const KEYWORDS =
  /^(Одразу|Негайно|Під час бою|Після бою|Перед боєм|На початку ходу|Наприкінці ходу|Наприкінці вашого ходу|На початку вашого ходу|Постійно)\s*:\s*/i;

const font = (family, px) => `${px}px "${family}"`;

const capOf = (px) => px * 0.689;

const KEY_ANY =
  /(Одразу|Негайно|Під час бою|Після бою|Перед боєм|На початку ходу|Наприкінці ходу|Наприкінці вашого ходу|На початку вашого ходу|Постійно)\s*:/;

function markIcons(text) {
  let out = prepIcons(text);
  for (const re of DROP_TOKENS) out = out.replace(re, " ");
  for (const [re, id] of ICON_TOKENS)
    out = out.replace(
      re,
      (m, num) => ` \u0001${id}${num ? ":" + num : ""}\u0001 `,
    );
  out = out.replace(
    new RegExp(`([.!?])\\s+(?=${KEY_ANY.source})`, "g"),
    "$1\n",
  );
  out = out.replace(/([.!?])\s+(?=\u0001(\w+))/g, (m, dot, id) =>
    UA_ICONS[id]?.lead ? `${dot}\n` : m,
  );
  return out;
}

function words(text, opts = {}) {
  const out = [];
  let restTint = null;
  for (const raw of markIcons(text).split("\n")) {
    let rest = raw.trim();
    const para = { tokens: [], lead: null, tint: null };
    const manual = rest.match(/^\{(#[0-9a-f]{3,8})\}\s*/i);
    if (manual) {
      para.tint = manual[1];
      rest = rest.slice(manual[0].length);
    }
    const takeLead = () => {
      const m = rest.match(/^\u0001(\w+)(?::(\d+))?\u0001\s*/);
      if (m && UA_ICONS[m[1]]?.lead && !para.lead) {
        para.lead = { id: m[1], num: m[2] };
        para.tint = para.tint || UA_ICONS[m[1]].tint || null;
        rest = rest.slice(m[0].length);
      }
    };
    takeLead();
    const key = rest.match(KEYWORDS);
    let keyTint = null;
    if (key && opts.ongoingKey && /^Постійно/i.test(key[1]) && !restTint) {
      para.divider = opts.ongoingKey.color;
      keyTint = opts.ongoingKey.color;
      restTint = opts.ongoingKey.text;
    } else if (key && opts.ongoing && /^Постійно/i.test(key[1]) && !restTint) {
      para.divider = true;
      restTint = opts.ongoing;
    }
    if (restTint) para.tint = para.tint || restTint;
    if (key) {
      para.tokens.push([key[1].toUpperCase() + ":", "key", keyTint]);
      rest = rest.slice(key[0].length).trim();
      takeLead();
      if (para.lead && UA_ICONS[para.lead.id]?.keyAbove) {
        out.push({ tokens: para.tokens, lead: null, tint: para.tint });
        para.tokens = [];
      }
    }
    for (const part of rest.split(/(\([^)]*\)|\u0001[^\u0001]+\u0001)/)) {
      if (!part) continue;
      if (part.startsWith("\u0001")) {
        const [id, num] = part.slice(1, -1).split(":");
        if (!UA_ICONS[id]) continue;
        para.tokens.push(["", "icon", id, num]);
        if (UA_ICONS[id].paraTint && !para.tint)
          para.tint = UA_ICONS[id].paraTint;
        continue;
      }
      const kind = part.startsWith("(") ? "ital" : "body";
      for (const word of part.split(/\s+/))
        if (word) para.tokens.push([word, kind]);
    }
    if (!para.tint && /дублон/i.test(raw) && UA_ICONS.doubloon?.paraTint)
      para.tint = UA_ICONS.doubloon.paraTint;
    if (para.tokens.length || para.lead) out.push(para);
  }
  return out;
}

let iconScale = 1;
let leadShift = { x: 0, y: 0 };

const iconHeight = (id, px, inline = false) =>
  capOf(px) *
  iconScale *
  ((inline ? UA_ICONS[id]?.inline : null) || UA_ICONS[id]?.size || 1) *
  1.25;
const iconWidth = (id, px, inline = false) => {
  const def = UA_ICONS[id];
  const h = iconHeight(id, px, inline);
  if (!def) return h;
  const [x0, y0, x1, y1] = def.box;
  return (h * (x1 - x0)) / (y1 - y0);
};

function wrap(ctx, paras, px, width, squeeze, lineK = 1) {
  const fam = { body: UA_FONTS.body, key: UA_FONTS.key, ital: UA_FONTS.ital };
  const measure = (text, kind) => {
    ctx.font = font(fam[kind], px);
    return ctx.measureText(text).width * squeeze;
  };
  const space = measure(" ", "body");
  const step = px * 1.22 * lineK;
  const gap = step * 0.22;
  const lines = [];
  const leads = [];
  const dividers = [];
  let y = 0;
  let lastBase = null;
  const leadW = Math.max(
    0,
    ...paras.filter((p) => p.lead).map((p) => iconWidth(p.lead.id, px)),
  );
  paras.forEach((para, pi) => {
    const prev = paras[pi - 1];
    const sep = para.divider || (prev && prev.after);
    if (sep && pi > 0 && lastBase !== null) {
      y += px * 0.6;
      dividers.push({
        y: (lastBase + px * 0.22 + (y - capOf(px))) / 2,
        color: typeof sep === "string" ? sep : para.tint,
      });
    }
    const indent = para.lead ? leadW + px * 0.45 : 0;
    const room = width - indent;
    const first = lines.length;
    let line = [];
    let used = 0;
    const push = (end) => {
      lines.push({ line, end, indent, y, color: para.tint });
      lastBase = y;
      y += step;
      line = [];
      used = 0;
    };
    for (const [text, kind, id, num] of para.tokens) {
      const size =
        kind === "icon" ? iconWidth(id, px, true) : measure(text, kind);
      const add = size + (line.length ? space : 0);
      if (line.length && used + add > room) push(false);
      line.push([text, kind, size, id, num]);
      used += line.length > 1 ? add : size;
    }
    push(true);
    const count = lines.length - first;
    if (para.lead) {
      const h = iconHeight(para.lead.id, px);
      const startY = lines[first].y;
      const span = Math.min(count, Math.max(1, Math.round(h / step)));
      const blockTop = startY - capOf(px);
      const blockBottom = startY + step * (span - 1);
      const mid = (blockTop + blockBottom) / 2;
      const top = Math.max(blockTop - px * 0.15, mid - h / 2);
      const w = iconWidth(para.lead.id, px);
      leads.push({ ...para.lead, top, h, w, dx: (leadW - w) / 2 });
      const bottom = top + h + capOf(px) - step * 0.6;
      if (bottom > y) y = bottom;
    }
    if (pi < paras.length - 1) y += gap;
    else y -= step;
  });
  const height = capOf(px) + Math.max(0, y);
  return { lines, leads, dividers, space, fam, height, step };
}

const keyed = new WeakMap();

function keyedIcon(img, def) {
  const id = def.box.join(",");
  const cache = keyed.get(img) || {};
  keyed.set(img, cache);
  if (id in cache) return cache[id];
  const [x0, y0, x1, y1] = def.box;
  const cw = x1 - x0;
  const ch = y1 - y0;
  let canvas = null;
  try {
    canvas =
      typeof OffscreenCanvas !== "undefined"
        ? new OffscreenCanvas(cw, ch)
        : Object.assign(document.createElement("canvas"), {
            width: cw,
            height: ch,
          });
    const c = canvas.getContext("2d", { willReadFrequently: true });
    c.drawImage(img, x0, y0, cw, ch, 0, 0, cw, ch);
    const data = c.getImageData(0, 0, cw, ch);
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      const hi = Math.max(d[i], d[i + 1], d[i + 2]);
      const lo = Math.min(d[i], d[i + 1], d[i + 2]);
      const strength = Math.max((hi - 60) / 50, (hi - lo - 25) / 35);
      d[i + 3] = Math.round(255 * Math.min(1, Math.max(0, strength)));
    }
    c.putImageData(data, 0, 0);
  } catch {
    canvas = null;
  }
  cache[id] = canvas;
  return canvas;
}

function drawIcon(ctx, icons, id, num, x, top, w, h) {
  const def = UA_ICONS[id];
  const img = icons?.[id];
  if (!def || !img) return;
  const [x0, y0, x1, y1] = def.box;
  const src = def.keyDark ? keyedIcon(img, def) : null;
  if (src) ctx.drawImage(src, x, top, w, h);
  else ctx.drawImage(img, x0, y0, x1 - x0, y1 - y0, x, top, w, h);
  if (def.number !== undefined && Number(num) !== def.number) {
    ctx.save();
    ctx.fillStyle = "#0d2a2e";
    ctx.beginPath();
    ctx.arc(x + w / 2, top + h / 2, w * 0.27, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (num)
      drawText(
        ctx,
        String(num),
        x + w / 2,
        top + h / 2 + capOf(h * 0.5) / 2,
        UA_FONTS.title,
        h * 0.5,
        "#f0efe9",
        1,
        "center",
      );
  }
}

function drawLaid(ctx, laid, left, top, px, color, squeeze, icons, right) {
  const base = top + capOf(px);
  for (const d of laid.dividers || []) {
    ctx.fillStyle = d.color || color;
    const thick = Math.max(1, px * 0.1);
    ctx.fillRect(left, base + d.y - thick / 2, (right || left) - left, thick);
  }
  for (const { line, indent, y, color: tint } of laid.lines) {
    let x = left + indent;
    for (const [text, kind, size, id, num] of line) {
      if (kind === "icon") {
        const h = iconHeight(id, px, true);
        drawIcon(
          ctx,
          icons,
          id,
          num,
          x,
          base + y - capOf(px) / 2 - h / 2,
          size,
          h,
        );
      } else {
        drawText(
          ctx,
          text,
          x,
          base + y,
          laid.fam[kind],
          px,
          (kind === "key" && id) || tint || color,
          squeeze,
        );
      }
      x += size + laid.space;
    }
  }
  for (const lead of laid.leads)
    drawIcon(
      ctx,
      icons,
      lead.id,
      lead.num,
      left + (lead.dx || 0) + leadShift.x,
      base + lead.top + leadShift.y,
      lead.w,
      lead.h,
    );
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
  bold = 0,
  spacing = 0,
) {
  ctx.save();
  ctx.font = font(family, px);
  if (spacing) ctx.letterSpacing = `${spacing}px`;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.textBaseline = "alphabetic";
  const width = ctx.measureText(text).width * squeeze;
  let left = x;
  if (align === "center") left = x - width / 2;
  if (align === "right") left = x - width;
  ctx.translate(left, y);
  ctx.scale(squeeze, 1);
  if (bold > 0) {
    ctx.lineWidth = bold;
    ctx.lineJoin = "round";
    ctx.strokeText(text, 0, 0);
  }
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

export function drawCardText(
  ctx,
  scale,
  layout,
  texts,
  tuneIn = {},
  icons = null,
) {
  const tune = { ...DEFAULT_TUNE, ...tuneIn };
  if (tune.dpOn >= 0.5) return drawFreeText(ctx, scale, layout, texts, tune);
  iconScale = tune.iconSize;
  leadShift = { x: tune.iconDx * scale, y: tune.iconDy * scale };
  const blazing =
    /^\s*Палаюча\.\s*/.test(String(texts.body || "")) && icons?.flame;
  if (blazing)
    texts = {
      ...texts,
      body: String(texts.body).replace(/^\s*Палаюча\.\s*/, ""),
    };
  const g = cardGeometry(layout);
  const S = scale;
  const color = tune.ink >= 0.5 ? "#1c1a17" : rgb(layout.color);
  const white = "#f0efe9";
  const { x0, x1, y1, w, h } = g;

  let titlePx = h * 0.054 * tune.titleSize * S;
  const titleSq = 0.9;
  const flameW = blazing ? h * 0.054 * S * 1.38 * tune.flameSize : 0;
  const titleLeft =
    (x0 + w * 0.058 + tune.titleDx) * S + (flameW ? flameW * 0.92 : 0);
  const titleRight = (x1 - w * 0.05) * S;
  const titleText = String(texts.title || "")
    .toUpperCase()
    .replace(/\s*[|\n]\s*/g, " ");
  const manualLines = /[|\n]/.test(String(texts.title || ""))
    ? String(texts.title)
        .toUpperCase()
        .split(/\s*[|\n]\s*/)
        .filter(Boolean)
    : null;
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
  if (manualLines) {
    titlePx =
      h * 0.054 * tune.titleSize * S * (manualLines.length > 1 ? 0.9 : 1);
    ctx.font = font(UA_FONTS.title, titlePx);
    const widest = Math.max(
      ...manualLines.map((l) => ctx.measureText(l).width * titleSq),
    );
    const room = (x1 - w * 0.2) * S - titleLeft;
    if (widest > room) titlePx *= room / widest;
    titleLines = manualLines;
  }
  const ruleBase = layout.rule ? layout.rule + tune.ruleDy : 0;
  if (layout.rule && titleLines.length > 1 && !manualLines) {
    const step = titlePx * 0.92 * (tune.titleLine ?? 1);
    const first = (ruleBase - h * 0.023) * S - step * (titleLines.length - 1);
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
  const englishSpan = layout.ptop
    ? (layout.rule - layout.ptop) / h
    : (layout.title[3] - layout.title[1]) / h + 0.025;
  const titleTall =
    layout.rule && !layout.split && !layout.combo && englishSpan > 0.12;
  const ruleShift =
    titleTall && titleLines.length === 1 && !tune.ruleDy
      ? -Math.round((englishSpan - 0.095) * h)
      : Math.round(tune.ruleDy || 0);
  const rule = layout.rule ? layout.rule + ruleShift : 0;
  const titleStep = titlePx * 0.92 * (tune.titleLine ?? 1);
  if (layout.rule) {
    let y = Math.min(
      (rule - h * 0.023 + tune.titleDy) * S -
        titleStep * (titleLines.length - 1),
      (layout.title[1] + h * 0.076 + tune.titleDy) * S,
    );
    if (titleLines.length > 1)
      y = Math.max(
        y,
        ((layout.ptop || layout.title[1]) + h * 0.012 + tune.titleDy) * S +
          capOf(titlePx),
      );
    if (flameW) {
      const fh = (flameW * 28) / 23;
      drawIcon(
        ctx,
        icons,
        "flame",
        null,
        titleLeft - flameW * 1.02 + tune.flameDx * S,
        y - capOf(titlePx) / 2 - fh * 0.64 + tune.flameDy * S,
        flameW,
        fh,
      );
    }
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

  if (layout.rule && layout.combo && texts.body) {
    const m = String(texts.body).match(
      /^\s*(?:([^:]{2,30}):)?\s*(?:([\s\S]*,)\s+)?(.+?)\s*\((\d+)\)\s*(?:[—–-]\s*([\s\S]*))?$/,
    );
    const key = (m?.[1] || "").trim();
    const cond = (m?.[2] || "").trim();
    const name = (m?.[3] || texts.body).trim().toUpperCase();
    const rest = (m?.[5] || "")
      .replace(/^проведіть ще одну атаку[^.]*\.\s*/i, "")
      .trim();
    const { split, badge } = layout.combo;
    const red = rgb(layout.combo.color);
    const left = (x0 + w * 0.058 + tune.bodyDx) * S;
    const right = (x1 - w * 0.045) * S;
    const squeeze = 0.95;
    let px = h * 0.04 * tune.bodySize * S;
    const keyText = key ? key.toUpperCase() + ":" : "";
    const pillW = (k) => capOf(k) * 1.7;
    const headW = (k) => {
      ctx.font = font(UA_FONTS.key, k);
      const kw = keyText ? ctx.measureText(keyText + " ").width * squeeze : 0;
      ctx.font = font(UA_FONTS.body, k);
      return kw + (cond ? ctx.measureText(cond + " ").width * squeeze : 0);
    };
    const tailW = (k) => {
      ctx.font = font(UA_FONTS.body, k);
      return pillW(k) + k * 0.35 + ctx.measureText(name).width * squeeze;
    };
    const measureAll = (k) => headW(k) + tailW(k);
    while (measureAll(px) > right - left && px > h * 0.022 * S) px *= 0.97;
    let two = false;
    if (cond && px < h * 0.033 * S) {
      two = true;
      px = h * 0.036 * tune.bodySize * S;
      while (
        Math.max(headW(px), tailW(px)) > right - left &&
        px > h * 0.022 * S
      )
        px *= 0.97;
    }
    const mid = ((rule + split[0]) / 2 + tune.bodyDy) * S;
    const gap = px * 1.2 * tune.bodyLine;
    let lineY = two ? mid - gap / 2 + capOf(px) / 2 : mid + capOf(px) / 2;
    let x = left;
    if (keyText) {
      x += drawText(ctx, keyText, x, lineY, UA_FONTS.key, px, color, squeeze);
      ctx.font = font(UA_FONTS.key, px);
      x += ctx.measureText(" ").width * squeeze;
    }
    if (cond) {
      x += drawText(ctx, cond, x, lineY, UA_FONTS.body, px, color, squeeze);
      ctx.font = font(UA_FONTS.body, px);
      x += ctx.measureText(" ").width * squeeze;
    }
    if (two) {
      x = left;
      lineY += gap;
    }
    const ph = capOf(px);
    const pw = pillW(px);
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.moveTo(x + ph * 0.25, lineY - ph);
    ctx.lineTo(x + pw - ph * 0.45, lineY - ph);
    ctx.lineTo(x + pw, lineY - ph / 2);
    ctx.lineTo(x + pw - ph * 0.45, lineY);
    ctx.lineTo(x + ph * 0.25, lineY);
    ctx.quadraticCurveTo(x, lineY, x, lineY - ph * 0.25);
    ctx.lineTo(x, lineY - ph * 0.75);
    ctx.quadraticCurveTo(x, lineY - ph, x + ph * 0.25, lineY - ph);
    ctx.fill();
    x += pw + px * 0.35;
    drawText(ctx, name, x, lineY, UA_FONTS.body, px, color, squeeze);
    const [bx0, by0, bx1, by1] = badge;
    const headLeft = (bx1 + w * 0.045) * S;
    let hs = h * 0.052 * tune.titleSize * S;
    ctx.font = font(UA_FONTS.title, hs);
    const hw = ctx.measureText(name).width * 0.9;
    const room = (x1 - w * 0.05) * S - headLeft;
    if (hw > room) hs *= room / hw;
    drawText(
      ctx,
      name,
      headLeft,
      ((by0 + by1) / 2) * S + capOf(hs) / 2,
      UA_FONTS.title,
      hs,
      color,
      0.9,
    );
    if (rest) {
      const top = (by1 + h * 0.022 + tune.comboDy) * S;
      const bottom = (y1 - h * 0.056) * S;
      const text = KEYWORDS.test(rest) ? rest : `Під час бою: ${rest}`;
      let bpx = h * 0.034 * tune.comboSize * S;
      let laid;
      for (let guard = 0; guard < 60; guard += 1) {
        laid = wrap(
          ctx,
          words(text),
          bpx,
          right - left,
          squeeze,
          tune.bodyLine,
        );
        if (laid.height <= bottom - top || bpx < h * 0.02 * S) break;
        bpx *= 0.97;
      }
      drawLaid(ctx, laid, left, top, bpx, color, squeeze, icons, right);
    }
  } else if (layout.rule && layout.split && texts.body) {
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
    for (let guard = 0; guard < 60; guard += 1) {
      laid = parts
        .slice(0, 2)
        .map((t) =>
          wrap(ctx, words(t), px, right - left, squeeze, tune.bodyLine),
        );
      const fits = laid.every((l, i) => l.height <= boxes[i][1] - boxes[i][0]);
      if (fits || px < h * 0.022 * S) break;
      px *= 0.97;
    }
    laid.forEach((l, i) =>
      drawLaid(ctx, l, left, boxes[i][0], px, color, squeeze, icons),
    );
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
    const right = (x1 - w * 0.045 + tune.bodyRight) * S;
    const top = (rule + h * 0.0185 + tune.bodyDy) * S;
    let bottom = (y1 - h * 0.052) * S;
    let bodyText = texts.body;
    if (layout.bar) {
      const bar = layout.bar;
      let barText = "";
      const inv = String(bodyText).match(/\s*Винахід\s*:\s*([\s\S]*)$/i);
      if (inv) {
        barText = inv[1].trim();
        bodyText = bodyText.slice(0, inv.index).trim();
      } else {
        const m = String(bodyText).match(/([^.!?]+[.!?])\s*$/);
        if (m && m.index > 0) {
          barText = m[1].trim();
          bodyText = bodyText.slice(0, m.index).trim();
        }
      }
      bottom = (bar.top - h * 0.06) * S;
      if (barText) {
        const [cr, cg, cb] = bar.color;
        const lightBar = cr * 0.3 + cg * 0.59 + cb * 0.11 > 140;
        const text = lightBar
          ? barText.toUpperCase()
          : barText.charAt(0).toUpperCase() + barText.slice(1);
        const room = (x1 - x0 - w * 0.1) * S;
        let bpx = h * 0.036 * S;
        ctx.font = font(UA_FONTS.body, bpx);
        const tw = ctx.measureText(text).width * 0.95;
        if (tw > room) bpx *= room / tw;
        drawText(
          ctx,
          text,
          ((x0 + x1) / 2) * S,
          ((bar.top + y1) / 2) * S + capOf(bpx) / 2,
          UA_FONTS.body,
          bpx,
          lightBar ? "#2a2414" : "#f6eef3",
          0.95,
          "center",
        );
      }
    }
    const squeeze = 0.95;
    let px = h * 0.04 * tune.bodySize * S;
    let laid;
    const ongoing = layout.ongoing
      ? rgb(
          layout.ongoing.color.map((v) => Math.min(255, Math.round(v * 1.06))),
        )
      : null;
    const ongoingKey =
      layout.ongoing?.style === "key"
        ? {
            color: rgb(layout.ongoing.color),
            text: "rgb(236,206,132)",
          }
        : null;
    const paras = words(
      ongoingKey
        ? String(bodyText).replace(
            /(Постійно:[^\n]*?[.!])\s+(Скиньте)/i,
            "$1\n$2",
          )
        : bodyText,
      ongoingKey ? { ongoingKey } : { ongoing },
    );
    for (let guard = 0; guard < 60; guard += 1) {
      laid = wrap(ctx, paras, px, right - left, squeeze, tune.bodyLine);
      if (laid.height <= bottom - top || px < h * 0.022 * S) break;
      px *= 0.97;
    }
    drawLaid(ctx, laid, left, top, px, color, squeeze, icons, right);
  }

  if (texts.footer && !layout.manual) {
    const size = h * 0.0215 * tune.footerSize * S;
    const ink = layout.fire ? "#1f1410" : white;
    const base = ((layout.bar ? layout.bar.top : y1) - h * 0.026) * S;
    let right = (x1 - w * 0.035) * S;
    if (texts.count) {
      right -= drawText(
        ctx,
        texts.count,
        right,
        base,
        UA_FONTS.pill,
        size * 1.05,
        ink,
        1,
        "right",
      );
      right -= size * 0.35;
      ctx.fillStyle = ink;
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
      ink,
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
    const lines = String(texts.label)
      .toUpperCase()
      .split("|")
      .map((part) => part.trim())
      .filter(Boolean);
    const label = lines.reduce((a, b) => (b.length > a.length ? b : a), "");
    const squeeze = 0.8;
    const grow = Math.max(1, tune.labelSize);
    let px =
      h *
      0.062 *
      Math.min(1, tune.labelSize) *
      S *
      (lines.length > 1 ? 0.74 : 1);
    ctx.font = font(UA_FONTS.title, px);
    const room = (to - from) * S;
    const len = ctx.measureText(label).width * squeeze;
    const full = px;
    if (len > room) px *= room / len;
    const shrunk = px < full * 0.92;
    const gap = shrunk ? 0.05 : 0;
    if (shrunk) {
      const extra = (label.length - 1) * gap * squeeze;
      px = room / (len / full + extra);
    }
    const bold = shrunk ? px * 0.032 * (1 - px / full) * 2.2 * grow : 0;
    px *= grow;
    ctx.save();
    ctx.translate(
      (x0 + w * 0.088 + tune.labelDx) * S + capOf(px) / 2,
      ((from + to) / 2 + tune.labelDy) * S,
    );
    ctx.rotate(-Math.PI / 2 + (tune.labelRot * Math.PI) / 180);
    lines.forEach((line, k) =>
      drawText(
        ctx,
        line,
        0,
        (k - (lines.length - 1) / 2) * px * 0.98,
        UA_FONTS.title,
        px,
        white,
        squeeze,
        "center",
        bold,
        px * gap,
      ),
    );
    ctx.restore();
  }
  return { ruleShift };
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
  icons = null,
}) {
  const [W, H] = layout.size;
  const k = W < 450 ? 2 : 1;
  const OW = W * k;
  const OH = H * k;
  const big = createCanvas(W * scale, H * scale);
  const ctx = big.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const info = drawCardText(ctx, scale, layout, texts, tune, icons);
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
  const shift = Math.round(info?.ruleShift ?? (tune?.ruleDy || 0));
  if (shift && layout.rule) moveRule(bctx, layout, shift);
  const out = createCanvas(OW, OH);
  const octx = out.getContext("2d");
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(bg, 0, 0, OW, OH);
  octx.drawImage(src, 0, 0, OW, OH);
  return out;
}
