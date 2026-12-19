import { both, out } from "../helpers.js";

export const hellboyEvents = [
  {
    id: "hellboy_pancakes",
    hero: "hellboy",
    icon: "bread",
    tint: "#e08a3a",
    weight: 1,
    title: both("Breakfast at the bureau", "Сніданок у бюро"),
    text: both(
      "In the kitchen of a secret bureau someone has left a plate of pancakes with strawberry eyes and a chocolate frown. A note says: do not touch. Your stomach disagrees.",
      "На кухні таємного бюро хтось залишив тарілку млинців з очима з полуниці й шоколадною гримасою. Записка каже: не чіпати. Твій шлунок не згоден.",
    ),
    choices: [
      {
        icon: "uncertainty",
        label: both("Lift the plate", "Підняти тарілку"),
        outcomes: [
          out(
            3,
            "Nobody comes. Under the plate lies a red stone charm, warm to the touch.",
            "Ніхто не приходить. Під тарілкою лежить оберіг із червоного каменю, теплий на дотик.",
            { maxHp: 3 },
          ),
          out(
            2,
            "Their owner walks in, big and red, and silently points at the note. You forget what you were about to do.",
            "Заходить їхній власник, великий і червоний, і мовчки показує на записку. Ти забуваєш, що збирався зробити.",
            { lose: true },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Leave a thank-you note", "Залишити подяку"),
        outcomes: [
          out(
            3,
            "An agent sees your good manners and offers to help on your road.",
            "Агент бачить твої манери й пропонує допомогу в дорозі.",
            { card: "ally" },
          ),
          out(
            2,
            "Nobody reads it. You leave hungry.",
            "Ніхто її не читає. Ти йдеш голодним.",
            { first: "p2" },
          ),
        ],
      },
    ],
  },
  {
    id: "hellboy_skull",
    hero: "hellboy",
    icon: "hornedSkull",
    tint: "#c9402e",
    weight: 1,
    title: both("A glimpse of the pit", "Погляд у безодню"),
    text: both(
      "A burning skull floats above an old altar. In its flames you see a throne, a crown, and a future that looks a lot like the end of the world. It whispers that all this could be yours.",
      "Над старим вівтарем ширяє палаючий череп. У його полум'ї ти бачиш трон, корону й майбутнє, дуже схоже на кінець світу. Він шепоче, що все це може бути твоїм.",
    ),
    choices: [
      {
        icon: "crownedSkull",
        label: both("Accept the crown", "Прийняти корону"),
        outcomes: [
          out(
            3,
            "Power floods through you. For now, you can control it.",
            "Сила переповнює тебе. Поки що ти можеш її контролювати.",
            { card: "own", health: -3 },
          ),
          out(
            2,
            "The fire was not meant for you.",
            "Цей вогонь був не для тебе.",
            { maxHp: -3 },
          ),
        ],
      },
      {
        icon: "crossedSwords",
        label: both("Smash the skull", "Розбити череп"),
        outcomes: [
          out(
            3,
            "It shatters into gold dust. Destiny can wait.",
            "Він розсипається на золотий пил. Доля може почекати.",
            { gold: 40 },
          ),
          out(2, "The skull bites back.", "Череп кусається у відповідь.", {
            health: -5,
          }),
        ],
      },
    ],
  },
  {
    id: "hellboy_fist",
    hero: "hellboy",
    icon: "punch",
    tint: "#b0503a",
    weight: 1,
    title: both("The stone hand", "Кам'яна рука"),
    text: both(
      "In a ruined church lies a huge hand of red stone, as heavy as a coffin. Locals say it opens any door, even the ones that should stay shut.",
      "У зруйнованій церкві лежить величезна рука з червоного каменю, важка, як труна. Місцеві кажуть, що вона відчиняє будь-які двері, навіть ті, що мають лишатися зачиненими.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Try to lift it", "Спробувати підняти"),
        outcomes: [
          out(
            3,
            "It moves. Behind the altar, a hidden door swings open onto a treasure room.",
            "Вона зрушує. За вівтарем відчиняються таємні двері до скарбниці.",
            { gold: 40 },
          ),
          out(
            2,
            "Your back gives out before the stone does.",
            "Спина здається раніше за камінь.",
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Study the carvings", "Дослідити різьблення"),
        outcomes: [
          out(
            3,
            "The carvings tell of a hero who chose his own fate. You take the lesson.",
            "Різьблення розповідає про героя, що сам обрав свою долю. Ти засвоюєш урок.",
            { card: "own" },
          ),
          out(
            2,
            "Something in the dark does not like visitors.",
            "Щось у темряві не любить гостей.",
            { health: -4 },
          ),
        ],
      },
    ],
  },
];
