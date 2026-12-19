import { both, out, nothing } from "../helpers.js";

export const annie_christmasEvents = [
  {
    id: "annie_riverboat",
    hero: "annie-christmas",
    icon: "rollingDices",
    tint: "#b8434a",
    weight: 1,
    title: both("Poker on the paddle steamer", "Покер на колісному пароплаві"),
    text: both(
      "A paddle steamer rocks at the dock. A towering woman with a string of pearls deals cards with one hand, the other on a very large pot. A chair stands empty across from her.",
      "Колісний пароплав гойдається біля причалу. Висока жінка з ниткою перлин однією рукою роздає карти, іншою тримає величезний банк. Навпроти — порожній стілець.",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both("Sit down and play", "Сісти за стіл"),
        cost: 20,
        outcomes: [
          out(
            2,
            "You bluff through three rounds and clear the table. She slides the pot over with a respectful nod.",
            "Ти блефуєш три раунди й забираєш банк. Вона підсуває його з повагою в погляді.",
            { gold: 80 },
          ),
          out(
            2,
            "The fourth card is a trap. She wins the hand and keeps the pearl she took from your sleeve, but she tips her hat and leaves you some change.",
            "Четверта карта була пасткою. Вона виграє роздачу й залишає собі перлину з твого рукава, але торкається капелюха й залишає трохи дрібних.",
            { gold: 10 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Cheat from the shadows", "Шахраювати з тіні"),
        outcomes: [
          out(
            2,
            "You swap one card and nobody notices. Nobody except the dealer, who respects it enough to pay you off.",
            "Ти підміняєш одну карту, і ніхто не помічає. Крім дилерки, яка поважає таку майстерність і платить, щоб ти мовчав.",
            { gold: 50 },
          ),
          out(
            2,
            "A giant hand lifts you by the collar and drops you into the river.",
            "Величезна рука підіймає тебе за комір і кидає в річку.",
            { health: -3, gold: -20 },
          ),
        ],
      },
      {
        icon: "waterDrop",
        label: both("Ask about the river", "Розпитати про річку"),
        outcomes: [
          out(
            2,
            "She tells a tall tale of a rope, a monster and a bet she never lost. By the end she is teaching you one of her own tricks.",
            "Вона розповідає неймовірну історію про канат, чудовисько й парі, яке вона ніколи не програвала. Під кінець навчає тебе одному зі своїх прийомів.",
            { card: "ally" },
          ),
          out(
            1,
            "She laughs at your questions and sells you a drink instead.",
            "Вона сміється з твоїх питань і замість відповіді продає напій.",
            { gold: -10 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Walk the gangplank at dawn", "Зійти трапом на світанку"),
        remove: true,
        gold: 15,
        text: both(
          "You leave one of your moves on the table, and she quietly pays you the small change.",
          "Ти залишаєш за столом один зі своїх прийомів, а вона мовчки віддає тобі дрібні гроші.",
        ),
      },
    ],
  },
  {
    id: "annie_lagniappe",
    hero: "annie-christmas",
    icon: "coins",
    tint: "#c9892a",
    weight: 1,
    title: both("Something extra on the house", "Щось додому від господині"),
    text: both(
      "In a loud river market a huge woman sells spiced food and gives everyone a little extra. She waves you over like an old friend.",
      "На галасливому річковому ринку велика жінка продає гостру їжу й кожному додає трохи зверху. Вона кличе тебе, мов давнього друга.",
    ),
    choices: [
      {
        icon: "torch",
        label: both(
          "Ask for the dish she warns everyone about",
          "Попросити страву, від якої вона всіх відмовляє",
        ),
        cost: 15,
        outcomes: [
          out(
            3,
            "You finish it. The whole kitchen applauds, and fire no longer impresses you.",
            "Ти доїдаєш до кінця. Уся кухня аплодує, а вогонь тебе більше не вражає.",
            { maxHp: 3 },
          ),
          out(
            1,
            "It is much hotter than it looked. You pay for the milk afterwards.",
            "Це набагато гостріше, ніж здавалося. Потім платиш за молоко.",
            { gold: -10 },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Bet on the dice game", "Поставити на кості"),
        outcomes: [
          out(
            2,
            "Beginner's luck is real, and she grudgingly admits it.",
            "Щастя новачка існує, і вона неохоче це визнає.",
            { gold: 60 },
          ),
          out(
            2,
            "The dice are suspiciously friendly to her. You walk away lighter.",
            "Кості підозріло прихильні до неї. Ти йдеш легшим.",
            { gold: -30 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Ask for work", "Попросити роботу"),
        outcomes: [
          out(
            2,
            "She puts you on the crate-lifting crew for an afternoon and teaches you how to hold your ground.",
            "Вона ставить тебе на ящики на день і вчить стояти на своєму.",
            { card: "ally" },
          ),
          out(
            2,
            "You carry crates until sunset. The pay is honest and small.",
            "Ти носиш ящики до заходу сонця. Платня чесна й невелика.",
            { gold: 25 },
          ),
        ],
      },
    ],
  },
  {
    id: "annie_bayou",
    hero: "annie-christmas",
    icon: "waterDrop",
    tint: "#2f7d6a",
    weight: 1,
    title: both("Lights over the bayou", "Вогні над болотом"),
    text: both(
      "Green lights bob over black water, and somewhere a long way off someone is humming. A flat boat waits at the shore with a lantern and a very long pole, but its owner is nowhere in sight.",
      "Зелені вогники погойдуються над чорною водою, а десь далеко хтось наспівує. На березі чекає плоский човен із ліхтарем і довгим жердиною, але господаря не видно.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Follow the lights", "Піти за вогнями"),
        outcomes: [
          out(
            2,
            "The lights lead to a hollow tree with a stash of old river coins inside.",
            "Вогні ведуть до дуплистого дерева, де лежить схрон старих річкових монет.",
            { gold: 50 },
          ),
          out(
            2,
            "The lights lead into mud up to your knees, and something laughs.",
            "Вогні заводять у багнюку по коліна, і щось сміється.",
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "swordman",
        label: both("Take the boat", "Взяти човен"),
        outcomes: [
          out(
            2,
            "You pole across and meet a ferryman who owes the owner a favour. He pays you in knowledge.",
            "Ти переправляєшся й зустрічаєш перевізника, що винен господарю послугу. Він платить знанням.",
            { card: "ally" },
          ),
          out(
            2,
            "The owner turns out to be very large and very angry. You pay for the boat.",
            "Господар виявляється дуже великим і дуже розлюченим. Ти платиш за човен.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Wait for morning", "Дочекатися ранку"),
        outcomes: [
          out(
            3,
            "Dawn burns off the mist, and you rest as well as the mosquitoes allow.",
            "Світанок розганяє туман, і ти відпочиваєш, наскільки дозволяють комарі.",
            { first: "p1" },
          ),
          out(
            1,
            "The mosquitoes allow no sleep and take a little blood.",
            "Комарі не дають заснути й п'ють трохи крові.",
            { first: "p2" },
          ),
        ],
      },
    ],
  },
];
