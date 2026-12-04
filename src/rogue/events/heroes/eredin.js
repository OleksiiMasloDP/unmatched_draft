import { both, out, leave } from "../helpers.js";

export const eredinEvents = [
  {
    id: "eredin_skulls",
    hero: "eredin",
    icon: "crownedSkull",
    tint: "#a83a3a",
    weight: 1,
    title: both("The hill of skulls", "Пагорб черепів"),
    text: both(
      "Under a red sky, an armored king stands on a hill of skulls. Lightning cracks above him. He looks down at you and points his sword at the path behind you, as if offering a deal.",
      "Під червоним небом закутий у броню король стоїть на пагорбі з черепів. Над ним тріщать блискавки. Він дивиться на тебе згори й показує мечем на стежку позаду, ніби пропонує угоду.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Challenge him", "Кинути йому виклик"),
        outcomes: [
          out(
            3,
            "He laughs and lowers his blade. Courage is rare. One of his riders will follow you now.",
            "Він сміється й опускає клинок. Відвага рідкісна. Тепер за тобою піде один із його вершників.",
            { card: "ally", health: -3 },
          ),
          out(
            2,
            "A single swing. You barely crawl away.",
            "Один удар. Ти ледве відповзаєш.",
            { health: -8 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Pay tribute", "Заплатити данину"),
        outcomes: [
          out(
            3,
            "He accepts. A gift of old silver is left in return.",
            "Він приймає. Натомість лишає дарунок зі старого срібла.",
            { gold: 40, health: -2 },
          ),
          out(
            2,
            "He takes the gold and keeps his sword raised.",
            "Він забирає золото й не опускає меча.",
            { gold: -20 },
          ),
        ],
      },
      leave(
        "You back away down the hill without looking up.",
        "Ти задкуєш униз пагорбом, не підводячи очей.",
      ),
    ],
  },
  {
    id: "eredin_ice",
    hero: "eredin",
    icon: "hornedSkull",
    tint: "#6a9ac9",
    weight: 1,
    title: both("The frozen maw", "Крижана паща"),
    text: both(
      "A cliff of ice shaped like a giant skull opens its mouth. Riders in red cloaks pass in and out of it. Frost creeps over your boots as you watch.",
      "Крижана скеля у формі велетенського черепа роззявляє пащу. У неї та з неї проїжджають вершники в червоних плащах. Поки ти дивишся, іній повзе по твоїх чоботях.",
    ),
    choices: [
      {
        icon: "footsteps",
        label: both("Sneak inside", "Прокрастися всередину"),
        outcomes: [
          out(
            3,
            "Inside you find a stash of treasure no one is guarding.",
            "Усередині ти знаходиш скарб, який ніхто не охороняє.",
            { gold: 40 },
          ),
          out(
            2,
            "The cold bites deep. You leave with numb hands.",
            "Холод пробирає до кісток. Ти виходиш із задубілими руками.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Study the riders", "Спостерігати за вершниками"),
        outcomes: [
          out(
            3,
            "You learn how they move and strike. The knowledge will serve you.",
            "Ти вивчаєш, як вони рухаються й б'ють. Це знання тобі знадобиться.",
            { card: "own" },
          ),
          out(2, "One of them notices you.", "Один із них тебе помічає.", {
            health: -4,
          }),
        ],
      },
      leave(
        "You leave before the frost reaches your heart.",
        "Ти йдеш, поки іній не дістався серця.",
      ),
    ],
  },
  {
    id: "eredin_hunt",
    hero: "eredin",
    icon: "horseHead",
    tint: "#8a2a3a",
    weight: 1,
    title: both("The Wild Hunt", "Дикий Гін"),
    text: both(
      "Skeletal horses tear across the night sky, their riders howling. The hunt is coming closer, and it is not clear yet whether you are the hunter or the prey.",
      "Кістляві коні мчать нічним небом, а вершники виють. Гін наближається, і поки не ясно, хто ти: мисливець чи здобич.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Stand and fight", "Стояти й битися"),
        outcomes: [
          out(
            3,
            "You unhorse a rider. His spoils are yours.",
            "Ти збиваєш вершника з коня. Його здобич тепер твоя.",
            { gold: 30, health: -2 },
          ),
          out(
            2,
            "The hunt rides straight through you.",
            "Гін проноситься просто крізь тебе.",
            { health: -7 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Hide until dawn", "Сховатися до світанку"),
        outcomes: [
          out(
            3,
            "The hunt passes by. You rest in the hollow of an old tree.",
            "Гін минає. Ти відпочиваєш у дуплі старого дерева.",
            { health: 6 },
          ),
          out(2, "A hound finds your scent.", "Гончак бере твій слід.", {
            health: -4,
          }),
        ],
      },
      leave(
        "You run, and you do not stop until morning.",
        "Ти біжиш і не зупиняєшся до ранку.",
      ),
    ],
  },
];
