import { both, out, leave } from "../helpers.js";

export const ancientLeshenEvents = [
  {
    id: "leshen_skull",
    hero: "ancient-leshen",
    icon: "hornedSkull",
    tint: "#8a9a3a",
    weight: 1,
    title: both("The murder of crows", "Зграя ворон"),
    text: both(
      "Thousands of crows rise from the trees at once. In the black cloud above you hangs an antlered skull, watching. The path ahead is covered in feathers and old bones.",
      "Тисячі ворон одночасно злітають із дерев. У чорній хмарі над тобою висить рогатий череп і спостерігає. Стежка попереду вкрита пір'ям і старими кістками.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Walk straight through", "Пройти навпростець"),
        outcomes: [
          out(
            3,
            "The birds part before you, and the skull nods. Something of the forest follows you now.",
            "Птахи розступаються перед тобою, і череп киває. Тепер за тобою йде частка лісу.",
            { card: "ally" },
          ),
          out(
            2,
            "Beaks and claws from every side.",
            "Дзьоби й пазурі з усіх боків.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Leave an offering", "Залишити підношення"),
        outcomes: [
          out(
            3,
            "The crows take the bread and leave you alone. You rest in peace for once.",
            "Ворони забирають хліб і лишають тебе в спокої. Цього разу ти відпочиваєш без тривог.",
            { health: 6 },
          ),
          out(
            2,
            "The crows want more than bread. They take your coins too.",
            "Воронам мало хліба. Вони забирають і твої монети.",
            { gold: -20 },
          ),
        ],
      },
      leave(
        "You find another path, far from the trees.",
        "Ти шукаєш іншу стежку, подалі від дерев.",
      ),
    ],
  },
  {
    id: "leshen_guardian",
    hero: "ancient-leshen",
    icon: "skullStaff",
    tint: "#6a7a3a",
    weight: 1,
    title: both("The guardian of the grove", "Охоронець гаю"),
    text: both(
      "Under the full moon, a huge shape of moss, bark and bone blocks the way into an old grove. Glowing eyes blink in the dark behind it. It does not move. It only waits.",
      "Під повним місяцем величезна постать із моху, кори й кісток перекриває вхід до старого гаю. Позаду неї в темряві кліпають світні очі. Вона не рухається. Вона лише чекає.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Fight your way in", "Пробитися силою"),
        outcomes: [
          out(
            3,
            "You break through. In the heart of the grove lie the treasures of travelers who were less lucky.",
            "Ти пробиваєшся. У серці гаю лежать скарби мандрівників, яким пощастило менше.",
            { gold: 40, health: -3 },
          ),
          out(
            2,
            "Roots grab your legs, and the eyes in the dark come closer.",
            "Коріння хапає тебе за ноги, а очі в темряві підходять ближче.",
            { health: -8 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Bow and ask permission", "Вклонитися й попросити дозволу"),
        outcomes: [
          out(
            3,
            "The guardian steps aside. The grove teaches you something old and patient.",
            "Охоронець відступає. Гай навчає тебе чогось давнього й терплячого.",
            { card: "own" },
          ),
          out(
            2,
            "It does not answer. You wait all night in the cold.",
            "Відповіді немає. Ти чекаєш усю ніч на холоді.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "Some doors are better left closed.",
        "Деякі двері краще не відчиняти.",
      ),
    ],
  },
  {
    id: "leshen_glade",
    hero: "ancient-leshen",
    icon: "footsteps",
    tint: "#9aa04a",
    weight: 1,
    title: both("The quiet glade", "Тиха галявина"),
    text: both(
      "A sunlit glade, soft grass, a ring of tall trees. Too quiet. Two grey wolves step out of the shadows on either side and sit, as if they were told to wait for you.",
      "Сонячна галявина, м'яка трава, коло високих дерев. Надто тихо. Із тіні з обох боків виходять два сірі вовки й сідають, наче їм наказали чекати на тебе.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Hold out your hand", "Простягнути руку"),
        outcomes: [
          out(
            3,
            "One of the wolves sniffs your hand and decides to follow you.",
            "Один із вовків обнюхує твою руку й вирішує йти за тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "The wolves were not waiting to make friends.",
            "Вовки чекали не для того, щоб подружитися.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Back away slowly", "Повільно відступити"),
        outcomes: [
          out(
            3,
            "They let you go. On your way out you find a hunter's lost purse.",
            "Вони тебе відпускають. Дорогою ти знаходиш загублений гаманець мисливця.",
            { gold: 30 },
          ),
          out(
            2,
            "You trip on a root, and the wolves do not miss the chance.",
            "Ти перечіпаєшся об корінь, і вовки не втрачають нагоди.",
            { health: -4 },
          ),
        ],
      },
      leave(
        "You turn around and do not look back.",
        "Ти розвертаєшся й не озираєшся.",
      ),
    ],
  },
];
