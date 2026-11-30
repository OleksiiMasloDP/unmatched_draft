import { both, out, nothing, leave } from "../helpers.js";

export const aliceEvents = [
  {
    id: "alice_tea_party",
    hero: "alice",
    icon: "bread",
    tint: "#e07bb5",
    weight: 1,
    title: both("The never-ending tea party", "Нескінченне чаювання"),
    text: both(
      "A long table in the middle of the road, laid for forty guests and attended by three. A man in a crooked top hat pours tea into a cup that is already full and informs you that it is always six o'clock. A blonde girl in a blue dress stirs her cup with the calm of someone who stopped arguing hours ago.",
      "Посеред дороги стоїть довгий стіл, накритий на сорок гостей, а сидять за ним троє. Чоловік у кривому циліндрі наливає чай у вже повну чашку й повідомляє, що зараз завжди шоста година. Дівчина в блакитній сукні помішує чай із спокоєм людини, яка давно перестала сперечатися.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Take a seat and play along", "Сісти й підіграти"),
        outcomes: [
          out(
            3,
            "You answer a riddle that has no answer, and everyone agrees you were right. The girl shows you a trick over the teacups as a reward.",
            "Ти відповідаєш на загадку, в якої немає відповіді, і всі погоджуються, що ти мав рацію. Дівчина в нагороду показує тобі прийом над чашками чаю.",
            { card: "ally" },
          ),
          out(
            2,
            "The tea is warm and the hours pass wrongly. You leave rested, and a little confused about your purse.",
            "Чай теплий, а години минають неправильно. Ти йдеш відпочилим і трохи спантеличеним щодо свого гаманця.",
            { health: 3, gold: -10 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Pay for a cup of tea", "Заплатити за чашку чаю"),
        cost: 15,
        outcomes: [
          out(
            3,
            "It is the best tea you have ever tasted. Your wounds feel like someone else's problem.",
            "Це найсмачніший чай у твоєму житті. Рани тепер здаються чужою проблемою.",
            { health: 5 },
          ),
          out(
            2,
            "The man in the hat refunds you twice, for reasons of his own.",
            "Чоловік у циліндрі повертає тобі гроші двічі, з власних міркувань.",
            { gold: 40 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Pocket a spoon while they argue",
          "Поцупити ложку, поки вони сперечаються",
        ),
        outcomes: [
          out(
            3,
            "The spoon is solid silver. Nobody notices, because nobody ever notices anything here.",
            "Ложка виявляється зі щирого срібла. Ніхто не помічає, бо тут ніхто нічого не помічає.",
            { gold: 50 },
          ),
          out(
            2,
            "The whole table turns to look at you at the same moment. You are asked to leave, loudly, in verse.",
            "Увесь стіл одночасно обертається до тебе. Тебе просять піти, голосно й віршами.",
            { gold: -15, health: -2 },
          ),
        ],
      },
      leave(
        "You back away. The man in the hat waves goodbye with the teapot, still pouring.",
        "Ти задкуєш. Чоловік у циліндрі махає на прощання чайником, не переставши наливати.",
      ),
    ],
  },
  {
    id: "alice_looking_glass",
    hero: "alice",
    icon: "magnifyingGlass",
    tint: "#6aa7d8",
    weight: 1,
    title: both("The mirror that answers back", "Дзеркало, що відповідає"),
    text: both(
      "A tall mirror leans against a ruined wall, and your reflection is already walking away from you. In the glass, a girl in a blue dress holds out her hand as if the surface were only water.",
      "Високе дзеркало стоїть біля зруйнованої стіни, а твоє відображення вже йде геть від тебе. У склі дівчина в блакитній сукні простягає руку, ніби поверхня лише вода.",
    ),
    choices: [
      {
        icon: "ghost",
        label: both("Step through the glass", "Ступити в дзеркало"),
        outcomes: [
          out(
            3,
            "Everything is the wrong way round, including the rules, and that turns out to favor you. You return with a trick that works in reverse.",
            "Усе навпаки, навіть правила, і це грає тобі на руку. Ти повертаєшся з прийомом, що працює навиворіт.",
            { card: "ally" },
          ),
          out(
            2,
            "You come back out left-handed and missing a few coins from a pocket that was on the right.",
            "Ти виходиш назад лівшею й без кількох монет із кишені, що була праворуч.",
            { gold: -20 },
          ),
          out(
            2,
            "The other side is quiet and cool. You rest there for what feels like a minute and was a whole night.",
            "По той бік тихо й прохолодно. Ти відпочиваєш там, як тобі здається, хвилину, а минула ціла ніч.",
            { health: 4 },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both(
          "Ask your reflection for advice",
          "Попросити поради в відображення",
        ),
        outcomes: [
          out(
            3,
            "It tells you exactly what you were about to do, which is oddly reassuring. Then it shows you how to do it better.",
            "Воно каже тобі саме те, що ти збирався зробити, і це дивно заспокоює. А тоді показує, як зробити це краще.",
            { card: "own" },
          ),
          out(
            2,
            "It tells you that you are the reflection. You decide to think about this later, and feel oddly refreshed.",
            "Воно каже, що це ти відображення. Ти вирішуєш подумати над цим пізніше й дивно бадьорішаєш.",
            { health: 2 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Smash it", "Розбити його"),
        outcomes: [
          out(
            2,
            "Seven years of bad luck turn out to be in coins. Mostly.",
            "Сім років нещастя виявляються в монетах. Здебільшого.",
            { gold: 55 },
          ),
          out(
            3,
            "A thousand shards all look at you at once. You decide never to do that again.",
            "Тисяча уламків одночасно дивиться на тебе. Ти вирішуєш більше так не робити.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You turn your back on the glass. Behind you, the reflection waves politely.",
        "Ти повертаєшся до дзеркала спиною. Позаду відображення ввічливо махає рукою.",
      ),
    ],
  },
  {
    id: "alice_jabberwock",
    hero: "alice",
    icon: "skullCrossedBones",
    tint: "#8a3fb0",
    weight: 1,
    title: both("The Jabberwock's lair", "Лігво Джабервока"),
    text: both(
      "Claws as long as scythes are scraped into the bark of every tree. A great jawed shadow dozes inside a cave, and next to it, a small girl in armor too big for her sharpens a vorpal blade and hums a tune that does not rhyme.",
      "На корі кожного дерева видно подряпини від кігтів завдовжки з коси. У печері дрімає велика щелепата тінь, а поруч мала дівчинка в завеликих латах гострить воргальний меч і наспівує мелодію, що не римується.",
    ),
    choices: [
      {
        icon: "swordman",
        label: both("Fight beside her", "Битися поруч із нею"),
        outcomes: [
          out(
            3,
            "The beast falls with a single clean stroke. She teaches you that stroke so you will remember this fight.",
            "Звір падає від єдиного чистого удару. Вона вчить тебе цього удару, щоб ти пам'ятав цю битву.",
            { card: "ally" },
          ),
          out(
            2,
            "The Jabberwock wakes early. You win, but only just, and the cave has opinions about your ribs.",
            "Джабервок прокидається завчасно. Ти перемагаєш, але ледь-ледь, а печера має свою думку щодо твоїх ребер.",
            { health: -4, gold: 45 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both(
          "Sneak past while it sleeps",
          "Прокрастися, поки він спить",
        ),
        outcomes: [
          out(
            3,
            "You pass a hoard of bones, coins and one very old teacup. The coins are real.",
            "Ти проходиш повз купу кісток, монет і одну дуже стару чашку. Монети справжні.",
            { gold: 50 },
          ),
          out(
            2,
            "A twig snaps. The beast opens one eye, sighs, and goes back to sleep. You are not worth the effort, and you pocket a coin on the way out.",
            "Ламається гілочка. Звір розплющує одне око, зітхає й знову засинає. Ти не вартий зусиль, а на виході підбираєш монету.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both(
          "Offer the creature a snack",
          "Запропонувати створінню перекусити",
        ),
        cost: 10,
        outcomes: [
          out(
            2,
            "It purrs, if that is the word. The girl is furious, but you still learn something about how it moves.",
            "Воно муркоче, якщо це слово тут доречне. Дівчинка розлючена, але ти все одно дізнаєшся дещо про те, як воно рухається.",
            { card: "any" },
          ),
          out(
            3,
            "It eats the snack and your hand briefly. You keep the hand, but not all of the peace of mind.",
            "Воно з'їдає перекус і ненадовго твою руку. Руку ти зберігаєш, а от спокій не весь.",
            { health: -2 },
          ),
        ],
      },
      leave(
        "'Another time,' says the girl, without looking up from her blade.",
        "«Іншим разом», — каже дівчинка, не відриваючись від меча.",
      ),
    ],
  },
];
