import { gameMaps } from "../gameMaps.js";

export const bannerMaps = gameMaps.map((map) => ({
  id: map.id,
  name: map.name,
  image: `${import.meta.env.BASE_URL}${map.image}`,
}));

export const mapBanner = (id) =>
  (id && bannerMaps.find((map) => map.id === id)?.image) || "";
