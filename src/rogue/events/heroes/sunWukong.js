import { both, out } from "../helpers.js";

export const sunWukongEvents = [
  {
    id: "wk_phoenix",
    hero: "sun-wukong",
    icon: "torch",
    tint: "#d9462a",
    weight: 1,
    title: both("The burning bird", "Палаючий птах"),
    text: both(
      "A bird of fire circles above a golden screen, dropping embers on the road. Where they land, the grass grows back greener. A traveler on its back waves at you.",
      "Над золотою ширмою кружляє вогняний птах і сипле на дорогу жар. Там, куди він падає, трава відростає ще зеленішою. Мандрівник на його спині махає тобі рукою.",
    ),
    choices: [
      {
        icon: "sun",
        label: both("Stand in the falling embers", "Стати під падаючі жарини"),
        outcomes: [
          out(
            3,
            "The fire burns away your wounds instead of your skin.",
            "Вогонь випалює рани, а не шкіру.",
            { health: 8 },
          ),
          out(
            2,
            "It turns out you are not a phoenix.",
            "З'ясовується, що ти не фенікс.",
            { health: -5, card: "own" },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Throw a stone at the bird", "Кинути в птаха каменем"),
        outcomes: [
          out(
            3,
            "A golden feather falls. A merchant pays a fortune for it.",
            "Падає золота пір'їна. Торговець платить за неї цілий статок.",
            { gold: 50 },
          ),
          out(
            2,
            "The rider jumps down and teaches you some manners.",
            "Вершник зістрибує й навчає тебе манер.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Wave back at the rider", "Помахати вершнику"),
        outcomes: [
          out(
            3,
            "He laughs, plucks a hair and blows on it. A copy of him joins you.",
            "Він сміється, висмикує волосину й дмухає на неї. До тебе приєднується його копія.",
            { card: "ally" },
          ),
          out(2, "He takes it as a challenge.", "Він сприймає це як виклик.", {
            health: -4,
            gold: 20,
          }),
        ],
      },
    ],
  },
  {
    id: "wk_laughter",
    hero: "sun-wukong",
    icon: "monkFace",
    tint: "#c9a23a",
    weight: 1,
    title: both("The mocking face", "Глузливе обличчя"),
    text: both(
      "A golden face with its tongue out appears on every wall you pass. It laughs louder each time you look away. Under one of the faces, a door is painted shut.",
      "На кожній стіні, повз яку ти проходиш, з'являється золоте обличчя з висолопленим язиком. Щоразу, як ти відводиш погляд, воно сміється гучніше. Під одним з облич намальовані зачинені двері.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Punch the face", "Вдарити обличчя"),
        outcomes: [
          out(
            3,
            "The face cracks and spills coins like a piggy bank.",
            "Обличчя тріскає й сипле монети, мов скарбничка.",
            { gold: 40 },
          ),
          out(
            2,
            "Your fist meets solid gold.",
            "Твій кулак зустрічає щире золото.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "key",
        label: both("Open the painted door", "Відчинити намальовані двері"),
        outcomes: [
          out(
            3,
            "Behind the door, a sparring partner waits with a new trick.",
            "За дверима чекає спаринг-партнер із новим трюком.",
            { card: "own" },
          ),
          out(
            2,
            "The door is real, and so is the trap behind it.",
            "Двері справжні, як і пастка за ними.",
            { health: -6, gold: 15 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Laugh back louder", "Засміятися гучніше"),
        outcomes: [
          out(
            3,
            "The face is impressed and stops laughing. You feel lighter.",
            "Обличчя вражене й замовкає. Тобі стає легше.",
            { health: 5, gold: 10 },
          ),
          out(
            2,
            "Laughter turns into a curse that follows you for days.",
            "Сміх перетворюється на прокляття, що переслідує тебе кілька днів.",
            { health: -4, card: "own" },
          ),
        ],
      },
    ],
  },
  {
    id: "wk_tortoise",
    hero: "sun-wukong",
    icon: "swapBag",
    tint: "#2a7a5a",
    weight: 1,
    title: both("The giant tortoise", "Велетенська черепаха"),
    text: both(
      "A tortoise the size of a house blocks the mountain pass. On its shell sits a little figure with a staff, fast asleep and snoring loudly.",
      "Гірський перевал загородила черепаха завбільшки з будинок. На її панцирі спить маленька постать із палицею і голосно хропе.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Climb over the shell", "Перелізти через панцир"),
        outcomes: [
          out(
            3,
            "Under the sleeper's hat you find a purse of coins.",
            "Під капелюхом сплячого ти знаходиш гаманець із монетами.",
            { gold: 45 },
          ),
          out(
            2,
            "The sleeper wakes up and knocks you down with the staff.",
            "Сплячий прокидається й збиває тебе палицею.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "swordman",
        label: both("Wake the sleeper", "Розбудити сплячого"),
        outcomes: [
          out(
            3,
            "He grins and shows you how to hide inside a shell of steel.",
            "Він шкірить зуби й показує, як сховатися в сталевому панцирі.",
            { card: "own", health: -2 },
          ),
          out(
            2,
            "He grumbles, then sends a copy of himself to walk with you.",
            "Він бурчить, а тоді посилає з тобою свою копію.",
            { card: "ally", health: -5 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both(
          "Wait for the tortoise to move",
          "Чекати, доки черепаха зрушить",
        ),
        outcomes: [
          out(
            3,
            "It takes a whole day, but you are well rested.",
            "Минає цілий день, зате ти добре відпочив.",
            { first: "p1" },
          ),
          out(
            2,
            "Bandits find you while you wait.",
            "Поки ти чекаєш, тебе знаходять розбійники.",
            { health: -5, gold: 15 },
          ),
        ],
      },
    ],
  },
];
