import { both, out } from "../helpers.js";

export const spikeEvents = [
  {
    id: "spike_crypt",
    hero: "spike",
    icon: "ghost",
    tint: "#d6336c",
    weight: 1,
    title: both("Seek the shadows", "Шукай тіні"),
    text: both(
      "In a crypt full of candles, a bleached-blond vampire in a long leather coat lounges on a sarcophagus, smoking. He says he is bored, and that a good fight would really cheer him up.",
      "У склепі, повному свічок, вампір із вибіленим волоссям і в довгому шкіряному плащі розвалився на саркофазі й курить. Він каже, що йому нудно і що добра бійка дуже підняла б йому настрій.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Give him his fight", "Дати йому бійку"),
        outcomes: [
          out(
            3,
            "He fights dirty and grins the whole time. You pick up a few of his tricks.",
            "Він б'ється брудно й увесь час шкіриться. Ти переймаєш кілька його прийомів.",
            { health: -3, card: "ally" },
          ),
          out(
            2,
            "He wins. He seems pleased and tosses you a few coins for the entertainment.",
            "Він перемагає. Здається, він задоволений і кидає тобі кілька монет за розвагу.",
            { health: -5, gold: 25 },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Play cards with him", "Зіграти з ним у карти"),
        cost: 15,
        outcomes: [
          out(
            3,
            "You win, and he pays up in stolen gold, grumbling.",
            "Ти виграєш, і він, бурчачи, розплачується краденим золотом.",
            { gold: 45 },
          ),
          out(
            2,
            "He cheats. You both know it. He laughs and shares a story about how to fight in the dark.",
            "Він шахрує. Ви обидва це знаєте. Він сміється й розповідає, як битися в темряві.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Steal his lighter and run",
          "Поцупити його запальничку й тікати",
        ),
        outcomes: [
          out(
            3,
            "An antique lighter. A pawnbroker pays well and asks no questions.",
            "Старовинна запальничка. Лихвар добре платить і нічого не питає.",
            { gold: 30 },
          ),
          out(
            2,
            "He catches you at the door and teaches you a lesson about dirty fighting.",
            "Він ловить тебе біля дверей і дає урок брудної бійки.",
            { health: -4, card: "own" },
          ),
        ],
      },
    ],
  },
  {
    id: "spike_drusilla",
    hero: "spike",
    icon: "crystalBall",
    tint: "#8a2a5a",
    weight: 1,
    title: both("The sight", "Видіння"),
    text: both(
      "A pale woman in a lace dress dances alone in a ruined garden. She stops, stares through you, and says the stars have told her all about you, especially the parts you would rather keep secret.",
      "Бліда жінка в мереживній сукні танцює сама в занедбаному саду. Вона зупиняється, дивиться крізь тебе й каже, що зорі розповіли їй про тебе все, особливо те, що ти волів би приховати.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Listen to her prophecy", "Вислухати її пророцтво"),
        outcomes: [
          out(
            3,
            "Her words are strange, but one of them shows you exactly where your enemy will be.",
            "Її слова дивні, але одне з них точно показує, де буде твій ворог.",
            { card: "ally" },
          ),
          out(
            2,
            "The vision gives you a terrible headache and an uncomfortable truth about yourself.",
            "Видіння дарує тобі жахливий головний біль і неприємну правду про себе.",
            { health: -3, card: "own" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Let her take a secret", "Дозволити їй забрати таємницю"),
        remove: true,
        gold: 0,
        text: both(
          "She plucks one move from your mind like a flower and wanders off humming.",
          "Вона зриває з твоєї голови один прийом, мов квітку, і йде, наспівуючи.",
        ),
      },
      {
        icon: "sun",
        label: both("Dance with her", "Потанцювати з нею"),
        outcomes: [
          out(
            3,
            "She leads in this strange waltz. Afterwards your feet do one thing differently.",
            "У цьому дивному вальсі веде вона. Після нього твої ноги дещо роблять інакше.",
            { lose: true, card: "any" },
          ),
          out(
            2,
            "The dance turns into her nightmare, and you are in it. She leaves you a jewel as an apology.",
            "Танець перетворюється на її кошмар, і ти в ньому. На вибачення вона лишає тобі коштовність.",
            { health: -4, gold: 25 },
          ),
        ],
      },
    ],
  },
  {
    id: "spike_rush",
    hero: "spike",
    icon: "hornedSkull",
    tint: "#b02a4a",
    weight: 1,
    title: both("The rush", "Шал"),
    text: both(
      "Smoke curls out of an alley. Someone inside is clearly enjoying a brawl with half a dozen thugs and shouting that this is the best night he has had in years.",
      "З провулка в'ється дим. Хтось усередині явно насолоджується бійкою з півдесятком головорізів і кричить, що це найкраща ніч за багато років.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Jump into the brawl", "Кинутися в бійку"),
        outcomes: [
          out(
            3,
            "Back to back, you clear the alley. He nods at you with grudging respect.",
            "Спина до спини ви очищаєте провулок. Він неохоче, але шанобливо тобі киває.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "You take most of the hits. The thugs drop their wallets as they run.",
            "Більшість ударів дістається тобі. Тікаючи, головорізи кидають гаманці.",
            { health: -5, gold: 35 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Wait it out in the shadows", "Перечекати в тіні"),
        outcomes: [
          out(
            3,
            "Nobody notices you. You rest until the street goes quiet.",
            "Ніхто тебе не помічає. Ти відпочиваєш, доки вулиця не стихає.",
            { first: "p1" },
          ),
          out(
            2,
            "A coin rolls out of the alley and stops at your feet.",
            "З провулка викочується монета й зупиняється біля твоїх ніг.",
            { gold: 20 },
          ),
        ],
      },
    ],
  },
];
