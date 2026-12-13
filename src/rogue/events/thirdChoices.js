import { both, out } from "./helpers.js";

const letGo = (icon, en, ua, textEn, textUa) => ({
  icon,
  label: both(en, ua),
  remove: true,
  gold: 0,
  text: both(textEn, textUa),
});

const choice = (icon, en, ua, outcomes, extra = {}) => ({
  icon,
  label: both(en, ua),
  ...extra,
  outcomes,
});

export const thirdChoices = {
  bruce_mirrors: letGo(
    "monkFace",
    "Sit still and breathe",
    "Сісти й спокійно дихати",
    "The reflections fade one by one. An old, useless habit fades with them.",
    "Відображення гаснуть одне за одним. Разом із ними зникає стара непотрібна звичка.",
  ),
  red_path: choice(
    "bread",
    "Share the basket's contents",
    "Розділити вміст кошика",
    [
      out(
        3,
        "Warm bread and a quiet rest by the path.",
        "Теплий хліб і тихий відпочинок біля стежки.",
        { health: 5 },
      ),
      out(
        2,
        "She keeps the best piece, but you still feel better.",
        "Найкращий шматок вона лишає собі, але тобі все одно краще.",
        { health: 2 },
      ),
    ],
  ),
  spike_rush: choice(
    "robberHand",
    "Lift wallets while they fight",
    "Поцупити гаманці, поки вони б'ються",
    [
      out(3, "Nobody notices a thing.", "Ніхто нічого не помічає.", {
        gold: 35,
      }),
      out(
        2,
        "A thug notices. So does his fist.",
        "Один із бандитів помічає. Його кулак теж.",
        { health: -4, gold: 10 },
      ),
    ],
  ),
  raph_casey: choice(
    "firstAidKit",
    "Patch up the wounded",
    "Перев'язати поранених",
    [
      out(
        3,
        "One of them shares a trick he learned on the street.",
        "Один із них ділиться прийомом, якого навчився на вулиці.",
        { card: "own" },
      ),
      out(
        2,
        "Grateful nods, and a little rest for you too.",
        "Вдячні кивки й трохи відпочинку для тебе.",
        { health: 3 },
      ),
    ],
  ),
  willow_library: letGo(
    "openBook",
    "Read the spellbook yourself",
    "Самому почитати книгу заклять",
    "A page on discipline makes one of your old moves look clumsy. You drop it.",
    "Сторінка про дисципліну робить один із твоїх старих прийомів незграбним. Ти відмовляєшся від нього.",
  ),
  buffy_graveyard: choice(
    "torch",
    "Keep watch at the gate",
    "Вартувати біля воріт",
    [
      out(
        3,
        "Quiet night. You doze off on a bench and wake up rested.",
        "Тиха ніч. Ти задрімуєш на лавці й прокидаєшся відпочилим.",
        { health: 5 },
      ),
      out(
        2,
        "Something crawls out right next to you.",
        "Щось вилазить просто поруч із тобою.",
        { health: -4 },
      ),
    ],
  ),
  buffy_library: choice(
    "coins",
    "Buy an old crossbow",
    "Купити старий арбалет",
    [
      out(
        3,
        "Heavy, oiled and still deadly.",
        "Важкий, змащений і досі смертоносний.",
        { card: "any" },
      ),
      out(
        2,
        "It falls apart in your hands.",
        "Він розвалюється в тебе в руках.",
        {},
      ),
    ],
    { cost: 15 },
  ),
  buffy_slayer: choice(
    "campfire",
    "Walk on and rest later",
    "Піти далі й відпочити згодом",
    [
      out(
        3,
        "You find a quiet spot and catch your breath.",
        "Ти знаходиш тихе місце й переводиш подих.",
        { health: 5 },
      ),
      out(
        2,
        "The road is longer than you thought.",
        "Дорога довша, ніж ти думав.",
        { health: 1 },
      ),
    ],
  ),
  achilles_brothers: letGo(
    "swordman",
    "Watch them train",
    "Подивитися, як вони тренуються",
    "Their footwork shows you what is wasted in yours. You let one move go.",
    "Їхня робота ніг показує, що зайве у твоїй. Ти відмовляєшся від одного прийому.",
  ),
  achilles_heel: choice("coins", "Sell him a bandage", "Продати йому бинт", [
    out(
      3,
      "He pays well and does not haggle.",
      "Він платить щедро й не торгується.",
      { gold: 30 },
    ),
    out(2, "He pays in insults instead.", "Він розплачується лише лайкою.", {}),
  ]),
  yennenga_stallion: choice(
    "bread",
    "Feed it and let it go",
    "Нагодувати й відпустити",
    [
      out(
        3,
        "It nuzzles you and leaves you calmer than before.",
        "Він тицяється тобі в плече, і тобі стає спокійніше.",
        { health: 5 },
      ),
      out(
        2,
        "It eats and gallops off. At least it did not kick.",
        "Він наїдається й мчить геть. Принаймні не хвицнув.",
        { health: 1 },
      ),
    ],
  ),
  yennenga_hunt: choice(
    "bowArrow",
    "Track the game alone",
    "Вистежити здобич самому",
    [
      out(
        3,
        "A clean shot and good hide to sell.",
        "Чистий постріл і добра шкура на продаж.",
        { gold: 35 },
      ),
      out(
        2,
        "The cat gets there first and is not pleased.",
        "Кіт дістається туди першим і не радий тобі.",
        { health: -5 },
      ),
    ],
  ),
  yennenga_volley: letGo(
    "bowArrow",
    "Learn their discipline",
    "Перейняти їхню дисципліну",
    "Every archer moves as one. You cut a clumsy habit from your style.",
    "Усі лучники рухаються як один. Ти прибираєш незграбну звичку зі свого стилю.",
  ),
  mary_mirror: choice(
    "candleFlame",
    "Cover it with a cloth",
    "Накрити його тканиною",
    [
      out(
        3,
        "The smile is gone. You sleep soundly that night.",
        "Посмішка зникає. Тієї ночі ти спиш спокійно.",
        { health: 5 },
      ),
      out(
        2,
        "You still hear it giggling under the cloth.",
        "Ти й далі чуєш, як воно хихоче під тканиною.",
        { health: -2 },
      ),
    ],
  ),
  mary_corridor: choice(
    "coinsPile",
    "Leave a coin on the floor",
    "Залишити монету на підлозі",
    [
      out(
        3,
        "When the lights come back, she is gone. So is the coin.",
        "Коли світло вертається, її вже немає. Монети теж.",
        { card: "any" },
      ),
      out(
        2,
        "She takes the coin and keeps coming.",
        "Вона забирає монету й іде далі.",
        { health: -4 },
      ),
    ],
    { cost: 10 },
  ),
  mary_glass: letGo(
    "skullCrossedBones",
    "Throw an old memory in",
    "Кинути туди старий спогад",
    "One of the faces takes it and stops screaming. You feel lighter.",
    "Одне з облич забирає його й замовкає. Тобі стає легше.",
  ),
  abe_scene: choice(
    "magnifyingGlass",
    "Examine the claw marks",
    "Роздивитися сліди кігтів",
    [
      out(
        3,
        "You spot what the agents missed and they pay for the tip.",
        "Ти помічаєш те, що проґавили агенти, і вони платять за підказку.",
        { gold: 35 },
      ),
      out(
        2,
        "Whatever made them is still on the roof.",
        "Те, що їх залишило, досі на даху.",
        { health: -5 },
      ),
    ],
  ),
  abe_ward: choice("coins", "Sell the horseshoe", "Продати підкову", [
    out(
      3,
      "A collector pays well for cold iron.",
      "Колекціонер щедро платить за холодне залізо.",
      { gold: 35 },
    ),
    out(
      2,
      "The creatures follow you to the market.",
      "Створіння летять за тобою аж до ринку.",
      { health: -4, gold: 15 },
    ),
  ]),
  abe_touch: letGo(
    "waterDrop",
    "Let the room take a memory",
    "Дати кімнаті забрати спогад",
    "The bricks hum louder and something you no longer need is gone.",
    "Цегла гуде гучніше, і те, що тобі більше не потрібне, зникає.",
  ),
  donatello_lab: choice("coins", "Sell the spare parts", "Продати запчастини", [
    out(
      3,
      "Scrap dealers love this stuff.",
      "Скупники брухту таке обожнюють.",
      { gold: 35 },
    ),
    out(
      2,
      "Something sparks as you pull it out.",
      "Щось іскрить, коли ти це висмикуєш.",
      { health: -3, gold: 15 },
    ),
  ]),
  donatello_robot: choice(
    "bread",
    "Offer it a slice of pizza",
    "Запропонувати йому шматок піци",
    [
      out(
        3,
        "It beeps happily and lets you rest by the warm servers.",
        "Він радісно пищить і дозволяє відпочити біля теплих серверів.",
        { health: 6 },
      ),
      out(
        2,
        "It scans the pizza and rejects it.",
        "Він сканує піцу й відхиляє її.",
        {},
      ),
    ],
  ),
  washington_lantern: choice(
    "torch",
    "Answer with your own lantern",
    "Відповісти власним ліхтарем",
    [
      out(
        3,
        "A boat appears with supplies for allies of the cause.",
        "З'являється човен із припасами для прибічників справи.",
        { gold: 30, health: 2 },
      ),
      out(2, "The wrong boat answers.", "Відповідає не той човен.", {
        health: -5,
      }),
    ],
  ),
  washington_allies: letGo(
    "scrollUnfurled",
    "Memorize the note and learn its code",
    "Запам'ятати записку й вивчити шифр",
    "A cleaner way of doing things replaces an old, clumsy one.",
    "Чистіший спосіб дій витісняє старий і незграбний.",
  ),
  washington_fuse: choice(
    "shakingHands",
    "Shout a warning to the soldiers",
    "Гукнути солдатам",
    [
      out(
        3,
        "They run out, stunned, and one presses a purse into your hand.",
        "Вони вибігають приголомшені, і один сує тобі в руку гаманець.",
        { gold: 30 },
      ),
      out(
        2,
        "They think you set the fuse.",
        "Вони вирішують, що це ти підпалив ґніт.",
        { health: -5 },
      ),
    ],
  ),
  baba_hut: choice(
    "bread",
    "Leave bread on the doorstep",
    "Залишити хліб на порозі",
    [
      out(
        3,
        "The hut settles down. A voice inside invites you to warm up.",
        "Хатинка вмощується. Голос зсередини запрошує зігрітися.",
        { health: 6 },
      ),
      out(
        2,
        "The legs kick the bread back at you.",
        "Ноги відкидають хліб назад у тебе.",
        { health: -2 },
      ),
    ],
  ),
  baba_egg: letGo(
    "crystalBall",
    "Whisper a secret to the egg",
    "Прошепотіти яйцю таємницю",
    "The egg glows and takes something you were holding on to.",
    "Яйце спалахує й забирає те, за що ти чіплявся.",
  ),
  liz_campfire: choice(
    "coins",
    "Sell her a fire blanket",
    "Продати їй протипожежну ковдру",
    [
      out(
        3,
        "She laughs and pays twice what it is worth.",
        "Вона сміється й платить удвічі більше, ніж вона варта.",
        { gold: 35 },
      ),
      out(2, "The blanket catches fire.", "Ковдра спалахує.", { health: -3 }),
    ],
  ),
  liz_hourglass: letGo(
    "hourglass",
    "Pour your own sand in",
    "Досипати власного піску",
    "You give up something old to buy the figure a little more time.",
    "Ти віддаєш щось старе, щоб купити фігурі ще трохи часу.",
  ),
  liz_wings: choice(
    "waterDrop",
    "Find water and douse the street",
    "Знайти воду й залити вулицю",
    [
      out(
        3,
        "The flames die down. People thank you with what they have.",
        "Полум'я вщухає. Люди дякують тим, що мають.",
        { gold: 30 },
      ),
      out(2, "The steam scalds you.", "Пара тебе обпікає.", { health: -4 }),
    ],
  ),
  henry_tunnel: letGo(
    "rock",
    "Listen to the rhythm of the rock",
    "Послухати ритм скелі",
    "The steady beat drives out a wasted motion from your style.",
    "Рівний ритм виганяє зайвий рух із твого стилю.",
  ),
  henry_water: choice(
    "coins",
    "Sell him your spare canteen",
    "Продати йому свою запасну флягу",
    [
      out(
        3,
        "He pays gladly. The crew needs every drop.",
        "Він охоче платить. Бригаді потрібна кожна крапля.",
        { gold: 30 },
      ),
      out(
        2,
        "He pays in a song instead. It is a good song.",
        "Замість грошей він співає пісню. Добру пісню.",
        { health: 2 },
      ),
    ],
  ),
  henry_hammer: choice(
    "diceSixFacesFour",
    "Bet on the man",
    "Поставити на людину",
    [
      out(
        3,
        "The hammer wins. Your purse grows.",
        "Молот перемагає. Твій гаманець важчає.",
        { gold: 45 },
      ),
      out(2, "The machine wins this time.", "Цього разу перемагає машина.", {
        gold: -15,
      }),
    ],
    { cost: 15 },
  ),
  ali_bell: letGo(
    "punch",
    "Shadowbox until the bell",
    "Боксувати з тінню до гонгу",
    "Round after round you strip away a move you never needed.",
    "Раунд за раундом ти позбуваєшся прийому, який ніколи не був потрібен.",
  ),
  ali_press: choice("scrollUnfurled", "Read them a poem", "Прочитати їм вірш", [
    out(
      3,
      "They love it and sponsors start calling.",
      "Їм подобається, і починають дзвонити спонсори.",
      { gold: 35 },
    ),
    out(2, "The rhyme falls flat.", "Рима не заходить.", {}),
  ]),
  ali_belt: letGo(
    "trophy",
    "Polish it and walk away",
    "Начистити його й піти",
    "You see yourself in the gold and drop a bad habit.",
    "Ти бачиш себе в золоті й кидаєш погану звичку.",
  ),
  philippa_owl: choice("bread", "Feed it a mouse", "Нагодувати його мишею", [
    out(
      3,
      "It hoots, drops a shiny coin and flies off.",
      "Він ухкає, кидає блискучу монету й відлітає.",
      { gold: 25 },
    ),
    out(
      2,
      "It scratches you for your trouble.",
      "За старання він тебе дряпає.",
      { health: -3 },
    ),
  ]),
  philippa_spy: choice(
    "robberMask",
    "Slip out the back",
    "Вислизнути чорним ходом",
    [
      out(
        3,
        "You find a quiet room upstairs and rest.",
        "Ти знаходиш тиху кімнату нагорі й відпочиваєш.",
        { health: 5 },
      ),
      out(
        2,
        "A hooded figure is waiting outside.",
        "Надворі чекає фігура в каптурі.",
        { health: -5 },
      ),
    ],
  ),
  philippa_storm: letGo(
    "boltSpellCast",
    "Study the storm's pattern",
    "Вивчити візерунок бурі",
    "The lightning shows you which of your moves is wasted.",
    "Блискавки показують, який із твоїх прийомів зайвий.",
  ),
  leshen_skull: choice(
    "coins",
    "Collect the feathers to sell",
    "Зібрати пір'я на продаж",
    [
      out(
        3,
        "Fletchers pay well for crow feathers.",
        "Майстри стріл добре платять за вороняче пір'я.",
        { gold: 30 },
      ),
      out(2, "The crows want them back.", "Ворони хочуть їх назад.", {
        health: -4,
      }),
    ],
  ),
  leshen_guardian: letGo(
    "campfire",
    "Leave something of yours at the roots",
    "Залишити щось своє біля коріння",
    "The guardian accepts your offering and the grove keeps it.",
    "Охоронець приймає твій дар, і гай залишає його собі.",
  ),
  leshen_glade: choice(
    "campfire",
    "Rest in the sunlight",
    "Відпочити на сонці",
    [
      out(
        3,
        "The wolves lie down too. Nothing disturbs you.",
        "Вовки теж лягають. Ніщо тебе не турбує.",
        { health: 6 },
      ),
      out(
        2,
        "One wolf decides it is hungry.",
        "Один із вовків вирішує, що зголоднів.",
        { health: -5 },
      ),
    ],
  ),
  geralt_ghouls: letGo(
    "swordWound",
    "Bury the traveler",
    "Поховати мандрівника",
    "Digging the grave, you let go of something you no longer need.",
    "Копаючи могилу, ти відпускаєш те, що тобі більше не потрібне.",
  ),
  geralt_eyes: choice(
    "magnifyingGlass",
    "Follow the blood yourself",
    "Самому піти по сліду крові",
    [
      out(3, "It leads to a hidden stash.", "Він веде до схованки.", {
        gold: 35,
      }),
      out(
        2,
        "It leads to whatever was bleeding.",
        "Він веде до того, хто кровоточив.",
        { health: -5 },
      ),
    ],
  ),
  geralt_bard: choice(
    "campfire",
    "Buy him a drink and listen",
    "Пригостити його й послухати",
    [
      out(
        3,
        "Good company, good stories and a good night's rest.",
        "Добра компанія, добрі історії й добрий сон.",
        { health: 6 },
      ),
      out(2, "He drinks your share too.", "Він випиває і твою частку.", {
        health: 1,
      }),
    ],
    { cost: 10 },
  ),
  ciri_unicorn: letGo(
    "crystalBall",
    "Look into its eyes",
    "Подивитися йому в очі",
    "You see yourself as you could be and leave a weakness behind.",
    "Ти бачиш себе таким, яким міг би бути, і залишаєш слабкість позаду.",
  ),
  ciri_goblet: choice("hourglass", "Pour it out", "Вилити його", [
    out(
      3,
      "Time snaps back into place. You feel rested.",
      "Час повертається на місце. Ти почуваєшся відпочилим.",
      { health: 5 },
    ),
    out(
      2,
      "A minute repeats three times. You hate that minute.",
      "Одна хвилина повторюється тричі. Ти ненавидиш цю хвилину.",
      { health: -2 },
    ),
  ]),
  ciri_sword: letGo(
    "boltSpellCast",
    "Read the runes",
    "Прочитати руни",
    "The runes name a flaw in your style. You cut it out.",
    "Руни називають ваду твого стилю. Ти її прибираєш.",
  ),
  hellboy_pancakes: choice("coins", "Sell the recipe", "Продати рецепт", [
    out(
      3,
      "A diner owner pays good money for it.",
      "Власник закусочної платить за нього добрі гроші.",
      { gold: 30 },
    ),
    out(2, "Someone from the bureau finds out.", "Хтось із бюро дізнається.", {
      health: -3,
    }),
  ]),
  hellboy_skull: letGo(
    "hornedSkull",
    "Throw something into the flames",
    "Кинути щось у полум'я",
    "The skull swallows it and goes quiet. You are lighter.",
    "Череп ковтає це й затихає. Тобі легше.",
  ),
  hellboy_fist: choice("campfire", "Rest in the church", "Відпочити в церкві", [
    out(3, "Old walls, quiet night.", "Старі стіни, тиха ніч.", { health: 6 }),
    out(2, "The hand twitches in the dark.", "Рука сіпається в темряві.", {
      health: -3,
    }),
  ]),
  rosie_factory: letGo(
    "muscleUp",
    "Learn the riveter's rhythm",
    "Перейняти ритм клепальниці",
    "Fast, precise, no wasted motion. One of your old moves has to go.",
    "Швидко, точно, без зайвих рухів. Один зі старих прийомів доводиться прибрати.",
  ),
  rosie_flag: choice(
    "coins",
    "Sell flags to the crowd",
    "Продавати прапорці натовпу",
    [
      out(
        3,
        "The crowd buys every last one.",
        "Натовп розкуповує все до останнього.",
        { gold: 35 },
      ),
      out(2, "The wind takes half of them.", "Вітер забирає половину.", {
        gold: 10,
      }),
    ],
  ),
  rosie_hush: letGo(
    "padlock",
    "Keep your mouth shut",
    "Тримати язик за зубами",
    "Silence teaches you what you can do without.",
    "Мовчання вчить, без чого ти можеш обійтися.",
  ),
  eredin_skulls: letGo(
    "crownedSkull",
    "Leave a trophy on the hill",
    "Залишити трофей на пагорбі",
    "The king nods and the skulls take what you left.",
    "Король киває, і черепи забирають те, що ти залишив.",
  ),
  eredin_ice: choice(
    "campfire",
    "Light a fire and wait",
    "Розпалити вогонь і чекати",
    [
      out(
        3,
        "The warmth keeps the frost away. You rest.",
        "Тепло тримає мороз на відстані. Ти відпочиваєш.",
        { health: 5 },
      ),
      out(2, "The riders see the smoke.", "Вершники помічають дим.", {
        health: -5,
      }),
    ],
  ),
  eredin_hunt: letGo(
    "ghost",
    "Throw them something to chase",
    "Кинути їм щось на поживу",
    "The hunt takes the bait and something of yours with it.",
    "Гонитва хапає приманку, а з нею й щось твоє.",
  ),
  yen_court: choice("coins", "Sell the king a rumor", "Продати королю чутку", [
    out(
      3,
      "The king pays. The sorceresses smile.",
      "Король платить. Чародійки всміхаються.",
      { gold: 35 },
    ),
    out(
      2,
      "Both sorceresses know it is false.",
      "Обидві чародійки знають, що це брехня.",
      { health: -4 },
    ),
  ]),
  yen_lodge: choice("campfire", "Wait outside", "Почекати надворі", [
    out(
      3,
      "A servant brings you wine and a warm cloak.",
      "Слуга приносить тобі вино й теплий плащ.",
      { health: 5 },
    ),
    out(2, "Nobody comes out for hours.", "Ніхто не виходить годинами.", {
      health: 1,
    }),
  ]),
  yen_portal: letGo(
    "boltSpellCast",
    "Throw something through",
    "Кинути щось у портал",
    "It vanishes into another world. You do not miss it.",
    "Воно зникає в іншому світі. Ти за ним не сумуєш.",
  ),
  dd_rooftop: choice("campfire", "Take the stairs", "Піти сходами", [
    out(
      3,
      "Slower, but you arrive in one piece and catch your breath.",
      "Повільніше, зате ти приходиш цілим і переводиш подих.",
      { health: 4 },
    ),
    out(
      2,
      "By the time you arrive, it is over.",
      "Поки ти дістаєшся, усе вже скінчилося.",
      {},
    ),
  ]),
  dd_ring: letGo(
    "punch",
    "Watch the trainer work",
    "Подивитися, як працює тренер",
    "He points out a sloppy habit. You drop it.",
    "Він вказує на недбалу звичку. Ти її кидаєш.",
  ),
  dd_church: choice(
    "coinsPile",
    "Leave a donation",
    "Залишити пожертву",
    [
      out(
        3,
        "The priest gives you an old blessing that sticks.",
        "Священник дає тобі старе благословення, яке справді діє.",
        { card: "any" },
      ),
      out(2, "He thanks you. That is all.", "Він дякує тобі. І все.", {}),
    ],
    { cost: 15 },
  ),
  widow_dossier: letGo(
    "candleFlame",
    "Burn the dossier",
    "Спалити досьє",
    "Watching it burn, you let go of an old habit too.",
    "Дивлячись, як воно горить, ти відпускаєш і стару звичку.",
  ),
  widow_web: choice(
    "campfire",
    "Wait for the guard change",
    "Дочекатися зміни варти",
    [
      out(
        3,
        "A long, quiet wait. You rest more than you expected.",
        "Довге тихе очікування. Ти відпочиваєш більше, ніж розраховував.",
        { health: 5 },
      ),
      out(2, "The new guard is more careful.", "Нова варта уважніша.", {
        health: -3,
      }),
    ],
  ),
  widow_shield: choice("coins", "Sell her your map", "Продати їй свою мапу", [
    out(3, "She pays without a word.", "Вона платить мовчки.", { gold: 35 }),
    out(2, "She already has a better one.", "У неї вже є краща.", {}),
  ]),
  dp_chimichanga: letGo(
    "bread",
    "Swap a habit for the free one",
    "Обміняти звичку на безкоштовну",
    "The cook takes the deal. You did not need that habit anyway.",
    "Кухар погоджується. Та звичка тобі все одно була ні до чого.",
  ),
  dp_invoice: choice(
    "scrollUnfurled",
    "Dispute the charges",
    "Оскаржити рахунок",
    [
      out(
        3,
        "A refund arrives, with interest and an apology.",
        "Приходить повернення коштів із відсотками й вибаченнями.",
        { gold: 30 },
      ),
      out(
        2,
        "The katana disputes your dispute.",
        "Катана оскаржує твоє оскарження.",
        { health: -4 },
      ),
    ],
  ),
  dp_teleport: letGo(
    "rollingDices",
    "Push it with something else",
    "Натиснути чимось іншим",
    "The button eats whatever you pushed it with. Good riddance.",
    "Кнопка з'їдає те, чим ти натиснув. Скатертю дорога.",
  ),
  el_eye: letGo(
    "crystalBall",
    "Show it your own secret",
    "Показати йому власну таємницю",
    "The eye takes it and closes. You feel lighter.",
    "Око забирає її й заплющується. Тобі легше.",
  ),
  el_clan: choice("campfire", "Bow and step back", "Вклонитися й відступити", [
    out(
      3,
      "The warrior returns the bow and leaves you in peace.",
      "Воїн відповідає поклоном і залишає тебе в спокої.",
      { health: 4 },
    ),
    out(2, "An arrow follows you anyway.", "Стріла все одно летить услід.", {
      health: -3,
    }),
  ]),
  el_shadow: choice(
    "coins",
    "Sell her blade oil",
    "Продати їй олію для клинка",
    [
      out(
        3,
        "She pays and tells you to stay out of the dark.",
        "Вона платить і радить триматися подалі від темряви.",
        { gold: 30 },
      ),
      out(2, "She already has some.", "У неї вже є.", {}),
    ],
  ),
};
