import { both, out, nothing } from "../helpers.js";

export const luke_cageEvents = [
  {
    id: "lukecage_wall",
    hero: "luke-cage",
    icon: "punch",
    tint: "#d6a21f",
    weight: 1,
    title: both("The man bullets can't stop", "Людина, яку не беруть кулі"),
    text: both(
      "A man leans on a brick wall pitted with bullet holes while thugs empty magazines into his chest. He looks mostly annoyed about his shirt.",
      "Чоловік спирається на цегляну стіну, зрешечену кулями, поки бандити розряджають у нього магазини. Він здебільшого засмучений через сорочку.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Join the brawl", "Вступити в бійку"),
        outcomes: [
          out(
            3,
            "Back to back, you clear the alley. He teaches you how to take a hit properly.",
            "Спина до спини, ви розчищаєте завулок. Він показує, як правильно приймати удар.",
            { card: "ally" },
          ),
          out(
            2,
            "You take a few punches meant for him. At least the thugs' pockets are full.",
            "Ти ловиш кілька ударів, призначених йому. Зате кишені бандитів не порожні.",
            { health: -3, gold: 35 },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Test his skin with a punch", "Перевірити шкіру ударом"),
        outcomes: [
          out(
            1,
            "It feels like punching a bank vault. He laughs, and you walk away with a sore hand and a good story.",
            "Наче б'єш по дверях сейфа. Він сміється, а ти йдеш із побитою рукою й гарною історією.",
            { health: -2 },
          ),
          out(
            2,
            "He lets you take one clean swing, then pays you for the entertainment.",
            "Він дає тобі один чистий замах, а тоді платить за видовище.",
            { gold: 25 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Ask who pays him", "Запитати, хто йому платить"),
        cost: 15,
        outcomes: [
          out(
            2,
            '"Whoever\'s offering the most," he says, and writes the name of a hiring desk on your palm.',
            "«Той, хто дає найбільше», каже він і пише на твоїй долоні адресу, де наймають.",
            { card: "any" },
          ),
          out(
            1,
            'He shrugs. "Pay first, talk later." Then he talks, and his advice saves you a beating later.',
            "Він знизує плечима. «Спершу плати, потім говори». А потім говорить, і його порада згодом рятує тебе від побоїв.",
            { foe: -1 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both(
          "Offer him a bandage anyway",
          "Усе одно запропонувати йому бинт",
        ),
        outcomes: [
          out(
            1,
            "There is nothing to patch. He thanks you for the thought and offers a lift to the next town.",
            "Перев'язувати нічого. Він дякує за турботу й підвозить до наступного міста.",
            { first: "p1" },
          ),
        ],
      },
    ],
  },
  {
    id: "lukecage_barber",
    hero: "luke-cage",
    icon: "monkFace",
    tint: "#e0b020",
    weight: 1,
    title: both("The barbershop on the corner", "Перукарня на розі"),
    text: both(
      "A busy barbershop with a line out the door. A huge bald man sits in a chair with calm authority while three barbers argue about the ball game. Everyone falls quiet when you walk in.",
      "Людна цирульня, черга аж надвір. Величезний лисий чоловік спокійно й владно сидить у кріслі, поки троє цирульників сперечаються про матч. Коли ти заходиш, усі замовкають.",
    ),
    choices: [
      {
        icon: "bread",
        label: both("Wait your turn", "Дочекатися своєї черги"),
        outcomes: [
          out(
            3,
            "After a long wait you get a trim and the best gossip on the block.",
            "Після довгого очікування ти отримуєш стрижку й найкращі плітки кварталу.",
            { foe: -1 },
          ),
          out(
            1,
            "After a long wait the barbershop closes, but the apprentice tips you for your patience.",
            "Після довгого очікування перукарня зачиняється, та учень дає тобі чайові за терпіння.",
            { gold: 10 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Skip the line", "Пройти без черги"),
        outcomes: [
          out(
            1,
            "Nobody objects. The big man just looks at you over the top of his newspaper.",
            "Ніхто не заперечує. Великий чоловік лише дивиться на тебе поверх газети.",
            { gold: 10 },
          ),
          out(
            3,
            "The big man puts down the newspaper. The conversation that follows is short.",
            "Великий чоловік кладе газету. Розмова, що за цим слідує, коротка.",
            { health: -4, gold: -15 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Listen to the neighbourhood", "Послухати квартал"),
        outcomes: [
          out(
            2,
            "Someone mentions a job that pays well, and someone else tells you how to survive it.",
            "Хтось згадує добре оплачувану роботу, а хтось інший розповідає, як її пережити.",
            { card: "ally" },
          ),
          out(
            2,
            "The neighbourhood talks about nothing but the game. You tip the barber for the show.",
            "Квартал говорить лише про матч. Ти даєш перукареві чайові за виставу.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "lukecage_bounty",
    hero: "luke-cage",
    icon: "coinsPile",
    tint: "#d6a21f",
    weight: 1,
    title: both("A job for hire", "Робота за гроші"),
    text: both(
      "A nervous shopkeeper stands outside a shuttered store with a handful of crumpled bills. Men in matching jackets have been leaning on him for weeks. He asks how much you charge.",
      "Знервований крамар стоїть біля зачиненої крамниці з жменькою пом'ятих купюр. Чоловіки в однакових куртках тиснуть на нього вже кілька тижнів. Він питає, скільки ти береш.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Take the job", "Взяти роботу"),
        outcomes: [
          out(
            2,
            "The men in jackets leave the neighbourhood by the end of the afternoon. The shopkeeper pays, and then pays again.",
            "Чоловіки в куртках залишають квартал до кінця дня. Крамар платить, а потім платить ще раз.",
            { gold: 65, health: -2 },
          ),
          out(
            2,
            "They hit harder than you expected, and the shopkeeper's money does not cover the dentist.",
            "Вони б'ють сильніше, ніж ти очікував, і грошей крамаря не вистачає на стоматолога.",
            { health: -6, gold: 20 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Do it for free", "Зробити безкоштовно"),
        outcomes: [
          out(
            2,
            "The shopkeeper has nothing to pay with, so he tells the whole street whose friend you are.",
            "Крамареві нічим платити, тож він розповідає всій вулиці, чий ти друг.",
            { foe: -1 },
          ),
          out(
            2,
            "The shopkeeper is grateful and has nothing else to give but food.",
            "Крамар вдячний і не має нічого, крім їжі.",
            { health: 3 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Say it isn't your fight", "Сказати, що це не твоя справа"),
        outcomes: [
          out(
            2,
            "The shopkeeper only sighs. You keep hearing that sigh all the next day.",
            "Крамар лише зітхає. Це зітхання ти чуєш увесь наступний день.",
            { first: "p2" },
          ),
          out(
            2,
            "The shopkeeper says nothing, but the street does.",
            "Крамар мовчить, але вулиця говорить.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
];
