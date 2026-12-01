export const libFrameDefs = {
  three: { pad: 16, glow: "rgba(168,85,247,.7)" },
  pixi: { pad: 16, glow: "rgba(34,211,238,.65)" },
  rough: { pad: 16, glow: "rgba(253,230,138,.45)" },
  zdog: { pad: 16, glow: "rgba(167,139,250,.6)" },
  paper: { pad: 16, glow: "rgba(45,212,191,.65)" },
  p5: { pad: 16, glow: "rgba(249,115,22,.75)", ring: true },
  particles: { pad: 16, glow: "rgba(56,189,248,.6)", ring: true },
  anime: { pad: 16, glow: "rgba(244,114,182,.7)" },
  granim: { pad: 16, glow: "rgba(236,72,153,.6)", ring: true },
  mojs: { pad: 16, glow: "rgba(250,204,21,.6)" },
  matter: { pad: 16, glow: "rgba(16,185,129,.55)" },
};

export const libFrameLoaders = {
  three: () => import("./threeFrame.js"),
  pixi: () => import("./pixiFrame.js"),
  rough: () => import("./roughFrame.js"),
  zdog: () => import("./zdogFrame.js"),
  paper: () => import("./paperFrame.js"),
  p5: () => import("./p5Frame.js"),
  particles: () => import("./particlesFrame.js"),
  anime: () => import("./animeFrame.js"),
  granim: () => import("./granimFrame.js"),
  mojs: () => import("./mojsFrame.js"),
  matter: () => import("./matterFrame.js"),
};

export const libFrames = Object.keys(libFrameDefs).map((id) => ({
  id: "lib-" + id,
  lib: id,
  lvl: 1,
}));
