const pixi = (glow, layers, extra = {}) => ({
  kind: "pixi",
  pad: 16,
  glow,
  layers,
  ...extra,
});
const sketch = (glow, def) => ({ kind: "rough", pad: 16, glow, ...def });

export const libFrameDefs = {
  "p-comets": pixi("rgba(34,211,238,.65)", [
    ["band", { color: 0x0b1020 }],
    [
      "lines",
      {
        items: [
          [8, 6, 0x0f172a],
          [8, 1.5, 0x334155],
        ],
      },
    ],
    [
      "comets",
      {
        items: [
          [0x22d3ee, 0.11, 0],
          [0xf0abfc, 0.11, 0.5],
          [0xfacc15, -0.07, 0.25],
        ],
      },
    ],
  ]),
  "p-pearls": pixi(
    "rgba(226,232,240,.45)",
    [
      ["band", { color: 0x111827 }],
      [
        "lines",
        {
          items: [
            [3, 2, 0xd4a537],
            [15, 1.5, 0xd4a537],
          ],
        },
      ],
      [
        "beads",
        { count: 64, size: 3.4, inset: 9, color: 0xf8fafc, dark: 0x94a3b8 },
      ],
      ["corners", { shape: "stud", color: 0xd4a537, dark: 0x78350f, size: 7 }],
    ],
    { still: true },
  ),
  "p-neon": pixi("rgba(244,114,182,.75)", [
    ["band", { color: 0x0a0414 }],
    [
      "glow",
      {
        items: [
          [6, 2.5, 0xf472b6],
          [13, 1.5, 0x22d3ee],
        ],
        core: 0xffffff,
        pulse: 2.2,
        blur: 8,
      },
    ],
  ]),
  "p-gold": pixi(
    "rgba(245,158,11,.6)",
    [
      ["band", { color: 0x1c1206 }],
      [
        "glow",
        {
          items: [
            [5, 3, 0xf59e0b],
            [12, 1.5, 0xfde68a],
          ],
          blur: 4,
        },
      ],
      ["corners", { shape: "gem", color: 0xe11d48, dark: 0x4c0519, size: 10 }],
      ["medallion", { metal: 0xd4a537, dark: 0x78350f, gem: 0xe11d48 }],
    ],
    { still: true },
  ),
  "p-starlight": pixi("rgba(165,180,252,.6)", [
    ["band", { color: 0x0b1030 }],
    [
      "lines",
      {
        items: [
          [7, 1.6, 0xc7d2fe],
          [13, 1, 0x818cf8, 0.7],
        ],
      },
    ],
    ["sparkles", { count: 26, color: 0xa5b4fc }],
  ]),
  "p-ants": pixi("rgba(74,222,128,.55)", [
    ["band", { color: 0x04120a }],
    ["lines", { items: [[13, 1, 0x166534]] }],
    ["ants", { count: 46, inset: 7, width: 2.4, color: 0x4ade80, speed: 0.6 }],
    ["corners", { shape: "bracket", color: 0x86efac }],
  ]),
  "p-embers": pixi("rgba(249,115,22,.75)", [
    ["band", { color: 0x1a0503 }],
    ["glow", { items: [[13, 1.5, 0xf97316]], blur: 5, pulse: 1.4 }],
    ["embers", { colors: [0xdc2626, 0xf97316, 0xfde047] }],
  ]),
  "p-rainbow": pixi("rgba(168,85,247,.6)", [
    ["band", { color: 0x0a0a12 }],
    ["rainbow", { inset: 8, width: 3 }],
  ]),
  "p-ruby": pixi("rgba(225,29,72,.65)", [
    ["band", { color: 0x16030a }],
    [
      "lines",
      {
        items: [
          [3, 1.5, 0xfda4af, 0.7],
          [15, 1.5, 0xfda4af, 0.7],
        ],
      },
    ],
    [
      "beads",
      {
        count: 44,
        size: 3.6,
        inset: 9,
        color: 0xbe123c,
        dark: 0x4c0519,
        lit: 0xfb7185,
        chase: 0.35,
      },
    ],
  ]),
  "p-ice": pixi(
    "rgba(125,211,252,.65)",
    [
      ["band", { color: 0x06182a }],
      [
        "glow",
        {
          items: [
            [6, 2, 0x7dd3fc],
            [12, 1.2, 0xe0f2fe],
          ],
          blur: 5,
        },
      ],
      ["corners", { shape: "crystal", color: 0x67e8f9 }],
    ],
    { still: true },
  ),
  "p-tech": pixi(
    "rgba(56,189,248,.6)",
    [
      ["band", { color: 0x020617 }],
      ["glow", { items: [[11, 1.5, 0x38bdf8]], blur: 4 }],
      [
        "dashes",
        {
          count: 52,
          inset: 5,
          size: 3,
          width: 1.5,
          color: 0x7dd3fc,
          alpha: 0.7,
        },
      ],
      ["corners", { shape: "bracket", color: 0x38bdf8 }],
    ],
    { still: true },
  ),
  "p-royal": pixi(
    "rgba(124,58,237,.6)",
    [
      ["band", { color: 0x2e1065 }],
      [
        "lines",
        {
          items: [
            [4, 2.5, 0xfacc15],
            [9, 1, 0xfde68a, 0.8],
            [14, 1.5, 0xfacc15],
          ],
        },
      ],
      ["corners", { shape: "star", color: 0xfacc15, dark: 0x78350f, size: 10 }],
      [
        "medallion",
        { metal: 0xfacc15, dark: 0x78350f, gem: 0xffffff, star: true },
      ],
    ],
    { still: true },
  ),
  "p-lanterns": pixi("rgba(251,191,36,.6)", [
    ["band", { color: 0x140d05 }],
    ["lines", { items: [[8, 1, 0x92400e]] }],
    [
      "beads",
      {
        count: 24,
        size: 4,
        inset: 8,
        color: 0xfbbf24,
        dark: 0x92400e,
        lit: 0xf59e0b,
        chase: 1,
        flicker: true,
      },
    ],
  ]),
  "p-emerald": pixi("rgba(16,185,129,.6)", [
    ["band", { color: 0x022c22 }],
    [
      "glow",
      {
        items: [
          [7, 2, 0x10b981],
          [13, 1, 0x6ee7b7],
        ],
        blur: 5,
        pulse: 1.6,
      },
    ],
    [
      "corners",
      { shape: "gem", color: 0x10b981, dark: 0x064e3b, size: 10, pulse: 2 },
    ],
  ]),
  "p-shadow": pixi(
    "rgba(255,255,255,.25)",
    [
      ["band", { color: 0x050505 }],
      ["glow", { items: [[9, 1.2, 0xe5e7eb]], blur: 6 }],
    ],
    { still: true },
  ),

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
