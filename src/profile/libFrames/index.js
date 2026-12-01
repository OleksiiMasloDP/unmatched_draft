const p5 = (style, glow, opts, extra = {}) => ({
  kind: "p5",
  pad: 16,
  style,
  glow,
  opts,
  ...extra,
});
const vec = (style, glow, opts, extra = {}) => ({
  kind: "paper",
  pad: 16,
  style,
  glow,
  opts,
  ...extra,
});
const sketch = (glow, def) => ({ kind: "rough", pad: 16, glow, ...def });

export const libFrameDefs = {
  "p5-fire": p5("fire", "rgba(249,115,22,.75)", {
    bg: "#120402",
    hot: [255, 230, 40],
  }),
  "p5-frostfire": p5("fire", "rgba(56,189,248,.7)", {
    bg: "#020a18",
    hot: [120, 220, 255],
  }),
  "p5-marble": p5(
    "marble",
    "rgba(226,232,240,.4)",
    {
      bg: "#e7e2d6",
      veins: [
        [90, 80, 70],
        [160, 130, 80],
        [60, 60, 70],
      ],
      seed: 11,
    },
    { still: true },
  ),
  "p5-ribbons": p5("ribbons", "rgba(52,211,153,.6)", {
    bg: "#04121a",
    colors: [
      [52, 211, 153],
      [167, 139, 250],
      [244, 114, 182],
    ],
  }),
  "p5-mosaic": p5(
    "mosaic",
    "rgba(59,130,246,.5)",
    {
      grout: "#1c1917",
      colors: [
        [37, 99, 235],
        [14, 165, 233],
        [234, 179, 8],
        [220, 38, 38],
        [22, 163, 74],
      ],
      seed: 5,
    },
    { still: true },
  ),
  "pp-liquid": vec("liquid", "rgba(45,212,191,.65)", {
    colors: ["#2dd4bf", "#c084fc", "#ffffff"],
    drop: "#a5f3fc",
  }),
  "pp-vines": vec("vines", "rgba(244,114,182,.5)", {
    bg: "#0c1a10",
    stem: "#65a30d",
    leaves: ["#4ade80", "#22c55e", "#86efac"],
    petal: "#f9a8d4",
    heart: "#facc15",
  }),
  "pp-ribbon": vec("ribbon", "rgba(250,204,21,.6)", {
    bg: "#140c02",
    front: "#facc15",
    back: "#b45309",
  }),
  "pp-lace": vec(
    "lace",
    "rgba(255,255,255,.35)",
    { bg: "#1e1b2e", lace: "#f5f0e6", gem: "#e11d48" },
    { still: true },
  ),
  "pp-waves": vec("waves", "rgba(14,165,233,.6)", {
    colors: ["#0c4a6e", "#0369a1", "#38bdf8"],
    foam: "#e0f2fe",
  }),

  "r-chalk": sketch("rgba(255,255,255,.35)", {
    band: "#1f2937",
    lines: [
      [6, "#f8fafc", 2.4, 2.4, 3],
      [12, "#cbd5e1", 1.2, 1.6],
    ],
    corner: { shape: "star", stroke: "#fff", fill: "#fef08a" },
  }),
  "r-crayon": sketch("rgba(250,204,21,.5)", {
    lines: [
      [5, "#ef4444", 3.2, 2.8, 4],
      [10, "#3b82f6", 2.6, 2.6, 3],
      [15, "#22c55e", 2, 2.2],
    ],
    corner: { shape: "sun", stroke: "#facc15", width: 2.4, fill: "#fde047" },
    boil: 180,
  }),
  "r-ink": sketch("rgba(0,0,0,.6)", {
    still: true,
    band: "#f5f0e1",
    lines: [
      [4, "#111827", 2.6, 1.8, 2],
      [13, "#111827", 1, 1.2],
    ],
    side: { type: "stitches", stroke: "#111827", count: 70, inset: 9, amp: 3 },
    corner: { shape: "spiral", stroke: "#111827", width: 1.8, size: 22 },
  }),
  "r-blueprint": sketch("rgba(59,130,246,.55)", {
    still: true,
    band: "#1e3a8a",
    lines: [
      [5, "#e0f2fe", 1.6, 1, 0.5],
      [11, "#93c5fd", 1, 0.8],
    ],
    side: { type: "dashes", stroke: "#bfdbfe", count: 60, inset: 8, size: 3 },
    corner: {
      shape: "circle",
      stroke: "#e0f2fe",
      fill: "#3b82f6",
      fillStyle: "cross-hatch",
      size: 20,
    },
    boil: 260,
  }),
  "r-comic": sketch("rgba(250,204,21,.55)", {
    band: "#facc15",
    lines: [
      [4, "#000", 3.4, 1.6, 2],
      [14, "#000", 2.4, 1.4],
    ],
    corner: {
      shape: "bolt",
      stroke: "#000",
      width: 2,
      fill: "#ef4444",
      fillStyle: "solid",
      size: 26,
    },
    top: { shape: "star", stroke: "#000", width: 2, fill: "#fff", size: 30 },
  }),
  "r-doodle": sketch("rgba(244,114,182,.5)", {
    lines: [[7, "#f9a8d4", 2.2, 2.2, 3]],
    side: {
      type: "shapes",
      shape: "star",
      stroke: "#fde68a",
      count: 18,
      inset: 8,
      size: 10,
      width: 1.2,
    },
    corner: { shape: "heart", stroke: "#fff", fill: "#f472b6" },
  }),
  "r-kids": sketch("rgba(56,189,248,.5)", {
    lines: [[6, "#38bdf8", 3, 2.6, 4]],
    side: {
      type: "dots",
      stroke: "#facc15",
      count: 40,
      inset: 12,
      size: 5,
      roughness: 1,
    },
    corner: {
      shape: "flower",
      stroke: "#f472b6",
      fill: ["#fde047", "#a3e635", "#fb923c", "#c084fc"],
      fillStyle: "solid",
      size: 26,
    },
    boil: 200,
  }),
  "r-pirate": sketch("rgba(146,64,14,.6)", {
    band: "#d6b77a",
    lines: [
      [4, "#5b3a12", 2.4, 2.6, 4],
      [12, "#7c4a14", 1.2, 2],
    ],
    side: {
      type: "dashes",
      stroke: "#7f1d1d",
      count: 34,
      inset: 8,
      size: 4,
      width: 1.8,
    },
    corner: {
      shape: "skull",
      stroke: "#3f2a0d",
      fill: "#f5f0e1",
      fillStyle: "solid",
      size: 22,
    },
    top: { shape: "diamond", stroke: "#7f1d1d", fill: "#b91c1c", size: 22 },
  }),
  "r-sakura": sketch("rgba(244,114,182,.55)", {
    lines: [[6, "#fbcfe8", 1.8, 1.6, 2]],
    side: {
      type: "vines",
      stroke: "#a16207",
      fill: "#f9a8d4",
      count: 48,
      inset: 10,
      amp: 3,
      size: 9,
    },
    corner: {
      shape: "flower",
      stroke: "#fff",
      fill: "#f472b6",
      fillStyle: "solid",
      size: 24,
    },
  }),
  "r-graffiti": sketch("rgba(217,70,239,.65)", {
    band: "#18181b",
    lines: [
      [5, "#22d3ee", 3.2, 2.8, 5],
      [12, "#e879f9", 2.6, 2.4, 3],
    ],
    side: {
      type: "zigzag",
      stroke: "#a3e635",
      count: 90,
      inset: 9,
      amp: 3,
      width: 1.6,
    },
    corner: {
      shape: "star",
      stroke: "#fff",
      fill: "#f43f5e",
      fillStyle: "zigzag",
    },
    boil: 110,
  }),
  "r-pencil": sketch("rgba(148,163,184,.4)", {
    still: true,
    lines: [
      [4, "#94a3b8", 1.2, 2.8, 5],
      [6, "#64748b", 1, 2.6, 4],
      [9, "#cbd5e1", 0.9, 2.4, 3],
    ],
    corner: {
      shape: "square",
      stroke: "#cbd5e1",
      fill: "#64748b",
      fillStyle: "hachure",
      size: 18,
    },
    boil: 220,
  }),
  "r-marker": sketch("rgba(34,197,94,.5)", {
    lines: [[7, "#22c55e", 5, 1.4, 1.5]],
    side: {
      type: "waves",
      stroke: "#f97316",
      count: 70,
      inset: 12,
      amp: 2.5,
      width: 2,
    },
    corner: {
      shape: "circle",
      stroke: "#16a34a",
      fill: "#f97316",
      fillStyle: "solid",
      size: 20,
    },
  }),
  "r-tattoo": sketch("rgba(220,38,38,.55)", {
    still: true,
    lines: [
      [4, "#0f172a", 3, 1.2, 1],
      [13, "#0f172a", 1.6, 1],
    ],
    side: {
      type: "chain",
      stroke: "#e2e8f0",
      count: 56,
      inset: 9,
      size: 7,
      width: 1.2,
      roughness: 0.8,
    },
    corner: {
      shape: "heart",
      stroke: "#0f172a",
      width: 2,
      fill: "#dc2626",
      fillStyle: "solid",
      size: 26,
    },
    top: { shape: "crown", stroke: "#0f172a", fill: "#facc15", size: 26 },
  }),
  "r-treasure": sketch("rgba(250,204,21,.6)", {
    lines: [
      [5, "#fbbf24", 2.6, 1.8, 2],
      [11, "#b45309", 1.6, 1.6],
    ],
    side: {
      type: "shapes",
      shape: "diamond",
      stroke: "#fde68a",
      count: 22,
      inset: 8,
      size: 9,
      fill: "#22d3ee",
    },
    corner: {
      shape: "diamond",
      stroke: "#fef3c7",
      fill: ["#ef4444", "#22c55e", "#3b82f6", "#a855f7"],
      fillStyle: "solid",
      size: 26,
    },
    top: { shape: "crown", stroke: "#78350f", fill: "#fbbf24", size: 30 },
  }),
  "r-notebook": sketch("rgba(96,165,250,.4)", {
    still: true,
    band: "#fefce8",
    lines: [
      [4, "#60a5fa", 1.4, 1.2],
      [12, "#ef4444", 1.2, 1.2],
    ],
    side: { type: "dots", stroke: "#94a3b8", count: 30, inset: 8, size: 4 },
    corner: { shape: "spiral", stroke: "#1e3a8a", width: 1.6, size: 20 },
    boil: 300,
  }),
};

export const libFrames = Object.keys(libFrameDefs).map((id) => ({
  id: "lib-" + id,
  lib: id,
  lvl: 1,
}));
