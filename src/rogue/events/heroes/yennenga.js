import { both, out } from "../helpers.js";

export const yennengaEvents = [
  {
    id: "yennenga_stallion",
    hero: "yennenga",
    icon: "horseHead",
    tint: "#5b6bd6",
    weight: 1,
    title: both("The black stallion", "Чорний жеребець"),
    text: both(
      "A riderless black stallion thunders out of the savanna and stops right in front of you, snorting. Its saddle is decorated with gold, and a quiver of arrows still hangs from it.",
      "Чорний жеребець без вершника вилітає із савани й зупиняється просто перед тобою, пирхаючи. Його сідло прикрашене золотом, а на ньому досі висить сагайдак зі стрілами.",
    ),
    choices: [
      {
        icon: "horseHead",
        label: both("Try to ride it", "Спробувати осідлати"),
        outcomes: [
          out(
            3,
            "It lets you on and teaches you how to charge straight through a line of enemies.",
            "Він дозволяє сісти верхи й навчає тебе прориватися крізь ворожий стрій.",
            { card: "ally" },
          ),
          out(
            2,
            "It throws you into the thorns and gallops off.",
            "Він скидає тебе в терен і мчить геть.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Take the gold fittings", "Зняти золоті прикраси"),
        outcomes: [
          out(
            3,
            "The stallion stands patiently while you work. The gold is real.",
            "Жеребець терпляче стоїть, поки ти працюєш. Золото справжнє.",
            { gold: 35 },
          ),
          out(
            2,
            "It does not like that at all.",
            "Йому це геть не подобається.",
            { health: -5, gold: 10 },
          ),
        ],
      },
    ],
  },
  {
    id: "yennenga_hunt",
    hero: "yennenga",
    icon: "bowArrow",
    tint: "#e0a64a",
    weight: 1,
    title: both("The hunt", "Полювання"),
    text: both(
      "A barefoot huntress with a bow races alongside a great golden cat through the tall grass. She slows down just long enough to call out that there is plenty of game for two.",
      "Боса мисливиця з луком мчить крізь високу траву пліч-о-пліч із великим золотим звіром. Вона пригальмовує рівно настільки, щоб гукнути, що здобичі вистачить на двох.",
    ),
    choices: [
      {
        icon: "bowArrow",
        label: both("Join the hunt", "Приєднатися до полювання"),
        outcomes: [
          out(
            3,
            "You keep up, barely. She shows you how to strike twice before the prey reacts.",
            "Ти ледве встигаєш. Вона показує, як ударити двічі, перш ніж здобич отямиться.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "The cat decides you are the prey.",
            "Звір вирішує, що здобич — це ти.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "campfire",
        label: both("Prepare the camp", "Підготувати табір"),
        outcomes: [
          out(
            3,
            "They return at dawn and rub the ash of your fire into your skin. It is an honor, and it holds.",
            "Вони повертаються на світанку й втирають попіл твого вогнища тобі в шкіру. Це честь, і вона тримається.",
            { maxHp: 3 },
          ),
          out(
            2,
            "They never come back. You keep what they left behind.",
            "Вони так і не повертаються. Ти забираєш те, що вони залишили.",
            { gold: 20 },
          ),
        ],
      },
    ],
  },
  {
    id: "yennenga_volley",
    hero: "yennenga",
    icon: "crossedSwords",
    tint: "#4a7fd0",
    weight: 1,
    title: both("Arrows from the reeds", "Стріли з очерету"),
    text: both(
      "A warrior kneels in the shallows of a river, arms raised. Silent archers rise from the reeds around her, their bows drawn toward the far bank, where something large is moving.",
      "Воїтелька стоїть на колінах на мілководді, піднявши руки. Довкола неї з очерету безшумно підводяться лучники з натягнутими луками, націленими на протилежний берег, де рухається щось велике.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Stand with them", "Стати поруч із ними"),
        outcomes: [
          out(
            3,
            "The volley lands as one. Afterwards they teach you how to strike from where no one expects.",
            "Залп лягає як один. Потім вони вчать тебе бити звідти, звідки ніхто не чекає.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "Something answers from the far bank, and it aims better than you would like.",
            "З того берега відповідають, і цілять краще, ніж тобі хотілося б.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Collect spent arrows", "Зібрати випущені стріли"),
        outcomes: [
          out(
            3,
            "Fine arrowheads, worth a good price at any market.",
            "Добрі наконечники, за які на будь-якому ринку дадуть гарну ціну.",
            { gold: 30 },
          ),
          out(
            2,
            "One of them was not spent yet.",
            "Одна стріла ще не була випущена.",
            { health: -3 },
          ),
        ],
      },
    ],
  },
];
