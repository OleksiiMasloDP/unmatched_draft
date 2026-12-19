import { both, out } from "../helpers.js";

export const lokiEvents = [
  {
    id: "lk_bet",
    hero: "loki",
    icon: "rollingDices",
    tint: "#3a7a4a",
    weight: 1,
    title: both("The trickster's wager", "Парі ошуканця"),
    text: both(
      "A pale stranger in a green cloak sits on a fallen statue and shuffles cards with impossibly long fingers. He offers you a bet. You get the feeling he never loses, but also that he likes to be surprised.",
      "Блідий незнайомець у зеленому плащі сидить на поваленій статуї й тасує карти неймовірно довгими пальцями. Він пропонує парі. Здається, він ніколи не програє, але любить, коли його дивують.",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both("Accept the bet", "Прийняти парі"),
        outcomes: [
          out(
            3,
            "You win, somehow. He laughs and pays in shining gold.",
            "Ти якось виграєш. Він сміється й платить блискучим золотом.",
            { gold: 55 },
          ),
          out(
            2,
            "You lose, of course. The price is paid in blood.",
            "Звісно, ти програєш. Ціна сплачується кров'ю.",
            { maxHp: -2 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Cheat first", "Схитрувати першим"),
        outcomes: [
          out(
            3,
            "He is delighted and teaches you one of his tricks.",
            "Він у захваті й навчає тебе одного зі своїх трюків.",
            { card: "own" },
          ),
          out(
            2,
            "He catches you and turns your gold into leaves.",
            "Він ловить тебе й перетворює твоє золото на листя.",
            { gold: -20, health: -3 },
          ),
        ],
      },
      {
        icon: "openBook",
        label: both("Ask him for a story", "Попросити історію"),
        outcomes: [
          out(
            3,
            "His tale of a burning world gives you hope that yours will last.",
            "Його оповідь про палаючий світ дає тобі надію, що твій устоїть.",
            { first: "p1" },
          ),
          out(
            2,
            "The story is a lie, and so is the road he points you to.",
            "Історія — брехня, як і дорога, яку він тобі показує.",
            { health: -5, gold: 15 },
          ),
        ],
      },
    ],
  },
  {
    id: "lk_fire",
    hero: "loki",
    icon: "torch",
    tint: "#c83a1a",
    weight: 1,
    title: both("The burning hall", "Палаюча зала"),
    text: both(
      "A great hall burns on the horizon, and a laughing figure dances on its roof. Gold melts from the beams and runs down the walls like honey.",
      "На обрії горить велика зала, а на її даху танцює постать, що регоче. Золото плавиться на сволоках і стікає стінами, наче мед.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Gather the molten gold", "Зібрати розтоплене золото"),
        outcomes: [
          out(
            3,
            "You collect a fortune before the roof falls.",
            "Ти збираєш статок до того, як обвалюється дах.",
            { gold: 50, health: -2 },
          ),
          out(2, "The gold is still hot.", "Золото ще гаряче.", {
            health: -7,
            gold: 20,
          }),
        ],
      },
      {
        icon: "torch",
        label: both("Go into the smoke", "Увійти в дим"),
        outcomes: [
          out(
            3,
            "A grateful warrior swears to follow you.",
            "Вдячний воїн присягає йти за тобою.",
            { card: "ally" },
          ),
          out(2, "The smoke takes its toll.", "Дим бере своє.", { health: -4 }),
        ],
      },
      {
        icon: "punch",
        label: both(
          "Climb up and stop the dancer",
          "Вилізти й зупинити танцюриста",
        ),
        outcomes: [
          out(
            3,
            "He vanishes in a puff of smoke, leaving a strange card behind.",
            "Він зникає в клубі диму, лишивши дивну карту.",
            { card: "own" },
          ),
          out(
            2,
            "He pushes you off the roof, laughing.",
            "Він зі сміхом зіштовхує тебе з даху.",
            { health: -6 },
          ),
        ],
      },
    ],
  },
  {
    id: "lk_horse",
    hero: "loki",
    icon: "horseHead",
    tint: "#5a4a2a",
    weight: 1,
    title: both("The spotted mare", "Плямиста кобила"),
    text: both(
      "In a misty forest, a creature that is half man and half spotted horse glows with a golden halo. It beckons you away from the road with a sly smile.",
      "У туманному лісі сяє золотим німбом істота — наполовину людина, наполовину плямистий кінь. Із хитрою усмішкою вона кличе тебе геть із дороги.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Follow it", "Піти за нею"),
        outcomes: [
          out(
            3,
            "It leads you to a builder's camp full of tools and coin.",
            "Вона приводить тебе до табору будівельника, повного інструментів і монет.",
            { gold: 45 },
          ),
          out(
            2,
            "It leads you in circles until you collapse.",
            "Вона водить тебе колами, доки ти не падаєш.",
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Look through the illusion", "Розгледіти ілюзію"),
        outcomes: [
          out(
            3,
            "You see the trick for what it is and learn how it is done.",
            "Ти бачиш трюк наскрізь і розумієш, як він працює.",
            { card: "own" },
          ),
          out(
            2,
            "The illusion looks back and gives you a headache for days.",
            "Ілюзія дивиться у відповідь, і голова болить кілька днів.",
            { health: -4, gold: 10 },
          ),
        ],
      },
      {
        icon: "sun",
        label: both(
          "Walk in its light until morning",
          "Іти в його світлі до ранку",
        ),
        outcomes: [
          out(
            3,
            "The halo warms you like a summer sun.",
            "Німб гріє тебе, як літнє сонце.",
            { maxHp: 3 },
          ),
          out(
            2,
            "You fall asleep and wake up with empty pockets.",
            "Ти засинаєш і прокидаєшся з порожніми кишенями.",
            { gold: -15, health: 2 },
          ),
        ],
      },
    ],
  },
];
