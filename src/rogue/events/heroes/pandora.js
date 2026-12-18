import { both, out } from "../helpers.js";

export const pandoraEvents = [
  {
    id: "pan_statue",
    hero: "pandora",
    icon: "laurels",
    tint: "#c9a23a",
    weight: 1,
    title: both("The smiling statue", "Усміхнена статуя"),
    text: both(
      "Ivy has swallowed a marble statue of a bearded god. A glowing wreath floats above its open palms. Someone has carved a warning at its feet: the gods give gifts only to laugh at you later.",
      "Плющ поглинув мармурову статую бородатого бога. Над його розкритими долонями ширяє сяйний вінок. Біля підніжжя хтось вирізьбив застереження: боги дарують подарунки лише для того, щоб потім посміятися з тебе.",
    ),
    choices: [
      {
        icon: "laurels",
        label: both("Take the wreath", "Взяти вінок"),
        outcomes: [
          out(
            3,
            "The wreath fills your purse with old coins.",
            "Вінок наповнює твій гаманець старими монетами.",
            { gold: 45 },
          ),
          out(
            2,
            "The god's joke: the wreath burns your hands.",
            "Жарт бога: вінок обпікає тобі руки.",
            { health: -6, gold: 15 },
          ),
        ],
      },
      {
        icon: "boltSpellCast",
        label: both("Pray for a blessing", "Помолитися про благословення"),
        outcomes: [
          out(
            3,
            "A bolt of light shows you a new way to fight.",
            "Спалах світла показує тобі новий спосіб битися.",
            { card: "own" },
          ),
          out(
            2,
            "The god finds your prayer funny. The lightning does not.",
            "Богові смішна твоя молитва. Блискавці — ні.",
            { maxHp: -1 },
          ),
        ],
      },
      {
        icon: "crowbar",
        label: both("Break the statue's hand", "Відламати руку статуї"),
        outcomes: [
          out(
            3,
            "Inside the hollow marble lies a forgotten treasure.",
            "У порожньому мармурі лежить забутий скарб.",
            { gold: 60, health: -2 },
          ),
          out(
            2,
            "The statue's curse follows you, but a winged spirit takes pity and joins you.",
            "Прокляття статуї переслідує тебе, але крилатий дух жаліє тебе й приєднується.",
            { health: -7, card: "ally" },
          ),
        ],
      },
    ],
  },
  {
    id: "pan_offering",
    hero: "pandora",
    icon: "candleFlame",
    tint: "#d9682a",
    weight: 1,
    title: both("The altar of offerings", "Вівтар підношень"),
    text: both(
      "Candles melt around a painted bowl full of grapes, pomegranates and honey. The air hums. Whatever lives here is hungry, and it is watching what you will do.",
      "Довкола розписаної чаші з виноградом, гранатами й медом тануть свічки. Повітря гуде. Те, що тут живе, голодне, і воно стежить, що ти зробиш.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Leave a rich offering", "Зробити щедре підношення"),
        cost: 20,
        outcomes: [
          out(
            3,
            "The flames rise and a guardian answers your call.",
            "Полум'я здіймається, і на твій поклик відповідає вартовий.",
            { card: "ally" },
          ),
          out(
            2,
            "The altar accepts the gold and closes your wounds.",
            "Вівтар приймає золото й загоює твої рани.",
            { health: 7 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Take what lies on the altar",
          "Узяти те, що лежить на вівтарі",
        ),
        outcomes: [
          out(
            3,
            "Someone chuckles behind you. The fruit turns to bronze in your hands, and so does your skin, a little.",
            "Позаду хтось тихо сміється. Плід у руках стає бронзовим, і твоя шкіра теж трохи.",
            { maxHp: 4 },
          ),
          out(
            2,
            "The altar takes its price in blood.",
            "Вівтар бере свою плату кров'ю.",
            { health: -6, gold: 20 },
          ),
        ],
      },
      {
        icon: "candleFlame",
        label: both("Read the omens in the smoke", "Читати знамення в димі"),
        outcomes: [
          out(
            3,
            "The smoke shows you your next battle, blow by blow.",
            "Дим показує тобі наступний бій, удар за ударом.",
            { card: "own" },
          ),
          out(
            2,
            "The smoke stings your eyes and your pride.",
            "Дим ятрить очі й гордість.",
            { health: -3, gold: 10 },
          ),
        ],
      },
    ],
  },
  {
    id: "pan_fates",
    hero: "pandora",
    icon: "rollingDices",
    tint: "#7a2a5a",
    weight: 1,
    title: both("The thread of fate", "Нитка долі"),
    text: both(
      "Three pairs of red hands weave a golden spindle in the air, pulling a thread tight between them. One hand offers you the end of the thread. Another holds out a pair of shears.",
      "Три пари червоних рук прядуть у повітрі золоте веретено, натягуючи між собою нитку. Одна рука простягає тобі кінець нитки. Інша — ножиці.",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both("Pull the thread", "Потягнути за нитку"),
        outcomes: [
          out(
            3,
            "Fate turns in your favour. Coins spill from the spindle.",
            "Доля обертається на твою користь. З веретена сиплються монети.",
            { gold: 50 },
          ),
          out(
            2,
            "The thread snaps back like a whip.",
            "Нитка відскакує, наче батіг.",
            { maxHp: -2 },
          ),
        ],
      },
      {
        icon: "swordWound",
        label: both("Cut the thread", "Перерізати нитку"),
        outcomes: [
          out(
            3,
            "Free of fate, you fight as you never did before.",
            "Звільнившись від долі, ти б'єшся, як ніколи раніше.",
            { card: "any", health: -3 },
          ),
          out(
            2,
            "Fate does not like to be cut. It cuts you back.",
            "Доля не любить, коли її ріжуть. Вона ріже у відповідь.",
            { health: -8, gold: 25 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both(
          "Ask how much time you have",
          "Спитати, скільки тобі лишилося",
        ),
        outcomes: [
          out(
            3,
            "Longer than you feared. Death now has to wait for you.",
            "Більше, ніж ти боявся. Тепер смерті доведеться почекати.",
            { maxHp: 3 },
          ),
          out(
            2,
            "The answer is short, and it costs you sleep.",
            "Відповідь коротка, і вона коштує тобі сну.",
            { health: -4, card: "own" },
          ),
        ],
      },
    ],
  },
];
