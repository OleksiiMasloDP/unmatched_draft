import { both, out, leave } from "../helpers.js";

export const philippaEvents = [
  {
    id: "philippa_owl",
    hero: "philippa",
    icon: "crystalBall",
    tint: "#b07a3a",
    weight: 1,
    title: both("The grey owl", "Сіра сова"),
    text: both(
      "A grey owl lands on a branch above you and stares without blinking. Its eyes are far too clever for a bird. It tilts its head, as if waiting for you to make an offer.",
      "Сіра сова сідає на гілку над тобою й дивиться не кліпаючи. Її очі надто розумні як для птаха. Вона схиляє голову, наче чекає на твою пропозицію.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Offer it gold", "Запропонувати золото"),
        outcomes: [
          out(
            3,
            "The owl takes a coin in its beak and drops a sealed letter in return. Inside are plans that are worth much more.",
            "Сова бере монету дзьобом і натомість кидає запечатаний лист. Усередині плани, що варті значно більше.",
            { card: "own", gold: -20 },
          ),
          out(
            2,
            "The owl takes the gold and vanishes. You feel you have been used.",
            "Сова забирає золото й зникає. Тобі здається, що тебе використали.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "crossedSwords",
        label: both("Chase it away", "Прогнати її"),
        outcomes: [
          out(
            3,
            "It flies off with an offended hoot, dropping a pouch of coins.",
            "Вона відлітає з ображеним ухканням і впускає гаманець.",
            { gold: 30 },
          ),
          out(
            2,
            "The owl was not an owl. Lightning answers your rudeness.",
            "Сова не була совою. Блискавка відповідає на твою грубість.",
            { health: -6 },
          ),
        ],
      },
      leave(
        "You nod politely and keep walking. The owl watches you go.",
        "Ти чемно киваєш і йдеш далі. Сова проводжає тебе поглядом.",
      ),
    ],
  },
  {
    id: "philippa_spy",
    hero: "philippa",
    icon: "magnifyingGlass",
    tint: "#a8452e",
    weight: 1,
    title: both("The spymaster's offer", "Пропозиція начальника розвідки"),
    text: both(
      "In a back room of a tavern, a heavy man in a quilted coat waves you over. Hooded figures stand behind him. He knows your name, your road and your enemies, and he would like to know more.",
      "У задній кімнаті таверни огрядний чоловік у стьобаній куртці підкликає тебе. За ним стоять постаті в каптурах. Він знає твоє ім'я, твій шлях і твоїх ворогів, і хоче знати більше.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Trade secrets", "Обмінятися таємницями"),
        outcomes: [
          out(
            3,
            "A fair trade. One of his agents will walk with you for a while.",
            "Чесний обмін. Один із його агентів якийсь час іде з тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "He got more than he gave. Someone waits for you outside.",
            "Він отримав більше, ніж дав. Хтось чекає на тебе надворі.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Lie to him", "Збрехати йому"),
        outcomes: [
          out(
            3,
            "He believes you, or pretends to, and pays for the story.",
            "Він тобі вірить або вдає, що вірить, і платить за історію.",
            { gold: 40 },
          ),
          out(
            2,
            "He smiles. His men do not.",
            "Він усміхається. Його люди ні.",
            { health: -7 },
          ),
        ],
      },
      leave(
        "You say nothing and leave before the door closes behind you.",
        "Ти мовчиш і йдеш, перш ніж двері зачиняться за тобою.",
      ),
    ],
  },
  {
    id: "philippa_storm",
    hero: "philippa",
    icon: "boltSpellCast",
    tint: "#4a8ab0",
    weight: 1,
    title: both("The crypt in the storm", "Склеп під час грози"),
    text: both(
      "Lightning leaps from wall to wall in an old crypt. Bones rise and fall with every flash. In the middle stands a sorceress with her arms spread wide, and the storm obeys her.",
      "У старому склепі блискавки стрибають від стіни до стіни. Кістки здіймаються й падають із кожним спалахом. Посередині стоїть чарівниця з розкинутими руками, і гроза їй коряється.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Help her fight the dead", "Допомогти їй битися з мерцями"),
        outcomes: [
          out(
            3,
            "The last skeleton falls. She nods to you and leaves behind a spark of her power.",
            "Останній скелет падає. Вона киває тобі й лишає іскру своєї сили.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "A stray bolt finds you instead of the dead.",
            "Випадкова блискавка влучає в тебе замість мерців.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "coinsPile",
        label: both(
          "Loot the tombs while she fights",
          "Обнести гробниці, поки вона б'ється",
        ),
        outcomes: [
          out(
            3,
            "Old crowns and rings, no one left to miss them.",
            "Старі корони й персні, і нікому за ними сумувати.",
            { gold: 40 },
          ),
          out(
            2,
            "A skeleton hand grabs your ankle.",
            "Кістлява рука хапає тебе за щиколотку.",
            { health: -4 },
          ),
        ],
      },
      leave(
        "Some storms are not yours. You slip back into the rain.",
        "Деякі грози не твої. Ти вислизаєш назад під дощ.",
      ),
    ],
  },
];
