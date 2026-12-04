import { both, out, leave } from "../helpers.js";

export const georgeWashingtonEvents = [
  {
    id: "washington_lantern",
    hero: "george-washington",
    icon: "candleFlame",
    tint: "#2f4a8a",
    weight: 1,
    title: both("A signal in the dark", "Сигнал у темряві"),
    text: both(
      "A man in a tricorn hat raises a lantern three times toward the far shore. When he notices you, he lowers it slowly and asks, very quietly, which side you are on.",
      "Чоловік у трикутці тричі піднімає ліхтар у бік протилежного берега. Помітивши тебе, він повільно опускає його й дуже тихо питає, на чиєму ти боці.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Carry a message for him", "Віднести його повідомлення"),
        outcomes: [
          out(
            3,
            "The message arrives on time. A grateful contact teaches you to strike where no one is looking.",
            "Повідомлення приходить вчасно. Вдячний зв'язковий вчить тебе бити туди, куди ніхто не дивиться.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "A patrol stops you on the road. You talk your way out, barely.",
            "Патруль зупиняє тебе на дорозі. Ти ледве відбріхуєшся.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell what you saw", "Продати побачене"),
        outcomes: [
          out(
            2,
            "The other side pays in good coin.",
            "Інший бік платить добрими монетами.",
            { gold: 40 },
          ),
          out(
            3,
            "He was expecting that. His friends find you before you reach the buyer.",
            "Він на це чекав. Його друзі знаходять тебе раніше, ніж ти дістаєшся покупця.",
            { health: -6 },
          ),
        ],
      },
      leave(
        "You saw nothing. You tell him so, and he nods.",
        "Ти нічого не бачив. Ти так йому й кажеш, і він киває.",
      ),
    ],
  },
  {
    id: "washington_allies",
    hero: "george-washington",
    icon: "shakingHands",
    tint: "#e0603a",
    weight: 1,
    title: both("Friends in every town", "Друзі в кожному місті"),
    text: both(
      "In a crowded square, a stranger brushes past and slips a folded note into your pocket. It names an inn, a password and a room where a friend of the cause will be waiting.",
      "На людній площі незнайомець проходить повз і непомітно кладе тобі в кишеню складену записку. У ній назва заїзду, пароль і кімната, де чекатиме друг справи.",
    ),
    choices: [
      {
        icon: "openBook",
        label: both("Go to the inn", "Піти до заїзду"),
        outcomes: [
          out(
            3,
            "A warm meal, a clean bed and a lesson in fighting alongside allies you never see.",
            "Гаряча вечеря, чисте ліжко й урок, як битися пліч-о-пліч із союзниками, яких ти не бачиш.",
            { card: "ally", health: 3 },
          ),
          out(
            2,
            "The password was wrong. The room was full of redcoats.",
            "Пароль був не той. Кімната була повна червоних мундирів.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Burn the note", "Спалити записку"),
        outcomes: [
          out(
            3,
            "Wise. Later you hear the inn was raided. You keep your purse and your head.",
            "Мудро. Згодом ти чуєш, що заїзд обшукали. Ти зберігаєш і гаманець, і голову.",
            { health: 3 },
          ),
          out(
            2,
            "You never learn what you missed, but your caution keeps you out of an ambush.",
            "Ти так і не дізнаєшся, що пропустив, але обережність вберігає тебе від засідки.",
            { health: 3 },
          ),
        ],
      },
      leave(
        "You leave the note on a bench for someone else to find.",
        "Ти залишаєш записку на лавці для когось іншого.",
      ),
    ],
  },
  {
    id: "washington_fuse",
    hero: "george-washington",
    icon: "skullCrossedBones",
    tint: "#c0392b",
    weight: 1,
    title: both("The long fuse", "Довгий гніт"),
    text: both(
      "A lit fuse snakes across the floor of an armory toward a stack of powder kegs. Three soldiers in red coats are still inside, arguing, unaware.",
      "Запалений гніт в'ється підлогою арсеналу до штабеля порохових бочок. Троє солдатів у червоних мундирах досі всередині, сперечаються й нічого не помічають.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Let it burn and run", "Дати догоріти й тікати"),
        outcomes: [
          out(
            3,
            "The blast lights up the night. In the confusion, you grab their pay chest.",
            "Вибух освітлює ніч. У метушні ти хапаєш їхню скриню з платнею.",
            { gold: 40, health: -2 },
          ),
          out(
            2,
            "You were not far enough away.",
            "Ти відбіг недостатньо далеко.",
            { health: -7 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Stamp out the fuse", "Затоптати гніт"),
        outcomes: [
          out(
            3,
            "The soldiers never learn how close it was. Whoever lit it leaves you a sign of respect.",
            "Солдати так і не дізнаються, як близько все було. Той, хто запалив, залишає тобі знак поваги.",
            { card: "ally" },
          ),
          out(
            2,
            "They spot you crouching by their powder and assume the worst.",
            "Вони помічають тебе біля пороху й думають найгірше.",
            { health: -4 },
          ),
        ],
      },
      leave(
        "You walk away quickly and do not look back.",
        "Ти швидко йдеш і не озираєшся.",
      ),
    ],
  },
];
