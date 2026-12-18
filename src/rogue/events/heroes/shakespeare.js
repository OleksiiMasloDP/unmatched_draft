import { both, out } from "../helpers.js";

export const shakespeareEvents = [
  {
    id: "sh_horse",
    hero: "shakespeare",
    icon: "horseHead",
    tint: "#c8562a",
    weight: 1,
    title: both("A kingdom for a horse", "Королівство за коня"),
    text: both(
      "A castle burns on the hill. A black horse made of smoke rears above the walls, and a desperate voice offers a whole kingdom to anyone who can catch it.",
      "На пагорбі горить замок. Над мурами стає дибки чорний кінь із диму, і відчайдушний голос обіцяє ціле королівство тому, хто його спіймає.",
    ),
    choices: [
      {
        icon: "horseHead",
        label: both("Catch the horse", "Спіймати коня"),
        outcomes: [
          out(
            3,
            "You ride out of the fire with a reward and a new way to charge.",
            "Ти виїжджаєш із вогню з нагородою й новим способом іти в атаку.",
            { gold: 30, card: "own" },
          ),
          out(
            2,
            "The smoke horse throws you into the flames.",
            "Кінь із диму скидає тебе у вогонь.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "castle",
        label: both("Claim the kingdom instead", "Вимагати королівство"),
        outcomes: [
          out(
            3,
            "The voice keeps its word. The treasury is small, but it is yours.",
            "Голос дотримує слова. Скарбниця невелика, але твоя.",
            { gold: 55 },
          ),
          out(
            2,
            "The kingdom comes with its enemies.",
            "Королівство дістається тобі разом із ворогами.",
            { health: -6, gold: 20 },
          ),
        ],
      },
      {
        icon: "torch",
        label: both(
          "Run into the burning castle",
          "Забігти в охоплений полум'ям замок",
        ),
        outcomes: [
          out(
            3,
            "One of the survivors swears to fight at your side.",
            "Один із врятованих присягає битися поруч із тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "The beams fall. You save them, but not your skin.",
            "Падають балки. Ти рятуєш їх, але не власну шкуру.",
            { health: -5 },
          ),
        ],
      },
    ],
  },
  {
    id: "sh_balcony",
    hero: "shakespeare",
    icon: "heartPlus",
    tint: "#5a8ac9",
    weight: 1,
    title: both("The balcony", "Балкон"),
    text: both(
      "From a balcony covered in ivy, a woman in red leans over the railing and calls out a name that is not yours. Below, in the shadows, someone is drawing a knife.",
      "З увитого плющем балкона жінка в червоному перехиляється через поруччя й гукає ім'я, яке не твоє. Унизу, в тіні, хтось дістає ніж.",
    ),
    choices: [
      {
        icon: "swordWound",
        label: both("Stop the man with the knife", "Зупинити чоловіка з ножем"),
        outcomes: [
          out(
            3,
            "You disarm him. The grateful family pays well.",
            "Ти обеззброюєш його. Вдячна родина щедро платить.",
            { gold: 45 },
          ),
          out(2, "The knife finds you first.", "Ніж знаходить тебе першим.", {
            health: -6,
          }),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Answer her call", "Відповісти на її поклик"),
        outcomes: [
          out(
            3,
            "She mistakes you for her love and gives you a token of luck.",
            "Вона приймає тебе за коханого й дарує талісман.",
            { card: "own" },
          ),
          out(
            2,
            "Her family's guards do not find it romantic.",
            "Вартовим її родини це зовсім не здається романтичним.",
            { health: -5, gold: 15 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Write down the scene", "Записати цю сцену"),
        outcomes: [
          out(
            3,
            "A traveling troupe buys your story on the spot.",
            "Мандрівна трупа одразу купує твою історію.",
            { gold: 35 },
          ),
          out(
            2,
            "While you write, the knife is used. You barely escape the fight that follows.",
            "Поки ти пишеш, ніж пускають у хід. Ти ледве виходиш із бійки, що спалахнула.",
            { health: -4, card: "own" },
          ),
        ],
      },
    ],
  },
  {
    id: "sh_ink",
    hero: "shakespeare",
    icon: "hornedSkull",
    tint: "#3a2a1a",
    weight: 1,
    title: both("Spilled ink", "Розлите чорнило"),
    text: both(
      "An inkwell lies tipped over on a writer's desk. The black pool on the pages has taken the shape of a skull, and its empty eyes follow you as you move.",
      "На письмовому столі лежить перекинута чорнильниця. Чорна калюжа на аркушах набрала форми черепа, і його порожні очі стежать за тобою.",
    ),
    choices: [
      {
        icon: "scrollUnfurled",
        label: both("Dip a quill in the ink", "Вмочити перо в чорнило"),
        outcomes: [
          out(
            3,
            "The quill writes a new move for you all by itself.",
            "Перо саме записує для тебе новий прийом.",
            { card: "own" },
          ),
          out(
            2,
            "The ink crawls up your arm and bites.",
            "Чорнило повзе твоєю рукою й кусає.",
            { lose: true },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Burn the pages", "Спалити аркуші"),
        outcomes: [
          out(
            3,
            "With the cursed pages gone, you sleep well for the first time in days.",
            "Коли прокляті аркуші згоріли, ти вперше за кілька днів добре спиш.",
            { first: "p1" },
          ),
          out(
            2,
            "The skull screams in the flames. You keep hearing it.",
            "Череп кричить у вогні. Ти досі його чуєш.",
            { health: -4, gold: 15 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell the manuscript", "Продати рукопис"),
        outcomes: [
          out(
            3,
            "A collector of strange books pays a fortune.",
            "Колекціонер дивних книжок платить цілий статок.",
            { gold: 50 },
          ),
          out(
            2,
            "The buyer pays, then sends thugs to take the money back.",
            "Покупець платить, а тоді посилає громил забрати гроші назад.",
            { health: -6, gold: 25 },
          ),
        ],
      },
    ],
  },
];
