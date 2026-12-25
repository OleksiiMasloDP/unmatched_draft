const t = (ua, en) => ({ ua, en });

export const rings = [
  {
    id: "laurel",
    kind: "model",
    name: "laurel",
    label: t("Золотий лавр", "Golden laurel"),
    rarity: "epic",
  },
  {
    id: "regal",
    kind: "model",
    name: "regal",
    label: t("Королівська оправа", "Royal setting"),
    rarity: "legendary",
  },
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
    id: "braid",
    kind: "model",
    name: "braid",
    label: t("Тройна коса", "Triple braid"),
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
    id: "thorns",
    kind: "model",
    name: "thorns",
    label: t("Терни й троянди", "Thorns and roses"),
    rarity: "epic",
  },
  {
    id: "scales",
    kind: "model",
    name: "scales",
    label: t("Луска дракона", "Dragon scales"),
    rarity: "epic",
  },
  {
    id: "obsidian",
    kind: "model",
    name: "obsidian",
    label: t("Обсидіан", "Obsidian"),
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
    id: "wood",
    kind: "model",
    name: "wood",
    label: t("Дуб і залізо", "Oak and iron"),
    rarity: "common",
  },
  {
    id: "sun",
    kind: "model",
    name: "sun",
    label: t("Сонце", "Sunburst"),
    rarity: "epic",
  },
  {
    id: "frost",
    kind: "model",
    name: "frost",
    label: t("Крига", "Frost"),
    rarity: "rare",
  },
];

export const ringDefs = Object.fromEntries(
  rings.map((ring) => [ring.id, ring]),
);
