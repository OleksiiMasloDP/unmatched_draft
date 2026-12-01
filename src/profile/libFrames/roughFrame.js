import rough from "roughjs";
import { W, H, dpr, makeCanvas } from "./shape.js";

export default (host) => {
  const scale = dpr();
  const canvas = makeCanvas(host, scale);
  const ctx = canvas.getContext("2d");
  const rc = rough.canvas(canvas);
  const fills = ["hachure", "zigzag", "cross-hatch", "dots"];
  let tick = 0;

  const draw = () => {
    const seed = 1 + (tick % 3);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    rc.rectangle(5, 5, W - 10, H - 10, {
      stroke: "#fde68a",
      strokeWidth: 2.6,
      roughness: 2.4,
      bowing: 3,
      seed,
    });
    rc.rectangle(12, 12, W - 24, H - 24, {
      stroke: "#f472b6",
      strokeWidth: 1.6,
      roughness: 1.6,
      seed: seed + 7,
    });
    [
      [14, 14],
      [W - 14, 14],
      [14, H - 14],
      [W - 14, H - 14],
    ].forEach(([x, y], index) =>
      rc.circle(x, y, 24, {
        stroke: "#fff",
        strokeWidth: 1.4,
        fill: index % 2 ? "#38bdf8" : "#facc15",
        fillStyle: fills[(index + tick) % fills.length],
        hachureGap: 3,
        roughness: 1.8,
        seed: seed + index,
      }),
    );
    rc.polygon(
      [
        [W / 2, 0],
        [W / 2 + 14, 10],
        [W / 2, 22],
        [W / 2 - 14, 10],
      ],
      {
        stroke: "#fff",
        fill: "#f472b6",
        fillStyle: "solid",
        roughness: 1.5,
        seed,
      },
    );
    rc.polygon(
      [
        [W / 2, H],
        [W / 2 + 14, H - 10],
        [W / 2, H - 22],
        [W / 2 - 14, H - 10],
      ],
      {
        stroke: "#fff",
        fill: "#f472b6",
        fillStyle: "solid",
        roughness: 1.5,
        seed,
      },
    );
    tick++;
  };

  draw();
  const timer = setInterval(draw, 140);
  return () => {
    clearInterval(timer);
    canvas.remove();
  };
};
