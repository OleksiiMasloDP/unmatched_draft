import { both, out } from "../helpers.js";

export const robert_muldoonEvents = [
  {
    id: "muldoon_hunt",
    hero: "robert-muldoon",
    icon: "crossedSwords",
    tint: "#e2632b",
    weight: 1,
    title: both("Clever girl", "Розумна дівчинка"),
    text: both(
      "A game warden in a slouch hat crouches in the tall grass, shotgun ready, watching a patch of ferns that is moving against the wind. Without looking at you, he whispers that the hunter here is not him, and that you should keep very, very still.",
      "Мисливський наглядач у капелюсі з обвислими крисами присів у високій траві зі стрільбою напоготові й стежить за папоротями, що ворушаться проти вітру. Не дивлячись на тебе, він шепоче, що мисливець тут не він, і що тобі варто стояти дуже, дуже тихо.",
    ),
    choices: [
      {
        icon: "rock",
        label: both("Stay perfectly still", "Завмерти"),
        outcomes: [
          out(
            3,
            "The ferns part, and the warden fires once. Afterwards he shows you how to spot an ambush before it happens.",
            "Папороті розступаються, і наглядач стріляє один раз. Потім він показує тобі, як помітити засідку ще до того, як вона станеться.",
            { card: "ally" },
          ),
          out(
            2,
            "Something hits you from the side you were not watching. The warden drives it off and patches you up, grim-faced.",
            "Щось б'є тебе з того боку, куди ти не дивився. Наглядач відганяє його й похмуро тебе латає.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Lure it into the open", "Виманити його на відкрите місце"),
        outcomes: [
          out(
            3,
            "You sprint across the clearing and the shot rings out exactly on time. The park pays a bounty.",
            "Ти мчиш через галявину, і постріл лунає точно вчасно. Парк виплачує винагороду.",
            { gold: 55 },
          ),
          out(
            2,
            "It is faster than you. Much faster. You survive, barely.",
            "Воно швидше за тебе. Набагато швидше. Ти виживаєш, ледве-ледве.",
            { health: -6, gold: 20 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Back away together", "Разом відступити"),
        outcomes: [
          out(
            3,
            "You make it back to the jeep. On the way he explains what he read in the tracks.",
            "Ви дістаєтеся джипа. Дорогою він пояснює, що прочитав за слідами.",
            { foe: -1 },
          ),
          out(
            2,
            "On the way out you find a dropped supply crate.",
            "Дорогою ви знаходите загублений ящик із припасами.",
            { gold: 30 },
          ),
        ],
      },
    ],
  },
  {
    id: "muldoon_backup",
    hero: "robert-muldoon",
    icon: "shakingHands",
    tint: "#f08a24",
    weight: 1,
    title: both("Call for backup", "Виклик підкріплення"),
    text: both(
      "A radio crackles on the dashboard of an abandoned jeep. A calm voice asks anyone listening to help set the perimeter before nightfall. A crew in orange helmets is already unloading heavy crates nearby.",
      "На панелі покинутого джипа тріщить рація. Спокійний голос просить усіх, хто чує, допомогти облаштувати периметр до ночі. Неподалік бригада в помаранчевих касках уже розвантажує важкі ящики.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Help set the traps", "Допомогти ставити пастки"),
        outcomes: [
          out(
            3,
            "By sunset the perimeter is ready, and the crew teaches you a few tricks of the trade.",
            "До заходу сонця периметр готовий, а бригада навчає тебе кількох професійних хитрощів.",
            { card: "ally" },
          ),
          out(
            2,
            "You step on one of your own traps. The crew is sympathetic and pays you for the work anyway.",
            "Ти наступаєш на власну пастку. Бригада співчуває й однаково платить тобі за роботу.",
            { health: -3, gold: 30 },
          ),
        ],
      },
      {
        icon: "cardPlay",
        label: both("Sit down with the guards", "Підсісти до охоронців"),
        outcomes: [
          out(
            3,
            "They compare notes on everything that hunts in these parts. You listen.",
            "Вони звіряють нотатки про все, що тут полює. Ти слухаєш.",
            { foe: -1 },
          ),
          out(
            2,
            "They deal you into their card game out of boredom and soon regret it.",
            "Від нудьги вони беруть тебе в гру в карти й невдовзі шкодують.",
            { gold: 20 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Borrow a crate", "Позичити ящик"),
        outcomes: [
          out(
            3,
            "Inside are spare supplies nobody will miss. You sell them in the next town.",
            "Усередині запасні припаси, яких ніхто не хватиться. Ти продаєш їх у наступному місті.",
            { gold: 45 },
          ),
          out(
            2,
            "The crate is full of tranquilizer darts. One of them goes off. You lose an afternoon.",
            "Ящик повний дротиків зі снодійним. Один спрацьовує. Ти втрачаєш пів дня.",
            { first: "p2" },
          ),
        ],
      },
    ],
  },
  {
    id: "muldoon_hunted",
    hero: "robert-muldoon",
    icon: "hornedSkull",
    tint: "#c94f1c",
    weight: 1,
    title: both("The hunter's lesson", "Урок мисливця"),
    text: both(
      "By a dying campfire, an old hunter cleans his rifle and talks about the animals that hunted him back. He says the trick is never to stop moving, and never to walk where you have not looked.",
      "Біля згасаючого багаття старий мисливець чистить рушницю й розповідає про звірів, які полювали на нього у відповідь. Він каже, що вся хитрість у тому, щоб ніколи не зупинятися й ніколи не ступати туди, куди ти не подивився.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Listen to his stories", "Слухати його історії"),
        outcomes: [
          out(
            3,
            "One story is about running straight through a pack to escape it. You remember every detail.",
            "Одна історія — про те, як прорватися просто крізь зграю, щоб утекти. Ти запам'ятовуєш кожну деталь.",
            { card: "ally" },
          ),
          out(
            2,
            "His advice makes you rethink one of your own moves.",
            "Його порада змушує тебе переосмислити один із власних прийомів.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Buy his old gear", "Купити його старе спорядження"),
        cost: 20,
        outcomes: [
          out(
            3,
            "The gear is worn but reliable, and it comes with a lesson in how to use it.",
            "Спорядження поношене, але надійне, і до нього додається урок, як ним користуватися.",
            { card: "ally" },
          ),
          out(
            2,
            "Mostly a whistle and a torn map. Both turn out to be useful tonight.",
            "Здебільшого свисток і подерта мапа. Сьогодні стає в пригоді і те, і те.",
            { first: "p1" },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both(
          "Ask him what will get you killed",
          "Спитати, що тебе згубить",
        ),
        remove: true,
        gold: 0,
        text: both(
          "He points at one of your moves without a word. Careless people do not last long here.",
          "Він мовчки показує на один із твоїх прийомів. Необережні тут довго не живуть.",
        ),
      },
    ],
  },
];
