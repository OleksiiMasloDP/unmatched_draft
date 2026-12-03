import { both, out, leave } from "../helpers.js";

export const muhammadAliEvents = [
  {
    id: "ali_bell",
    hero: "muhammad-ali",
    icon: "punch",
    tint: "#c9a24a",
    weight: 1,
    title: both("The last round", "Останній раунд"),
    text: both(
      "An empty ring stands in the middle of the road. A brass bell hangs over it, and as you approach it rings once. A voice from nowhere announces the next round.",
      "Посеред дороги стоїть порожній ринг. Над ним висить мідний дзвін, і коли ти підходиш, він дзвенить один раз. Голос нізвідки оголошує наступний раунд.",
    ),
    choices: [
      {
        icon: "crossedSwords",
        label: both("Step into the ring", "Вийти на ринг"),
        outcomes: [
          out(
            3,
            "You dance, you dodge, and when the bell rings again you are still standing. Someone in the dark applauds and offers to train with you.",
            "Ти танцюєш, ухиляєшся, і коли дзвін лунає знову, ти ще на ногах. Хтось у темряві аплодує й пропонує тренуватися разом.",
            { card: "ally" },
          ),
          out(
            2,
            "An invisible opponent hits harder than you expected.",
            "Невидимий суперник б'є сильніше, ніж ти очікував.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "firstAidKit",
        label: both("Sit in the corner and rest", "Сісти в кут і відпочити"),
        outcomes: [
          out(
            3,
            "A towel, a sip of water, a minute of silence. You feel ready again.",
            "Рушник, ковток води, хвилина тиші. Ти знову готовий.",
            { health: 6 },
          ),
          out(
            2,
            "The bell rings before you catch your breath.",
            "Дзвін лунає раніше, ніж ти встигаєш перевести подих.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "You duck under the ropes and walk on.",
        "Ти пірнаєш під канати й ідеш далі.",
      ),
    ],
  },
  {
    id: "ali_press",
    hero: "muhammad-ali",
    icon: "scrollUnfurled",
    tint: "#c94a3a",
    weight: 1,
    title: both("The press conference", "Пресконференція"),
    text: both(
      "A crowd of reporters surrounds you, pushing microphones in your face. They want a prediction, a promise, a rhyme. Everyone is waiting for what you will say.",
      "Натовп репортерів оточує тебе й тицяє мікрофони в обличчя. Їм потрібне передбачення, обіцянка, рима. Усі чекають, що ти скажеш.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Boast loudly", "Гучно похвалитися"),
        outcomes: [
          out(
            3,
            "The headlines love you. A sponsor pays for the next fight.",
            "Заголовки тебе обожнюють. Спонсор оплачує наступний бій.",
            { gold: 30 },
          ),
          out(
            2,
            "Your boast reaches the wrong ears, and they come looking for you.",
            "Твоя похвальба доходить не до тих вух, і по тебе приходять.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Answer honestly", "Відповісти чесно"),
        outcomes: [
          out(
            3,
            "An old reporter likes your honesty and shares what he knows about your enemies.",
            "Старому репортерові подобається твоя чесність, і він ділиться тим, що знає про твоїх ворогів.",
            { card: "own" },
          ),
          out(
            2,
            "Nobody buys a quiet story. The crowd turns on you.",
            "Ніхто не купує тиху історію. Натовп обертається проти тебе.",
            { health: -3 },
          ),
        ],
      },
      leave(
        "No comment. You push through the crowd.",
        "Без коментарів. Ти проштовхуєшся крізь натовп.",
      ),
    ],
  },
  {
    id: "ali_belt",
    hero: "muhammad-ali",
    icon: "laurels",
    tint: "#3f9a5a",
    weight: 1,
    title: both("The champion's belt", "Пояс чемпіона"),
    text: both(
      "On a pedestal lies a heavy green belt with a gold plate that shines like the sun. A sign beside it reads: for whoever can take it.",
      "На постаменті лежить важкий зелений пояс із золотою пластиною, що сяє, як сонце. Табличка поруч каже: для того, хто зможе його взяти.",
    ),
    choices: [
      {
        icon: "muscleUp",
        label: both("Take the belt", "Взяти пояс"),
        outcomes: [
          out(
            3,
            "No one stops you. The gold plate alone is worth a fortune.",
            "Ніхто тебе не зупиняє. Сама лише золота пластина коштує цілий статок.",
            { gold: 40 },
          ),
          out(
            2,
            "The last champion was not ready to give it up.",
            "Попередній чемпіон не був готовий його віддати.",
            { health: -7 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Challenge its keeper", "Кинути виклик охоронцю"),
        outcomes: [
          out(
            3,
            "A fair fight, a hard one. In the end the keeper shakes your hand and joins you.",
            "Чесний бій, важкий бій. Зрештою охоронець тисне тобі руку й приєднується до тебе.",
            { card: "ally", health: -2 },
          ),
          out(
            2,
            "The keeper floats like a butterfly. You never see the punch coming.",
            "Охоронець пурхає, як метелик. Ти так і не помічаєш удару.",
            { health: -5 },
          ),
        ],
      },
      leave(
        "Some titles are not yours to take.",
        "Деякі титули не тобі брати.",
      ),
    ],
  },
];
