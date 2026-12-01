import { both, out, leave } from "../helpers.js";

export const leonardoEvents = [
  {
    id: "leo_rooftop",
    hero: "leonardo",
    icon: "swordman",
    tint: "#2f7fd8",
    weight: 1,
    title: both("Rooftop patrol", "Патруль на дахах"),
    text: both(
      "Under a full moon, four shapes crouch on the edge of a water tower. The one in the blue mask raises a hand, and the others freeze. He has noticed you, and after a long moment he waves you up to join the patrol.",
      "Під повним місяцем на краю водонапірної вежі присіли четверо постатей. Той, що в синій масці, піднімає руку, і решта завмирають. Він помітив тебе й за мить махає, щоб ти приєднався до патруля.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Follow his lead", "Діяти за його командою"),
        outcomes: [
          out(
            3,
            "You move as a team, one signal at a time. By dawn you understand how a good leader turns four fighters into one.",
            "Ви рухаєтеся як команда, сигнал за сигналом. До світанку ти розумієш, як добрий лідер перетворює чотирьох бійців на одного.",
            { card: "ally" },
          ),
          out(
            2,
            "You miss a signal and land in a dumpster. The team pulls you out, still laughing.",
            "Ти пропускаєш сигнал і падаєш у сміттєвий бак. Команда витягає тебе, досі сміючись.",
            { health: -3, card: "own" },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Scout ahead alone", "Розвідати попереду самому"),
        outcomes: [
          out(
            3,
            "You find a smugglers' stash on the next roof and share the news. They let you keep a cut.",
            "На сусідньому даху ти знаходиш схованку контрабандистів і повідомляєш про це. Тобі дозволяють залишити частку.",
            { gold: 50 },
          ),
          out(
            2,
            "The smugglers find you first. The team arrives just in time, but not before you collect a few bruises.",
            "Контрабандисти знаходять тебе першими. Команда встигає вчасно, але ти встигаєш набити кілька синців.",
            { health: -4, gold: 25 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Share a late-night snack", "Розділити нічний перекус"),
        outcomes: [
          out(
            3,
            "Cold pizza tastes better on a rooftop. You rest while the city hums below.",
            "Холодна піца смакує краще на даху. Ти відпочиваєш, поки внизу гуде місто.",
            { health: 5 },
          ),
          out(
            2,
            "The snack disappears fast, but someone slips you a few coins for the road.",
            "Перекус зникає швидко, але хтось тицяє тобі кілька монет на дорогу.",
            { health: 2, gold: 20 },
          ),
        ],
      },
      leave(
        "You climb down the fire escape. When you look up, the roof is empty.",
        "Ти спускаєшся пожежною драбиною. Коли озираєшся, дах уже порожній.",
      ),
    ],
  },
  {
    id: "leo_sensei",
    hero: "leonardo",
    icon: "monkFace",
    tint: "#b8433a",
    weight: 1,
    title: both("The old master", "Старий майстер"),
    text: both(
      "In a quiet room lit by candles, an old master in a red robe sits with his eyes closed. Without opening them, he tells you exactly how many steps you took to get here and how many of them were wasted.",
      "У тихій кімнаті при свічках сидить старий майстер у червоному вбранні із заплющеними очима. Не розплющуючи їх, він каже тобі, скільки саме кроків ти зробив сюди і скільки з них були марними.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Meditate with him", "Медитувати разом із ним"),
        outcomes: [
          out(
            3,
            "You begin to feel every space around you. When you open your eyes, you know where to stand.",
            "Ти починаєш відчувати кожну клітинку навколо. Коли розплющуєш очі, ти знаєш, де стати.",
            { card: "ally" },
          ),
          out(
            2,
            "You fall asleep. He lets you, and you wake up remarkably refreshed.",
            "Ти засинаєш. Він дозволяє, і ти прокидаєшся напрочуд бадьорим.",
            { health: 6 },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Ask for a sparring match", "Попросити про спаринг"),
        outcomes: [
          out(
            3,
            "He does not get up. You still end up on the floor. Somehow you learned something from it.",
            "Він навіть не встає. Ти однаково опиняєшся на підлозі. Але чомусь чогось навчився.",
            { health: -2, card: "ally" },
          ),
          out(
            2,
            "A single tap of his staff sends you across the room. He nods and points at your own bad habits.",
            "Один дотик його палиці відкидає тебе через усю кімнату. Він киває й вказує на твої власні погані звички.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Let go of a bad habit", "Відпустити погану звичку"),
        remove: true,
        gold: 0,
        text: both(
          "He listens, nods once, and the habit is simply gone, like a candle blown out.",
          "Він слухає, один раз киває, і звичка просто зникає, як задута свічка.",
        ),
      },
      leave(
        "You bow and leave. He does not open his eyes, but he bows back.",
        "Ти вклоняєшся й ідеш. Він не розплющує очей, але вклоняється у відповідь.",
      ),
    ],
  },
  {
    id: "leo_plan",
    hero: "leonardo",
    icon: "scrollUnfurled",
    tint: "#5a8fd0",
    weight: 1,
    title: both("I have a plan", "У мене є план"),
    text: both(
      "On a checkered floor that looks like a giant chessboard, a young swordsman in a blue mask is moving pieces with the tip of his blade. He looks up and asks if you want to hear the plan. It has seven steps, and step four is very important.",
      "На картатій підлозі, схожій на величезну шахівницю, молодий мечник у синій масці пересуває фігури кінчиком клинка. Він підводить погляд і питає, чи хочеш ти почути план. У ньому сім кроків, і четвертий дуже важливий.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Listen to the whole plan", "Вислухати весь план"),
        outcomes: [
          out(
            3,
            "It is a very good plan. You borrow a piece of it for yourself.",
            "Це дуже добрий план. Ти позичаєш його частину для себе.",
            { card: "ally" },
          ),
          out(
            2,
            "Somewhere around step five you realize your own tactics need work, and you rethink one of them.",
            "Десь на п'ятому кроці ти розумієш, що твоя власна тактика потребує доробки, і переосмислюєш одну з карт.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Challenge him to a game", "Викликати його на партію"),
        cost: 15,
        outcomes: [
          out(
            3,
            "You win, which surprises both of you. He pays the bet with honor.",
            "Ти перемагаєш, і це дивує вас обох. Він чесно віддає ставку.",
            { gold: 45 },
          ),
          out(
            2,
            "He wins in eleven moves but shows you how, which is worth more than the coins.",
            "Він перемагає за одинадцять ходів, але показує тобі як, і це варте більше за монети.",
            { card: "ally" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Pocket a chess piece", "Поцупити шахову фігуру"),
        outcomes: [
          out(
            3,
            "The piece is solid silver. Nobody notices until you are long gone.",
            "Фігура з чистого срібла. Ніхто не помічає, доки ти не опиняєшся далеко.",
            { gold: 40 },
          ),
          out(
            2,
            "The flat of a blade taps your wrist. You put the piece back and rub the bruise.",
            "Плазом клинка тебе стукають по зап'ястку. Ти повертаєш фігуру й тереш синець.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You wish him luck with step four and walk away.",
        "Ти бажаєш йому успіху з четвертим кроком і йдеш далі.",
      ),
    ],
  },
];
