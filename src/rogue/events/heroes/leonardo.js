import { both, out } from "../helpers.js";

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
        icon: "footsteps",
        label: both(
          "Sit on the edge and watch the city",
          "Сісти на край і дивитися на місто",
        ),
        outcomes: [
          out(
            3,
            "From up here you can see every ambush on your way.",
            "Звідси видно кожну засідку на твоєму шляху.",
            { foe: -1 },
          ),
          out(
            2,
            "A courier mistakes you for his client and hands you an envelope.",
            "Кур'єр плутає тебе зі своїм замовником і вручає конверт.",
            { gold: 20 },
          ),
        ],
      },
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
            { first: "p1" },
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
            "A single tap of his staff sends you across the room. He nods and points at your own mistakes.",
            "Один дотик його палиці відкидає тебе через усю кімнату. Він киває й вказує на твої власні помилки.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "candleFlame",
        label: both(
          "Ask him which of your moves is useless",
          "Спитати, який із твоїх прийомів зайвий",
        ),
        remove: true,
        gold: 0,
        text: both(
          "He listens, nods once, and you stop using that move, like a candle blown out.",
          "Він слухає, один раз киває, і ти більше не повертаєшся до цього прийому. Наче хтось задув свічку.",
        ),
      },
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
    ],
  },
];
