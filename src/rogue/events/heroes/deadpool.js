import { both, out, leave } from "../helpers.js";

export const deadpoolEvents = [
  {
    id: "dp_chimichanga",
    hero: "deadpool",
    icon: "bread",
    tint: "#c93a3a",
    weight: 1,
    title: both("The chimichanga truck", "Фургон із чимічангами"),
    text: both(
      "A food truck blocks the road. The menu has one item, the cook wears a mask, and a sign says your eighth chimichanga is free. You have eaten seven.",
      "Фургон із їжею перегороджує дорогу. У меню одна позиція, кухар у масці, а табличка каже, що восьма чимічанга безплатна. Ти вже з'їв сім.",
    ),
    choices: [
      {
        icon: "firstAidKit",
        label: both("Claim the free one", "Забрати безплатну"),
        outcomes: [
          out(
            3,
            "Crispy, hot and free. Best meal of the whole journey.",
            "Хрустка, гаряча й безплатна. Найкраща їжа за всю подорож.",
            { health: 7 },
          ),
          out(
            2,
            "The cook insists the card was stamped wrong. The argument gets physical.",
            "Кухар наполягає, що картку проштамповано неправильно. Суперечка переходить у бійку.",
            { health: -5 },
          ),
        ],
      },
      {
        icon: "shakingHands",
        label: both("Offer to cook with him", "Запропонувати готувати разом"),
        outcomes: [
          out(
            3,
            "He likes your style and decides to tag along. He talks a lot.",
            "Йому подобається твій стиль, і він вирішує йти з тобою. Він багато говорить.",
            { card: "ally" },
          ),
          out(2, "Hot oil. Very hot oil.", "Гаряча олія. Дуже гаряча олія.", {
            health: -4,
          }),
        ],
      },
      leave(
        "You are not that hungry. Probably.",
        "Ти не настільки голодний. Мабуть.",
      ),
    ],
  },
  {
    id: "dp_invoice",
    hero: "deadpool",
    icon: "coins",
    tint: "#d0d0d0",
    weight: 1,
    title: both("The invoice", "Рахунок"),
    text: both(
      "A crumpled invoice is pinned to a tree with a katana. It lists services you never ordered, a total you cannot afford, and the words CASH ONLY.",
      "До дерева катаною пришпилено зім'ятий рахунок. У ньому послуги, яких ти не замовляв, сума, яку ти не потягнеш, і слова ЛИШЕ ГОТІВКА.",
    ),
    choices: [
      {
        icon: "coins",
        label: both("Pay it", "Сплатити"),
        outcomes: [
          out(
            3,
            "A mercenary appears, counts the money and offers his services. For free. This once.",
            "З'являється найманець, рахує гроші й пропонує свої послуги. Безплатно. Цього разу.",
            { card: "ally", gold: -20 },
          ),
          out(
            2,
            "Nobody comes. The money is just gone.",
            "Ніхто не приходить. Гроші просто зникли.",
            { gold: -20 },
          ),
        ],
      },
      {
        icon: "robberHand",
        label: both("Keep the katana", "Забрати катану"),
        outcomes: [
          out(
            3,
            "A fine blade. A collector pays well for it.",
            "Гарний клинок. Колекціонер добре за нього платить.",
            { gold: 40 },
          ),
          out(
            2,
            "Its owner wants it back. Loudly.",
            "Власник хоче її назад. Голосно.",
            { health: -6 },
          ),
        ],
      },
      leave("You pretend you never saw it.", "Ти вдаєш, що нічого не бачив."),
    ],
  },
  {
    id: "dp_teleport",
    hero: "deadpool",
    icon: "boltSpellCast",
    tint: "#b03a3a",
    weight: 1,
    title: both("Push to teleport", "Натисни, щоб телепортуватися"),
    text: both(
      "A big red button is duct-taped to a lamppost. Someone wrote on the tape: PUSH TO TELEPORT. Below, smaller: probably.",
      "До ліхтаря скотчем приклеєно велику червону кнопку. На скотчі хтось написав: НАТИСНИ, ЩОБ ТЕЛЕПОРТУВАТИСЯ. Нижче, дрібніше: мабуть.",
    ),
    choices: [
      {
        icon: "punch",
        label: both("Push it", "Натиснути"),
        outcomes: [
          out(
            3,
            "You land in a vault full of someone else's money.",
            "Ти опиняєшся у сховищі, повному чужих грошей.",
            { gold: 40 },
          ),
          out(
            2,
            "You arrive. Some of you arrives a bit later.",
            "Ти прибуваєш. Частина тебе прибуває трохи згодом.",
            { health: -7 },
          ),
        ],
      },
      {
        icon: "bookPile",
        label: both("Take it apart", "Розібрати"),
        outcomes: [
          out(
            3,
            "Inside are notes on how to fight dirty. Useful.",
            "Усередині нотатки про те, як битися брудно. Корисно.",
            { card: "own" },
          ),
          out(2, "It was a bomb. A small one.", "Це була бомба. Невелика.", {
            health: -4,
          }),
        ],
      },
      leave(
        "Some buttons are not meant to be pushed.",
        "Деякі кнопки не для того, щоб їх натискати.",
      ),
    ],
  },
];
