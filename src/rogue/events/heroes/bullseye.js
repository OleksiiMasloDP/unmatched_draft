import { both, out, leave } from "../helpers.js";

export const bullseyeEvents = [
  {
    id: "bullseye_darts",
    hero: "bullseye",
    icon: "crossedSwords",
    tint: "#3b7fc4",
    weight: 1,
    title: both("I never miss", "Я ніколи не промахуюсь"),
    text: both(
      "In a smoky bar, a man with a target painted on his forehead throws darts without looking. Every one lands dead center. He slides a dart across the counter and asks if you want to make things interesting.",
      "У задимленому барі чоловік із мішенню на лобі кидає дротики, навіть не дивлячись. Кожен влучає точно в центр. Він пересуває дротик по стійці й питає, чи не хочеш ти зробити гру цікавішою.",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both("Take the bet", "Прийняти парі"),
        cost: 15,
        outcomes: [
          out(
            3,
            "Somehow, you win. He narrows his eyes, pays up, and shows you how he aims.",
            "Якимось дивом ти виграєш. Він мружиться, розплачується й показує, як цілиться.",
            { gold: 40, card: "ally" },
          ),
          out(
            2,
            "He wins, of course. He keeps your coins and, as a bonus, your pride.",
            "Він, звісно, виграє. Залишає собі твої монети, а на додачу — твою гордість.",
            { health: -2 },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Ask for a lesson", "Попросити урок"),
        outcomes: [
          out(
            3,
            "He teaches you that anything can be a weapon if you throw it right.",
            "Він навчає тебе, що будь-що може бути зброєю, якщо правильно кинути.",
            { card: "ally" },
          ),
          out(
            2,
            "He uses you as the target for the demonstration. You learn a lot, painfully.",
            "Для демонстрації він робить мішенню тебе. Ти багато чого вчишся — болісно.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Pick his pocket", "Поцупити з його кишені"),
        outcomes: [
          out(
            3,
            "His wallet is thick with contract money. You are out the door before he notices.",
            "Його гаманець товстий від грошей за замовлення. Ти за дверима раніше, ніж він помічає.",
            { gold: 55 },
          ),
          out(
            2,
            "A dart pins your sleeve to the wall. He grins and takes back his wallet.",
            "Дротик пришпилює твій рукав до стіни. Він шкірить зуби й забирає свій гаманець.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You finish your drink and leave. A dart thuds into the doorframe beside your head.",
        "Ти допиваєш і йдеш. Дротик із глухим стуком встромляється в одвірок біля твоєї голови.",
      ),
    ],
  },
  {
    id: "bullseye_chess",
    hero: "bullseye",
    icon: "scrollUnfurled",
    tint: "#c43b3b",
    weight: 1,
    title: both("The master strategist", "Майстер стратегії"),
    text: both(
      "On a rooftop, an assassin in a black suit studies a chessboard where every piece is a real target in the city below. He offers you a seat across the board and says that the loser goes over the edge.",
      "На даху найманий убивця в чорному костюмі вивчає шахівницю, де кожна фігура — справжня ціль у місті внизу. Він пропонує тобі сісти навпроти й каже, що той, хто програє, полетить з даху.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Play the game", "Зіграти партію"),
        outcomes: [
          out(
            3,
            "You force a draw. Impressed, he shares a few moves no one sees coming.",
            "Ти зводиш гру до нічиєї. Вражений, він ділиться кількома ходами, яких ніхто не чекає.",
            { card: "ally" },
          ),
          out(
            2,
            "You lose, but he decides you are more fun alive. Only just.",
            "Ти програєш, але він вирішує, що живим ти цікавіший. Ледь-ледь.",
            { health: -5, card: "own" },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Tip over the board and run", "Перекинути дошку й тікати"),
        outcomes: [
          out(
            3,
            "You vanish down the fire escape. In your pocket is a chess piece made of solid gold.",
            "Ти зникаєш пожежними сходами. У кишені — шахова фігура з чистого золота.",
            { gold: 45 },
          ),
          out(
            2,
            "He throws a pawn at you. It hurts much more than a pawn should.",
            "Він кидає в тебе пішака. Це болить значно сильніше, ніж мав би пішак.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Sacrifice a weak piece", "Пожертвувати слабкою фігурою"),
        remove: true,
        gold: 0,
        text: both(
          "You give up one of your weaker habits. He nods approvingly. Every good player knows when to trade.",
          "Ти віддаєш одну зі своїх слабших звичок. Він схвально киває: кожен добрий гравець знає, коли розмінюватися.",
        ),
      },
      leave(
        "You decline politely. He shrugs and moves a knight. Somewhere below, a siren starts.",
        "Ти чемно відмовляєшся. Він знизує плечима й ходить конем. Десь унизу вмикається сирена.",
      ),
    ],
  },
  {
    id: "bullseye_target",
    hero: "bullseye",
    icon: "hornedSkull",
    tint: "#8a8f99",
    weight: 1,
    title: both("Tactical retreat", "Тактичний відступ"),
    text: both(
      "Bullet holes pepper a giant paper target on the wall of an abandoned shooting range. Someone is still out there in the dark, and every shot gets a little closer to where you are standing.",
      "Отвори від куль рябіють на величезній паперовій мішені на стіні покинутого тиру. Хтось досі ховається там у темряві, і кожен постріл лягає трохи ближче до того місця, де ти стоїш.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Retreat to safety", "Відступити в безпечне місце"),
        outcomes: [
          out(
            3,
            "You find cover behind the counter and a box of supplies someone left there.",
            "Ти ховаєшся за стійкою й знаходиш там ящик із припасами, який хтось залишив.",
            { health: 4, gold: 20 },
          ),
          out(
            2,
            "A shot grazes you on the way out, but you make it.",
            "Дорогою куля тебе зачіпає, але ти вибираєшся.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "crossedSwords",
        label: both("Charge the shooter", "Кинутися на стрільця"),
        outcomes: [
          out(
            3,
            "You close the distance before he can reload. He is gone, but he left his best trick behind.",
            "Ти скорочуєш відстань раніше, ніж він встигає перезарядити. Він зникає, але залишає по собі свій найкращий прийом.",
            { card: "ally" },
          ),
          out(
            2,
            "He never misses. You learn that the hard way.",
            "Він ніколи не промахується. Ти переконуєшся в цьому на власній шкурі.",
            { health: -6, gold: 25 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Wait him out", "Перечекати"),
        outcomes: [
          out(
            3,
            "Hours later the shooting stops. You find spent casings and a forgotten wallet.",
            "Через кілька годин стрілянина вщухає. Ти знаходиш стріляні гільзи й забутий гаманець.",
            { gold: 35 },
          ),
          out(
            2,
            "You doze off in the dark and wake up stiff but rested.",
            "Ти дрімаєш у темряві й прокидаєшся задубілим, але відпочилим.",
            { health: 3 },
          ),
        ],
      },
      leave(
        "You slip out through a side door. The target on the wall has a new hole in the center.",
        "Ти вислизаєш через бічні двері. На мішені на стіні з'являється нова дірка в центрі.",
      ),
    ],
  },
];
