import { both, out } from "./helpers.js";

export const companionEvents = [
  {
    id: "comp_campfire",
    sidekick: true,
    icon: "campfire",
    tint: "#e0823a",
    weight: 1,
    title: both("Stories by the fire", "Історії біля вогню"),
    text: both(
      "The fire crackles low. Your companion pokes at the embers and says there is something they have never told you.",
      "Вогонь тихо потріскує. Твій супутник ворушить жар і каже, що є дещо, чого він тобі ніколи не розповідав.",
    ),
    choices: [
      {
        icon: "openBook",
        label: both("Listen closely", "Уважно вислухати"),
        outcomes: [
          out(
            3,
            "It is a story about an old fight, and the trick that won it. Your companion promises to use it next time.",
            "Це історія про давню бійку й хитрість, яка її виграла. Супутник обіцяє наступного разу застосувати її.",
            { card: "sidekick" },
          ),
          out(
            2,
            "The story is long and sad. You sit together until dawn, and both feel lighter.",
            "Історія довга й сумна. Ви сидите разом до світанку, і обом стає легше.",
            { first: "p1" },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both(
          "Hand over your cloak without a word",
          "Мовчки віддати свій плащ",
        ),
        outcomes: [
          out(
            3,
            "You freeze until morning, but your companion will remember this.",
            "Ти мерзнеш до ранку, але супутник це запам'ятає.",
            { card: "sidekick", health: -2 },
          ),
          out(
            2,
            "Your companion gives it back, and you keep watch together. Nobody will catch you off guard.",
            "Супутник повертає його, і ви вартуєте разом. Ніхто не застане вас зненацька.",
            { first: "p1" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Count the coins together", "Разом порахувати монети"),
        outcomes: [
          out(
            3,
            "Your companion has been saving behind your back. A pleasant surprise.",
            "Супутник потай відкладав гроші. Приємна несподіванка.",
            { gold: 30 },
          ),
          out(
            1,
            "The count comes up short. Someone has been buying sweets.",
            "Монет менше, ніж мало бути. Хтось купував солодощі.",
            { gold: -10, health: 3 },
          ),
        ],
      },
    ],
  },
  {
    id: "comp_quarrel",
    sidekick: true,
    icon: "crossedSwords",
    tint: "#c0453a",
    weight: 1,
    title: both("A quarrel on the road", "Сварка в дорозі"),
    text: both(
      "At a fork in the road your companion stops and folds their arms. They are sure the other path is better and will not move.",
      "На роздоріжжі супутник зупиняється й схрещує руки. Він певен, що інша стежка краща, і не рушить з місця.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Take their path", "Піти їхньою стежкою"),
        outcomes: [
          out(
            3,
            "They were right. On the way they show you a move they have been practicing.",
            "Супутник мав рацію. Дорогою він показує прийом, який довго тренував.",
            { card: "sidekick" },
          ),
          out(
            2,
            "They were wrong, and the detour costs you a toll at a bridge.",
            "Супутник помилився, і обхід коштує тобі мита на мосту.",
            { gold: -15, health: 2 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Insist on your own", "Наполягти на своєму"),
        outcomes: [
          out(
            3,
            "You walk in silence, but your way is quicker. You find time to train.",
            "Ви йдете мовчки, але твоя стежка коротша. Знаходиться час на тренування.",
            { card: "own" },
          ),
          out(
            2,
            "Your way leads through brambles. Your companion says nothing, loudly.",
            "Твоя стежка веде крізь ожину. Супутник гучно мовчить.",
            { health: -3, gold: 15 },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Flip a coin", "Кинути монетку"),
        outcomes: [
          out(
            1,
            "The coin rolls into a crack between stones. Under it lies a small stash.",
            "Монетка закочується в щілину між камінням. Під нею невелика схованка.",
            { gold: 35 },
          ),
          out(
            1,
            "The coin settles it. Both of you laugh, and the tension is gone.",
            "Монетка вирішує суперечку. Ви обоє смієтеся, і напруга зникає.",
            { first: "p1" },
          ),
        ],
      },
    ],
  },
  {
    id: "comp_wounded",
    sidekick: true,
    icon: "firstAidKit",
    tint: "#3aa35d",
    weight: 1,
    title: both("A limping companion", "Супутник шкутильгає"),
    text: both(
      "Your companion has been hiding a wound since the last fight. Now they can barely keep up.",
      "Супутник приховував рану після останнього бою. Тепер він ледве встигає за тобою.",
    ),
    choices: [
      {
        icon: "firstAidKit",
        label: both("Pay a healer", "Заплатити цілителю"),
        cost: 20,
        outcomes: [
          out(
            3,
            "The healer patches you both up and gives a few tips about fighting side by side.",
            "Цілитель латає вас обох і дає кілька порад, як битися пліч-о-пліч.",
            { health: 5, card: "sidekick" },
          ),
          out(
            2,
            "The healer is good. Better than good.",
            "Цілитель добрий. Навіть дуже.",
            { health: 9 },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Tend the wound yourself", "Самому обробити рану"),
        outcomes: [
          out(
            3,
            "Clumsy work, but it holds. You learn a thing or two about stitches.",
            "Робота незграбна, але тримається. Ти дещо дізнаєшся про шви.",
            { maxHp: 2 },
          ),
          out(
            2,
            "You hurt yourself on the needle more than you help.",
            "Ти більше колеш себе голкою, ніж допомагаєш.",
            { health: -2, card: "sidekick" },
          ),
        ],
      },
      {
        icon: "knapsack",
        label: both("Carry their pack", "Понести їхню торбу"),
        outcomes: [
          out(
            1,
            "Heavy, but you make good time. In a side pocket you find forgotten coins.",
            "Важко, але ви йдете швидко. У бічній кишені знаходяться забуті монети.",
            { gold: 25, health: -2 },
          ),
        ],
      },
    ],
  },
  {
    id: "comp_sparring",
    sidekick: true,
    icon: "punch",
    tint: "#5b7bd6",
    weight: 1,
    title: both("Sparring at dawn", "Спаринг на світанку"),
    text: both(
      "Your companion wakes you with a wooden stick and a grin. Time to see who has gotten rusty.",
      "Супутник будить тебе дерев'яною палицею й усмішкою. Час перевірити, хто заіржавів.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Go all out", "Битися на повну"),
        outcomes: [
          out(
            3,
            "You both end up in the dirt, bruised and better for it.",
            "Ви обоє опиняєтеся в пилюці, побиті, але сильніші.",
            { health: -3, card: "own" },
          ),
          out(
            2,
            "Your companion surprises you with something new.",
            "Супутник дивує тебе чимось новим.",
            { health: -2, card: "sidekick" },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Teach them your style", "Навчити свого стилю"),
        pickSidekick: 2,
      },
      {
        icon: "robberHand",
        label: both("Hide the training swords", "Сховати тренувальні мечі"),
        outcomes: [
          out(
            1,
            "Your companion needs an hour to find them. That is enough to come up with a new stance.",
            "Супутник шукає їх годину. Тобі вистачає, щоб вигадати нову стійку.",
            { card: "own" },
          ),
        ],
      },
    ],
  },
  {
    id: "comp_letter",
    sidekick: true,
    icon: "scrollUnfurled",
    tint: "#b58a4a",
    weight: 1,
    title: both("A letter from home", "Лист з дому"),
    text: both(
      "A courier finds you on the road with a sealed letter. It is not for you. It is for your companion.",
      "Кур'єр знаходить тебе в дорозі з запечатаним листом. Він не для тебе. Він для твого супутника.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Give them some space", "Дати їм побути на самоті"),
        outcomes: [
          out(
            3,
            "They come back with red eyes and a new resolve.",
            "Супутник повертається з червоними очима й новою рішучістю.",
            { card: "sidekick" },
          ),
          out(
            1,
            "There was money in the letter. They insist on sharing.",
            "У листі були гроші. Супутник наполягає, щоб поділитися.",
            { gold: 30 },
          ),
        ],
      },
      {
        icon: "openBook",
        label: both("Read it together", "Прочитати разом"),
        outcomes: [
          out(
            2,
            "Good news from home. You both walk faster today.",
            "Добрі новини з дому. Сьогодні ви обоє йдете швидше.",
            { health: 4, gold: 10 },
          ),
          out(
            1,
            "Bad news. You spend the evening talking it through.",
            "Погані новини. Ви весь вечір їх обговорюєте.",
            { health: 2, card: "sidekick" },
          ),
        ],
      },
      {
        icon: "candleFlame",
        label: both(
          "Pay the courier to wait",
          "Заплатити кур'єру, щоб зачекав",
        ),
        cost: 10,
        outcomes: [
          out(
            1,
            "Your companion writes back. The courier, moved, returns your coin and some of his own.",
            "Супутник пише відповідь. Зворушений кур'єр повертає монету й додає своїх.",
            { gold: 25 },
          ),
        ],
      },
    ],
  },
  {
    id: "comp_market",
    sidekick: true,
    icon: "shop",
    tint: "#8a5bd6",
    weight: 1,
    title: both("New gear", "Нове спорядження"),
    text: both(
      "Your companion stops in front of a market stall and stares at it the way a child stares at sweets.",
      "Супутник зупиняється біля ринкової ятки й дивиться на неї, як дитина на солодощі.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Buy it for them", "Купити їм це"),
        cost: 30,
        pickSidekick: 3,
      },
      {
        icon: "scales",
        label: both("Haggle", "Поторгуватися"),
        outcomes: [
          out(
            2,
            "The merchant gives up and throws in a bonus just to be rid of you.",
            "Торговець здається й додає подарунок, аби тільки ви пішли.",
            { card: "sidekick", gold: -10 },
          ),
          out(
            2,
            "You haggle so hard the merchant pays you to leave.",
            "Ти торгуєшся так завзято, що торговець платить, аби ти пішов.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Say no", "Відмовити"),
        outcomes: [
          out(
            1,
            "Your companion sulks, then wins the same thing at dice. And some change on top.",
            "Супутник ображається, а потім виграє те саме в кості. І ще трохи дрібних.",
            { gold: 20 },
          ),
        ],
      },
    ],
  },
  {
    id: "solo_road",
    sidekick: false,
    icon: "footsteps",
    tint: "#6b8aa0",
    weight: 1,
    title: both("A lonely road", "Самотня дорога"),
    text: both(
      "No one walks beside you. The road is long, the wind is cold, and the silence is very loud.",
      "Поруч ніхто не йде. Дорога довга, вітер холодний, а тиша дуже гучна.",
    ),
    choices: [
      {
        icon: "monkFace",
        label: both("Talk it through with yourself", "Поговорити з собою"),
        outcomes: [
          out(
            3,
            "You argue with yourself and win. A new idea for a fight takes shape.",
            "Ти сперечаєшся сам із собою й перемагаєш. Складається нова ідея для бою.",
            { card: "own" },
          ),
          out(
            1,
            "You argue yourself out of one move and into another. Both sides are satisfied.",
            "Ти відмовляєш себе від одного прийому й умовляєш на інший. Обидві сторони задоволені.",
            { lose: true, card: "any" },
          ),
        ],
      },
      {
        icon: "horseHead",
        label: both("Join a caravan", "Приєднатися до каравану"),
        outcomes: [
          out(
            2,
            "The merchants pay you to guard them. Nobody attacks.",
            "Купці платять тобі за охорону. Ніхто не нападає.",
            { gold: 35 },
          ),
          out(
            2,
            "Bandits do attack. You win, and the merchants patch you up.",
            "Розбійники таки нападають. Ти перемагаєш, і купці тебе латають.",
            { gold: 20, health: -2 },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("March through the night", "Йти всю ніч"),
        outcomes: [
          out(
            2,
            "You arrive early and find a fighter willing to trade lessons.",
            "Ти приходиш завчасно й знаходиш бійця, готового обмінятися уроками.",
            { card: "any", health: -2 },
          ),
          out(
            1,
            "Exhausted, you stumble into a ditch full of someone's lost coins.",
            "Знесилений, ти падаєш у канаву, повну чиїхось загублених монет.",
            { gold: 30, health: -3 },
          ),
        ],
      },
    ],
  },
  {
    id: "solo_recruit",
    sidekick: false,
    icon: "shakingHands",
    tint: "#9a7b3a",
    weight: 1,
    title: both("A would-be squire", "Хоче бути зброєносцем"),
    text: both(
      "A young villager runs after you, begging to be your companion. They have a rusty knife and a lot of enthusiasm.",
      "За тобою біжить юний селянин і благає взяти його в супутники. У нього іржавий ніж і море ентузіазму.",
    ),
    choices: [
      {
        icon: "scrollUnfurled",
        label: both("Train them for a day", "Тренувати день"),
        outcomes: [
          out(
            3,
            "Teaching makes you see your own moves anew.",
            "Навчаючи, ти по-новому бачиш власні прийоми.",
            { card: "own" },
          ),
          out(
            1,
            "The kid is a natural and nearly knocks you out.",
            "Малий має талант і ледь не відправляє тебе в нокаут.",
            { health: -3, card: "any" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Hire them as a scout", "Найняти розвідником"),
        cost: 20,
        pick: 3,
      },
      {
        icon: "footsteps",
        label: both("Send them home", "Відправити додому"),
        outcomes: [
          out(
            1,
            "Their grateful parents feed you and fill your purse.",
            "Вдячні батьки годують тебе й наповнюють гаманець.",
            { health: 3, gold: 15 },
          ),
        ],
      },
    ],
  },
  {
    id: "solo_meditate",
    sidekick: false,
    icon: "candleFlame",
    tint: "#5aa0a0",
    weight: 1,
    title: both("A quiet hermitage", "Тиха пустинь"),
    text: both(
      "An empty hermitage stands by a stream. Nobody needs you here, and nobody is watching.",
      "Біля струмка стоїть порожня пустинь. Тут ти нікому не потрібен, і ніхто не дивиться.",
    ),
    choices: [
      {
        icon: "monkFace",
        label: both("Meditate", "Медитувати"),
        remove: true,
        gold: 0,
        text: both(
          "In the silence you let go of a move that only slowed you down.",
          "У тиші ти відмовляєшся від прийому, який тільки заважав.",
        ),
      },
      {
        icon: "muscleUp",
        label: both("Train alone", "Тренуватися на самоті"),
        outcomes: [
          out(
            2,
            "No one to show off for. You focus on what matters.",
            "Нема перед ким красуватися. Ти зосереджуєшся на головному.",
            { card: "own" },
          ),
          out(
            2,
            "You push too hard and pull a muscle, but the stream soothes it.",
            "Ти перестараєшся й тягнеш м'яз, але струмок його заспокоює.",
            { maxHp: 2 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Follow the stream", "Піти за струмком"),
        outcomes: [
          out(
            1,
            "It leads you around the whole valley. Anyone waiting on the road is still waiting.",
            "Він веде тебе в обхід усієї долини. Хто чекав на дорозі, той досі чекає.",
            { first: "p1" },
          ),
          out(
            1,
            "At the bend the water has washed out someone's old purse.",
            "На закруті вода вимила чийсь старий гаманець.",
            { gold: 25 },
          ),
        ],
      },
    ],
  },
];
