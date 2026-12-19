import { both, out } from "../helpers.js";

export const little_redEvents = [
  {
    id: "red_path",
    hero: "little-red",
    icon: "footsteps",
    tint: "#b3263a",
    weight: 1,
    title: both("Never leave the path", "Ніколи не сходь зі стежки"),
    text: both(
      "A girl in a red hood walks briskly along a forest path, a basket on her arm and a knife at her belt. She warns you that the woods off the path are full of wolves, and that she has already met most of them.",
      "Дівчина в червоному каптурі жваво йде лісовою стежкою з кошиком на руці й ножем за поясом. Вона попереджає, що ліс обабіч стежки повен вовків і що з більшістю з них вона вже зустрічалася.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Walk the path with her", "Пройти стежкою разом із нею"),
        outcomes: [
          out(
            3,
            "She shares bread from her basket and a few tricks for dealing with wolves.",
            "Вона ділиться хлібом із кошика й кількома прийомами проти вовків.",
            { card: "ally", health: 2 },
          ),
          out(
            2,
            "A wolf ambushes you both. She deals with it, but not before it bites you.",
            "На вас обох нападає вовк. Вона з ним розправляється, але він встигає тебе вкусити.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Take a shortcut through the woods", "Зрізати лісом"),
        outcomes: [
          out(
            3,
            "You find an abandoned hunter's camp with coins in a tin.",
            "Ти знаходиш покинутий табір мисливця з монетами в бляшанці.",
            { gold: 45 },
          ),
          out(
            2,
            "She was right about the wolves.",
            "Вона мала рацію щодо вовків.",
            { health: -4 },
          ),
        ],
      },
    ],
  },
  {
    id: "red_grandmother",
    hero: "little-red",
    icon: "ghost",
    tint: "#7a1f2b",
    weight: 1,
    title: both("What big eyes you have", "Які в тебе великі очі"),
    text: both(
      "In a cottage deep in the woods, someone in a nightcap lies in grandmother's bed. Their eyes are very big, their ears are very big, and when they smile, their teeth are much too big.",
      "У хатинці глибоко в лісі хтось у нічному чепці лежить у бабусиному ліжку. Очі в нього дуже великі, вуха дуже великі, а коли він усміхається, зуби в нього аж надто великі.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Strike first", "Вдарити першим"),
        outcomes: [
          out(
            3,
            "The wolf never sees it coming. Grandmother, freed from the closet, rewards you.",
            "Вовк навіть не встигає зреагувати. Бабуся, звільнена з шафи, тебе винагороджує.",
            { gold: 40, card: "ally" },
          ),
          out(
            2,
            "The wolf is faster than it looks. You win, barely.",
            "Вовк швидший, ніж здається. Ти перемагаєш, ледь-ледь.",
            { health: -5, gold: 25 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Offer the basket", "Запропонувати кошик"),
        outcomes: [
          out(
            3,
            "The wolf eats the cake and falls asleep. You tiptoe out with grandmother.",
            "Вовк з'їдає пиріг і засинає. Ти навшпиньках виводиш бабусю.",
            { first: "p1" },
          ),
          out(2, "The wolf is still hungry.", "Вовк і далі голодний.", {
            health: -4,
          }),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Leave your fear in the cottage",
          "Залишити страх у хатинці",
        ),
        remove: true,
        gold: 0,
        text: both(
          "You stare the wolf down. Something cowardly in you stays behind.",
          "Ти пильно дивишся вовкові в очі. Щось боягузливе в тобі залишається тут.",
        ),
      },
    ],
  },
  {
    id: "red_huntsman",
    hero: "little-red",
    icon: "hornedSkull",
    tint: "#5a7a3a",
    weight: 1,
    title: both("Long have I sought you", "Довго я тебе шукав"),
    text: both(
      "A bearded huntsman with an axe on his shoulder stands over fresh wolf tracks. He says he has been hunting this beast for years and could use another pair of eyes.",
      "Бородатий мисливець із сокирою на плечі стоїть над свіжими вовчими слідами. Він каже, що роками полює на цього звіра і не відмовився б від ще однієї пари очей.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Join the hunt", "Приєднатися до полювання"),
        outcomes: [
          out(
            3,
            "You corner the beast together. He teaches you how to strike from cover.",
            "Ви разом заганяєте звіра в кут. Він навчає тебе бити з укриття.",
            { card: "ally" },
          ),
          out(
            2,
            "The wolf doubles back and finds you first.",
            "Вовк робить петлю й першим знаходить тебе.",
            { health: -5, gold: 30 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Buy his spare pelts", "Купити його зайві хутра"),
        cost: 15,
        outcomes: [
          out(
            3,
            "A merchant in the next village pays twice what you spent.",
            "Купець у сусідньому селі платить удвічі більше, ніж ти витратив.",
            { gold: 35 },
          ),
          out(
            2,
            "The pelts are warm and thick. Claws get stuck in them.",
            "Шкури теплі й товсті. Пазурі в них застрягають.",
            { maxHp: 3 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Track the beast alone", "Вистежити звіра самому"),
        outcomes: [
          out(
            3,
            "You find its den first. It is full of things it stole from travellers.",
            "Ти першим знаходиш лігво. Воно повне речей, украдених у мандрівців.",
            { gold: 40 },
          ),
          out(
            2,
            "The beast finds you before you find it.",
            "Звір знаходить тебе раніше, ніж ти його.",
            { health: -4 },
          ),
        ],
      },
    ],
  },
];
