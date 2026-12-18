import { both, out } from "../helpers.js";

export const waywardEvents = [
  {
    id: "ww_cauldron",
    hero: "wayward-sisters",
    icon: "crystalBall",
    tint: "#5aa83a",
    weight: 1,
    title: both("Something wicked", "Щось лихе"),
    text: both(
      "Three cloaked figures dance around a bubbling cauldron on a hilltop. Green smoke rises from it and forms a grinning skull. They stop and wave you closer: the brew needs one more ingredient.",
      "Три постаті в плащах танцюють довкола казана, що булькає на вершині пагорба. Зелений дим здіймається з нього й складається у вишкірений череп. Вони зупиняються й кличуть тебе ближче: вареву бракує ще одного інгредієнта.",
    ),
    choices: [
      {
        icon: "uncertainty",
        label: both("Drink from the cauldron", "Випити з казана"),
        outcomes: [
          out(
            3,
            "The brew burns, then heals every wound you have.",
            "Вариво пече, а тоді загоює кожну твою рану.",
            { health: 9 },
          ),
          out(
            2,
            "You feel strange for days. Very strange.",
            "Кілька днів ти почуваєшся дивно. Дуже дивно.",
            { health: -6, card: "own" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both(
          "Offer gold as the ingredient",
          "Запропонувати золото як інгредієнт",
        ),
        cost: 25,
        outcomes: [
          out(
            3,
            "The smoke takes the shape of a familiar, and it follows you.",
            "Дим набирає форми фамільяра, і той іде за тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "They take the gold and give you a prophecy instead.",
            "Вони беруть золото, а натомість дають пророцтво.",
            { card: "own", health: 3 },
          ),
        ],
      },
      {
        icon: "crossedSwords",
        label: both("Kick the cauldron over", "Перекинути казан"),
        outcomes: [
          out(
            3,
            "Among the spilled bones you find old coins.",
            "Серед розсипаних кісток ти знаходиш старі монети.",
            { gold: 45 },
          ),
          out(
            2,
            "Three witches, one curse each.",
            "Три відьми, по одному прокляттю від кожної.",
            { foe: 1 },
          ),
        ],
      },
    ],
  },
  {
    id: "ww_cat",
    hero: "wayward-sisters",
    icon: "magnifyingGlass",
    tint: "#6a3a7a",
    weight: 1,
    title: both("The curious cat", "Цікавий кіт"),
    text: both(
      "A black cat with one glowing eye sits next to a jar full of eyeballs. It watches you without blinking. Then it nudges the jar towards you.",
      "Чорний кіт з одним сяйливим оком сидить поруч зі слоїком, повним очей. Він дивиться на тебе не кліпаючи. А тоді підштовхує слоїк до тебе.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both("Take an eyeball", "Узяти одне око"),
        outcomes: [
          out(
            3,
            "Through the eye you see your enemies' plans.",
            "Крізь це око ти бачиш плани ворогів.",
            { card: "own" },
          ),
          out(
            2,
            "The eye sees you too, and it does not like you.",
            "Око теж тебе бачить, і ти йому не подобаєшся.",
            { health: -5, gold: 15 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Pet the cat", "Погладити кота"),
        outcomes: [
          out(
            3,
            "The cat decides you belong to it now.",
            "Кіт вирішує, що тепер ти належиш йому.",
            { card: "ally" },
          ),
          out(
            2,
            "The cat decides you are prey.",
            "Кіт вирішує, що ти здобич.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell the jar", "Продати слоїк"),
        outcomes: [
          out(
            3,
            "An alchemist pays very well for fresh eyeballs.",
            "Алхімік дуже добре платить за свіжі очі.",
            { gold: 50 },
          ),
          out(
            2,
            "The cat follows you and scratches you all the way to town.",
            "Кіт іде за тобою й дряпає тебе аж до міста.",
            { health: -5, gold: 25 },
          ),
        ],
      },
    ],
  },
  {
    id: "ww_raven",
    hero: "wayward-sisters",
    icon: "hornedSkull",
    tint: "#3a2a4a",
    weight: 1,
    title: both("The all-seeing raven", "Всевидючий ворон"),
    text: both(
      "A huge raven lands on a dead branch, green smoke trailing from its eye. It croaks a name, then another. You realise it is listing everyone you will face.",
      "Величезний ворон сідає на суху гілку, з його ока тягнеться зелений дим. Він каркає ім'я, потім ще одне. Ти розумієш, що він перелічує всіх, із ким тобі доведеться битися.",
    ),
    choices: [
      {
        icon: "openBook",
        label: both("Listen to the end", "Дослухати до кінця"),
        outcomes: [
          out(
            3,
            "Knowing what is coming, you prepare well.",
            "Знаючи, що попереду, ти добре готуєшся.",
            { card: "own", health: 3 },
          ),
          out(
            2,
            "The last name it croaks is yours.",
            "Останнє ім'я, яке він каркає, — твоє.",
            { foe: 1 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Throw a stone to silence it", "Кинути камінь, щоб замовк"),
        outcomes: [
          out(
            3,
            "It flies off and drops a shiny ring it had stolen.",
            "Він відлітає й упускає крадений блискучий перстень.",
            { gold: 40 },
          ),
          out(
            2,
            "The whole flock comes back for revenge.",
            "Уся зграя повертається помститися.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "openBook",
        label: both("Tell it your name", "Назвати йому своє ім'я"),
        outcomes: [
          out(
            3,
            "The raven becomes your messenger and scout.",
            "Ворон стає твоїм гінцем і розвідником.",
            { card: "ally" },
          ),
          out(
            2,
            "It repeats your name all night to everyone who will listen.",
            "Він усю ніч повторює твоє ім'я кожному, хто слухає.",
            { foe: 1 },
          ),
        ],
      },
    ],
  },
];
