import { both, out, leave } from "../helpers.js";

export const the_genieEvents = [
  {
    id: "genie_lamp",
    hero: "the-genie",
    icon: "candleFlame",
    tint: "#9a5bd6",
    weight: 1,
    title: both("Back in the lamp", "Назад у лампу"),
    text: both(
      "A golden lamp lies on a velvet cushion in an empty tent. As you lean closer, a weary voice inside asks you very politely not to rub it. It has only just got comfortable.",
      "У порожньому наметі на оксамитовій подушці лежить золота лампа. Коли ти нахиляєшся ближче, втомлений голос зсередини дуже ввічливо просить її не терти. Він щойно влаштувався зручно.",
    ),
    choices: [
      {
        icon: "robberHand",
        label: both("Rub it anyway", "Однаково потерти"),
        outcomes: [
          out(
            3,
            "Smoke pours out and becomes a towering figure with a beard of flame. Grumbling, it grants you a small but useful trick.",
            "Вирує дим і стає велетенською постаттю з полум'яною бородою. Бурмочучи, вона дарує тобі невеликий, але корисний прийом.",
            { card: "ally" },
          ),
          out(
            2,
            "The spirit is furious. It grants your wish for 'a little excitement' far too literally.",
            "Дух розлючений. Твоє бажання «трохи пригод» він виконує надто буквально.",
            { health: -5, gold: 30 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Leave it in peace", "Залишити її в спокої"),
        outcomes: [
          out(
            3,
            "A grateful sigh comes from the lamp, and a few gold coins roll out of the spout.",
            "З лампи лунає вдячне зітхання, і з носика викочується кілька золотих монет.",
            { gold: 40 },
          ),
          out(
            2,
            "The tent is quiet and warm. You rest there for a while.",
            "У наметі тихо й тепло. Ти трохи відпочиваєш.",
            { health: 4 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Wish away a bad habit",
          "Побажати позбутися поганої звички",
        ),
        remove: true,
        gold: 0,
        text: both(
          "Granted, says the lamp, a little smugly. One of your habits simply stops existing.",
          "Виконано, трохи самовдоволено каже лампа. Одна з твоїх звичок просто перестає існувати.",
        ),
      },
      leave(
        "You back out of the tent. The lamp snores.",
        "Ти задкуєш із намету. Лампа хропе.",
      ),
    ],
  },
  {
    id: "genie_freed",
    hero: "the-genie",
    icon: "hornedSkull",
    tint: "#e0573b",
    weight: 1,
    title: both("I am freed", "Я вільний"),
    text: both(
      "Chains of light snap one after another in the night sky, and a vast figure of smoke and fire stretches for the first time in a thousand years. It looks down at you with very bright eyes and asks what it should do first with its freedom.",
      "У нічному небі один за одним рвуться ланцюги світла, і величезна постать із диму й вогню вперше за тисячу років розправляє плечі. Вона дивиться на тебе дуже яскравими очима й питає, що їй спершу зробити зі своєю свободою.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both(
          "Suggest it fights beside you",
          "Запропонувати битися поруч",
        ),
        outcomes: [
          out(
            3,
            "It laughs and shows you a taste of what unchained power feels like.",
            "Вона сміється й дає тобі відчути, якою буває сила без кайданів.",
            { card: "ally" },
          ),
          out(
            2,
            "It gets carried away. The blast knocks you off your feet, but it apologizes with gold.",
            "Вона захоплюється. Вибух збиває тебе з ніг, але вона перепрошує золотом.",
            { health: -4, gold: 45 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Suggest it takes a rest", "Запропонувати відпочити"),
        outcomes: [
          out(
            3,
            "It conjures a feast under the stars and insists you eat first.",
            "Вона чаклує бенкет під зорями й наполягає, щоб ти поїв першим.",
            { health: 7 },
          ),
          out(
            2,
            "It has forgotten how food works. The feast is mostly sand, but there is a coin in every bowl.",
            "Вона забула, як працює їжа. Бенкет здебільшого з піску, але в кожній мисці лежить монета.",
            { gold: 30 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Ask about its prison", "Розпитати про її в'язницю"),
        outcomes: [
          out(
            3,
            "It tells you how it bent every wish to its own ends. You learn something about patience.",
            "Вона розповідає, як вигинала кожне бажання на свою користь. Ти дізнаєшся дещо про терпіння.",
            { card: "own" },
          ),
          out(
            2,
            "The memories make it angry. You leave quickly, a little singed.",
            "Спогади її злять. Ти швидко йдеш, трохи обпалений.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You wish it luck and walk on. Behind you, the sky glows for hours.",
        "Ти бажаєш їй успіху й ідеш далі. Позаду небо світиться ще кілька годин.",
      ),
    ],
  },
  {
    id: "genie_wishes",
    hero: "the-genie",
    icon: "crystalBall",
    tint: "#5b3fa8",
    weight: 1,
    title: both("Wishing for more wishes", "Бажання на більше бажань"),
    text: both(
      "A grinning spirit floats above a pile of golden lamps. It offers you one wish, then pauses and adds that it is open to negotiation, as long as you read the terms very carefully.",
      "Над купою золотих ламп ширяє усміхнений дух. Він пропонує тобі одне бажання, потім робить паузу й додає, що готовий торгуватися, якщо ти дуже уважно прочитаєш умови.",
    ),
    choices: [
      {
        icon: "twoCoins",
        label: both("Wish for gold", "Побажати золота"),
        outcomes: [
          out(
            3,
            "Gold pours from the sky. Some of it is even yours.",
            "Золото сиплеться з неба. Частина його навіть твоя.",
            { gold: 55 },
          ),
          out(
            2,
            "It is exactly one gold coin. You did not specify how much.",
            "Це рівно одна золота монета. Ти не уточнив, скільки саме.",
            { gold: 10 },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Wish for power", "Побажати сили"),
        outcomes: [
          out(
            3,
            "Power surges through you and settles into a new technique.",
            "Сила наповнює тебе й складається в новий прийом.",
            { card: "ally" },
          ),
          out(
            2,
            "The power is real but it does not fit you well. It hurts on the way in.",
            "Сила справжня, але не дуже тобі пасує. Вона болить, поки входить.",
            { health: -4, card: "ally" },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Wish for more wishes", "Побажати більше бажань"),
        cost: 15,
        outcomes: [
          out(
            3,
            "The spirit roars with laughter and, impressed, grants you a little of everything.",
            "Дух регоче й, вражений, дарує тобі всього потроху.",
            { gold: 30, health: 4 },
          ),
          out(
            2,
            "That is against the rules. The spirit keeps your coins as a fine.",
            "Це проти правил. Дух залишає твої монети собі як штраф.",
            { health: 2 },
          ),
        ],
      },
      leave(
        "You decline. The spirit shrugs and goes back to polishing its lamps.",
        "Ти відмовляєшся. Дух знизує плечима й повертається до полірування ламп.",
      ),
    ],
  },
];
