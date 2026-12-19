import { both, out } from "../helpers.js";

export const squirrelGirlEvents = [
  {
    id: "sg_nuts",
    hero: "squirrel-girl",
    icon: "bread",
    tint: "#c8641e",
    weight: 1,
    title: both("A sack of nuts", "Мішок горіхів"),
    text: both(
      "A burst sack of acorns lies in the middle of the road. Dozens of squirrels have already found it. They freeze and stare at you, cheeks full.",
      "Посеред дороги лежить розірваний мішок жолудів. Десятки білок уже його знайшли. Вони завмирають і дивляться на тебе з повними щоками.",
    ),
    choices: [
      {
        icon: "robberHand",
        label: both("Reach deep into the pile", "Засунути руку глибоко в купу"),
        outcomes: [
          out(
            3,
            "There is a hoard of coins under the nuts. The squirrels pretend they knew nothing about it.",
            "Під горіхами схованка з монетами. Білки вдають, що нічого про неї не знали.",
            { gold: 35 },
          ),
          out(
            2,
            "The squirrels take it personally and bite your ankles.",
            "Білки сприймають це особисто й кусають тебе за щиколотки.",
            { health: -4, card: "own" },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Share the nuts fairly", "Чесно поділити горіхи"),
        outcomes: [
          out(
            3,
            "A squirrel with a pink bow decides to come with you.",
            "Білка з рожевим бантиком вирішує піти з тобою.",
            { card: "ally" },
          ),
          out(
            2,
            "They take everything and leave you a shiny coin.",
            "Вони забирають усе й лишають тобі блискучу монету.",
            { gold: 25, health: -2 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Sell the sack in town", "Продати мішок у місті"),
        outcomes: [
          out(
            3,
            "A baker pays well for so many nuts.",
            "Пекар добре платить за стільки горіхів.",
            { gold: 45 },
          ),
          out(
            2,
            "A furry escort follows you all the way, nibbling.",
            "Пухнастий супровід іде за тобою всю дорогу й гризе.",
            { gold: 30, health: -5 },
          ),
        ],
      },
    ],
  },
  {
    id: "sg_spies",
    hero: "squirrel-girl",
    icon: "magnifyingGlass",
    tint: "#9ab83a",
    weight: 1,
    title: both("The squirrel network", "Біляча мережа"),
    text: both(
      "On a tree trunk someone has pinned notes, photos and red strings. A squirrel in tiny goggles taps a picture of your next opponent and holds out a paw.",
      "На стовбурі дерева хтось приколов записки, фото й червоні нитки. Білка в крихітних окулярах стукає лапкою по фото твого наступного суперника й простягає лапу.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Pay for the intel", "Заплатити за відомості"),
        cost: 30,
        outcomes: [
          out(
            3,
            "The notes are detailed and terrifyingly accurate.",
            "Записки докладні й лячно точні.",
            { card: "own", health: 4 },
          ),
          out(
            2,
            "Half the notes are recipes for acorn pie. Still useful.",
            "Половина записок — рецепти пирога з жолудів. Але й це згодиться.",
            { foe: -1 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Join the network", "Приєднатися до мережі"),
        outcomes: [
          out(
            3,
            "You become an agent. The squirrels send backup.",
            "Ти стаєш агентом. Білки надсилають підкріплення.",
            { card: "ally" },
          ),
          out(
            2,
            "Training is brutal: climbing, chewing, more climbing.",
            "Вишкіл жорсткий: лазіння, гризіння, знову лазіння.",
            { health: -5, card: "own" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Steal the photos", "Вкрасти фото"),
        outcomes: [
          out(
            3,
            "Someone will pay well for these pictures.",
            "Хтось добре заплатить за ці знімки.",
            { gold: 50 },
          ),
          out(
            2,
            "The whole network drops on you from the branches.",
            "Уся мережа падає на тебе з гілок.",
            { health: -7, gold: 20 },
          ),
        ],
      },
    ],
  },
  {
    id: "sg_tippy",
    hero: "squirrel-girl",
    icon: "footsteps",
    tint: "#e08a2a",
    weight: 1,
    title: both("The pilot squirrel", "Білка-пілот"),
    text: both(
      "A squirrel in a leather cap and flight goggles lands on your shoulder. It points at a bandit camp on the hill, then at you, then at the camp again.",
      "Білка в шкіряному шоломі й льотних окулярах сідає тобі на плече. Вона показує на табір розбійників на пагорбі, тоді на тебе, тоді знову на табір.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Charge the camp together", "Разом атакувати табір"),
        outcomes: [
          out(
            3,
            "The bandits flee from a fury of fur. Their loot is yours.",
            "Розбійники тікають від хутряної люті. Їхня здобич твоя.",
            { gold: 40, card: "own" },
          ),
          out(
            2,
            "The squirrel is fine. You are not.",
            "Білка в порядку. Ти — ні.",
            { health: -7, gold: 30 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Sneak around the camp", "Обійти табір крадькома"),
        outcomes: [
          out(
            3,
            "The squirrel shows you a hidden path and a spring of fresh water.",
            "Білка показує тобі приховану стежку й джерело свіжої води.",
            { first: "p1" },
          ),
          out(
            2,
            "The path leads through thorns, but past a forgotten stash.",
            "Стежка веде крізь терен, але повз забуту схованку.",
            { health: -4, gold: 30 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Offer it a job", "Запропонувати їй роботу"),
        cost: 20,
        outcomes: [
          out(
            3,
            "It salutes. You now have an air force.",
            "Вона віддає честь. Тепер у тебе є авіація.",
            { card: "ally" },
          ),
          out(
            2,
            "It takes the advance and brings back a friend instead.",
            "Вона бере аванс і натомість приводить подругу.",
            { card: "ally", health: -3 },
          ),
        ],
      },
    ],
  },
];
