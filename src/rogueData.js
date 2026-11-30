export const ROWS = 11;
export const BASE_DECK = 10;
export const MIN_DECK = 8;
export const HERO_CHOICES = 3;
export const REWARD_CHOICES = 3;
export const PACK_COUNT = 3;
export const PACK_SIZE = 3;
export const START_GOLD = 50;
export const GOLD_BONUS = 1.25;
export const bonusGold = (n) => (n > 0 ? Math.round(n * GOLD_BONUS) : n);
export const BATTLE_GOLD = { fight: 14, elite: 62, boss: 100 };

export const levels = [
  {
    id: 1,
    boss: "agent-venom",
    accent: "#ff4d8d",
    glow: "rgba(255, 77, 141, 0.22)",
    name: { en: "Road to the Lab", ua: "Шлях до лабораторії" },
    text: {
      en: "Streets, then a skyscraper roof, then the lab doors. All of it already covered in black.",
      ua: "Вулиці, потім дах хмарочоса, потім двері лабораторії. Усе вже вкрите чорним.",
    },
  },
  {
    id: 2,
    boss: "deadman-danny",
    accent: "#ff9a2e",
    glow: "rgba(255, 154, 46, 0.22)",
    name: { en: "Burning Airbase", ua: "Палаюча авіабаза" },
    text: {
      en: "The gate, the hangars, and finally the base itself, burning.",
      ua: "Вхід, ангари і нарешті сама база, що палає.",
    },
  },
];

export const nodeTypes = {
  fight: { icon: "crossedSwords", metal: "bronze", color: "#d9843f" },
  elite: { icon: "hornedSkull", metal: "ruby", color: "#ff5252" },
  mystery: { icon: "uncertainty", metal: "silver", color: "#b9a7ff" },
  rest: { icon: "campfire", metal: "bronze", color: "#ff9f43" },
  shop: { icon: "coins", metal: "gold", color: "#f6c945" },
  boss: { icon: "crownedSkull", metal: "gold", color: "#ff4d6d" },
};

