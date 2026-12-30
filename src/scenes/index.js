import { deadpoolScenes } from "./deadpool.js";
import { tokenScenes } from "./tokens.js";
import { shakespeareScenes } from "./shakespeare.js";
import { waywardScenes } from "./wayward.js";
import { titaniaScenes } from "./titania.js";

const LEAD = 250;
const TOKEN_PACE = 0.75;
const HERO_PACE = 0.62;

const paced = (scenes, pace, lead) =>
  Object.fromEntries(
    Object.entries(scenes).map(([id, scene]) => [
      id,
      {
        ...scene,
        lead: scene.quiet ? 0 : lead,
        ms: scene.ms / pace,
        hit: (scene.hit || 0) / pace,
        land: scene.land ? scene.land / pace : 0,
        draw: (g, s, t) => scene.draw(g, { ...s, ms: scene.ms }, t * pace),
      },
    ]),
  );

export const SCENES = {
  ...paced(tokenScenes, TOKEN_PACE, 0),
  ...paced(deadpoolScenes, HERO_PACE, LEAD),
  ...paced(shakespeareScenes, 1, LEAD),
  ...paced(waywardScenes, 1, LEAD),
  ...paced(titaniaScenes, 1, LEAD),
};

export const sceneOf = (event) =>
  event.type === "token"
    ? SCENES[event.token]
    : event.type === "scene"
      ? SCENES[event.scene]
      : null;
