import { both, out, leave } from "../helpers.js";

export const elektraEvents = [
  {
    id: "el_eye",
    hero: "elektra",
    icon: "crystalBall",
    tint: "#c9452a",
    weight: 1,
    title: both("The spiral eye", "Спіральне око"),
    text: both(
      "Red lines ripple across a wall like waves. In the middle, an eye opens and watches you. A voice in your head offers to show you what your enemy is hiding.",
      "Червоні лінії біжать стіною, наче хвилі. Посередині розплющується око й дивиться на тебе. Голос у голові пропонує показати, що приховує твій ворог.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both("Look into the eye", "Зазирнути в око"),
        outcomes: [
          out(
            3,
            "You see the enemy's plans as clearly as your own.",
            "Ти бачиш плани ворога так само ясно, як свої.",
            { card: "own" },
          ),
          out(
            2,
            "The eye looks back much deeper than you wanted.",
            "Око дивиться у відповідь значно глибше, ніж ти хотів.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "ghost",
        label: both("Close your eyes and listen", "Заплющити очі й слухати"),
        outcomes: [
          out(
            3,
            "The whisper guides you to a hidden stash.",
            "Шепіт веде тебе до схованки.",
            { gold: 35 },
          ),
          out(
            2,
            "The whisper only repeats your fears.",
            "Шепіт лише повторює твої страхи.",
            { health: -3 },
          ),
        ],
      },
      leave("You turn away from the wall.", "Ти відвертаєшся від стіни."),
    ],
  },
  {
    id: "el_clan",
    hero: "elektra",
    icon: "ninjaMask",
    tint: "#3a8a7a",
    weight: 1,
    title: both("The horned mask", "Рогата маска"),
    text: both(
      "A warrior in a horned mask rises from the mist, arrows still stuck in the armor. Behind the mask, a quiet voice offers you a place in the clan.",
      "Із туману підводиться воїн у рогатій масці, у броні ще стирчать стріли. З-під маски тихий голос пропонує тобі місце в клані.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Accept the offer", "Прийняти пропозицію"),
        outcomes: [
          out(
            3,
            "A silent fighter now follows you in the shadows.",
            "Відтепер мовчазний боєць іде за тобою в тіні.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "The initiation is a fight to the first blood. Yours.",
            "Посвята виявляється бійкою до першої крові. Твоєї.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "crossedSwords",
        label: both("Challenge the warrior", "Викликати воїна на бій"),
        outcomes: [
          out(
            3,
            "The mask cracks. The clan pays you to keep quiet.",
            "Маска тріскає. Клан платить тобі за мовчання.",
            { gold: 45 },
          ),
          out(2, "The warrior was not alone.", "Воїн був не сам.", {
            health: -7,
          }),
        ],
      },
      leave(
        "You step back and let the mist swallow the mask.",
        "Ти відступаєш, і туман ковтає маску.",
      ),
    ],
  },
  {
    id: "el_shadow",
    hero: "elektra",
    icon: "hourglass",
    tint: "#2a2a3a",
    weight: 1,
    title: both("Back from the dark", "Повернення з темряви"),
    text: both(
      "Under a moonlit shrine lies a fighter who was dead a moment ago. Now she breathes, her blade resting on her knees. She says the dark taught her a few tricks.",
      "Під місячним святилищем лежить бійчиня, яка ще мить тому була мертва. Тепер вона дихає, клинок лежить у неї на колінах. Каже, що темрява навчила її кількох прийомів.",
    ),
    choices: [
      {
        icon: "openBook",
        label: both("Learn from her", "Повчитися в неї"),
        outcomes: [
          out(
            3,
            "She shows you how to strike from the shadows.",
            "Вона показує, як бити з тіні.",
            { card: "own" },
          ),
          out(
            2,
            "The lesson is a real duel.",
            "Урок виявляється справжнім поєдинком.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Ask about the ritual", "Розпитати про ритуал"),
        outcomes: [
          out(
            3,
            "A few words of the old rite close your wounds.",
            "Кілька слів давнього обряду загоюють твої рани.",
            { health: 7 },
          ),
          out(
            2,
            "The rite asks for a price in blood.",
            "Обряд вимагає плати кров'ю.",
            { health: -4, gold: 20 },
          ),
        ],
      },
      leave("You leave the shrine in silence.", "Ти мовчки йдеш зі святилища."),
    ],
  },
];
