import Zdog from "zdog";
import { W, H, dpr, makeCanvas } from "./shape.js";

export default (host) => {
  const scale = dpr();
  const canvas = makeCanvas(host, scale);
  const illo = new Zdog.Illustration({
    element: canvas,
    zoom: scale,
    resize: false,
  });

  const frame = new Zdog.Anchor({ addTo: illo });
  new Zdog.RoundedRect({
    addTo: frame,
    width: W - 16,
    height: H - 16,
    cornerRadius: 12,
    stroke: 5,
    color: "#4c1d95",
  });
  new Zdog.RoundedRect({
    addTo: frame,
    width: W - 16,
    height: H - 16,
    cornerRadius: 12,
    stroke: 2,
    color: "#c4b5fd",
    translate: { z: 4 },
  });

  const corners = [];
  const colors = ["#f472b6", "#a78bfa", "#38bdf8", "#facc15"];
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([sx, sy], index) => {
    const anchor = new Zdog.Anchor({
      addTo: illo,
      translate: { x: sx * (W / 2 - 14), y: sy * (H / 2 - 14), z: 20 },
    });
    new Zdog.Box({
      addTo: anchor,
      width: 14,
      height: 14,
      depth: 14,
      stroke: 1,
      color: colors[index],
      leftFace: "#7c3aed",
      rightFace: "#db2777",
      topFace: "#fde68a",
      bottomFace: "#0ea5e9",
    });
    corners.push(anchor);
  });

  const orbit = (y) => {
    const anchor = new Zdog.Anchor({ addTo: illo, translate: { y, z: 20 } });
    new Zdog.Ellipse({
      addTo: anchor,
      diameter: 26,
      stroke: 2.5,
      color: "#facc15",
    });
    new Zdog.Shape({ addTo: anchor, stroke: 9, color: "#f472b6" });
    for (let i = 0; i < 3; i++) {
      new Zdog.Shape({
        addTo: anchor,
        stroke: 4,
        color: "#fff",
        translate: {
          x: Math.cos((i * Math.PI * 2) / 3) * 13,
          y: Math.sin((i * Math.PI * 2) / 3) * 13,
        },
      });
    }
    return anchor;
  };
  const top = orbit(-H / 2 + 10);
  const bottom = orbit(H / 2 - 10);

  let raf = 0;
  const loop = () => {
    const t = performance.now() / 1000;
    frame.rotate.y = Math.sin(t * 0.9) * 0.05;
    frame.rotate.x = Math.cos(t * 0.7) * 0.04;
    corners.forEach((anchor, index) => {
      anchor.rotate.x = t * (0.9 + index * 0.2);
      anchor.rotate.y = t * 1.3;
    });
    top.rotate.y = t * 2;
    top.rotate.z = t;
    bottom.rotate.x = t * 2;
    bottom.rotate.z = -t;
    illo.updateRenderGraph();
    raf = requestAnimationFrame(loop);
  };
  loop();

  return () => {
    cancelAnimationFrame(raf);
    canvas.remove();
  };
};
