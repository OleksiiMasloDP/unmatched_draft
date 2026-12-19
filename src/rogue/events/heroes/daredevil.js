import { both, out } from "../helpers.js";

export const daredevilEvents = [
  {
    id: "dd_rooftop",
    hero: "daredevil",
    icon: "footsteps",
    tint: "#c9503a",
    weight: 1,
    title: both("Over the rooftops", "Над дахами"),
    text: both(
      "Somewhere below, a scream cuts through the city noise. The shortest way there is across the rooftops, in the dark, with nothing but a cable between buildings.",
      "Десь унизу крик прорізає міський шум. Найкоротший шлях туди — дахами, у темряві, лише тросом між будинками.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Jump", "Стрибнути"),
        outcomes: [
          out(
            3,
            "You land right on time. The grateful victim pays you back.",
            "Ти приземляєшся саме вчасно. Вдячна жертва тобі віддячує.",
            { gold: 30 },
          ),
          out(2, "The cable snaps.", "Трос рветься.", { health: -4 }),
        ],
      },
      {
        icon: "bookPile",
        label: both("Listen first", "Спершу прислухатися"),
        outcomes: [
          out(
            3,
            "Heartbeats, footsteps, breathing. You learn to hear the fight before it starts.",
            "Серцебиття, кроки, подих. Ти вчишся чути бій ще до його початку.",
            { card: "own" },
          ),
          out(
            2,
            "By the time you get there, it is over. You spend the night wondering who won.",
            "Коли ти дістаєшся туди, усе вже скінчено. Цілу ніч ти гадаєш, хто переміг.",
            { first: "p2" },
          ),
        ],
      },
    ],
  },
  {
    id: "dd_ring",
    hero: "daredevil",
    icon: "punch",
    tint: "#d9903a",
    weight: 1,
    title: both("The old gym", "Старий спортзал"),
    text: both(
      "In a boxing gym that smells of sweat and leather, an old trainer is taping someone's hands. He looks up and points at the ring.",
      "У боксерському залі, що пахне потом і шкірою, старий тренер бинтує комусь руки. Він підводить очі й показує на ринг.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Spar a few rounds", "Провести кілька раундів"),
        outcomes: [
          out(
            3,
            "You take hits and keep getting up. The trainer nods: you'll do.",
            "Ти пропускаєш удари й щоразу підводишся. Тренер киває: годишся.",
            { card: "own", health: -2 },
          ),
          out(
            2,
            "The sparring partner does not hold back.",
            "Спаринг-партнер не стримується.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "swapBag",
        label: both(
          "Ask the trainer for his tape",
          "Попросити в тренера його бинти",
        ),
        outcomes: [
          out(
            3,
            "He wraps your hands himself, muttering. It holds better than any armor.",
            "Він сам бинтує тобі руки, щось бурмочучи. Тримає краще за будь-які обладунки.",
            { maxHp: 3 },
          ),
          out(2, "He charges for the tape.", "Він бере гроші за бинт.", {
            gold: -20,
          }),
        ],
      },
    ],
  },
  {
    id: "dd_church",
    hero: "daredevil",
    icon: "monkFace",
    tint: "#b0603a",
    weight: 1,
    title: both("The quiet church", "Тиха церква"),
    text: both(
      "Light falls through a stained-glass window onto an empty pew. A priest stands at the back and asks if you want to talk.",
      "Світло падає крізь вітраж на порожню лаву. Позаду стоїть священник і питає, чи не хочеш ти поговорити.",
    ),
    choices: [
      {
        icon: "candleFlame",
        label: both("Kneel and stay silent", "Стати на коліно й мовчати"),
        outcomes: [
          out(
            3,
            "For a while the city goes silent, and you can hear every step in it.",
            "Місто на якийсь час стихає, і ти чуєш у ньому кожен крок.",
            { first: "p1" },
          ),
          out(
            2,
            "When you open your eyes, the candle is out and your purse is lighter.",
            "Коли ти розплющуєш очі, свічка вже згасла, а гаманець полегшав.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Confess everything", "Розповісти все"),
        outcomes: [
          out(
            3,
            "He listens, then sends you to a friend who can help.",
            "Він вислуховує й відправляє тебе до друга, який може допомогти.",
            { card: "ally" },
          ),
          out(
            2,
            "Words are hard. You leave with nothing but doubt.",
            "Слова даються важко. Ти йдеш лише із сумнівами.",
            { lose: true },
          ),
        ],
      },
    ],
  },
];
