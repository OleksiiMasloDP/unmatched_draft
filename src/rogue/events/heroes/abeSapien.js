import { both, out, leave } from "../helpers.js";

export const abeSapienEvents = [
  {
    id: "abe_scene",
    hero: "abe-sapien",
    icon: "magnifyingGlass",
    tint: "#9bc23c",
    weight: 1,
    title: both("Do not cross", "Не перетинати"),
    text: both(
      "Yellow tape blocks off a dark alley. Two field agents in vests wave you over: something left claw marks on a car roof, and they could use another pair of eyes.",
      "Жовта стрічка перегороджує темний провулок. Двоє польових агентів у жилетах кличуть тебе: щось залишило сліди кігтів на даху машини, і їм не завадить ще одна пара очей.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Join the sweep", "Приєднатися до зачистки"),
        outcomes: [
          out(
            3,
            "You corner it together. The agents show you how a team covers each other.",
            "Ви разом заганяєте його в кут. Агенти показують, як команда прикриває одне одного.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "It was waiting on the roof above you.",
            "Воно чекало на даху просто над тобою.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sign a witness report", "Підписати свідчення"),
        outcomes: [
          out(
            3,
            "The bureau pays consultants surprisingly well.",
            "Бюро платить консультантам напрочуд щедро.",
            { gold: 30 },
          ),
          out(
            2,
            "Hours of paperwork. At least the coffee was hot.",
            "Години паперової роботи. Зате кава була гаряча.",
            { health: 3 },
          ),
        ],
      },
      leave(
        "You duck under the tape the other way and keep walking.",
        "Ти пірнаєш під стрічку в інший бік і йдеш далі.",
      ),
    ],
  },
  {
    id: "abe_ward",
    hero: "abe-sapien",
    icon: "candleFlame",
    tint: "#c6d84a",
    weight: 1,
    title: both("Cold iron and holy water", "Холодне залізо і свята вода"),
    text: both(
      "Tiny winged shapes circle a rusted horseshoe nailed above a doorway. Beneath it, a vial of water glows faintly. The creatures cannot cross, but they are getting impatient.",
      "Крихітні крилаті постаті кружляють довкола іржавої підкови, прибитої над дверима. Під нею ледь світиться флакон із водою. Створіння не можуть перетнути поріг, але вже втрачають терпіння.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Study the ward", "Вивчити оберіг"),
        outcomes: [
          out(
            3,
            "You learn how to make a ward of your own.",
            "Ти вчишся робити власний оберіг.",
            { card: "ally" },
          ),
          out(
            2,
            "You step too close and the swarm notices you.",
            "Ти підходиш надто близько, і рій тебе помічає.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Drink the water", "Випити воду"),
        outcomes: [
          out(
            3,
            "It is cold and clean, and your wounds close.",
            "Вона холодна й чиста, і твої рани затягуються.",
            { health: 6 },
          ),
          out(2, "The ward breaks. You run.", "Оберіг ламається. Ти тікаєш.", {
            health: -5,
          }),
        ],
      },
      leave(
        "You leave the doorway exactly as you found it.",
        "Ти залишаєш двері точнісінько такими, якими їх знайшов.",
      ),
    ],
  },
  {
    id: "abe_touch",
    hero: "abe-sapien",
    icon: "ghost",
    tint: "#7fc9a8",
    weight: 1,
    title: both("Echoes in the wall", "Відлуння в стіні"),
    text: both(
      "A webbed, green hand rests against an old wall, and the bricks hum under it. A soft voice asks if you would like to hear what this room remembers.",
      "Зелена рука з перетинками лежить на старій стіні, і цегла під нею гуде. Тихий голос питає, чи хочеш ти почути, що пам'ятає ця кімната.",
    ),
    choices: [
      {
        icon: "openBook",
        label: both("Listen", "Послухати"),
        outcomes: [
          out(
            3,
            "You see the last fight held here, and learn from its winner.",
            "Ти бачиш останній бій, що відбувся тут, і вчишся в його переможця.",
            { card: "ally" },
          ),
          out(
            2,
            "The room remembers pain. Now so do you.",
            "Кімната пам'ятає біль. Тепер пам'ятаєш і ти.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both("Search the room instead", "Натомість обшукати кімнату"),
        outcomes: [
          out(
            3,
            "Behind a loose brick, someone hid their savings long ago.",
            "За розхитаною цеглиною хтось колись сховав свої заощадження.",
            { gold: 35 },
          ),
          out(
            2,
            "Nothing but dust and the feeling of being watched.",
            "Нічого, крім пилу й відчуття, що за тобою стежать.",
            { health: -2 },
          ),
        ],
      },
      leave(
        "You thank the voice politely and leave.",
        "Ти ввічливо дякуєш голосу й ідеш.",
      ),
    ],
  },
];
