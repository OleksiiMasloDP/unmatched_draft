export const UA_ICONS = {
  willow: {
    src: "images/cards/Willow/love_loss.webp",
    box: [23, 269, 52, 298],
    size: 2.42,
    lead: true,
    tint: "rgb(196,92,80)",
  },
  butterfly: {
    src: "images/cards/MuhammadAli/rope_a_dope.webp",
    box: [24, 259, 55, 287],
    size: 2.42,
    lead: true,
    tint: "rgb(191,221,228)",
  },
  star: {
    src: "images/cards/Winter Soldier/bionic_arm.webp",
    box: [39, 462, 73, 496],
    inline: 1.2,
    size: 1.84,
    lead: true,
    tint: "rgb(184,188,192)",
  },
  wolf: {
    src: "images/cards/Little Red/never_leave_the_path.webp",
    box: [24, 258, 41, 275],
    size: 1.49,
    lead: true,
  },
  knife: {
    src: "images/cards/Little Red/never_leave_the_path.webp",
    box: [25, 277, 42, 298],
    size: 1.72,
    lead: true,
  },
  rose: {
    src: "images/cards/Little Red/never_leave_the_path.webp",
    box: [24, 306, 41, 324],
    size: 1.55,
    lead: true,
  },
  source: {
    src: "images/cards/Ciri/zireael.webp",
    box: [23, 248, 48, 273],
    size: 2.13,
    lead: true,
    number: 3,
    keyAbove: true,
    inline: 1.3,
  },
  check: {
    src: "images/cards/BlackWidow/the_madripoor_sanction.webp",
    box: [24, 285, 41, 301],
    size: 1.5,
    lead: true,
  },
  doubloon: {
    src: "images/cards/Blackbeard/give_no_quarter.webp",
    box: [95, 489, 121, 513],
    size: 1.15,
    paraTint: "rgb(236,232,160)",
  },
  die: {
    src: "images/cards/Krang/iq.webp",
    box: [120, 611, 151, 643],
    size: 1.1,
  },
};

export const ICON_TOKENS = [
  [/\[(?:Dark Willow|Dark Віллоу|Темна Віллоу)\]/g, "willow"],
  [/\[(?:Butterfly|Метелик)\]/g, "butterfly"],
  [/RED ROOM/g, "star"],
  [/\[(?:Wolf|Вовк)\]/g, "wolf"],
  [/\[(?:Knife|Ніж)\]/g, "knife"],
  [/\[(?:Rose|Троянда)\]/g, "rose"],
  [/\[(?:Source|Джерело)(?: (\d+))?\]/g, "source"],
  [/\[(?:Check|Галочка)\]/g, "check"],
  [/🪙/g, "doubloon"],
  [/🎲/g, "die"],
];

export const DROP_TOKENS = [/\s*\[(?:Destiny|Доля)\]\s*/g];

export function prepIcons(text) {
  return String(text || "")
    .replace(/(^|\s)карт([уи]?) Джерела/g, "$1[Джерело] карт$2")
    .replace(/^(\s*Місія:[^.\n]*\.)\s+(?!\[)/, "$1\n[Check] ");
}
