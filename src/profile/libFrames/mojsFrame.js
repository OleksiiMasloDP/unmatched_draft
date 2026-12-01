import mojs from "@mojs/core";
import { W, H, rrPath } from "./shape.js";

export default (host) => {
  host.innerHTML = `<svg viewBox="0 0 280 400" width="280" height="400" style="position:absolute;inset:0">
    <path d="${rrPath(8, 8, 264, 384, 12)}" fill="none" stroke="#facc15" stroke-width="3"/>
    <path d="${rrPath(13, 13, 254, 374, 9)}" fill="none" stroke="#f97316" stroke-width="1" opacity=".7"/>
  </svg>`;
  const spots = [
    [14, 14],
    [W / 2, 8],
    [W - 14, 14],
    [W - 8, H / 2],
    [W - 14, H - 14],
    [W / 2, H - 8],
    [14, H - 14],
    [8, H / 2],
  ];
  const colors = ["#facc15", "#f472b6", "#38bdf8", "#a3e635", "#fb923c"];
  const items = [];
  spots.forEach(([x, y], index) => {
    const burst = new mojs.Burst({
      parent: host,
      left: x,
      top: y,
      radius: { 6: 42 },
      easing: "cubic.out",
      count: 9,
      angle: { 0: 60 },
      children: {
        shape: index % 2 ? "polygon" : "circle",
        points: 5,
        fill: colors,
        radius: { 9: 3 },
        opacity: { 1: 0 },
        duration: 1100,
        easing: "sin.in",
      },
    });
    const ring = new mojs.Shape({
      parent: host,
      left: x,
      top: y,
      shape: "circle",
      fill: "none",
      stroke: colors[index % colors.length],
      strokeWidth: { 6: 0 },
      radius: { 0: 22 },
      duration: 700,
    });
    items.push([burst, ring]);
  });
  let timers = [];
  const fire = () => {
    timers = items.map((pair, index) =>
      setTimeout(() => pair.forEach((item) => item.replay()), index * 180),
    );
  };
  fire();
  const loop = setInterval(fire, items.length * 180 + 500);
  return () => {
    clearInterval(loop);
    timers.forEach(clearTimeout);
    items.flat().forEach((item) => item.stop());
    host.innerHTML = "";
  };
};
