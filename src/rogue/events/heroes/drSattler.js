import { both, out } from "../helpers.js";

export const drSattlerEvents = [
  {
    id: "ds_eggs",
    hero: "dr-sattler",
    icon: "footsteps",
    tint: "#8a7a4a",
    weight: 1,
    title: both("Broken eggshells", "Розбита шкаралупа"),
    text: both(
      "In the mud lies a nest of broken eggshells, far bigger than any bird's. Three-toed tracks lead away into the ferns. Someone was sure these animals could not breed.",
      "У багнюці лежить гніздо з розбитою шкаралупою, значно більшою за пташину. Сліди з трьома пальцями ведуть у папороть. Хтось був певен, що ці тварини не можуть розмножуватися.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Follow the tracks", "Піти слідами"),
        outcomes: [
          out(
            3,
            "The tracks lead to an abandoned camp full of supplies.",
            "Сліди виводять до покинутого табору з припасами.",
            { gold: 40, health: 3 },
          ),
          out(
            2,
            "The tracks lead to the mother.",
            "Сліди виводять до матері.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "openBook",
        label: both("Study the shells", "Вивчити шкаралупу"),
        outcomes: [
          out(
            3,
            "Careful notes reveal how these hunters move and strike.",
            "Ретельні нотатки показують, як ці мисливці рухаються й нападають.",
            { card: "own" },
          ),
          out(
            2,
            "You are so busy writing that you do not hear them coming back.",
            "Ти так захопився записами, що не чуєш, як вони повертаються.",
            { health: -5, card: "own" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both(
          "Sell a shell to a collector",
          "Продати шкаралупу колекціонеру",
        ),
        outcomes: [
          out(
            3,
            "A rich collector pays without asking where it came from.",
            "Багатий колекціонер платить, не питаючи, звідки вона.",
            { gold: 50 },
          ),
          out(
            2,
            "The collector's guards decide to take the whole nest instead.",
            "Охорона колекціонера вирішує забрати все гніздо.",
            { health: -6, gold: 15 },
          ),
        ],
      },
    ],
  },
  {
    id: "ds_attraction",
    hero: "dr-sattler",
    icon: "heartPlus",
    tint: "#4a7a3a",
    weight: 1,
    title: both("The heart in the jungle", "Серце в джунглях"),
    text: both(
      "Two huge scaly tails curl together into the shape of a heart among the palm leaves. The animals they belong to are still hidden in the green.",
      "Два величезні лускаті хвости сплітаються серед пальмового листя у формі серця. Тварини, яким вони належать, досі ховаються в зелені.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both("Observe them quietly", "Тихо поспостерігати"),
        outcomes: [
          out(
            3,
            "You learn to read the jungle like a book.",
            "Ти вчишся читати джунглі, мов книжку.",
            { card: "own" },
          ),
          out(
            2,
            "They notice you. Romance turns into a chase.",
            "Вони тебе помічають. Романтика перетворюється на погоню.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both(
          "Gather the plants nobody has named",
          "Назбирати рослин, яким ще не дали назви",
        ),
        outcomes: [
          out(
            3,
            "The plants here are rare and powerful.",
            "Рослини тут рідкісні й сильні.",
            { maxHp: 4 },
          ),
          out(
            2,
            "One of the plants is poisonous. You find out the hard way.",
            "Одна з рослин отруйна. Ти дізнаєшся про це на власному досвіді.",
            { health: -5, gold: 15 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Call your companion", "Покликати супутника"),
        outcomes: [
          out(
            3,
            "A cynical scientist arrives and decides to stick around.",
            "Приходить цинічний науковець і вирішує лишитися з тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "Your shout wakes up the whole jungle.",
            "Твій крик будить усі джунглі.",
            { health: -7, card: "ally" },
          ),
        ],
      },
    ],
  },
  {
    id: "ds_faster",
    hero: "dr-sattler",
    icon: "rollingDices",
    tint: "#6a3a7a",
    weight: 1,
    title: both("Must go faster", "Треба швидше"),
    text: both(
      "A jeep stands on the jungle road with its engine running and nobody inside. Something huge is breaking trees behind you, and the sound is getting closer.",
      "На дорозі в джунглях стоїть джип із заведеним двигуном і без нікого всередині. Позаду щось величезне ламає дерева, і звук наближається.",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both("Drive as fast as you can", "Гнати щодуху"),
        outcomes: [
          out(
            3,
            "You escape, and the glovebox is full of cash.",
            "Ти втікаєш, а бардачок повний грошей.",
            { gold: 45 },
          ),
          out(
            2,
            "The jeep flips over on a turn.",
            "Джип перекидається на повороті.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Distract it with a flare", "Відволікти фальшфеєром"),
        outcomes: [
          out(
            3,
            "The beast chases the light. You slip away and learn a new trick.",
            "Звір женеться за світлом. Ти вислизаєш і вчишся новому трюку.",
            { card: "own" },
          ),
          out(
            2,
            "It ignores the flare and chooses you.",
            "Він ігнорує фальшфеєр і обирає тебе.",
            { health: -6, gold: 10 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both("Freeze and stay still", "Завмерти й не рухатися"),
        outcomes: [
          out(
            3,
            "It cannot see you if you do not move. It walks away.",
            "Воно не бачить тебе, поки ти не рухаєшся. Воно йде геть.",
            { health: 5, gold: 15 },
          ),
          out(
            2,
            "That only works in old stories.",
            "Таке працює лише в старих історіях.",
            { health: -6 },
          ),
        ],
      },
    ],
  },
];
