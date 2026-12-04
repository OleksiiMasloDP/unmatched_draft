import { both, out, leave } from "../helpers.js";

export const yenneferTrissEvents = [
  {
    id: "yen_court",
    hero: "yennefer-triss",
    icon: "crownedSkull",
    tint: "#8a5ac9",
    weight: 1,
    title: both("The king's council", "Королівська рада"),
    text: both(
      "Two sorceresses stand beside a tired king, whispering advice into his ears. One in black, one in green. Both notice you at the same moment.",
      "Дві чарівниці стоять обабіч утомленого короля й шепочуть йому поради. Одна в чорному, друга в зеленому. Обидві помічають тебе одночасно.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Offer your service", "Запропонувати свою службу"),
        outcomes: [
          out(
            3,
            "The king accepts. One of his advisors is sent to travel with you.",
            "Король погоджується. Одну з порадниць посилають у дорогу з тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "Court intrigue is not for you. You leave poorer and wiser.",
            "Придворні інтриги не для тебе. Ти йдеш біднішим і мудрішим.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Ask for healing", "Попросити зцілення"),
        outcomes: [
          out(
            3,
            "A flick of the wrist, and your wounds close.",
            "Помах руки, і твої рани затягуються.",
            { health: 7 },
          ),
          out(
            2,
            "The spell goes wrong. Magic is never free.",
            "Закляття йде не так. Магія ніколи не буває безплатною.",
            { health: -4 },
          ),
        ],
      },
      leave("You bow and leave the hall.", "Ти вклоняєшся й виходиш із зали."),
    ],
  },
  {
    id: "yen_lodge",
    hero: "yennefer-triss",
    icon: "crystalBall",
    tint: "#5a9a6a",
    weight: 1,
    title: both("The lodge meets", "Збори ложі"),
    text: both(
      "In a candlelit hall a circle of sorceresses is debating the fate of kingdoms. A seat at the table is empty. Every head turns as you enter.",
      "У залі при свічках коло чарівниць вирішує долю королівств. Одне місце за столом порожнє. Усі голови обертаються, щойно ти входиш.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Take the empty seat", "Сісти на порожнє місце"),
        outcomes: [
          out(
            3,
            "They test you and find you worthy. You leave with new secrets.",
            "Вони тебе випробовують і визнають гідним. Ти йдеш із новими таємницями.",
            { card: "own" },
          ),
          out(
            2,
            "They test you and find you lacking. It hurts.",
            "Вони тебе випробовують і визнають недостатнім. Це боляче.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell them information", "Продати їм відомості"),
        outcomes: [
          out(
            3,
            "They pay well for what you saw on the road.",
            "Вони добре платять за те, що ти бачив у дорозі.",
            { gold: 40 },
          ),
          out(
            2,
            "They already knew. And now they know you, too.",
            "Вони вже знали. А тепер знають і тебе.",
            { health: -4 },
          ),
        ],
      },
      leave(
        "You close the door quietly behind you.",
        "Ти тихо зачиняєш за собою двері.",
      ),
    ],
  },
  {
    id: "yen_portal",
    hero: "yennefer-triss",
    icon: "boltSpellCast",
    tint: "#e08a3a",
    weight: 1,
    title: both("The open portal", "Відкритий портал"),
    text: both(
      "A burning portal hangs in the air in the middle of a field. Through it you can see another place: a warm hall, a cold mountain, a sea. The view keeps changing.",
      "Посеред поля в повітрі висить палаючий портал. Крізь нього видно інше місце: теплу залу, холодну гору, море. Картинка весь час змінюється.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Step through", "Пройти крізь нього"),
        outcomes: [
          out(
            3,
            "You land in a treasury. Nobody is watching.",
            "Ти опиняєшся у скарбниці. Ніхто не дивиться.",
            { gold: 40 },
          ),
          out(
            2,
            "You land in a snowdrift, far from anywhere.",
            "Ти опиняєшся в кучугурі, далеко від усього.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "crossedSwords",
        label: both(
          "Wait for whoever opened it",
          "Дочекатися того, хто його відкрив",
        ),
        outcomes: [
          out(
            3,
            "A sorceress steps out, grateful that someone guarded her way back.",
            "Виходить чарівниця, вдячна, що хтось вартував її шлях назад.",
            { card: "ally" },
          ),
          out(
            2,
            "Something else comes through first.",
            "Першим крізь нього проходить щось інше.",
            { health: -5 },
          ),
        ],
      },
      leave(
        "Some doors are better left alone.",
        "Деякі двері краще не чіпати.",
      ),
    ],
  },
];
