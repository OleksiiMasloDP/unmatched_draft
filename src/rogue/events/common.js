import { both, out, nothing } from "./helpers.js";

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
            "The chest is empty, but the lid is lined with good leather. You patch your gear with it.",
            "Скриня порожня, але віко оббите доброю шкірою. Ти латаєш нею спорядження.",
            { maxHp: 2 },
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
          out(
            2,
            "Only ripples answer, yet the cold water on your face washes away the ache of the road.",
            "Відповідають лише кола на воді, але холодна вода змиває втому з дороги.",
            { first: "p1" },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both(
          "Lean over and look at your reflection",
          "Нахилитися й глянути на своє відображення",
        ),
        outcomes: [
          out(
            2,
            "Old lessons surface in your mind.",
            "У пам'яті спливають давні уроки.",
            { card: "own" },
          ),
          out(
            2,
            "A few coins slip from your pocket and join the others at the bottom.",
            "Кілька монет вислизають із кишені й лягають на дно до решти.",
            { gold: -10 },
          ),
          out(
            1,
            "The water shows someone else's face: the one who waits for you down the road. And his weak spot.",
            "Вода показує чуже обличчя: того, хто чекає на тебе далі. І його слабке місце.",
            { foe: -1 },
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
          "His tale makes one of your moves seem pointless. You give it up.",
          "Після його розповіді один із твоїх прийомів здається безглуздим. Ти від нього відмовляєшся.",
        ),
      },
      {
        icon: "campfire",
        label: both(
          "Sit by his fire in silence",
          "Мовчки посидіти біля його вогню",
        ),
        outcomes: [
          out(
            1,
            "He rewards your patience with a lesson from your own arsenal.",
            "Він віддячує за терпіння уроком із твого власного арсеналу.",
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
            "The dice betray you. He pockets your bet, but laughs and tosses back a few coins for the road.",
            "Кості зраджують тебе. Він забирає ставку, але сміється й кидає кілька монет на дорогу.",
            { gold: 8 },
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
            "Snake eyes. Your stake is gone, but you saw how he palms the dice. You will not fall for it again.",
            "Дві одиниці. Ставка зникла, але ти помітив, як він ховає кості в долоні. Більше не попадешся.",
            { card: "any" },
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
            "You lose a few coins, but his bluffing tells you something about feints.",
            "Ти втрачаєш кілька монет, але його блеф дечого вчить про фінти.",
            { card: "any" },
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
            "The coin vanishes, and a faint warmth spreads through your chest.",
            "Монета зникає, а в грудях розливається легке тепло.",
            { maxHp: 2 },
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
        icon: "magnifyingGlass",
        label: both(
          "Pick up the peach that fell by itself",
          "Підняти персик, що впав сам",
        ),
        outcomes: [
          out(
            3,
            "Warmth and clarity flood you. An old move feels new again.",
            "Тепло й ясність заливають тебе. Старий прийом знов здається новим.",
            { card: "own" },
          ),
          out(
            1,
            "The keeper of the tree steps out from behind the trunk and names a price.",
            "З-за стовбура виходить сторож дерева й називає ціну.",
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
            "He surfaces five minutes late, soaked and furious. You lose the bet, but he shows you the trick with the lock out of spite.",
            "Він випливає на п'ять хвилин пізніше, мокрий і розлючений. Ставка програна, але він назло показує тобі фокус із замком.",
            { card: "ally" },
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
            "Your arrow lands in the mud. The crowd roars and someone buys you a drink out of pity.",
            "Твоя стріла падає в багнюку. Натовп ревить, а хтось зі співчуття пригощає тебе.",
            { health: 2 },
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
            "A strong gust of wind throws his shot. You lose, but the archer splits his prize with you.",
            "Сильний порив вітру збиває його постріл. Ти програєш, але лучник ділиться з тобою призом.",
            { gold: 10 },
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
            { maxHp: -1 },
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
            "He wins and pockets your coins with a bow. On the way out you notice he left something in your pocket.",
            "Він виграє й ховає твої монети з уклоном. Дорогою ти помічаєш, що він дещо залишив у твоїй кишені.",
            { card: "ally" },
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
        icon: "knapsack",
        label: both(
          "Throw your pack as far as you can",
          "Кинути торбу якнайдалі",
        ),
        cost: 10,
        outcomes: [
          out(
            3,
            "They tear the pack apart. You slip away unhurt and find a dropped purse on the trail.",
            "Вони роздирають торбу. Ти вислизаєш неушкодженим і знаходиш на стежці загублений гаманець.",
            { gold: 15 },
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
            first: "p2",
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
            "A fake. The trader is already gone, but the shard is sharp enough to sell to a less careful buyer.",
            "Підробка. Торговця вже немає, але уламок досить гострий, щоб продати менш уважному покупцеві.",
            { gold: 12 },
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
        icon: "laurels",
        label: both("Raise a toast to the fallen", "Підняти кубок за полеглих"),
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
            "You wake up with no memory, a fine hangover and a new move you apparently showed everyone.",
            "Ти прокидаєшся без спогадів, з чудовим похміллям і новим прийомом, який ти, схоже, всім показував.",
            { card: "any", health: -2 },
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
            "The voice takes your coin and says nothing more. In the morning chalk arrows point around every trap ahead.",
            "Голос бере монету й більше нічого не каже. Уранці крейдяні стрілки ведуть тебе повз кожну пастку.",
            { first: "p1" },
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
          out(
            1,
            "Wall-crawling beats you, but the climb was a good workout.",
            "Лазіння стінами перемагає тебе, але підйом був гарним тренуванням.",
            { maxHp: 2 },
          ),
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
            "She respects an honest traveler, lets you pass and tells you where the next ambush lies.",
            "Вона поважає чесних мандрівників, пропускає тебе й каже, де чекає наступна засідка.",
            { first: "p1" },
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
        icon: "uncertainty",
        label: both("Buy the vial with no label", "Купити флакон без етикетки"),
        cost: 25,
        outcomes: [
          out(
            2,
            "Your head clears at once. She adds a free lesson.",
            "У голові одразу яснішає. Вона додає безкоштовний урок.",
            { card: "any" },
          ),
          out(
            1,
            "It tastes terrible. By evening your skin feels strangely tough.",
            "На смак жахливо. До вечора шкіра стає дивно міцною.",
            { maxHp: 3 },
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
            "The lawman is faster. You lose the bet, but the bartender slides a few coins back to you.",
            "Шериф швидший. Ти програєш ставку, але бармен підсовує тобі кілька монет назад.",
            { gold: 10 },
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
            { first: "p2" },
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
            { maxHp: -1 },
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
            { lose: true },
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
            { first: "p1" },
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
        icon: "ghost",
        label: both("Slip into an empty boat", "Прослизнути в порожній човен"),
        outcomes: [
          out(
            3,
            "The tide carries you past two guard posts before you wake up.",
            "Поки ти спиш, течія проносить тебе повз дві застави.",
            { first: "p1" },
          ),
          out(
            2,
            "In the fog the oars move by themselves. On shore your hands remember a different move.",
            "У тумані весла рухаються самі. На березі руки пам'ятають уже інший прийом.",
            { lose: true, card: "any" },
          ),
        ],
      },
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
            "The gift is accepted with a screech, and a shiny trinket drops from the nest.",
            "Дар приймають вереском, а з гнізда падає блискуча дрібничка.",
            { gold: 15 },
          ),
        ],
      },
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
        icon: "magnifyingGlass",
        label: both("Follow the strangest smell", "Піти на найдивніший запах"),
        outcomes: [
          out(
            3,
            "A silent old woman hands you a red pepper. You cry for an hour and come out tougher.",
            "Мовчазна стара простягає тобі червоний перець. Ти плачеш годину й виходиш міцнішим.",
            { maxHp: 3 },
          ),
          out(
            2,
            "The trail ends behind the stalls, where someone has dropped a purse.",
            "Слід уривається за рядами, де хтось загубив гаманець.",
            { gold: 25 },
          ),
          out(
            1,
            "It is incense. You wake up on a bench, and one of your moves is gone from memory.",
            "Це були пахощі. Ти прокидаєшся на лавці, а один із прийомів вивітрився з пам'яті.",
            { lose: true },
          ),
        ],
      },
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
            "She talks for an hour about the mistake each statue made. You remember every one.",
            "Вона годину розповідає, якої помилки припустилася кожна статуя. Ти запам'ятовуєш усі.",
            { foe: -1 },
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
            { first: "p2" },
          ),
        ],
      },
      {
        icon: "knapsack",
        label: both(
          "Put your pack down and step back",
          "Покласти торбу й відступити",
        ),
        outcomes: [
          out(
            3,
            "They turn everything inside out and, to your surprise, teach you a dive in return.",
            "Вони перевертають усе догори дном і, на твій подив, навзамін учать тебе пікірувати.",
            { card: "ally" },
          ),
          out(
            2,
            "They take nothing you would miss. A small chest is left on your path.",
            "Нічого потрібного вони не забирають. На твоїй стежці лишається маленька скринька.",
            { gold: 30 },
          ),
        ],
      },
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
            { first: "p2" },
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
            { first: "p1" },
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
        icon: "twoCoins",
        label: both("Toss a coin into his fire", "Кинути монету в його вогонь"),
        cost: 5,
        outcomes: [
          out(
            3,
            "The flames turn green and show you who is waiting down the road.",
            "Полум'я зеленіє й показує, хто чекає на тебе попереду.",
            { foe: -1 },
          ),
          out(
            2,
            "He laughs and rakes a handful of coins out of the ashes. You are not the first to try.",
            "Він сміється й вигрібає з попелу жменю монет. Ти не перший, хто так пробує.",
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
            "He was never asleep. He takes your purse, counts out his share and wishes you good night.",
            "Він і не спав. Він бере твій гаманець, відраховує свою частку й бажає доброї ночі.",
            { gold: -20 },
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
        icon: "ghost",
        label: both(
          "Spend the night among the banners",
          "Заночувати серед прапорів",
        ),
        outcomes: [
          out(
            3,
            "Until dawn the dead argue about your stance. By morning you know they are right.",
            "До світанку мертві сперечаються про твою стійку. На ранок ти розумієш, що вони мають рацію.",
            { card: "own" },
          ),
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
            "A fair swap. The dried root keeps you alert for days.",
            "Чесний обмін. Від сушеного кореня ти кілька днів напоготові.",
            { first: "p1" },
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
            first: "p2",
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
            { gold: -20 },
          ),
        ],
      },
    ],
  },
];
