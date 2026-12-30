import {
  createCanvas,
  loadImage,
  GlobalFonts,
} from "/tmp/uacards/node_modules/@napi-rs/canvas/index.js";
import { writeFileSync, readFileSync } from "node:fs";
import {
  renderUaCard,
  UA_FONT_FILES,
  DP_FONTS,
} from "../../src/cardsUa/render.js";
import { textsFor, layoutFor, cardKey } from "../../src/cardsUa/texts.js";
import { buildAllCards } from "../../src/packDraftData.js";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")),
);
for (const [family, file] of UA_FONT_FILES)
  GlobalFonts.registerFromPath(`/tmp/uacards/${file}.ttf`, family);
for (const f of DP_FONTS)
  if (f.file)
    GlobalFonts.registerFromPath(`/tmp/uacards/dp_${f.file}.ttf`, f.family);
const heroes = (args.heroes || "harry-houdini").split(",");
const seen = new Set();
const all = buildAllCards();
const counts = {};
for (const c of all) counts[c.image] = (counts[c.image] || 0) + 1;
const cards = all.filter((c) => {
  if (!heroes.includes(c.heroId) || seen.has(c.image)) return false;
  seen.add(c.image);
  return true;
});
const limit = Number(args.limit || 12);
const pick = cards.slice(
  Number(args.from || 0),
  Number(args.from || 0) + limit,
);
const cw = 249,
  ch = 348,
  cols = Number(args.cols || 6);
const both = args.both === "1";
const sheet = createCanvas(
  cols * (cw + 10) * (both ? 2 : 1),
  Math.ceil(pick.length / cols) * (ch + 10),
);
const sctx = sheet.getContext("2d");
sctx.fillStyle = "#fff";
sctx.fillRect(0, 0, sheet.width, sheet.height);
let i = 0;
for (const card of pick) {
  const key = cardKey(card.image);
  const layout = layoutFor(card.image);
  const x = (i % cols) * (cw + 10) * (both ? 2 : 1);
  const y = Math.floor(i / cols) * (ch + 10);
  const orig = await loadImage(`public/${key}`);
  if (both) sctx.drawImage(orig, x, y, cw, ch);
  if (layout) {
    const bg = await loadImage(
      `public/${key.replace("images/cards/", "images/cards-ua/")}`,
    );
    const local = args.local
      ? JSON.parse(readFileSync(args.local, "utf8"))
      : {};
    const { texts, tune } = textsFor(card, local, counts[card.image]);
    const out = renderUaCard({
      createCanvas,
      background: bg,
      layout,
      texts,
      tune,
    });
    sctx.drawImage(out, x + (both ? cw + 4 : 0), y, cw, ch);
  } else {
    sctx.drawImage(orig, x + (both ? cw + 4 : 0), y, cw, ch);
    sctx.fillStyle = "red";
    sctx.fillRect(x + (both ? cw + 4 : 0), y, 20, 20);
  }
  i += 1;
}
writeFileSync(
  args.out || "/tmp/uacards/preview.png",
  sheet.toBuffer("image/png"),
);
console.log("rendered", pick.length, "of", cards.length);
