import { both, out } from "../helpers.js";

export const bigfootEvents = [
  {
    id: "bigfoot_tracks",
    hero: "bigfoot",
    icon: "footsteps",
    tint: "#b5652b",
    weight: 1,
    title: both("Giant footprints", "Велетенські сліди"),
    text: both(
      "In the soft mud of the forest path you find footprints twice the size of your own. Branches are snapped high above your head, and somewhere ahead, something very large is crashing through the trees.",
      "У м'якому багні лісової стежки ти знаходиш сліди вдвічі більші за твої. Гілки зламані високо над головою, а десь попереду щось дуже велике продирається крізь дерева.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Follow the tracks", "Піти по слідах"),
        outcomes: [
          out(
            3,
            "You catch a glimpse of a shaggy shape vanishing between the trunks. You learn how to move through the forest like it does.",
            "Ти помічаєш кошлатий силует, що зникає між стовбурами. І вчишся пересуватися лісом так само, як він.",
            { card: "ally" },
          ),
          out(
            2,
            "The tracks lead into a bramble patch and out the other side. You do not.",
            "Сліди ведуть у хащі ожини й виходять з іншого боку. Ти — ні.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both("Try to take a picture", "Спробувати сфотографувати"),
        outcomes: [
          out(
            3,
            "The picture is blurry, but a tabloid pays well for it anyway.",
            "Знімок розмитий, але таблоїд однаково добре за нього платить.",
            { gold: 50 },
          ),
          out(
            2,
            "It notices you. You drop the camera and run.",
            "Воно тебе помічає. Ти кидаєш камеру й тікаєш.",
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Stay hidden and wait", "Сховатися й перечекати"),
        outcomes: [
          out(
            3,
            "It passes by without seeing you. You rest quietly until nightfall.",
            "Воно проходить повз, не помітивши тебе. Ти тихо відпочиваєш до ночі.",
            { first: "p1" },
          ),
          out(
            2,
            "You find a lost hiker's pack in your hiding spot.",
            "У своїй схованці ти знаходиш рюкзак загубленого туриста.",
            { gold: 25 },
          ),
        ],
      },
    ],
  },
  {
    id: "bigfoot_jackalope",
    hero: "bigfoot",
    icon: "ghost",
    tint: "#c98a3a",
    weight: 1,
    title: both("The horned rabbit", "Рогатий кролик"),
    text: both(
      "A rabbit with a full set of antlers sits on a stump and stares at you. It is very small, very fast, and judging by the broken branches around it, very good at using those horns.",
      "На пеньку сидить кролик із повноцінними рогами й дивиться на тебе. Він дуже маленький, дуже швидкий і, судячи з поламаних гілок довкола, дуже вправно користується цими рогами.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Try to catch it", "Спробувати впіймати"),
        outcomes: [
          out(
            3,
            "You miss, but you learn something about speed from watching it.",
            "Ти не встигаєш, але, спостерігаючи за ним, дізнаєшся щось про швидкість.",
            { card: "ally" },
          ),
          out(
            2,
            "It charges. The horns are exactly as sharp as they look.",
            "Він атакує. Роги рівно такі гострі, якими здаються.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both(
          "Put your hat on the ground and wait",
          "Покласти капелюха на землю й чекати",
        ),
        outcomes: [
          out(
            3,
            "It sniffs the hat, hops away and comes back to drop a shiny coin into it.",
            "Він обнюхує капелюха, стрибає геть і повертається, щоб кинути туди блискучу монету.",
            { gold: 35 },
          ),
          out(
            2,
            "It leaves with the hat. You follow the tracks all evening and learn who else walks here.",
            "Він тікає разом із капелюхом. Ти весь вечір ідеш по слідах і дізнаєшся, хто ще тут ходить.",
            { foe: -1 },
          ),
        ],
      },
      {
        icon: "uncertainty",
        label: both(
          "Look it in the eye and stand still",
          "Дивитися йому в очі й не ворушитися",
        ),
        remove: true,
        gold: 0,
        text: both(
          "It circles you, snorts, and one of your moves suddenly seems ridiculous. You decide to forget it.",
          "Він обходить тебе колом, пирхає, і один із твоїх прийомів раптом здається безглуздим. Ти вирішуєш його забути.",
        ),
      },
    ],
  },
  {
    id: "bigfoot_hoax",
    hero: "bigfoot",
    icon: "uncertainty",
    tint: "#8a4a2a",
    weight: 1,
    title: both("Hoax", "Містифікація"),
    text: both(
      "Two campers are building a giant fur costume by firelight. They swear it is just a joke, and offer you a share of the money if you help them fool a crowd of tourists tomorrow.",
      "Двоє туристів при світлі багаття шиють величезний хутряний костюм. Вони божаться, що це лише жарт, і пропонують тобі частку грошей, якщо ти допоможеш їм завтра одурити натовп туристів.",
    ),
    choices: [
      {
        icon: "robberHand",
        label: both("Join the hoax", "Долучитися до містифікації"),
        outcomes: [
          out(
            3,
            "The crowd goes wild. Your share is generous.",
            "Натовп у захваті. Твоя частка щедра.",
            { gold: 50 },
          ),
          out(
            2,
            "Halfway through the show, the real one shows up. Everyone runs, including you.",
            "Посеред вистави з'являється справжній. Тікають усі, і ти теж.",
            { health: -4, gold: 15 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both(
          "Ask what they really saw",
          "Розпитати, що вони бачили насправді",
        ),
        outcomes: [
          out(
            3,
            "Their story is full of useful details about moving unseen in the woods.",
            "Їхня історія повна корисних подробиць про те, як непомітно рухатися лісом.",
            { card: "ally" },
          ),
          out(
            2,
            "The story makes no sense, but it makes you rethink one of your moves.",
            "Історія безглузда, але змушує тебе переосмислити один зі своїх прийомів.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Ask to sit with them", "Попроситися до їхнього гурту"),
        outcomes: [
          out(
            3,
            "By midnight you are part of the plan, and, surprisingly, they pay in advance.",
            "До півночі ти вже в долі, і, на диво, вони платять наперед.",
            { gold: 25 },
          ),
          out(
            2,
            "Something prowls around the camp all night. Nobody sleeps much.",
            "Щось усю ніч кружляє довкола табору. Ніхто майже не спить.",
            { first: "p2" },
          ),
        ],
      },
    ],
  },
];
