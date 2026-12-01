import { both, out, leave } from "../helpers.js";

export const cloak_daggerEvents = [
  {
    id: "cd_shadow",
    hero: "cloak-dagger",
    icon: "ghost",
    tint: "#3d4f8a",
    weight: 1,
    title: both("The living shadow", "Жива тінь"),
    text: both(
      "Your own shadow stretches across the alley and keeps going long after you stop. At its end stands a tall figure in a vast dark cloak. He says the darkness inside him is hungry, and asks whether you would like to step through it.",
      "Твоя власна тінь простягається провулком і рухається далі, навіть коли ти зупиняєшся. На її кінці стоїть висока постать у величезному темному плащі. Він каже, що темрява в ньому голодна, і питає, чи не хочеш ти пройти крізь неї.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Step into the dark", "Ступити в темряву"),
        outcomes: [
          out(
            3,
            "Cold, silence, and then you are somewhere else entirely. You carry a little of that darkness out with you, ready to use.",
            "Холод, тиша, а потім ти зовсім в іншому місці. Ти виносиш із собою трохи цієї темряви, готової до бою.",
            { card: "ally" },
          ),
          out(
            2,
            "The dark takes something from you before it lets you go. You come out shivering.",
            "Темрява забирає щось у тебе, перш ніж відпустити. Ти виходиш тремтячи.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Offer him company", "Запропонувати йому компанію"),
        outcomes: [
          out(
            3,
            "He talks for a long time about loneliness. When he leaves, his hunger seems quieter, and your wounds have closed.",
            "Він довго розповідає про самотність. Коли він іде, його голод ніби тихшає, а твої рани затягуються.",
            { health: 5 },
          ),
          out(
            2,
            "He thanks you with a coin pulled from somewhere deep inside the cloak.",
            "Він дякує тобі монетою, витягнутою кудись із глибини плаща.",
            { gold: 35 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Feed the darkness a bad habit",
          "Віддати темряві погану звичку",
        ),
        remove: true,
        gold: 0,
        text: both(
          "The darkness swallows it whole. You do not miss it at all.",
          "Темрява ковтає її цілком. Ти зовсім за нею не сумуєш.",
        ),
      },
      leave(
        "You walk the other way. Your shadow takes a moment to follow.",
        "Ти йдеш в інший бік. Твоя тінь іде за тобою не одразу.",
      ),
    ],
  },
  {
    id: "cd_light",
    hero: "cloak-dagger",
    icon: "sun",
    tint: "#cfe4ff",
    weight: 1,
    title: both("The living light", "Живе світло"),
    text: both(
      "In a ruined church, a young woman glows so brightly that the broken windows shine again. Knives of white light float around her like a slow halo. She says she can heal you, but the light does not always know when to stop.",
      "У зруйнованій церкві молода жінка сяє так яскраво, що розбиті вітражі знову світяться. Довкола неї, мов повільний німб, ширяють ножі з білого світла. Вона каже, що може тебе вилікувати, але світло не завжди знає, коли зупинитися.",
    ),
    choices: [
      {
        icon: "firstAidKit",
        label: both("Accept the healing", "Прийняти зцілення"),
        outcomes: [
          out(
            3,
            "Warmth floods every wound. You feel newer than you have in years.",
            "Тепло заливає кожну рану. Ти почуваєшся оновленим, як не почувався роками.",
            { health: 8 },
          ),
          out(
            2,
            "The light burns a little on the way out, but it leaves you stronger.",
            "Світло трохи пече, коли виходить, але залишає тебе сильнішим.",
            { health: 3, card: "own" },
          ),
        ],
      },
      {
        icon: "punch",
        label: both("Ask her to teach you", "Попросити її навчити тебе"),
        outcomes: [
          out(
            3,
            "She shows you how to throw light like a blade. Your hands still tingle afterwards.",
            "Вона показує, як метати світло, мов клинок. Твої руки ще довго поколюють.",
            { card: "ally" },
          ),
          out(
            2,
            "One of the knives goes wide and grazes you. She is very apologetic and pays for a bandage.",
            "Один із ножів летить повз і зачіпає тебе. Вона дуже перепрошує й платить за пов'язку.",
            { health: -3, gold: 30 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Donate to the church", "Пожертвувати на церкву"),
        cost: 15,
        outcomes: [
          out(
            3,
            "The light grows brighter, and something of it stays with you.",
            "Світло стає яскравішим, і частина його залишається з тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "You feel lighter in your purse and in your heart.",
            "Тобі стає легше і в гаманці, і на серці.",
            { health: 5 },
          ),
        ],
      },
      leave(
        "You shield your eyes and leave. The glow lingers on your skin for an hour.",
        "Ти прикриваєш очі й ідеш. Сяйво ще годину лишається на твоїй шкірі.",
      ),
    ],
  },
  {
    id: "cd_dimension",
    hero: "cloak-dagger",
    icon: "uncertainty",
    tint: "#1f2a4d",
    weight: 1,
    title: both("The darkforce dimension", "Вимір темної сили"),
    text: both(
      "The road ends at a wall of perfect black, rippling like water. Somewhere inside, voices whisper about treasures lost in the dark, and about travelers who never found the way out.",
      "Дорога впирається в стіну досконалої чорноти, що брижиться, мов вода. Десь усередині шепочуть голоси про скарби, загублені в темряві, і про мандрівників, які так і не знайшли виходу.",
    ),
    choices: [
      {
        icon: "robberHand",
        label: both("Reach in for treasure", "Сягнути по скарб"),
        outcomes: [
          out(
            3,
            "Your hand closes around a heavy purse. You pull it out before the dark notices.",
            "Твоя рука стискає важкий гаманець. Ти витягаєш його, поки темрява не помітила.",
            { gold: 55 },
          ),
          out(
            2,
            "Something in the dark grabs back. You keep the purse, but not without a fight.",
            "Щось у темряві хапає у відповідь. Гаманець ти залишаєш собі, але не без боротьби.",
            { health: -5, gold: 30 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Walk through to the other side", "Пройти на інший бік"),
        outcomes: [
          out(
            3,
            "You come out far ahead, with a new way of moving that feels like cheating.",
            "Ти виходиш далеко попереду, з новим способом рухатися, схожим на шахрайство.",
            { card: "ally" },
          ),
          out(
            2,
            "You get lost for what feels like days. When you emerge, you are tired but wiser.",
            "Ти блукаєш, здається, кілька днів. Коли виходиш, ти втомлений, але мудріший.",
            { health: -3, card: "own" },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Light a torch and wait", "Запалити смолоскип і чекати"),
        outcomes: [
          out(
            3,
            "The dark shrinks from the flame and leaves a few lost coins behind.",
            "Темрява відступає від вогню й залишає кілька загублених монет.",
            { gold: 30 },
          ),
          out(
            2,
            "Nothing happens. You rest by the fire and feel better for it.",
            "Нічого не стається. Ти відпочиваєш біля вогню, і тобі стає краще.",
            { health: 4 },
          ),
        ],
      },
      leave(
        "You turn away. The black wall ripples once, as if disappointed.",
        "Ти відвертаєшся. Чорна стіна один раз брижиться, ніби розчарована.",
      ),
    ],
  },
];
