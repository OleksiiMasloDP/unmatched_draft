import { both, out, leave } from "../helpers.js";

export const jekyll_hydeEvents = [
  {
    id: "jh_study",
    hero: "jekyll-hyde",
    icon: "bookPile",
    tint: "#7fbf4d",
    weight: 1,
    title: both("The doctor's study", "Кабінет лікаря"),
    text: both(
      "A gas lamp burns late in a cluttered study. A polite doctor in a neat waistcoat looks up from his notes and offers to tend your wounds. Behind him, a row of green vials bubbles softly, and he is careful not to look at them.",
      "У захаращеному кабінеті допізна горить газова лампа. Ввічливий лікар в охайному жилеті відривається від нотаток і пропонує оглянути твої рани. Позаду нього тихо булькає ряд зелених колб, і він старанно на них не дивиться.",
    ),
    choices: [
      {
        icon: "firstAidKit",
        label: both("Let him treat you", "Дозволити себе полікувати"),
        outcomes: [
          out(
            3,
            "His hands are steady and his methods are modern. You leave feeling better than you have in weeks.",
            "Його руки тверді, а методи сучасні. Ти йдеш, почуваючись краще, ніж за останні тижні.",
            { health: 7 },
          ),
          out(
            2,
            "He is distracted halfway through and rushes the stitches, but they hold.",
            "Посеред роботи він відволікається й поспіхом накладає шви, але вони тримаються.",
            { health: 3 },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both("Read his research", "Почитати його дослідження"),
        outcomes: [
          out(
            3,
            "His notes on the human mind are brilliant. One idea changes how you fight.",
            "Його нотатки про людський розум блискучі. Одна ідея змінює твій бойовий стиль.",
            { card: "ally" },
          ),
          out(
            2,
            "The later pages grow frantic and hard to read. You put them down and rethink one of your own habits.",
            "Останні сторінки стають гарячковими й нерозбірливими. Ти відкладаєш їх і переосмислюєш одну з власних звичок.",
            { card: "own" },
          ),
        ],
      },
      {
        icon: "coins",
        label: both(
          "Pay for a private consultation",
          "Оплатити приватну консультацію",
        ),
        cost: 20,
        outcomes: [
          out(
            3,
            "He prescribes rest, a tonic and a technique he calls 'scientific'. All three work.",
            "Він призначає відпочинок, тонік і прийом, який називає «науковим». Усі три працюють.",
            { health: 4, card: "ally" },
          ),
          out(
            2,
            "The tonic tastes terrible, but your wounds close overnight.",
            "Тонік жахливий на смак, але рани затягуються за ніч.",
            { health: 8 },
          ),
        ],
      },
      leave(
        "You thank him and leave. As the door closes, you hear glass break.",
        "Ти дякуєш і йдеш. Коли двері зачиняються, ти чуєш, як б'ється скло.",
      ),
    ],
  },
  {
    id: "jh_mirror",
    hero: "jekyll-hyde",
    icon: "ghost",
    tint: "#4f7a3a",
    weight: 1,
    title: both("The cracked mirror", "Тріснуте дзеркало"),
    text: both(
      "In an empty room hangs a cracked mirror. Your reflection looks back at you with a smile you are not making. A voice inside the glass says that everyone has a second self, and offers to introduce you to yours.",
      "У порожній кімнаті висить тріснуте дзеркало. Твоє відображення дивиться на тебе з усмішкою, якої ти не робиш. Голос зі скла каже, що в кожного є друге «я», і пропонує тебе з твоїм познайомити.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Embrace your dark side", "Прийняти свою темну сторону"),
        outcomes: [
          out(
            3,
            "Something wild and strong wakes up inside you. You will put it to good use.",
            "Щось дике й сильне прокидається в тобі. Ти знайдеш цьому добре застосування.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "It takes control for an hour. You wake up bruised, with coins that are not yours.",
            "Воно бере контроль на годину. Ти прокидаєшся в синцях і з монетами, які не твої.",
            { health: -5, gold: 40 },
          ),
        ],
      },
      {
        icon: "rock",
        label: both("Smash the mirror", "Розбити дзеркало"),
        outcomes: [
          out(
            3,
            "The glass shatters and the voice falls silent. You feel more like yourself than ever.",
            "Скло розлітається, і голос замовкає. Ти почуваєшся собою як ніколи.",
            { health: 5 },
          ),
          out(
            2,
            "The shards cut your hand. In the frame you find an old coin purse.",
            "Уламки ранять тобі руку. У рамі ти знаходиш старий гаманець.",
            { health: -2, gold: 30 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both(
          "Leave your worst self in the glass",
          "Залишити гірше «я» у склі",
        ),
        remove: true,
        gold: 0,
        text: both(
          "Your reflection takes one of your bad habits and keeps it. It does not seem to mind.",
          "Твоє відображення забирає одну з твоїх поганих звичок і залишає собі. Схоже, воно не проти.",
        ),
      },
      leave(
        "You cover the mirror with a sheet and walk out. The smile stays with you for a while.",
        "Ти накриваєш дзеркало простирадлом і виходиш. Та усмішка ще якийсь час лишається з тобою.",
      ),
    ],
  },
  {
    id: "jh_alley",
    hero: "jekyll-hyde",
    icon: "hornedSkull",
    tint: "#2f5a2a",
    weight: 1,
    title: both("Fog in the alley", "Туман у провулку"),
    text: both(
      "In the thick London fog, a hunched brute with burning eyes knocks a passerby to the ground and turns toward you. He grins as if he knows you, and asks whether you would like to see what real freedom feels like.",
      "У густому лондонському тумані сутулий громило з палаючими очима збиває перехожого з ніг і повертається до тебе. Він шкірить зуби, ніби тебе знає, і питає, чи хочеш ти відчути, якою буває справжня свобода.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Fight him", "Битися з ним"),
        outcomes: [
          out(
            3,
            "He is strong but careless. You learn a brutal trick from the way he fights.",
            "Він сильний, але необережний. З того, як він б'ється, ти вчишся жорстокого прийому.",
            { health: -3, card: "ally" },
          ),
          out(
            2,
            "He laughs the whole time he is beating you. Then he simply vanishes into the fog.",
            "Він сміється весь час, поки тебе б'є. А потім просто зникає в тумані.",
            { health: -6 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Help the passerby", "Допомогти перехожому"),
        outcomes: [
          out(
            3,
            "He is a wealthy man and grateful. He presses a heavy purse into your hands.",
            "Він заможна людина й вдячний. Він вкладає тобі в руки важкий гаманець.",
            { gold: 50 },
          ),
          out(
            2,
            "He is badly hurt. You do what you can and share your bandages.",
            "Він тяжко поранений. Ти робиш, що можеш, і ділишся бинтами.",
            { health: -2, gold: 20 },
          ),
        ],
      },
      {
        icon: "footsteps",
        label: both("Follow him through the fog", "Піти за ним крізь туман"),
        outcomes: [
          out(
            3,
            "He leads you to a respectable house and slips inside. You take what he dropped on the steps.",
            "Він приводить тебе до поважного будинку й прослизає всередину. Ти забираєш те, що він упустив на сходах.",
            { gold: 35 },
          ),
          out(
            2,
            "You lose him and yourself in the fog for hours. You come out tired but wiser.",
            "Ти годинами губиш у тумані і його, і себе. Виходиш утомленим, але мудрішим.",
            { card: "own" },
          ),
        ],
      },
      leave(
        "You back away into the fog. His laughter follows you down the street.",
        "Ти відступаєш у туман. Його сміх іде за тобою вулицею.",
      ),
    ],
  },
];
