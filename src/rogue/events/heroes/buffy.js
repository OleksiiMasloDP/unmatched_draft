import { both, out, leave } from "../helpers.js";

export const buffyEvents = [
  {
    id: "buffy_graveyard",
    hero: "buffy",
    icon: "skullCrossedBones",
    tint: "#d9b52a",
    weight: 1,
    title: both("Night patrol", "Нічне патрулювання"),
    text: both(
      "Under a full moon, a blonde girl in a leather jacket crouches between gravestones, a sharpened stake in her hand. A fresh grave nearby is starting to shift. She whispers that you picked a bad night for a walk.",
      "Під повним місяцем дівчина в шкіряній куртці присіла між надгробками зі загостреним кілком у руці. Свіжа могила неподалік починає ворушитися. Вона шепоче, що ти обрав невдалу ніч для прогулянки.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Help her stake it", "Допомогти їй із кілком"),
        outcomes: [
          out(
            3,
            "It claws its way out and turns to dust a heartbeat later. She nods at you with respect.",
            "Воно вилазить назовні й за мить розсипається на порох. Вона шанобливо киває тобі.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "There were three of them, not one. You both survive, barely.",
            "Їх було троє, а не один. Ви обоє виживаєте, ледве-ледве.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "torch",
        label: both("Hold the light for her", "Тримати їй світло"),
        outcomes: [
          out(
            3,
            "Steady hands, quick work. She tosses you a pouch she took from the last one.",
            "Тверді руки, швидка робота. Вона кидає тобі гаманець, який забрала в попереднього.",
            { gold: 35 },
          ),
          out(
            2,
            "The torch goes out at the worst moment. Something bites.",
            "Смолоскип гасне в найгірший момент. Щось кусає.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You back away slowly. Behind you, something hisses and goes quiet.",
        "Ти повільно відступаєш. Позаду щось сичить і стихає.",
      ),
    ],
  },
  {
    id: "buffy_library",
    hero: "buffy",
    icon: "bookshelf",
    tint: "#e0a030",
    weight: 1,
    title: both("The watcher's library", "Бібліотека наглядача"),
    text: both(
      "A tweed-suited librarian polishes his glasses while a girl in the corner pounds a punching bag. He looks you over and remarks, with great politeness, that your stance is appalling.",
      "Бібліотекар у твідовому костюмі протирає окуляри, а дівчина в кутку гамселить боксерську грушу. Він оглядає тебе й надзвичайно ввічливо зауважує, що твоя стійка жахлива.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Spar with her", "Провести з нею спаринг"),
        outcomes: [
          out(
            3,
            "She holds back just enough. You learn a trick you will never forget.",
            "Вона стримується рівно настільки, наскільки треба. Ти вчиш прийом, який ніколи не забудеш.",
            { card: "own", health: -2 },
          ),
          out(2, "She forgets to hold back.", "Вона забуває стримуватися.", {
            health: -5,
          }),
        ],
      },
      {
        icon: "openBook",
        label: both("Study the old books", "Вивчати старі книги"),
        outcomes: [
          out(
            3,
            "Between the prophecies you find a useful technique, carefully drawn.",
            "Серед пророцтв ти знаходиш корисний прийом, ретельно намальований.",
            { card: "ally" },
          ),
          out(
            2,
            "The books are dry, but the tea is excellent. You rest.",
            "Книги нудні, зате чай чудовий. Ти відпочиваєш.",
            { health: 4 },
          ),
        ],
      },
      leave(
        "You leave them to it. Someone mutters about a hellmouth.",
        "Ти залишаєш їх займатися своїм. Хтось бурмоче про пащу пекла.",
      ),
    ],
  },
  {
    id: "buffy_slayer",
    hero: "buffy",
    icon: "muscleUp",
    tint: "#d6336c",
    weight: 1,
    title: both("Into every generation", "У кожному поколінні"),
    text: both(
      "A slight girl catches a brute twice her size by the wrist and throws him through a fence. She dusts off her hands, glances at you and asks whether you are with him.",
      "Тендітна дівчина хапає за зап'ястя громилу вдвічі більшого за неї й кидає його крізь паркан. Вона обтрушує руки, кидає на тебе погляд і питає, чи ти з ним.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Offer to help", "Запропонувати допомогу"),
        outcomes: [
          out(
            3,
            "She shows you how to turn an enemy's weight against him.",
            "Вона показує, як обернути вагу ворога проти нього самого.",
            { card: "ally" },
          ),
          out(
            2,
            "The brute gets back up and goes for you instead.",
            "Громило підводиться й кидається натомість на тебе.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "coins",
        label: both("Search the brute's pockets", "Обшукати кишені громила"),
        outcomes: [
          out(
            3,
            "He was carrying a lot of someone else's money.",
            "Він носив при собі чимало чужих грошей.",
            { gold: 40 },
          ),
          out(
            2,
            "He wakes up mid-search.",
            "Він прокидається посеред обшуку.",
            { health: -5, gold: 15 },
          ),
        ],
      },
      leave(
        "You assure her you are just passing through.",
        "Ти запевняєш її, що просто проходиш повз.",
      ),
    ],
  },
];
