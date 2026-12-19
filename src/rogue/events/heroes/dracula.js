import { both, out, nothing } from "../helpers.js";

export const draculaEvents = [
  {
    id: "dracula_crypt",
    hero: "dracula",
    icon: "candleFlame",
    tint: "#8d1f33",
    weight: 1,
    title: both("The crypt of mirrors", "Склеп дзеркал"),
    text: both(
      "Every wall of the crypt is a mirror, and none shows your reflection. A pale figure stands among them, very pleased to have company.",
      "Усі стіни склепу — дзеркала, і жодне не відбиває тебе. Серед них стоїть блідий чоловік, дуже радий товариству.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both("Study the mirrors", "Роздивитися дзеркала"),
        outcomes: [
          out(
            2,
            "You find the one mirror that is only a window. Behind it lies a forgotten cache.",
            "Ти знаходиш єдине дзеркало, що насправді вікно. За ним лежить забутий схрон.",
            { gold: 45 },
          ),
          out(
            2,
            "A reflection that is not yours reaches out and takes something from your pocket.",
            "Відображення, яке не твоє, простягає руку й забирає щось із твоєї кишені.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "pentacle",
        label: both("Shatter one on purpose", "Розбити одне навмисно"),
        outcomes: [
          out(
            2,
            "The shards whisper a lesson as they fall. You leave knowing a trick you did not know before.",
            "Уламки шепочуть урок, поки падають. Ти йдеш, знаючи прийом, якого не знав.",
            { card: "ally" },
          ),
          out(
            2,
            "Seven years of bad luck arrive in about seven seconds.",
            "Сім років нещастя приходять приблизно за сім секунд.",
            { foe: 1 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Accept his hospitality", "Прийняти його гостинність"),
        outcomes: [
          out(
            3,
            "He pours something dark into a very old glass. You wake up stronger, but something of yours stayed in that glass.",
            "Він наливає щось темне в дуже старий келих. Ти прокидаєшся сильнішим, але щось твоє лишилося в тому келиху.",
            { lose: true, maxHp: 4 },
          ),
          out(
            1,
            "The glass is empty, and so, afterwards, is your purse.",
            "Келих порожній, і після цього твій гаманець теж.",
            { gold: -30 },
          ),
        ],
      },
    ],
  },
  {
    id: "dracula_feast",
    hero: "dracula",
    icon: "bread",
    tint: "#a3253a",
    weight: 1,
    title: both("A very pale dinner", "Дуже бліда вечеря"),
    text: both(
      "A long table is laid in a ruined hall. The wine is thick and red, and the host at the head does not seem to eat. A place is set for you, though you were not expected.",
      "У зруйнованій залі накрито довгий стіл. Вино густе й червоне, а господар на чолі столу, схоже, нічого не їсть. Для тебе поставлено прилад, хоча на тебе не чекали.",
    ),
    choices: [
      {
        icon: "candleFlame",
        label: both("Sit down at the table", "Сісти за стіл"),
        outcomes: [
          out(
            3,
            "The company is disturbingly charming. You leave at dawn, paler and harder to kill.",
            "Товариство тривожно чарівне. На світанку ти йдеш блідішим, і вбити тебе тепер важче.",
            { maxHp: 3 },
          ),
          out(
            1,
            "You wake up in a corridor with a headache and a lighter purse.",
            "Ти прокидаєшся в коридорі з головним болем і легшим гаманцем.",
            { gold: -20, health: -2 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Trade stories", "Помінятися історіями"),
        outcomes: [
          out(
            2,
            "He has seen four centuries of fights and shares one move with a shrug.",
            "Він бачив чотири століття боїв і знизує плечима, ділячись одним прийомом.",
            { card: "ally" },
          ),
          out(
            2,
            "He finds your story dull and pays you to stop.",
            "Він вважає твою історію нудною й платить, щоб ти замовк.",
            { gold: 30 },
          ),
        ],
      },
      {
        icon: "hornedSkull",
        label: both("Refuse the invitation", "Відмовитися"),
        outcomes: [
          out(
            2,
            "The doors close behind you. In the courtyard lies a coin purse someone dropped in a hurry.",
            "Двері зачиняються за тобою. У дворі лежить гаманець, який хтось упустив у поспіху.",
            { gold: 25 },
          ),
          out(
            2,
            "The figure is offended. By midnight everyone on your road has heard about it.",
            "Постать ображається. До півночі про це знає кожен на твоєму шляху.",
            { foe: 1 },
          ),
        ],
      },
    ],
  },
];
