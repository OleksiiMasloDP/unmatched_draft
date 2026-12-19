export const ARCHETYPES = Object.freeze({
  FATIGUE: "fatigue",
  CONTROL: "control",
  HEAVY: "heavy",
  COMBO: "combo",
  BURST: "burst",
  FULL_SEND: "fullSend",
});

const GROUPS = {
  fatigue: [
    "elektra",
    "daredevil",
    "doctor-strange",
    "winter-soldier",
    "sherlock-holmes",
  ],
  control: [
    "medusa",
    "robert-muldoon",
    "eredin",
    "sun-wukong",
    "yennenga",
    "ancient-leshen",
    "golden-bat",
    "black-widow",
    "she-hulk",
    "dr-jill-trent",
    "dr-sattler",
  ],
  heavy: [
    "achilles",
    "alice",
    "annie-christmas",
    "hellboy",
    "hamlet",
    "john-henry",
    "ms-marvel",
    "luke-cage",
    "spider-man",
  ],
  combo: ["raptors", "bullseye", "michelangelo", "wayward-sisters"],
  burst: ["nikola-tesla", "shakespeare"],
  fullSend: [
    "chupacabra",
    "black-panther",
    "sinbad",
    "robin-hood",
    "wyatt-earp",
    "rosie-the-riveter",
  ],
};

const byHero = Object.fromEntries(
  Object.entries(GROUPS).flatMap(([kind, ids]) => ids.map((id) => [id, kind])),
);

export const archetypeOf = (heroId) => byHero[heroId] || null;

const WEIGHT_SCALE = {
  fatigue: { deck: 2, fatigue: 1.5, fatiguePass: 1.3 },
  control: { hp: 1.1, noDefense: 1.3 },
  heavy: { beatGuard: 1.5, noDefense: 1.2 },
  burst: { card: 1.15 },
  fullSend: { reach: 1.3 },
};

export const archetypeWeight = (kind, name) => WEIGHT_SCALE[kind]?.[name] ?? 1;

const LATE_DECK = 8;

const RULES = {
  fatigue: (s) => ({
    attack: s.hand >= 6 ? 0.6 : -0.4,
    scheme: 0.4,
    maneuver: s.deck < s.foeDeck ? -0.4 : 0,
  }),
  control: (s) => ({
    attack: s.defenders < 2 && s.foeHand > 2 ? -0.5 : 0,
    floor: s.deck <= LATE_DECK ? 0 : 1,
  }),
  heavy: (s) => ({
    attack: (s.beats ? 0.6 : -0.3) + (s.deck <= LATE_DECK ? 0.4 : 0),
  }),
  combo: (s) =>
    s.fuel >= 1 && s.attackers >= 2
      ? { attack: 0.5, scheme: 0.4 }
      : s.hand <= 2
        ? { maneuver: 0.6 }
        : {},
  burst: (s) =>
    s.fuel >= 2 && s.attackers >= 2
      ? { attack: 0.6, scheme: 0.6 }
      : { attack: -0.4, maneuver: 0.4, floor: 1 },
  fullSend: (s) =>
    s.foeHand <= 3 ? { attack: s.defenders >= 1 ? 0.6 : 0 } : {},
};

export const archetypeLean = (kind, state) => ({
  attack: 0,
  scheme: 0,
  maneuver: 0,
  floor: 0,
  ...(RULES[kind]?.(state) || {}),
});
