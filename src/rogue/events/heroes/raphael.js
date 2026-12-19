import { both, out } from "../helpers.js";

export const raphaelEvents = [
  {
    id: "raph_rooftop",
    hero: "raphael",
    icon: "punch",
    tint: "#d6332f",
    weight: 1,
    title: both("Cool but rude", "Крутий, але грубий"),
    text: both(
      "A green figure in a red mask is punching a punching bag so hard the chain creaks. Without turning around, he grunts that if you are here to talk, you can leave, and if you are here to fight, you can stay.",
      "Зелена постать у червоній масці гамселить боксерську грушу так, що рипить ланцюг. Не обертаючись, він бурчить: якщо ти прийшов поговорити — можеш іти, а якщо битися — залишайся.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Stay and fight", "Залишитися й битися"),
        outcomes: [
          out(
            3,
            "He hits hard and never stops coming. You learn to keep going after a loss.",
            "Він б'є сильно й ніколи не зупиняється. Ти вчишся йти далі навіть після поразки.",
            { health: -3, card: "ally" },
          ),
          out(
            2,
            "You lose. He offers you a hand up and a grudging compliment.",
            "Ти програєш. Він подає тобі руку й неохоче хвалить.",
            { health: -5, card: "own" },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both(
          "Bet he cannot hit that sign",
          "Побитися об заклад, що він не влучить у ту вивіску",
        ),
        cost: 10,
        outcomes: [
          out(
            3,
            "He hits it. Then he makes you throw until you hit it too.",
            "Він влучає. А тоді змушує кидати тебе, доки не влучиш і ти.",
            { card: "own" },
          ),
          out(
            2,
            "He misses and pays up, blaming the wind.",
            "Він промахується й платить, нарікаючи на вітер.",
            { gold: 25 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Mock him and run", "Покепкувати й тікати"),
        outcomes: [
          out(
            3,
            "The chase across the rooftops teaches you to move faster than ever.",
            "Погоня дахами вчить тебе рухатися швидше, ніж будь-коли.",
            { card: "own" },
          ),
          out(
            2,
            "He catches you. After the beating he admits it was a good run and buys you dinner money.",
            "Він тебе наздоганяє. Після прочухана визнає, що бігав ти непогано, і дає на вечерю.",
            { health: -5, gold: 20 },
          ),
        ],
      },
    ],
  },
  {
    id: "raph_casey",
    hero: "raphael",
    icon: "hornedSkull",
    tint: "#8a1f1f",
    weight: 1,
    title: both("Batter up!", "Відбивай!"),
    text: both(
      "A vigilante in a hockey mask swings a baseball bat at a gang of thugs in an alley. He spots you and yells that there are plenty to go around.",
      "Месник у хокейній масці розмахує бейсбольною битою перед бандою головорізів у провулку. Він помічає тебе й кричить, що їх вистачить на всіх.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Join the brawl", "Долучитися до бійки"),
        outcomes: [
          out(
            3,
            "Together you send them flying. He shows you a mean swing.",
            "Разом ви розкидаєте їх навсібіч. Він показує тобі злий замах.",
            { card: "ally" },
          ),
          out(
            2,
            "You get hit from behind. The thugs run off and leave their loot.",
            "Тебе б'ють ззаду. Головорізи тікають і кидають награбоване.",
            { health: -4, gold: 35 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Grab the thugs' bag", "Схопити сумку головорізів"),
        outcomes: [
          out(
            3,
            "You slip away with it while everyone is busy.",
            "Ти вислизаєш із нею, поки всі зайняті.",
            { gold: 45 },
          ),
          out(
            2,
            "One of the thugs notices. So does the bat.",
            "Один із головорізів помічає. Як і бита.",
            { health: -4 },
          ),
        ],
      },
    ],
  },
  {
    id: "raph_sewer",
    hero: "raphael",
    icon: "rock",
    tint: "#5a2a2a",
    weight: 1,
    title: both("Unbridled rage", "Нестримна лють"),
    text: both(
      "Deep in the sewers, you find a training room with broken punching bags and smashed bricks. A note on the wall says only: 'Break something. Feel better.'",
      "Глибоко в каналізації ти знаходиш тренувальну кімнату з розірваними грушами й розбитою цеглою. На стіні записка: «Розбий щось. Стане легше.»",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Break something", "Розбити щось"),
        outcomes: [
          out(
            3,
            "You smash a stack of bricks. It really does help.",
            "Ти розбиваєш стос цегли. І справді стає легше.",
            { first: "p1" },
          ),
          out(
            2,
            "The bricks win. Your fist hurts, but your technique improves.",
            "Цегла перемагає. Кулак болить, але техніка стає кращою.",
            { health: -3, card: "own" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Leave your anger here", "Залишити тут свій гнів"),
        remove: true,
        gold: 0,
        text: both(
          "You take a deep breath. One angry move stays behind with the broken bricks.",
          "Ти глибоко вдихаєш. Один злий прийом залишається тут разом із розбитою цеглою.",
        ),
      },
      {
        icon: "punch",
        label: both("Train on the dummies", "Тренуватися на опудалах"),
        outcomes: [
          out(
            3,
            "Hours on the dummies leave you with a combo you can trust.",
            "Години з опудалами дають тобі зв'язку, на яку можна покластися.",
            { card: "ally" },
          ),
          out(
            2,
            "One dummy hits back. Inside its torn belly you find a stash of coins.",
            "Одне опудало б'є у відповідь. У його розірваному череві ти знаходиш монети.",
            { health: -4, gold: 20 },
          ),
        ],
      },
    ],
  },
];
