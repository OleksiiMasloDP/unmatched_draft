import { both, out, leave } from "../helpers.js";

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
            "You make it back to the jeep. He shares his water and a quiet word of respect.",
            "Ви добираєтеся до джипа. Він ділиться водою й тихим словом поваги.",
            { health: 4 },
          ),
          out(
            2,
            "On the way out you find a dropped supply crate.",
            "Дорогою ви знаходите загублений ящик із припасами.",
            { gold: 30 },
          ),
        ],
      },
      leave(
        "You slip away through the grass. Behind you, something hisses.",
        "Ти вислизаєш крізь траву. Позаду щось сичить.",
      ),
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
        icon: "bread",
        label: both("Share their rations", "Розділити з ними пайок"),
        outcomes: [
          out(
            3,
            "Canned beans by a campfire have never tasted so good.",
            "Консервована квасоля біля багаття ще ніколи не була такою смачною.",
            { health: 6 },
          ),
          out(
            2,
            "The rations are mostly crackers, but someone slips you a few coins for the road.",
            "Пайок — переважно галети, але хтось потай дає тобі кілька монет на дорогу.",
            { health: 2, gold: 20 },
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
            { health: -2 },
          ),
        ],
      },
      leave(
        "You switch off the radio and drive on alone.",
        "Ти вимикаєш рацію й їдеш далі сам.",
      ),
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
            "His advice makes you rethink one of your own habits.",
            "Його порада змушує тебе переосмислити одну з власних звичок.",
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
            "Mostly bandages and a flask. Both are useful tonight.",
            "Здебільшого бинти й фляга. Сьогодні знадобиться і те, і те.",
            { health: 6 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Leave a careless habit behind",
          "Залишити тут необережну звичку",
        ),
        remove: true,
        gold: 0,
        text: both(
          "He nods slowly. Careless people do not last long out here, he says.",
          "Він повільно киває. Необережні тут довго не живуть, каже він.",
        ),
      },
      leave(
        "You leave him to his fire and his memories.",
        "Ти залишаєш його з його вогнем і спогадами.",
      ),
    ],
  },
];
