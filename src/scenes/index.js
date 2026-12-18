import { deadpoolScenes } from "./deadpool.js";
import { tokenScenes } from "./tokens.js";

export const SCENES = { ...tokenScenes, ...deadpoolScenes };

export const sceneOf = (event) =>
  event.type === "token"
    ? SCENES[event.token]
    : event.type === "scene"
      ? SCENES[event.scene]
      : null;
