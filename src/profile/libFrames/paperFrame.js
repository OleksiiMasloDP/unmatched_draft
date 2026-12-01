import paper from "paper";
import { W, H, ringPoint } from "./shape.js";

export default (host) => {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  host.appendChild(canvas);
  const scope = new paper.PaperScope();
  scope.setup(canvas);

  const count = 140;
  const base = Array.from({ length: count }, (_, index) => {
    const t = index / count;
    const a = ringPoint(t - 0.002);
    const b = ringPoint(t + 0.002);
    const p = ringPoint(t);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: p.x, y: p.y, nx: (b.y - a.y) / len, ny: -(b.x - a.x) / len };
  });

  const layer = (color, width, speed, amp) => {
    const path = new scope.Path({
      segments: base.map((p) => [p.x, p.y]),
      closed: true,
      strokeColor: color,
      strokeWidth: width,
      shadowColor: color,
      shadowBlur: 10,
      blendMode: "screen",
    });
    return { path, speed, amp };
  };
  const layers = [
    layer("#2dd4bf", 3.2, 1, 4.5),
    layer("#c084fc", 2.2, -1.4, 3.5),
    layer("#ffffff", 1, 0.7, 2),
  ];

  const drops = Array.from({ length: 10 }, (_, index) => ({
    t: index / 10,
    shape: new scope.Path.Circle({
      center: [0, 0],
      radius: 2.5,
      fillColor: "#a5f3fc",
      shadowColor: "#2dd4bf",
      shadowBlur: 8,
    }),
  }));

  scope.view.onFrame = (event) => {
    const t = event.time;
    layers.forEach(({ path, speed, amp }) => {
      path.segments.forEach((segment, index) => {
        const p = base[index];
        const off =
          Math.sin(index * 0.33 + t * 3 * speed) * amp * 0.6 +
          Math.sin(index * 0.11 - t * 2 * speed) * amp * 0.4;
        segment.point.x = p.x + p.nx * off;
        segment.point.y = p.y + p.ny * off;
      });
      path.smooth({ type: "continuous" });
    });
    drops.forEach((drop) => {
      const p = ringPoint(drop.t + t * 0.05);
      drop.shape.position = new scope.Point(p.x, p.y);
    });
  };

  return () => {
    scope.view.onFrame = null;
    scope.project.remove();
    scope.view.remove();
    canvas.remove();
  };
};
