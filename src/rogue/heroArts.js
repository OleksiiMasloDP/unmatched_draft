const arts = {
  alice: ["alice"],
  bigfoot: ["bigfoot", "bigfoot-2"],
  "bruce-lee": ["bruce-lee"],
  bullseye: ["bullseye"],
  "doctor-strange": ["doctor-strange"],
  dracula: ["dracula"],
  elektra: ["elektra"],
  hellboy: ["hellboy"],
  "king-arthur": ["king-arthur", "king-arthur-2"],
  medusa: ["medusa", "medusa-2"],
  raphael: ["raphael"],
  raptors: ["raptors"],
  "robin-hood": ["robin-hood"],
  "sherlock-holmes": ["sherlock-holmes"],
  sinbad: ["sinbad"],
  "spider-man": ["spider-man"],
  titania: ["titania"],
};

const hash = (text) =>
  [...String(text)].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) | 0, 7);

export const heroArt = (heroId, seed = "") => {
  const list = arts[heroId];
  if (!list) return "";
  const key = list[Math.abs(hash(seed)) % list.length];
  return `images/rogue/art/${key}.webp`;
};
