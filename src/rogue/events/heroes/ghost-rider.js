import { both, out, leave } from "../helpers.js";

export const ghost_riderEvents = [
  {
    id: "rider_highway",
    hero: "ghost-rider",
    icon: "footsteps",
    tint: "#ff7a1a",
    weight: 1,
    title: both("The burning highway", "Палаюче шосе"),
    text: both(
      "A roar splits the night. A motorcycle with wheels of fire skids to a stop beside you, chains rattling on its frame. The rider has no face, only a burning skull, and he jerks his head at the empty seat behind him.",
      "Ніч розриває гуркіт. Поруч із тобою, брязкаючи ланцюгами, зупиняється мотоцикл із вогняними колесами. У вершника немає обличчя, лише палаючий череп, і він кивком показує на порожнє сидіння позаду.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Ride with him", "Поїхати з ним"),
        outcomes: [
          out(
            3,
            "You tear across the land faster than thought. When he drops you off, you know how to hit like a storm of fire.",
            "Ви мчите крізь землі швидше за думку. Коли він висаджує тебе, ти вже вмієш бити, мов вогняна буря.",
            { card: "ally" },
          ),
          out(
            2,
            "You hold on for dear life. The flames singe you, but you arrive far ahead of schedule with a pocket full of scorched coins.",
            "Ти тримаєшся з усіх сил. Полум'я обпікає тебе, але ти прибуваєш значно раніше, ще й із кишенею обвуглених монет.",
            { health: -3, gold: 40 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Point him at the bandits", "Вказати йому на розбійників"),
        outcomes: [
          out(
            3,
            "The bandits' camp burns in minutes. Their loot is yours, and nobody is left to argue.",
            "Табір розбійників згоряє за кілька хвилин. Їхня здобич твоя, і сперечатися нікому.",
            { gold: 55 },
          ),
          out(
            2,
            "He looks at the bandits, then at you, for a very long moment. You feel every lie you ever told. Then he rides off.",
            "Він довго дивиться на розбійників, а потім на тебе. Ти відчуваєш кожну брехню, яку колись сказав. Потім він їде геть.",
            { health: -4, gold: 20 },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Warm yourself by the flames", "Погрітися біля полум'я"),
        outcomes: [
          out(
            3,
            "The hellfire does not burn you. It just takes the cold out of your bones.",
            "Пекельний вогонь тебе не пече. Він лише виганяє холод із твоїх кісток.",
            { health: 6 },
          ),
          out(
            2,
            "It does burn a little. Still, you feel strangely stronger.",
            "Трохи все ж пече. Але ти почуваєшся дивно сильнішим.",
            { health: -2, card: "own" },
          ),
        ],
      },
      leave(
        "You shake your head. The rider revs the engine and vanishes in a trail of fire.",
        "Ти хитаєш головою. Вершник газує й зникає у вогняному сліді.",
      ),
    ],
  },
  {
    id: "rider_skeletons",
    hero: "ghost-rider",
    icon: "skullCrossedBones",
    tint: "#c2185b",
    weight: 1,
    title: both("The wicked will burn", "Нечестиві згорять"),
    text: both(
      "In a ruined chapel, skeletons dance in a circle of flame. A burning figure in a leather jacket stands at the door, watching them with empty eyes. He says the wicked are already burning, and asks which side of the door you are on.",
      "У зруйнованій каплиці в колі полум'я танцюють скелети. Біля дверей стоїть палаюча постать у шкіряній куртці й дивиться на них порожніми очима. Він каже, що нечестиві вже горять, і питає, з якого боку дверей ти.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Help clear the chapel", "Допомогти очистити каплицю"),
        outcomes: [
          out(
            3,
            "Bones fly everywhere. By the end, you have learned to fight with something hotter than anger.",
            "Кістки летять навсібіч. Під кінець ти навчився битися чимось гарячішим за гнів.",
            { health: -2, card: "ally" },
          ),
          out(
            2,
            "A skeleton bites your arm before it crumbles. In its ribs you find an old purse.",
            "Скелет кусає тебе за руку, перш ніж розсипатися. Між його ребрами ти знаходиш старий гаманець.",
            { health: -4, gold: 35 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Loot the altar", "Пограбувати вівтар"),
        outcomes: [
          out(
            3,
            "The skeletons are too busy dancing to notice. The gold is heavy and cold.",
            "Скелети надто зайняті танцем, щоб помітити. Золото важке й холодне.",
            { gold: 50 },
          ),
          out(
            2,
            "The burning figure turns his head toward you. You put most of it back.",
            "Палаюча постать повертає до тебе голову. Ти кладеш більшу частину назад.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Throw a sin into the fire", "Кинути гріх у вогонь"),
        remove: true,
        gold: 0,
        text: both(
          "You name an old mistake and toss it into the flames. It burns away completely.",
          "Ти називаєш стару помилку й кидаєш її у вогонь. Вона згоряє дотла.",
        ),
      },
      leave(
        "You step back into the night. Behind you, the dancing never stops.",
        "Ти відступаєш у ніч. Позаду танець не припиняється.",
      ),
    ],
  },
  {
    id: "rider_penance",
    hero: "ghost-rider",
    icon: "crystalBall",
    tint: "#ffb300",
    weight: 1,
    title: both("The penance stare", "Погляд покаяння"),
    text: both(
      "A flaming skull rises out of the dark and fixes you with eyes like burning coals. You cannot look away. Every wrong you have ever done plays out in front of you, and somewhere far off a chain rattles, waiting for your answer.",
      "З темряви підіймається палаючий череп і вдивляється в тебе очима, мов розжарене вугілля. Ти не можеш відвести погляд. Перед тобою проходить кожне зло, яке ти колись зробив, а десь далеко брязкає ланцюг, чекаючи на твою відповідь.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Accept the judgment", "Прийняти вирок"),
        outcomes: [
          out(
            3,
            "It hurts, but you come out of it clean. You know exactly where your enemies are weak.",
            "Це боляче, але ти виходиш очищеним. Ти точно знаєш, де слабкі місця твоїх ворогів.",
            { health: -3, card: "ally" },
          ),
          out(
            2,
            "The fire finds very little to burn. The skull seems almost disappointed and leaves you whole.",
            "Вогонь знаходить дуже мало, що спалити. Череп здається майже розчарованим і залишає тебе цілим.",
            { health: 4 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Stare back", "Дивитися у відповідь"),
        outcomes: [
          out(
            3,
            "You do not blink. The flames dim, and the skull nods once in respect before fading.",
            "Ти не кліпаєш. Полум'я тьмяніє, і череп один раз шанобливо киває, перш ніж зникнути.",
            { card: "own", gold: 20 },
          ),
          out(
            2,
            "You blink first. The burn lingers for days.",
            "Ти кліпаєш першим. Опік не минає кілька днів.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Pay for your sins", "Заплатити за гріхи"),
        cost: 20,
        outcomes: [
          out(
            3,
            "The coins melt in the air. Somehow you feel lighter, and the road ahead feels safer.",
            "Монети плавляться в повітрі. Чомусь тобі стає легше, і дорога попереду здається безпечнішою.",
            { health: 6 },
          ),
          out(
            2,
            "The skull laughs, takes the coins, and throws back a trick you did not expect.",
            "Череп сміється, забирає монети й кидає тобі у відповідь прийом, якого ти не чекав.",
            { card: "ally" },
          ),
        ],
      },
      leave(
        "You tear your eyes away and run. The stare follows you for a long time.",
        "Ти відриваєш погляд і тікаєш. Цей погляд ще довго йде за тобою.",
      ),
    ],
  },
];
