import { both, out, leave } from "../helpers.js";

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
            { health: -3 },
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
            { health: 5 },
          ),
          out(
            2,
            "You find a lost hiker's pack in your hiding spot.",
            "У своїй схованці ти знаходиш рюкзак загубленого туриста.",
            { gold: 25 },
          ),
        ],
      },
      leave(
        "You turn back the way you came. The crashing fades into the distance.",
        "Ти повертаєш тією ж дорогою. Тріск поступово стихає вдалині.",
      ),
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
        icon: "bread",
        label: both("Offer it some food", "Запропонувати йому їжі"),
        outcomes: [
          out(
            3,
            "It eats from your hand, then hops away and comes back with a shiny coin.",
            "Він їсть із твоєї руки, потім стрибає геть і повертається з блискучою монетою.",
            { gold: 35 },
          ),
          out(
            2,
            "It eats everything and leaves. At least you feel good about it.",
            "Він з'їдає все й іде. Принаймні тобі від цього приємно.",
            { health: 3 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Let it take a bad habit", "Віддати йому погану звичку"),
        remove: true,
        gold: 0,
        text: both(
          "It snatches something you did not need and disappears into the brush.",
          "Він вихоплює щось непотрібне тобі й зникає в чагарнику.",
        ),
      },
      leave(
        "You back away slowly. It does not blink.",
        "Ти повільно відступаєш. Він не кліпає.",
      ),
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
            "The story makes no sense, but it makes you rethink one of your habits.",
            "Історія безглузда, але змушує тебе переосмислити одну зі своїх звичок.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Share their campfire", "Посидіти біля їхнього багаття"),
        outcomes: [
          out(
            3,
            "Warm food and good company. You sleep soundly.",
            "Тепла їжа й гарна компанія. Ти міцно спиш.",
            { health: 6 },
          ),
          out(
            2,
            "Something prowls around the camp all night. Nobody sleeps much.",
            "Щось усю ніч кружляє довкола табору. Ніхто майже не спить.",
            { health: 2 },
          ),
        ],
      },
      leave(
        "You wish them luck and walk on into the dark woods.",
        "Ти бажаєш їм успіху й ідеш далі в темний ліс.",
      ),
    ],
  },
];
