import { both, out, leave } from "../helpers.js";

export const ciriEvents = [
  {
    id: "ciri_unicorn",
    hero: "ciri",
    icon: "horseHead",
    tint: "#5ab0b0",
    weight: 1,
    title: both("The white unicorn", "Білий єдиноріг"),
    text: both(
      "On a moonlit hill a white unicorn rears up, its horn shining like a star. It looks at you as if it has been waiting for a long time, and as if it is not sure you are the one.",
      "На залитому місячним світлом пагорбі здіймається білий єдиноріг, його ріг сяє, як зоря. Він дивиться на тебе так, ніби давно чекав, і ніби не впевнений, що чекав саме тебе.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Approach slowly", "Повільно підійти"),
        outcomes: [
          out(
            3,
            "It lowers its head and lets you touch its mane. From now on, it follows you.",
            "Він схиляє голову й дозволяє торкнутися гриви. Відтепер він іде за тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "It was not you. The hooves make that very clear.",
            "Чекав він не тебе. Копита пояснюють це дуже ясно.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Rest in its light", "Відпочити в його світлі"),
        outcomes: [
          out(
            3,
            "The light washes your wounds away.",
            "Світло змиває твої рани.",
            { health: 7 },
          ),
          out(
            2,
            "You fall asleep. When you wake, your purse is lighter.",
            "Ти засинаєш. Коли прокидаєшся, гаманець легший.",
            { gold: -20 },
          ),
        ],
      },
      leave(
        "You bow and leave it in peace.",
        "Ти вклоняєшся й лишаєш його в спокої.",
      ),
    ],
  },
  {
    id: "ciri_goblet",
    hero: "ciri",
    icon: "hourglass",
    tint: "#3aa08a",
    weight: 1,
    title: both("The goblet of time", "Келих часу"),
    text: both(
      "A woman with white hair and a scar across her cheek holds a glowing goblet. Inside it a tiny figure walks backward through time. She offers you a sip.",
      "Жінка з білим волоссям і шрамом на щоці тримає світний келих. Усередині крихітна постать іде назад у часі. Вона пропонує тобі ковток.",
    ),
    choices: [
      {
        icon: "waterDrop",
        label: both("Drink", "Випити"),
        outcomes: [
          out(
            3,
            "For a moment you see your past mistakes, and you learn from them.",
            "На мить ти бачиш свої минулі помилки й робиш із них висновки.",
            { card: "own" },
          ),
          out(
            2,
            "Time pulls at you from both sides. It hurts.",
            "Час тягне тебе з обох боків. Це боляче.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Ask for gold instead", "Попросити натомість золота"),
        outcomes: [
          out(
            3,
            "She laughs and tosses you a coin from another century. Collectors pay well.",
            "Вона сміється й кидає тобі монету з іншого століття. Колекціонери платять добре.",
            { gold: 40 },
          ),
          out(
            2,
            "She frowns and vanishes, and a cold wind takes your breath away.",
            "Вона хмуриться й зникає, а холодний вітер перехоплює подих.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "Some cups are better left full.",
        "Деякі келихи краще лишити повними.",
      ),
    ],
  },
  {
    id: "ciri_sword",
    hero: "ciri",
    icon: "boltSpellCast",
    tint: "#4ab0c9",
    weight: 1,
    title: both("The sword in the storm", "Меч у грозі"),
    text: both(
      "On a rocky shore a sword stands in the ground, and lightning keeps striking it. The runes on the blade glow brighter with every bolt.",
      "На скелястому березі в землі стоїть меч, і блискавки раз у раз б'ють у нього. Руни на клинку сяють яскравіше з кожним ударом.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Grab the sword", "Схопити меч"),
        outcomes: [
          out(
            3,
            "The storm calms down. The power in the blade is yours now.",
            "Гроза вщухає. Сила клинка тепер твоя.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "The next bolt finds you first.",
            "Наступна блискавка знаходить тебе першою.",
            { health: -8 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Wait for the storm to pass", "Перечекати грозу"),
        outcomes: [
          out(
            3,
            "When the sky clears, the sword is gone, but the sand is full of melted silver.",
            "Коли небо проясніло, меча вже нема, але пісок повний розплавленого срібла.",
            { gold: 30 },
          ),
          out(
            2,
            "You wait in the cold rain all night.",
            "Ти чекаєш під холодним дощем усю ніч.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You keep your distance from the lightning.",
        "Ти тримаєшся подалі від блискавок.",
      ),
    ],
  },
];
