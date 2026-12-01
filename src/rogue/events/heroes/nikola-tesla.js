import { both, out, leave } from "../helpers.js";

export const nikola_teslaEvents = [
  {
    id: "tesla_lab",
    hero: "nikola-tesla",
    icon: "crystalBall",
    tint: "#f2d16b",
    weight: 1,
    title: both("The humming laboratory", "Гудуча лабораторія"),
    text: both(
      "Every lamp in the old workshop is glowing, though none of them is plugged into anything. A thin inventor with goggles and a neat moustache looks up from a tangle of copper and asks if you would like to help with an experiment. He promises it is almost entirely safe.",
      "Кожна лампа в старій майстерні світиться, хоча жодна ні до чого не під'єднана. Худорлявий винахідник в окулярах-гоглах і з охайними вусами відривається від клубка мідних дротів і питає, чи не допоможеш ти з експериментом. Він обіцяє, що це майже повністю безпечно.",
    ),
    choices: [
      {
        icon: "boltSpellCast",
        label: both("Hold the cable", "Потримати кабель"),
        outcomes: [
          out(
            3,
            "Lightning races up your arm and out through your fingers. When your hair settles, you know a new trick.",
            "Блискавка пробігає твоєю рукою й виходить крізь пальці. Коли волосся опускається, ти вже знаєш новий прийом.",
            { card: "ally" },
          ),
          out(
            2,
            "It was the 'almost' part. You wake up on the floor, smoking slightly, with a strange new understanding of your own moves.",
            "Це була частина з «майже». Ти прокидаєшся на підлозі, трохи димлячись, і з дивним новим розумінням власних прийомів.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Read his notebooks", "Почитати його записники"),
        outcomes: [
          out(
            3,
            "Most of it is beyond you, but one diagram is a perfect plan of attack.",
            "Здебільшого це понад твоє розуміння, але одна схема — ідеальний план атаки.",
            { card: "ally" },
          ),
          out(
            2,
            "You understand nothing, but he is so pleased someone looked that he pays you for your time.",
            "Ти нічого не розумієш, але він такий радий, що хтось подивився, що платить тобі за витрачений час.",
            { gold: 35 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Fund the experiment", "Профінансувати експеримент"),
        cost: 20,
        outcomes: [
          out(
            3,
            "The machine works. He insists you take a share of the profits, and a good deal more than you gave.",
            "Машина працює. Він наполягає, щоб ти взяв частку прибутку, і значно більшу, ніж ти дав.",
            { gold: 55 },
          ),
          out(
            2,
            "The machine explodes. He apologizes and patches you up with a gadget that hums pleasantly.",
            "Машина вибухає. Він вибачається й лікує тебе приладом, що приємно гуде.",
            { health: 5 },
          ),
        ],
      },
      leave(
        "You back out slowly. Behind you, something goes bang, and somebody says 'fascinating'.",
        "Ти повільно задкуєш. Позаду щось гримить, і хтось каже «захопливо».",
      ),
    ],
  },
  {
    id: "tesla_storm",
    hero: "nikola-tesla",
    icon: "sun",
    tint: "#e86a33",
    weight: 1,
    title: both("The lightning field", "Поле блискавок"),
    text: both(
      "On a bare hill, a ring of tall metal coils crackles with blue fire. Lightning jumps between them in a steady rhythm, and in the center stands a man in a long coat, conducting the storm like an orchestra.",
      "На голому пагорбі коло високих металевих котушок тріщить синім вогнем. Блискавки стрибають між ними в рівному ритмі, а в центрі стоїть чоловік у довгому пальті й диригує бурею, мов оркестром.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Walk through the ring", "Пройти крізь коло"),
        outcomes: [
          out(
            3,
            "You time every step between the strikes. On the other side, the man applauds and teaches you how to use the rhythm in a fight.",
            "Ти розраховуєш кожен крок між ударами. На тому боці чоловік аплодує й показує, як використати цей ритм у бою.",
            { card: "ally" },
          ),
          out(
            2,
            "You miss a beat. The lightning does not.",
            "Ти збиваєшся з ритму. Блискавка — ні.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Pick up the fallen copper", "Зібрати розкидану мідь"),
        outcomes: [
          out(
            3,
            "The grass is full of spare parts, and a trader in the next town pays well for copper.",
            "Трава повна запчастин, а торговець у сусідньому місті добре платить за мідь.",
            { gold: 45 },
          ),
          out(
            2,
            "One of the parts is still charged. You drop it quickly, along with most of the others.",
            "Одна з деталей ще заряджена. Ти швидко кидаєш її, а заразом і більшість інших.",
            { health: -2, gold: 15 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both(
          "Watch from a safe distance",
          "Дивитися з безпечної відстані",
        ),
        outcomes: [
          out(
            3,
            "The storm is beautiful. You sit for an hour, and you leave feeling oddly recharged.",
            "Буря прекрасна. Ти сидиш годину й ідеш, почуваючись дивно зарядженим.",
            { health: 5 },
          ),
          out(
            2,
            "A stray spark lands nearby and leaves behind a small, glittering nugget.",
            "Неподалік падає випадкова іскра й залишає маленький блискучий самородок.",
            { gold: 25 },
          ),
        ],
      },
      leave(
        "You head down the hill. The thunder follows you for a while, like an echo.",
        "Ти спускаєшся з пагорба. Грім ще якийсь час іде за тобою, мов відлуння.",
      ),
    ],
  },
  {
    id: "tesla_ray",
    hero: "nikola-tesla",
    icon: "skullCrossedBones",
    tint: "#c0392b",
    weight: 1,
    title: both("The death ray", "Промінь смерті"),
    text: both(
      "Behind a locked door, a massive brass cannon points at the sky. A nervous inventor explains that it could end all wars, or start a very big one, depending on who holds the key. Then he looks at you and holds out the key.",
      "За замкненими дверима в небо дивиться величезна латунна гармата. Знервований винахідник пояснює, що вона може покласти край усім війнам або почати одну дуже велику, залежно від того, у кого ключ. Потім він дивиться на тебе й простягає ключ.",
    ),
    choices: [
      {
        icon: "key",
        label: both("Destroy the cannon", "Знищити гармату"),
        outcomes: [
          out(
            3,
            "He sighs with relief. Some inventions should stay on paper, he says, and gives you a safer one instead.",
            "Він полегшено зітхає. Деякі винаходи мають лишатися на папері, каже він, і дає тобі натомість безпечніший.",
            { card: "ally" },
          ),
          out(
            2,
            "The cannon fights back on its way out. You come away singed, but the world is a little safer.",
            "Гармата наостанок огризається. Ти виходиш обпаленим, але світ став трохи безпечнішим.",
            { health: -3, gold: 30 },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Fire it once", "Вистрілити один раз"),
        outcomes: [
          out(
            3,
            "A mountain far away loses its peak. You feel the power in your hands long after.",
            "Далека гора втрачає вершину. Ти ще довго відчуваєш цю силу у своїх руках.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "The recoil throws you across the room. The inventor writes something down.",
            "Віддача відкидає тебе через усю кімнату. Винахідник щось записує.",
            { health: -5, card: "own" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Leave something dangerous behind",
          "Залишити тут щось небезпечне",
        ),
        remove: true,
        gold: 0,
        text: both(
          "You lock one of your worst habits in the vault next to the cannon. The inventor nods. It is in good company.",
          "Ти замикаєш одну зі своїх найгірших звичок у сховищі поруч із гарматою. Винахідник киває: вона в доброму товаристві.",
        ),
      },
      leave(
        "You leave the key on the table and walk out before anyone can change their mind.",
        "Ти залишаєш ключ на столі й виходиш, поки ніхто не передумав.",
      ),
    ],
  },
];
