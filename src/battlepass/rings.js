const t = (ua, en) => ({ ua, en });

export const rings = [
  {
    id: "fire",
    kind: "shader",
    name: "fire",
    label: t("Полум'я", "Flame"),
    rarity: "legendary",
  },
  {
    id: "plasma",
    kind: "shader",
    name: "plasma",
    label: t("Плазма", "Plasma"),
    rarity: "epic",
  },
  {
    id: "gears",
    kind: "model",
    name: "gears",
    label: t("Механізм", "Clockwork"),
    rarity: "legendary",
    avatar: 0.7,
  },
  {
    id: "thorns",
    kind: "model",
    name: "thorns",
    label: t("Терни й троянди", "Thorns and roses"),
    rarity: "epic",
  },
  {
    id: "geode",
    kind: "model",
    name: "geode",
    label: t("Аметистова жеода", "Amethyst geode"),
    rarity: "epic",
  },
  {
    id: "wheel",
    kind: "model",
    name: "wheel",
    label: t("Штурвал", "Ship's wheel"),
    rarity: "epic",
    avatar: 0.74,
  },
  {
    id: "ivy",
    kind: "model",
    name: "ivy",
    label: t("Плющ", "Ivy"),
    rarity: "rare",
  },
  {
    id: "marble",
    kind: "model",
    name: "marble",
    label: t("Мармур", "Marble"),
    rarity: "rare",
  },
  {
    id: "chain",
    kind: "model",
    name: "chain",
    label: t("Сталевий ланцюг", "Steel chain"),
    rarity: "rare",
  },
  {
    id: "barbed",
    kind: "model",
    name: "barbed",
    label: t("Колючий дріт", "Barbed wire"),
    rarity: "common",
  },
];

export const ringDefs = Object.fromEntries(
  rings.map((ring) => [ring.id, ring]),
);
