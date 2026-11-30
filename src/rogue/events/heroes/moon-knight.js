import { both, out, nothing, leave } from "../helpers.js";

export const moon_knightEvents = [
  {
    id: "moon_three_faces",
    hero: "moon-knight",
    icon: "ghost",
    tint: "#b9c7d4",
    weight: 1,
    title: both("Three men in one room", "Троє в одній кімнаті"),
    text: both(
      "A cramped flat above a shuttered museum, three chairs around a table and three different coats on three different hooks. A man in a pale suit stares at you, a man in a white hood stares at you, and a bird-skulled figure stares at you, and you realize they all share the same coffee.",
      "Тісна квартира над зачиненим музеєм, три стільці навколо столу й три різні плащі на трьох різних гачках. Чоловік у блідому костюмі дивиться на тебе, чоловік у білому каптурі дивиться на тебе, і постать із пташиним черепом дивиться на тебе, а ти розумієш, що кава в них одна на всіх.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both(
          "Ask the one in the suit for help",
          "Попросити допомоги в того, що в костюмі",
        ),
        outcomes: [
          out(
            3,
            "He is polite and very tired. He shows you a technique he practices at night and gives you a few coins from a drawer full of spare masks.",
            "Він ввічливий і дуже втомлений. Показує тобі прийом, який відточує вночі, й дає кілька монет із шухляди, повної запасних масок.",
            { card: "ally", gold: 20 },
          ),
          out(
            2,
            "He makes you a sandwich and stares for a while. It is the strangest kindness of your journey.",
            "Він робить тобі бутерброд і довго мовчки дивиться. Це найдивніша доброта у твоїй подорожі.",
            { health: 3 },
          ),
        ],
      },
      {
        icon: "muscleUp",
        label: both(
          "Challenge the hooded one to a sparring match",
          "Викликати того, що в каптурі, на спарринг",
        ),
        outcomes: [
          out(
            3,
            "He moves like a thought you were about to have. You lose, and learn more than you would have winning.",
            "Він рухається, як думка, яку ти ще не встиг подумати. Ти програєш і дізнаєшся більше, ніж за перемоги.",
            { card: "own", health: -3 },
          ),
          out(
            2,
            "You land one blow. He laughs, the cheerful laugh of someone who has been told he does not exist.",
            "Ти влучаєш одним ударом. Він сміється веселим сміхом людини, якій сказали, що її не існує.",
            { gold: 35 },
          ),
        ],
      },
      {
        icon: "skullStaff",
        label: both(
          "Bow to the bird-skulled one",
          "Вклонитися тому, що з пташиним черепом",
        ),
        cost: 15,
        outcomes: [
          out(
            2,
            "A voice older than the city says your name as if it were a debt that has just been settled. You feel lighter and a little watched.",
            "Голос, старший за місто, вимовляє твоє ім'я, ніби борг, який щойно сплатили. Ти почуваєшся легшим і трохи під наглядом.",
            { health: 5 },
          ),
          out(
            2,
            "Without a word the figure guides your hands through a technique, patiently, as if it had done this many times.",
            "Постать мовчки веде твої руки крізь прийом, терпляче, ніби робила це багато разів.",
            { card: "ally" },
          ),
        ],
      },
      leave(
        "You back out of the room. Three voices say 'goodnight' at the same time, one of them a little late.",
        "Ти задкуєш із кімнати. Три голоси одночасно кажуть «на добраніч», один із них трохи запізнюється.",
      ),
    ],
  },
  {
    id: "moon_rooftops",
    hero: "moon-knight",
    icon: "sun",
    tint: "#8fb4d9",
    weight: 1,
    title: both("Rooftops under the moon", "Дахи під місяцем"),
    text: both(
      "The city is a staircase of chimneys. A white cape snaps in the wind on the far edge of a roof, and a voice you can hear but cannot place says that tonight is a good night for a long jump.",
      "Місто схоже на сходи з димарів. На дальньому краю даху на вітрі тріпоче білий плащ, а голос, який ти чуєш, але не можеш визначити, каже, що сьогодні гарна ніч для довгого стрибка.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Follow him across the rooftops", "Піти за ним дахами"),
        outcomes: [
          out(
            3,
            "You learn a way of moving that feels like falling in a chosen direction. It turns into a technique of your own.",
            "Ти вчишся рухатися так, ніби падаєш у вибраному напрямку. Це перетворюється на твій власний прийом.",
            { card: "ally" },
          ),
          out(
            2,
            "You misjudge the third jump. The awning on the street below is soft, mostly.",
            "Ти помиляєшся з третім стрибком. Тент на вулиці внизу м'який, переважно.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both(
          "Ask him who he really is",
          "Спитати його, ким він насправді є",
        ),
        outcomes: [
          out(
            3,
            "'Depends on the hour,' he says, and gives you a coin for asking an honest question.",
            "«Залежить від години», — каже він і дає тобі монету за чесне запитання.",
            { gold: 45 },
          ),
          out(
            2,
            "He says three answers in three different voices and then falls silent, embarrassed, and presses a coin into your hand.",
            "Він вимовляє три відповіді трьома різними голосами й замовкає, зніяковівши, а потім тицяє тобі в руку монету.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "robberMask",
        label: both(
          "Lift a purse from a passing thief",
          "Поцупити гаманець у злодія, що проходить повз",
        ),
        outcomes: [
          out(
            3,
            "The thief was carrying a haul stolen from other thieves. You return it to no one.",
            "Злодій ніс здобич, украдену в інших злодіїв. Ти не повертаєш її нікому.",
            { gold: 60 },
          ),
          out(
            2,
            "A white shape drops from the dark and takes the purse back. 'Not tonight,' it says. It is polite about it.",
            "Біла постать падає з темряви й забирає гаманець. «Не сьогодні», — каже вона. Ввічливо.",
            { gold: -10 },
          ),
        ],
      },
      leave(
        "You stay on the street. The cape passes overhead and for a moment the moon looks a little less lonely.",
        "Ти лишаєшся на вулиці. Плащ пролітає над головою, і на мить місяць виглядає менш самотнім.",
      ),
    ],
  },
  {
    id: "moon_therapy",
    hero: "moon-knight",
    icon: "bookPile",
    tint: "#9aa9b5",
    weight: 1,
    title: both("The sandstone confessional", "Піщаник сповіді"),
    text: both(
      "A hall of pale stone, hieroglyphs crawling up the walls like ivy. A figure sits with its back to you on a low bench and says, without turning, that the first rule of this place is that you are not supposed to be here.",
      "Зала з блідого каменю, ієрогліфи повзуть стінами, мов плющ. Постать сидить до тебе спиною на низькій лаві й каже, не обертаючись, що перше правило цього місця: тобі тут бути не слід.",
    ),
    choices: [
      {
        icon: "openBook",
        label: both("Read the hieroglyphs", "Прочитати ієрогліфи"),
        outcomes: [
          out(
            3,
            "The wall tells an old story about a man who stood up after dying. It is quite short and very helpful.",
            "Стіна розповідає стару історію про чоловіка, який підвівся після смерті. Вона досить коротка й дуже корисна.",
            { card: "ally" },
          ),
          out(
            2,
            "The symbols rearrange themselves while you look. You leave with a headache and a coin you did not have before.",
            "Символи перебудовуються, поки ти дивишся. Ти йдеш із головним болем і монетою, якої раніше не мав.",
            { health: -2, gold: 25 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Sit beside the figure", "Сісти поруч із постаттю"),
        outcomes: [
          out(
            3,
            "You sit together for a long time and say nothing. When you stand, something in your chest is quieter.",
            "Ви довго сидите разом і мовчите. Коли ти підводишся, щось у грудях стає тихішим.",
            { health: 5 },
          ),
          out(
            2,
            "It tells you the strangest story you have ever heard, and then asks if you believe it. You say yes. It seems relieved.",
            "Воно розповідає найдивнішу історію, яку ти чув, а потім питає, чи віриш ти. Ти кажеш «так». Воно, здається, відчуває полегшення.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both(
          "Leave an offering on the altar",
          "Залишити підношення на вівтарі",
        ),
        cost: 20,
        outcomes: [
          out(
            2,
            "The stone accepts it with a low hum. A cold light settles on your shoulders like a cloak.",
            "Камінь приймає його тихим гулом. Холодне світло лягає тобі на плечі, мов плащ.",
            { health: 4, card: "ally" },
          ),
          out(
            2,
            "The offering vanishes. Moments later it comes back, doubled, as if from a very distant account.",
            "Підношення зникає. Через мить воно повертається вдвічі більшим, ніби з дуже далекого рахунку.",
            { gold: 50 },
          ),
        ],
      },
      leave(
        "You back toward the door. 'Come back when you remember,' says the figure.",
        "Ти задкуєш до дверей. «Повертайся, коли згадаєш», — каже постать.",
      ),
    ],
  },
];
