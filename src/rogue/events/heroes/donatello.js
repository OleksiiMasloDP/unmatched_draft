import { both, out } from "../helpers.js";

export const donatelloEvents = [
  {
    id: "donatello_wagon",
    hero: "donatello",
    icon: "crossedSwords",
    tint: "#a855f7",
    weight: 1,
    title: both("The custom van", "Саморобний фургон"),
    text: both(
      "A battered orange van covered in bolted-on gadgets screeches to a stop beside you. The driver leans out, goggles on his forehead, and asks if you need a lift somewhere dangerous.",
      "Пом'ятий помаранчевий фургон, обвішаний прикрученими ґаджетами, з вереском зупиняється поруч. Водій із окулярами на лобі визирає й питає, чи не треба тебе підкинути кудись, де небезпечно.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Ride along", "Поїхати з ним"),
        outcomes: [
          out(
            3,
            "He drives straight through a gang of thugs and teaches you how to do the same on foot.",
            "Він проїжджає просто крізь банду головорізів і вчить тебе робити те саме пішки.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "The brakes were still a prototype.",
            "Гальма були ще прототипом.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Pay for a shortcut", "Заплатити за короткий шлях"),
        cost: 15,
        outcomes: [
          out(
            3,
            "He knows every tunnel under the city. You arrive rested.",
            "Він знає кожен тунель під містом. Ти прибуваєш відпочилим.",
            { first: "p1" },
          ),
          out(
            2,
            "The shortcut ends in a sewer. He gives your money back, at least.",
            "Короткий шлях закінчується в каналізації. Принаймні він повертає гроші.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "crowbar",
        label: both("Help him fix the engine", "Допомогти полагодити двигун"),
        outcomes: [
          out(
            3,
            "He pays you in spare parts that sell for good money.",
            "Він розраховується запчастинами, які добре продаються.",
            { gold: 35 },
          ),
          out(
            2,
            "The engine explodes. To make up for it, he hands you one of his gadgets.",
            "Двигун вибухає. На відшкодування він дає тобі один зі своїх пристроїв.",
            { health: -4, card: "ally" },
          ),
        ],
      },
    ],
  },
  {
    id: "donatello_lab",
    hero: "donatello",
    icon: "boltSpellCast",
    tint: "#9b6bd6",
    weight: 1,
    title: both("The underground lab", "Підземна лабораторія"),
    text: both(
      "Behind a sewer grate, monitors glow over a desk buried in blueprints, wires and cold pizza. Someone left a half-finished device blinking on the table.",
      "За каналізаційною решіткою світяться монітори над столом, заваленим кресленнями, дротами й холодною піцою. Хтось залишив на столі недороблений пристрій, що блимає.",
    ),
    choices: [
      {
        icon: "boltSpellCast",
        label: both("Finish the device", "Доробити пристрій"),
        outcomes: [
          out(
            3,
            "It hums to life. You keep the blueprint and the trick behind it.",
            "Він оживає з гудінням. Ти забираєш креслення й ідею, що за ним стоїть.",
            { card: "ally" },
          ),
          out(2, "It was a grenade.", "Це була граната.", { health: -4 }),
        ],
      },
      {
        icon: "cardDraw",
        label: both("Study the blueprints", "Вивчити креслення"),
        outcomes: [
          out(
            3,
            "Brilliant notes in the margins sharpen one of your own techniques.",
            "Блискучі нотатки на полях вдосконалюють один із твоїх прийомів.",
            { card: "own" },
          ),
          out(
            2,
            "You understand none of it, but one line sticks in your head and pushes something else out.",
            "Ти нічого не розумієш, але один рядок застрягає в голові й витісняє щось інше.",
            { lose: true, card: "any" },
          ),
        ],
      },
    ],
  },
  {
    id: "donatello_robot",
    hero: "donatello",
    icon: "cardRandom",
    tint: "#e0a840",
    weight: 1,
    title: both("The tin guardian", "Бляшаний вартовий"),
    text: both(
      "A clunky robot with a striped visor stands guard among dangling cables. It crosses its arms, scans you with a beep and waits for the password.",
      "Незграбний робот зі смугастим візором стоїть на варті серед звислих кабелів. Він схрещує руки, сканує тебе з писком і чекає пароля.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Force your way past", "Прорватися силоміць"),
        outcomes: [
          out(
            2,
            "It is stronger than it looks. Much stronger.",
            "Він сильніший, ніж здається. Набагато сильніший.",
            { health: -4 },
          ),
          out(
            3,
            "You find the off switch. Behind it lies a stash of spare parts worth a lot.",
            "Ти знаходиш вимикач. За роботом схованка з деталями, що чимало коштують.",
            { gold: 40, health: -2 },
          ),
        ],
      },
      {
        icon: "cardPlay",
        label: both("Guess the password", "Вгадати пароль"),
        outcomes: [
          out(
            3,
            "It steps aside and, with a cheerful beep, shows you a combat routine it learned.",
            "Він відступає й із веселим писком показує бойовий прийом, якого навчився.",
            { card: "ally" },
          ),
          out(
            2,
            "Wrong password. It politely escorts you out, a little too firmly.",
            "Пароль неправильний. Він чемно виводить тебе, але трохи надто міцно.",
            { first: "p2" },
          ),
        ],
      },
    ],
  },
];
