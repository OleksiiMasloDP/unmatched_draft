import { tsParticles } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";

let slim;
let seq = 0;

export default async (host) => {
  slim ||= loadSlim(tsParticles);
  await slim;
  const container = await tsParticles.load({
    id: "lfx-" + seq++,
    element: host,
    options: {
      fullScreen: { enable: false },
      background: { color: "transparent" },
      fpsLimit: 60,
      detectRetina: true,
      particles: {
        number: { value: 240 },
        color: { value: ["#38bdf8", "#a78bfa", "#f0abfc", "#ffffff"] },
        links: {
          enable: true,
          distance: 28,
          color: "#7dd3fc",
          opacity: 0.7,
          width: 1,
        },
        move: { enable: true, speed: 1.1, outModes: "bounce" },
        size: { value: { min: 1, max: 2.6 } },
        opacity: { value: { min: 0.5, max: 1 } },
        twinkle: { particles: { enable: true, frequency: 0.05, opacity: 1 } },
      },
    },
  });
  return () => container && container.destroy();
};
