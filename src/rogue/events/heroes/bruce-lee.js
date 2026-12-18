import { both, out } from "../helpers.js";

export const bruce_leeEvents = [
  {
    id: "bruce_dojo",
    hero: "bruce-lee",
    icon: "punch",
    tint: "#f2b51c",
    weight: 1,
    title: both("The open dojo", "Відкрите додзьо"),
    text: both(
      "In a small dojo above a noodle shop, a lean fighter in a yellow suit is teaching a class. He stops, looks at your stance, and tells you that your style is too rigid. Then he invites you onto the mat.",
      "У маленькому додзьо над локшинною худорлявий боєць у жовтому костюмі веде заняття. Він зупиняється, дивиться на твою стійку й каже, що твій стиль занадто скутий. А потім запрошує тебе на мат.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Spar with him", "Провести з ним спаринг"),
        outcomes: [
          out(
            3,
            "You never land a single hit, but by the end you understand how to strike first.",
            "Ти не завдаєш жодного удару, але під кінець розумієш, як бити першим.",
            { card: "ally" },
          ),
          out(
            2,
            "He is faster than anyone you have ever seen. You spend the lesson mostly on the floor.",
            "Він швидший за будь-кого, кого ти бачив. Більшу частину уроку ти проводиш на підлозі.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Listen to his philosophy", "Послухати його філософію"),
        outcomes: [
          out(
            3,
            "Be like water, he says. One of your hard moves gives way to a soft one.",
            "Будь як вода, каже він. Один із твоїх жорстких прийомів поступається м'якому.",
            { lose: true, card: "own" },
          ),
          out(
            2,
            "You do not fully understand, but you rethink one of your moves.",
            "Ти не все розумієш, але переосмислюєш один зі своїх прийомів.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Absorb what is useful", "Взяти лише корисне"),
        remove: true,
        gold: 0,
        text: both(
          "Discard what is useless, he says. You leave one old move on the mat.",
          "Відкинь непотрібне, каже він. Ти залишаєш один старий прийом на маті.",
        ),
      },
    ],
  },
  {
    id: "bruce_mirrors",
    hero: "bruce-lee",
    icon: "crystalBall",
    tint: "#e08a1a",
    weight: 1,
    title: both("The hall of mirrors", "Зала дзеркал"),
    text: both(
      "Dozens of reflections surround you, and somewhere among them a fighter is waiting. Every reflection moves at once. To find the real one, you will have to stop looking at the mirrors.",
      "Тебе оточують десятки віддзеркалень, і десь серед них чекає боєць. Усі відображення рухаються одночасно. Щоб знайти справжнього, доведеться перестати дивитися в дзеркала.",
    ),
    choices: [
      {
        icon: "rock",
        label: both("Close your eyes and listen", "Заплющити очі й слухати"),
        outcomes: [
          out(
            3,
            "You hear him before you see him. Your strike lands, and he nods with respect.",
            "Ти чуєш його раніше, ніж бачиш. Твій удар влучає, і він шанобливо киває.",
            { card: "ally" },
          ),
          out(
            2,
            "You hear the wrong step. He does not miss.",
            "Ти чуєш не той крок. Він не промахується.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Smash the mirrors", "Розбити дзеркала"),
        outcomes: [
          out(
            3,
            "Glass rains down and the fighter is gone. Behind one mirror, a hidden purse.",
            "Скло сиплеться, і боєць зникає. За одним із дзеркал — схований гаманець.",
            { gold: 45 },
          ),
          out(2, "The glass cuts deep.", "Скло ранить глибоко.", {
            health: -4,
            gold: 15,
          }),
        ],
      },
    ],
  },
  {
    id: "bruce_dragon",
    hero: "bruce-lee",
    icon: "hornedSkull",
    tint: "#c9541a",
    weight: 1,
    title: both("Enter the dragon", "Вихід дракона"),
    text: both(
      "On an island tournament, a crowd roars as fighters take the stage one after another. A small, calm man in black waits for his turn. He tells you that the winner tonight takes home a fortune, and that he does not intend to lose.",
      "На острівному турнірі натовп реве, поки бійці один за одним виходять на поміст. Невисокий спокійний чоловік у чорному чекає своєї черги. Він каже, що переможець цієї ночі забере статок, і що програвати він не збирається.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Enter the tournament", "Взяти участь у турнірі"),
        cost: 15,
        outcomes: [
          out(
            3,
            "You win three bouts before he knocks you out of the final. The prize for third place is still generous.",
            "Ти виграєш три сутички, перш ніж він вибиває тебе у фіналі. Приз за третє місце однаково щедрий.",
            { gold: 50, health: -3 },
          ),
          out(
            2,
            "Your first opponent is enormous. You lose, but you learn.",
            "Твій перший суперник величезний. Ти програєш, але вчишся.",
            { health: -5, card: "ally" },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Bet on the small man", "Поставити на невисокого"),
        cost: 20,
        outcomes: [
          out(
            3,
            "He wins in seconds. The bookmakers are not happy, but you are.",
            "Він перемагає за секунди. Букмекери незадоволені, а ти — дуже.",
            { gold: 60 },
          ),
          out(
            2,
            "He wins, but the bookmaker disappears with your money. You get a little back.",
            "Він перемагає, але букмекер зникає з твоїми грошима. Дещо тобі вдається повернути.",
            { gold: 25 },
          ),
        ],
      },
      {
        icon: "crossedSwords",
        label: both("Spar with him backstage", "Спаринг з ним за лаштунками"),
        outcomes: [
          out(
            3,
            "He shows you a step you have never seen. Your ribs pay for it.",
            "Він показує крок, якого ти ще не бачив. Платять за це твої ребра.",
            { card: "own", health: -3 },
          ),
          out(
            2,
            "A punch from one inch away sends you across the room. He pays for the doctor.",
            "Удар з відстані дюйма відкидає тебе через усю кімнату. Лікаря оплачує він.",
            { health: -6, gold: 20 },
          ),
        ],
      },
    ],
  },
];
