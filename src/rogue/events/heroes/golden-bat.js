import { both, out, leave } from "../helpers.js";

export const golden_batEvents = [
  {
    id: "goldenbat_fortress",
    hero: "golden-bat",
    icon: "castle",
    tint: "#f2c14e",
    weight: 1,
    title: both("The alpine fortress", "Альпійська фортеця"),
    text: both(
      "Above the snow line a black fortress clings to the rock. Its gates stand open, bats circle the towers, and somewhere inside a deep laugh rolls through the halls as if the whole mountain were amused by your arrival.",
      "Над лінією снігу до скелі чіпляється чорна фортеця. Її брама відчинена, над вежами кружляють кажани, а десь усередині залами котиться глибокий сміх, ніби вся гора розважається з твого прибуття.",
    ),
    choices: [
      {
        icon: "swordman",
        label: both(
          "Ask the master for a lesson",
          "Попросити господаря про урок",
        ),
        outcomes: [
          out(
            3,
            "A golden figure in a long cape walks you to the battlements and shows you how to strike from where no one expects you.",
            "Золота постать у довгому плащі веде тебе на мури й показує, як бити звідти, звідки тебе ніхто не чекає.",
            { card: "ally" },
          ),
          out(
            2,
            "The lesson is mostly being knocked into snowdrifts. You come out of the last one a little wiser and very cold.",
            "Урок здебільшого полягає в тому, що тебе жбурляють у кучугури. З останньої ти вилазиш трохи мудрішим і дуже змерзлим.",
            { health: -3, card: "own" },
          ),
        ],
      },
      {
        icon: "bread",
        label: both(
          "Rest by the great hearth",
          "Відпочити біля великого вогнища",
        ),
        outcomes: [
          out(
            3,
            "The fire never seems to burn down. You sleep deeper than you have in weeks.",
            "Вогонь, здається, ніколи не згасає. Ти спиш міцніше, ніж за всі останні тижні.",
            { health: 6 },
          ),
          out(
            2,
            "Bats roost above the hearth all night. You rest, mostly, and find a few old coins in the ashes.",
            "Усю ніч над вогнищем сидять кажани. Ти більш-менш відпочиваєш і знаходиш у попелі кілька старих монет.",
            { health: 3, gold: 15 },
          ),
        ],
      },
      {
        icon: "key",
        label: both("Search the old armory", "Обшукати стару зброярню"),
        outcomes: [
          out(
            3,
            "Behind rusted racks lies a chest of ancient gold, stamped with a skull you would rather not look at for too long.",
            "За іржавими стійками стоїть скриня давнього золота з карбованим черепом, на який краще довго не дивитися.",
            { gold: 55 },
          ),
          out(
            2,
            "A shield falls off the wall and onto your foot. Somewhere above, the laughter starts again.",
            "Зі стіни тобі на ногу падає щит. Десь угорі знову лунає сміх.",
            { health: -4, gold: 20 },
          ),
        ],
      },
      leave(
        "You turn back down the mountain. The bats follow you halfway, then lose interest.",
        "Ти повертаєш униз з гори. Кажани проводжають тебе до середини шляху, а потім втрачають інтерес.",
      ),
    ],
  },
  {
    id: "goldenbat_rescue",
    hero: "golden-bat",
    icon: "hornedSkull",
    tint: "#d64545",
    weight: 1,
    title: both("Just in time", "Саме вчасно"),
    text: both(
      "Bandits close in on the road ahead, more of them than you can count. Then a bat flutters past, golden light floods the sky, and a caped figure lands between you and the blades with a laugh that makes the bravest of them step back.",
      "Попереду на дорозі тебе оточують розбійники, їх більше, ніж можна полічити. Аж раптом повз пролітає кажан, небо заливає золоте світло, і між тобою та клинками зі сміхом приземляється постать у плащі. Від цього сміху навіть найхоробріший із них відступає.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Fight side by side", "Битися пліч-о-пліч"),
        outcomes: [
          out(
            3,
            "The bandits scatter like leaves. Your rescuer shows you one trick before vanishing into the light.",
            "Розбійники розлітаються, мов листя. Твій рятівник показує тобі один прийом і зникає в сяйві.",
            { card: "ally" },
          ),
          out(
            2,
            "You take a few cuts while the battle ends almost without you. The bandits leave their purse behind.",
            "Ти отримуєш кілька порізів, поки бій закінчується майже без тебе. Розбійники кидають свій гаманець.",
            { health: -3, gold: 40 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Grab the loot while they flee",
          "Схопити здобич, поки вони тікають",
        ),
        outcomes: [
          out(
            3,
            "In the confusion you pick up everything the bandits drop. Nobody stops you.",
            "У метушні ти збираєш усе, що кидають розбійники. Ніхто тебе не зупиняє.",
            { gold: 50 },
          ),
          out(
            2,
            "One bandit did not run. You win, but it costs you.",
            "Один розбійник не втік. Ти перемагаєш, але дорогою ціною.",
            { health: -5, gold: 30 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Thank your rescuer", "Подякувати рятівникові"),
        outcomes: [
          out(
            3,
            "The skull face cannot smile, but the voice does. You are told to keep fighting, and a little warmth stays with you.",
            "Обличчя-череп не вміє усміхатися, але голос усміхається. Тобі кажуть боротися далі, і з тобою лишається трохи тепла.",
            { health: 5 },
          ),
          out(
            2,
            "Your rescuer is already gone. Only a single golden coin lies on the road.",
            "Рятівника вже немає. На дорозі лежить лише одна золота монета.",
            { gold: 25 },
          ),
        ],
      },
      leave(
        "You slip away into the trees and leave the battle to the light.",
        "Ти зникаєш між деревами й залишаєш бій сяйву.",
      ),
    ],
  },
  {
    id: "goldenbat_ancients",
    hero: "golden-bat",
    icon: "sun",
    tint: "#e8b923",
    weight: 1,
    title: both("City of the ancients", "Місто давніх"),
    text: both(
      "Mist parts to reveal golden towers older than any kingdom you know. A lone figure in a red cape stands on the steps and gestures at the gate. The city, it seems, remembers how to teach those who listen.",
      "Туман розступається й відкриває золоті вежі, старші за будь-яке відоме тобі королівство. На сходах стоїть самотня постать у червоному плащі й указує на браму. Місто, схоже, ще пам'ятає, як навчати тих, хто слухає.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Study the old scrolls", "Вивчати старі сувої"),
        outcomes: [
          out(
            3,
            "The scrolls are written in a language you should not understand, and yet you do.",
            "Сувої написані мовою, яку ти не мав би розуміти, і все ж розумієш.",
            { card: "ally" },
          ),
          out(
            2,
            "You read until your eyes ache and remember one of your own lessons better than before.",
            "Ти читаєш, поки не заболять очі, і краще пригадуєш один із власних уроків.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Leave an offering", "Залишити підношення"),
        cost: 20,
        outcomes: [
          out(
            3,
            "The gate glows and a warm light passes through you. Old wounds close.",
            "Брама світиться, і крізь тебе проходить тепле сяйво. Старі рани затягуються.",
            { health: 8 },
          ),
          out(
            2,
            "The light is pleased. Your offering returns to you twice over.",
            "Сяйво задоволене. Твоє підношення повертається вдвічі більшим.",
            { gold: 40 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Leave a weakness behind", "Залишити тут слабкість"),
        remove: true,
        gold: 0,
        text: both(
          "You lay an old habit on the steps. The mist takes it, and you walk away lighter.",
          "Ти кладеш стару звичку на сходи. Туман забирає її, і ти йдеш легше.",
        ),
      },
      leave(
        "The mist closes behind you. When you look back, there are no towers at all.",
        "Туман змикається позаду. Коли ти озираєшся, жодних веж уже немає.",
      ),
    ],
  },
];
