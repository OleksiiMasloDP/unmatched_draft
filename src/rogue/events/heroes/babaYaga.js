import { both, out } from "../helpers.js";

export const babaYagaEvents = [
  {
    id: "baba_hut",
    hero: "baba-yaga",
    icon: "candleFlame",
    tint: "#8a7a9a",
    weight: 1,
    title: both("The hut on chicken legs", "Хатинка на курячих ніжках"),
    text: both(
      "A crooked hut stands on two enormous bird legs at the edge of the forest, its back to you. A rhyme is carved into the fence: ask it nicely to turn around, and mind your manners inside.",
      "На краю лісу на двох величезних пташиних ногах стоїть крива хатинка, повернута до тебе задом. На паркані вирізаний віршик: чемно попроси її повернутися й поводься пристойно всередині.",
    ),
    choices: [
      {
        icon: "openBook",
        label: both("Ask it to turn around", "Попросити повернутися"),
        outcomes: [
          out(
            3,
            "The hut creaks around. Its owner feeds you, sets you a task, and pays you in a strange lesson.",
            "Хатинка зі скрипом повертається. Господиня годує тебе, дає завдання й платить дивним уроком.",
            { card: "ally", health: 2 },
          ),
          out(
            2,
            "You forgot to say please. The hut kicks.",
            "Ти забув сказати «будь ласка». Хатинка хвицає.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Sneak around the back", "Прокрастися з тилу"),
        outcomes: [
          out(
            2,
            "You find a chest of old coins under the porch.",
            "Під ґанком ти знаходиш скриню старих монет.",
            { gold: 40 },
          ),
          out(
            3,
            "A bony hand grabs your collar through the window.",
            "Кістлява рука хапає тебе за комір крізь вікно.",
            { health: -5, gold: 10 },
          ),
        ],
      },
    ],
  },
  {
    id: "baba_bones",
    hero: "baba-yaga",
    icon: "skullCrossedBones",
    tint: "#c9a04a",
    weight: 1,
    title: both("Reading the bones", "Ворожіння на кістках"),
    text: both(
      "Glowing skulls hang from the rafters. An old woman blows on a handful of knucklebones and offers to read your fate, for a price she will name afterwards.",
      "Під стелею висять палаючі черепи. Стара дмухає на жменю кісточок і пропонує прочитати твою долю за ціну, яку назве потім.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Hear your fate", "Вислухати свою долю"),
        outcomes: [
          out(
            3,
            "She tells you which blow is coming next. You will not forget it.",
            "Вона каже, який удар буде наступним. Ти цього не забудеш.",
            { card: "own", health: -2 },
          ),
          out(
            2,
            "The price is a few years of your life. You feel every one of them.",
            "Ціна — кілька років твого життя. Ти відчуваєш кожен із них.",
            { maxHp: -3 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Pay in gold instead", "Заплатити золотом"),
        cost: 20,
        outcomes: [
          out(
            3,
            "She bites the coin, nods and shows you a trick from the old stories.",
            "Вона кусає монету, киває й показує прийом зі старих казок.",
            { card: "ally" },
          ),
          out(
            2,
            "She keeps the gold and laughs at you, then tells you one thing about your next enemy for free.",
            "Вона забирає золото й сміється з тебе, а потім задарма каже дещо про твого наступного ворога.",
            { foe: -1 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Steal a knucklebone", "Поцупити кісточку"),
        outcomes: [
          out(
            3,
            "The bone is carved gold underneath the dirt.",
            "Під брудом кісточка виявляється різьбленим золотом.",
            { gold: 40 },
          ),
          out(
            2,
            "The bone screams. So do you, once the curse kicks in.",
            "Кісточка кричить. І ти теж, коли діє прокляття.",
            { foe: 1 },
          ),
        ],
      },
    ],
  },
  {
    id: "baba_egg",
    hero: "baba-yaga",
    icon: "magnifyingGlass",
    tint: "#9a6a4a",
    weight: 1,
    title: both("The needle in the egg", "Голка в яйці"),
    text: both(
      "A black goat guards a nest where a duck sits on a single glowing egg. Legend says a deathless man hid his death inside an egg, inside a duck, inside something like this.",
      "Чорний цап стереже гніздо, де качка сидить на єдиному світному яйці. Кажуть, безсмертний сховав свою смерть у яйці, в качці, в чомусь такому.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Take the egg", "Забрати яйце"),
        outcomes: [
          out(
            3,
            "The goat lets you pass. The egg hums with stolen life, and some of it flows into you.",
            "Цап пропускає тебе. Яйце гуде від украденого життя, і частина його переходить у тебе.",
            { maxHp: 4 },
          ),
          out(2, "The goat does not let you pass.", "Цап тебе не пропускає.", {
            health: -5,
          }),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Leave an offering", "Залишити пожертву"),
        outcomes: [
          out(
            3,
            "The goat bows its horns. Someone deathless now owes you a favor.",
            "Цап схиляє роги. Тепер хтось безсмертний винен тобі послугу.",
            { card: "ally" },
          ),
          out(
            2,
            "The duck eats your offering and nothing else happens.",
            "Качка з'їдає пожертву, і більше нічого не стається.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
];
