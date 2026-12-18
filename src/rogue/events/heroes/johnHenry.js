import { both, out } from "../helpers.js";

export const johnHenryEvents = [
  {
    id: "henry_tunnel",
    hero: "john-henry",
    icon: "rock",
    tint: "#c9773a",
    weight: 1,
    title: both("The unfinished tunnel", "Недобитий тунель"),
    text: both(
      "Rails run straight into a mountain and stop at a wall of stone. Hammers and drills lie where the crew dropped them. Deep in the rock, something still rings, steady as a heartbeat.",
      "Рейки біжать просто в гору й обриваються біля кам'яної стіни. Молоти й бури лежать там, де їх кинула бригада. Глибоко в скелі щось досі дзвенить, рівно, як серце.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Pick up a hammer and dig", "Взяти молот і копати"),
        outcomes: [
          out(
            3,
            "Swing by swing, the wall gives way. On the other side waits a crew that cheers you on and shares its strength.",
            "Удар за ударом стіна піддається. По той бік чекає бригада, що вітає тебе й ділиться силою.",
            { card: "ally" },
          ),
          out(
            2,
            "The roof cracks above you. You get out, but not in one piece.",
            "Склепіння тріскає над тобою. Ти вибираєшся, але не без втрат.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Search the abandoned camp", "Обшукати покинутий табір"),
        outcomes: [
          out(
            3,
            "A pay chest no one came back for.",
            "Скриня з платнею, по яку ніхто не повернувся.",
            { gold: 30 },
          ),
          out(
            2,
            "A loose rail slips and catches your leg.",
            "Незакріплена рейка зісковзує й зачіпає ногу.",
            { health: -3 },
          ),
        ],
      },
    ],
  },
  {
    id: "henry_water",
    hero: "john-henry",
    icon: "waterDrop",
    tint: "#3f8fc9",
    weight: 1,
    title: both("The water carrier", "Водонос"),
    text: both(
      "A tired worker with a towel on his shoulder offers you a jug of cold water. The sun is merciless, and the line still has miles to go.",
      "Втомлений робітник із рушником на плечі простягає тобі глечик холодної води. Сонце безжальне, а до кінця колії ще багато миль.",
    ),
    choices: [
      {
        icon: "waterDrop",
        label: both("Take the jug from his hands", "Узяти глек із його рук"),
        outcomes: [
          out(
            3,
            "Cold as a mountain spring. He nods at your blisters and shows you how to hold the hammer.",
            "Холодна, мов гірське джерело. Він киває на твої мозолі й показує, як тримати молот.",
            { card: "own" },
          ),
          out(
            2,
            "The jug was filled from a muddy ditch.",
            "Глечик набирали з каламутної канави.",
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Work the line beside him", "Попрацювати на колії поруч"),
        outcomes: [
          out(
            3,
            "By sunset you have learned his rhythm, and he teaches you a trick or two.",
            "До заходу сонця ти вже чуєш його ритм, і він навчає тебе кількох прийомів.",
            { card: "own", health: -2 },
          ),
          out(
            2,
            "The heat wins before the day ends.",
            "Спека перемагає ще до кінця дня.",
            { first: "p2" },
          ),
        ],
      },
    ],
  },
  {
    id: "henry_hammer",
    hero: "john-henry",
    icon: "punch",
    tint: "#d8582c",
    weight: 1,
    title: both("Man against machine", "Людина проти машини"),
    text: both(
      "A hissing steam drill stands beside a giant hammer driven halfway into the rock. A foreman offers a bet: beat the machine to the end of the line, and the purse is yours.",
      "Сичний паровий бур стоїть поруч із велетенським молотом, наполовину вбитим у скелю. Бригадир пропонує парі: випередиш машину до кінця колії, і гаманець твій.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Race the machine", "Позмагатися з машиною"),
        outcomes: [
          out(
            3,
            "Steel rings, steam screams, and the drill breaks first. The crowd will tell this story for years.",
            "Дзвенить сталь, кричить пара, і бур ламається першим. Натовп розповідатиме цю історію роками.",
            { gold: 30, card: "ally" },
          ),
          out(
            2,
            "You win by a hair, and your heart pays for it.",
            "Ти перемагаєш на волосину, і серце за це платить.",
            { maxHp: -2 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Sabotage the drill", "Зламати бур"),
        outcomes: [
          out(
            3,
            "A wrench in the gears. The foreman pays you to keep quiet.",
            "Ключ у шестерні. Бригадир платить, щоб ти мовчав.",
            { gold: 30 },
          ),
          out(
            2,
            "The boiler bursts in your face.",
            "Котел вибухає тобі в обличчя.",
            { health: -5 },
          ),
        ],
      },
    ],
  },
];
