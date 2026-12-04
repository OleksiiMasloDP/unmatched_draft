import { both, out, leave } from "../helpers.js";

export const rosieEvents = [
  {
    id: "rosie_factory",
    hero: "rosie-the-riveter",
    icon: "muscleUp",
    tint: "#3a6ac9",
    weight: 1,
    title: both("The night shift", "Нічна зміна"),
    text: both(
      "A factory hums through the night. Welders, riveters and machinists are racing to finish something enormous before dawn. The foreman is short of hands.",
      "Фабрика гуде всю ніч. Зварники, клепальники й токарі поспішають закінчити щось величезне до світанку. Бригадирові бракує рук.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Join the shift", "Стати до зміни"),
        outcomes: [
          out(
            3,
            "By morning the machine is done, and one of the welders decides to come along with you.",
            "До ранку машина готова, і одна зі зварниць вирішує піти з тобою.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "A loose rivet, a slip, a burn.",
            "Незакріплена заклепка, необережний рух, опік.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell your skills", "Продати свої навички"),
        outcomes: [
          out(
            3,
            "The foreman pays double for the rush job.",
            "Бригадир платить подвійно за термінову роботу.",
            { gold: 40 },
          ),
          out(
            2,
            "You work all night and get paid in promises.",
            "Ти працюєш усю ніч, а платять тобі обіцянками.",
            { health: -3 },
          ),
        ],
      },
      leave("You leave them to their work.", "Ти лишаєш їх працювати."),
    ],
  },
  {
    id: "rosie_flag",
    hero: "rosie-the-riveter",
    icon: "punch",
    tint: "#c9403a",
    weight: 1,
    title: both("The award ceremony", "Церемонія нагородження"),
    text: both(
      "On a windy square a crowd gathers under red banners. A woman in overalls, with a welding mask under her arm, is about to receive an award for excellence. She waves you over.",
      "На вітряній площі під червоними прапорами збирається натовп. Жінка в комбінезоні, зі зварювальною маскою під пахвою, ось-ось отримає нагороду за відмінну роботу. Вона махає тобі.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Stand beside her", "Стати поруч із нею"),
        outcomes: [
          out(
            3,
            "The crowd cheers for both of you. Spirits rise, and so does your strength.",
            "Натовп вітає вас обох. Дух піднімається, а з ним і твої сили.",
            { health: 6 },
          ),
          out(
            2,
            "The crowd pushes forward, and you end up under it.",
            "Натовп тисне вперед, і ти опиняєшся під ним.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Ask about her work", "Розпитати про її роботу"),
        outcomes: [
          out(
            3,
            "She shows you a trick or two that you will never forget.",
            "Вона показує тобі кілька прийомів, яких ти ніколи не забудеш.",
            { card: "own" },
          ),
          out(
            2,
            "She is too busy and the guards move you along.",
            "Їй ніколи, і варта тебе відтісняє.",
            { health: -2 },
          ),
        ],
      },
      leave(
        "You clap with the others and move on.",
        "Ти аплодуєш разом з усіма й ідеш далі.",
      ),
    ],
  },
  {
    id: "rosie_hush",
    hero: "rosie-the-riveter",
    icon: "robberHand",
    tint: "#d9a03a",
    weight: 1,
    title: both("Loose lips", "Довгий язик"),
    text: both(
      "In a tavern two strangers whisper about a secret shipment and where it will be unloaded tonight. Behind them a poster warns: careless talk costs lives.",
      "У таверні двоє незнайомців шепочуться про таємну поставку й про те, де її розвантажать цієї ночі. За ними плакат попереджає: необережні слова коштують життів.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Get to the shipment first", "Дістатися поставки першим"),
        outcomes: [
          out(
            3,
            "The crates are full and nobody is guarding them.",
            "Ящики повні, і їх ніхто не охороняє.",
            { gold: 40 },
          ),
          out(
            2,
            "It was a trap for anyone who listened.",
            "Це була пастка для тих, хто підслуховував.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Warn the authorities", "Попередити владу"),
        outcomes: [
          out(
            3,
            "An officer thanks you and assigns a capable helper to your road.",
            "Офіцер дякує й дає тобі в дорогу вправного помічника.",
            { card: "ally" },
          ),
          out(
            2,
            "The strangers notice you leaving and follow.",
            "Незнайомці помічають, що ти йдеш, і рушають слідом.",
            { health: -4 },
          ),
        ],
      },
      leave(
        "You finish your drink and say nothing.",
        "Ти допиваєш і нічого не кажеш.",
      ),
    ],
  },
];
