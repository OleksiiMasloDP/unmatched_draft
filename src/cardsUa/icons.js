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
    keyDark: true,
    size: 1.95,
    lead: true,
  },
  knife: {
    src: "images/cards/Little Red/never_leave_the_path.webp",
    box: [25, 277, 42, 298],
    keyDark: true,
    size: 2.25,
    lead: true,
  },
  rose: {
    src: "images/cards/Little Red/what_large_hands_you_have.webp",
    box: [23, 289, 41, 306],
    keyDark: true,
    size: 2.05,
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
  hand: {
    src: "images/cards/Elektra/intercept.webp",
    box: [24, 259, 48, 287],
    size: 2.3,
    lead: true,
    tint: "rgb(226,92,66)",
  },
  ruse: {
    src: "images/cards/GeorgeWashington/agent_711.webp",
    box: [22, 259, 41, 275],
    size: 1.6,
    lead: true,
    tint: "rgb(168,206,236)",
  },
  quill: {
    src: "images/cards/Shakespeare/horror.webp",
    box: [19, 284, 41, 316],
    size: 2.4,
    lead: true,
    tint: "rgb(118,206,236)",
  },
  coil: {
    src: "images/cards/Nikola Tesla/7_hertz.webp",
    box: [28, 281, 35, 296],
    size: 1.25,
  },
  coils: {
    src: "images/cards/Nikola Tesla/7_hertz.webp",
    box: [23, 301, 38, 316],
    size: 1.25,
  },
  flame: {
    src: "images/cards/LizSherman/searing_clarity.webp",
    box: [19, 221, 42, 249],
    size: 1,
    keyDark: true,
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
  [/\[(?:Hand|Рука)\]/g, "hand"],
  [/\[(?:Ruse|Хитрість)\]/g, "ruse"],
  [/\[(?:Quill|Перо)\]/g, "quill"],
  [/\[(?:Coil|Котушка)\]/g, "coil"],
  [/\[(?:Coils|Котушки)\]/g, "coils"],
  [/\[(?:Blazing|Палаюча)\]/g, "flame"],
];

export const DROP_TOKENS = [/\s*\[(?:Destiny|Доля)\]\s*/g];

export function prepIcons(text) {
  return String(text || "")
    .replace(/(^|\s)карт([уи]?) Джерела/g, "$1[Джерело] карт$2")
    .replace(/^(\s*Місія:[^.\n]*\.)\s+(?!\[)/, "$1\n[Check] ")
    .replace(/^\s*Палаюча\.\s*/, "[Палаюча] ")
    .replace(/Воскресла:\s*/g, "[Рука] ")
    .replace(/Хитрість\s*[—–:-]\s*/g, "[Хитрість] ")
    .replace(/Рядок:\s*/g, "[Перо] ")
    .replace(/\s*1 котушка\s*[—–-]\s*/g, "\n[Котушка] - ")
    .replace(/\s*2 котушки\s*[—–-]\s*/g, "\n[Котушки] - ");
}
