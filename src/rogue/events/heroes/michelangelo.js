import { both, out, nothing, leave } from "../helpers.js";

export const michelangeloEvents = [
  {
    id: "mikey_pizza",
    hero: "michelangelo",
    icon: "bread",
    tint: "#f08a24",
    weight: 1,
    title: both("Midnight delivery", "Опівнічна доставка"),
    text: both(
      "A manhole cover lifts and four green hands pass a very large, very warm box up into the street. A cheerful voice from below says that it is for you, and that you should hurry, because a pizza has a very limited window of greatness.",
      "Каналізаційний люк піднімається, і чотири зелені руки передають на вулицю дуже велику й дуже теплу коробку. Веселий голос знизу каже, що це для тебе, і що слід поспішити, бо піца має дуже обмежене вікно величі.",
    ),
    choices: [
      {
        icon: "bread",
        label: both("Dig in right now", "Одразу взятися за піцу"),
        outcomes: [
          out(
            3,
            "It is the best slice of your life. You feel ready for anything, and the voice below tosses up a quick tip as a bonus.",
            "Це найкращий шматок у твоєму житті. Ти почуваєшся готовим до всього, а голос знизу гукає ще й швидку пораду на додачу.",
            { health: 4, card: "ally" },
          ),
          out(
            2,
            "You are far too enthusiastic. There is cheese on your armor for the rest of the journey.",
            "Ти надто завзятий. Решту подорожі на твоїх латах лишається сир.",
            { health: 2 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Tip the delivery crew", "Дати чайові доставці"),
        cost: 15,
        outcomes: [
          out(
            3,
            "The crew whoops. Someone leans out of the manhole to show you a flashy move, followed by a small shower of confetti.",
            "Команда кричить від захвату. Хтось висувається з люка, щоб показати ефектний прийом, а слідом летить легка злива конфетті.",
            { card: "ally" },
          ),
          out(
            2,
            "They give you the secret sauce recipe, and also some gold, which is the real treasure.",
            "Вони віддають тобі рецепт секретного соусу, а ще трохи золота, яке і є справжнім скарбом.",
            { gold: 45 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Ask about the pizza box", "Спитати про коробку"),
        outcomes: [
          out(
            3,
            "A voice says there is a lot more where that came from, then falls silent, mouth full.",
            "Голос каже, що там набагато більше, ніж здається, і замовкає з повним ротом.",
            { gold: 35 },
          ),
          out(
            2,
            "The box turns out to hold only the box. It is delicious cardboard, apparently, and you do feel fuller.",
            "У коробці виявляється лише коробка. Це смачний картон, схоже, і ти справді почуваєшся ситішим.",
            { health: 3 },
          ),
        ],
      },
      leave(
        "You close the box carefully and put it back. The manhole cover drops with a soft, disappointed thunk.",
        "Ти обережно закриваєш коробку й повертаєш її. Люк із тихим розчарованим стуком опускається.",
      ),
    ],
  },
  {
    id: "mikey_sewer",
    hero: "michelangelo",
    icon: "torch",
    tint: "#4a9d4f",
    weight: 1,
    title: both("The sewer dojo", "Канальне додзьо"),
    text: both(
      "Down a ladder, past a drip that has been dripping since before your grandparents, a wide stone room shines with candlelight. Four shapes in orange, purple, blue and red practice in the dark, and one of them, the orange one, waves at you with a nunchaku that does not stop spinning.",
      "Униз по драбині, повз краплю, що капає ще з часів, коли твої бабусі й дідусі були молодими, світиться свічками широка кам'яна кімната. Четверо постатей в оранжевому, фіолетовому, синьому й червоному тренуються в темряві, а одна, оранжева, махає тобі нунчаками, що не припиняють крутитися.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Join the training", "Приєднатися до тренування"),
        outcomes: [
          out(
            3,
            "You learn a move named after a sound effect. It works great, which is the most important thing about it.",
            "Ти вчиш прийом, названий на честь звукового ефекту. Він працює чудово, і це найважливіше.",
            { card: "ally" },
          ),
          out(
            2,
            "You spend two hours getting thrown over a shoulder. You are sore, and a little smarter.",
            "Ти дві години літаєш через плече. Тобі болить, але ти трохи розумніший.",
            { health: -3, card: "own" },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both(
          "Borrow a pizza slice from the table",
          "Позичити шматок піци зі столу",
        ),
        outcomes: [
          out(
            3,
            "Nobody saw you. The slice was still warm. Nobody saw you.",
            "Ніхто тебе не бачив. Шматок був ще теплий. Ніхто тебе не бачив.",
            { health: 3, gold: 20 },
          ),
          out(
            2,
            "A very serious turtle looks at you for a very long time. You pay a small tax in pride.",
            "Дуже серйозна черепаха довго на тебе дивиться. Ти сплачуєш невеликий податок гордістю.",
            { gold: -15 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both(
          "Trade stories over a snack",
          "Обмінятися історіями за перекусом",
        ),
        cost: 10,
        outcomes: [
          out(
            3,
            "They tell you everything about the best fights of their lives and show you a few moves. You get a high five too.",
            "Вони розповідають усе про найкращі бої свого життя й показують кілька прийомів. Ще й «дай п'ять» перепадає.",
            { card: "ally" },
          ),
          out(
            2,
            "The orange one slips you a coin 'for the road' and winks, though it is hard to tell with a mask.",
            "Оранжевий потай дає тобі монету «на дорогу» й підморгує, хоча крізь маску важко зрозуміти.",
            { gold: 40 },
          ),
        ],
      },
      leave(
        "'Cowabunga, dude!' calls the orange one from the dark as you climb back up.",
        "«Кавабанґа, друже!» гукає оранжевий із темряви, поки ти видираєшся вгору.",
      ),
    ],
  },
  {
    id: "mikey_party",
    hero: "michelangelo",
    icon: "laurels",
    tint: "#f5b22e",
    weight: 1,
    title: both("The rooftop party", "Вечірка на даху"),
    text: both(
      "Music thumps from a flat rooftop strung with lights. A reporter in a yellow jacket is trying to interview a very tall green party-goer who is balancing a pizza on each hand and has apparently decided to be everyone's best friend.",
      "З плаского даху, обвішаного ліхтариками, лунає музика. Репортерка в жовтій куртці намагається взяти інтерв'ю в дуже високого зеленого гостя, що балансує по піці на кожній руці й, схоже, вирішив стати найкращим другом для всіх.",
    ),
    choices: [
      {
        icon: "cardPlay",
        label: both("Join the dance floor", "Піти танцювати"),
        outcomes: [
          out(
            3,
            "Three songs later you have new friends, and one of them shows you a dance step that turns out to be a fighting move.",
            "Через три пісні в тебе нові друзі, і один із них показує танцювальний рух, що виявляється бойовим прийомом.",
            { card: "ally", health: 2 },
          ),
          out(
            2,
            "You dance extremely well for a stranger. The crowd tips you generously.",
            "Ти танцюєш неймовірно добре для незнайомця. Натовп щедро кидає тобі чайові.",
            { gold: 45 },
          ),
        ],
      },
      {
        icon: "crystalBall",
        label: both(
          "Help the reporter with her interview",
          "Допомогти репортерці з інтерв'ю",
        ),
        outcomes: [
          out(
            3,
            "She leans in and shares a tip with a wink. 'You never know when you might need a story,' she says.",
            "Вона нахиляється й підморгуючи ділиться порадою. «Ніколи не знаєш, коли знадобиться історія», — каже вона.",
            { card: "ally" },
          ),
          out(
            2,
            "The tall green guest hijacks the camera and tells everyone about his favorite toppings. It goes viral. You are paid in coins, not fame.",
            "Високий зелений гість перехоплює камеру й розповідає всім про свої улюблені начинки. Це набирає популярності. Тобі платять монетами, а не славою.",
            { gold: 35 },
          ),
        ],
      },
      {
        icon: "twoCoins",
        label: both("Buy a round for everyone", "Купити всім по колу"),
        cost: 25,
        outcomes: [
          out(
            3,
            "The rooftop erupts. A tall green guest gives you a bear hug and a quick lesson, and you walk away feeling excellent.",
            "Дах вибухає. Високий зелений гість обіймає тебе й дає швидкий урок, а ти йдеш, почуваючись чудово.",
            { card: "ally", health: 3 },
          ),
          out(
            2,
            "Someone buys the next round with a huge tip. Net result: you are ahead, by a lot.",
            "Хтось ставить наступне коло й залишає гору чайових. Підсумок: ти в плюсі, і то вельми.",
            { gold: 60 },
          ),
        ],
      },
      leave(
        "You slip away before the confetti cannon goes off. You still get covered, but you are far away.",
        "Ти тихо йдеш, поки не вистрілила конфетті-гармата. Конфетті все одно тебе накриває, але ти вже далеко.",
      ),
    ],
  },
];