export const themes = [
  {
    id: "damage",
    test: (card) =>
      /deal[s]? \d+ damage|lose[s]? \d+ health/i.test(card.text.en),
    icon: "swordWound",
    colors: ["#ff5f6d", "#ffc371"],
    name: { en: "Pings", ua: "Пінг" },
  },
  {
    id: "draw",
    test: (card) => /draw (\d+|a|until)|draw .* card/i.test(card.text.en),
    icon: "cardDraw",
    colors: ["#43cea2", "#185a9d"],
    name: { en: "Card draw", ua: "Добір карт" },
  },
  {
    id: "heal",
    test: (card) => /recover|heal/i.test(card.text.en),
    icon: "heartPlus",
    colors: ["#56ab2f", "#a8e063"],
    name: { en: "Recovery", ua: "Відновлення" },
  },
  {
    id: "move",
    test: (card) => /\bmove\b|\bplace\b|swap|push/i.test(card.text.en),
    icon: "footsteps",
    colors: ["#2193b0", "#6dd5ed"],
    name: { en: "Movement", ua: "Рух" },
  },
  {
    id: "control",
    test: (card) => /cancel|ignore|prevent|immune/i.test(card.text.en),
    icon: "padlock",
    colors: ["#7f7fd5", "#86a8e7"],
    name: { en: "Control", ua: "Контроль" },
  },
  {
    id: "intel",
    test: (card) => /discard|reveal|look at/i.test(card.text.en),
    icon: "crystalBall",
    colors: ["#b24592", "#f15f79"],
    name: { en: "Intel", ua: "Розвідка" },
  },
  {
    id: "power",
    test: (card) => (card.boost ?? 0) >= 3,
    icon: "boltSpellCast",
    colors: ["#f7971e", "#ffd200"],
    name: { en: "Boosts", ua: "Бусти" },
  },
  {
    id: "tempo",
    test: (card) => /gain 1 (free )?action|free action/i.test(card.text.en),
    icon: "hourglass",
    colors: ["#00c6ff", "#0072ff"],
    name: { en: "Tempo", ua: "Темп" },
  },
  {
    id: "fortress",
    test: (card) => card.type === "defense" || card.type === "versatile",
    icon: "castle",
    colors: ["#606c88", "#3f4c6b"],
    name: { en: "Fortress", ua: "Фортеця" },
  },
  {
    id: "strikes",
    test: (card) =>
      (card.type === "attack" || card.type === "versatile") &&
      (card.value ?? 0) >= 4,
    icon: "muscleUp",
    colors: ["#e52d27", "#b31217"],
    name: { en: "Heavy strikes", ua: "Сильні удари" },
  },
  {
    id: "bulwark",
    test: (card) => card.type === "defense",
    icon: "rock",
    colors: ["#2b5876", "#4e4376"],
    name: { en: "Full defense", ua: "Повна оборона" },
  },
  {
    id: "schemes",
    test: (card) => card.type === "scheme",
    icon: "scrollUnfurled",
    colors: ["#8e2de2", "#4a00e0"],
    name: { en: "Schemes", ua: "Схеми" },
  },
  {
    id: "attackers",
    test: (card) => card.type === "attack",
    icon: "crossedSwords",
    colors: ["#f857a6", "#ff5858"],
    name: { en: "Pure attacks", ua: "Чисті атаки" },
  },
  {
    id: "flex",
    test: (card) => card.type === "versatile",
    icon: "scales",
    colors: ["#b993d6", "#8ca6db"],
    name: { en: "Versatile", ua: "Універсали" },
  },
  {
    id: "sidekicks",
    test: (card) => card.kind === "sidekick",
    icon: "shakingHands",
    colors: ["#11998e", "#38ef7d"],
    name: { en: "Sidekick cards", ua: "Карти помічників" },
  },
  {
    id: "sabotage",
    test: (card) =>
      /(opponent|opposing player).{0,40}discard|discard.{0,30}(opponent|opposing)/i.test(
        card.text.en,
      ),
    icon: "robberHand",
    colors: ["#cb2d3e", "#ef473a"],
    name: { en: "Sabotage", ua: "Диверсії" },
  },
  {
    id: "rush",
    test: (card) => /^immediately/i.test(card.text.en),
    icon: "ninjaMask",
    colors: ["#373b44", "#4286f4"],
    name: { en: "Ambush", ua: "Засідка" },
  },
  {
    id: "clash",
    test: (card) => /during combat/i.test(card.text.en),
    icon: "rollingDices",
    colors: ["#fc4a1a", "#f7b733"],
    name: { en: "Clash tricks", ua: "Бойові трюки" },
  },
  {
    id: "victors",
    test: (card) => /if you (already )?(won|win)\b/i.test(card.text.en),
    icon: "trophy",
    colors: ["#f7971e", "#ffd200"],
    name: { en: "Winners", ua: "Переможці" },
  },
  {
    id: "losers",
    test: (card) => /if you (lost|lose)\b/i.test(card.text.en),
    icon: "skullCrossedBones",
    colors: ["#434343", "#8e0e00"],
    name: { en: "Sore losers", ua: "Погані програвші" },
  },
  {
    id: "cancel",
    test: (card) => /cancel/i.test(card.text.en),
    icon: "padlock",
    colors: ["#4b6cb7", "#182848"],
    name: { en: "Cancel", ua: "Скасування" },
  },
  {
    id: "shove",
    test: (card) =>
      /(move|push|place|swap)[^.]{0,50}(opposing|opponent|enemy)/i.test(
        card.text.en,
      ),
    icon: "punch",
    colors: ["#ff512f", "#dd2476"],
    name: { en: "Shove", ua: "Відштовхування" },
  },
  {
    id: "cheap",
    test: (card) =>
      card.type !== "scheme" &&
      card.value !== undefined &&
      card.value !== null &&
      card.value <= 2,
    icon: "twoCoins",
    colors: ["#56ab2f", "#a8e063"],
    name: { en: "Cheap tricks", ua: "Дешеві трюки" },
  },
  {
    id: "freeActions",
    test: (card) =>
      /gain (1|an|\d) (free )?actions?|free attack/i.test(card.text.en),
    icon: "hourglass",
    colors: ["#00c6ff", "#0072ff"],
    name: { en: "Extra actions", ua: "Додаткові дії" },
  },
];

export const cardPrice = (card) =>
  20 + (card.value ?? 3) * 5 + (card.boost ?? 0) * 3;

export const REROLL_PRICE = 15;
export const SUPPLIES_GOLD = 35;
export const DICE_PRICE = 25;

export { events, heroEvents } from "./rogueEvents.js";
