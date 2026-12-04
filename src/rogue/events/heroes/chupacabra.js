import { both, out, nothing, leave } from "../helpers.js";

export const chupacabraEvents = [
  {
    id: "chupacabra_pen",
    hero: "chupacabra",
    icon: "hornedSkull",
    tint: "#7a3fa0",
    weight: 1,
    title: both("Empty goat pens", "Порожні загони для кіз"),
    text: both(
      "A farmer shows you three goat pens drained of every animal, without a drop of blood. Long clawed tracks lead off, and on the barn roof something red-eyed watches you both.",
      "Фермер показує три загони, з яких зникли всі кози, і жодної краплі крові. Довгі сліди кігтів ведуть геть, а на даху стодоли за вами обома спостерігає щось червонооке.",
    ),
    choices: [
      {
        icon: "torch",
        label: both("Hunt it with the farmer", "Піти на полювання з фермером"),
        outcomes: [
          out(
            2,
            "You corner the creature in the barn. It wriggles out with half your supplies, but the farmer pays for the effort.",
            "Ви заганяєте істоту в кут стодоли. Вона вислизає з половиною твоїх припасів, але фермер платить за старання.",
            { gold: 35 },
          ),
          out(
            2,
            "It leaps from the dark. You wake up bandaged in the farmhouse, with a strange new trick in your head.",
            "Воно вистрибує з темряви. Ти приходиш до тями перев'язаним у хаті, а в голові з'являється дивний новий прийом.",
            { health: -4, card: "ally" },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Leave it a goat", "Залишити йому козу"),
        cost: 15,
        outcomes: [
          out(
            3,
            "A red-eyed shape takes the goat and watches you for a while. You learn something from the way it hunts.",
            "Червоноока тінь забирає козу й деякий час дивиться на тебе. Ти вчишся дечому з того, як вона полює.",
            { card: "ally" },
          ),
          out(
            1,
            "The goat vanishes. Somewhere a satisfied belch, and the night road is quiet and safe.",
            "Коза зникає. Десь чути задоволене гикання, і нічна дорога стає тихою й безпечною.",
            { health: 3 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both("Follow the tracks alone", "Піти за слідами самому"),
        outcomes: [
          out(
            2,
            "The tracks lead to a cave stuffed with stolen trinkets and one very guilty goat.",
            "Сліди ведуть до печери, повної вкраденого дріб'язку та однієї дуже винної кози.",
            { gold: 50 },
          ),
          out(
            1,
            "The tracks lead in a circle. You finish the walk exactly where you started, and lighter.",
            "Сліди ведуть колом. Ти повертаєшся туди, звідки почав, і з легшим гаманцем.",
            { gold: -20 },
          ),
          out(
            1,
            "Under a rock you find a notebook of crude hunting tricks.",
            "Під каменем лежить зошит із грубими мисливськими прийомами.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Face your fear", "Подивитись страху в очі"),
        remove: true,
        gold: 10,
        text: both(
          "You stare into the red eyes without blinking. The creature blinks first and slinks away, and a burden leaves with it.",
          "Ти дивишся в червоні очі й не кліпаєш. Істота кліпає першою й тікає, а разом із нею іде тягар.",
        ),
      },
    ],
  },
  {
    id: "chupacabra_roof",
    hero: "chupacabra",
    icon: "ghost",
    tint: "#6a2a2a",
    weight: 1,
    title: both("Something on the rooftop", "Щось на даху"),
    text: both(
      "A farm lies silent under the moon. Something crouches on the barn roof, spined and thin, with eyes like two hot coins. It watches you, and does not blink.",
      "Ферма мовчить під місяцем. На даху клуні сидить щось худе й шипасте з очима, як дві розпечені монети. Воно дивиться на тебе й не кліпає.",
    ),
    choices: [
      {
        icon: "torch",
        label: both("Hold up a lantern", "Підняти ліхтар"),
        outcomes: [
          out(
            2,
            "The creature flinches from the light and scrambles away, dropping something shiny.",
            "Створіння відсахується від світла й тікає, впускаючи щось блискуче.",
            { gold: 35 },
          ),
          out(
            2,
            "The creature isn't scared of lanterns. It takes the lantern.",
            "Створіння не боїться ліхтарів. Воно забирає ліхтар.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "bread",
        label: both("Leave out some meat", "Залишити шматок м'яса"),
        outcomes: [
          out(
            3,
            "It eats, studies you for a long while, and then lets you pass. It shows you a trick on the way out.",
            "Воно їсть, довго вивчає тебе й пропускає. Дорогою показує прийом.",
            { card: "ally" },
          ),
          out(
            1,
            "The meat is gone, and it is still looking at you. You do not sleep well.",
            "М'ясо зникло, а воно все ще дивиться на тебе. Спиться тобі погано.",
            { health: -1 },
          ),
        ],
      },
      {
        icon: "crowbar",
        label: both(
          "Climb up and confront it",
          "Залізти й зустрітися лицем до лиця",
        ),
        outcomes: [
          out(
            1,
            "You are faster than expected. The creature vanishes, leaving its nest of shiny things behind.",
            "Ти швидший, ніж чекалося. Створіння зникає, залишивши гніздо з блискучими речами.",
            { gold: 60 },
          ),
          out(
            3,
            "It is faster than you expected. You get down the hard way.",
            "Воно швидше, ніж ти очікував. Спускаєшся по-важкому.",
            { health: -5 },
          ),
        ],
      },
    ],
  },
  {
    id: "chupacabra_market",
    hero: "chupacabra",
    icon: "uncertainty",
    tint: "#7a3d2a",
    weight: 1,
    title: both("Rumours at the night market", "Чутки на нічному ринку"),
    text: both(
      "Under flickering lamps a night market sells everything from salt to nightmares. Every second stall whispers about the same thing: a thin shape that drains goats. A stooped woman at a stall of charms nods at you.",
      "Під мерехтливими лампами нічний ринок продає все від солі до жахіть. Кожна друга ятка шепоче про одне: худа тінь, яка висушує кіз. Згорблена жінка біля ятки з оберегами киває тобі.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Buy a charm", "Купити оберіг"),
        cost: 20,
        outcomes: [
          out(
            3,
            "The charm hums warmly in your pocket. You feel safer already.",
            "Оберіг тепло гуде в кишені. Тобі вже спокійніше.",
            { health: 4 },
          ),
          out(
            1,
            "It is just a painted stone. A lovely painted stone that a collector buys from you down the road.",
            "Це просто розфарбований камінь. Гарний розфарбований камінь, який згодом купує колекціонер.",
            { gold: 25 },
          ),
        ],
      },
      {
        icon: "magnifyingGlass",
        label: both(
          "Ask where it was last seen",
          "Спитати, де його бачили востаннє",
        ),
        outcomes: [
          out(
            2,
            "A trader sells you a map to a place the creature avoids. It saves you a long night.",
            "Торговець продає мапу до місця, яке створіння обходить. Це рятує від довгої ночі.",
            { gold: 20 },
          ),
          out(
            2,
            "The trader's information cost more than it was worth.",
            "Інформація торговця коштує більше, ніж варта.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "ninjaMask",
        label: both("Offer to hunt it", "Запропонувати вполювати"),
        outcomes: [
          out(
            2,
            "You come back at dawn with scratches and a reward from the village.",
            "Ти повертаєшся на світанку з подряпинами та нагородою від села.",
            { gold: 50, health: -2 },
          ),
          out(
            2,
            "You come back at dawn with scratches, and a lesson in respect.",
            "Ти повертаєшся на світанку з подряпинами й уроком поваги.",
            { card: "ally", health: -2 },
          ),
        ],
      },
    ],
  },
];
