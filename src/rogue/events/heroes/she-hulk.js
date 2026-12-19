import { both, out, nothing } from "../helpers.js";

export const she_hulkEvents = [
  {
    id: "shehulk_court",
    hero: "she-hulk",
    icon: "scales",
    tint: "#5aa63c",
    weight: 1,
    title: both("Court is in session", "Засідання суду"),
    text: both(
      "In a half-ruined hall, a tall green woman sits behind the judge's bench. You are the defendant, apparently. The charge: walking a road that nobody owns.",
      "У напівзруйнованій залі за суддівським столом сидить висока зелена жінка. Підсудний, схоже, ти. Звинувачення: прохід дорогою, яка нікому не належить.",
    ),
    choices: [
      {
        icon: "scrollUnfurled",
        label: both("Defend yourself", "Захищатися самому"),
        outcomes: [
          out(
            2,
            "Your speech is so clumsy that she takes pity on you, dismisses the case and gives you a lesson in argument.",
            "Твоя промова така незграбна, що вона жаліє тебе, закриває справу й дає тобі урок красномовства.",
            { card: "ally" },
          ),
          out(
            2,
            "She dismantles every argument, one calm sentence at a time. The fine is steep.",
            "Вона розбирає кожен аргумент по одному спокійному реченню. Штраф кусається.",
            { gold: -30 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Settle out of court", "Домовитися без суду"),
        cost: 25,
        outcomes: [
          out(
            3,
            "The paperwork vanishes. She also hands you a trick from her own briefcase as a courtesy.",
            "Папери зникають. Із ввічливості вона ще й дає тобі прийом зі свого портфеля.",
            { card: "ally" },
          ),
          out(
            1,
            "She pockets the money, recommends a better lawyer next time and hands you her card. It has a useful note on the back.",
            "Вона ховає гроші, радить наступного разу взяти кращого адвоката й дає візитку. На звороті корисна порада.",
            { card: "ally" },
          ),
        ],
      },
      {
        icon: "muscleUp",
        label: both("Object loudly", "Голосно заперечити"),
        outcomes: [
          out(
            2,
            "The judge's patience snaps. A green fist cracks the bench in half, and the bailiff pays you hush money to leave.",
            "Терпіння судді увірвалося. Зелений кулак розколює стіл навпіл, і пристав платить тобі, щоб ти мовчав і пішов.",
            { gold: 40 },
          ),
          out(
            2,
            "Contempt of court. You spend a night in a cell, thinking about your life choices.",
            "Неповага до суду. Ніч у камері, і час подумати про свої вибори.",
            { lose: true },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Plead guilty to old sins", "Зізнатися в давніх гріхах"),
        remove: true,
        gold: 0,
        text: both(
          "She strikes your oldest move from the record. Case closed, and your deck is lighter.",
          "Вона викреслює твій найстаріший прийом із протоколу. Справу закрито, а колода легша.",
        ),
      },
    ],
  },
  {
    id: "shehulk_gala",
    hero: "she-hulk",
    icon: "scales",
    tint: "#4f9d3a",
    weight: 1,
    title: both("A gala with a lawsuit", "Гала зі судовим позовом"),
    text: both(
      "A glittering charity gala. A lawyer in an evening gown is serving papers to a man who did not expect any, and she raises a glass to you.",
      "Блискучий благодійний бал. Юристка у вечірній сукні вручає папери чоловікові, який їх не чекав, і піднімає келих у твій бік.",
    ),
    choices: [
      {
        icon: "scrollUnfurled",
        label: both("Volunteer as a witness", "Стати свідком"),
        outcomes: [
          out(
            2,
            "Your testimony wins the case. She pays you a witness fee and a professional compliment.",
            "Твої свідчення виграють справу. Вона платить за свідчення й робить професійний комплімент.",
            { gold: 45 },
          ),
          out(
            2,
            "The other side's lawyer takes your testimony apart with a smile.",
            "Адвокат супротивника з усмішкою розбирає твої свідчення.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "robberMask",
        label: both("Hide behind the curtain", "Сховатися за завісою"),
        outcomes: [
          out(
            3,
            "You overhear who is being sent after you and what they are afraid of.",
            "Ти підслуховуєш, кого послали за тобою й чого він боїться.",
            { foe: -1 },
          ),
          out(
            1,
            "A waiter finds you there, along with the vase you broke. The bill is not small.",
            "Там тебе знаходить офіціант, а поруч розбиту тобою вазу. Рахунок чималий.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "muscleUp",
        label: both("Break up a brawl", "Розборонити бійку"),
        outcomes: [
          out(
            2,
            "A fight breaks out near the buffet. She watches you step in, and pays you back in advice.",
            "Біля фуршету спалахує бійка. Вона дивиться, як ти втручаєшся, і платить порадою.",
            { card: "ally" },
          ),
          out(
            2,
            "You step between two angry men. They both punch you.",
            "Ти стаєш між двома розлюченими чоловіками. Обидва б'ють тебе.",
            { health: -4 },
          ),
        ],
      },
    ],
  },
  {
    id: "shehulk_storm",
    hero: "she-hulk",
    icon: "punch",
    tint: "#3f8c2c",
    weight: 1,
    title: both("A green storm downtown", "Зелена буря в центрі міста"),
    text: both(
      "A street lies half wrecked around a crashed truck. A towering green woman stands in the middle with a lamp post over her shoulder, panting, about to lose her temper.",
      "Вулиця напівзруйнована навколо розбитої вантажівки. Посеред неї стоїть висока зелена жінка з ліхтарним стовпом на плечі, засапана й на межі зриву.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Calm her down", "Заспокоїти її"),
        outcomes: [
          out(
            2,
            "You talk her down, and she's grateful. She lifts the truck off the road and gives you a reward.",
            "Ти заспокоюєш її, і вона вдячна. Вона піднімає вантажівку з дороги й дає тобі нагороду.",
            { gold: 40 },
          ),
          out(
            2,
            "Talking turns out to be the wrong tool. A lamp post whistles past your ear.",
            "Розмова виявляється не тим інструментом. Ліхтарний стовп свистить повз вухо.",
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "knapsack",
        label: both("Loot the wreck", "Обшукати уламки"),
        outcomes: [
          out(
            2,
            "The truck's cargo is mostly intact. You carry away what you can.",
            "Вантаж вантажівки здебільшого цілий. Ти забираєш, що можеш.",
            { gold: 55 },
          ),
          out(
            2,
            "A crowd of onlookers is less friendly than you expected.",
            "Натовп роззяв менш привітний, ніж ти очікував.",
            { gold: -15, health: -2 },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Spar with her", "Позмагатися з нею"),
        outcomes: [
          out(
            2,
            "She takes the match seriously and then shows you her favourite counter.",
            "Вона сприймає поєдинок серйозно, а потім показує свій улюблений контрприйом.",
            { card: "ally" },
          ),
          out(
            2,
            "The match lasts about two seconds.",
            "Поєдинок триває секунди дві.",
            { health: -5 },
          ),
        ],
      },
    ],
  },
];
