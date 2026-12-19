import { both, out } from "./helpers.js";

const pair = (id, meet, hero, icon, tint, title, text, choices) => ({
  id,
  meet,
  hero,
  icon,
  tint,
  weight: 5,
  title: both(...title),
  text: both(...text),
  choices,
});

const choice = (icon, label, outcomes, extra = {}) => ({
  icon,
  label: both(...label),
  ...extra,
  outcomes: outcomes.map(([w, en, ua, effect]) => out(w, en, ua, effect)),
});

export const pairEvents = [
  pair(
    "pair_venom_spidey",
    "spider-man",
    "agent-venom",
    "ghost",
    "#2b2b3a",
    ["An old friend in black", "Старий друг у чорному"],
    [
      "A soldier in a living black suit lands on the rooftop next to you. Under the mask is a face you went to school with. The suit hisses. He tells it to behave.",
      "Поруч на дах приземляється солдат у живому чорному костюмі. Під маскою обличчя, з яким ти ходив до школи. Костюм сичить. Він наказує йому поводитися чемно.",
    ],
    [
      choice(
        "shakingHands",
        ["Team up for the night", "Об'єднатися на ніч"],
        [
          [
            3,
            "You clear the streets together. At dawn he shows you how he fights now.",
            "Ви разом зачищаєте вулиці. На світанку він показує, як тепер б'ється.",
            { card: "ally" },
          ],
          [
            1,
            "The suit gets hungry halfway through. You patrol alone after that.",
            "На півдорозі костюм зголоднів. Далі ти патрулюєш сам.",
            { health: -2, gold: 25 },
          ],
        ],
      ),
      choice(
        "punch",
        ["Spar like old times", "Поборотися, як колись"],
        [
          [
            2,
            "He is stronger than you remember. Much stronger.",
            "Він сильніший, ніж ти пам'ятаєш. Значно сильніший.",
            { health: -4, card: "own" },
          ],
          [
            2,
            "Your instincts win. He laughs and pays for the burgers.",
            "Твоє чуття перемагає. Він сміється й платить за бургери.",
            { health: 3, gold: 15 },
          ],
        ],
      ),
      choice(
        "uncertainty",
        [
          "Ask who is talking, him or the suit",
          "Спитати, хто говорить: він чи костюм",
        ],
        [
          [
            1,
            "Both, it turns out. And both have heard about the one who is waiting for you.",
            "Виявляється, обидва. І обидва чули про того, хто на тебе чекає.",
            { foe: -1 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_spidey_venom",
    "agent-venom",
    "spider-man",
    "ghost",
    "#c0303a",
    ["Friendly neighborhood", "Дружній сусіда"],
    [
      "A red-and-blue figure swings past, stops, swings back and hangs upside down in front of you. He asks if the suit is behaving. It growls.",
      "Повз пролітає червоно-синя постать, зупиняється, повертається й повисає вниз головою перед тобою. Питає, чи костюм поводиться чемно. Той гарчить.",
    ],
    [
      choice(
        "shakingHands",
        ["Ask for help with the suit", "Попросити допомоги з костюмом"],
        [
          [
            3,
            "He has a few ideas, and some web fluid to spare.",
            "У нього є кілька ідей і трохи павутини про запас.",
            { card: "ally" },
          ],
          [
            1,
            "The suit does not like his ideas. Neither does your shoulder.",
            "Костюму не подобаються його ідеї. Твоєму плечу теж.",
            { health: -3, card: "own" },
          ],
        ],
      ),
      choice(
        "coins",
        ["Split the reward for a job", "Поділити нагороду за справу"],
        [
          [
            2,
            "He refuses his share. Some people never change.",
            "Він відмовляється від своєї частки. Деякі люди не змінюються.",
            { gold: 40 },
          ],
          [
            2,
            "The job goes sideways, but you walk away together.",
            "Справа йде шкереберть, але ви виходите з неї разом.",
            { gold: 15, health: 2 },
          ],
        ],
      ),
      choice(
        "footsteps",
        ["Let the suit decide", "Хай вирішує костюм"],
        [
          [
            1,
            "The suit decides it wants to hunt. You catch a bounty before you catch your breath.",
            "Костюм вирішує полювати. Ти ловиш нагороду швидше, ніж переводиш подих.",
            { gold: 30, health: -2 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_soldier_panther",
    "black-panther",
    "winter-soldier",
    "ghost",
    "#4a5a6a",
    ["The white wolf", "Білий вовк"],
    [
      "In a quiet field near the border a man with a metal arm herds goats. Once he was a weapon. You brought him here to forget.",
      "На тихому полі біля кордону чоловік з металевою рукою пасе кіз. Колись він був зброєю. Ти привіз його сюди, щоб забути.",
    ],
    [
      choice(
        "shakingHands",
        ["Ask him to fight once more", "Попросити його битися ще раз"],
        [
          [
            3,
            "He sighs, then nods. Old tricks are useful sometimes.",
            "Він зітхає, а потім киває. Старі прийоми іноді корисні.",
            { card: "ally" },
          ],
          [
            1,
            "A trigger word slips out in the conversation. It takes a long time to calm him.",
            "У розмові випадково звучить кодове слово. Його довго доводиться заспокоювати.",
            { health: -4, card: "ally" },
          ],
        ],
      ),
      choice(
        "bread",
        ["Help with the goats", "Допомогти з козами"],
        [
          [
            2,
            "Simple work. You both need it more than you admit.",
            "Проста робота. Вам обом вона потрібна більше, ніж ви визнаєте.",
            { maxHp: 3 },
          ],
          [
            2,
            "A goat headbutts you into a stream. He laughs for the first time in years.",
            "Коза штовхає тебе в струмок. Він сміється вперше за багато років.",
            { health: 3, gold: 10 },
          ],
        ],
      ),
      choice(
        "crystalBall",
        ["Check on his healing", "Перевірити його лікування"],
        [
          [
            1,
            "The scientists report progress. They also send a gift from the lab.",
            "Науковці звітують про успіхи. А ще передають подарунок з лабораторії.",
            { card: "own" },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_panther_soldier",
    "winter-soldier",
    "black-panther",
    "ghost",
    "#5a3a8a",
    ["The king who forgave", "Король, який пробачив"],
    [
      "A man in a black suit with silver claws blocks your road. Once he hunted you for a crime you did not commit. Now he offers you his hand.",
      "Чоловік у чорному костюмі зі срібними кігтями перегороджує дорогу. Колись він полював на тебе за злочин, якого ти не скоював. Тепер він простягає тобі руку.",
    ],
    [
      choice(
        "shakingHands",
        ["Accept his help", "Прийняти його допомогу"],
        [
          [
            3,
            "His country's science reaches places in your mind no one else could.",
            "Наука його країни дістає туди, куди ніхто інший не міг.",
            { health: 5, card: "ally" },
          ],
          [
            1,
            "The treatment is hard. You wake up weaker, but freer.",
            "Лікування важке. Ти прокидаєшся слабшим, але вільнішим.",
            { health: -2, card: "own" },
          ],
        ],
      ),
      choice(
        "crossedSwords",
        ["Test yourself against him", "Випробувати себе проти нього"],
        [
          [
            2,
            "Vibranium against metal. You both learn something.",
            "Вібраній проти металу. Ви обидва дечого вчитеся.",
            { health: -3, card: "ally" },
          ],
          [
            2,
            "He stops just before the blow lands. Respect, and a gift.",
            "Він зупиняється за мить до удару. Повага й подарунок.",
            { gold: 30 },
          ],
        ],
      ),
      choice(
        "footsteps",
        ["Ask for a quiet place", "Попросити тихе місце"],
        [
          [
            1,
            "He gives you a farm, a few goats and a long rest.",
            "Він дає тобі ферму, кілька кіз і довгий відпочинок.",
            { health: 8 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_oda_tomoe",
    "tomoe-gozen",
    "oda-nobunaga",
    "crownedSkull",
    "#8a2020",
    ["The demon king", "Король-демон"],
    [
      "Centuries after your war, a warlord in black armor rides out of the smoke. He holds a musket and calls himself a demon king. He wants to know if the old ways can still beat the new.",
      "Через століття після твоєї війни з диму виїжджає воєначальник у чорних обладунках. У руках мушкет, сам себе зве королем-демоном. Він хоче знати, чи старі звичаї ще здатні перемогти нові.",
    ],
    [
      choice(
        "crossedSwords",
        ["Duel him with steel", "Дуель на мечах"],
        [
          [
            2,
            "Your blade is faster than his powder. He bows, impressed.",
            "Твій клинок швидший за порох. Він вражено вклоняється.",
            { gold: 35, card: "own" },
          ],
          [
            2,
            "He fights dirty. You win, but you will feel it tomorrow.",
            "Він б'ється брудно. Ти перемагаєш, але завтра це відчуєш.",
            { health: -4, card: "ally" },
          ],
        ],
      ),
      choice(
        "bowArrow",
        ["Compare bow and musket", "Порівняти лук і мушкет"],
        [
          [
            3,
            "He lets you fire his gun. You let him try your bow. Both of you learn something.",
            "Він дає тобі вистрілити з рушниці. Ти даєш йому спробувати лук. Обидва дечого вчитеся.",
            { card: "ally" },
          ],
          [
            1,
            "The musket kicks like a horse.",
            "Мушкет б'є віддачею, як кінь.",
            { health: -2, gold: 20 },
          ],
        ],
      ),
      choice(
        "laurels",
        ["Refuse to serve him", "Відмовитися служити йому"],
        [
          [
            1,
            "He laughs at your pride, but leaves a purse for the bravest woman he has met.",
            "Він сміється з твоєї гордості, але залишає гаманець для найхоробрішої жінки, яку зустрічав.",
            { gold: 30 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_tomoe_oda",
    "oda-nobunaga",
    "tomoe-gozen",
    "swordman",
    "#b04040",
    ["A legend from the old wars", "Легенда давніх війн"],
    [
      "A woman warrior with a naginata and a bow waits at the bridge. Your soldiers whisper her name from old songs. She has heard what you did at the temple on the mountain.",
      "На мосту чекає жінка-воїн з нагінатою й луком. Твої солдати пошепки називають її ім'я зі старих пісень. Вона чула, що ти зробив з храмом на горі.",
    ],
    [
      choice(
        "coins",
        ["Offer her a place in your army", "Запропонувати місце у війську"],
        [
          [
            2,
            "She refuses, but her advice is worth more than her sword.",
            "Вона відмовляється, але її порада варта більше за меч.",
            { card: "ally" },
          ],
          [
            2,
            "She refuses and takes your bribe for a shrine you burned.",
            "Вона відмовляється й забирає хабар на храм, який ти спалив.",
            { gold: -20, card: "ally" },
          ],
        ],
      ),
      choice(
        "crossedSwords",
        ["Cross the bridge by force", "Пройти міст силою"],
        [
          [
            2,
            "She holds the bridge like it is her last battle. You pay in blood.",
            "Вона тримає міст, ніби це її останній бій. Ти платиш кров'ю.",
            { health: -5, gold: 40 },
          ],
          [
            2,
            "Your guns win the day, and you learn why the old songs remember her.",
            "Твої рушниці перемагають, і ти розумієш, чому старі пісні її пам'ятають.",
            { health: -2, card: "own" },
          ],
        ],
      ),
      choice(
        "candleFlame",
        ["Talk about the wars until dawn", "Говорити про війни до світанку"],
        [
          [
            1,
            "Two generals, centuries apart, talk until dawn.",
            "Двоє полководців, розділених століттями, говорять до світанку.",
            { card: "own" },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_spike_buffy",
    "buffy",
    "spike",
    "hornedSkull",
    "#7a3030",
    ["Bleached and bothered", "Освітлений і роздратований"],
    [
      "A vampire in a leather coat leans on a crypt, smoking. He swears he is not following you. He has been not following you for three nights.",
      "Вампір у шкіряному плащі курить, спершись на склеп. Клянеться, що не стежить за тобою. Не стежить вже три ночі поспіль.",
    ],
    [
      choice(
        "crossedSwords",
        ["Patrol together", "Патрулювати разом"],
        [
          [
            3,
            "He is annoying. He is also very good at this.",
            "Він дратує. А ще він дуже вправний.",
            { card: "ally" },
          ],
          [
            1,
            "He picks a fight with a whole nest. You finish it.",
            "Він починає бійку з цілим гніздом. Завершуєш її ти.",
            { health: -4, gold: 30 },
          ],
        ],
      ),
      choice(
        "punch",
        ["Punch him on principle", "Вдарити з принципу"],
        [
          [
            2,
            "It feels great. He drops a purse he stole from someone else.",
            "Це чудове відчуття. З нього випадає гаманець, який він в когось поцупив.",
            { gold: 25 },
          ],
          [
            2,
            "He hits back. Bloody good fun, he says.",
            "Він б'є у відповідь. Кривава розвага, каже він.",
            { health: -3, card: "own" },
          ],
        ],
      ),
      choice(
        "candleFlame",
        ["Listen to his poetry", "Послухати його вірші"],
        [
          [
            1,
            "It is terrible. Somehow, you feel better.",
            "Це жахливо. Чомусь тобі стає краще.",
            { first: "p1" },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_angel_spike",
    "spike",
    "angel",
    "hornedSkull",
    "#3a3a5a",
    ["Grandsire", "Прабатько"],
    [
      "The vampire who taught you everything broods in a dark doorway. He has a soul now and will not let you forget it.",
      "Вампір, який навчив тебе всього, похмуро стоїть у темному проході. Тепер у нього є душа, і він не дає тобі про це забути.",
    ],
    [
      choice(
        "crossedSwords",
        ["Settle an old score", "Звести старі рахунки"],
        [
          [
            2,
            "You win this round. He pays up with a scowl.",
            "Цей раунд за тобою. Він розплачується з похмурим виглядом.",
            { gold: 35, health: -2 },
          ],
          [
            2,
            "He remembers every trick he taught you. And a few he did not.",
            "Він пам'ятає кожен трюк, якого тебе навчив. І кілька, яких не навчив.",
            { health: -4, card: "ally" },
          ],
        ],
      ),
      choice(
        "hourglass",
        ["Remember the old times", "Згадати старі часи"],
        [
          [
            3,
            "You drink to old days, old crimes and one blonde you both lost. He lets an old trick slip.",
            "Ви п'єте за старі часи, старі злочини й одну білявку, яку обидва втратили. Він пробовкується про давній трюк.",
            { card: "ally" },
          ],
          [
            1,
            "It ends in a brawl, as it always does.",
            "Все закінчується бійкою, як завжди.",
            { health: -2, card: "own" },
          ],
        ],
      ),
      choice(
        "rock",
        ["Mock his hair", "Покепкувати з його зачіски"],
        [
          [
            1,
            "He storms off, leaving his wallet on the bar.",
            "Він вилітає геть, залишивши гаманець на барі.",
            { gold: 30 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_dracula_buffy",
    "buffy",
    "dracula",
    "candleFlame",
    "#601020",
    ["The count calls", "Граф кличе"],
    [
      "A tall man with an old accent bows from the shadows of a castle. He says he has heard of you. He says you have darkness in you, and he can show you what it means.",
      "Високий чоловік зі старовинним акцентом вклоняється з тіні замку. Каже, що чув про тебе. Каже, що в тобі є темрява, і він може показати, що вона означає.",
    ],
    [
      choice(
        "crystalBall",
        ["Look into his eyes", "Подивитися йому в очі"],
        [
          [
            2,
            "You taste the darkness, then shake it off with a new trick.",
            "Ти куштуєш темряву, а потім скидаєш її разом із новим трюком.",
            { card: "ally", health: -3 },
          ],
          [
            2,
            "You wake up in a garden with a bite and a headache.",
            "Ти прокидаєшся в саду з укусом і головним болем.",
            { health: -4, gold: 20 },
          ],
        ],
      ),
      choice(
        "punch",
        ["Stake first, chat later", "Спершу кілок, потім розмови"],
        [
          [
            3,
            "He turns to mist. You stake him again. And again. Good practice.",
            "Він обертається туманом. Ти знову б'єш кілком. І знову. Гарне тренування.",
            { card: "own" },
          ],
          [
            1,
            "He takes the stake out, smiles and leaves a gold coin for your trouble.",
            "Він витягає кілок, усміхається й залишає золоту монету за клопіт.",
            { gold: 25 },
          ],
        ],
      ),
      choice(
        "laurels",
        ["Ask for an autograph", "Попросити автограф"],
        [
          [
            1,
            "He is flattered. Collectors will pay well for it.",
            "Йому лестить. Колекціонери добре заплатять за це.",
            { gold: 35 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_ciri_geralt",
    "geralt-of-rivia",
    "ciri",
    "swordman",
    "#5a7aa0",
    ["Child of surprise", "Дитя-несподіванка"],
    [
      "An ashen-haired girl steps out of thin air, a sword on her back. She hugs you before you can say a word. She has been looking for you across worlds.",
      "Дівчина з попелястим волоссям виходить з повітря, з мечем за спиною. Вона обіймає тебе раніше, ніж ти встигаєш сказати слово. Вона шукала тебе крізь світи.",
    ],
    [
      choice(
        "crossedSwords",
        ["Train her like at the keep", "Тренувати, як у фортеці"],
        [
          [
            3,
            "She has learned things you never taught her.",
            "Вона навчилася того, чого ти їй ніколи не показував.",
            { card: "ally" },
          ],
          [
            1,
            "The pendulum is still there. She still hits you with it.",
            "Маятник досі на місці. Вона досі влучає ним у тебе.",
            { health: -3, card: "own" },
          ],
        ],
      ),
      choice(
        "coins",
        ["Take a contract together", "Взяти контракт разом"],
        [
          [
            2,
            "The beast never stood a chance. You split the coin.",
            "Чудовисько не мало шансів. Ви ділите плату.",
            { gold: 40 },
          ],
          [
            2,
            "She takes too many risks. You patch her up, and she patches you.",
            "Вона ризикує забагато. Ти її латаєш, а вона тебе.",
            { gold: 20, health: 2 },
          ],
        ],
      ),
      choice(
        "campfire",
        ["Just talk", "Просто поговорити"],
        [
          [
            1,
            "Hmm. You manage more than one word. She notices.",
            "Хм. Тобі вдається сказати більше одного слова. Вона помічає.",
            { first: "p1" },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_geralt_ciri",
    "ciri",
    "geralt-of-rivia",
    "swordman",
    "#8a8a9a",
    ["A wolf on the road", "Вовк на дорозі"],
    [
      "A white-haired man with two swords sits by a fire, as if he knew you would come this way. He says one word: hmm. It sounds like home.",
      "Сивий чоловік з двома мечами сидить біля вогню, ніби знав, що ти підеш цією дорогою. Він каже одне слово: хм. Воно звучить, як дім.",
    ],
    [
      choice(
        "crossedSwords",
        ["Spar like the old days", "Поборотися, як колись"],
        [
          [
            3,
            "He is slower than you remember. He is also still better.",
            "Він повільніший, ніж ти пам'ятаєш. І все ще кращий.",
            { card: "ally" },
          ],
          [
            1,
            "You blink behind him and tap his shoulder. He is not amused.",
            "Ти перескакуєш йому за спину й торкаєшся плеча. Йому не смішно.",
            { card: "own", health: -2 },
          ],
        ],
      ),
      choice(
        "magnifyingGlass",
        ["Ask about a monster", "Спитати про чудовисько"],
        [
          [
            2,
            "He tells you its weakness and where its lair is. Easy money.",
            "Він розповідає про його слабкість і де лігво. Легкі гроші.",
            { gold: 35 },
          ],
          [
            2,
            "He insists on coming along. It goes fine. Mostly.",
            "Він наполягає піти з тобою. Все минає добре. Майже.",
            { gold: 20, health: -2 },
          ],
        ],
      ),
      choice(
        "campfire",
        ["Let him keep watch tonight", "Довірити йому нічну варту"],
        [
          [
            1,
            "For one night, no one is hunting you.",
            "Одну ніч ніхто на тебе не полює.",
            { health: 8 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_yaga_hellboy",
    "hellboy",
    "baba-yaga",
    "skullStaff",
    "#4a3a20",
    ["The hut on chicken legs", "Хатинка на курячих ніжках"],
    [
      "A hut on chicken legs turns to face you. The old woman inside has not forgotten what you took from her. She smiles with iron teeth.",
      "Хатинка на курячих ніжках обертається до тебе. Стара всередині не забула, що ти в неї забрав. Вона усміхається залізними зубами.",
    ],
    [
      choice(
        "crossedSwords",
        ["Knock on the door with your fist", "Постукати кулаком"],
        [
          [
            2,
            "The hut fights back. You win, and the witch pays you to leave.",
            "Хатинка дає відсіч. Ти перемагаєш, і відьма платить, щоб ти пішов.",
            { health: -4, gold: 40 },
          ],
          [
            2,
            "She curses you, and the curse teaches you something useful.",
            "Вона тебе проклинає, і прокляття вчить чогось корисного.",
            { health: -3, card: "ally" },
          ],
        ],
      ),
      choice(
        "scrollUnfurled",
        ["Make a deal", "Укласти угоду"],
        [
          [
            3,
            "Her deals always cost something. This one costs a memory you will not miss.",
            "Її угоди завжди мають ціну. Ця коштує спогаду, за яким ти не сумуватимеш.",
            { card: "ally", health: 2 },
          ],
          [
            1,
            "She cheats. Of course she cheats.",
            "Вона шахраює. Звісно, шахраює.",
            { gold: -15, card: "own" },
          ],
        ],
      ),
      choice(
        "footsteps",
        ["Walk away, slowly", "Повільно піти"],
        [
          [
            1,
            "The hut follows for a mile, then loses interest. You find its dropped feather worth a few coins.",
            "Хатинка йде слідом милю, а потім втрачає інтерес. Пір'їна з неї коштує кілька монет.",
            { gold: 15, health: 2 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_hellboy_liz",
    "liz-sherman",
    "hellboy",
    "hornedSkull",
    "#a03020",
    ["Big red", "Великий червоний"],
    [
      "A huge red man with a stone fist and filed horns waves at you from a bureau truck. He has a box of pancakes and a mission nobody else wants.",
      "Величезний червоний чоловік з кам'яним кулаком і спиляними рогами махає тобі з вантажівки бюро. У нього коробка млинців і завдання, якого ніхто не хоче.",
    ],
    [
      choice(
        "crossedSwords",
        ["Join the mission", "Взяти участь у місії"],
        [
          [
            3,
            "You burn, he punches. The bureau pays overtime.",
            "Ти палиш, він б'є. Бюро платить понаднормові.",
            { gold: 30, card: "ally" },
          ],
          [
            1,
            "The monster was bigger than the file said. It always is.",
            "Чудовисько більше, ніж написано в досьє. Як завжди.",
            { health: -4, gold: 25 },
          ],
        ],
      ),
      choice(
        "cardPlay",
        [
          "Tell her the worst joke you know",
          "Розповісти їй найгірший жарт, який знаєш",
        ],
        [
          [
            1,
            "She laughs so hard that the lamps flare up. The warmth stays with you for a long time.",
            "Вона так сміється, що спалахують лампи. Це тепло лишається з тобою надовго.",
            { maxHp: 3 },
          ],
        ],
      ),
      choice(
        "candleFlame",
        [
          "Ask him to help you control the fire",
          "Попросити допомогти з вогнем",
        ],
        [
          [
            2,
            "He tells you about his own fire. It helps.",
            "Він розповідає про власний вогонь. Це допомагає.",
            { card: "own" },
          ],
          [
            2,
            "You lose control. He catches you before it gets bad.",
            "Ти втрачаєш контроль. Він ловить тебе, перш ніж стане погано.",
            { health: -2, card: "ally" },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_bruce_ali",
    "muhammad-ali",
    "bruce-lee",
    "punch",
    "#d0a020",
    ["The fight of the century", "Бій століття"],
    [
      "A lean martial artist in a yellow suit bounces on his toes at the edge of the ring. He says he has studied your footwork frame by frame.",
      "Жилавий майстер бойових мистецтв у жовтому костюмі пружинить на носках біля рингу. Каже, що вивчив твою роботу ніг кадр за кадром.",
    ],
    [
      choice(
        "punch",
        ["Box him", "Боксувати з ним"],
        [
          [
            2,
            "Float like a butterfly. He flows like water. The crowd goes wild and pays.",
            "Ти пурхаєш, як метелик. Він тече, як вода. Публіка шаленіє й платить.",
            { gold: 45, health: -3 },
          ],
          [
            2,
            "One kick you never saw coming. You learn fast.",
            "Один удар ногою, якого ти не бачив. Ти швидко вчишся.",
            { health: -4, card: "ally" },
          ],
        ],
      ),
      choice(
        "shakingHands",
        ["Trade training secrets", "Обмінятися секретами"],
        [
          [
            3,
            "Your jab, his intercepting fist. Both of you leave sharper.",
            "Твій джеб, його перехоплюючий кулак. Обидва стаєте гострішими.",
            { card: "ally" },
          ],
          [
            1,
            "He teaches you to stretch. Your back thanks him.",
            "Він вчить тебе розтяжки. Твоя спина вдячна.",
            { maxHp: 3 },
          ],
        ],
      ),
      choice(
        "laurels",
        ["Hype the rematch to the press", "Розкрутити реванш у пресі"],
        [
          [
            1,
            "You talk for an hour. Reporters pay for every word.",
            "Ти говориш годину. Репортери платять за кожне слово.",
            { gold: 35 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_ali_bruce",
    "bruce-lee",
    "muhammad-ali",
    "punch",
    "#c03030",
    ["The greatest", "Найвеличніший"],
    [
      "A heavyweight boxer shadowboxes in an empty gym and tells his reflection he is the greatest. Then he sees you and grins. He has seen your films.",
      "Боксер-важковаговик боксує з тінню в порожній залі й каже своєму відображенню, що він найвеличніший. Потім бачить тебе й усміхається. Він бачив твої фільми.",
    ],
    [
      choice(
        "punch",
        ["Spar with him", "Спаринг з ним"],
        [
          [
            2,
            "He dances, you flow. Neither falls. Both learn.",
            "Він танцює, ти течеш. Ніхто не падає. Обидва вчитеся.",
            { card: "ally", health: -2 },
          ],
          [
            2,
            "His jab is faster than any film could show.",
            "Його джеб швидший, ніж може показати будь-який фільм.",
            { health: -3, card: "own" },
          ],
        ],
      ),
      choice(
        "openBook",
        ["Study his footwork", "Вивчити його роботу ніг"],
        [
          [
            1,
            "You watch for hours. A new idea for your own style takes shape.",
            "Ти спостерігаєш годинами. Складається нова ідея для власного стилю.",
            { card: "own" },
          ],
        ],
      ),
      choice(
        "coins",
        ["Film an exhibition match", "Зняти показовий бій"],
        [
          [
            2,
            "The footage sells for a fortune.",
            "Запис продається за шалені гроші.",
            { gold: 45 },
          ],
          [
            2,
            "The director wants seventeen takes. You get paid for each.",
            "Режисер хоче сімнадцять дублів. Тобі платять за кожен.",
            { gold: 25, health: -2 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_tesla_henry",
    "john-henry",
    "nikola-tesla",
    "boltSpellCast",
    "#3a8ad0",
    ["Man against machine", "Людина проти машини"],
    [
      "A thin inventor in a neat suit stands beside a crackling machine. He says it can drive steel faster than any man alive. He would like to prove it.",
      "Худорлявий винахідник в охайному костюмі стоїть біля машини, що тріщить іскрами. Каже, вона забиває сталь швидше за будь-яку людину. Він хоче це довести.",
    ],
    [
      choice(
        "muscleUp",
        ["Race the machine", "Змагатися з машиною"],
        [
          [
            3,
            "Your hammer rings louder than his coils. The bets were on you.",
            "Твій молот дзвенить гучніше за його котушки. Ставки були на тебе.",
            { gold: 45, health: -3 },
          ],
          [
            1,
            "You win, but your heart pounds for hours. He insists on checking it.",
            "Ти перемагаєш, але серце калатає годинами. Він наполягає перевірити.",
            { health: -2, card: "ally" },
          ],
        ],
      ),
      choice(
        "shakingHands",
        ["Help him improve it", "Допомогти вдосконалити"],
        [
          [
            2,
            "Your hands know steel, his mind knows current. Together it works.",
            "Твої руки знають сталь, його розум знає струм. Разом виходить.",
            { card: "ally" },
          ],
          [
            2,
            "The machine sparks and throws you across the room. He pays for the doctor.",
            "Машина іскрить і відкидає тебе через усю кімнату. Він платить лікарю.",
            { health: 3, gold: 15 },
          ],
        ],
      ),
      choice(
        "rock",
        ["Break it with your hammer", "Розбити молотом"],
        [
          [
            1,
            "He is furious, then fascinated. He pays for the scrap and your secret.",
            "Він розлючений, а потім зачарований. Платить за брухт і твій секрет.",
            { gold: 30 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_raptors_muldoon",
    "robert-muldoon",
    "raptors",
    "skullCrossedBones",
    "#5a7a30",
    ["They remember", "Вони пам'ятають"],
    [
      "Tall grass moves against the wind. You know that pattern. You built the paddock that was supposed to hold them.",
      "Висока трава ворушиться проти вітру. Ти знаєш цей візерунок. Ти будував вольєр, який мав їх стримувати.",
    ],
    [
      choice(
        "bowArrow",
        ["Watch the flanks", "Стежити за флангами"],
        [
          [
            2,
            "You look left, not ahead. Good. You drive them off.",
            "Ти дивишся вліво, а не вперед. Добре. Ти їх відганяєш.",
            { card: "own", gold: 15 },
          ],
          [
            2,
            "Clever girl. She was there all along.",
            "Розумна дівчинка. Вона весь час була поруч.",
            { health: -5, card: "ally" },
          ],
        ],
      ),
      choice(
        "bread",
        ["Leave bait and study them", "Залишити приманку й спостерігати"],
        [
          [
            3,
            "You learn how they hunt. That knowledge is worth more than gold.",
            "Ти дізнаєшся, як вони полюють. Ці знання дорожчі за золото.",
            { card: "ally" },
          ],
          [
            1,
            "They take the bait and your boots.",
            "Вони забирають приманку й твої чоботи.",
            { gold: -10, health: 2 },
          ],
        ],
      ),
      choice(
        "footsteps",
        ["Retreat to the bunker", "Відступити до бункера"],
        [
          [
            1,
            "Safe behind steel, you find the park's emergency cash box.",
            "У безпеці за сталлю ти знаходиш аварійну касу парку.",
            { gold: 30 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_genie_sinbad",
    "sinbad",
    "the-genie",
    "well",
    "#3a5ad0",
    ["A lamp in the sand", "Лампа в піску"],
    [
      "On your eighth voyage you find a lamp on a desert island. You have heard this story told in the bazaars. You know how it goes. Mostly.",
      "Під час восьмої подорожі ти знаходиш лампу на пустельному острові. Ти чув цю історію на базарах. Ти знаєш, як вона закінчується. Здебільшого.",
    ],
    [
      choice(
        "coins",
        ["Wish for treasure", "Побажати скарбів"],
        [
          [
            2,
            "Gold pours out. Then most of it turns to sand.",
            "Ллється золото. Потім більша частина обертається на пісок.",
            { gold: 35 },
          ],
          [
            2,
            "The spirit grants it literally: one coin, very shiny, very large.",
            "Дух виконує бажання буквально: одна монета, дуже блискуча, дуже велика.",
            { gold: 50, health: -3 },
          ],
        ],
      ),
      choice(
        "laurels",
        ["Wish for strength", "Побажати сили"],
        [
          [
            3,
            "The spirit teaches you one of his own tricks.",
            "Дух навчає тебе одного з власних трюків.",
            { card: "ally" },
          ],
          [
            1,
            "Careful what you wish for. It hurts to get stronger.",
            "Обережно з бажаннями. Ставати сильнішим боляче.",
            { health: -3, card: "own" },
          ],
        ],
      ),
      choice(
        "shakingHands",
        ["Wish him free", "Побажати йому свободи"],
        [
          [
            1,
            "He weeps, laughs and heals every scar you have earned at sea.",
            "Він плаче, сміється й загоює кожен шрам, отриманий у морі.",
            { health: 9 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_leshen_red",
    "little-red",
    "ancient-leshen",
    "skullStaff",
    "#3a5a2a",
    ["The keeper of the wolves", "Володар вовків"],
    [
      "Deep in the woods, a figure with an antlered skull rises from the moss. Wolves sit at its feet. You have met wolves before. You know what to do with them.",
      "У глибині лісу з моху підіймається постать з рогатим черепом. Біля її ніг сидять вовки. Ти вже зустрічала вовків. Ти знаєш, що з ними робити.",
    ],
    [
      choice(
        "bowArrow",
        ["Hunt its wolves", "Полювати на його вовків"],
        [
          [
            2,
            "Their skins sell well in the village.",
            "Їхні шкури добре продаються в селі.",
            { gold: 40, health: -3 },
          ],
          [
            2,
            "The forest itself fights back. You learn its tricks the hard way.",
            "Сам ліс дає відсіч. Ти вивчаєш його хитрощі на власній шкурі.",
            { health: -4, card: "ally" },
          ],
        ],
      ),
      choice(
        "bread",
        ["Offer something from the basket", "Запропонувати щось із кошика"],
        [
          [
            3,
            "The guardian accepts. The path out of the woods is suddenly short.",
            "Охоронець приймає дар. Стежка з лісу раптом стає короткою.",
            { card: "ally" },
          ],
          [
            1,
            "It eats everything and leaves you a handful of healing herbs.",
            "Він з'їдає все й залишає тобі жменю цілющих трав.",
            { health: 5 },
          ],
        ],
      ),
      choice(
        "footsteps",
        ["Stay on the path", "Не сходити зі стежки"],
        [
          [
            1,
            "Grandmother was right about the path. You find a traveler's lost purse on it.",
            "Бабуся мала рацію щодо стежки. На ній ти знаходиш загублений гаманець.",
            { gold: 25, health: 2 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_houdini_holmes",
    "sherlock-holmes",
    "harry-houdini",
    "padlock",
    "#6a3a8a",
    ["The skeptic and the showman", "Скептик і шоумен"],
    [
      "A famous escape artist invites you backstage. He insists there is no magic in his act, only method. He bets you cannot explain his next trick.",
      "Відомий майстер втеч запрошує тебе за лаштунки. Він запевняє, що в його номері немає магії, лише метод. Б'ється об заклад, що ти не поясниш його наступний фокус.",
    ],
    [
      choice(
        "magnifyingGlass",
        ["Deduce the trick", "Розгадати фокус"],
        [
          [
            3,
            "A false bottom, a hidden key, a wife in the audience. Elementary. He pays up.",
            "Подвійне дно, захований ключ, дружина в залі. Елементарно. Він платить.",
            { gold: 40 },
          ],
          [
            1,
            "For once you are wrong. He is delighted and shows you how it works.",
            "Цього разу ти помиляєшся. Він у захваті й показує, як це працює.",
            { card: "ally" },
          ],
        ],
      ),
      choice(
        "padlock",
        ["Lock him up yourself", "Самому замкнути його"],
        [
          [
            2,
            "He escapes in a minute. You learn more about locks than in a year.",
            "Він вибирається за хвилину. Ти дізнаєшся про замки більше, ніж за рік.",
            { card: "ally" },
          ],
          [
            2,
            "He escapes, and takes your pocket watch with him. Then returns it, with interest.",
            "Він вибирається й забирає твій годинник. Потім повертає його з відсотками.",
            { gold: 20, card: "own" },
          ],
        ],
      ),
      choice(
        "ghost",
        ["Expose a fake medium together", "Разом викрити фальшивого медіума"],
        [
          [
            1,
            "The swindler flees. The grateful widow insists on rewarding you both.",
            "Шахрай тікає. Вдячна вдова наполягає винагородити вас обох.",
            { gold: 30, health: 2 },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_leo_raph",
    "raphael",
    "leonardo",
    "ninjaMask",
    "#2a5ad0",
    ["Big brother", "Старший брат"],
    [
      "Your brother in the blue mask drops down from a pipe. He says you are being reckless again. He is right, which makes it worse.",
      "Твій брат у синій масці зістрибує з труби. Каже, що ти знову поводишся безрозсудно. Він має рацію, і від цього тільки гірше.",
    ],
    [
      choice(
        "crossedSwords",
        ["Settle it in the dojo", "Вирішити в доджьо"],
        [
          [
            2,
            "Sai against katana. You lose, but you learn how he reads you.",
            "Саї проти катани. Ти програєш, але дізнаєшся, як він тебе читає.",
            { health: -3, card: "ally" },
          ],
          [
            2,
            "You win. He is annoyingly gracious about it.",
            "Ти перемагаєш. Він дратівливо великодушний.",
            { card: "own" },
          ],
        ],
      ),
      choice(
        "shakingHands",
        ["Follow his plan for once", "Хоч раз послухатися його плану"],
        [
          [
            3,
            "The plan works. Don't tell him.",
            "План спрацьовує. Тільки не кажи йому.",
            { gold: 35 },
          ],
          [
            1,
            "The plan fails and you improvise. Just like always.",
            "План провалюється, і ти імпровізуєш. Як завжди.",
            { health: -2, card: "ally" },
          ],
        ],
      ),
      choice(
        "swordman",
        ["Make them train together", "Змусити їх тренуватися разом"],
        [
          [
            1,
            "An hour later they are angry at you instead of each other. The family is whole again.",
            "За годину вони зляться вже на тебе, а не один на одного. Родина знову разом.",
            { first: "p1" },
          ],
        ],
      ),
    ],
  ),
  pair(
    "pair_medusa_achilles",
    "achilles",
    "medusa",
    "hornedSkull",
    "#3a7a5a",
    ["The garden of statues", "Сад статуй"],
    [
      "A garden full of stone warriors, frozen mid-scream. Somewhere ahead, a hiss. Your body cannot be pierced, but can it be turned to stone?",
      "Сад, повний кам'яних воїнів, застиглих посеред крику. Десь попереду шипіння. Твоє тіло не пробити, але чи можна обернути його на камінь?",
    ],
    [
      choice(
        "crossedSwords",
        ["Fight with your eyes closed", "Битися із заплющеними очима"],
        [
          [
            2,
            "You strike by sound alone. A lesson worth the bruises.",
            "Ти б'єш лише на звук. Урок вартий синців.",
            { health: -3, card: "own" },
          ],
          [
            2,
            "She bites your heel. Of all places.",
            "Вона кусає тебе за п'яту. З усіх можливих місць.",
            { health: -5, card: "ally" },
          ],
        ],
      ),
      choice(
        "coins",
        ["Loot the statues", "Обшукати статуї"],
        [
          [
            3,
            "The stone warriors carried a fortune in coins.",
            "Кам'яні воїни мали при собі цілий статок.",
            { gold: 40 },
          ],
          [
            1,
            "A tail sweeps you into a hedge. You keep what you grabbed.",
            "Хвіст відкидає тебе в живопліт. Ти залишаєш собі те, що встиг схопити.",
            { gold: 20, health: -2 },
          ],
        ],
      ),
      choice(
        "shakingHands",
        ["Talk to her without looking", "Поговорити, не дивлячись"],
        [
          [
            1,
            "Two cursed souls compare curses. She sends you off with a gift.",
            "Дві прокляті душі порівнюють прокляття. Вона відпускає тебе з дарунком.",
            { card: "ally" },
          ],
        ],
      ),
    ],
  ),
];
