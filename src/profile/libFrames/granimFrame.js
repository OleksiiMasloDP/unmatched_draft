import Granim from "granim";
import { W, H } from "./shape.js";

export default (host) => {
  const canvas = document.createElement("canvas");
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  host.appendChild(canvas);
  const granim = new Granim({
    element: canvas,
    direction: "diagonal",
    isPausedWhenNotInView: false,
    states: {
      "default-state": {
        gradients: [
          ["#ff9966", "#ff5e62", "#8e2de2"],
          ["#00f260", "#0575e6", "#f0abfc"],
          ["#facc15", "#f43f5e", "#22d3ee"],
          ["#8e2de2", "#4a00e0", "#fb7185"],
        ],
        transitionSpeed: 1600,
        loop: true,
      },
    },
  });
  return () => {
    granim.destroy();
    canvas.remove();
  };
};
