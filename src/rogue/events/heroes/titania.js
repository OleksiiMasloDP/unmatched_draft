import { both, out } from "../helpers.js";

export const titaniaEvents = [
  {
    id: "ti_moon_dance",
    hero: "titania",
    icon: "crystalBall",
    tint: "#7a5ac9",
    weight: 1,
    title: both("The moonlit dance", "Танець під місяцем"),
    text: both(
      "Two winged figures dance in front of a huge moon, so lightly they barely touch the air. When they notice you, they hold out their hands and invite you to join.",
      "Дві крилаті постаті танцюють на тлі величезного місяця так легко, що ледве торкаються повітря. Помітивши тебе, вони простягають руки й запрошують приєднатися.",
    ),
    choices: [
      {
        icon: "ghost",
        label: both("Join the dance", "Приєднатися до танцю"),
        outcomes: [
          out(
            3,
            "You dance until dawn and wake up rested and whole.",
            "Ти танцюєш до світанку й прокидаєшся відпочилим і цілим.",
            { health: 8 },
          ),
          out(
            2,
            "Fairy dances never end on time. You lose a day and your purse.",
            "Феїні танці ніколи не закінчуються вчасно. Ти втрачаєш день і гаманець.",
            { health: -3, gold: -15 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Ask them for a favour", "Попросити про послугу"),
        outcomes: [
          out(
            3,
            "The winged lord sends one of his court to follow you.",
            "Крилатий володар посилає за тобою когось зі свого двору.",
            { card: "ally" },
          ),
          out(
            2,
            "Fairy favours come with a price, and they collect it at once.",
            "Послуги фей мають ціну, і вони стягують її одразу.",
            { health: -6, card: "own" },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Watch from the shadows", "Спостерігати з тіні"),
        outcomes: [
          out(
            3,
            "You learn a few of their graceful steps.",
            "Ти переймаєш кілька їхніх витончених кроків.",
            { card: "own" },
          ),
          out(
            2,
            "They hate being watched. A swarm of moths chases you away.",
            "Вони ненавидять, коли за ними стежать. Рій метеликів проганяє тебе.",
            { health: -5, gold: 15 },
          ),
        ],
      },
    ],
  },
  {
    id: "ti_donkey",
    hero: "titania",
    icon: "horseHead",
    tint: "#d96aa8",
    weight: 1,
    title: both("The enchanted donkey", "Зачарований осел"),
    text: both(
      "A donkey with a flower crown sits in a sea of pink blossoms. A fairy queen strokes its ears and sighs as if it were the most handsome creature alive. The donkey looks at you with very human eyes.",
      "У морі рожевого цвіту сидить осел у квітковому вінку. Королева фей гладить йому вуха й зітхає, ніби це найвродливіша істота на світі. Осел дивиться на тебе дуже людськими очима.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Break the spell", "Зняти чари"),
        outcomes: [
          out(
            3,
            "The donkey turns back into a weaver, who pays you with everything he has.",
            "Осел знову стає ткачем, і той віддає тобі все, що має.",
            { gold: 45 },
          ),
          out(
            2,
            "The queen is furious that you ruined her romance.",
            "Королева в люті, що ти зіпсував їй роман.",
            { foe: 1 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both(
          "Scratch the donkey behind the ears",
          "Почухати віслюка за вухами",
        ),
        outcomes: [
          out(
            3,
            "The queen is touched and lays a hand on your forehead. Her blessing is light and does not come off.",
            "Королева розчулена й кладе долоню тобі на чоло. Її благословення легке й не змивається.",
            { maxHp: 3 },
          ),
          out(
            2,
            "Meanwhile the donkey eats your map. You get lost and find a coin where you should never have been.",
            "Тим часом віслюк з'їдає твою мапу. Ти блукаєш і знаходиш монету там, де не мав би опинитися.",
            { first: "p2", gold: 10 },
          ),
        ],
      },
      {
        icon: "openBook",
        label: both("Ask the donkey for advice", "Попросити в осла поради"),
        outcomes: [
          out(
            3,
            "Surprisingly, the donkey is wise and teaches you a trick.",
            "Несподівано осел виявляється мудрим і вчить тебе прийому.",
            { card: "own" },
          ),
          out(
            2,
            "The donkey only brays. The queen sets her guards on the rude stranger.",
            "Осел лише реве. Королева нацьковує варту на нечемного чужинця.",
            { health: -5, card: "own" },
          ),
        ],
      },
    ],
  },
  {
    id: "ti_pond",
    hero: "titania",
    icon: "waterDrop",
    tint: "#4a3a9a",
    weight: 1,
    title: both("The moon in the pond", "Місяць у ставку"),
    text: both(
      "The full moon is reflected in a pond full of water lilies, but there is no moon in the sky. A fairy kneels by the water and dips her fingers into the reflection.",
      "У ставку з лататтям відбивається повний місяць, але в небі місяця немає. Фея стоїть навколішки біля води й торкається відображення пальцями.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both(
          "Reach for the moon in the water",
          "Потягнутися до місяця у воді",
        ),
        outcomes: [
          out(
            3,
            "Moonlit water fills you with strength.",
            "Вода з місячним сяйвом наповнює тебе силою.",
            { health: 6, card: "own" },
          ),
          out(
            2,
            "The water is cold as the grave.",
            "Вода холодна, як могила.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Fish out the reflection", "Виловити відображення"),
        outcomes: [
          out(
            3,
            "You pull out a silver disc that a jeweler will love.",
            "Ти витягаєш срібний диск, що сподобається ювеліру.",
            { gold: 50 },
          ),
          out(
            2,
            "The pond pulls back, and you go under.",
            "Ставок тягне у відповідь, і ти йдеш під воду.",
            { health: -7, gold: 20 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Help the fairy", "Допомогти феї"),
        outcomes: [
          out(
            3,
            "Together you lift the moon back into the sky. She promises to remember you.",
            "Удвох ви повертаєте місяць на небо. Вона обіцяє тебе пам'ятати.",
            { card: "ally" },
          ),
          out(
            2,
            "The moon is heavier than it looks.",
            "Місяць важчий, ніж здається.",
            { health: -5, gold: 15 },
          ),
        ],
      },
    ],
  },
];
