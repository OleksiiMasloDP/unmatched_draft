import { animate, stagger, svg } from "animejs";
import { rrPath } from "./shape.js";

const ns = "http://www.w3.org/2000/svg";

export default (host) => {
  const d = rrPath(8, 8, 264, 384, 12);
  host.innerHTML = `<svg viewBox="0 0 280 400" width="280" height="400" style="overflow:visible">
    <defs><filter id="lfxa" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <path d="${d}" fill="none" stroke="#1e1b4b" stroke-width="7"/>
    <path class="lfxa-track" d="${d}" fill="none" stroke="#312e81" stroke-width="1.5"/>
    <g filter="url(#lfxa)" stroke-linecap="round">
      <path class="lfxa-line" d="${d}" fill="none" stroke="#f472b6" stroke-width="3"/>
      <path class="lfxa-line" d="${d}" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <path class="lfxa-line" d="${d}" fill="none" stroke="#facc15" stroke-width="2"/>
    </g>
    <g filter="url(#lfxa)"></g>
  </svg>`;
  const root = host.querySelector("svg");
  const dotLayer = root.lastElementChild;
  const track = root.querySelector(".lfxa-track");
  const dots = Array.from({ length: 4 }, (_, index) => {
    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("r", "3.5");
    dot.setAttribute("fill", ["#fff", "#f472b6", "#fff", "#38bdf8"][index]);
    dotLayer.appendChild(dot);
    return dot;
  });

  const anims = [
    animate(svg.createDrawable(root.querySelectorAll(".lfxa-line")), {
      draw: ["0 0", "0 0.35", "0.65 1", "1 1"],
      ease: "inOutSine",
      duration: 2600,
      delay: stagger(650),
      loop: true,
    }),
    ...dots.map((dot, index) =>
      animate(dot, {
        ...svg.createMotionPath(track, index * 0.25),
        ease: "linear",
        duration: 6000,
        loop: true,
      }),
    ),
  ];

  return () => {
    anims.forEach((anim) => anim.revert());
    host.innerHTML = "";
  };
};
