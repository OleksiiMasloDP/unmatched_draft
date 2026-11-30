import { everyHero } from "../packDraftData.js";
import { heroImage, heroKeys, heroName } from "./profileStore.js";

const clean = (text) =>
  String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");

const index = new Map();
const entries = [];

everyHero.forEach((hero) => {
  const entry = { id: hero.id, name: hero.name, image: hero.image || "" };
  entries.push({ ...entry, norm: clean(hero.name) });
  [hero.name, hero.id].forEach((alias) => index.set(clean(alias), entry));
});

const files = Object.keys(import.meta.glob("../../public/images/*.webp")).map(
  (path) => {
    const base = path.split("/").pop().replace(".webp", "");
    return { norm: clean(base), image: `images/${base}.webp` };
  },
);

const fileFor = (text) => {
  const norm = clean(text);
  if (norm.length < 4) return "";
  const exact = files.find((file) => file.norm === norm);
  if (exact) return exact.image;
  const loose = files.find(
    (file) =>
      file.norm.length >= 4 &&
      (norm.includes(file.norm) || file.norm.includes(norm)),
  );
  return loose ? loose.image : "";
};

const byId = (id) => {
  const dashed = String(id || "").replace(/_/g, "-");
  return entries.find((entry) => entry.id === dashed) || null;
};

const byName = (name) => {
  const norm = clean(name);
  if (!norm) return null;
  if (index.has(norm)) return index.get(norm);
  const loose = entries.find(
    (entry) =>
      entry.norm.length >= 4 &&
      norm.length >= 4 &&
      (entry.norm.includes(norm) || norm.includes(entry.norm)),
  );
  if (loose) return loose;
  const first = clean(String(name).split(/[\s,]+/)[0]);
  const hits = entries.filter((entry) => entry.norm.startsWith(first));
  return first.length >= 4 && hits.length === 1 ? hits[0] : null;
};

export const resolveHero = (row) => {
  const found = (row.key && byId(row.key)) || byName(row.name);
  const portrait =
    row.key && heroKeys.includes(row.key) ? heroImage(row.key) : "";
  return {
    name: found ? found.name : row.key ? heroName(row.key) : row.name || "",
    image:
      (found && found.image) ||
      portrait ||
      fileFor(row.name || (row.key ? heroName(row.key) : "")),
  };
};
