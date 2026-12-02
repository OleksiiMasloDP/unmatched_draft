import { both, out, leave } from "../helpers.js";

export const angelEvents = [
  {
    id: "angel_brooding",
    hero: "angel",
    icon: "ghost",
    tint: "#7a3fa0",
    weight: 1,
    title: both("The brooding vampire", "Похмурий вампір"),
    text: both(
      "In the back of an all-night diner sits a pale man in a long dark coat, staring into a cup of something red. He says he has two hundred years of mistakes to make up for, and asks whether you have ever done anything you could not take back.",
      "У глибині нічної забігайлівки сидить блідий чоловік у довгому темному пальті й дивиться в чашку з чимось червоним. Він каже, що має двісті років помилок, які треба спокутувати, і питає, чи робив ти колись щось, чого вже не повернеш.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Listen to his story", "Вислухати його історію"),
        outcomes: [
          out(
            3,
            "His centuries of fighting have taught him more than any school. He shares one hard lesson.",
            "Століття боїв навчили його більшого, ніж будь-яка школа. Він ділиться одним гірким уроком.",
            { card: "ally" },
          ),
          out(
            2,
            "The story is long and very sad. You leave thinking hard about your own choices.",
            "Історія довга й дуже сумна. Ти йдеш, глибоко замислившись над власним вибором.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Buy him a real meal", "Пригостити його справжньою їжею"),
        cost: 10,
        outcomes: [
          out(
            3,
            "He laughs for the first time in a while and pays for your dinner too, plus a little extra.",
            "Він уперше за довгий час сміється й платить і за твою вечерю, ще й із надлишком.",
            { gold: 30, health: 3 },
          ),
          out(
            2,
            "He politely pushes the plate to you. You eat well.",
            "Він чемно підсуває тарілку тобі. Ти добре наїдаєшся.",
            { health: 5 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Confess an old mistake", "Зізнатися в старій помилці"),
        remove: true,
        gold: 0,
        text: both(
          "He nods without judgment. Saying it out loud makes it easier to let go.",
          "Він киває без осуду. Сказати це вголос виявляється достатньо, щоб відпустити.",
        ),
      },
      leave(
        "You leave him to his cup. He does not look up.",
        "Ти залишаєш його з його чашкою. Він не підводить погляду.",
      ),
    ],
  },
  {
    id: "angel_slayer",
    hero: "angel",
    icon: "crossedSwords",
    tint: "#d6643a",
    weight: 1,
    title: both("Five by five", "П'ять на п'ять"),
    text: both(
      "A young woman with a knife and a reckless grin kicks open a crypt door. Something inside snarls. She glances back at you and asks if you are coming, because she is not waiting.",
      "Молода жінка з ножем і безрозсудною усмішкою вибиває двері склепу. Щось усередині гарчить. Вона озирається на тебе й питає, чи йдеш ти, бо чекати вона не збирається.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Charge in with her", "Кинутися всередину з нею"),
        outcomes: [
          out(
            3,
            "The crypt is cleared in minutes. She teaches you to move through a crowd without stopping.",
            "Склеп очищено за кілька хвилин. Вона вчить тебе прориватися крізь натовп, не зупиняючись.",
            { card: "ally" },
          ),
          out(
            2,
            "You are not as fast as she is. You come out bitten but alive.",
            "Ти не такий швидкий, як вона. Виходиш покусаним, але живим.",
            { health: -5, gold: 25 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Search the crypt afterwards", "Обшукати склеп після бою"),
        outcomes: [
          out(
            3,
            "Old graves hold old gold. She lets you keep it all.",
            "У старих могилах — старе золото. Вона дозволяє тобі залишити все собі.",
            { gold: 50 },
          ),
          out(
            2,
            "One of the dead was not quite finished. You deal with it, painfully.",
            "Один із мерців ще не зовсім закінчив. Ти з ним розбираєшся — болісно.",
            { health: -4, gold: 20 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Talk her down", "Заспокоїти її"),
        outcomes: [
          out(
            3,
            "She rolls her eyes but listens. Later she leaves you a small gift of thanks.",
            "Вона закочує очі, але слухає. Пізніше вона залишає тобі невеликий подарунок на знак подяки.",
            { gold: 30, health: 2 },
          ),
          out(
            2,
            "She does not like being told what to do. She shoves you aside and goes in anyway.",
            "Їй не подобається, коли нею керують. Вона відштовхує тебе й однаково заходить.",
            { health: -2 },
          ),
        ],
      },
      leave(
        "You let her go in alone. The screams that follow are not hers.",
        "Ти відпускаєш її саму. Крики, що лунають потім, — не її.",
      ),
    ],
  },
  {
    id: "angel_killer",
    hero: "angel",
    icon: "skullCrossedBones",
    tint: "#e0a43a",
    weight: 1,
    title: both("Killer of the dead", "Убивця мертвих"),
    text: both(
      "A hill of skulls rises under a glowing moon, and an old wooden stake sits on top of it, humming with power. Something in the dark is guarding it, and it has noticed you.",
      "Під сяйливим місяцем здіймається пагорб із черепів, а на вершині стоїть старий дерев'яний кілок, що гуде від сили. Щось у темряві його охороняє — і воно тебе помітило.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Fight for the stake", "Битися за кілок"),
        outcomes: [
          out(
            3,
            "The guardian falls. The stake fits your hand as if it was made for you.",
            "Охоронець падає. Кілок лягає в руку так, ніби його зробили для тебе.",
            { health: -3, card: "ally" },
          ),
          out(
            2,
            "The guardian is stronger than it looked. You retreat with a few bones as souvenirs.",
            "Охоронець сильніший, ніж здавався. Ти відступаєш, прихопивши на згадку кілька кісток.",
            { health: -6, gold: 20 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Sneak up the hill", "Прокрастися на пагорб"),
        outcomes: [
          out(
            3,
            "You grab the stake and run before the guardian turns around.",
            "Ти хапаєш кілок і тікаєш, поки охоронець не обернувся.",
            { card: "ally" },
          ),
          out(
            2,
            "The skulls shift under your feet. You tumble down and land among loose coins.",
            "Черепи осипаються під ногами. Ти скочуєшся вниз і падаєш серед розсипаних монет.",
            { health: -3, gold: 35 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both(
          "Leave an offering and back away",
          "Залишити дар і відступити",
        ),
        cost: 15,
        outcomes: [
          out(
            3,
            "The guardian accepts and lets you rest by the fire unharmed.",
            "Охоронець приймає дар і дозволяє тобі безпечно відпочити біля вогню.",
            { health: 7 },
          ),
          out(
            2,
            "It takes the coins and growls. You decide not to push your luck.",
            "Він забирає монети й гарчить. Ти вирішуєш не випробовувати долю.",
            { health: 3 },
          ),
        ],
      },
      leave(
        "You turn away from the hill. The stake keeps humming behind you.",
        "Ти відвертаєшся від пагорба. Кілок і далі гуде позаду.",
      ),
    ],
  },
];
