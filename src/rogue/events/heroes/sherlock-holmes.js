import { both, out } from "../helpers.js";

export const sherlock_holmesEvents = [
  {
    id: "holmes_baker",
    hero: "sherlock-holmes",
    icon: "crystalBall",
    tint: "#d4b13a",
    weight: 1,
    title: both("221B", "221Б"),
    text: both(
      "A thin man with a pipe glances at you once and tells you where you came from, what you had for breakfast and why your left boot is wet. Then he asks whether you have a case for him, because he is dreadfully bored.",
      "Худорлявий чоловік із люлькою лише раз зиркає на тебе й розповідає, звідки ти прийшов, що їв на сніданок і чому в тебе мокрий лівий чобіт. Потім питає, чи немає в тебе для нього справи, бо йому страшенно нудно.",
    ),
    choices: [
      {
        icon: "bookPile",
        label: both(
          "Tell him about your journey",
          "Розповісти про свою подорож",
        ),
        outcomes: [
          out(
            3,
            "He points out three things you missed about your enemies. Each one is useful.",
            "Він вказує на три речі про твоїх ворогів, яких ти не помітив. Кожна з них корисна.",
            { card: "ally" },
          ),
          out(
            2,
            "He points out everything you have been doing wrong. It stings, but he is right.",
            "Він перелічує все, що ти робив неправильно. Це неприємно, але він має рацію.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both(
          "Shake hands with his doctor friend",
          "Потиснути руку його другові-лікарю",
        ),
        outcomes: [
          out(
            3,
            "He feels your pulse, frowns and prescribes an exercise. A very boring one. It works.",
            "Він слухає пульс, хмуриться й приписує вправу. Страшенно нудну. Вона діє.",
            { maxHp: 3 },
          ),
          out(
            2,
            "By your palm he guesses whom you fought last and tells you what you missed.",
            "По долоні він угадує, з ким ти бився востаннє, і каже, чого ти не помітив.",
            { foe: -1 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both(
          "Pay him to solve a mystery",
          "Заплатити, щоб він розкрив загадку",
        ),
        cost: 20,
        outcomes: [
          out(
            3,
            "The stolen money is found within the hour. You get a reward far bigger than his fee.",
            "Украдені гроші знаходяться за годину. Ти отримуєш винагороду, значно більшу за його гонорар.",
            { gold: 55 },
          ),
          out(
            2,
            "He solves it, but the culprit is already gone. He shares a lesson instead.",
            "Він розкриває справу, але винуватець уже втік. Натомість він ділиться уроком.",
            { card: "ally" },
          ),
        ],
      },
    ],
  },
  {
    id: "holmes_elementary",
    hero: "sherlock-holmes",
    icon: "scrollUnfurled",
    tint: "#9a8a4a",
    weight: 1,
    title: both("Elementary", "Елементарно"),
    text: both(
      "In a foggy alley, a detective in a deerstalker hat blocks your way and bets that he can predict your next move before you make it. If he is wrong, he will pay. If he is right, you will.",
      "У туманному провулку детектив у мисливському кашкеті заступає тобі дорогу й закладається, що вгадає твій наступний крок раніше, ніж ти його зробиш. Якщо помилиться — заплатить він. Якщо вгадає — заплатиш ти.",
    ),
    choices: [
      {
        icon: "rollingDices",
        label: both("Accept the bet", "Прийняти парі"),
        cost: 15,
        outcomes: [
          out(
            3,
            "You surprise him by doing nothing at all. He laughs and pays double.",
            "Ти дивуєш його тим, що взагалі нічого не робиш. Він сміється й платить подвійно.",
            { gold: 40 },
          ),
          out(
            2,
            "He is right, of course. But he explains how he knew, and that lesson is worth the coins.",
            "Він, звісно, вгадує. Але пояснює, як дізнався, і цей урок вартий монет.",
            { card: "ally" },
          ),
        ],
      },
      {
        icon: "punch",
        label: both(
          "Try to surprise him with a punch",
          "Спробувати здивувати його ударом",
        ),
        outcomes: [
          out(
            3,
            "He blocks it, of course, then shows you why your punch was so easy to read.",
            "Він, звісно, блокує, а потім показує, чому твій удар було так легко передбачити.",
            { card: "own" },
          ),
          out(
            2,
            "He saw it coming. So did his counterpunch.",
            "Він це передбачив. Як і свій зустрічний удар.",
            { health: -4 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Let him point out your weakness",
          "Дозволити йому вказати на твою слабкість",
        ),
        remove: true,
        gold: 0,
        text: both(
          "He names your worst move in a single sentence. Once you hear it, you cannot unsee it.",
          "Він одним реченням називає твій найгірший прийом. Почувши це, ти вже не можеш цього не бачити.",
        ),
      },
    ],
  },
  {
    id: "holmes_revolver",
    hero: "sherlock-holmes",
    icon: "hornedSkull",
    tint: "#5a5a5a",
    weight: 1,
    title: both("The doctor's revolver", "Револьвер лікаря"),
    text: both(
      "A gunshot echoes through the fog. A retired army doctor stands over a fallen thug, his old service revolver still smoking. He looks at you and asks, very calmly, whether you are with them.",
      "Туманом прокочується постріл. Відставний армійський лікар стоїть над поваленим головорізом, і з його старого службового револьвера ще йде дим. Він дуже спокійно дивиться на тебе й питає, чи ти з ними.",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Offer your help", "Запропонувати допомогу"),
        outcomes: [
          out(
            3,
            "Together you deal with the rest of the gang. He shows you a soldier's trick or two.",
            "Разом ви розбираєтеся з рештою банди. Він показує тобі кілька солдатських прийомів.",
            { card: "ally" },
          ),
          out(
            2,
            "The gang fights back hard. You both come out bruised but alive.",
            "Банда запекло відбивається. Ви обидва виходите в синцях, але живими.",
            { health: -4, gold: 30 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Search the thug's pockets", "Обшукати кишені головоріза"),
        outcomes: [
          out(
            3,
            "The thug was carrying stolen jewels. The doctor insists you take the reward.",
            "Головоріз ніс крадені коштовності. Лікар наполягає, щоб винагороду взяв ти.",
            { gold: 50 },
          ),
          out(
            2,
            "The doctor frowns at you. You find nothing but a few coins.",
            "Лікар хмуриться. Ти не знаходиш нічого, крім кількох монет.",
            { gold: 15 },
          ),
        ],
      },
      {
        icon: "hourglass",
        label: both(
          "Ask what he did in the war",
          "Спитати, що він робив на війні",
        ),
        outcomes: [
          out(
            3,
            "Instead of an answer he shows you how to dress a wound with one hand.",
            "Замість відповіді він показує, як перев'язати рану однією рукою.",
            { maxHp: 3 },
          ),
          out(
            2,
            "He says nothing for a long time, then teaches you to sleep with one eye open.",
            "Він довго мовчить, а потім учить тебе спати з одним розплющеним оком.",
            { first: "p1" },
          ),
        ],
      },
    ],
  },
];
