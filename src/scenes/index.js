import { deadpoolScenes } from "./deadpool.js";
import { tokenScenes } from "./tokens.js";

const LEAD = 250;
const led = (scenes) =>
  Object.fromEntries(
    Object.entries(scenes).map(([id, scene]) => [
      id,
      { lead: scene.quiet ? 0 : LEAD, ...scene },
    ]),
  );

export const SCENES = { ...tokenScenes, ...led(deadpoolScenes) };

export const sceneOf = (event) =>
  event.type === "token"
    ? SCENES[event.token]
    : event.type === "scene"
      ? SCENES[event.scene]
      : null;
