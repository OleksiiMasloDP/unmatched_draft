import { both, out, leave } from "../helpers.js";

export const beowulfEvents = [
  {
    id: "beowulf_mead",
    hero: "beowulf",
    icon: "bread",
    tint: "#d9a441",
    weight: 1,
    title: both("The mead hall", "Медова зала"),
    text: both(
      "A great hall rings with songs and laughter. A broad-shouldered warrior raises a golden drinking horn and roars that any guest who can match him cup for cup will hear the greatest story ever told.",
      "Велика зала дзвенить від пісень і сміху. Широкоплечий воїн підіймає золотий ріг для пиття й гримить, що кожен гість, який вип'є з ним чару за чарою, почує найвеличнішу історію на світі.",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both("Match him cup for cup", "Пити з ним нарівні"),
        outcomes: [
          out(
            3,
            "You hold your own. He claps you on the back so hard it hurts, and teaches you a warrior's trick.",
            "Ти тримаєшся нарівні. Він ляскає тебе по спині так, що аж болить, і вчить тебе прийому воїнів.",
            { card: "ally" },
          ),
          out(
            2,
            "You wake up under a table with a pounding head and a purse full of someone else's coins.",
            "Ти прокидаєшся під столом із гудучою головою і гаманцем, повним чужих монет.",
            { health: -3, gold: 35 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Listen to the story", "Слухати історію"),
        outcomes: [
          out(
            3,
            "He tells of a monster torn apart with bare hands. You feel braver just hearing it.",
            "Він розповідає про чудовисько, розірване голими руками. Від самої розповіді ти стаєш хоробрішим.",
            { health: 5 },
          ),
          out(
            2,
            "The story makes you rethink how you fight.",
            "Історія змушує тебе переосмислити, як ти б'єшся.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "punch",
        label: both(
          "Challenge him to arm wrestling",
          "Викликати його на армрестлінг",
        ),
        outcomes: [
          out(
            3,
            "You lose, obviously. But the crowd loves you, and they pay for your drinks and more.",
            "Ти, звісно, програєш. Але натовп тебе полюбив і оплачує тобі напої й не тільки.",
            { gold: 45 },
          ),
          out(
            2,
            "Your arm will recover. Probably.",
            "Твоя рука одужає. Мабуть.",
            { health: -4 },
          ),
        ],
      },
      leave(
        "You slip out into the cold night. The singing goes on until dawn.",
        "Ти вислизаєш у холодну ніч. Співи не вщухають до світанку.",
      ),
    ],
  },
  {
    id: "beowulf_grendel",
    hero: "beowulf",
    icon: "hornedSkull",
    tint: "#3a7a6a",
    weight: 1,
    title: both("The monster's arm", "Рука чудовиська"),
    text: both(
      "Above the door of a ruined hall hangs a huge clawed arm, torn from something that should not exist. Villagers whisper that its mother is still out in the marsh, and that she is coming back for it.",
      "Над дверима зруйнованої зали висить величезна пазуриста рука, вирвана в чогось, чого не мало б існувати. Селяни шепочуть, що його мати досі десь у болоті і що вона повернеться по неї.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Wait for the mother", "Чекати на матір"),
        outcomes: [
          out(
            3,
            "She comes at midnight. You drive her back into the dark, and you will never fight the same way again.",
            "Вона приходить опівночі. Ти відганяєш її назад у темряву — і вже ніколи не битимешся так, як раніше.",
            { health: -4, card: "ally" },
          ),
          out(
            2,
            "She is stronger than any story said. You survive, and the villagers reward you anyway.",
            "Вона сильніша, ніж розповідали в історіях. Ти виживаєш, і селяни однаково тебе винагороджують.",
            { health: -7, gold: 45 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell the arm", "Продати руку"),
        outcomes: [
          out(
            3,
            "A wandering collector pays a fortune for it and does not ask questions.",
            "Мандрівний колекціонер платить за неї цілий статок і не ставить запитань.",
            { gold: 55 },
          ),
          out(
            2,
            "The arm twitches as you take it down. You drop it and run, but grab a few coins on the way.",
            "Рука смикається, коли ти її знімаєш. Ти кидаєш її й тікаєш, прихопивши дорогою кілька монет.",
            { gold: 20, health: -2 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Help fortify the hall", "Допомогти укріпити залу"),
        outcomes: [
          out(
            3,
            "The villagers feed you well for your work.",
            "Селяни добре годують тебе за роботу.",
            { health: 6 },
          ),
          out(
            2,
            "Hard labor and a little pay.",
            "Тяжка праця й невелика платня.",
            { gold: 25 },
          ),
        ],
      },
      leave(
        "You leave before nightfall. Something in the marsh howls.",
        "Ти йдеш до заходу сонця. У болоті щось виє.",
      ),
    ],
  },
  {
    id: "beowulf_poem",
    hero: "beowulf",
    icon: "scrollUnfurled",
    tint: "#2f6b5a",
    weight: 1,
    title: both("The epic poem", "Епічна поема"),
    text: both(
      "An old skald sits by a burning brazier, writing verses about heroes on a long scroll. He looks you up and down and says there is room for one more name in the poem, if you can earn it.",
      "Старий скальд сидить біля палаючої жаровні й записує вірші про героїв на довгий сувій. Він оглядає тебе з голови до ніг і каже, що в поемі є місце ще для одного імені, якщо ти його заслужиш.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Prove your courage", "Довести свою відвагу"),
        outcomes: [
          out(
            3,
            "You pass his trial. Your deeds earn a verse and a hero's technique.",
            "Ти проходиш його випробування. Твої подвиги заслуговують на рядок і на прийом героя.",
            { card: "ally" },
          ),
          out(
            2,
            "The trial is harder than you expected. Still, he writes a short verse about your stubbornness.",
            "Випробування важче, ніж ти думав. Та він однаково пише короткий рядок про твою впертість.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both(
          "Pay for a flattering verse",
          "Заплатити за хвалебний рядок",
        ),
        cost: 15,
        outcomes: [
          out(
            3,
            "The verse is so good that people pay to hear it. You earn back more than you spent.",
            "Рядок такий вдалий, що люди платять, аби його почути. Ти повертаєш більше, ніж витратив.",
            { gold: 40 },
          ),
          out(
            2,
            "The verse is mediocre, but it lifts your spirits.",
            "Рядок посередній, але піднімає тобі настрій.",
            { health: 4 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Ask him to strike a shameful deed",
          "Попросити викреслити ганебний вчинок",
        ),
        remove: true,
        gold: 0,
        text: both(
          "He crosses out one line with a heavy stroke. It is as if it never happened.",
          "Він важким штрихом закреслює один рядок. Наче цього й не було.",
        ),
      },
      leave(
        "You thank him and walk on. Behind you, the quill keeps scratching.",
        "Ти дякуєш і йдеш далі. Позаду перо й далі шкребе.",
      ),
    ],
  },
];
