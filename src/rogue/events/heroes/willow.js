import { both, out } from "../helpers.js";

export const willowEvents = [
  {
    id: "willow_library",
    hero: "willow",
    icon: "bookPile",
    tint: "#3ab0a8",
    weight: 1,
    title: both("The school library", "Шкільна бібліотека"),
    text: both(
      "After hours in a dusty library, a red-haired girl sits cross-legged between stacks of spellbooks and a humming laptop. She looks up, a little embarrassed, and asks if you happen to know Latin.",
      "Після закриття в запиленій бібліотеці руда дівчина сидить по-турецьки між стосами книг заклять і ноутбуком, що гуде. Вона трохи зніяковіло підводить погляд і питає, чи ти, бува, не знаєш латини.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Help with the research", "Допомогти з дослідженням"),
        outcomes: [
          out(
            3,
            "Between the two of you, you find a spell that actually works.",
            "Удвох ви знаходите заклинання, яке справді діє.",
            { card: "ally" },
          ),
          out(
            2,
            "The spell goes slightly wrong. Your hair smokes for an hour, but you learn something.",
            "Заклинання трохи йде не так. Волосся годину димить, але ти чогось навчаєшся.",
            { health: -3, card: "own" },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both(
          "Ask her to hack the town records",
          "Попросити її зламати міські архіви",
        ),
        outcomes: [
          out(
            3,
            "She finds an unclaimed inheritance with your name on it. Close enough.",
            "Вона знаходить невитребувану спадщину з твоїм ім'ям. Майже збігається.",
            { gold: 45 },
          ),
          out(
            2,
            "The computer crashes, and so do the lights on the whole block. You get home in the dark.",
            "Комп'ютер падає, а з ним і світло в усьому кварталі. Додому ти добираєшся в темряві.",
            { first: "p2" },
          ),
        ],
      },
    ],
  },
  {
    id: "willow_dark",
    hero: "willow",
    icon: "hornedSkull",
    tint: "#c2482a",
    weight: 1,
    title: both("Flayed alive", "Здерти шкіру"),
    text: both(
      "Black veins crawl across the face of a young witch hovering above a ruined street. Her eyes are completely dark. She says that she is done being nice, and asks whether you are standing in her way.",
      "Чорні вени розповзаються обличчям молодої відьми, що ширяє над зруйнованою вулицею. Її очі геть темні. Вона каже, що більше не збирається бути милою, і питає, чи не стоїш ти в неї на шляху.",
    ),
    choices: [
      {
        icon: "rock",
        label: both("Stand your ground", "Не відступати"),
        outcomes: [
          out(
            3,
            "You do not flinch. Something in her softens, and the dark magic recedes.",
            "Ти не здригаєшся. Щось у ній м'якшає, і темна магія відступає.",
            { card: "ally", health: -2 },
          ),
          out(2, "She does not soften.", "Вона не м'якшає.", { maxHp: -2 }),
        ],
      },
      {
        icon: "footsteps",
        label: both("Run", "Тікати"),
        outcomes: [
          out(
            3,
            "You escape, and on the way you pass a shop whose owner fled in a hurry.",
            "Ти втікаєш, а дорогою минаєш крамницю, власник якої поспіхом утік.",
            { gold: 35 },
          ),
          out(
            2,
            "A bolt of magic catches you in the back.",
            "Удар магії наздоганяє тебе в спину.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Offer her your anger", "Віддати їй свій гнів"),
        remove: true,
        gold: 0,
        text: both(
          "She takes it greedily. You feel lighter. She feels worse.",
          "Вона жадібно його забирає. Тобі легшає. Їй — гіршає.",
        ),
      },
    ],
  },
  {
    id: "willow_tara",
    hero: "willow",
    icon: "candleFlame",
    tint: "#e08a3a",
    weight: 1,
    title: both("The candle circle", "Коло зі свічок"),
    text: both(
      "Two witches sit in a circle of candles, holding hands. The quieter one smiles at you and says there is room for one more, if you are willing to share a little of your strength.",
      "Дві відьми сидять у колі зі свічок, тримаючись за руки. Тихіша з них усміхається тобі й каже, що тут є місце ще для одного, якщо ти готовий поділитися часткою своєї сили.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Join the circle", "Приєднатися до кола"),
        outcomes: [
          out(
            3,
            "Warmth spreads through all three of you. Your wounds close.",
            "Тепло розливається по всіх трьох. Твої рани затягуються.",
            { health: 7 },
          ),
          out(
            2,
            "The spell drains you more than expected, but leaves a gift behind.",
            "Заклинання виснажує тебе більше, ніж очікувалось, але залишає дарунок.",
            { health: -2, card: "ally" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Buy some of their candles", "Купити в них свічок"),
        cost: 15,
        outcomes: [
          out(
            3,
            "The candles are enchanted. They sell for a fortune in the next town.",
            "Свічки зачаровані. У сусідньому місті за них дають цілий статок.",
            { gold: 45 },
          ),
          out(
            2,
            "They are just candles. Nice ones, though. You rest by their light.",
            "Це просто свічки. Щоправда, гарні. Ти відпочиваєш при їхньому світлі.",
            { first: "p1" },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Ask for a spell scroll", "Попросити сувій із закляттям"),
        outcomes: [
          out(
            3,
            "The scroll holds a spell you can actually use in a fight.",
            "У сувої закляття, яке справді знадобиться в бою.",
            { card: "own" },
          ),
          out(
            2,
            "The spell misfires and singes your eyebrows. They pay you for being a good sport.",
            "Закляття спрацьовує не так і обпікає тобі брови. Відьми платять за твою витримку.",
            { health: -4, gold: 20 },
          ),
        ],
      },
    ],
  },
];
