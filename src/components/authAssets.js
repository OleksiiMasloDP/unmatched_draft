const base = import.meta.env.BASE_URL;

const portraitFiles = [
  "arthur",
  "medusa",
  "sinbad",
  "dracula",
  "loki",
  "black_panther",
  "doctor_strange",
  "luke_cage",
  "annie_christmas",
  "blackbeard",
  "chupacabra",
  "hamlet",
  "invisible_man",
  "krang",
  "donatello",
  "deadpool",
  "she_hulk",
  "sun_wukong",
];

export const portraitUrls = portraitFiles.map(
  (file) => `${base}images/${file}.webp`,
);

export const pick = (list, count, offset = 0) =>
  Array.from(
    { length: count },
    (_, index) => list[(index + offset) % list.length],
  );
