import { both, out, nothing } from "../helpers.js";

export const oda_nobunagaEvents = [
  {
    id: "oda_tea",
    hero: "oda-nobunaga",
    icon: "torch",
    tint: "#b32d2d",
    weight: 1,
    title: both("Tea before the fire", "Чай перед пожежею"),
    text: both(
      "A castle burns on the hill. A warlord in a horned helmet prepares tea with perfect calm, guards waiting in two straight lines. He gestures to the empty mat opposite.",
      "На пагорбі горить замок. Полководець у рогатому шоломі з ідеальним спокоєм заварює чай, а варта чекає двома рівними шеренгами. Він показує на порожню циновку навпроти.",
    ),
    choices: [
      {
        icon: "hourglass",
        label: both(
          "Accept the cup with both hands",
          "Прийняти чашку обома руками",
        ),
        outcomes: [
          out(
            3,
            "He asks one question about your last battle, listens, and answers it with a lesson in patience.",
            "Він ставить одне питання про твою останню битву, слухає й відповідає уроком терпіння.",
            { card: "ally" },
          ),
          out(
            1,
            "The tea is bitter. So is his silence. You leave steadier than you came.",
            "Чай гіркий. Мовчання теж. Ти йдеш твердішим, ніж прийшов.",
            { first: "p1" },
          ),
        ],
      },
      {
        icon: "swordman",
        label: both("Challenge the guards", "Викликати охоронців"),
        outcomes: [
          out(
            2,
            "Two guards fall in formation against you. You win with luck and a sprained wrist, and he tosses you a purse of silver.",
            "Двоє охоронців шикуються проти тебе. Ти виграєш завдяки везінню й розтягнутому зап'ястку, а він кидає тобі гаманець зі сріблом.",
            { gold: 45, health: -2 },
          ),
          out(
            2,
            "The guards never break their line. You learn about flanking the hard way.",
            "Охоронці не порушують строю ні на мить. Урок про оточення ти засвоюєш болісно.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Offer a plan for the siege", "Запропонувати план облоги"),
        cost: 10,
        outcomes: [
          out(
            2,
            "He studies your sketch, nods once and pays for the idea in coin.",
            "Він вивчає твій малюнок, киває і платить за ідею золотом.",
            { gold: 55 },
          ),
          out(
            2,
            "He studies your sketch, smiles faintly and hands you a better one.",
            "Він вивчає твій малюнок, ледь усміхається й віддає тобі кращий.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Let the old castle burn", "Дати старому замку згоріти"),
        remove: true,
        gold: 0,
        text: both(
          "You watch the flames and let go of what you no longer need. He pours you a second cup.",
          "Ти дивишся на полум'я й відпускаєш те, що вже не потрібне. Він наливає тобі другу чашку.",
        ),
      },
    ],
  },
  {
    id: "oda_gunsmith",
    hero: "oda-nobunaga",
    icon: "crossedSwords",
    tint: "#a82a2a",
    weight: 1,
    title: both("Rows of matchlocks", "Ряди ґнотових рушниць"),
    text: both(
      "On a muddy field, three rows of musketeers kneel behind wooden fences. A grim commander checks every barrel, then looks at your weapons, unimpressed.",
      "На багнистому полі три шеренги мушкетерів стоять навколішки за дерев'яними огорожами. Похмурий командир перевіряє кожен ствол, потім дивиться на твою зброю, і вона його не вражає.",
    ),
    choices: [
      {
        icon: "swordman",
        label: both("Offer a duel", "Запропонувати двобій"),
        outcomes: [
          out(
            2,
            "He declines the duel and gives you a lesson in why it was a bad idea.",
            "Він відмовляється від двобою й дає урок, чому це була погана ідея.",
            { card: "ally" },
          ),
          out(
            2,
            "One volley kicks up the mud at your feet. You decide to withdraw.",
            "Один залп здіймає багнюку біля твоїх ніг. Ти вирішуєш відступити.",
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "coinsPile",
        label: both("Sell him supplies", "Продати йому припаси"),
        outcomes: [
          out(
            3,
            "He pays in full and on time. That is rarer than it sounds.",
            "Він платить повністю й вчасно. Це рідкість.",
            { gold: 45 },
          ),
          out(
            1,
            "He pays in full, minus a fee for being late.",
            "Він платить повністю, мінус штраф за запізнення.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Ask about the formation", "Розпитати про шеренги"),
        outcomes: [
          out(
            2,
            "He explains how rows trade places so that the line never stops. You take careful notes.",
            "Він пояснює, як шеренги міняються місцями, щоб лінія не переривалася. Ти старанно записуєш.",
            { card: "ally" },
          ),
          out(
            2,
            "He tells you to stop wasting his time and flicks you a coin to hurry you out.",
            "Він велить не гаяти його час і кидає монету, аби ти швидше пішов.",
            { gold: 10 },
          ),
        ],
      },
    ],
  },
  {
    id: "oda_gate",
    hero: "oda-nobunaga",
    icon: "torch",
    tint: "#c0392b",
    weight: 1,
    title: both("The gate that burns", "Брама, що горить"),
    text: both(
      "A tall wooden gate is wrapped in flames, and the road leads straight through. A stern warrior beside it watches you without blinking, waiting to see what you do.",
      "Висока дерев'яна брама охоплена полум'ям, а дорога веде прямо крізь неї. Суворий воїн поруч дивиться на тебе, не кліпаючи, і чекає, що ти зробиш.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Run straight through", "Пробігти крізь вогонь"),
        outcomes: [
          out(
            2,
            "The flames only lick your cloak. The watcher nods, and throws you a coin.",
            "Полум'я лише лиже твій плащ. Воїн киває й кидає тобі монету.",
            { gold: 35 },
          ),
          out(
            2,
            "You are not as fast as you thought.",
            "Ти не такий швидкий, як думав.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both("Wait for it to burn down", "Дочекатися, поки вигорить"),
        outcomes: [
          out(
            3,
            "By morning only embers remain, and the watcher is gone. He left a note in the ashes.",
            "До ранку лишаються лише жарини, а воїн зник. У попелі він залишив записку.",
            { card: "ally" },
          ),
          out(
            1,
            "By morning it has burned down and the road has been taken, but you find a few coins in the ashes.",
            "До ранку вона вигоряє, а дорогу вже зайняли, зате в попелі ти знаходиш кілька монет.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "waterDrop",
        label: both("Douse the flames", "Загасити вогонь"),
        outcomes: [
          out(
            2,
            "A bucket chain, a lot of shouting, and finally some respect. The watcher tells you who passed through before you.",
            "Ланцюг із відер, багато крику й нарешті трохи поваги. Спостерігач каже, хто пройшов тут перед тобою.",
            { foe: -1 },
          ),
          out(
            2,
            "The water is the wrong kind. The flames flare up.",
            "Вода не тієї якості. Полум'я спалахує сильніше.",
            { health: -3, gold: -10 },
          ),
        ],
      },
    ],
  },
];
