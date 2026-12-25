import { everyHero } from "../packDraftData.js";

const small = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "by",
  "for",
  "in",
  "is",
  "of",
  "on",
  "or",
  "the",
  "to",
  "with",
]);
export const titleCase = (text) =>
  text
    .split(" ")
    .map((word, i) =>
      i > 0 && small.has(word.toLowerCase())
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");

export const cardTitleGroups = () => {
  const counts = new Map();
  const groups = everyHero
    .filter((hero) => Array.isArray(hero.cards) && hero.cards.length)
    .map((hero) => {
      const names = [
        ...new Set(hero.cards.map((card) => card[1]).filter(Boolean)),
      ];
      names.forEach((name) =>
        counts.set(
          name.toLowerCase(),
          (counts.get(name.toLowerCase()) || 0) + 1,
        ),
      );
      return { id: hero.id, name: hero.name, names };
    });
  return groups
    .map((group) => ({
      ...group,
      titles: group.names
        .filter(
          (name) => counts.get(name.toLowerCase()) < 3 && name.length <= 32,
        )
        .map((name) => ({
          id: `${group.id}:${name.toLowerCase()}`,
          label: titleCase(name),
        })),
    }))
    .filter((group) => group.titles.length)
    .sort((a, b) => a.name.localeCompare(b.name));
};
