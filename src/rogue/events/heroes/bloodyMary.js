import { both, out, leave } from "../helpers.js";

export const bloodyMaryEvents = [
  {
    id: "mary_mirror",
    hero: "bloody-mary",
    icon: "candleFlame",
    tint: "#c0262d",
    weight: 1,
    title: both("The hand mirror", "Ручне дзеркальце"),
    text: both(
      "On a dusty dresser lies an ornate hand mirror. Your reflection in it is a little late to move, and it is smiling when you are not.",
      "На запиленому комоді лежить різьблене ручне дзеркальце. Твоє відображення в ньому рухається з ледь помітним запізненням і всміхається, коли ти не всміхаєшся.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both("Look closer", "Придивитися"),
        outcomes: [
          out(
            3,
            "The reflection whispers a secret about stepping where no one expects you.",
            "Відображення шепоче таємницю про те, як з'являтися там, де тебе ніхто не чекає.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "A pale hand reaches out of the glass and scratches your face.",
            "Бліда рука тягнеться зі скла й дряпає тобі обличчя.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell the mirror", "Продати дзеркальце"),
        outcomes: [
          out(
            3,
            "The merchant pays well and never looks into it.",
            "Торговець добре платить і жодного разу в нього не дивиться.",
            { gold: 35 },
          ),
          out(
            2,
            "It keeps finding its way back into your bag.",
            "Воно щоразу знову опиняється у твоїй торбі.",
            { gold: 10, health: -2 },
          ),
        ],
      },
      leave(
        "You turn the mirror face down and leave quickly.",
        "Ти перевертаєш дзеркальце склом донизу й швидко йдеш.",
      ),
    ],
  },
  {
    id: "mary_corridor",
    hero: "bloody-mary",
    icon: "ghost",
    tint: "#8a1c24",
    weight: 1,
    title: both("The long corridor", "Довгий коридор"),
    text: both(
      "The lights flicker down a narrow hallway. At the far end stands a figure in a white nightgown, dripping. Every time the lights go out, she is a little closer.",
      "Світло блимає в довгому вузькому коридорі. У дальньому кінці стоїть постать у білій нічній сорочці, з якої капає. Щоразу, коли світло гасне, вона стає трохи ближче.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Walk toward her", "Іти назустріч"),
        outcomes: [
          out(
            3,
            "She tilts her head, impressed, and vanishes, leaving something behind.",
            "Вона з цікавістю нахиляє голову й зникає, залишивши дещо по собі.",
            { card: "ally" },
          ),
          out(2, "The lights go out one last time.", "Світло гасне востаннє.", {
            health: -7,
          }),
        ],
      },
      {
        icon: "candleFlame",
        label: both("Keep the lights on", "Підтримувати світло"),
        outcomes: [
          out(
            3,
            "You hold your candle steady until dawn. She never reaches you, and you rest.",
            "Ти тримаєш свічку до світанку. Вона так і не дістається до тебе, і ти відпочиваєш.",
            { health: 4 },
          ),
          out(
            2,
            "The candle gutters. You run and drop your purse.",
            "Свічка гасне. Ти тікаєш і впускаєш гаманець.",
            { gold: -15 },
          ),
        ],
      },
      leave(
        "You close the door and do not open it again.",
        "Ти зачиняєш двері й більше їх не відчиняєш.",
      ),
    ],
  },
  {
    id: "mary_glass",
    hero: "bloody-mary",
    icon: "skullCrossedBones",
    tint: "#b3122a",
    weight: 1,
    title: both("Shattered reflection", "Розбите відображення"),
    text: both(
      "A tall mirror has burst outward, its shards scattered across the floor. Each shard shows a different face, and all of them are screaming without a sound.",
      "Високе дзеркало розлетілося назовні, а скалки розсипалися по підлозі. У кожній скалці інше обличчя, і всі вони беззвучно кричать.",
    ),
    choices: [
      {
        icon: "robberHand",
        label: both("Pick up a shard", "Підняти скалку"),
        outcomes: [
          out(
            3,
            "The shard is sharp and strangely light. It teaches your strikes to cut both ways.",
            "Скалка гостра й дивно легка. Вона вчить твої удари різати в обидва боки.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "It cuts deep, and the faces laugh.",
            "Вона глибоко ранить, і обличчя сміються.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both("Wait for silence", "Дочекатися тиші"),
        outcomes: [
          out(
            3,
            "The faces fade one by one. Under the frame you find old coins.",
            "Обличчя зникають одне за одним. Під рамою ти знаходиш старі монети.",
            { gold: 30 },
          ),
          out(
            2,
            "The silence never comes. You leave shaken.",
            "Тиша так і не настає. Ти йдеш приголомшений.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You step around the shards without looking down.",
        "Ти обходиш скалки, не дивлячись униз.",
      ),
    ],
  },
];
