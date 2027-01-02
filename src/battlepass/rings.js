import { sideDefs } from "./rings2.js";

const t = (ua, en) => ({ ua, en });

const shader = (id, name, label, rarity, style, c) => ({
  id,
  kind: "shader",
  name,
  label,
  rarity,
  style,
  c,
});
const model = (id, name, label, rarity, style, params = {}, extra = {}) => ({
  id,
  kind: "model",
  name,
  label,
  rarity,
  style,
  params,
  ...extra,
});

export const ringStyles = {
  fire: t("Вогонь", "Fire"),
  energy: t("Енергія", "Energy"),
  magic: t("Магія", "Magic"),
  metal: t("Метал", "Metal"),
  stone: t("Камінь", "Stone"),
  nature: t("Природа", "Nature"),
  jewel: t("Коштовності", "Jewels"),
  game: t("Настолка", "Tabletop"),
};

export const rings = [
  shader("fire", "fire", t("Полум'я", "Flame"), "legendary", "fire", [
    "#730500",
    "#ff5a00",
    "#ffe673",
  ]),
  shader("soulfire", "fire", t("Вогонь душ", "Soulfire"), "legendary", "fire", [
    "#001a66",
    "#1a8cff",
    "#d9f7ff",
  ]),
  shader(
    "cursedfire",
    "fire",
    t("Проклятий вогонь", "Cursed fire"),
    "epic",
    "fire",
    ["#062600", "#3cd400", "#e6ff9a"],
  ),
  shader(
    "voidfire",
    "fire",
    t("Полум'я безодні", "Void flame"),
    "epic",
    "fire",
    ["#1a0033", "#a01aff", "#ffc2ff"],
  ),
  shader("plasma", "plasma", t("Плазма", "Plasma"), "epic", "energy", [
    [0, 2.1, 4.2],
    "#ffffff",
    [0, 0, 0],
  ]),
  shader(
    "redlightning",
    "lightning",
    t("Червона блискавка", "Red lightning"),
    "epic",
    "energy",
    ["#2a0505", "#ff4d4d", "#fff0f0"],
  ),
  shader("runes", "runes", t("Коло рун", "Rune circle"), "legendary", "magic", [
    "#ffb52e",
    "#fff2c2",
    "#ffcf66",
  ]),
  shader(
    "arcane",
    "runes",
    t("Таємне коло", "Arcane circle"),
    "epic",
    "magic",
    ["#6a3bff", "#d9ccff", "#8a5cff"],
  ),
  shader(
    "frostrunes",
    "runes",
    t("Крижані руни", "Frost runes"),
    "epic",
    "magic",
    ["#2bb8ff", "#e6f9ff", "#7fdcff"],
  ),
  model("chain", "chain", t("Сталевий ланцюг", "Steel chain"), "rare", "metal"),
  model(
    "goldchain",
    "chain",
    t("Золотий ланцюг", "Gold chain"),
    "epic",
    "metal",
    { color: 0xf2c35b, roughness: 0.22 },
  ),
  model("marble", "marble", t("Мармур", "Marble"), "rare", "stone"),
];

export const ringDefs = {
  ...Object.fromEntries(rings.map((ring) => [ring.id, ring])),
  ...sideDefs,
};
