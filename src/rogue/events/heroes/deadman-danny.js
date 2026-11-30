import { both, out, nothing, leave } from "../helpers.js";

export const deadman_dannyEvents = [
  {
    id: "danny_wreck",
    hero: "deadman-danny",
    icon: "hornedSkull",
    tint: "#e0592a",
    weight: 1,
    title: both("A lifetime warranty", "Довічна гарантія"),
    text: both(
      "A scorched spaceship wreck smokes by the road. A grinning salesman waves a stack of papers. 'Barely used! One careful owner! Lifetime warranty, and trust me, I am a lifetime.'",
      "Біля дороги диміє обгорілий уламок космічного корабля. Усміхнений продавець махає стосом паперів. «Майже новий! Один дбайливий власник! Довічна гарантія, і повір, я — довічний».",
    ),
    choices: [
      {
        icon: "shakingHands",
        label: both("Buy the ship", "Купити корабель"),
        cost: 40,
        outcomes: [
          out(
            2,
            "It starts on the third try and leaves a trail of fire. In the glovebox is a manual with a very useful page, and you study it.",
            "Він заводиться з третього разу й залишає вогняний слід. У бардачку лежить інструкція з дуже корисною сторінкою, і ти її вивчаєш.",
            { card: "ally" },
          ),
          out(
            2,
            "The engine explodes before you finish signing. The warranty, he says cheerfully, does not cover that.",
            "Двигун вибухає, ще до того як ти підписав папери. Гарантія, весело каже він, такого не покриває.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "rollingDices",
        label: both("Haggle the price down", "Збити ціну"),
        outcomes: [
          out(
            2,
            "He sighs, throws in a fire extinguisher and a quick lesson to be rid of you.",
            "Він зітхає, докладає вогнегасник і швидкий урок, аби позбутися тебе.",
            { card: "any" },
          ),
          out(
            2,
            "He haggles better than you. You leave with a signed receipt for nothing and a lighter purse.",
            "Він торгується краще за тебе. Ти йдеш із підписаною квитанцією ні за що й легшим гаманцем.",
            { gold: -25 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Strip the wreck for parts", "Розібрати уламок на деталі"),
        outcomes: [
          out(
            3,
            "Under the scorched plating you find a pouch of fuel coupons worth real coin.",
            "Під обгорілою обшивкою ти знаходиш мішечок купонів на паливо, які коштують справжніх грошей.",
            { gold: 45 },
          ),
          out(
            1,
            "A hidden fuel tank ignites. The salesman applauds your commitment.",
            "Прихований паливний бак спалахує. Торговець аплодує твоїй відданості справі.",
            { health: -3 },
          ),
        ],
      },
      {
        icon: "monkFace",
        label: both("Void the old warranty", "Анулювати стару гарантію"),
        remove: true,
        gold: 0,
        text: both(
          'He stamps a card as "void" with a flourish and it burns out of your deck in a puff of smoke.',
          "Він урочисто ставить штамп «анульовано» на карті, і та згоряє з колоди хмаринкою диму.",
        ),
      },
    ],
  },
];
