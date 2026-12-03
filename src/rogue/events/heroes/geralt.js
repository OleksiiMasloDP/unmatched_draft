import { both, out, leave } from "../helpers.js";

export const geraltEvents = [
  {
    id: "geralt_ghouls",
    hero: "geralt-of-rivia",
    icon: "waterDrop",
    tint: "#d9a24a",
    weight: 1,
    title: both("The potion flask", "Флакон із зіллям"),
    text: both(
      "Ghouls circle a fallen traveler at the edge of a battlefield. In his hand is a flask of something that glows blue. He is not using it. Maybe he never learned how.",
      "Гулі кружляють довкола загиблого мандрівника на краю бойовища. У його руці флакон із чимось, що світиться синім. Він ним не скористався. Можливо, так і не навчився.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Fight through and take it", "Пробитися й забрати його"),
        outcomes: [
          out(
            3,
            "You drink it in the middle of the fight. The world slows down, and the ghouls do not.",
            "Ти випиваєш його посеред бою. Світ сповільнюється, а гулі ні.",
            { card: "ally", health: -3 },
          ),
          out(
            2,
            "Too many claws, too little time.",
            "Забагато пазурів, замало часу.",
            { health: -7 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Search the field instead", "Обшукати поле натомість"),
        outcomes: [
          out(
            3,
            "While the ghouls feast, you find a full purse.",
            "Поки гулі бенкетують, ти знаходиш повний гаманець.",
            { gold: 30 },
          ),
          out(2, "One of them notices you.", "Один із них тебе помічає.", {
            health: -4,
          }),
        ],
      },
      leave("You leave the dead to the dead.", "Ти лишаєш мертвих мертвим."),
    ],
  },
  {
    id: "geralt_eyes",
    hero: "geralt-of-rivia",
    icon: "magnifyingGlass",
    tint: "#c9b04a",
    weight: 1,
    title: both("Cat's eyes", "Котячі очі"),
    text: both(
      "Footprints, a broken branch, a drop of blood on a leaf. A pair of yellow eyes with narrow pupils watches you from the dark and offers to teach you how to see what others miss.",
      "Сліди, зламана гілка, крапля крові на листку. Пара жовтих очей із вузькими зіницями дивиться на тебе з темряви й пропонує навчити бачити те, що інші пропускають.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both("Learn to read the trail", "Навчитися читати сліди"),
        outcomes: [
          out(
            3,
            "By morning you notice every hidden blade around you.",
            "До ранку ти помічаєш кожне приховане лезо довкола.",
            { card: "own" },
          ),
          out(
            2,
            "The trail leads straight into an ambush.",
            "Сліди ведуть просто в засідку.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Pay for a shortcut", "Заплатити за коротший шлях"),
        outcomes: [
          out(
            3,
            "A safe path and a hot meal at the end of it.",
            "Безпечна стежка й гаряча їжа в кінці.",
            { gold: -20, health: 6 },
          ),
          out(
            2,
            "The guide takes the coin and vanishes in the dark.",
            "Провідник бере монету й зникає в темряві.",
            { gold: -20 },
          ),
        ],
      },
      leave(
        "You trust your own eyes and move on.",
        "Ти довіряєш власним очам і йдеш далі.",
      ),
    ],
  },
  {
    id: "geralt_bard",
    hero: "geralt-of-rivia",
    icon: "monkFace",
    tint: "#a04a7a",
    weight: 1,
    title: both("The wandering bard", "Мандрівний бард"),
    text: both(
      "On the town square a bard in a feathered cap sings a ballad about a hero who looks suspiciously like you. The crowd loves it. The town guard does not.",
      "На міській площі бард у капелюсі з пером співає баладу про героя, підозріло схожого на тебе. Натовпу подобається. Міській варті ні.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Join in and sing along", "Підхопити й заспівати"),
        outcomes: [
          out(
            3,
            "The crowd throws coins, and the bard insists on traveling with you for new material.",
            "Натовп кидає монети, а бард наполягає, що піде з тобою по нові сюжети.",
            { card: "ally", gold: 20 },
          ),
          out(
            2,
            "The guards were looking for exactly this hero.",
            "Варта шукала саме цього героя.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Pick pockets during the show",
          "Пошарити по кишенях під час виступу",
        ),
        outcomes: [
          out(
            3,
            "Everyone is looking at the bard. Nobody is looking at you.",
            "Усі дивляться на барда. На тебе не дивиться ніхто.",
            { gold: 40 },
          ),
          out(
            2,
            "The bard points at you mid-verse. The crowd turns.",
            "Бард посеред куплету показує на тебе. Натовп обертається.",
            { health: -6 },
          ),
        ],
      },
      leave(
        "You pull your hood lower and slip away.",
        "Ти насуваєш каптур нижче й вислизаєш.",
      ),
    ],
  },
];
