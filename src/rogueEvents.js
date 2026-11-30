const both = (en, ua) => ({ en, ua });

const out = (w, en, ua, extra = {}) => ({ w, ...extra, text: both(en, ua) });

const nothing = (en, ua) => out(1, en, ua);

const leave = (en, ua) => ({
  icon: "footsteps",
  label: both("Leave", "Піти"),
  outcomes: [nothing(en, ua)],
});

export const events = [
  {
    id: "chest",
    icon: "lockedChest",
    tint: "#c98a2b",
    weight: 1,
    title: both("Forgotten chest", "Забута скриня"),
    text: both(
      "A dusty chest sits by the road. The lock is rusted through, and something inside shifts when the wind blows.",
      "Біля дороги стоїть запилена скриня. Замок зовсім проржавів, і щось усередині ворушиться, коли дує вітер.",
    ),
    choices: [
      {
        icon: "crowbar",
        label: both("Pry it open with force", "Зламати її силою"),
        outcomes: [
          out(
            4,
            "Coins spill out onto your palm.",
            "Монети висипаються тобі в долоню.",
            { gold: 45 },
          ),
          out(
            3,
            "Beneath the dust you find an old manual of forgotten techniques. You learn a move from it.",
            "Під пилом ти знаходиш старий посібник із забутими техніками. Ти вчиш із нього новий прийом.",
            { card: "any" },
          ),
          out(
            2,
            "A trap! A hidden blade nicks your purse.",
            "Пастка! Прихований клинок розрізає гаманець.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "lockpicks",
        label: both("Pick the lock carefully", "Обережно відімкнути замок"),
        cost: 10,
        outcomes: [
          out(
            4,
            "The lock clicks open without a sound. Inside, a tidy sum.",
            "Замок тихо клацає. Усередині охайна сума.",
            { gold: 40 },
          ),
          out(
            3,
            "Between the coins lies a note wrapped in oilcloth, with a fighting tip in careful handwriting.",
            "Поміж монет лежить записка в промаслену тканину, а в ній охайним почерком розписаний бойовий прийом.",
            { card: "any" },
          ),
          out(
            1,
            "The chest was empty all along.",
            "Скриня була порожньою від самого початку.",
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Smash it with a rock", "Розбити її каменем"),
        outcomes: [
          out(
            2,
            "The lid splinters and a heavy purse rolls out.",
            "Віко тріщить, і назовні викочується важкий гаманець.",
            { gold: 70 },
          ),
          out(
            3,
            "The noise draws bandits. You flee, leaving coins behind.",
            "Галас привертає розбійників. Ти тікаєш, лишаючи монети.",
            { gold: -30 },
          ),
        ],
      },
    ],
  },
  {
    id: "well",
    icon: "well",
    tint: "#3b9bd6",
    weight: 1,
    title: both("Wishing well", "Криниця бажань"),
    text: both(
      "Coins glitter at the bottom of an old stone well. The water hums faintly, as if listening.",
      "На дні старої кам'яної криниці виблискують монети. Вода ледь чутно гуде, наче дослухається.",
    ),
    choices: [
      {
        icon: "coins",
        label: both(
          "Toss in a coin and wish",
          "Кинути монету й загадати бажання",
        ),
        cost: 15,
        outcomes: [
          out(
            3,
            "The well answers with a long-forgotten lesson. You feel it settle into your memory.",
            "Криниця відповідає давно забутим уроком. Ти відчуваєш, як він лягає в пам'ять.",
            { card: "any" },
          ),
          out(
            2,
            "A rain of coins splashes back up.",
            "Назад вилітає дощ монет.",
            { gold: 40 },
          ),
          out(2, "Only ripples answer.", "Відповідають лише кола на воді."),
        ],
      },
      {
        icon: "waterDrop",
        label: both("Drink the water", "Випити води"),
        outcomes: [
          out(
            2,
            "Old lessons surface in your mind.",
            "У пам'яті спливають давні уроки.",
            { card: "own" },
          ),
          out(
            2,
            "The water is foul. You pay a healer on the way.",
            "Вода гнила. По дорозі доводиться платити цілителю.",
            { gold: -10 },
          ),
          out(
            1,
            "Cold and clean. You feel refreshed.",
            "Холодна й чиста. Ти почуваєшся бадьорішим.",
            { health: 3 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Fish for the coins", "Виловити монети"),
        outcomes: [
          out(
            3,
            "You hook a handful of old coins.",
            "Ти зачіпляєш жменю старих монет.",
            { gold: 25 },
          ),
          out(
            2,
            "The rope snaps and takes your purse with it.",
            "Мотузка рветься й забирає твій гаманець.",
            { gold: -15 },
          ),
          out(
            1,
            "What glittered was a polished plate engraved with a technique. You study it until you know it by heart.",
            "Те, що блищало, виявляється полірованою пластиною з вигравіруваним прийомом. Ти вивчаєш його напам'ять.",
            { card: "any" },
          ),
        ],
      },
    ],
  },
  {
    id: "hermit",
    icon: "pointyHat",
    tint: "#8a6bd1",
    weight: 1,
    title: both("The old hermit", "Старий відлюдник"),
    text: both(
      "A hermit waves you over to his fire. He claims he can lighten any burden, for the right price.",
      "Відлюдник махає тобі від свого багаття. Каже, що може полегшити будь-яку ношу за належну ціну.",
    ),
    choices: [
      {
        icon: "monkFace",
        label: both("Listen to his story", "Вислухати його історію"),
        remove: true,
        gold: 0,
        text: both(
          "His tale makes one of your habits seem pointless. You let it go.",
          "Його розповідь робить одну з твоїх звичок безглуздою. Ти відпускаєш її.",
        ),
      },
      {
        icon: "bread",
        label: both("Share your meal", "Розділити з ним трапезу"),
        outcomes: [
          out(
            1,
            "He rewards your kindness with a lesson of your own.",
            "Він віддячує за доброту уроком із твого власного арсеналу.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "treasureMap",
        label: both("Ask for his old map", "Попросити його стару мапу"),
        cost: 10,
        outcomes: [
          out(
            2,
            "The map leads to a forgotten stash.",
            "Мапа веде до забутого сховку.",
            { gold: 45 },
          ),
          out(
            1,
            "In the margin, a stance has been sketched. You copy it and practice until it works.",
            "На полях намальована стійка. Ти змальовуєш її й тренуєшся, доки не вийде.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "robberMask",
        label: both("Rob him", "Пограбувати його"),
        outcomes: [
          out(
            2,
            "He is not as poor as he looks.",
            "Він не такий бідний, як здається.",
            { gold: 50 },
          ),
          out(
            2,
            "He is not as helpless as he looks, either.",
            "І не такий безпорадний, як здається.",
            { gold: -25 },
          ),
        ],
      },
    ],
  },
  {
    id: "gambler",
    icon: "rollingDices",
    tint: "#d6453b",
    weight: 1,
    title: both("The gambler", "Картяр"),
    text: both(
      "A stranger rattles dice in a leather cup. Double or nothing, he says, and his smile never reaches his eyes.",
      "Незнайомець торохтить кубиками в шкіряному стакані. Подвоїти чи втратити, каже він, і усмішка не сягає його очей.",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both("Roll the dice", "Кинути кості"),
        cost: 25,
        outcomes: [
          out(
            1,
            "Luck is on your side. The pot is yours.",
            "Удача на твоєму боці. Банк твій.",
            { gold: 80 },
          ),
          out(
            1,
            "The dice betray you. He pockets your bet.",
            "Кості зраджують тебе. Він забирає ставку.",
          ),
        ],
      },
      {
        icon: "diceSixFacesFour",
        label: both("Bet big", "Поставити по-крупному"),
        cost: 50,
        outcomes: [
          out(
            1,
            "Triple six! He pays up, grumbling.",
            "Три шістки! Він платить, бурмочучи.",
            { gold: 170 },
          ),
          out(
            2,
            "Snake eyes. Your stake is gone.",
            "Дві одиниці. Твоя ставка зникла.",
          ),
        ],
      },
      {
        icon: "cardPlay",
        label: both("Play a hand of cards", "Зіграти партію в карти"),
        cost: 10,
        outcomes: [
          out(
            2,
            "A small win, and he even shows you a trick.",
            "Невеликий виграш, а він ще й показує фокус.",
            { gold: 30 },
          ),
          out(
            1,
            "He loses on purpose, and for the price of a drink shows you how the trick is really done.",
            "Він програє навмисно, а за ціну напою показує, як насправді робиться цей фокус.",
            { card: "any" },
          ),
          out(
            2,
            "You lose a few coins and learn nothing.",
            "Ти втрачаєш кілька монет, нічого не навчившись.",
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Cheat him", "Обдурити його"),
        outcomes: [
          out(
            1,
            "He never notices. Easy money.",
            "Він навіть не помічає. Легкі гроші.",
            { gold: 60 },
          ),
          out(
            1,
            "He catches your sleeve and takes his due.",
            "Він хапає тебе за рукав і бере своє.",
            { gold: -30 },
          ),
        ],
      },
    ],
  },
  {
    id: "pawn",
    icon: "twoCoins",
    tint: "#d9a520",
    weight: 1,
    title: both("The pawnbroker", "Ломбардник"),
    text: both(
      "A cluttered stall promises fair prices for anything you carry. The pawnbroker eyes your deck.",
      "Захаращений прилавок обіцяє чесні ціни за все, що ти несеш. Ломбардник оглядає твою колоду.",
    ),
    choices: [
      {
        icon: "twoCoins",
        label: both("Sell a card", "Продати карту"),
        remove: true,
        gold: 25,
        text: both("A fair price, as promised.", "Чесна ціна, як і обіцяли."),
      },
      {
        icon: "scales",
        label: both("Haggle for more", "Поторгуватись за більше"),
        outcomes: [
          out(
            2,
            "He grumbles, but the price rises.",
            "Він бурчить, але ціна зростає.",
            { gold: 40 },
          ),
          out(
            2,
            "He throws up his hands and tosses you a few coins to be rid of you.",
            "Він розводить руками й кидає тобі кілька монет, аби позбутися.",
            { gold: 10 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Buy a rumor", "Купити чутку"),
        cost: 20,
        outcomes: [
          out(
            2,
            "The rumor leads you to a retired fighter, who teaches you a forgotten move for free.",
            "Чутка виводить тебе на відставного бійця, який безкоштовно навчає тебе забутого прийому.",
            { card: "any" },
          ),
          out(
            1,
            "The rumor was worth every coin, and then some.",
            "Чутка варта кожної монети, і навіть більше.",
            { gold: 35 },
          ),
        ],
      },
      {
        icon: "robberMask",
        label: both("Rob the till", "Пограбувати касу"),
        outcomes: [
          out(
            1,
            "You are out the door before he looks up.",
            "Ти за дверима, перш ніж він підводить очі.",
            { gold: 45 },
          ),
          out(
            2,
            "His guard is faster than he looks.",
            "Його охоронець швидший, ніж здається.",
            { gold: -30 },
          ),
        ],
      },
    ],
  },
  {
    id: "library",
    icon: "openBook",
    tint: "#4aa88c",
    weight: 1,
    title: both("Ruined library", "Зруйнована бібліотека"),
    text: both(
      "Half a library survived the fire. Between charred shelves, a few tomes still smell of ink.",
      "Половина бібліотеки пережила пожежу. Поміж обгорілих полиць кілька томів досі пахнуть чорнилом.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Skim the shelves", "Переглянути полиці"),
        pick: 2,
      },
      {
        icon: "openBook",
        label: both("Study carefully", "Уважно вивчати"),
        cost: 25,
        pick: 3,
      },
      {
        icon: "bookshelf",
        label: both("Search for a hidden tome", "Шукати прихований том"),
        outcomes: [
          out(
            2,
            "Behind a false shelf waits a pristine volume. By morning you have learned its technique.",
            "За фальшивою полицею лежить бездоганний том. До ранку ти опановуєш його техніку.",
            { card: "any" },
          ),
          out(
            1,
            "Among the ash you find a few coins a reader once hid.",
            "Серед попелу ти знаходиш кілька монет, колись захованих читачем.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Take the books to sell", "Забрати книги на продаж"),
        outcomes: [out(1, "A fair price.", "Чесна ціна.", { gold: 25 })],
      },
    ],
  },
  {
    id: "altar",
    icon: "pentacle",
    tint: "#a31f4d",
    weight: 1,
    title: both("Dark altar", "Темний вівтар"),
    text: both(
      "The altar hungers. Candles lean toward your deck, and the shadows between them are far too patient.",
      "Вівтар жадає. Свічки хилиться до твоєї колоди, а тіні між ними занадто терплячі.",
    ),
    choices: [
      {
        icon: "pentacle",
        label: both("Make an offering", "Принести жертву"),
        remove: true,
        gold: 35,
        text: both(
          "The altar pays in cold coin.",
          "Вівтар платить холодною монетою.",
        ),
      },
      {
        icon: "candleFlame",
        label: both("Pray at the altar", "Помолитися біля вівтаря"),
        outcomes: [
          out(
            2,
            "Something answers, and a lesson of yours returns.",
            "Щось відповідає, і до тебе повертається твій урок.",
            { card: "own" },
          ),
          out(
            1,
            "The candles gutter. You leave a coin in apology.",
            "Свічки гаснуть. Ти залишаєш монету на вибачення.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Offer a coin", "Покласти монету"),
        cost: 20,
        outcomes: [
          out(
            2,
            "The flames flare in thanks, and in them you see a move you can now repeat.",
            "Полум'я спалахує на знак подяки, і в ньому ти бачиш прийом, який тепер можеш повторити.",
            { card: "any" },
          ),
          out(
            1,
            "The coin vanishes. Nothing else happens.",
            "Монета зникає. Більше нічого.",
          ),
        ],
      },
      {
        icon: "skullStaff",
        label: both("Desecrate it", "Осквернити його"),
        outcomes: [
          out(
            2,
            "You pry loose a gem from the altar.",
            "Ти видираєш з вівтаря коштовний камінь.",
            { gold: 50 },
          ),
          out(2, "The shadows take their due.", "Тіні беруть своє.", {
            gold: -30,
          }),
        ],
      },
    ],
  },
  {
    id: "traveler",
    icon: "swapBag",
    tint: "#6aa84f",
    weight: 1,
    title: both("Stranded traveler", "Мандрівник у скруті"),
    text: both(
      "A cart lies overturned in the ditch. Its owner waves you down, wheels spinning uselessly.",
      "У кюветі лежить перекинутий віз. Його власник махає тобі, а колеса даремно крутяться.",
    ),
    choices: [
      {
        icon: "swapBag",
        label: both("Help him", "Допомогти йому"),
        outcomes: [
          out(
            3,
            "He thanks you by showing a trick he has carried across many roads.",
            "Він дякує тобі, показавши прийом, який носив із собою багатьма дорогами.",
            { card: "any" },
          ),
          out(
            2,
            "He presses a purse into your hand.",
            "Він вкладає тобі в руку гаманець.",
            { gold: 30 },
          ),
        ],
      },
      {
        icon: "knapsack",
        label: both("Buy from his wares", "Купити щось із його товару"),
        cost: 20,
        pick: 2,
      },
      {
        icon: "horseHead",
        label: both("Escort him to town", "Супроводити його до міста"),
        outcomes: [
          out(
            2,
            "The road is quiet and the pay is good.",
            "Дорога спокійна, а плата добра.",
            { gold: 40 },
          ),
          out(
            1,
            "In town he introduces you to an old trainer, who gives you a lesson on the house.",
            "У місті він знайомить тебе зі старим тренером, який дає тобі урок за рахунок закладу.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Rob him while he is down",
          "Пограбувати, поки він безпорадний",
        ),
        outcomes: [
          out(1, "Cheap, but it works.", "Підло, але працює.", { gold: 35 }),
          out(1, "His dog has other ideas.", "У його пса інші плани.", {
            gold: -20,
          }),
        ],
      },
    ],
  },
  {
    id: "shrine",
    icon: "sun",
    tint: "#f0b429",
    weight: 1,
    title: both("Roadside shrine", "Придорожня капличка"),
    text: both(
      "A weathered shrine to a forgotten sun god. Fresh flowers lie before it, though no one is in sight.",
      "Вивітрена капличка забутого бога сонця. Перед нею лежать свіжі квіти, хоча нікого не видно.",
    ),
    choices: [
      {
        icon: "sun",
        label: both("Pray", "Помолитися"),
        outcomes: [
          out(
            1,
            "Warmth settles in your chest, and coins glint in the grass.",
            "У грудях розливається тепло, а в траві блищать монети.",
            { gold: 30 },
          ),
          out(
            1,
            "A forgotten lesson returns to you.",
            "До тебе повертається забутий урок.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "candleFlame",
        label: both("Light a candle", "Запалити свічку"),
        cost: 10,
        outcomes: [
          out(
            2,
            "The flame burns bright and shows you a move, step by step.",
            "Полум'я горить яскраво й показує тобі прийом крок за кроком.",
            { card: "own" },
          ),
          out(1, "The candle is kind to you.", "Свічка прихильна до тебе.", {
            gold: 20,
          }),
        ],
      },
      {
        icon: "hourglass",
        label: both("Meditate until dusk", "Медитувати до смерку"),
        outcomes: [
          out(
            1,
            "Hours pass. You rise with a clear mind and a clear lesson.",
            "Минають години. Ти встаєш зі світлою головою й чітким уроком.",
            { card: "own" },
          ),
          out(
            1,
            "You wake to find your purse lighter.",
            "Ти прокидаєшся з легшим гаманцем.",
            { gold: -10 },
          ),
        ],
      },
      {
        icon: "coinsPile",
        label: both("Take the offerings", "Забрати підношення"),
        outcomes: [
          out(2, "The offerings are generous.", "Підношення щедрі.", {
            gold: 40,
          }),
          out(
            1,
            "The sun scorches your hand. You drop everything.",
            "Сонце обпікає руку. Ти кидаєш усе.",
            { gold: -25 },
          ),
        ],
      },
    ],
  },
  {
    id: "blackbeard",
    icon: "treasureMap",
    tint: "#2f7f9d",
    weight: 1,
    title: both("Buried pirate loot", "Закопана здобич пірата"),
    text: both(
      "A tattered map is nailed to a driftwood post. An X marks the spot, and a skull is scratched beside it.",
      "Подерта мапа прибита до дрейфового стовпа. Хрестик позначає місце, поряд видряпано череп.",
    ),
    choices: [
      {
        icon: "crowbar",
        label: both("Dig where the X is", "Копати там, де хрестик"),
        outcomes: [
          out(
            3,
            "Your shovel rings on a chest full of doubloons.",
            "Лопата дзвенить об скриню, повну дублонів.",
            { gold: 65 },
          ),
          out(
            2,
            "Only a rusty cutlass, but it teaches you a trick.",
            "Лише іржава шабля, та вона підказує прийом.",
            { card: "any" },
          ),
          out(
            2,
            "The hole is empty, but a lone doubloon lies in the dirt.",
            "Яма порожня, але в землі лежить самотній дублон.",
            { gold: 10 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Read the map carefully", "Уважно вивчити карту"),
        cost: 10,
        outcomes: [
          out(
            3,
            "The real spot is two paces left. A fat purse waits there.",
            "Справжнє місце за два кроки ліворуч. Там чекає важкий гаманець.",
            { gold: 60 },
          ),
          out(
            2,
            "Under the false X lies a booby-trapped chest. You defuse it and find a diary of dirty tricks. You learn one.",
            "Під фальшивим хрестиком схована скриня з пасткою. Ти знешкоджуєш її й знаходиш щоденник брудних прийомів. Один із них ти вчиш.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both(
          "Ask a local pirate about the map",
          "Розпитати місцевого пірата про мапу",
        ),
        outcomes: [
          out(
            3,
            "The old salt sells you a tip.",
            "Старий вовк продає тобі підказку.",
            { gold: 25 },
          ),
          out(
            2,
            "He sketches a shortcut and a forgotten fencing trick, and makes you repeat it twice.",
            "Він малює короткий шлях і забутий фехтувальний прийом, а тоді змушує тебе двічі його повторити.",
            { card: "any" },
          ),
          out(
            1,
            "He sells you a fake tip and vanishes.",
            "Він підсовує тобі фальшиву підказку й зникає.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "excalibur",
    icon: "swordman",
    tint: "#8c9db5",
    weight: 1,
    title: both("The sword in the stone", "Меч у камені"),
    text: both(
      "A sword is buried to the hilt in a mossy stone. Only the true king, they say, can pull it out.",
      "Меч по руків'я встромлено в замшілий камінь. Кажуть, витягти його може лише справжній король.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Pull with all your strength", "Тягти з усієї сили"),
        outcomes: [
          out(
            1,
            "The stone yields! A royal technique flows into your deck.",
            "Камінь піддається! Королівський прийом вливається у твою колоду.",
            { card: "any" },
          ),
          out(
            3,
            "Not a budge. A passing knight laughs and you pay for the show.",
            "Ані руш. Лицар, що проїжджав повз, регоче, і ти платиш за видовище.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Read the inscription", "Прочитати напис"),
        outcomes: [
          out(
            2,
            "The words are a lesson in humility. It sticks with you.",
            "Слова виявляються уроком смирення. Він залишається з тобою.",
            { card: "own" },
          ),
          out(
            2,
            "A priest pays you to copy the inscription.",
            "Священник платить тобі за копію напису.",
            { gold: 25 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both(
          "Leave an offering at the stone",
          "Залишити дар біля каменя",
        ),
        cost: 15,
        outcomes: [
          out(
            3,
            "The stone hums. A lost technique stirs in your memory, as if it had always been there.",
            "Камінь гуде. У пам'яті ворушиться загублений прийом, ніби він був там завжди.",
            { card: "any" },
          ),
          out(
            2,
            "A pilgrim leaves a gift in return.",
            "Прочанин залишає тобі подарунок у відповідь.",
            { gold: 30 },
          ),
        ],
      },
    ],
  },
  {
    id: "pandora",
    icon: "lockedChest",
    tint: "#b06bd1",
    weight: 1,
    title: both("The jar that stays shut", "Глек, що має лишатися закритим"),
    text: both(
      "A sealed clay jar hums on a flat rock. A tiny voice inside whispers that something good is left at the bottom.",
      "Запечатаний глиняний глек гуде на пласкому камені. Тонкий голос усередині шепоче, що на дні лишилося щось добре.",
    ),
    choices: [
      {
        icon: "key",
        label: both("Break the seal", "Зламати печатку"),
        outcomes: [
          out(
            2,
            "Troubles swarm out and chew your purse, but Hope stays, and she teaches you to keep going.",
            "Лиха виривається назовні й гризе гаманець, та Надія залишається, і вона вчить тебе не здаватися.",
            { gold: -20, card: "any" },
          ),
          out(
            2,
            "Only Hope was left inside, and it pays well.",
            "Усередині лишилася лише Надія, і вона щедро платить.",
            { gold: 40 },
          ),
          out(
            1,
            "The jar is empty. Whatever lived here is already out, and it nips you on the way.",
            "Глек порожній. Те, що жило тут, уже вирвалося й куснуло тебе.",
            { health: -2 },
          ),
        ],
      },
      {
        icon: "padlock",
        label: both("Reseal it and sell it", "Запечатати й продати"),
        outcomes: [
          out(
            1,
            "A collector pays handsomely for a jar nobody dares open.",
            "Колекціонер щедро платить за глек, який ніхто не наважується відкрити.",
            { gold: 30 },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Shake the jar", "Потрусити глек"),
        outcomes: [
          out(
            2,
            "Something rattles loose: a few coins.",
            "Щось випадає з дзенькотом: кілька монет.",
            { gold: 15 },
          ),
          out(2, "The jar bites back.", "Глек огризається.", { health: -2 }),
          out(
            1,
            "A faint voice from the neck of the jar teaches you a move, and then falls silent.",
            "Слабкий голос із горла глека навчає тебе прийому й затихає.",
            { card: "any" },
          ),
        ],
      },
    ],
  },
  {
    id: "peaches",
    icon: "sun",
    tint: "#e98f6b",
    weight: 1,
    title: both("Peaches of immortality", "Персики безсмертя"),
    text: both(
      "An orchard of golden peaches above the clouds. Someone raided it once already, and the guards remember.",
      "Сад золотих персиків над хмарами. Його вже раз обікрали, і сторожа це пам'ятає.",
    ),
    choices: [
      {
        icon: "bread",
        label: both("Eat a fallen peach", "З'їсти впалий персик"),
        outcomes: [
          out(
            3,
            "Warmth and clarity flood you. An old move feels new again.",
            "Тепло й ясність заливають тебе. Старий прийом знов здається новим.",
            { card: "own" },
          ),
          out(
            1,
            "It was overripe. A healer charges you for the cramps.",
            "Він був перестиглий. Цілитель бере гроші за біль у животі.",
            { gold: -10 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Steal a basketful", "Поцупити кошик"),
        outcomes: [
          out(
            2,
            "You slip away and sell them to a very grateful monk.",
            "Ти тікаєш і продаєш їх дуже вдячному ченцеві.",
            { gold: 55 },
          ),
          out(
            2,
            "The guards catch you and you pay the fine in coins.",
            "Охоронці ловлять тебе, і ти сплачуєш штраф монетами.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Befriend the guards", "Заприятелювати зі сторожею"),
        outcomes: [
          out(
            3,
            "They share a laugh and a few coins.",
            "Вони сміються з тобою й ділять кілька монет.",
            { gold: 20 },
          ),
          out(
            2,
            "One guard quietly shows you an old technique over the fruit.",
            "Один зі сторожів тихо показує тобі стару техніку, поки ви ділите плоди.",
            { card: "own" },
          ),
          out(
            1,
            "They are not amused, and you pay for the disturbance.",
            "Їм не до сміху, і ти платиш за безлад.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "houdini",
    icon: "padlock",
    tint: "#c9a227",
    weight: 1,
    title: both("The great escape", "Велика втеча"),
    text: both(
      "A crowd gathers around a chained man hanging over a river. He grins: he has never failed to escape.",
      "Натовп збирається навколо чоловіка в ланцюгах, що висить над річкою. Він усміхається: втеча ще ніколи йому не вдавалася погано.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Bet he escapes", "Поставити на втечу"),
        cost: 20,
        outcomes: [
          out(
            4,
            "He emerges before the count of ten. The bookies pay out.",
            "Він виринає ще до десяти. Букмекери платять.",
            { gold: 55 },
          ),
          out(
            1,
            "He surfaces five minutes late, soaked and furious. You lose the bet.",
            "Він випливає на п'ять хвилин пізніше, мокрий і розлючений. Ставка програна.",
          ),
        ],
      },
      {
        icon: "lockpicks",
        label: both("Ask him to teach you", "Попросити навчити"),
        cost: 15,
        outcomes: [
          out(
            1,
            "A magician never tells, but he lets you watch. You copy a trick.",
            "Чарівник ніколи не розкриває секретів, та дозволяє дивитись. Ти копіюєш прийом.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "robberMask",
        label: both("Pick the crowd's pockets", "Обшукати кишені в натовпі"),
        outcomes: [
          out(
            2,
            "Everyone is watching the river. Easy pickings.",
            "Усі дивляться на річку. Легка здобич.",
            { gold: 35 },
          ),
          out(
            1,
            "The escape artist spots you mid-trick and fines you from the stage.",
            "Ілюзіоніст помічає тебе просто посеред фокуса й штрафує зі сцени.",
            { gold: -20 },
          ),
        ],
      },
    ],
  },
  {
    id: "sherwood",
    icon: "swordman",
    tint: "#4f9a4a",
    weight: 1,
    title: both("The Sherwood contest", "Змагання в Шервуді"),
    text: both(
      "Targets line a clearing under old oaks. The prize is a silver arrow, and a hooded archer is the one to beat.",
      "На галявині під старими дубами стоять мішені. Приз — срібна стріла, а обійти треба стрільця в каптурі.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Enter the contest", "Узяти участь"),
        cost: 10,
        outcomes: [
          out(
            2,
            "A bullseye! The silver arrow and the purse are yours.",
            "Влучання в яблучко! Срібна стріла й гаманець твої.",
            { gold: 50 },
          ),
          out(
            2,
            "Second place, but the archer teaches you how to split an arrow.",
            "Друге місце, зате лучник показує, як розколоти стрілу.",
            { card: "any" },
          ),
          out(
            1,
            "Your arrow lands in the mud. The crowd roars.",
            "Твоя стріла падає в багнюку. Натовп ревить.",
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Bet on the archer", "Поставити на лучника"),
        cost: 15,
        outcomes: [
          out(
            4,
            "Of course he wins. The bet pays double.",
            "Звісно, він перемагає. Ставка приносить подвійну виплату.",
            { gold: 35 },
          ),
          out(
            1,
            "A strong gust of wind throws his shot. You lose.",
            "Сильний порив вітру збиває його постріл. Ти програєш.",
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both(
          "Watch from the crowd and learn",
          "Спостерігати з натовпу й вчитися",
        ),
        outcomes: [
          out(
            3,
            "You notice a trick and make it your own.",
            "Ти помічаєш прийом і робиш його своїм.",
            { card: "own" },
          ),
          out(
            2,
            "Bets are flying, and you pocket a few coins.",
            "Ставки летять, і ти підхоплюєш кілька монет.",
            { gold: 15 },
          ),
        ],
      },
    ],
  },
  {
    id: "jekyll",
    icon: "candleFlame",
    tint: "#6fae5a",
    weight: 1,
    title: both("A flask of green liquid", "Колба зі смарагдовою рідиною"),
    text: both(
      "In a dim laboratory a flask bubbles on its own. A note: the doctor accepts no responsibility for his other self.",
      "У тьмяній лабораторії сама собою булькає колба. Записка: лікар не відповідає за свою другу особистість.",
    ),
    choices: [
      {
        icon: "waterDrop",
        label: both("Drink it", "Випити"),
        outcomes: [
          out(
            2,
            "Strength surges through you. Something savage settles into your deck.",
            "Тебе пронизує сила. Щось дике оселяється у твоїй колоді.",
            { card: "any" },
          ),
          out(
            2,
            "You wake up in an alley with an empty purse.",
            "Ти прокидаєшся в провулку з порожнім гаманцем.",
            { gold: -30 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Study the notes", "Вивчити записи"),
        outcomes: [
          out(
            2,
            "The notes are brilliant. You adapt a method of your own.",
            "Записи геніальні. Ти адаптуєш власний метод.",
            { card: "own" },
          ),
          out(
            1,
            "A colleague of the doctor pays you for the research.",
            "Колега лікаря платить тобі за дослідження.",
            { gold: 30 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell the flask", "Продати колбу"),
        outcomes: [
          out(
            3,
            "A collector pays well for it.",
            "Колекціонер добре платить.",
            { gold: 25 },
          ),
          out(
            1,
            "The buyer pays only half, then vanishes.",
            "Покупець платить лише половину й зникає.",
            { gold: 5 },
          ),
        ],
      },
    ],
  },
  {
    id: "dracula",
    icon: "castle",
    tint: "#a3253a",
    weight: 1,
    title: both("An invitation from the castle", "Запрошення із замку"),
    text: both(
      "A black carriage waits at the crossroads. The invitation bears a count's seal, and the horses do not breathe.",
      "На роздоріжжі чекає чорна карета. На запрошенні печатка графа, а коні не дихають.",
    ),
    choices: [
      {
        icon: "castle",
        label: both("Dine with the Count", "Повечеряти з графом"),
        outcomes: [
          out(
            2,
            "He is a gracious host. After dinner he teaches you a move from his ancient repertoire.",
            "Він люб'язний господар. Після вечері він навчає тебе прийому зі свого давнього репертуару.",
            { card: "any" },
          ),
          out(
            2,
            "The meal is fine, but the bill is paid in blood and coin.",
            "Вечеря чудова, але рахунок оплачується кров'ю та монетами.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Raid the crypt", "Обшукати склеп"),
        outcomes: [
          out(
            2,
            "Old tombs hold old riches.",
            "Старі гробниці ховають старі скарби.",
            { gold: 50 },
          ),
          out(
            1,
            "The crypt wakes. You flee and drop half your coins.",
            "Склеп прокидається. Ти тікаєш і губиш половину монет.",
            { gold: -30 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Haggle for a gift", "Поторгуватися за подарунок"),
        outcomes: [
          out(
            2,
            "The Count parts with a heavy purse.",
            "Граф розлучається з важким гаманцем.",
            { gold: 30 },
          ),
          out(
            2,
            "He lets you choose which of his old lessons to learn.",
            "Він дозволяє тобі вибрати, якого зі своїх старих уроків навчитися.",
            { card: "any" },
          ),
          out(
            1,
            "His mood sours, and he takes a sip of you.",
            "Його настрій псується, і він бере в тебе ковток.",
            { health: -2 },
          ),
        ],
      },
    ],
  },
  {
    id: "alice",
    icon: "uncertainty",
    tint: "#e07bb5",
    weight: 1,
    title: both("The grinning cat", "Усміхнений кіт"),
    text: both(
      "A grin hangs in the air above a branch. The cat purrs: answer my riddle, or don't, it makes no difference to me.",
      "Усмішка висить у повітрі над гілкою. Кіт муркоче: відповідай на загадку або ні, мені байдуже.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Answer the riddle", "Відповісти на загадку"),
        outcomes: [
          out(
            2,
            "Correct, or so he claims. As a reward he teaches you a trick that works only on Tuesdays.",
            "Правильно, принаймні так він каже. У нагороду він навчає тебе прийому, який працює лише по вівторках.",
            { card: "any" },
          ),
          out(
            2,
            "Wrong, but he is amused and drops a few coins.",
            "Неправильно, але його це розважає, і він скидає кілька монет.",
            { gold: 20 },
          ),
          out(
            1,
            "The cat vanishes, leaving only the smile and a coin in your palm.",
            "Кіт зникає, залишивши тільки усмішку й монету в твоїй долоні.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Ask for directions", "Спитати дорогу"),
        outcomes: [
          out(
            1,
            "He points every way at once. You get lost and pay a guide.",
            "Він показує одразу в усі боки. Ти блукаєш і платиш провідникові.",
            { gold: -10 },
          ),
          out(
            1,
            "He points up, and you spend the afternoon climbing and learning how to move among branches.",
            "Він показує вгору, і ти проводиш день, лазячи й навчаючись рухатися поміж гілок.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "ninjaMask",
        label: both("Play a trick on the cat", "Підстроїти коту пастку"),
        outcomes: [
          out(
            2,
            "The cat laughs, and a coin falls from the air.",
            "Кіт сміється, і з повітря падає монета.",
            { gold: 25 },
          ),
          out(
            1,
            "He vanishes, and his voice from the branches explains a trick as the grin fades.",
            "Він зникає, а його голос із гілок пояснює прийом, поки зникає усмішка.",
            { card: "any" },
          ),
          out(
            1,
            "The cat is offended and your purse is lighter.",
            "Кіт ображений, а гаманець полегшав.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "genie",
    icon: "candleFlame",
    tint: "#3bb5c9",
    weight: 1,
    title: both("The lamp in the sand", "Лампа в піску"),
    text: both(
      "A dented brass lamp pokes out of the dune. A bored voice sighs: three wishes, but read the fine print.",
      "З бархана стирчить побита мідна лампа. Знуджений голос зітхає: три бажання, але читай дрібний шрифт.",
    ),
    choices: [
      {
        icon: "twoCoins",
        label: both("Wish for riches", "Побажати багатства"),
        outcomes: [
          out(
            3,
            "Gold rains down. The spirit smirks: you didn't say whose.",
            "Золото сиплеться дощем. Дух пирхає: ти не уточнив, чиє.",
            { gold: 45 },
          ),
          out(
            1,
            "The spirit grants it literally: one gold coin.",
            "Дух виконує буквально: одна золота монета.",
            { gold: 1 },
          ),
        ],
      },
      {
        icon: "cardRandom",
        label: both("Wish for knowledge", "Побажати знань"),
        outcomes: [
          out(
            3,
            "A technique unfolds in your mind, complete and clear.",
            "Прийом розгортається в голові повністю й чітко.",
            { card: "any" },
          ),
          out(
            1,
            "You learn everything about the lamp, and a forgotten lesson comes with it.",
            "Ти дізнаєшся про лампу все, а разом із цим згадуєш давній урок.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Wish for more wishes", "Побажати більше бажань"),
        outcomes: [
          out(
            1,
            "The spirit sighs and teaches you a trick just to get you to stop talking.",
            "Дух зітхає й навчає тебе прийому, аби ти нарешті замовк.",
            { card: "any" },
          ),
          out(
            2,
            "He vanishes into the lamp, taking a tip from your purse.",
            "Він зникає в лампі, прихопивши чайові з твого гаманця.",
            { gold: -15 },
          ),
        ],
      },
    ],
  },
  {
    id: "loki",
    icon: "ghost",
    tint: "#2e9d62",
    weight: 1,
    title: both("A trickster's offer", "Пропозиція трикстера"),
    text: both(
      "A stranger with a green smile sits on your road. A small wager, he says, nothing you cannot afford to lose.",
      "На твоїй дорозі сидить незнайомець із зеленою усмішкою. Невелика ставка, каже він, нічого такого, чого ти не можеш втратити.",
    ),
    choices: [
      {
        icon: "scales",
        label: both("Accept the wager", "Прийняти парі"),
        cost: 20,
        outcomes: [
          out(
            1,
            "For once, the god of lies keeps his word. Double your stake.",
            "Цього разу бог брехні тримає слово. Подвійна ставка.",
            { gold: 60 },
          ),
          out(
            1,
            "He wins and pockets your coins with a bow.",
            "Він виграє й ховає твої монети з уклоном.",
          ),
          out(
            1,
            "He wins, but pays the stake in a trick he borrowed from someone else.",
            "Він виграє, але платить ставку прийомом, позиченим у когось іншого.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "ninjaMask",
        label: both("Outwit him", "Перехитрити його"),
        outcomes: [
          out(
            1,
            "You spot the trick first. He applauds and shows you how he would have done it better.",
            "Ти помічаєш фокус першим. Він аплодує й показує, як би зробив це краще.",
            { card: "own" },
          ),
          out(
            2,
            "He was one step ahead and your purse is lighter.",
            "Він випередив тебе на крок, і гаманець полегшав.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Trade favors", "Обмінятися послугами"),
        outcomes: [
          out(
            2,
            "He owes you one and pays the debt with a lesson.",
            "Він винен тобі й розраховується уроком.",
            { card: "any" },
          ),
          out(
            2,
            "He pays in coins, with a wink.",
            "Він платить монетами, підморгуючи.",
            { gold: 20 },
          ),
        ],
      },
    ],
  },
  {
    id: "raptors",
    icon: "skullCrossedBones",
    tint: "#d98a2b",
    weight: 1,
    title: both("Rustling in the ferns", "Шерех у папороті"),
    text: both(
      "The ferns tremble. A pack of raptors tracks you in silence, closing the circle.",
      "Папороть тремтить. Зграя раптор мовчки йде по твоїх слідах і стискає коло.",
    ),
    choices: [
      {
        icon: "bread",
        label: both("Throw them your rations", "Кинути їм припаси"),
        cost: 10,
        outcomes: [
          out(
            3,
            "They squabble over the meat. You slip away unhurt.",
            "Вони сваряться за м'ясо. Ти непомітно втікаєш неушкодженим.",
          ),
          out(
            1,
            "You watch them work as a pack for a long time. One of their tactics is worth copying.",
            "Ти довго спостерігаєш, як вони діють зграєю. Одну з їхніх тактик варто перейняти.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Drive them off with fire", "Прогнати вогнем"),
        outcomes: [
          out(
            2,
            "The torch holds them back. You find their stash.",
            "Смолоскип стримує їх. Ти знаходиш їхній сховок.",
            { gold: 40 },
          ),
          out(
            2,
            "They circle and strike. You escape but lose coins.",
            "Вони кружляють і б'ють. Ти втікаєш, але губиш монети.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Climb a tree and wait", "Залізти на дерево й перечекати"),
        outcomes: [
          out(
            2,
            "They lose interest, and you find coins in the bark.",
            "Вони втрачають інтерес, а в корі ти знаходиш монети.",
            { gold: 15 },
          ),
          out(1, "A branch cracks under you.", "Гілка тріскає під тобою.", {
            health: -2,
          }),
          out(
            1,
            "You study the tracks in the leaves and learn how the pack ambushes its prey.",
            "Ти вивчаєш сліди в листі й дізнаєшся, як зграя влаштовує засідку.",
            { card: "any" },
          ),
        ],
      },
    ],
  },
  {
    id: "medusa",
    icon: "skullStaff",
    tint: "#6c8a55",
    weight: 1,
    title: both("The garden of statues", "Сад статуй"),
    text: both(
      "A courtyard full of stone warriors, each frozen mid-scream. Something hisses overhead.",
      "Подвір'я, повне кам'яних воїнів, кожен завмер на крику. Угорі щось шипить.",
    ),
    choices: [
      {
        icon: "robberHand",
        label: both("Loot the statues", "Обшукати статуї"),
        outcomes: [
          out(
            2,
            "Stone warriors still carry their purses.",
            "Кам'яні воїни досі носять свої гаманці.",
            { gold: 50 },
          ),
          out(
            2,
            "A hiss! You shut your eyes and flee, dropping coins.",
            "Сичання! Ти заплющуєш очі й тікаєш, розсипаючи монети.",
            { gold: -30 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both(
          "Use a polished shield as a mirror",
          "Скористатися щитом як дзеркалом",
        ),
        outcomes: [
          out(
            2,
            "You watch her in the reflection and learn how she moves.",
            "Ти стежиш за нею в відблиску й вчишся її рухам.",
            { card: "any" },
          ),
          out(
            1,
            "The shield is too dull. You back out, scraped by falling stone.",
            "Щит надто тьмяний. Ти відступаєш, зачепивши камінь, що падає.",
            { health: -2 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Offer her a gift", "Піднести їй дарунок"),
        cost: 15,
        outcomes: [
          out(
            3,
            "She accepts and returns the favor with a lesson in avoiding her gaze.",
            "Вона приймає й віддячує уроком, як уникати її погляду.",
            { card: "any" },
          ),
          out(
            1,
            "She sneers and scratches you in passing.",
            "Вона кривиться й дряпає тебе на ходу.",
            { health: -2 },
          ),
        ],
      },
    ],
  },
  {
    id: "wakanda",
    icon: "key",
    tint: "#7b5cc4",
    weight: 1,
    title: both("A shard of vibranium", "Уламок вібраніуму"),
    text: both(
      "A quiet trader unwraps a cloth: a shard of metal that hums softly and swallows the light.",
      "Мовчазний торговець розгортає тканину: уламок металу, що тихо гуде й поглинає світло.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Buy the shard", "Купити уламок"),
        cost: 30,
        outcomes: [
          out(
            3,
            "A smith turns it into something remarkable for your deck.",
            "Коваль перетворює його на дещо чудове для твоєї колоди.",
            { card: "any" },
          ),
          out(
            1,
            "A fake. The trader is already gone.",
            "Підробка. Торговця вже немає.",
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Trade a story for it", "Обміняти на історію"),
        outcomes: [
          out(
            2,
            "He loves your tale and pays for it in silver.",
            "Йому подобається твоя оповідь, і він платить за неї сріблом.",
            { gold: 25 },
          ),
          out(
            2,
            "He listens, nods, and pays you a few coins for the tale.",
            "Він вислуховує, киває й платить кілька монет за історію.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "scales",
        label: both(
          "Haggle for a smaller piece",
          "Поторгуватися за менший шматок",
        ),
        cost: 10,
        outcomes: [
          out(
            2,
            "A smaller piece, but it still hums. A smith shows you how to work with it.",
            "Менший шматок, але теж гуде. Коваль показує, як із ним працювати.",
            { card: "any" },
          ),
          out(
            2,
            "He sells you scrap that fetches coins.",
            "Він продає тобі уламки, які можна збути.",
            { gold: 20 },
          ),
        ],
      },
    ],
  },
  {
    id: "strange",
    icon: "boltSpellCast",
    tint: "#d07a2b",
    weight: 1,
    title: both("The mirror dimension", "Дзеркальний вимір"),
    text: both(
      "The street folds like a paper fan. For a moment you see every path at once.",
      "Вулиця складається, наче паперове віяло. На мить ти бачиш усі шляхи одразу.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Step inside", "Увійти"),
        outcomes: [
          out(
            2,
            "You glimpse a better version of your own deck.",
            "Ти бачиш кращу версію власної колоди.",
            { card: "own" },
          ),
          out(
            2,
            "You step out knowing a move you could not have learned yesterday.",
            "Ти виходиш, знаючи прийом, якого вчора ще не міг опанувати.",
            { card: "any" },
          ),
          out(
            1,
            "Time folds back. You are minus a few coins.",
            "Час згортається назад. Ти лишаєшся без кількох монет.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both(
          "Sell a glimpse of the future",
          "Продати проблиск майбутнього",
        ),
        outcomes: [
          out(
            1,
            "A nervous merchant pays well for tomorrow's prices.",
            "Знервований купець добре платить за завтрашні ціни.",
            { gold: 35 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Look for a way out", "Шукати вихід"),
        outcomes: [
          out(
            2,
            "You find a path and a few coins on it.",
            "Ти знаходиш шлях і кілька монет на ньому.",
            { gold: 20 },
          ),
          out(
            2,
            "The path leads you to a forgotten teacher, who passes on what little he remembers.",
            "Шлях виводить тебе до забутого вчителя, який передає тобі те небагато, що пам'ятає.",
            { card: "any" },
          ),
          out(
            1,
            "You lose your way for a while.",
            "Ти на деякий час губишся.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "mead",
    icon: "bread",
    tint: "#c9852b",
    weight: 1,
    title: both("The mead hall", "Медова зала"),
    text: both(
      "Torches roar in a long timber hall. A huge man bellows over the din that he welcomes anyone brave, or thirsty.",
      "У довгій дерев'яній залі ревуть смолоскипи. Велетень перекрикує гамір: він радий кожному, хто сміливий чи спраглий.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Arm-wrestle the giant", "Поборотися на руках із велетнем"),
        outcomes: [
          out(
            1,
            "Impossible, but he is a good sport. A reward follows.",
            "Неможливо, та він добрий суперник. Слідує нагорода.",
            { gold: 45 },
          ),
          out(
            3,
            "He wins in a blink. The hall cheers, and you buy the round.",
            "Він перемагає миттю. Зала вітає, а ти купуєш чарку для всіх.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Feast with the warriors", "Бенкетувати з воїнами"),
        cost: 10,
        outcomes: [
          out(
            3,
            "Between toasts, an old warrior shows you a move.",
            "Поміж тостами старий воїн показує тобі прийом.",
            { card: "any" },
          ),
          out(
            1,
            "You wake up with no memory and a fine hangover.",
            "Ти прокидаєшся без спогадів і з чудовим похміллям.",
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Join the singing", "Приєднатися до співу"),
        outcomes: [
          out(
            3,
            "The hall tips you for the song.",
            "Зала дякує тобі за пісню монетами.",
            { gold: 20 },
          ),
          out(
            1,
            "A warrior shares his favorite move and makes you swear to use it well.",
            "Воїн ділиться улюбленим прийомом і змушує тебе присягнути, що ти використаєш його з розумом.",
            { card: "any" },
          ),
        ],
      },
    ],
  },
  {
    id: "invisible",
    icon: "ghost",
    tint: "#8fa3b8",
    weight: 1,
    title: both("Footprints in the mud", "Сліди в багнюці"),
    text: both(
      "Footprints appear in the mud one by one, and nobody is making them. Someone is very much here.",
      "У багнюці по одному з'являються сліди, і ніхто їх не лишає. Хтось тут таки є.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both(
          "Throw flour and expose him",
          "Кинути борошно й викрити його",
        ),
        outcomes: [
          out(
            2,
            "A white outline gasps and drops his stolen purse.",
            "Біла постать охає й випускає вкрадений гаманець.",
            { gold: 45 },
          ),
          out(
            2,
            "He bolts, sneezing, and your pockets are lighter by the time you look.",
            "Він тікає, чхаючи, а твої кишені вже легші, коли ти оглядаєшся.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Offer him a deal", "Запропонувати угоду"),
        cost: 20,
        outcomes: [
          out(
            3,
            "A voice from nowhere whispers a trick of vanishing.",
            "Голос нізвідки шепоче прийом зникання.",
            { card: "any" },
          ),
          out(
            1,
            "The voice takes your coin and says nothing more.",
            "Голос бере монету й більше нічого не каже.",
          ),
        ],
      },
      {
        icon: "ninjaMask",
        label: both("Follow the footprints", "Піти за слідами"),
        outcomes: [
          out(
            2,
            "They lead to a cellar stuffed with loot.",
            "Вони ведуть до погреба, повного здобичі.",
            { gold: 55 },
          ),
          out(
            1,
            "They lead in circles, then he laughs right behind you.",
            "Вони водять колами, а потім він сміється прямо за твоєю спиною.",
            { gold: -25 },
          ),
          out(
            1,
            "They end at a notebook of strange formulas.",
            "Вони закінчуються біля зошита з дивними формулами.",
            { card: "own" },
          ),
        ],
      },
    ],
  },
  {
    id: "hamlet",
    icon: "skullStaff",
    tint: "#5a5f86",
    weight: 1,
    title: both("To be, or not to be", "Бути чи не бути"),
    text: both(
      "A pale youth stands in a graveyard, speaking to a skull as to an old friend. Two courtiers behind him agree with everything.",
      "Блідий юнак стоїть на цвинтарі й розмовляє з черепом, наче зі старим другом. Двоє придворних позаду з усім погоджуються.",
    ),
    choices: [
      {
        icon: "crowbar",
        label: both("Dig a grave for him", "Допомогти могильникам"),
        outcomes: [
          out(
            3,
            "The gravedigger pays you for a day of honest work.",
            "Могильник платить тобі за день чесної праці.",
            { gold: 35 },
          ),
          out(
            1,
            "You turn up a buried purse. The skull would not mind.",
            "Ти відкопуєш закопаний гаманець. Череп не заперечив би.",
            { gold: 60 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Perform his play", "Зіграти в його виставі"),
        cost: 10,
        outcomes: [
          out(
            2,
            "The play catches the conscience of the court. The youth rewards you.",
            "Вистава зачіпає сумління двору. Юнак винагороджує тебе.",
            { card: "any" },
          ),
          out(
            2,
            "The audience boos you off the stage and demands coin back.",
            "Глядачі освистують тебе й вимагають гроші назад.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Answer his question", "Відповісти на його питання"),
        remove: true,
        gold: 15,
        text: both(
          "You say: not to be, at least not what you were. A burden slips away and he tips you for it.",
          "Ти кажеш: не бути, принаймні тим, ким був. Тягар спадає, і він дає тобі на чай.",
        ),
      },
      {
        icon: "swordman",
        label: both(
          "Draw steel on the courtiers",
          "Оголити меч проти придворних",
        ),
        outcomes: [
          out(
            2,
            "They scatter and leave their purses in the dust.",
            "Вони розбігаються, лишаючи гаманці в пилюці.",
            { gold: 40 },
          ),
          out(
            1,
            "The youth calls it madness. Method in it, though, and you learn a lesson.",
            "Юнак називає це божевіллям. Хоч і системним, і ти вивчаєш урок.",
            { card: "any" },
          ),
        ],
      },
    ],
  },
  {
    id: "raptors-nest",
    icon: "hornedSkull",
    tint: "#b8863a",
    weight: 1,
    title: both("The abandoned nest", "Покинуте гніздо"),
    text: both(
      "A nest of leaf and bone among the roots, a few speckled eggs still warm. The pack is out hunting, but not for long.",
      "Гніздо з листя й кісток серед коріння, кілька рябих яєць ще теплі. Зграя на полюванні, але ненадовго.",
    ),
    choices: [
      {
        icon: "robberHand",
        label: both("Steal an egg", "Поцупити яйце"),
        outcomes: [
          out(
            2,
            "A collector pays a fortune for it.",
            "Колекціонер платить за нього цілий статок.",
            { gold: 80 },
          ),
          out(
            2,
            "The pack returns while you are running. You drop your purse.",
            "Зграя повертається, поки ти біжиш. Ти губиш гаманець.",
            { gold: -35 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both(
          "Study their hunting trail",
          "Вивчити їхній мисливський слід",
        ),
        outcomes: [
          out(
            3,
            "Coordinated, patient, merciless. You learn from it.",
            "Злагоджено, терпляче, нещадно. Ти вчишся в них.",
            { card: "any" },
          ),
          out(
            1,
            "Among old bones you find something shiny.",
            "Серед старих кісток ти знаходиш щось блискуче.",
            { gold: 20 },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Set a trap and wait", "Поставити пастку й чекати"),
        cost: 15,
        outcomes: [
          out(
            2,
            "Two raptors fall in. Their hide is worth a lot.",
            "Двоє раптори потрапляють у пастку. Їхня шкура коштує чимало.",
            { gold: 70 },
          ),
          out(
            1,
            "They sniff the trap and wait for you instead.",
            "Вони винюхують пастку й натомість чекають на тебе.",
            { gold: -20 },
          ),
        ],
      },
    ],
  },
  {
    id: "msmarvel",
    icon: "muscleUp",
    tint: "#d6453b",
    weight: 1,
    title: both("The runaway cart", "Віз, що втік"),
    text: both(
      "A cart of barrels careers down the hill toward the market. A girl in a battered scarf is already sprinting after it.",
      "Віз із бочками мчить із пагорба до ринку. Дівчина в пошарпаній хустці вже біжить навздогін.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both(
          "Stretch out and grab the reins",
          "Дотягнутися й схопити віжки",
        ),
        outcomes: [
          out(
            3,
            "The market cheers and the merchants tip generously.",
            "Ринок аплодує, а купці щедро дякують.",
            { gold: 50 },
          ),
          out(
            1,
            "You catch it, but a barrel breaks and you pay the damage.",
            "Ти зупиняєш віз, але бочка трощиться, і ти платиш за збитки.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Help her steer", "Допомогти їй правити возом"),
        outcomes: [
          out(
            1,
            "Together you save the day. She shows you a trick.",
            "Разом ви рятуєте всіх. Вона показує тобі прийом.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "coinsPile",
        label: both("Loot the spilled cargo", "Зібрати розсипаний вантаж"),
        outcomes: [
          out(
            2,
            "Spilled goods and nobody watching.",
            "Розсипаний крам, і ніхто не дивиться.",
            { gold: 35 },
          ),
          out(
            1,
            "She sees you and turns very large indeed.",
            "Вона помічає тебе й стає дуже великою.",
            { gold: -25 },
          ),
        ],
      },
    ],
  },
  {
    id: "spiderman",
    icon: "uncertainty",
    tint: "#c4383f",
    weight: 1,
    title: both("Threads between rooftops", "Павутиння між дахами"),
    text: both(
      "Sticky threads stretch between two rooftops, a purse dangling in the middle. Somewhere above, someone chuckles and cracks a joke.",
      "Між двома дахами натягнуто липкі нитки, посередині теліпається гаманець. Десь угорі хтось хихоче й жартує.",
    ),
    choices: [
      {
        icon: "crowbar",
        label: both("Climb up and take it", "Видертися й забрати"),
        outcomes: [
          out(
            2,
            "You balance across and snatch the purse.",
            "Ти балансуєш і вихоплюєш гаманець.",
            { gold: 45 },
          ),
          out(
            2,
            "Your sense tingles too late. You fall into a haystack, poorer.",
            "Чуття спрацьовує запізно. Ти падаєш у сіно, бідніший.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Bet on a dare", "Закластися на сміливість"),
        cost: 15,
        outcomes: [
          out(
            2,
            "He swings by and pays you for the win.",
            "Він пролітає повз і платить за твою перемогу.",
            { gold: 50 },
          ),
          out(
            1,
            "He lets you pick a move from his bag of tricks.",
            "Він дає тобі обрати прийом зі своєї скарбнички.",
            { card: "any" },
          ),
          out(1, "Wall-crawling beats you.", "Лазіння стінами перемагає тебе."),
        ],
      },
      {
        icon: "shakingHands",
        label: both(
          "Talk to the masked figure",
          "Заговорити з постаттю в масці",
        ),
        outcomes: [
          out(
            2,
            "He tosses you a coin and a joke.",
            "Він кидає тобі монету й жарт.",
            { gold: 20 },
          ),
          out(
            2,
            "For a good chat he shows you a move he has been practicing all week.",
            "За гарну розмову він показує тобі прийом, який відточував увесь тиждень.",
            { card: "any" },
          ),
          out(1, "The joke is on you.", "Жарт виявляється про тебе.", {
            gold: -10,
          }),
        ],
      },
    ],
  },
  {
    id: "tomoe",
    icon: "swordman",
    tint: "#b34a5c",
    weight: 1,
    title: both("The bridge duel", "Двобій на мосту"),
    text: both(
      "A woman in ornate armor stands motionless on a narrow bridge. Nobody crosses without a duel, she says.",
      "Жінка в оздобленій броні нерухомо стоїть на вузькому мосту. Без двобою тут ніхто не проходить, каже вона.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Accept the duel", "Прийняти двобій"),
        outcomes: [
          out(
            2,
            "You hold your own. She bows and teaches you the move that almost beat you.",
            "Ти тримаєшся гідно. Вона вклоняється й навчає тебе прийому, що ледь не переміг тебе.",
            { card: "any" },
          ),
          out(
            2,
            "She wins in three strokes and takes a toll.",
            "Вона перемагає трьома ударами й бере мито.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Pay the toll", "Заплатити мито"),
        cost: 20,
        outcomes: [
          out(
            1,
            "She respects an honest traveler and lets you pass.",
            "Вона шанує чесних мандрівників і пропускає тебе.",
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Meditate on the bridge", "Помедитувати на мосту"),
        remove: true,
        gold: 0,
        text: both(
          "Stillness wins where force fails. You let go of something unnecessary.",
          "Спокій перемагає там, де безсила сила. Ти відпускаєш щось зайве.",
        ),
      },
    ],
  },
  {
    id: "soldier",
    icon: "padlock",
    tint: "#6b7b8c",
    weight: 1,
    title: both("The frozen vault", "Крижане сховище"),
    text: both(
      "A cryo vault sits half-buried in snow, its glass cracked. A man stares at you as if trying to remember who you are.",
      "Напівзасипана снігом кріокамера з тріснутим склом. Чоловік дивиться на тебе так, ніби намагається згадати, хто ти.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Offer him a hand", "Простягнути йому руку"),
        outcomes: [
          out(
            2,
            "He remembers a lesson and passes it on.",
            "Він згадує урок і передає його тобі.",
            { card: "any" },
          ),
          out(
            2,
            "He remembers the wrong thing and your purse takes the blow.",
            "Він згадує не те, і гаманець приймає удар.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "lockpicks",
        label: both("Crack open the vault", "Зламати сховище"),
        outcomes: [
          out(
            3,
            "Old Soviet coins, worth a surprising amount.",
            "Старі радянські монети, що коштують на диво багато.",
            { gold: 50 },
          ),
          out(
            1,
            "Only ice and dust, and a frozen coin.",
            "Лише лід і пил, та ще крижана монета.",
            { gold: 10 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Help him forget", "Допомогти йому забути"),
        remove: true,
        gold: 20,
        text: both(
          "Some memories are better lost. He pays you for the kindness.",
          "Деякі спогади краще забути. Він платить тобі за доброту.",
        ),
      },
    ],
  },
  {
    id: "jill",
    icon: "crystalBall",
    tint: "#9b6bc4",
    weight: 1,
    title: both("The doctor's clinic", "Клініка доктора"),
    text: both(
      "A small clinic smells of tinctures and old books. A calm doctor sets a swinging pendulum between you. 'Look closely,' she says.",
      "Маленька клініка пахне настоянками й старими книжками. Спокійна лікарка ставить між вами маятник, що гойдається. «Дивись уважно», — каже вона.",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Submit to hypnosis", "Піддатися гіпнозу"),
        outcomes: [
          out(
            2,
            "You remember a forgotten technique.",
            "Ти згадуєш забутий прийом.",
            { card: "own" },
          ),
          out(
            2,
            "You wake up wondering where your money went.",
            "Ти прокидаєшся й дивуєшся, куди поділися гроші.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Buy a tonic", "Купити тонік"),
        cost: 25,
        outcomes: [
          out(
            2,
            "The tonic works wonders. She adds a free lesson.",
            "Тонік творить дива. Вона додає безкоштовний урок.",
            { card: "any" },
          ),
          out(
            1,
            "It tastes terrible and does nothing.",
            "Смак жахливий, а користі жодної.",
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Browse her notes", "Погортати її нотатки"),
        pick: 2,
      },
    ],
  },
  {
    id: "wyatt",
    icon: "rollingDices",
    tint: "#b0823a",
    weight: 1,
    title: both("High noon", "Опівдні"),
    text: both(
      "The town is empty at noon, save a lawman at a rail and a stranger at the far end of the street. The lawman tips his hat to you.",
      "О полудні містечко порожнє, лише шериф при балюстраді й незнайомець наприкінці вулиці. Шериф вітає тебе, торкнувшись капелюха.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Stand with the marshal", "Стати поруч із шерифом"),
        outcomes: [
          out(
            3,
            "The outlaw backs down. The marshal shares the bounty.",
            "Вигнанець відступає. Шериф ділиться нагородою.",
            { gold: 50 },
          ),
          out(
            1,
            "Shots ring out and you duck behind a barrel. Watching the gunmen, you pick up how to use cover.",
            "Лунають постріли, і ти ховаєшся за бочку. Спостерігаючи за стрільцями, ти вчишся використовувати укриття.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Bet on the outlaw", "Поставити на розбійника"),
        cost: 20,
        outcomes: [
          out(
            1,
            "Against all odds, he draws first. The saloon pays you.",
            "Всупереч шансам, він стріляє першим. Салун платить тобі.",
            { gold: 90 },
          ),
          out(
            3,
            "The lawman is faster. You lose the bet.",
            "Шериф швидший. Ставка програна.",
          ),
        ],
      },
      {
        icon: "robberMask",
        label: both("Raid the empty saloon", "Обшукати порожній салун"),
        outcomes: [
          out(
            2,
            "The till is open and the bartender is gone.",
            "Каса відчинена, бармена немає.",
            { gold: 40 },
          ),
          out(
            1,
            "The marshal catches you with a hand in the till.",
            "Шериф ловить тебе з рукою в касі.",
            { gold: -30 },
          ),
        ],
      },
    ],
  },
  {
    id: "venom",
    icon: "hornedSkull",
    tint: "#3a8f5a",
    weight: 1,
    title: both("A whispering shadow", "Шепіт у тіні"),
    text: both(
      "A soldier crouches in an alley, arguing with his own shadow. 'Quiet,' he mutters. 'It likes you.'",
      "У завулку присів солдат і сперечається зі своєю тінню. «Тихо, — бурмоче він. — Ти йому сподобався».",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both(
          "Let it bond with you",
          "Дозволити йому з'єднатися з тобою",
        ),
        outcomes: [
          out(
            2,
            "A hungry power fills you and, for a moment, shows you how to use it.",
            "Голодна сила наповнює тебе й на мить показує, як нею скористатися.",
            { card: "any" },
          ),
          out(
            2,
            "It takes more than it gives. Your purse is lighter.",
            "Воно бере більше, ніж дає. Гаманець легшає.",
            { gold: -30 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Make it feed on your doubts",
          "Дати йому поживитися сумнівами",
        ),
        remove: true,
        gold: 0,
        text: both(
          "The shadow devours a burden and goes quiet.",
          "Тінь пожирає тягар і затихає.",
        ),
      },
      {
        icon: "coins",
        label: both("Sell him supplies", "Продати йому припаси"),
        outcomes: [
          out(
            3,
            "He pays double. The symbiote loves chocolate.",
            "Він платить удвічі. Симбіот обожнює шоколад.",
            { gold: 35 },
          ),
          out(
            1,
            "He forgets to pay, and the shadow growls. You leave some supplies behind.",
            "Він забуває заплатити, і тінь гарчить. Ти залишаєш частину припасів.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "spiderman_snapshot",
    icon: "laurels",
    tint: "#c4383f",
    weight: 1,
    title: both("Photo for the front page", "Фото на першу шпальту"),
    text: both(
      "A masked man drops down in front of you, swinging a camera. 'Perfect timing! Stand still, my editor pays a fortune for fresh legends!'",
      "Перед тобою спускається чоловік у масці, розгойдуючи камеру. «Саме вчасно! Не ворушись, мій редактор платить купу грошей за свіжих легенд!»",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both(
          "Strike a heroic pose for the shot",
          "Прийняти героїчну позу для знімка",
        ),
        outcomes: [
          out(
            2,
            "The shot turns out epic. The editor prints it on the front page, and you get a generous cut.",
            "Знімок виходить епічним. Редактор друкує його на першій шпальті, і ти отримуєш щедру частку.",
            { gold: 60 },
          ),
          out(
            1,
            "A sudden explosion ruins the frame, and your pose looks ridiculous. You leave empty-handed, fuming.",
            "Раптовий вибух псує кадр, а твоя поза виглядає безглуздо. Ти йдеш ні з чим і лютуєш.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both(
          "Ask for a selfie together (learn acrobatics)",
          "Зробити спільне селфі (навчишся акробатики)",
        ),
        cost: 15,
        outcomes: [
          out(
            2,
            "While dangling from a web, he teaches you a slick combat trick. You add a maneuver to your hand.",
            "Поки ви висите на павутині, він вчить тебе спритному бойовому прийому. Ти додаєш маневр у руку.",
            { card: "any" },
          ),
          out(
            1,
            "You slip from the ledge during the shot and crash hard. That hurt!",
            "Ти зриваєшся з карнизу під час зйомки і боляче падеш. Це було боляче!",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Offer an exclusive interview about your scars",
          "Запропонувати ексклюзивне інтерв'ю про свої шрами",
        ),
        remove: true,
        gold: 10,
        text: both(
          "You tell him a grim story of your past battles. He listens, stops joking for a moment, and shares a rare card from his stash.",
          "Ти розповідаєш йому похмуру історію твоїх минулих битв. Він слухає, на мить перестає жартувати і віддає рідкісну карту зі своєї схованки.",
        ),
      },
      {
        icon: "coins",
        label: both(
          "Demand payment upfront for the photoshoot",
          "Вимагати плату наперед за зйомку",
        ),
        outcomes: [
          out(
            1,
            "He laughs, tosses a heavy coin pouch, and snaps a quick shot before swinging away.",
            "Він сміється, кидає важкий гаманець з монетами і робить швидкий кадр, перш ніж злетіти геть.",
            { gold: 45 },
          ),
          out(
            2,
            "He calls you a diva, refuses to pay, and webs your boots to the pavement. You waste precious time freeing yourself.",
            "Він називає тебе дівою, відмовляється платити і приліплює твої черевики до асфальту. Ти втрачаєш дорогоцінний час, вивільняючись.",
            { health: -3 },
          ),
        ],
      },
    ],
  },

  {
    id: "invisible_tavern_cards",
    icon: "rollingDices",
    tint: "#8fa3b8",
    weight: 1,
    title: both("Cheater at the table", "Шулер за столом"),
    text: both(
      "High-stakes cards in a smoky tavern, a 100-gold pot, half of it yours. Hand after hand goes to your opponent, who reads every bluff. Cigar smoke curls around an empty space behind your shoulder: someone invisible is peeking at your hand.",
      "Гра на великі ставки в димній таверні, банк 100 золотих, половина твоя. Роздача за роздачею виграє суперник, що бачить кожен блеф. За твоїм плечем сигарний дим обвиває порожнє місце: хтось невидимий підглядає в твої карти.",
    ),
    choices: [
      {
        icon: "uncertainty",
        label: both(
          "Play blind and go all-in on a bluff",
          "Зіграти наосліп і піти ва-банк на блефі",
        ),
        outcomes: [
          out(
            2,
            "You swap your cards at the last second without looking. Your opponent trusts the ghost's false signal and loses the entire pot!",
            "Ти міняєш карти в останню секунду не дивлячись. Суперник вірить хибному знаку привида й програє весь банк!",
            { gold: 100 },
          ),
          out(
            1,
            "Your blind hand turns out to be worthless garbage. You lose your entire stake in the pot.",
            "Твоя карта наосліп виявляється повним сміттям. Ти втрачаєш усю свою частку банку.",
            { gold: -50 },
          ),
        ],
      },
      {
        icon: "swordman",
        label: both(
          "Flip the table and strike into thin air behind you",
          "Перекинути стіл і вдарити в порожнечу за спиною",
        ),
        outcomes: [
          out(
            2,
            "Your fist connects squarely with Griffin's jaw! In the ensuing brawl, you grab your stake back along with your rival's coin purse.",
            "Твій кулак точно знаходить щелепу Гріффіна! У бійці, що почалася, ти забираєш свою ставку й прихоплюєш гаманець суперника.",
            { gold: 65 },
          ),
          out(
            1,
            "You swing at empty air, the invisible man trips you, and the tavern bouncers throw you out bruised and lighter.",
            "Ти б'єш у повітря, невидимка підставляє підніжку, а викидайли таверни вишвирюють тебе на вулицю в синцях і без грошей.",
            { health: -3, gold: -35 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both(
          "Quietly bribe the 'ghost' mid-hand",
          "Непомітно перекупити «привида» під час роздачі",
        ),
        cost: 30,
        outcomes: [
          out(
            2,
            "An unseen hand pockets your coins. Moments later, a voice whispers your rival's hand and shares a dirty combat trick.",
            "Невидима рука забирає монети. За мить голос шепоче тобі комбінацію суперника й ділиться брудним бойовим прийомом.",
            { card: "any", gold: 80 },
          ),
          out(
            1,
            "Griffin takes your 30-gold bribe and still sells you out. You lose both the bribe and your entire 50-gold stake in the pot!",
            "Гріффін бере твій хабар у 30 монет, але все одно здає тебе. Ти втрачаєш і хабар, і всю свою ставку в 50 золотих!",
            { gold: -50 },
          ),
        ],
      },
      {
        icon: "ninjaMask",
        label: both(
          "Fold calmly and corner him outside",
          "Спокійно скинути карти й притиснути його на виході",
        ),
        outcomes: [
          out(
            1,
            "You forfeit your 50-gold stake to walk away cleanly, then pin Griffin to the alley wall outside. Terrified, he hands over a secret technique to save his skin.",
            "Ти віддаєш свою ставку в 50 золотих, щоб спокійно вийти з гри, а надворі притискаєш Гріффіна до стіни провулка. Наляканий, він віддає таємний прийом, аби врятувати шкуру.",
            { gold: -50, card: "any" },
          ),
        ],
      },
    ],
  },

  {
    id: "hamlet_poison_cup",
    icon: "waterDrop",
    tint: "#5a5f86",
    weight: 1,
    title: both("Poison in the cup", "Отрута в кубку"),
    text: both(
      "A pale youth swirls a silver goblet with a bitter smile. 'One cup is poisoned, the other is pure wine. Test your fate, or settle our dispute another way?'",
      "Блідий юнак із гіркою усмішкою крутить срібний кубок. «Одна чаша отруєна, друга — чисте вино. Випробуєш долю чи владнаємо суперечку інакше?»",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both(
          "Risk drinking from a cup for a mental jolt",
          "Ризикнути випити з кубка заради ментальної встряски",
        ),
        outcomes: [
          out(
            2,
            "It was pure, aged wine! The rich taste clears your mind and sharpens your tactical focus, adding a maneuver to your hand.",
            "Це було чисте витримане вино! Напій освіжає розум і загострює тактичний фокус, додаючи маневр у руку.",
            { card: "any" },
          ),
          out(
            1,
            "Bad luck. The drink burns your throat, leaving you sick and weak.",
            "Невдача. Напій обпалює горло, залишаючи тебе хворим і виснаженим.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both(
          "Pay the youth to avoid the deadly game",
          "Заплатити юнаку, щоб уникнути смертельної гри",
        ),
        cost: 20,
        outcomes: [
          out(
            1,
            "He laughs, tosses the cups aside, and casually walks you through a tactical lesson.",
            "Він сміється, відкидає кубки вбік і недбало розбирає з тобою тактичний урок.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Toast to the fallen and pour the wine out",
          "Запропонувати тост за павших і вилити вино в землю",
        ),
        remove: true,
        gold: 5,
        text: both(
          "You refuse the deadly game and pour the wine out as a tribute. The dark thoughts of betrayal leave your mind, and The youth nods in respect, leaving a small coin.",
          "Ти відмовляєшся від смертельної гри й виливаєш вино на землю на згадку про полеглих. Похмурі думки покидають твою голову, а юнак кидає монету на знак поваги.",
        ),
      },
      {
        icon: "crossedSwords",
        label: both(
          "Knock the goblet out of his hands",
          "Різко вибити кубок із його рук",
        ),
        outcomes: [
          out(
            2,
            "The youth blinks in surprise, then smiles bitterly. He respects your fierce independence and teaches you a rare move he kept for himself.",
            "Блідий юнак здивовано кліпає, а потім гірко посміхається. Він поважає твою зухвалість і навчає тебе рідкісного прийому, який беріг для себе.",
            { card: "any" },
          ),
          out(
            1,
            "He reacts instantly, deflecting your strike and grazing you with a hidden blade. 'Too impulsive,' he whispers.",
            "Він реагує миттєво, відбиваючи твій удар і дряпаючи прихованим лезом. «Занадто імпульсивно», шепоче він.",
            { health: -3 },
          ),
        ],
      },
    ],
  },

  {
    id: "hamlet_broken_mirror",
    icon: "crystalBall",
    tint: "#5a5f86",
    weight: 1,
    title: both("The shattered mirror", "Розбите дзеркало"),
    text: both(
      "In a derelict hall, a pale youth stands before a cracked mirror. Its shards show different futures. 'Which face is the true one?' he whispers.",
      "У занедбаній залі блідий юнак стоїть перед розбитим дзеркалом. Скалки показують різні майбутні. «Яке обличчя справжнє?» — шепоче він.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both(
          "Peer into the cracks for insight",
          "Вдивитися в тріщини в пошуках прозріння",
        ),
        outcomes: [
          out(
            2,
            "Your gaze pierces through the illusion. You catch a glimpse of the enemy's next move and secure a tactical advantage in your hand.",
            "Твій погляд пробиває ілюзію. Ти вловлюєш наступний хід ворога й отримуєш тактичну перевагу в руку.",
            { card: "any" },
          ),
          out(
            1,
            "The shards pulse with blinding light, burning your eyes and filling your head with agonizing echoes.",
            "Уламки спалахують сліпучим світлом, випалюючи очі й наповнюючи голову болісними відлуннями.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both(
          "Pay the youth for advice against the illusion",
          "Заплатити юнаку за пораду проти ілюзії",
        ),
        cost: 15,
        outcomes: [
          out(
            1,
            "He mutters a short incantation and shatters the nearest fragment. In the reflection you watch a move and learn it.",
            "Він бурмоче коротке заклинання й розбиває найближчий осколок. У відображенні ти бачиш прийом і вчиш його.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "swordman",
        label: both(
          "Shatter the mirror with a punch",
          "Розбити дзеркало ударом кулака",
        ),
        outcomes: [
          out(
            2,
            "Glass shatters everywhere. Amid the falling dust, a forgotten technique flashes before your eyes and stays with you.",
            "Скло розлітається скрізь. Серед пилу, що падає, перед очима спалахує забута техніка й лишається з тобою.",
            { card: "any" },
          ),
          out(
            1,
            "A jagged splinter slices deep into your knuckles. Blood drips onto the cold floor.",
            "Гострий осколок глибоко врізається в кісточки пальців. Кров капає на холодну підлогу.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Turn away and walk past illusions",
          "Відкинути ілюзії й піти геть із холодною головою",
        ),
        remove: true,
        gold: 10,
        text: both(
          "You step back from the glass, refusing to let illusions dictate your path. A heavy psychological weight vanishes, and the youth tosses you a coin for your sanity.",
          "Ти відступаєш від скла, відмовляючись дозволяти ілюзіям керувати твоїм шляхом. Важкий психологічний тягар зникає, а юнак кидає монету за твій здоровий глузд.",
        ),
      },
    ],
  },

  {
    id: "raptors_alpha_stare",
    icon: "hornedSkull",
    tint: "#b8863a",
    weight: 1,
    title: both("A muzzle in the dark", "Морда в темряві"),
    text: both(
      "A scarred raptor snout slides out of the ferns, inches from your face. Yellow, unblinking eyes lock onto yours.",
      "З папороті виринає порубцьована морда раптора за кілька пальців від твого обличчя. Жовті очі без кліпання впиваються в твої.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both(
          "Strike preemptively before it leaps",
          "Вдарити першим, не чекаючи стрибка",
        ),
        outcomes: [
          out(
            2,
            "Your preemptive strike catches the beast off guard! It screeches and leaps back, and in that moment you learn how to turn its tactics against it.",
            "Твій випереджувальний удар застає хижака зненацька! Він верещить і відстрибує назад, і за цю мить ти розумієш, як обернути його тактику проти нього самого.",
            { card: "any" },
          ),
          out(
            1,
            "Too slow! Its heavy paw slams into your chest, tearing deep into your flesh before you manage to shove it away.",
            "Занадто повільно! Його важка лапа б'є тобі в груди, глибоко врізаючись у плоть, перш ніж ти встигаєш відштовхнути звіра.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "uncertainty",
        label: both(
          "Freeze and stare down the alpha",
          "Завмерти й витримати погляд альфи",
        ),
        outcomes: [
          out(
            2,
            "You don't flinch. Impressed by your cold nerve, the alpha turns and slips into the brush, leaving you with absolute clarity of the pack's movements.",
            "Ти не кліпаєш. Вражений твоїм крижаним спокоєм, альфа розвертається і зникає в кущах, залишаючи тобі кристальну ясність маневрів зграї в руку.",
            { card: "any" },
          ),
          out(
            1,
            "The beast reads your fear instantly. It lunges forward, sinking its teeth into your arm before you break free and bolt.",
            "Звір миттєво читає твій страх. Він кидається вперед, встромляючи зуби тобі в руку, перш ніж ти вириваєшся й тікаєш.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both(
          "Toss a chunk of provisions to distract it",
          "Кинути шматок припасів, щоб відвернути хижака",
        ),
        cost: 15,
        outcomes: [
          out(
            1,
            "You toss a chunk of meat directly into the brush. While the beast tears into it, you read its movements and secure a tactical advantage in your hand.",
            "Ти кидаєш шматок м'яса просто в кущі. Поки звір розриває його, ти зчитуєш його рухи й отримуєш тактичну перевагу в руку.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Back away slowly and study its graceful retreat",
          "Повільно позадкувати й простежити за його відступом",
        ),
        remove: true,
        gold: 10,
        text: both(
          "You refuse to panic, backing away inch by inch while watching the beast's lethal grace. The primal terror leaves your mind, and you let go of a burden you no longer need.",
          "Ти відмовляєшся піддаватися паніці, відступаючи дюйм за дюймом і спостерігаючи за смертоносною грацією звіра. Первісний страх покидає голову, і ти позбуваєшся зайвого тягаря.",
        ),
      },
    ],
  },
  {
    id: "sinbad_harbor",
    hero: "sinbad",
    icon: "knapsack",
    tint: "#2f7f9a",
    weight: 1,
    title: both("The old harbor", "Старий порт"),
    text: both(
      "A crooked pier at dusk. A weathered sailor mends a net and hums a song about a very large fish. 'Seven voyages,' he says, 'and the sea still owes me.'",
      "Крива пристань у сутінках. Обвітрений моряк лагодить сітку й наспівує пісню про дуже велику рибу. «Сім подорожей, — каже він, — а море досі мені винне».",
    ),
    choices: [
      {
        icon: "scrollUnfurled",
        label: both("Listen to his story", "Вислухати його історію"),
        outcomes: [
          out(
            3,
            "The tale takes all evening, and somewhere in it is a very useful trick.",
            "Розповідь триває весь вечір, і десь у ній ховається дуже корисний прийом.",
            { card: "ally" },
          ),
          out(
            2,
            "You nod along until you realise there was no point. You at least rested.",
            "Ти киваєш, аж поки не розумієш, що сенсу не було. Зате відпочив.",
            { health: 2 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Buy a map from him", "Купити в нього мапу"),
        cost: 15,
        outcomes: [
          out(
            2,
            "The map is smudged, but the X is real.",
            "Мапа розмита, але хрестик справжній.",
            { gold: 50 },
          ),
          out(
            2,
            "The map is a drawing of a fish. In the fold, a sailor has scribbled a knot-and-blade trick.",
            "Мапа виявляється малюнком риби. У згині якийсь моряк надряпав прийом із вузлом і ножем.",
            { card: "any" },
          ),
          out(
            1,
            "The map leads to a beach, a crab and a bill.",
            "Мапа веде до пляжу, краба й рахунку.",
            { gold: -10 },
          ),
        ],
      },
      {
        icon: "muscleUp",
        label: both("Help him haul the net", "Допомогти витягти сітку"),
        outcomes: [
          out(
            2,
            "The net is full of silver and bad smells. Mostly silver.",
            "Сітка повна срібла й поганих запахів. Здебільшого срібла.",
            { gold: 35 },
          ),
          out(
            3,
            "The net is full of something that bites. You come out sore, but you learn how to fight in a tangle.",
            "Сітка повна чогось, що кусається. Ти виходиш побитий, але тепер умієш битися в заплутаній ситуації.",
            { card: "own", health: -2 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Sleep in the boat", "Поспати в човні"),
        outcomes: [
          out(
            3,
            "The waves rock you better than any bed.",
            "Хвилі колишуть краще за будь-яке ліжко.",
            { health: 4 },
          ),
        ],
      },
      leave(
        "The sailor shrugs and returns to his knots.",
        "Моряк знизує плечима й повертається до своїх вузлів.",
      ),
    ],
  },
  {
    id: "sinbad_roc",
    hero: "sinbad",
    icon: "laurels",
    tint: "#c9892b",
    weight: 1,
    title: both("The giant egg", "Гігантське яйце"),
    text: both(
      "On a bare cliff lies an egg the size of a house. A sailor stands beside it, squinting at the sky. 'Do not touch it. Mother will notice.' The sky is already darkening.",
      "На голій скелі лежить яйце завбільшки з будинок. Поруч стоїть моряк і мружиться на небо. «Не чіпай. Мати помітить». Небо вже темніє.",
    ),
    choices: [
      {
        icon: "knapsack",
        label: both("Tie yourself to the claws", "Прив'язатися до пазурів"),
        outcomes: [
          out(
            3,
            "The bird carries you over a sea of gold coins. You let go at the right moment.",
            "Птах несе тебе над морем золотих монет. Ти відпускаєш у слушний момент.",
            { gold: 80 },
          ),
          out(
            2,
            "The ride is a ride. You land hard, but you pick up a lesson on falling well.",
            "Політ є польотом. Ти жорстко приземляєшся, зате отримуєш урок, як правильно падати.",
            { card: "own", health: -4 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Steal a feather", "Поцупити перо"),
        outcomes: [
          out(
            2,
            "A tail feather, heavy as a sword. Learning to wield it teaches you a new technique.",
            "Хвостове перо, важке як меч. Освоюючи його, ти вчиш новий прийом.",
            { card: "any" },
          ),
          out(
            2,
            "The feather comes loose, and so does your luck. You run.",
            "Перо відривається, а разом з ним і твоя удача. Ти тікаєш.",
            { gold: -20, health: -2 },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both("Wait and watch", "Чекати й спостерігати"),
        outcomes: [
          out(
            3,
            "The shadow passes, and the sailor, grateful for company, teaches you how to land.",
            "Тінь минає, а моряк, вдячний за компанію, вчить тебе приземлятися.",
            { card: "ally" },
          ),
          out(
            2,
            "Nothing happens for hours. Then the egg hatches.",
            "Нічого не відбувається години. Потім яйце проклюнулося.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Offer a gift to the nest", "Залишити дар біля гнізда"),
        cost: 25,
        outcomes: [
          out(
            2,
            "The gift is accepted with a screech and a shower of gold.",
            "Дар приймають вереском і дощем золота.",
            { gold: 70 },
          ),
          out(
            2,
            "The gift is accepted with a screech and nothing else.",
            "Дар приймають вереском і більше нічим.",
          ),
        ],
      },
      leave(
        "The shadow passes. You hope it did not notice you.",
        "Тінь минає. Ти сподіваєшся, що вона тебе не помітила.",
      ),
    ],
  },
  {
    id: "sinbad_bazaar",
    hero: "sinbad",
    icon: "coinsPile",
    tint: "#d19b2e",
    weight: 1,
    title: both("The traveler's bazaar", "Базар мандрівників"),
    text: both(
      "A crowded port bazaar. A smiling merchant waves you to a stall of bottled wind, salt-crusted compasses and a stuffed creature with too many teeth. 'For the traveler who has everything.'",
      "Людний портовий базар. Усміхнений торговець кличе тебе до лавки з вітром у пляшках, просоленими компасами й опудалом із надто багатьма зубами. «Для мандрівника, який має все».",
    ),
    choices: [
      {
        icon: "swapBag",
        label: both("Trade an old card", "Обміняти стару карту"),
        outcomes: [
          out(
            3,
            "He takes your worn trick and gives you a fresh one.",
            "Він бере твій потертий прийом і дає тобі свіжий.",
            { card: "own" },
          ),
          out(
            2,
            "A fair swap, to the merchant's mild disappointment.",
            "Чесний обмін, до легкого розчарування купця.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Buy the compass", "Купити компас"),
        cost: 25,
        outcomes: [
          out(
            2,
            "It points at the nearest treasure. You follow it.",
            "Він вказує на найближчий скарб. Ти йдеш за ним.",
            { gold: 60 },
          ),
          out(
            2,
            "It points at the merchant. He sighs and refunds half.",
            "Він вказує на купця. Той зітхає й повертає половину.",
            { gold: 10 },
          ),
        ],
      },
      {
        icon: "diceSixFacesFour",
        label: both("Haggle for a bargain", "Поторгуватися"),
        outcomes: [
          out(
            2,
            "You win. He weeps, smiling.",
            "Ти виграєш. Він плаче, усміхаючись.",
            { gold: 40 },
          ),
          out(
            2,
            "He wins. You leave poorer and somehow flattered.",
            "Він виграє. Ти йдеш біднішим і чомусь потішеним.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Eat at the food stalls", "Поїсти біля кіосків"),
        outcomes: [
          out(
            3,
            "Spiced, hot and enormous. You leave full of strength.",
            "Пряне, гаряче й величезне. Ти йдеш повний сил.",
            { health: 4 },
          ),
        ],
      },
      leave(
        "The merchant is already shouting at someone else.",
        "Купець уже кричить на когось іншого.",
      ),
    ],
  },
  {
    id: "medusa_statues",
    hero: "medusa",
    icon: "skullStaff",
    tint: "#4f9a6b",
    weight: 1,
    title: both("The garden of statues", "Сад статуй"),
    text: both(
      "A garden of stone figures frozen mid-stride. A woman with snakes for hair tends a rose bush at the far end, humming. 'Please do not step on my visitors.'",
      "Сад кам'яних постатей, що завмерли на ходу. У кінці жінка зі зміями замість волосся доглядає за кущем троянд і наспівує. «Прошу, не наступай на моїх гостей».",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both("Search the statues", "Обшукати статуї"),
        outcomes: [
          out(
            3,
            "Stone pockets still hold what the owners carried.",
            "Кам'яні кишені досі тримають те, що несли власники.",
            { gold: 60 },
          ),
          out(
            2,
            "One statue is frozen mid-lunge. Studying it, you learn exactly how that blow was meant to land.",
            "Одна зі статуй застигла посеред випаду. Вивчаючи її, ти розумієш, як саме мав лягти той удар.",
            { card: "any" },
          ),
          out(
            2,
            "One of them was not entirely stone. It was not pleased.",
            "Одна з них була не зовсім кам'яною. Їй це не сподобалося.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Talk to the gardener", "Поговорити з садівницею"),
        outcomes: [
          out(
            3,
            "She is lonely and generous with advice, and one hissing snake adds a secret.",
            "Вона самотня й щедра на поради, а одна шиплячa змія додає таємницю.",
            { card: "ally" },
          ),
          out(
            2,
            "She talks for an hour and gives you a rose. It is a very good rose.",
            "Вона говорить годину й дарує тобі троянду. Це дуже гарна троянда.",
            { health: 3 },
          ),
        ],
      },
      {
        icon: "sun",
        label: both("Look her in the eye", "Поглянути їй в очі"),
        outcomes: [
          out(
            2,
            "For one heartbeat the world is gold. Then you blink, and it is a coin purse.",
            "На один удар серця світ стає золотим. Потім ти кліпаєш, і це гаманець.",
            { gold: 45 },
          ),
          out(
            2,
            "You are stone for a minute and a bruise for a day.",
            "Хвилину ти камінь, а день — синець.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Pay for a guided tour", "Заплатити за екскурсію"),
        cost: 20,
        outcomes: [
          out(
            2,
            "Every statue has a story, and one has a prize.",
            "У кожної статуї своя історія, а в однієї є приз.",
            { gold: 60 },
          ),
          out(
            2,
            "The best story is how it ends. She hands you a trick.",
            "Найкраща історія — її кінець. Вона вручає тобі прийом.",
            { card: "own" },
          ),
        ],
      },
      leave("The statues keep their silence.", "Статуї зберігають мовчання."),
    ],
  },
  {
    id: "medusa_harpies",
    hero: "medusa",
    icon: "horseHead",
    tint: "#7c4a9a",
    weight: 1,
    title: both("The nesting cliffs", "Скелі з гніздами"),
    text: both(
      "Black cliffs crowded with nests. Small winged women watch from every ledge. One holds something shiny in her talons. 'Trade,' she says. 'Or fall.'",
      "Чорні скелі, густо вкриті гніздами. З кожного виступу за тобою стежать маленькі крилаті жінки. Одна тримає в кігтях щось блискуче. «Торг, — каже вона. — Або падіння».",
    ),
    choices: [
      {
        icon: "swapBag",
        label: both(
          "Trade a card for her shiny",
          "Обміняти карту на блискучу річ",
        ),
        outcomes: [
          out(
            3,
            "A fine trick for a worn one. She cackles.",
            "Чудовий прийом за потертий. Вона регоче.",
            { card: "own" },
          ),
          out(
            2,
            "The shiny turns out to be a sack of coins.",
            "Блискуча річ виявляється мішечком монет.",
            { gold: 55 },
          ),
        ],
      },
      {
        icon: "crossedSwords",
        label: both("Fight the flock", "Битися зі зграєю"),
        outcomes: [
          out(
            2,
            "They scatter, leaving their loot behind.",
            "Вони розлітаються, залишивши здобич.",
            { gold: 70, health: -3 },
          ),
          out(
            2,
            "They take more than they leave, but you notice how they dive, and you keep that.",
            "Вони забирають більше, ніж лишають, але ти помічаєш, як вони пікірують, і це залишається з тобою.",
            { card: "any", health: -5 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Climb past quietly", "Тихо пройти повз"),
        outcomes: [
          out(
            3,
            "The nests are full of treasure and none of the owners are looking.",
            "Гнізда повні скарбів, а їхні власниці не дивляться.",
            { gold: 45 },
          ),
          out(
            2,
            "One of them looks. The climb gets quicker.",
            "Одна з них дивиться. Підйом стає швидшим.",
            { health: -2 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Share your rations", "Поділитися припасами"),
        outcomes: [
          out(
            3,
            "They eat and, to your surprise, they teach you a dive.",
            "Вони їдять і, на твій подив, навчають тебе пікірувати.",
            { card: "ally" },
          ),
          out(
            2,
            "They eat and say nothing. A small chest is left on your path.",
            "Вони їдять і нічого не кажуть. На твоєму шляху лишається маленька скриня.",
            { gold: 30 },
          ),
        ],
      },
      leave("The flock wheels away, screeching.", "Зграя з вереском відлітає."),
    ],
  },
  {
    id: "medusa_mirror",
    hero: "medusa",
    icon: "magnifyingGlass",
    tint: "#5a8f7d",
    weight: 1,
    title: both("The polished shield", "Відполірований щит"),
    text: both(
      "A round bronze shield polished like a mirror hangs in a ruined temple. A pale woman stands with her back to it. 'It was a gift. A very thoughtful, very hurtful gift.'",
      "У зруйнованому храмі висить круглий бронзовий щит, відполірований як дзеркало. Бліда жінка стоїть до нього спиною. «Це був подарунок. Дуже уважний і дуже болючий».",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Look into the shield", "Поглянути у щит"),
        outcomes: [
          out(
            3,
            "Your reflection winks. Something useful slips out of the glass.",
            "Твоє відображення підморгує. Зі скла висковзує щось корисне.",
            { card: "any" },
          ),
          out(
            2,
            "Your reflection looks tired. You feel the same.",
            "Твоє відображення виглядає втомленим. Ти почуваєшся так само.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "lockpicks",
        label: both("Pry it off the wall", "Зняти зі стіни"),
        outcomes: [
          out(
            2,
            "It comes off with a clang. The bronze alone is worth a fortune.",
            "Він падає з брязкотом. Самої бронзи вистачить на статок.",
            { gold: 65 },
          ),
          out(
            2,
            "It falls on your foot. She flinches, then laughs for the first time in years.",
            "Він падає тобі на ногу. Вона здригається, а потім уперше за роки сміється.",
            { health: -2, card: "own" },
          ),
        ],
      },
      {
        icon: "candleFlame",
        label: both("Light a lamp for her", "Запалити для неї лампу"),
        outcomes: [
          out(
            3,
            "She turns, eyes closed, and thanks you. She passes on a lesson as old as the temple.",
            "Вона обертається із заплющеними очима й дякує. Передає тобі урок, давній як сам храм.",
            { card: "ally" },
          ),
          out(
            2,
            "The lamp burns all night. You rest beside it.",
            "Лампа горить всю ніч. Ти відпочиваєш поруч.",
            { health: 4 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both(
          "Pay to see it safely",
          "Заплатити, щоб поглянути безпечно",
        ),
        cost: 20,
        outcomes: [
          out(
            2,
            "A guarded glance reveals a hidden compartment.",
            "Обережний погляд відкриває потайний відсік.",
            { gold: 70 },
          ),
          out(
            2,
            "The compartment holds a note of instructions and one word: 'Sorry.' You learn the technique anyway.",
            "У відсіку записка з настановами й одне слово: «Вибач». Прийом ти все одно опановуєш.",
            { card: "own" },
          ),
        ],
      },
      leave(
        "The mirror goes dark, and so does the room.",
        "Дзеркало темніє, а разом з ним і кімната.",
      ),
    ],
  },
  {
    id: "campfire_stranger",
    icon: "campfire",
    tint: "#d9822b",
    weight: 1,
    title: both("A stranger at the fire", "Незнайомець біля вогнища"),
    text: both(
      "A lone traveler pokes at a small fire and nods to the empty log across from him.",
      "Самотній мандрівник ворушить невелике вогнище й киває на порожню колоду навпроти.",
    ),
    choices: [
      {
        icon: "bread",
        label: both("Share a meal", "Розділити трапезу"),
        cost: 5,
        outcomes: [
          out(
            3,
            "Warm food and a quiet night. You feel better.",
            "Тепла їжа й тиха ніч. Ти почуваєшся краще.",
            { health: 3 },
          ),
          out(
            2,
            "He pays for the company with a few coins.",
            "Він віддячує за товариство кількома монетами.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Trade stories", "Обмінятися історіями"),
        outcomes: [
          out(
            3,
            "His tale earns you a few coins.",
            "Його оповідь приносить тобі кілька монет.",
            { gold: 20 },
          ),
          out(
            1,
            "He teaches you a trick of the road.",
            "Він учить тебе прийому з дороги.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Play a round of dice", "Зіграти в кості"),
        cost: 10,
        outcomes: [
          out(2, "Luck smiles at you.", "Удача всміхається тобі.", {
            gold: 35,
          }),
          out(2, "The dice are cold tonight.", "Кості сьогодні холодні.", {
            gold: -10,
          }),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Rob him while he sleeps",
          "Обікрасти його, поки він спить",
        ),
        outcomes: [
          out(
            2,
            "His purse is heavier than it looked.",
            "Його гаманець важчий, ніж здавалося.",
            { gold: 40 },
          ),
          out(
            2,
            "He wakes up and you pay for it.",
            "Він прокидається, і ти за це платиш.",
            { health: -3 },
          ),
        ],
      },
    ],
  },
  {
    id: "toll_bridge",
    icon: "castle",
    tint: "#6f8aa6",
    weight: 1,
    title: both("The toll bridge", "Мито на мосту"),
    text: both(
      "A stout keeper blocks a narrow bridge with a staff and a ledger. Nobody crosses for free.",
      "Кремезний сторож перегородив вузький міст ціпком і книгою обліку. Безкоштовно тут ніхто не проходить.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Pay the toll", "Заплатити мито"),
        cost: 10,
        outcomes: [
          out(
            3,
            "He is so pleased with your manners that he tips you back.",
            "Він такий задоволений твоїми манерами, що повертає тобі чайові.",
            { gold: 20 },
          ),
          out(
            1,
            "He lets you pick from his lost property box.",
            "Він дозволяє вибрати щось зі скриньки з загубленими речами.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Argue your way across", "Пересперечатися"),
        outcomes: [
          out(
            2,
            "He gives up and waves you through with a bribe to leave.",
            "Він здається й пропускає тебе, ще й доплачуючи, аби ти пішов.",
            { gold: 30 },
          ),
          out(2, "The staff finds your ribs.", "Ціпок знаходить твої ребра.", {
            health: -2,
          }),
        ],
      },
      {
        icon: "ninjaMask",
        label: both("Sneak under the bridge", "Прокрастися під мостом"),
        outcomes: [
          out(
            2,
            "You find something dropped by earlier travelers.",
            "Ти знаходиш те, що загубили попередні мандрівники.",
            { card: "any" },
          ),
          out(
            1,
            "The keeper spots you, and you pay a fine.",
            "Сторож помічає тебе, і ти платиш штраф.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both(
          "Offer to guard the bridge for a day",
          "Запропонувати посторожити міст за день",
        ),
        outcomes: [
          out(
            3,
            "A quiet day and an honest wage.",
            "Тихий день і чесна плата.",
            { gold: 25 },
          ),
        ],
      },
    ],
  },
  {
    id: "old_battlefield",
    icon: "skullCrossedBones",
    tint: "#8c4a4a",
    weight: 1,
    title: both("The old battlefield", "Старе поле бою"),
    text: both(
      "Rusted blades stick out of the grass. The battle ended long ago, but crows still circle.",
      "Із трави стирчать іржаві клинки. Битва скінчилася давно, але круки досі кружляють.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both("Search the field", "Обшукати поле"),
        outcomes: [
          out(
            2,
            "Among the bones, a forgotten purse.",
            "Серед кісток лежить забутий гаманець.",
            { gold: 35 },
          ),
          out(
            1,
            "In the dust you read how a dead fighter died, and learn from his last mistake.",
            "У пилюці ти читаєш, як загинув мертвий боєць, і вчишся на його останній помилці.",
            { card: "any" },
          ),
          out(1, "A rusted blade bites back.", "Іржавий клинок огризається.", {
            health: -2,
          }),
        ],
      },
      {
        icon: "monkFace",
        label: both("Bury the fallen", "Поховати полеглих"),
        outcomes: [
          out(
            3,
            "You feel the old warriors' quiet gratitude.",
            "Ти відчуваєш тиху вдячність давніх воїнів.",
            { card: "own" },
          ),
          out(
            1,
            "A grateful pilgrim leaves a few coins.",
            "Вдячний прочанин залишає кілька монет.",
            { gold: 10 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Rest among the banners", "Перепочити серед стягів"),
        outcomes: [
          out(3, "The silence does you good.", "Тиша тобі на користь.", {
            health: 3,
          }),
          out(
            1,
            "A bad dream costs you sleep and a few coins.",
            "Поганий сон відбирає ніч і кілька монет.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "traveling_healer",
    icon: "heartPlus",
    tint: "#4aa86a",
    weight: 1,
    title: both("The wandering healer", "Мандрівна лікарка"),
    text: both(
      "A cart full of dried herbs squeaks to a stop. The healer smells of mint and smoke.",
      "Віз, повний сушених трав, скрипить і зупиняється. Лікарка пахне м'ятою й димом.",
    ),
    choices: [
      {
        icon: "waterDrop",
        label: both("Buy a remedy", "Купити ліки"),
        cost: 20,
        outcomes: [
          out(
            3,
            "A bitter drink, and you feel much stronger.",
            "Гіркий напій, і ти почуваєшся набагато міцнішим.",
            { health: 5 },
          ),
          out(
            1,
            "The remedy works a little too well. She also gives you a hurried lesson on keeping your balance.",
            "Ліки діють трохи надто добре. Вона ще й поспіхом навчає тебе тримати рівновагу.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "swapBag",
        label: both("Trade herbs", "Обмінятися травами"),
        outcomes: [
          out(
            2,
            "A fair swap, and a warm tea.",
            "Чесний обмін і тепле чаювання.",
            { health: 2 },
          ),
          out(2, "She buys your spare herbs.", "Вона купує твої зайві трави.", {
            gold: 15,
          }),
        ],
      },
      {
        icon: "openBook",
        label: both("Ask for advice", "Попросити поради"),
        outcomes: [
          out(
            2,
            "Her advice sharpens your skill.",
            "Її порада відточує твою майстерність.",
            { card: "own" },
          ),
          out(
            1,
            "She charges for the advice anyway.",
            "Вона все одно бере плату за пораду.",
            { gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "tree_door",
    icon: "padlock",
    tint: "#a46fd1",
    weight: 1,
    title: both("The oak school", "Школа в дубі"),
    text: both(
      "A small door is set into the trunk of an old oak. Behind it you can hear someone counting out a steady rhythm, over and over, as if drilling a stance.",
      "У стовбур старого дуба вмонтовано маленькі двері. Із-за них чутно, як хтось рахує рівний ритм знову й знову, ніби відпрацьовує стійку.",
    ),
    choices: [
      {
        icon: "key",
        label: both("Open the door", "Відчинити двері"),
        outcomes: [
          out(
            2,
            "An old instructor in a hollow gym looks you over and, without a word, corrects your stance. You learn a new move.",
            "Старий інструктор у дуплі-залі оглядає тебе й мовчки виправляє твою стійку. Ти вчиш новий прийом.",
            { card: "any" },
          ),
          out(
            2,
            "The instructor is away, but the students share their pay for a day of chores.",
            "Інструктора немає, та учні діляться платнею за день господарських справ.",
            { gold: 30 },
          ),
          out(
            1,
            "You stumble into a practice dummy on a spring. It hits back.",
            "Ти спотикаєшся об тренувальну ляльку на пружині. Вона б'є у відповідь.",
            { health: -2 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Pay for a lesson", "Заплатити за урок"),
        cost: 10,
        outcomes: [
          out(
            3,
            "For a few coins the instructor drills you until dusk. You walk out knowing a technique you did not have before.",
            "За кілька монет інструктор гоняє тебе до смеркання. Ти виходиш, знаючи прийом, якого раніше не мав.",
            { card: "any" },
          ),
          out(
            1,
            "He teaches nothing new, but pays you back for being a patient student.",
            "Нового він не показує, зате винагороджує тебе за терплячість.",
            { gold: 25 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Knock and wait", "Постукати й почекати"),
        outcomes: [
          out(
            3,
            "A small hand pushes a few coins through the gap and the door shuts again.",
            "Крихітна рука просуває крізь щілину кілька монет, і двері знову зачиняються.",
            { gold: 15 },
          ),
          out(
            1,
            "The door opens a crack. A voice from inside shows you a move through the gap, then falls silent.",
            "Двері прочиняються. Голос зсередини крізь щілину показує прийом і замовкає.",
            { card: "any" },
          ),
        ],
      },
    ],
  },
  {
    id: "fishing_pond",
    icon: "waterDrop",
    tint: "#2f9ac4",
    weight: 1,
    title: both("The quiet pond", "Тихий став"),
    text: both(
      "An angler dozes beside a still pond. A line trembles, as if something had just noticed it.",
      "Рибалка куняє біля тихого ставка. Волосінь тремтить, ніби щось щойно помітило її.",
    ),
    choices: [
      {
        icon: "knapsack",
        label: both("Take the rod and fish", "Узяти вудку й порибалити"),
        outcomes: [
          out(
            3,
            "A fat catch that sells well.",
            "Жирний улов, який добре продається.",
            { gold: 15 },
          ),
          out(
            1,
            "The old man shows you how to read the current, and you pick up a trick for the fight ahead.",
            "Старий показує, як читати течію, і ти перейнюєш прийом для майбутнього бою.",
            { card: "any" },
          ),
          out(1, "You tumble into the pond.", "Ти падаєш у став.", {
            health: -2,
          }),
        ],
      },
      {
        icon: "waterDrop",
        label: both(
          "Dive for the sunken chest",
          "Пірнути за затонулою скринею",
        ),
        cost: 10,
        outcomes: [
          out(2, "Cold, but the chest is full.", "Холодно, але скриня повна.", {
            gold: 50,
          }),
          out(1, "The chest bites back.", "Скриня огризається.", {
            health: -3,
          }),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Ask the angler for tips", "Розпитати рибалку про поради"),
        outcomes: [
          out(
            2,
            "He shares a trick from his youth.",
            "Він ділиться прийомом із молодості.",
            { card: "own" },
          ),
          out(
            2,
            "He pays you to watch his rod.",
            "Він платить тобі, аби ти доглянув вудку.",
            { gold: 15 },
          ),
        ],
      },
    ],
  },
  {
    id: "roaming_duelist",
    icon: "swordman",
    tint: "#c24a4a",
    weight: 1,
    title: both("The roaming duelist", "Мандрівний дуелянт"),
    text: both(
      "A swordsman at a crossroads salutes with his blade. He wants a worthy opponent, or at least a witness.",
      "Фехтувальник на роздоріжжі салютує клинком. Йому потрібен гідний суперник або принаймні свідок.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Accept the duel", "Прийняти дуель"),
        outcomes: [
          out(
            3,
            "You win, and he hands over his purse.",
            "Ти перемагаєш, і він віддає гаманець.",
            { gold: 40 },
          ),
          out(
            2,
            "His blade finds you first.",
            "Його клинок виявляється швидшим.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "muscleUp",
        label: both("Offer to spar", "Запропонувати тренувальний бій"),
        cost: 10,
        outcomes: [
          out(
            3,
            "A friendly bout teaches you something.",
            "Дружній бій чогось тебе вчить.",
            { card: "own" },
          ),
          out(
            1,
            "He walks you through a move from his own repertoire.",
            "Він розбирає з тобою прийом зі свого репертуару.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Watch and learn", "Спостерігати й вчитися"),
        outcomes: [
          out(
            2,
            "You pick up a trick from his stance.",
            "Ти запозичуєш прийом із його стійки.",
            { card: "any" },
          ),
          out(
            2,
            "Other spectators pay for your seat.",
            "Інші глядачі платять за твоє місце.",
            { gold: 10 },
          ),
        ],
      },
    ],
  },
  {
    id: "midnight_market",
    icon: "shop",
    tint: "#3a7fc2",
    weight: 1,
    title: both("The midnight market", "Північний ринок"),
    text: both(
      "Lanterns swing over stalls that were not here yesterday. Every seller promises something you did not know you needed.",
      "Ліхтарі гойдаються над ятками, яких учора тут не було. Кожен продавець обіцяє те, про що ти й не знав.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Buy something odd", "Купити щось дивне"),
        cost: 25,
        outcomes: [
          out(
            3,
            "A vendor passes on a lesson, wrapped in an old story: just what you needed.",
            "Торговець передає урок, загорнутий у стару історію: саме те, що було потрібно.",
            { card: "any" },
          ),
          out(
            1,
            "The seller adds a free trinket worth selling.",
            "Продавець додає безкоштовну дрібничку, яку можна збути.",
            { gold: 30 },
          ),
        ],
      },
      {
        icon: "swapBag",
        label: both("Sell your spare trinkets", "Продати зайві дрібнички"),
        outcomes: [
          out(
            3,
            "A fair price from a patient buyer.",
            "Чесна ціна від терплячого покупця.",
            { gold: 25 },
          ),
          out(1, "A hungry buyer overpays.", "Голодний покупець переплачує.", {
            gold: 40,
          }),
        ],
      },
      {
        icon: "scales",
        label: both("Haggle hard", "Торгуватися наполегливо"),
        outcomes: [
          out(
            2,
            "You get the seller to pay you.",
            "Ти змушуєш продавця заплатити тобі.",
            { gold: 30 },
          ),
          out(
            2,
            "The seller loses patience and takes a fee.",
            "Продавець втрачає терпіння й бере плату.",
            { gold: -10 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Pick a pocket", "Витягнути гаманець"),
        outcomes: [
          out(
            2,
            "A heavy purse changes hands.",
            "Важкий гаманець змінює власника.",
            { gold: 45 },
          ),
          out(
            2,
            "A guard catches you by the collar.",
            "Охоронець хапає тебе за комір.",
            { health: -3 },
          ),
        ],
      },
    ],
  },
];

export const heroEvents = [
  {
    id: "shehulk_court",
    hero: "she-hulk",
    icon: "scales",
    tint: "#5aa63c",
    weight: 1,
    title: both("Court is in session", "Засідання суду"),
    text: both(
      "In a half-ruined hall, a tall green woman sits behind the judge's bench. You are the defendant, apparently. The charge: walking a road that nobody owns.",
      "У напівзруйнованій залі за суддівським столом сидить висока зелена жінка. Підсудний, схоже, ти. Звинувачення: прохід дорогою, яка нікому не належить.",
    ),
    choices: [
      {
        icon: "scrollUnfurled",
        label: both("Defend yourself", "Захищатися самому"),
        outcomes: [
          out(
            2,
            "Your speech is so clumsy that she takes pity on you, dismisses the case and gives you a lesson in argument.",
            "Твоя промова така незграбна, що вона жаліє тебе, закриває справу й дає тобі урок красномовства.",
            { card: "ally" },
          ),
          out(
            2,
            "She dismantles every argument, one calm sentence at a time. The fine is steep.",
            "Вона розбирає кожен аргумент по одному спокійному реченню. Штраф кусається.",
            { gold: -30 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Settle out of court", "Домовитися без суду"),
        cost: 25,
        outcomes: [
          out(
            3,
            "The paperwork vanishes. She also hands you a trick from her own briefcase as a courtesy.",
            "Папери зникають. Із ввічливості вона ще й дає тобі прийом зі свого портфеля.",
            { card: "ally" },
          ),
          out(
            1,
            "She pockets the money and recommends a better lawyer next time.",
            "Вона ховає гроші й радить наступного разу взяти кращого адвоката.",
          ),
        ],
      },
      {
        icon: "muscleUp",
        label: both("Object loudly", "Голосно заперечити"),
        outcomes: [
          out(
            2,
            "The judge's patience snaps. A green fist cracks the bench in half, and the bailiff pays you hush money to leave.",
            "Терпіння судді увірвалося. Зелений кулак розколює стіл навпіл, і пристав платить тобі, щоб ти мовчав і пішов.",
            { gold: 40 },
          ),
          out(
            2,
            "Contempt of court. You spend a night in a cell, thinking about your life choices.",
            "Неповага до суду. Ніч у камері, і час подумати про свої вибори.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Plead guilty to old sins", "Зізнатися в давніх гріхах"),
        remove: true,
        gold: 0,
        text: both(
          "She strikes your oldest bad habit from the record. Case closed, and your deck is lighter.",
          "Вона викреслює твою найстаршу погану звичку з протоколу. Справу закрито, а колода легша.",
        ),
      },
    ],
  },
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
            'He shrugs. "Pay first, talk later." You are lighter and none the wiser.',
            "Він знизує плечима. «Спершу плати, потім говори». Ти легший на гаманець і не мудрішій.",
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Patch him up anyway", "Все одно перев'язати його"),
        outcomes: [
          out(
            1,
            "There is nothing to patch. He thanks you for the thought and offers a lift to the next town.",
            "Перев'язувати нічого. Він дякує за турботу й підвозить до наступного міста.",
            { health: 4 },
          ),
        ],
      },
    ],
  },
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
            "The fourth card is a trap. She wins the hand and keeps the pearl she took from your sleeve.",
            "Четверта карта була пасткою. Вона виграє роздачу й залишає собі перлину, яку витягла з твого рукава.",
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
          "You leave a bad habit on the table, and she quietly pays you the small change.",
          "Ти залишаєш за столом погану звичку, а вона мовчки віддає тобі дрібні гроші.",
        ),
      },
    ],
  },
  {
    id: "oda_tea",
    hero: "oda-nobunaga",
    icon: "torch",
    tint: "#b32d2d",
    weight: 1,
    title: both("Tea before the fire", "Чай перед пожежею"),
    text: both(
      "A castle burns on the hill. A warlord in a horned helmet prepares tea with perfect calm, guards waiting in two straight lines. He gestures to the empty mat opposite.",
      "На пагорбі горить замок. Полководець у рогатому шоломі з ідеальним спокоєм заварює чай, а варта чекає двома рівними шеренгами. Він показує на порожню циновку навпроти.",
    ),
    choices: [
      {
        icon: "bread",
        label: both("Drink the tea", "Випити чаю"),
        outcomes: [
          out(
            3,
            "He asks one question about your last battle, listens, and answers it with a lesson in patience.",
            "Він ставить одне питання про твою останню битву, слухає й відповідає уроком терпіння.",
            { card: "ally" },
          ),
          out(
            1,
            "The tea is bitter. So is his silence. You leave steadier than you came.",
            "Чай гіркий. Мовчання теж. Ти йдеш твердішим, ніж прийшов.",
            { health: 3 },
          ),
        ],
      },
      {
        icon: "swordman",
        label: both("Challenge the guards", "Викликати охоронців"),
        outcomes: [
          out(
            2,
            "Two guards fall in formation against you. You win with luck and a sprained wrist, and he tosses you a purse of silver.",
            "Двоє охоронців шикуються проти тебе. Ти виграєш завдяки везінню й розтягнутому зап'ястку, а він кидає тобі гаманець зі сріблом.",
            { gold: 45, health: -2 },
          ),
          out(
            2,
            "The guards never break their line. You learn about flanking the hard way.",
            "Охоронці не порушують строю ні на мить. Урок про оточення ти засвоюєш болісно.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Offer a plan for the siege", "Запропонувати план облоги"),
        cost: 10,
        outcomes: [
          out(
            2,
            "He studies your sketch, nods once and pays for the idea in coin.",
            "Він вивчає твій малюнок, киває і платить за ідею золотом.",
            { gold: 55 },
          ),
          out(
            2,
            "He studies your sketch, smiles faintly and hands you a better one.",
            "Він вивчає твій малюнок, ледь усміхається й віддає тобі кращий.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Let the old castle burn", "Дати старому замку згоріти"),
        remove: true,
        gold: 0,
        text: both(
          "You watch the flames and let go of what you no longer need. He pours you a second cup.",
          "Ти дивишся на полум'я й відпускаєш те, що вже не потрібне. Він наливає тобі другу чашку.",
        ),
      },
    ],
  },
  {
    id: "chupacabra_pen",
    hero: "chupacabra",
    icon: "hornedSkull",
    tint: "#7a3fa0",
    weight: 1,
    title: both("Empty goat pens", "Порожні загони для кіз"),
    text: both(
      "A farmer shows you three goat pens drained of every animal, without a drop of blood. Long clawed tracks lead off, and on the barn roof something red-eyed watches you both.",
      "Фермер показує три загони, з яких зникли всі кози, і жодної краплі крові. Довгі сліди кігтів ведуть геть, а на даху стодоли за вами обома спостерігає щось червонооке.",
    ),
    choices: [
      {
        icon: "torch",
        label: both("Hunt it with the farmer", "Піти на полювання з фермером"),
        outcomes: [
          out(
            2,
            "You corner the creature in the barn. It wriggles out with half your supplies, but the farmer pays for the effort.",
            "Ви заганяєте істоту в кут стодоли. Вона вислизає з половиною твоїх припасів, але фермер платить за старання.",
            { gold: 35 },
          ),
          out(
            2,
            "It leaps from the dark. You wake up bandaged in the farmhouse, with a strange new trick in your head.",
            "Воно вистрибує з темряви. Ти приходиш до тями перев'язаним у хаті, а в голові з'являється дивний новий прийом.",
            { health: -4, card: "ally" },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Leave it a goat", "Залишити йому козу"),
        cost: 15,
        outcomes: [
          out(
            3,
            "A red-eyed shape takes the goat and watches you for a while. You learn something from the way it hunts.",
            "Червоноока тінь забирає козу й деякий час дивиться на тебе. Ти вчишся дечому з того, як вона полює.",
            { card: "ally" },
          ),
          out(
            1,
            "The goat vanishes. Nothing else happens. Somewhere a satisfied belch.",
            "Коза зникає. Більше нічого. Десь чути задоволене гикання.",
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Follow the tracks alone", "Піти за слідами самому"),
        outcomes: [
          out(
            2,
            "The tracks lead to a cave stuffed with stolen trinkets and one very guilty goat.",
            "Сліди ведуть до печери, повної вкраденого дріб'язку та однієї дуже винної кози.",
            { gold: 50 },
          ),
          out(
            1,
            "The tracks lead in a circle. You finish the walk exactly where you started, and lighter.",
            "Сліди ведуть колом. Ти повертаєшся туди, звідки почав, і з легшим гаманцем.",
            { gold: -20 },
          ),
          out(
            1,
            "Under a rock you find a notebook of crude hunting tricks.",
            "Під каменем лежить зошит із грубими мисливськими прийомами.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Face your fear", "Подивитись страху в очі"),
        remove: true,
        gold: 10,
        text: both(
          "You stare into the red eyes without blinking. The creature blinks first and slinks away, and a burden leaves with it.",
          "Ти дивишся в червоні очі й не кліпаєш. Істота кліпає першою й тікає, а разом із нею іде тягар.",
        ),
      },
    ],
  },
  {
    id: "danny_wreck",
    hero: "deadman-danny",
    icon: "hornedSkull",
    tint: "#e0592a",
    weight: 1,
    title: both("A lifetime warranty", "Довічна гарантія"),
    text: both(
      "A scorched spaceship wreck smokes by the road. A grinning salesman waves a stack of papers. 'Barely used! One careful owner! Lifetime warranty, and trust me, I am a lifetime.'",
      "Біля дороги диміє обгорілий уламок космічного корабля. Усміхнений продавець махає стосом паперів. «Майже новий! Один дбайливий власник! Довічна гарантія, і повір, я — довічний».",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Buy the ship", "Купити корабель"),
        cost: 40,
        outcomes: [
          out(
            2,
            "It starts on the third try and leaves a trail of fire. In the glovebox is a manual with a very useful page, and you study it.",
            "Він заводиться з третього разу й залишає вогняний слід. У бардачку лежить інструкція з дуже корисною сторінкою, і ти її вивчаєш.",
            { card: "ally" },
          ),
          out(
            2,
            "The engine explodes before you finish signing. The warranty, he says cheerfully, does not cover that.",
            "Двигун вибухає, ще до того як ти підписав папери. Гарантія, весело каже він, такого не покриває.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Haggle the price down", "Збити ціну"),
        outcomes: [
          out(
            2,
            "He sighs, throws in a fire extinguisher and a quick lesson to be rid of you.",
            "Він зітхає, докладає вогнегасник і швидкий урок, аби позбутися тебе.",
            { card: "any" },
          ),
          out(
            2,
            "He haggles better than you. You leave with a signed receipt for nothing and a lighter purse.",
            "Він торгується краще за тебе. Ти йдеш із підписаною квитанцією ні за що й легшим гаманцем.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Strip the wreck for parts", "Розібрати уламок на деталі"),
        outcomes: [
          out(
            3,
            "Under the scorched plating you find a pouch of fuel coupons worth real coin.",
            "Під обгорілою обшивкою ти знаходиш мішечок купонів на паливо, які коштують справжніх грошей.",
            { gold: 45 },
          ),
          out(
            1,
            "A hidden fuel tank ignites. The salesman applauds your commitment.",
            "Прихований паливний бак спалахує. Торговець аплодує твоїй відданості справі.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Void the old warranty", "Анулювати стару гарантію"),
        remove: true,
        gold: 0,
        text: both(
          'He stamps a card as "void" with a flourish and it burns out of your deck in a puff of smoke.',
          "Він урочисто ставить штамп «анульовано» на карті, і та згоряє з колоди хмаринкою диму.",
        ),
      },
    ],
  },
  {
    id: "dracula_crypt",
    hero: "dracula",
    icon: "candleFlame",
    tint: "#8d1f33",
    weight: 1,
    title: both("The crypt of mirrors", "Склеп дзеркал"),
    text: both(
      "Every wall of the crypt is a mirror, and none shows your reflection. A pale figure stands among them, very pleased to have company.",
      "Усі стіни склепу — дзеркала, і жодне не відбиває тебе. Серед них стоїть блідий чоловік, дуже радий товариству.",
    ),
    choices: [
      {
        icon: "magnifyingGlass",
        label: both("Study the mirrors", "Роздивитися дзеркала"),
        outcomes: [
          out(
            2,
            "You find the one mirror that is only a window. Behind it lies a forgotten cache.",
            "Ти знаходиш єдине дзеркало, що насправді вікно. За ним лежить забутий схрон.",
            { gold: 45 },
          ),
          out(
            2,
            "A reflection that is not yours reaches out and takes something from your pocket.",
            "Відображення, яке не твоє, простягає руку й забирає щось із твоєї кишені.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "pentacle",
        label: both("Shatter one on purpose", "Розбити одне навмисно"),
        outcomes: [
          out(
            2,
            "The shards whisper a lesson as they fall. You leave knowing a trick you did not know before.",
            "Уламки шепочуть урок, поки падають. Ти йдеш, знаючи прийом, якого не знав.",
            { card: "ally" },
          ),
          out(
            2,
            "Seven years of bad luck arrive in about seven seconds.",
            "Сім років нещастя приходять приблизно за сім секунд.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Accept his hospitality", "Прийняти його гостинність"),
        outcomes: [
          out(
            3,
            "He pours something dark into a very old glass. You wake up refreshed and slightly suspicious.",
            "Він наливає щось темне в дуже старий келих. Прокидаєшся бадьорим і трохи підозріливим.",
            { health: 5 },
          ),
          out(
            1,
            "The glass is empty, and so, afterwards, is your purse.",
            "Келих порожній, і після цього твій гаманець теж.",
            { gold: -30 },
          ),
        ],
      },
    ],
  },
  {
    id: "dracula_feast",
    hero: "dracula",
    icon: "bread",
    tint: "#a3253a",
    weight: 1,
    title: both("A very pale dinner", "Дуже бліда вечеря"),
    text: both(
      "A long table is laid in a ruined hall. The wine is thick and red, and the host at the head does not seem to eat. A place is set for you, though you were not expected.",
      "У зруйнованій залі накрито довгий стіл. Вино густе й червоне, а господар на чолі столу, схоже, нічого не їсть. Для тебе поставлено прилад, хоча на тебе не чекали.",
    ),
    choices: [
      {
        icon: "bread",
        label: both("Eat and drink", "Їсти й пити"),
        outcomes: [
          out(
            3,
            "The food is wonderful and the company is disturbingly charming. You leave warm and well rested.",
            "Їжа чудова, а товариство тривожно чарівне. Ти йдеш ситим і відпочилим.",
            { health: 6 },
          ),
          out(
            1,
            "You wake up in a corridor with a headache and a lighter purse.",
            "Ти прокидаєшся в коридорі з головним болем і легшим гаманцем.",
            { gold: -20, health: -2 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Trade stories", "Помінятися історіями"),
        outcomes: [
          out(
            2,
            "He has seen four centuries of fights and shares one move with a shrug.",
            "Він бачив чотири століття боїв і знизує плечима, ділячись одним прийомом.",
            { card: "ally" },
          ),
          out(
            2,
            "He finds your story dull and pays you to stop.",
            "Він вважає твою історію нудною й платить, щоб ти замовк.",
            { gold: 30 },
          ),
        ],
      },
      {
        icon: "hornedSkull",
        label: both("Refuse the invitation", "Відмовитися"),
        outcomes: [
          out(
            2,
            "The doors close behind you. In the courtyard lies a coin purse someone dropped in a hurry.",
            "Двері зачиняються за тобою. У дворі лежить гаманець, який хтось упустив у поспіху.",
            { gold: 25 },
          ),
          out(
            2,
            "The figure is offended. The night gets a great deal longer.",
            "Постать ображена. Ніч стає значно довшою.",
            { health: -3 },
          ),
        ],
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
        icon: "bread",
        label: both("Buy a plate", "Купити порцію"),
        cost: 15,
        outcomes: [
          out(
            3,
            "She piles the plate high and adds a little extra for free. You eat like a king.",
            "Вона накладає гору їжі й додає зверху безкоштовно. Ти їси як король.",
            { health: 5 },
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
            { health: -3 },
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
            { health: 3 },
          ),
          out(
            1,
            "The mosquitoes allow no sleep and take a little blood.",
            "Комарі не дають заснути й п'ють трохи крові.",
            { health: -1 },
          ),
        ],
      },
    ],
  },
  {
    id: "oda_gunsmith",
    hero: "oda-nobunaga",
    icon: "crossedSwords",
    tint: "#a82a2a",
    weight: 1,
    title: both("Rows of matchlocks", "Ряди ґнотових рушниць"),
    text: both(
      "On a muddy field, three rows of musketeers kneel behind wooden fences. A grim commander checks every barrel, then looks at your weapons, unimpressed.",
      "На багнистому полі три шеренги мушкетерів стоять навколішки за дерев'яними огорожами. Похмурий командир перевіряє кожен ствол, потім дивиться на твою зброю, і вона його не вражає.",
    ),
    choices: [
      {
        icon: "swordman",
        label: both("Offer a duel", "Запропонувати двобій"),
        outcomes: [
          out(
            2,
            "He declines the duel and gives you a lesson in why it was a bad idea.",
            "Він відмовляється від двобою й дає урок, чому це була погана ідея.",
            { card: "ally" },
          ),
          out(
            2,
            "One volley kicks up the mud at your feet. You decide to withdraw.",
            "Один залп здіймає багнюку біля твоїх ніг. Ти вирішуєш відступити.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "coinsPile",
        label: both("Sell him supplies", "Продати йому припаси"),
        outcomes: [
          out(
            3,
            "He pays in full and on time. That is rarer than it sounds.",
            "Він платить повністю й вчасно. Це рідкість.",
            { gold: 45 },
          ),
          out(
            1,
            "He pays in full, minus a fee for being late.",
            "Він платить повністю, мінус штраф за запізнення.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "scrollUnfurled",
        label: both("Ask about the formation", "Розпитати про шеренги"),
        outcomes: [
          out(
            2,
            "He explains how rows trade places so that the line never stops. You take careful notes.",
            "Він пояснює, як шеренги міняються місцями, щоб лінія не переривалася. Ти старанно записуєш.",
            { card: "ally" },
          ),
          out(
            2,
            "He tells you to stop wasting his time and flicks you a coin to hurry you out.",
            "Він велить не гаяти його час і кидає монету, аби ти швидше пішов.",
            { gold: 10 },
          ),
        ],
      },
    ],
  },
  {
    id: "oda_gate",
    hero: "oda-nobunaga",
    icon: "torch",
    tint: "#c0392b",
    weight: 1,
    title: both("The gate that burns", "Брама, що горить"),
    text: both(
      "A tall wooden gate is wrapped in flames, and the road leads straight through. A stern warrior beside it watches you without blinking, waiting to see what you do.",
      "Висока дерев'яна брама охоплена полум'ям, а дорога веде прямо крізь неї. Суворий воїн поруч дивиться на тебе, не кліпаючи, і чекає, що ти зробиш.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Run straight through", "Пробігти крізь вогонь"),
        outcomes: [
          out(
            2,
            "The flames only lick your cloak. The watcher nods, and throws you a coin.",
            "Полум'я лише лиже твій плащ. Воїн киває й кидає тобі монету.",
            { gold: 35 },
          ),
          out(
            2,
            "You are not as fast as you thought.",
            "Ти не такий швидкий, як думав.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both("Wait for it to burn down", "Дочекатися, поки вигорить"),
        outcomes: [
          out(
            3,
            "By morning only embers remain, and the watcher is gone. He left a note in the ashes.",
            "До ранку лишаються лише жарини, а воїн зник. У попелі він залишив записку.",
            { card: "ally" },
          ),
          out(
            1,
            "By morning it has burned down and the road has been taken, but you find a few coins in the ashes.",
            "До ранку вона вигоряє, а дорогу вже зайняли, зате в попелі ти знаходиш кілька монет.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "waterDrop",
        label: both("Douse the flames", "Загасити вогонь"),
        outcomes: [
          out(
            2,
            "A bucket chain, a lot of shouting, and finally some respect from the watcher.",
            "Ланцюжок відер, багато крику й нарешті трохи поваги від воїна.",
            { health: 3 },
          ),
          out(
            2,
            "The water is the wrong kind. The flames flare up.",
            "Вода не тієї якості. Полум'я спалахує сильніше.",
            { health: -3, gold: -10 },
          ),
        ],
      },
    ],
  },
  {
    id: "chupacabra_roof",
    hero: "chupacabra",
    icon: "ghost",
    tint: "#6a2a2a",
    weight: 1,
    title: both("Something on the rooftop", "Щось на даху"),
    text: both(
      "A farm lies silent under the moon. Something crouches on the barn roof, spined and thin, with eyes like two hot coins. It watches you, and does not blink.",
      "Ферма мовчить під місяцем. На даху клуні сидить щось худе й шипасте з очима, як дві розпечені монети. Воно дивиться на тебе й не кліпає.",
    ),
    choices: [
      {
        icon: "torch",
        label: both("Hold up a lantern", "Підняти ліхтар"),
        outcomes: [
          out(
            2,
            "The creature flinches from the light and scrambles away, dropping something shiny.",
            "Створіння відсахується від світла й тікає, впускаючи щось блискуче.",
            { gold: 35 },
          ),
          out(
            2,
            "The creature isn't scared of lanterns. It takes the lantern.",
            "Створіння не боїться ліхтарів. Воно забирає ліхтар.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Leave out some meat", "Залишити шматок м'яса"),
        outcomes: [
          out(
            3,
            "It eats, studies you for a long while, and then lets you pass. It shows you a trick on the way out.",
            "Воно їсть, довго вивчає тебе й пропускає. Дорогою показує прийом.",
            { card: "ally" },
          ),
          out(
            1,
            "The meat is gone, and it is still looking at you. You do not sleep well.",
            "М'ясо зникло, а воно все ще дивиться на тебе. Спиться тобі погано.",
            { health: -1 },
          ),
        ],
      },
      {
        icon: "crowbar",
        label: both(
          "Climb up and confront it",
          "Залізти й зустрітися лицем до лиця",
        ),
        outcomes: [
          out(
            1,
            "You are faster than expected. The creature vanishes, leaving its nest of shiny things behind.",
            "Ти швидший, ніж чекалося. Створіння зникає, залишивши гніздо з блискучими речами.",
            { gold: 60 },
          ),
          out(
            3,
            "It is faster than you expected. You get down the hard way.",
            "Воно швидше, ніж ти очікував. Спускаєшся по-важкому.",
            { health: -5 },
          ),
        ],
      },
    ],
  },
  {
    id: "chupacabra_market",
    hero: "chupacabra",
    icon: "uncertainty",
    tint: "#7a3d2a",
    weight: 1,
    title: both("Rumours at the night market", "Чутки на нічному ринку"),
    text: both(
      "Under flickering lamps a night market sells everything from salt to nightmares. Every second stall whispers about the same thing: a thin shape that drains goats. A stooped woman at a stall of charms nods at you.",
      "Під мерехтливими лампами нічний ринок продає все від солі до жахіть. Кожна друга ятка шепоче про одне: худа тінь, яка висушує кіз. Згорблена жінка біля ятки з оберегами киває тобі.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Buy a charm", "Купити оберіг"),
        cost: 20,
        outcomes: [
          out(
            3,
            "The charm hums warmly in your pocket. You feel safer already.",
            "Оберіг тепло гуде в кишені. Тобі вже спокійніше.",
            { health: 4 },
          ),
          out(
            1,
            "It is just a painted stone. A lovely painted stone.",
            "Це просто розфарбований камінь. Гарний розфарбований камінь.",
            {},
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both(
          "Ask where it was last seen",
          "Спитати, де його бачили востаннє",
        ),
        outcomes: [
          out(
            2,
            "A trader sells you a map to a place the creature avoids. It saves you a long night.",
            "Торговець продає мапу до місця, яке створіння обходить. Це рятує від довгої ночі.",
            { gold: 20 },
          ),
          out(
            2,
            "The trader's information cost more than it was worth.",
            "Інформація торговця коштує більше, ніж варта.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "ninjaMask",
        label: both("Offer to hunt it", "Запропонувати вполювати"),
        outcomes: [
          out(
            2,
            "You come back at dawn with scratches and a reward from the village.",
            "Ти повертаєшся на світанку з подряпинами та нагородою від села.",
            { gold: 50, health: -2 },
          ),
          out(
            2,
            "You come back at dawn with scratches, and a lesson in respect.",
            "Ти повертаєшся на світанку з подряпинами й уроком поваги.",
            { card: "ally", health: -2 },
          ),
        ],
      },
    ],
  },
  {
    id: "shehulk_gala",
    hero: "she-hulk",
    icon: "scales",
    tint: "#4f9d3a",
    weight: 1,
    title: both("A gala with a lawsuit", "Гала зі судовим позовом"),
    text: both(
      "A glittering charity gala. A lawyer in an evening gown is serving papers to a man who did not expect any, and she raises a glass to you.",
      "Блискучий благодійний бал. Юристка у вечірній сукні вручає папери чоловікові, який їх не чекав, і піднімає келих у твій бік.",
    ),
    choices: [
      {
        icon: "scrollUnfurled",
        label: both("Volunteer as a witness", "Стати свідком"),
        outcomes: [
          out(
            2,
            "Your testimony wins the case. She pays you a witness fee and a professional compliment.",
            "Твої свідчення виграють справу. Вона платить за свідчення й робить професійний комплімент.",
            { gold: 45 },
          ),
          out(
            2,
            "The other side's lawyer takes your testimony apart with a smile.",
            "Адвокат супротивника з усмішкою розбирає твої свідчення.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Raid the buffet", "Накинутися на фуршет"),
        outcomes: [
          out(
            3,
            "The buffet is excellent, and everyone is too busy to notice you.",
            "Фуршет чудовий, а всі надто зайняті, щоб помітити тебе.",
            { health: 4 },
          ),
          out(
            1,
            "A waiter notices, and the bill is not small.",
            "Офіціант помічає, і рахунок немалий.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "muscleUp",
        label: both("Break up a brawl", "Розборонити бійку"),
        outcomes: [
          out(
            2,
            "A fight breaks out near the buffet. She watches you step in, and pays you back in advice.",
            "Біля фуршету спалахує бійка. Вона дивиться, як ти втручаєшся, і платить порадою.",
            { card: "ally" },
          ),
          out(
            2,
            "You step between two angry men. They both punch you.",
            "Ти стаєш між двома розлюченими чоловіками. Обидва б'ють тебе.",
            { health: -4 },
          ),
        ],
      },
    ],
  },
  {
    id: "shehulk_storm",
    hero: "she-hulk",
    icon: "punch",
    tint: "#3f8c2c",
    weight: 1,
    title: both("A green storm downtown", "Зелена буря в центрі міста"),
    text: both(
      "A street lies half wrecked around a crashed truck. A towering green woman stands in the middle with a lamp post over her shoulder, panting, about to lose her temper.",
      "Вулиця напівзруйнована навколо розбитої вантажівки. Посеред неї стоїть висока зелена жінка з ліхтарним стовпом на плечі, засапана й на межі зриву.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Calm her down", "Заспокоїти її"),
        outcomes: [
          out(
            2,
            "You talk her down, and she's grateful. She lifts the truck off the road and gives you a reward.",
            "Ти заспокоюєш її, і вона вдячна. Вона піднімає вантажівку з дороги й дає тобі нагороду.",
            { gold: 40 },
          ),
          out(
            2,
            "Talking turns out to be the wrong tool. A lamp post whistles past your ear.",
            "Розмова виявляється не тим інструментом. Ліхтарний стовп свистить повз вухо.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "knapsack",
        label: both("Loot the wreck", "Обшукати уламки"),
        outcomes: [
          out(
            2,
            "The truck's cargo is mostly intact. You carry away what you can.",
            "Вантаж вантажівки здебільшого цілий. Ти забираєш, що можеш.",
            { gold: 55 },
          ),
          out(
            2,
            "A crowd of onlookers is less friendly than you expected.",
            "Натовп роззяв менш привітний, ніж ти очікував.",
            { gold: -15, health: -2 },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Spar with her", "Позмагатися з нею"),
        outcomes: [
          out(
            2,
            "She takes the match seriously and then shows you her favourite counter.",
            "Вона сприймає поєдинок серйозно, а потім показує свій улюблений контрприйом.",
            { card: "ally" },
          ),
          out(
            2,
            "The match lasts about two seconds.",
            "Поєдинок триває секунди дві.",
            { health: -5 },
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
            { health: 3 },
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
            "The shopkeeper is grateful, and the neighbourhood remembers. A friend returns the favour later.",
            "Крамар вдячний, а квартал пам'ятає. Друг повертає послугу пізніше.",
            { card: "ally" },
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
            "The shopkeeper sighs and offers you a drink for the road.",
            "Крамар зітхає й пропонує напій на дорогу.",
            { health: 1 },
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
  {
    id: "arthur_stone",
    hero: "king-arthur",
    icon: "key",
    tint: "#c2412d",
    weight: 1,
    title: both("The sword in the stone", "Меч у камені"),
    text: both(
      "A mossy stone in a clearing, a bright blade driven deep into it. An old man in a crimson hood sits on it, polishing a pebble and watching you like a cat watches a door.",
      "У лісовій галявині мшистий камінь із глибоко встромленим яскравим клинком. На ньому сидить старий у багряному каптурі, поліруючи камінець і дивлячись на тебе, мов кіт на двері.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Pull the sword", "Висмикнути меч"),
        outcomes: [
          out(
            2,
            "The blade slides out as if it had been waiting. Holding it, you learn a heavy, honest technique.",
            "Клинок виходить так, ніби чекав саме тебе. Тримаючи його, ти вчиш важкий, чесний прийом.",
            { card: "own" },
          ),
          out(
            3,
            "It does not move. The old man applauds your effort and charges a small fee for the show.",
            "Він не рухається. Старий аплодує твоїм зусиллям і бере невелику плату за виставу.",
            { gold: -15, health: -2 },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both("Ask what the stone wants", "Спитати, чого хоче камінь"),
        outcomes: [
          out(
            3,
            "He answers with three riddles. You answer two, and he rewards you with a trick that comes from somewhere older than any court.",
            "Він відповідає трьома загадками. Ти розгадуєш дві, і він винагороджує тебе прийомом, старшим за будь-який двір.",
            { card: "ally" },
          ),
          out(
            2,
            "He tells you the stone wants nothing. Then he laughs for a very long time, and pays you for the joke.",
            "Він каже, що камінь нічого не хоче. Потім дуже довго сміється й платить тобі за жарт.",
            { gold: 20 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Leave a coin at the stone", "Залишити монету біля каменя"),
        cost: 20,
        outcomes: [
          out(
            2,
            "The coin vanishes and something bigger rolls out of the moss.",
            "Монета зникає, а з моху викочується щось більше.",
            { gold: 60 },
          ),
          out(
            2,
            "A forgotten lesson stirs beneath the stone, as though the offering had been noticed.",
            "Під каменем ворушиться забутий урок, ніби подарунок помітили.",
            { card: "any" },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both(
          "Rest in the shade of the blade",
          "Відпочити в тіні клинка",
        ),
        outcomes: [
          out(
            3,
            "The light off the steel is oddly warm. You wake stronger than you lay down.",
            "Світло від сталі дивно тепле. Ти прокидаєшся міцнішим, ніж ліг.",
            { health: 4 },
          ),
        ],
      },
      leave(
        "The old man waves you off. 'Wrong season,' he says.",
        "Старий відмахується від тебе. «Не той сезон», — каже він.",
      ),
    ],
  },
  {
    id: "arthur_round_table",
    hero: "king-arthur",
    icon: "castle",
    tint: "#b5382f",
    weight: 1,
    title: both("The round table", "Круглий стіл"),
    text: both(
      "A great hall with a round oak table and no head seat. A bearded king stands behind an empty chair, hand on his sword, and the knights are staring at you.",
      "Велика зала з круглим дубовим столом без чільного місця. Бородатий король стоїть за порожнім кріслом, поклавши руку на меч, а лицарі дивляться на тебе.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Take the empty seat", "Сісти на вільне місце"),
        outcomes: [
          out(
            3,
            "No seat is higher than another here. A knight leans over and shares the strategy of a hard campaign.",
            "Тут жодне місце не вище за інше. Лицар нахиляється й ділиться стратегією важкого походу.",
            { card: "ally" },
          ),
          out(
            1,
            "You sit in the wrong chair. The table goes quiet, then someone slides a plate your way.",
            "Ти сідаєш не на те місце. Стіл замовкає, потім хтось підсуває тобі тарілку.",
            { health: 2 },
          ),
        ],
      },
      {
        icon: "swordman",
        label: both("Spar a knight", "Позмагатися з лицарем"),
        outcomes: [
          out(
            2,
            "You win the bout and a round of cheers. The loser hands over his coin purse with a bow.",
            "Ти виграєш поєдинок і чуєш оплески. Переможений із поклоном віддає свій гаманець.",
            { gold: 55 },
          ),
          out(
            2,
            "The bout is brutal. You lose the match, but a lesson sticks to the ribs.",
            "Поєдинок жорстокий. Ти програєш, але урок залишається в ребрах.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "laurels",
        label: both("Swear an oath", "Скласти присягу"),
        remove: true,
        gold: 20,
        text: both(
          "You swear to leave an old, unworthy habit behind. The king nods and has the treasurer pay you for it.",
          "Ти присягаєшся залишити старий негідний звичай. Король киває й велить скарбнику заплатити тобі.",
        ),
      },
      {
        icon: "robberMask",
        label: both("Slip into the kitchens", "Прослизнути на кухню"),
        outcomes: [
          out(
            2,
            "A cook feeds you stew and asks no questions.",
            "Кухар годує тебе юшкою й не ставить запитань.",
            { health: 3 },
          ),
          out(
            2,
            "You find a silver goblet and a quiet back door.",
            "Ти знаходиш срібний келих і тихі задні двері.",
            { gold: 35 },
          ),
        ],
      },
      leave(
        "You bow and back out of the hall. The empty chair does not move.",
        "Ти вклоняєшся й задкуєш із зали. Порожній стілець не рухається.",
      ),
    ],
  },
  {
    id: "merlin_cave",
    hero: "king-arthur",
    icon: "pointyHat",
    tint: "#a83a35",
    weight: 1,
    title: both("The crystal cave", "Кришталева печера"),
    text: both(
      "Under a hill, a cave of glass and red light. An old man stirs a pot that has no fire under it, mumbling to the stars on the ceiling. 'Sit,' he says. 'You are early.'",
      "Під пагорбом печера зі скла й червоного світла. Старий помішує казан без вогню під ним і бурмоче зорям на стелі. «Сідай, — каже він. — Ти зарано».",
    ),
    choices: [
      {
        icon: "crystalBall",
        label: both("Look into the crystal", "Зазирнути в кришталь"),
        outcomes: [
          out(
            3,
            "You see a battle that has not happened yet, and you leave knowing exactly how to dodge it.",
            "Ти бачиш битву, якої ще не було, і йдеш, знаючи, як її уникнути.",
            { card: "own" },
          ),
          out(
            2,
            "The crystal shows you too many futures at once. You come out with a headache and fewer coins.",
            "Кришталь показує забагато майбутніх одразу. Ти виходиш із головним болем і меншим гаманцем.",
            { health: -3, gold: -10 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Borrow a spellbook", "Позичити книгу заклять"),
        cost: 25,
        outcomes: [
          out(
            3,
            "A page falls open exactly where you need it, and you learn the technique on it.",
            "Сторінка розкривається саме там, де потрібно, і ти вчиш прийом, що на ній.",
            { card: "any" },
          ),
          out(
            1,
            "The book bites. You learn nothing, but you do learn to respect old books.",
            "Книга кусається. Ти нічого не вчишся, але вчишся поважати старі книги.",
            { health: -2 },
          ),
        ],
      },
      {
        icon: "waterDrop",
        label: both("Drink from the pot", "Випити з казанка"),
        outcomes: [
          out(
            3,
            "It tastes of rain and iron. You feel mended.",
            "Смак як у дощу із залізом. Ти почуваєшся зціленим.",
            { health: 5 },
          ),
          out(
            1,
            "It tastes of nothing. A little later, your purse feels lighter.",
            "Смаку немає. Трохи згодом гаманець стає легшим.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "ghost",
        label: both(
          "Follow the owl out the back",
          "Піти за совою через задній хід",
        ),
        outcomes: [
          out(
            2,
            "The owl leads you to a hollow in the roots, and a coin hoard older than the hill.",
            "Сова веде тебе до дупла серед коренів і до скарбу, старшого за пагорб.",
            { gold: 70 },
          ),
          out(
            2,
            "The owl leads you in circles. At dawn you realize the walk itself was the lesson.",
            "Сова водить тебе колами. На світанку ти розумієш, що сама прогулянка й була уроком.",
            { card: "ally" },
          ),
        ],
      },
      leave(
        "'Come back when it matters,' says the old man, and the cave goes dark.",
        "«Повертайся, коли це матиме значення», — каже старий, і печера темніє.",
      ),
    ],
  },
  {
    id: "alice_tea_party",
    hero: "alice",
    icon: "bread",
    tint: "#e07bb5",
    weight: 1,
    title: both("The never-ending tea party", "Нескінченне чаювання"),
    text: both(
      "A long table in the middle of the road, laid for forty guests and attended by three. A man in a crooked top hat pours tea into a cup that is already full and informs you that it is always six o'clock. A blonde girl in a blue dress stirs her cup with the calm of someone who stopped arguing hours ago.",
      "Посеред дороги стоїть довгий стіл, накритий на сорок гостей, а сидять за ним троє. Чоловік у кривому циліндрі наливає чай у вже повну чашку й повідомляє, що зараз завжди шоста година. Дівчина в блакитній сукні помішує чай із спокоєм людини, яка давно перестала сперечатися.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Take a seat and play along", "Сісти й підіграти"),
        outcomes: [
          out(
            3,
            "You answer a riddle that has no answer, and everyone agrees you were right. The girl shows you a trick over the teacups as a reward.",
            "Ти відповідаєш на загадку, в якої немає відповіді, і всі погоджуються, що ти мав рацію. Дівчина в нагороду показує тобі прийом над чашками чаю.",
            { card: "ally" },
          ),
          out(
            2,
            "The tea is warm and the hours pass wrongly. You leave rested, and a little confused about your purse.",
            "Чай теплий, а години минають неправильно. Ти йдеш відпочилим і трохи спантеличеним щодо свого гаманця.",
            { health: 3, gold: -10 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Pay for a cup of tea", "Заплатити за чашку чаю"),
        cost: 15,
        outcomes: [
          out(
            3,
            "It is the best tea you have ever tasted. Your wounds feel like someone else's problem.",
            "Це найсмачніший чай у твоєму житті. Рани тепер здаються чужою проблемою.",
            { health: 5 },
          ),
          out(
            2,
            "The man in the hat refunds you twice, for reasons of his own.",
            "Чоловік у циліндрі повертає тобі гроші двічі, з власних міркувань.",
            { gold: 40 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Pocket a spoon while they argue",
          "Поцупити ложку, поки вони сперечаються",
        ),
        outcomes: [
          out(
            3,
            "The spoon is solid silver. Nobody notices, because nobody ever notices anything here.",
            "Ложка виявляється зі щирого срібла. Ніхто не помічає, бо тут ніхто нічого не помічає.",
            { gold: 50 },
          ),
          out(
            2,
            "The whole table turns to look at you at the same moment. You are asked to leave, loudly, in verse.",
            "Увесь стіл одночасно обертається до тебе. Тебе просять піти, голосно й віршами.",
            { gold: -15, health: -2 },
          ),
        ],
      },
      leave(
        "You back away. The man in the hat waves goodbye with the teapot, still pouring.",
        "Ти задкуєш. Чоловік у циліндрі махає на прощання чайником, не переставши наливати.",
      ),
    ],
  },
  {
    id: "alice_looking_glass",
    hero: "alice",
    icon: "magnifyingGlass",
    tint: "#6aa7d8",
    weight: 1,
    title: both("The mirror that answers back", "Дзеркало, що відповідає"),
    text: both(
      "A tall mirror leans against a ruined wall, and your reflection is already walking away from you. In the glass, a girl in a blue dress holds out her hand as if the surface were only water.",
      "Високе дзеркало стоїть біля зруйнованої стіни, а твоє відображення вже йде геть від тебе. У склі дівчина в блакитній сукні простягає руку, ніби поверхня лише вода.",
    ),
    choices: [
      {
        icon: "ghost",
        label: both("Step through the glass", "Ступити в дзеркало"),
        outcomes: [
          out(
            3,
            "Everything is the wrong way round, including the rules, and that turns out to favor you. You return with a trick that works in reverse.",
            "Усе навпаки, навіть правила, і це грає тобі на руку. Ти повертаєшся з прийомом, що працює навиворіт.",
            { card: "ally" },
          ),
          out(
            2,
            "You come back out left-handed and missing a few coins from a pocket that was on the right.",
            "Ти виходиш назад лівшею й без кількох монет із кишені, що була праворуч.",
            { gold: -20 },
          ),
          out(
            2,
            "The other side is quiet and cool. You rest there for what feels like a minute and was a whole night.",
            "По той бік тихо й прохолодно. Ти відпочиваєш там, як тобі здається, хвилину, а минула ціла ніч.",
            { health: 4 },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both(
          "Ask your reflection for advice",
          "Попросити поради в відображення",
        ),
        outcomes: [
          out(
            3,
            "It tells you exactly what you were about to do, which is oddly reassuring. Then it shows you how to do it better.",
            "Воно каже тобі саме те, що ти збирався зробити, і це дивно заспокоює. А тоді показує, як зробити це краще.",
            { card: "own" },
          ),
          out(
            2,
            "It tells you that you are the reflection. You decide to think about this later, and feel oddly refreshed.",
            "Воно каже, що це ти відображення. Ти вирішуєш подумати над цим пізніше й дивно бадьорішаєш.",
            { health: 2 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Smash it", "Розбити його"),
        outcomes: [
          out(
            2,
            "Seven years of bad luck turn out to be in coins. Mostly.",
            "Сім років нещастя виявляються в монетах. Здебільшого.",
            { gold: 55 },
          ),
          out(
            3,
            "A thousand shards all look at you at once. You decide never to do that again.",
            "Тисяча уламків одночасно дивиться на тебе. Ти вирішуєш більше так не робити.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You turn your back on the glass. Behind you, the reflection waves politely.",
        "Ти повертаєшся до дзеркала спиною. Позаду відображення ввічливо махає рукою.",
      ),
    ],
  },
  {
    id: "alice_jabberwock",
    hero: "alice",
    icon: "skullCrossedBones",
    tint: "#8a3fb0",
    weight: 1,
    title: both("The Jabberwock's lair", "Лігво Джабервока"),
    text: both(
      "Claws as long as scythes are scraped into the bark of every tree. A great jawed shadow dozes inside a cave, and next to it, a small girl in armor too big for her sharpens a vorpal blade and hums a tune that does not rhyme.",
      "На корі кожного дерева видно подряпини від кігтів завдовжки з коси. У печері дрімає велика щелепата тінь, а поруч мала дівчинка в завеликих латах гострить воргальний меч і наспівує мелодію, що не римується.",
    ),
    choices: [
      {
        icon: "swordman",
        label: both("Fight beside her", "Битися поруч із нею"),
        outcomes: [
          out(
            3,
            "The beast falls with a single clean stroke. She teaches you that stroke so you will remember this fight.",
            "Звір падає від єдиного чистого удару. Вона вчить тебе цього удару, щоб ти пам'ятав цю битву.",
            { card: "ally" },
          ),
          out(
            2,
            "The Jabberwock wakes early. You win, but only just, and the cave has opinions about your ribs.",
            "Джабервок прокидається завчасно. Ти перемагаєш, але ледь-ледь, а печера має свою думку щодо твоїх ребер.",
            { health: -4, gold: 45 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both(
          "Sneak past while it sleeps",
          "Прокрастися, поки він спить",
        ),
        outcomes: [
          out(
            3,
            "You pass a hoard of bones, coins and one very old teacup. The coins are real.",
            "Ти проходиш повз купу кісток, монет і одну дуже стару чашку. Монети справжні.",
            { gold: 50 },
          ),
          out(
            2,
            "A twig snaps. The beast opens one eye, sighs, and goes back to sleep. You are not worth the effort, and you pocket a coin on the way out.",
            "Ламається гілочка. Звір розплющує одне око, зітхає й знову засинає. Ти не вартий зусиль, а на виході підбираєш монету.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both(
          "Offer the creature a snack",
          "Запропонувати створінню перекусити",
        ),
        cost: 10,
        outcomes: [
          out(
            2,
            "It purrs, if that is the word. The girl is furious, but you still learn something about how it moves.",
            "Воно муркоче, якщо це слово тут доречне. Дівчинка розлючена, але ти все одно дізнаєшся дещо про те, як воно рухається.",
            { card: "any" },
          ),
          out(
            3,
            "It eats the snack and your hand briefly. You keep the hand, but not all of the peace of mind.",
            "Воно з'їдає перекус і ненадовго твою руку. Руку ти зберігаєш, а от спокій не весь.",
            { health: -2 },
          ),
        ],
      },
      leave(
        "'Another time,' says the girl, without looking up from her blade.",
        "«Іншим разом», — каже дівчинка, не відриваючись від меча.",
      ),
    ],
  },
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
  {
    id: "mikey_pizza",
    hero: "michelangelo",
    icon: "bread",
    tint: "#f08a24",
    weight: 1,
    title: both("Midnight delivery", "Опівнічна доставка"),
    text: both(
      "A manhole cover lifts and four green hands pass a very large, very warm box up into the street. A cheerful voice from below says that it is for you, and that you should hurry, because a pizza has a very limited window of greatness.",
      "Каналізаційний люк піднімається, і чотири зелені руки передають на вулицю дуже велику й дуже теплу коробку. Веселий голос знизу каже, що це для тебе, і що слід поспішити, бо піца має дуже обмежене вікно величі.",
    ),
    choices: [
      {
        icon: "bread",
        label: both("Dig in right now", "Одразу взятися за піцу"),
        outcomes: [
          out(
            3,
            "It is the best slice of your life. You feel ready for anything, and the voice below tosses up a quick tip as a bonus.",
            "Це найкращий шматок у твоєму житті. Ти почуваєшся готовим до всього, а голос знизу гукає ще й швидку пораду на додачу.",
            { health: 4, card: "ally" },
          ),
          out(
            2,
            "You are far too enthusiastic. There is cheese on your armor for the rest of the journey.",
            "Ти надто завзятий. Решту подорожі на твоїх латах лишається сир.",
            { health: 2 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Tip the delivery crew", "Дати чайові доставці"),
        cost: 15,
        outcomes: [
          out(
            3,
            "The crew whoops. Someone leans out of the manhole to show you a flashy move, followed by a small shower of confetti.",
            "Команда кричить від захвату. Хтось висувається з люка, щоб показати ефектний прийом, а слідом летить легка злива конфетті.",
            { card: "ally" },
          ),
          out(
            2,
            "They give you the secret sauce recipe, and also some gold, which is the real treasure.",
            "Вони віддають тобі рецепт секретного соусу, а ще трохи золота, яке і є справжнім скарбом.",
            { gold: 45 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Ask about the pizza box", "Спитати про коробку"),
        outcomes: [
          out(
            3,
            "A voice says there is a lot more where that came from, then falls silent, mouth full.",
            "Голос каже, що там набагато більше, ніж здається, і замовкає з повним ротом.",
            { gold: 35 },
          ),
          out(
            2,
            "The box turns out to hold only the box. It is delicious cardboard, apparently, and you do feel fuller.",
            "У коробці виявляється лише коробка. Це смачний картон, схоже, і ти справді почуваєшся ситішим.",
            { health: 3 },
          ),
        ],
      },
      leave(
        "You close the box carefully and put it back. The manhole cover drops with a soft, disappointed thunk.",
        "Ти обережно закриваєш коробку й повертаєш її. Люк із тихим розчарованим стуком опускається.",
      ),
    ],
  },
  {
    id: "mikey_sewer",
    hero: "michelangelo",
    icon: "torch",
    tint: "#4a9d4f",
    weight: 1,
    title: both("The sewer dojo", "Канальне додзьо"),
    text: both(
      "Down a ladder, past a drip that has been dripping since before your grandparents, a wide stone room shines with candlelight. Four shapes in orange, purple, blue and red practice in the dark, and one of them, the orange one, waves at you with a nunchaku that does not stop spinning.",
      "Униз по драбині, повз краплю, що капає ще з часів, коли твої бабусі й дідусі були молодими, світиться свічками широка кам'яна кімната. Четверо постатей в оранжевому, фіолетовому, синьому й червоному тренуються в темряві, а одна, оранжева, махає тобі нунчаками, що не припиняють крутитися.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Join the training", "Приєднатися до тренування"),
        outcomes: [
          out(
            3,
            "You learn a move named after a sound effect. It works great, which is the most important thing about it.",
            "Ти вчиш прийом, названий на честь звукового ефекту. Він працює чудово, і це найважливіше.",
            { card: "ally" },
          ),
          out(
            2,
            "You spend two hours getting thrown over a shoulder. You are sore, and a little smarter.",
            "Ти дві години літаєш через плече. Тобі болить, але ти трохи розумніший.",
            { health: -3, card: "own" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Borrow a pizza slice from the table",
          "Позичити шматок піци зі столу",
        ),
        outcomes: [
          out(
            3,
            "Nobody saw you. The slice was still warm. Nobody saw you.",
            "Ніхто тебе не бачив. Шматок був ще теплий. Ніхто тебе не бачив.",
            { health: 3, gold: 20 },
          ),
          out(
            2,
            "A very serious turtle looks at you for a very long time. You pay a small tax in pride.",
            "Дуже серйозна черепаха довго на тебе дивиться. Ти сплачуєш невеликий податок гордістю.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both(
          "Trade stories over a snack",
          "Обмінятися історіями за перекусом",
        ),
        cost: 10,
        outcomes: [
          out(
            3,
            "They tell you everything about the best fights of their lives and show you a few moves. You get a high five too.",
            "Вони розповідають усе про найкращі бої свого життя й показують кілька прийомів. Ще й «дай п'ять» перепадає.",
            { card: "ally" },
          ),
          out(
            2,
            "The orange one slips you a coin 'for the road' and winks, though it is hard to tell with a mask.",
            "Оранжевий потай дає тобі монету «на дорогу» й підморгує, хоча крізь маску важко зрозуміти.",
            { gold: 40 },
          ),
        ],
      },
      leave(
        "'Cowabunga, dude!' calls the orange one from the dark as you climb back up.",
        "«Кавабанґа, друже!» гукає оранжевий із темряви, поки ти видираєшся вгору.",
      ),
    ],
  },
  {
    id: "mikey_party",
    hero: "michelangelo",
    icon: "laurels",
    tint: "#f5b22e",
    weight: 1,
    title: both("The rooftop party", "Вечірка на даху"),
    text: both(
      "Music thumps from a flat rooftop strung with lights. A reporter in a yellow jacket is trying to interview a very tall green party-goer who is balancing a pizza on each hand and has apparently decided to be everyone's best friend.",
      "З плаского даху, обвішаного ліхтариками, лунає музика. Репортерка в жовтій куртці намагається взяти інтерв'ю в дуже високого зеленого гостя, що балансує по піці на кожній руці й, схоже, вирішив стати найкращим другом для всіх.",
    ),
    choices: [
      {
        icon: "cardPlay",
        label: both("Join the dance floor", "Піти танцювати"),
        outcomes: [
          out(
            3,
            "Three songs later you have new friends, and one of them shows you a dance step that turns out to be a fighting move.",
            "Через три пісні в тебе нові друзі, і один із них показує танцювальний рух, що виявляється бойовим прийомом.",
            { card: "ally", health: 2 },
          ),
          out(
            2,
            "You dance extremely well for a stranger. The crowd tips you generously.",
            "Ти танцюєш неймовірно добре для незнайомця. Натовп щедро кидає тобі чайові.",
            { gold: 45 },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both(
          "Help the reporter with her interview",
          "Допомогти репортерці з інтерв'ю",
        ),
        outcomes: [
          out(
            3,
            "She leans in and shares a tip with a wink. 'You never know when you might need a story,' she says.",
            "Вона нахиляється й підморгуючи ділиться порадою. «Ніколи не знаєш, коли знадобиться історія», — каже вона.",
            { card: "ally" },
          ),
          out(
            2,
            "The tall green guest hijacks the camera and tells everyone about his favorite toppings. It goes viral. You are paid in coins, not fame.",
            "Високий зелений гість перехоплює камеру й розповідає всім про свої улюблені начинки. Це набирає популярності. Тобі платять монетами, а не славою.",
            { gold: 35 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Buy a round for everyone", "Купити всім по колу"),
        cost: 25,
        outcomes: [
          out(
            3,
            "The rooftop erupts. A tall green guest gives you a bear hug and a quick lesson, and you walk away feeling excellent.",
            "Дах вибухає. Високий зелений гість обіймає тебе й дає швидкий урок, а ти йдеш, почуваючись чудово.",
            { card: "ally", health: 3 },
          ),
          out(
            2,
            "Someone buys the next round with a huge tip. Net result: you are ahead, by a lot.",
            "Хтось ставить наступне коло й залишає гору чайових. Підсумок: ти в плюсі, і то вельми.",
            { gold: 60 },
          ),
        ],
      },
      leave(
        "You slip away before the confetti cannon goes off. You still get covered, but you are far away.",
        "Ти тихо йдеш, поки не вистрілила конфетті-гармата. Конфетті все одно тебе накриває, але ти вже далеко.",
      ),
    ],
  },
];

export const eventArts = {
  chest: "Blackbeard/plunder",
  well: "The Genie/three_wishes",
  hermit: "Doctor Strange/master_of_kamar_taj",
  gambler: "Annie Christmas/the_turn_and_the_river",
  pawn: "Luke Cage/get_paid",
  library: "Doctor Strange/eye_of_agamotto",
  altar: "Dracula/baptism_of_blood",
  traveler: "Chupacabra/traveler_of_the_night",
  shrine: "Oda Nobunaga/sun_and_moon",
  blackbeard: "Blackbeard/scourge_of_the_seven_seas",
  excalibur: "Tomoe Gozen/flash_of_steel",
  pandora: "Pandora/heras_curiosity",
  peaches: "Sun Wukong/72_transformations",
  houdini: "Harry Houdini/grand_escape",
  sherwood: "Robin Hood/piercing_shot",
  jekyll: "Dr. Jill Trent/stasis_diffuser",
  dracula: "Dracula/look_into_my_eyes",
  alice: "Black Panther/cat_like_reflexes",
  genie: "The Genie/careful_what_you_wish_for",
  loki: "Loki/looking_for_trouble",
  raptors: "Raptors/ambush",
  medusa: "Luke Cage/still_standing",
  wakanda: "Black Panther/vibranium_shockwave",
  strange: "Doctor Strange/the_rings_of_raggadorr",
  mead: "Loki/fall_of_balder",
  invisible: "Invisible Man/impossible_to_see",
  hamlet: "Hamlet/to_sleep_perchance_to_dream",
  "raptors-nest": "Raptors/they_remember",
  msmarvel: "Donatello/party_wagon",
  spiderman: "Spiderman/thwip",
  tomoe: "Tomoe Gozen/a_worthy_opponent",
  soldier: "Winter Soldier/born_in_the_barracks",
  jill: "Dr. Jill Trent/utility_belt",
  wyatt: "Wyatt Earp/gunfight_at_the_ok_corral",
  venom: "Agent Venom/grasping_tendrils",
  spiderman_snapshot: "Spiderman/friendly_neighborhood_spider_man",
  invisible_tavern_cards: "Invisible Man/lurking",
  hamlet_poison_cup: "Hamlet/uncertain_doom",
  hamlet_broken_mirror: "Hamlet/method_in_the_madness",
  raptors_alpha_stare: "Raptors/clever_girl",
  shehulk_court: "She-Hulk/lady_justice",
  lukecage_wall: "Luke Cage/power_man",
  annie_riverboat: "Annie Christmas/mississippi_queen",
  oda_tea: "Oda Nobunaga/patience_and_strategy",
  dracula_crypt: "Dracula/mistform",
  dracula_feast: "Dracula/thirst_for_sustenance",
  annie_lagniappe: "Annie Christmas/lagniappe",
  annie_bayou: "Annie Christmas/long_shot",
  oda_gunsmith: "Oda Nobunaga/lightning_and_thunder",
  oda_gate: "Oda Nobunaga/fire_and_flames",
  chupacabra_roof: "Chupacabra/ambush",
  chupacabra_market: "Chupacabra/unsettle",
  shehulk_gala: "She-Hulk/jennifer_walters_esq",
  shehulk_storm: "She-Hulk/the_savage_she_hulk",
  lukecage_barber: "Luke Cage/trash_talk",
  lukecage_bounty: "Luke Cage/hero_for_hire",
  chupacabra_pen: "Chupacabra/feeding",
  arthur_stone: "King Arthur/excalibur",
  arthur_round_table: "King Arthur/divine_intervention",
  merlin_cave: "King Arthur/prophecy",
  sinbad_harbor: "Sinbad/voyage_to_the_island_that_was_a_whale",
  sinbad_roc: "Sinbad/voyage_to_the_valley_of_the_giant_snakes",
  sinbad_bazaar: "Sinbad/riches_beyond_compare",
  medusa_statues: "Medusa/gaze_of_stone",
  medusa_harpies: "Medusa/the_hounds_of_mighty_zeus",
  medusa_mirror: "Medusa/a_momentary_glance",
  alice_tea_party: "Alice/mad_as_a_hatter",
  alice_looking_glass: "Alice/looking_glass",
  alice_jabberwock: "Alice/jaws_that_bite",
  moon_three_faces: "Moon Knight/im_not_real",
  moon_rooftops: "Moon Knight/travelers_of_the_night",
  moon_therapy: "Moon Knight/madness_will_keep_you_alive",
  mikey_pizza: "Michelangelo/guaranteed_delivery",
  mikey_sewer: "Michelangelo/heroes_in_a_half_shell",
  mikey_party: "Michelangelo/michelangelo_is_a_party_dude",
};
