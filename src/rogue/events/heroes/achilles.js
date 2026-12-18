import { both, out } from "../helpers.js";

export const achillesEvents = [
  {
    id: "achilles_brothers",
    hero: "achilles",
    icon: "shakingHands",
    tint: "#d9822b",
    weight: 1,
    title: both("Brothers in arms", "Брати по зброї"),
    text: both(
      "By a campfire, two bronze-helmed warriors lock forearms over an overturned shield, neither giving an inch. The younger one grins and offers you a turn against the winner.",
      "Біля багаття двоє воїнів у бронзових шоломах зчепилися передпліччями над перевернутим щитом, і жоден не поступається. Молодший усміхається й пропонує тобі спробувати сили з переможцем.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Take the challenge", "Прийняти виклик"),
        outcomes: [
          out(
            3,
            "You lose, but with honor. They teach you how they fight side by side.",
            "Ти програєш, але гідно. Вони показують, як б'ються пліч-о-пліч.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "Your arm will remember this for a week.",
            "Твоя рука пам'ятатиме це ще тиждень.",
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both(
          "Sit down at their dice game",
          "Підсісти до їхньої гри в кості",
        ),
        outcomes: [
          out(
            3,
            "Between throws they argue about how to break a shield wall. You listen.",
            "Між кидками вони сперечаються, як проломити стіну щитів. Ти слухаєш.",
            { foe: -1 },
          ),
          out(
            2,
            "They have played together since childhood. Your purse never had a chance.",
            "Вони грають разом із дитинства. Твій гаманець не мав жодного шансу.",
            { gold: -15 },
          ),
        ],
      },
    ],
  },
  {
    id: "achilles_shrine",
    hero: "achilles",
    icon: "laurels",
    tint: "#e0b040",
    weight: 1,
    title: both("The messenger's shrine", "Святиня вісника"),
    text: both(
      "A marble bust in a winged cap watches over a crossroads. Arrows are stuck in the ground around it, left by travellers who wanted swift feet. A bowl at its base holds a few coins.",
      "Мармурове погруддя в крилатому капелюсі стереже роздоріжжя. Довкола в землю встромлені стріли, залишені мандрівниками, що просили прудких ніг. У чаші біля підніжжя лежить кілька монет.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Leave an offering", "Залишити пожертву"),
        cost: 15,
        outcomes: [
          out(
            3,
            "Your steps feel lighter. You learn to slip past enemies unseen.",
            "Твої кроки легшають. Ти вчишся прослизати повз ворогів непомітно.",
            { card: "ally" },
          ),
          out(
            2,
            "Nothing happens, but the walk ahead is easy and you rest well.",
            "Нічого не стається, зате дорога легка, і ти добре відпочиваєш.",
            { first: "p1" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Take the coins", "Забрати монети"),
        outcomes: [
          out(
            2,
            "No one stops you. No one ever does, at first.",
            "Ніхто тебе не зупиняє. Спочатку ніхто ніколи не зупиняє.",
            { gold: 30 },
          ),
          out(
            3,
            "You trip over an arrow on the way out and land badly.",
            "Виходячи, ти перечіпаєшся об стрілу й невдало падаєш.",
            { health: -5, gold: 10 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both(
          "Race the wind to the next town",
          "Наввипередки з вітром до міста",
        ),
        outcomes: [
          out(
            3,
            "You arrive before the market closes and sell your spare gear.",
            "Ти встигаєш до закриття ринку й продаєш зайве спорядження.",
            { gold: 35 },
          ),
          out(
            2,
            "You fall hard on the road, but learn to roll with the blow.",
            "Ти боляче падаєш на дорозі, але вчишся перекочуватися від удару.",
            { health: -4, card: "own" },
          ),
        ],
      },
    ],
  },
  {
    id: "achilles_heel",
    hero: "achilles",
    icon: "swordWound",
    tint: "#c4502a",
    weight: 1,
    title: both("The one weak spot", "Єдине вразливе місце"),
    text: both(
      "A warrior said to be untouchable by any blade lies in the dust, an arrow lodged in his heel. He curses through his teeth and asks whether you know anything about healing.",
      "Воїн, якого, кажуть, не бере жоден клинок, лежить у пилюці зі стрілою в п'яті. Він лається крізь зуби й питає, чи ти знаєшся на лікуванні.",
    ),
    choices: [
      {
        icon: "bowArrow",
        label: both("Pull the arrow out", "Витягти стрілу"),
        outcomes: [
          out(
            3,
            "He grits his teeth, thanks you and shows you a move from the war.",
            "Він стискає зуби, дякує тобі й показує прийом із війни.",
            { card: "ally" },
          ),
          out(
            2,
            "He lashes out in pain before he realizes you are helping.",
            "Від болю він б'є тебе раніше, ніж розуміє, що ти допомагаєш.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Look for the archer", "Шукати лучника"),
        outcomes: [
          out(
            3,
            "You find the archer's camp abandoned, with a full purse left behind.",
            "Ти знаходиш покинутий табір лучника з повним гаманцем.",
            { gold: 40 },
          ),
          out(
            2,
            "The archer finds you first.",
            "Лучник знаходить тебе першим.",
            { health: -5 },
          ),
        ],
      },
    ],
  },
];
