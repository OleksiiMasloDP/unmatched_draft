import { both, out, leave } from "../helpers.js";

export const lizShermanEvents = [
  {
    id: "liz_campfire",
    hero: "liz-sherman",
    icon: "candleFlame",
    tint: "#e8742a",
    weight: 1,
    title: both("The girl by the fire", "Дівчина біля вогню"),
    text: both(
      "A red-haired woman sits cross-legged in a ring of flames that should have spread long ago. The fire bends around her like a tame animal. She asks you not to come any closer, please.",
      "Рудоволоса жінка сидить, схрестивши ноги, у колі вогню, що мав би давно розгорітися. Полум'я схиляється довкола неї, наче приручений звір. Вона просить тебе, будь ласка, не підходити ближче.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Sit and talk with her", "Сісти й поговорити"),
        outcomes: [
          out(
            3,
            "She calms down, and the flames shrink. She shows you how to stay calm inside a fire.",
            "Вона заспокоюється, і полум'я меншає. Вона показує, як зберігати спокій усередині вогню.",
            { card: "ally" },
          ),
          out(
            2,
            "A spark catches your sleeve before she can stop it.",
            "Іскра чіпляється за твій рукав, перш ніж вона встигає її зупинити.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Warm yourself and rest", "Погрітися й відпочити"),
        outcomes: [
          out(
            3,
            "The warmth is strangely gentle. You wake up rested.",
            "Тепло напрочуд лагідне. Ти прокидаєшся відпочилим.",
            { health: 6 },
          ),
          out(
            2,
            "She has a nightmare in her sleep. So does the fire.",
            "Їй сниться кошмар. Вогню теж.",
            { health: -5 },
          ),
        ],
      },
      leave(
        "You respect her wish and leave quietly.",
        "Ти поважаєш її прохання й тихо йдеш.",
      ),
    ],
  },
  {
    id: "liz_hourglass",
    hero: "liz-sherman",
    icon: "hourglass",
    tint: "#d9a24a",
    weight: 1,
    title: both("The burning hourglass", "Палаючий пісочний годинник"),
    text: both(
      "Inside a cracked hourglass the size of a room, a figure wreathed in fire presses against the glass. The sand is almost gone. Whatever happens when it runs out, it will happen soon.",
      "Усередині тріснутого пісочного годинника завбільшки з кімнату постать, оповита вогнем, притискається до скла. Піску майже не лишилося. Що б не сталося, коли він скінчиться, це станеться скоро.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Shatter the glass", "Розбити скло"),
        outcomes: [
          out(
            3,
            "The fire rushes out and past you. Its owner thanks you with a burst of light you will remember.",
            "Вогонь виривається назовні й проноситься повз тебе. Його господиня дякує спалахом світла, який ти запам'ятаєш.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "The fire rushes out and through you.",
            "Вогонь виривається назовні просто крізь тебе.",
            { health: -7 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Turn it over", "Перевернути годинник"),
        outcomes: [
          out(
            3,
            "Time runs the other way. The figure calms, and a few coins fall out with the sand.",
            "Час біжить у зворотний бік. Постать заспокоюється, а з піском висипається кілька монет.",
            { gold: 30 },
          ),
          out(
            2,
            "It is much heavier than it looks.",
            "Він набагато важчий, ніж здається.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You leave before the sand runs out.",
        "Ти йдеш, поки пісок ще не скінчився.",
      ),
    ],
  },
  {
    id: "liz_wings",
    hero: "liz-sherman",
    icon: "boltSpellCast",
    tint: "#f08a24",
    weight: 1,
    title: both("Wings of fire", "Вогняні крила"),
    text: both(
      "Embers swirl into the shape of enormous wings above a burned-out street. At their center, a woman is shouting for everyone to run. You are the only one still standing there.",
      "Жар закручується у форму величезних крил над вигорілою вулицею. У їхньому центрі жінка кричить, щоб усі тікали. Ти єдиний, хто досі стоїть на місці.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Fight or flight: fight", "Бий або біжи: бити"),
        outcomes: [
          out(
            3,
            "You stand with her against whatever she was fighting. The heat teaches you to hit harder.",
            "Ти стоїш поруч із нею проти того, з чим вона билася. Жар вчить тебе бити сильніше.",
            { card: "own", health: -3 },
          ),
          out(
            2,
            "You were not ready for that kind of heat.",
            "Ти не був готовий до такого жару.",
            { health: -7 },
          ),
        ],
      },
      {
        icon: "horseHead",
        label: both("Fight or flight: run", "Бий або біжи: бігти"),
        outcomes: [
          out(
            3,
            "You run and do not look back. Your legs remember this for a long time.",
            "Ти біжиш і не озираєшся. Твої ноги ще довго це пам'ятатимуть.",
            { card: "ally" },
          ),
          out(
            2,
            "You trip over burning debris.",
            "Ти перечіпаєшся об палаючі уламки.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You step back around the corner and wait for the glow to fade.",
        "Ти відступаєш за ріг і чекаєш, поки згасне заграва.",
      ),
    ],
  },
];
