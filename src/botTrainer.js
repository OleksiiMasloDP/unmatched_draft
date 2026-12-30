import { reactive } from "vue";
import base from "./botData.json";
import trained from "./botTrained.json";
import { buildAllCards, buildCustomCards, everyHero } from "./packDraftData.js";

const KEY = "botTrainer_v1";

const read = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {};
    const baked = trained.answers || {};
    const answers = {};
    const sent = { ...(raw.sent || {}) };
    for (const [id, value] of Object.entries(raw.answers || {})) {
      if (id in baked) sent[id] = value;
      else answers[id] = value;
    }
    return { answers, notes: raw.notes || {}, sent };
  } catch {
    return { answers: {}, notes: {}, sent: {} };
  }
};

export const trainer = reactive(read());

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(trainer));
  } catch {
    return;
  }
};

const opt = (value, en, ua, tone = "mid", subEn = "", subUa = "") => ({
  value,
  en,
  ua,
  tone,
  subEn,
  subUa,
});
const hasKids = (hero) => Boolean(hero?.sidekick);
const heroById = new Map(everyHero.map((hero) => [hero.id, hero]));
const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");

const TACTICS = [
  {
    id: "noDefense",
    en: "You're in reach of the enemy hero and have no defense cards in hand. What do you do?",
    ua: "Ви в зоні удару ворожого героя, у руці немає карт захисту. Що робите?",
    options: [
      opt("attack", "Attack anyway", "Атакую все одно", "hot"),
      opt("draw", "Maneuver to draw", "Маневр, щоб добрати", "mid"),
      opt("retreat", "Retreat out of reach", "Відступаю з зони удару", "cold"),
    ],
  },
  {
    id: "opening",
    en: "First turn, the enemy is far away. Best start?",
    ua: "Перший хід, ворог далеко. Найкращий старт?",
    options: [
      opt("close", "Close in fast", "Швидко зближуюсь", "hot"),
      opt("scheme", "Useful scheme first", "Спершу корисний виверт", "mid"),
      opt(
        "draw",
        "Two maneuvers, collect cards",
        "Два маневри, набираю карти",
        "cold",
      ),
    ],
  },
  {
    id: "attackPick",
    en: "You attack and don't know their defense. Which card do you play?",
    ua: "Ви атакуєте й не знаєте їхнього захисту. Яку карту граєте?",
    options: [
      opt("best", "My strongest", "Найсильнішу", "hot"),
      opt("medium", "Medium, keep the best", "Середню, найкращу бережу", "mid"),
      opt("bait", "Weak one as bait", "Слабку як приманку", "cold"),
    ],
  },
  {
    id: "takeHit",
    en: "A weak attack is coming, you have lots of health and 3 cards. Defend?",
    ua: "Летить слабка атака, у вас багато здоров'я і 3 карти. Захищаєтесь?",
    options: [
      opt("best", "Yes, with a good card", "Так, гарною картою", "hot"),
      opt("cheap", "Yes, with the cheapest", "Так, найдешевшою", "mid"),
      opt(
        "skip",
        "No, take it and keep cards",
        "Ні, приймаю удар, бережу карти",
        "cold",
      ),
    ],
  },
  {
    id: "fullHand",
    en: "Your hand is full (7 cards). Your next action?",
    ua: "Рука повна (7 карт). Ваша наступна дія?",
    options: [
      opt(
        "attack",
        "Attack to spend cards",
        "Атакую, щоб витратити карти",
        "hot",
      ),
      opt("scheme", "Play a scheme", "Граю виверт", "mid"),
      opt(
        "move",
        "Maneuver anyway and discard",
        "Маневр усе одно, скидаю зайве",
        "cold",
      ),
    ],
  },
  {
    id: "finish",
    en: "The enemy hero has 4 health, you have a 4 attack. Go?",
    ua: "У ворожого героя 4 здоров'я, у вас атака 4. Атакуєте?",
    options: [
      opt("always", "Always", "Завжди", "hot"),
      opt(
        "fewCards",
        "Only if they have few cards",
        "Лише якщо в них мало карт",
        "mid",
      ),
      opt(
        "wait",
        "Wait for a boost or a bigger card",
        "Чекаю на поліпшення чи сильнішу карту",
        "cold",
      ),
    ],
  },
  {
    id: "fatigue",
    en: "Their deck is empty, yours has 5 cards. Plan?",
    ua: "Їхня колода порожня, у вас 5 карт. План?",
    options: [
      opt("push", "Keep attacking", "Далі атакую", "hot"),
      opt("hp", "Depends on health", "Залежить від здоров'я", "mid"),
      opt(
        "stall",
        "Run and let fatigue work",
        "Тікаю, хай працює втома",
        "cold",
      ),
    ],
  },
  {
    id: "boostUse",
    en: "When do you boost an attack?",
    ua: "Коли ви поліпшуєте атаку?",
    options: [
      opt("often", "Whenever I can", "Щоразу, коли можу", "hot"),
      opt(
        "needed",
        "To finish or to beat a defense",
        "Щоб добити чи пробити захист",
        "mid",
      ),
      opt(
        "rare",
        "Rarely, cards matter more",
        "Рідко, карти важливіші",
        "cold",
      ),
    ],
  },
  {
    id: "rangeVsMelee",
    en: "You're melee, the enemy is ranged. Plan?",
    ua: "Ви ближній бій, ворог дальній. План?",
    options: [
      opt("chase", "Chase straight away", "Одразу переслідую", "hot"),
      opt(
        "zones",
        "Approach through cover and zones",
        "Підходжу через укриття й зони",
        "mid",
      ),
      opt("wait", "Wait for them to come", "Чекаю, поки підійдуть", "cold"),
    ],
  },
  {
    id: "behind",
    en: "You're behind: 5 health against 12. Plan?",
    ua: "Ви позаду: 5 здоров'я проти 12. План?",
    options: [
      opt("allIn", "All in", "Ва-банк", "hot"),
      opt(
        "kids",
        "Thin out their sidekicks",
        "Вибиваю їхніх помічників",
        "mid",
      ),
      opt("long", "Defend and play long", "Захищаюсь і граю в довгу", "cold"),
    ],
  },
  {
    id: "attackOrDraw",
    en: "Fresh turn: 4 cards, the enemy is in reach. Attack or maneuver?",
    ua: "Новий хід: 4 карти, ворог у зоні удару. Атака чи маневр?",
    options: [
      opt("attack", "Attack", "Атака", "hot"),
      opt(
        "both",
        "Attack, then maneuver away",
        "Атака, потім маневр геть",
        "mid",
      ),
      opt("draw", "Maneuver first", "Спершу маневр", "cold"),
    ],
  },
  {
    id: "botMistake",
    en: "What does the bot get wrong most often?",
    ua: "Що бот найчастіше робить не так?",
    options: [
      opt("tooAggro", "Attacks too much", "Забагато атакує", "hot"),
      opt("cards", "Wastes good cards", "Марнує гарні карти", "mid"),
      opt("position", "Bad positioning", "Погано стає", "mid"),
      opt("passive", "Too passive", "Занадто пасивний", "cold"),
    ],
  },
];

const CARD_QUESTIONS = [
  {
    id: "keep",
    field: "importance",
    when: () => true,
    en: "How should the bot treat this card?",
    ua: "Як бот має поводитися з цією картою?",
    options: [
      opt(
        9,
        "Save it",
        "Берегти",
        "hot",
        "Never a boost or a throwaway attack, play it when it matters",
        "Не скидати в поліпшення і не віддавати в атаку навмання, грати у вирішальний момент",
      ),
      opt(
        5,
        "Normal card",
        "Звичайна карта",
        "mid",
        "Played and discarded like any other card",
        "Грати й скидати як будь-яку іншу",
      ),
      opt(
        2,
        "Spend it first",
        "Не шкода",
        "cold",
        "First to go as a boost, a discard or a throwaway attack",
        "Першою йде в поліпшення, у скид чи в атаку навмання",
      ),
    ],
  },
  {
    id: "boost",
    field: "boostWill",
    when: (card) => (card.boost ?? 0) > 0,
    en: "Discard this card as a boost?",
    ua: "Скидати цю карту як поліпшення?",
    options: [
      opt(
        9,
        "Gladly",
        "Охоче",
        "hot",
        "A good boost, the bot discards it first",
        "Добре поліпшення, бот скидатиме її першою",
      ),
      opt(
        5,
        "If needed",
        "Якщо треба",
        "mid",
        "Only when the boost decides the combat",
        "Лише коли поліпшення вирішує бій",
      ),
      opt(
        1,
        "Never",
        "Ніколи",
        "cold",
        "The bot never spends it as a boost",
        "Бот ніколи не витрачатиме її на поліпшення",
      ),
    ],
  },
  {
    id: "lean",
    field: "lean",
    when: (card) => card.type === "versatile",
    en: "Is this card for attack or for defense?",
    ua: "Ця карта для атаки чи для захисту?",
    options: [
      opt(
        8,
        "Attack",
        "Атака",
        "hot",
        "The bot attacks with it more often",
        "Бот частіше атакує нею",
      ),
      opt(
        5,
        "Both",
        "Обидва",
        "mid",
        "Whatever fits the moment",
        "Як підходить за ситуацією",
      ),
      opt(
        2,
        "Defense",
        "Захист",
        "cold",
        "The bot keeps it to defend",
        "Бот тримає її для захисту",
      ),
    ],
  },
  {
    id: "timing",
    field: "timing",
    when: (card) => card.type === "scheme",
    en: "When to play this scheme?",
    ua: "Коли грати цей виверт?",
    options: [
      opt(
        8,
        "Right away",
        "Одразу",
        "hot",
        "As soon as it can be played",
        "Щойно її можна зіграти",
      ),
      opt(
        5,
        "When it fits",
        "Коли доречно",
        "mid",
        "The bot judges the moment itself",
        "Бот сам оцінює момент",
      ),
      opt(
        1,
        "Hold it",
        "Тримати",
        "cold",
        "Only at the key moment",
        "Лише в ключовий момент",
      ),
    ],
  },
  {
    id: "who",
    field: "who",
    when: (card, hero) => card.kind === "any" && hasKids(hero),
    en: "Who should play this card?",
    ua: "Хто має грати цю карту?",
    options: [
      opt(
        9,
        "The hero",
        "Герой",
        "hot",
        "The bot plays it mostly with the hero",
        "Бот гратиме нею переважно героєм",
      ),
      opt(
        5,
        "Anyone",
        "Будь-хто",
        "mid",
        "Whoever is in a better spot",
        "Хто зручніше стоїть",
      ),
      opt(
        1,
        "A sidekick",
        "Помічник",
        "cold",
        "The bot plays it mostly with a sidekick",
        "Бот гратиме нею переважно помічником",
      ),
    ],
  },
];

const HERO_QUESTIONS = [
  {
    id: "style",
    when: () => true,
    en: "How should {hero} play?",
    ua: "Як має грати {hero}?",
    options: [
      opt(
        "pressure",
        "Press hard",
        "Тиснути",
        "hot",
        "Attacks and closes in more often",
        "Частіше атакує й зближується",
      ),
      opt(
        "neutral",
        "Balanced",
        "Рівно",
        "mid",
        "No bias either way",
        "Без перекосу",
      ),
      opt(
        "pass",
        "Patient",
        "Терпляче",
        "cold",
        "Attacks less, collects cards, plays for the long game",
        "Менше атакує, набирає карти, грає в довгу",
      ),
    ],
    apply: (value) =>
      ({
        pressure: { style: "pressure", aggro: 1.6 },
        neutral: { style: "neutral", aggro: 1 },
        pass: { style: "pass", aggro: 0.7 },
      })[value],
  },
  {
    id: "hand",
    when: () => true,
    en: "How many cards should {hero} hold before attacking?",
    ua: "Скільки карт {hero} має тримати в руці, щоб атакувати?",
    options: [
      opt(
        2,
        "2",
        "2",
        "hot",
        "Fewer: the bot draws with a maneuver first",
        "Менше — бот спершу добирає маневром",
      ),
      opt(
        3,
        "3",
        "3",
        "mid",
        "Fewer: the bot draws with a maneuver first",
        "Менше — бот спершу добирає маневром",
      ),
      opt(
        4,
        "4",
        "4",
        "mid",
        "Fewer: the bot draws with a maneuver first",
        "Менше — бот спершу добирає маневром",
      ),
      opt(
        5,
        "5",
        "5",
        "cold",
        "Fewer: the bot draws with a maneuver first",
        "Менше — бот спершу добирає маневром",
      ),
    ],
    apply: (value) => ({ boostHand: value }),
  },
  {
    id: "fatigue",
    when: () => true,
    en: "Does {hero} play to run the enemy out of cards?",
    ua: "Чи грає {hero} на те, щоб у суперника скінчилася колода?",
    options: [
      opt(
        2,
        "Yes, that's the plan",
        "Так, це план",
        "hot",
        "The bot stalls when its deck is bigger",
        "Бот тягне час, коли його колода більша",
      ),
      opt(
        1,
        "Sometimes",
        "Іноді",
        "mid",
        "Only when it is clearly ahead on cards",
        "Лише коли явно попереду за картами",
      ),
      opt(
        0,
        "No",
        "Ні",
        "cold",
        "The bot ignores deck sizes",
        "Бот не зважає на розмір колод",
      ),
    ],
    apply: (value) => ({ fatigue: value }),
  },
  {
    id: "focus",
    when: () => true,
    en: "Whom does {hero} hit first?",
    ua: "Кого {hero} б'є насамперед?",
    options: [
      opt(
        9,
        "The enemy hero",
        "Ворожого героя",
        "hot",
        "Goes for the hero even with a sidekick next to it",
        "Бере героя ціллю, навіть якщо поруч помічник",
      ),
      opt(
        6,
        "Depends",
        "Залежить",
        "mid",
        "Hits whoever is easier",
        "Б'є того, кого легше",
      ),
      opt(
        3,
        "Sidekicks first",
        "Спершу помічників",
        "cold",
        "Clears the sidekicks, then the hero",
        "Спершу вибиває помічників, потім героя",
      ),
    ],
    apply: (value) => ({ heroFocus: value }),
  },
  {
    id: "kids",
    when: hasKids,
    target: "sidekicks",
    en: "{kid} ({hero}): how dangerous and valuable?",
    ua: "{kid} ({hero}): наскільки небезпечні й цінні?",
    options: [
      opt(
        9,
        "Very",
        "Дуже",
        "hot",
        "The bot keeps them safe; against them it fears and kills them",
        "Бот береже їх від ударів; граючи проти, остерігається їх і вибиває",
      ),
      opt(
        5,
        "Normal",
        "Звичайні",
        "mid",
        "Some care, no special treatment",
        "Трохи береже, без особливого ставлення",
      ),
      opt(
        2,
        "Weak",
        "Слабкі",
        "cold",
        "The bot doesn't protect them; against them it ignores them",
        "Бот не береже їх; граючи проти, ігнорує й іде на героя",
      ),
    ],
    apply: (value) => ({ importance: value }),
  },
  {
    id: "block",
    when: hasKids,
    target: "sidekicks",
    en: "Should {kid} shield {lead}?",
    ua: "Чи має {kid} закривати собою {lead}?",
    options: [
      opt(
        8,
        "Yes",
        "Так",
        "hot",
        "The bot puts them between the hero and the enemy",
        "Бот ставить їх між героєм і суперником",
      ),
      opt(
        4,
        "Sometimes",
        "Іноді",
        "mid",
        "Only when it's convenient",
        "Лише коли зручно",
      ),
      opt(
        0,
        "No",
        "Ні",
        "cold",
        "They act on their own",
        "Вони діють самі по собі",
      ),
    ],
    apply: (value) => ({ block: value }),
  },
];

const PLAN_QUESTIONS = [
  {
    id: "vsRanged",
    field: "vsRanged",
    en: "{hero} against a ranged hero: distance?",
    ua: "{hero} проти героя дальнього бою: дистанція?",
    options: [
      opt(
        1,
        "Close in",
        "Зближуватись",
        "hot",
        "The bot moves toward the enemy hero",
        "Бот іде до ворожого героя",
      ),
      opt(
        0,
        "Depends",
        "Залежить",
        "mid",
        "No special rule",
        "Без окремого правила",
      ),
      opt(
        -1,
        "Keep away",
        "Триматись подалі",
        "cold",
        "The bot keeps its distance",
        "Бот тримає дистанцію",
      ),
    ],
  },
  {
    id: "vsMelee",
    field: "vsMelee",
    en: "{hero} against a melee hero: distance?",
    ua: "{hero} проти героя ближнього бою: дистанція?",
    options: [
      opt(
        1,
        "Close in",
        "Зближуватись",
        "hot",
        "The bot moves toward the enemy hero",
        "Бот іде до ворожого героя",
      ),
      opt(
        0,
        "Depends",
        "Залежить",
        "mid",
        "No special rule",
        "Без окремого правила",
      ),
      opt(
        -1,
        "Keep away",
        "Триматись подалі",
        "cold",
        "The bot keeps its distance",
        "Бот тримає дистанцію",
      ),
    ],
  },
  {
    id: "vsKids",
    field: "vsKids",
    en: "{hero} against a hero with sidekicks: whom first?",
    ua: "{hero} проти героя з помічниками: кого насамперед?",
    options: [
      opt(
        9,
        "The hero",
        "Героя",
        "hot",
        "Goes straight for the hero",
        "Одразу йде на героя",
      ),
      opt(
        6,
        "Depends",
        "Залежить",
        "mid",
        "Hits whoever is easier",
        "Б'є того, кого легше",
      ),
      opt(
        2,
        "Sidekicks",
        "Помічників",
        "cold",
        "Clears the sidekicks first",
        "Спершу вибиває помічників",
      ),
    ],
  },
  {
    id: "foeEmpty",
    field: "foeEmpty",
    en: "{hero}: the enemy deck is almost empty. Plan?",
    ua: "{hero}: ворожа колода майже порожня. План?",
    options: [
      opt(
        1,
        "Press and finish",
        "Тиснути й добивати",
        "hot",
        "The bot attacks more",
        "Бот більше атакує",
      ),
      opt(
        0,
        "Depends",
        "Залежить",
        "mid",
        "No special rule",
        "Без окремого правила",
      ),
      opt(
        -1,
        "Back off and wait",
        "Відходити й чекати",
        "cold",
        "The bot avoids fights and lets fatigue work",
        "Бот уникає бою, хай працює втома",
      ),
    ],
  },
];

const names = (hero) => ({
  hero: hero.name,
  lead: hero.name.includes("&") ? hero.name.split("&")[0].trim() : hero.name,
  kid: hero.sidekick?.name ?? "",
});

const whoOptions = ({ lead, kid }) => [
  opt(
    9,
    lead,
    lead,
    "hot",
    `The bot plays it mostly with ${lead}`,
    `Бот гратиме нею переважно: ${lead}`,
  ),
  opt(
    5,
    "Anyone",
    "Будь-хто",
    "mid",
    "Whoever is in a better spot",
    "Хто зручніше стоїть",
  ),
  opt(
    1,
    kid,
    kid,
    "cold",
    `The bot plays it mostly with ${kid}`,
    `Бот гратиме нею переважно: ${kid}`,
  ),
];

const PRESS = { a: [1.4, 0.75], even: [1, 1], b: [0.75, 1.4] };

const uniqueCards = () => {
  const seen = new Map();
  for (const card of [...buildAllCards(), ...buildCustomCards()]) {
    const id = `${card.heroId}:${card.key}`;
    if (!seen.has(id)) seen.set(id, card);
  }
  return [...seen.values()];
};

let bankCache = null;

export function questionBank() {
  if (bankCache) return bankCache;
  const list = [];
  for (const item of TACTICS) {
    list.push({
      id: `tactic:${item.id}`,
      kind: "tactic",
      heroes: [],
      en: item.en,
      ua: item.ua,
      options: item.options,
      weight: 10,
    });
  }
  for (const hero of everyHero) {
    for (const item of HERO_QUESTIONS) {
      if (!item.when(hero)) continue;
      list.push({
        id: `hero:${hero.id}:${item.id}`,
        kind: "hero",
        heroes: [hero.id],
        hero,
        en: fill(item.en, names(hero)),
        ua: fill(item.ua, names(hero)),
        options: item.options,
        weight: 7,
        known:
          item.target === "sidekicks"
            ? base.sidekicks?.[hero.id]?.[Object.keys(item.apply(0))[0]] !==
              undefined
            : Object.keys(item.apply(item.options[0].value)).every(
                (field) => base.heroes?.[hero.id]?.[field] !== undefined,
              ),
      });
    }
  }
  for (const hero of everyHero) {
    for (const item of PLAN_QUESTIONS) {
      list.push({
        id: `plan:${hero.id}:${item.id}`,
        kind: "plan",
        heroes: [hero.id],
        hero,
        en: fill(item.en, { hero: hero.name }),
        ua: fill(item.ua, { hero: hero.name }),
        options: item.options,
        weight: 6,
        known: base.heroes?.[hero.id]?.[item.field] !== undefined,
      });
    }
  }
  for (const card of uniqueCards()) {
    const hero = heroById.get(card.heroId);
    const cardKey = `${card.heroId}:${card.key}`;
    for (const item of CARD_QUESTIONS) {
      if (!item.when(card, hero)) continue;
      const who = item.id === "who" ? names(hero) : null;
      list.push({
        id: `card:${cardKey}:${item.id}`,
        kind: "card",
        heroes: [card.heroId],
        card,
        en: who
          ? `Who should play this card: ${who.lead} or ${who.kid}?`
          : item.en,
        ua: who
          ? `Хто має грати цю карту: ${who.lead} чи ${who.kid}?`
          : item.ua,
        options: who ? whoOptions(who) : item.options,
        weight: 4,
        known: base.cards?.[cardKey]?.[item.field] !== undefined,
      });
    }
  }
  for (let i = 0; i < everyHero.length; i++) {
    for (let j = 0; j < everyHero.length; j++) {
      if (i === j) continue;
      const a = everyHero[i];
      const b = everyHero[j];
      if (i < j) {
        list.push({
          id: `pair:${a.id}|${b.id}:press`,
          kind: "matchup",
          heroes: [a.id, b.id],
          pair: [a, b],
          en: `${a.name} vs ${b.name}: who should press?`,
          ua: `${a.name} проти ${b.name}: хто має тиснути?`,
          options: [
            opt("a", a.name, a.name, "hot"),
            opt("even", "Both careful", "Обидва обережно", "mid"),
            opt("b", b.name, b.name, "cold"),
          ],
          weight: 2,
        });
      }
      if (hasKids(b)) {
        list.push({
          id: `pair:${a.id}|${b.id}:target`,
          kind: "matchup",
          heroes: [a.id, b.id],
          pair: [a, b],
          en: `${a.name} vs ${b.name}: whom does ${a.name} hit first?`,
          ua: `${a.name} проти ${b.name}: кого ${a.name} б'є насамперед?`,
          options: [
            opt(9, `The hero (${b.name})`, `Героя (${b.name})`, "hot"),
            opt(6, "Depends", "Залежить", "mid"),
            opt(2, "Sidekicks first", "Спершу помічників", "cold"),
          ],
          weight: 1,
        });
      }
    }
  }
  for (const item of list) {
    if (item.id in (trained.answers || {})) item.known = true;
  }
  bankCache = list;
  return list;
}

export const answer = (id, value) => {
  trainer.answers[id] = value;
  save();
};

export const unanswer = (id) => {
  delete trainer.answers[id];
  save();
};

export const setNote = (id, text) => {
  if (text && text.trim()) trainer.notes[id] = text.trim();
  else delete trainer.notes[id];
  save();
};

export const resetTrainer = () => {
  trainer.answers = {};
  trainer.notes = {};
  trainer.sent = {};
  save();
};

export const markSent = () => {
  trainer.sent = { ...trainer.sent, ...trainer.answers };
  trainer.answers = {};
  trainer.notes = {};
  save();
};

export function trainerData(answers = { ...trainer.sent, ...trainer.answers }) {
  const out = { cards: {}, heroes: {}, sidekicks: {}, matchups: {} };
  const patch = (group, key, values) => {
    out[group][key] = { ...(out[group][key] || {}), ...values };
  };
  for (const [id, value] of Object.entries(answers)) {
    if (value === "skip") continue;
    const [kind, ...rest] = id.split(":");
    if (kind === "card") {
      const [heroId, cardKey, question] = rest;
      const item = CARD_QUESTIONS.find((entry) => entry.id === question);
      if (item) patch("cards", `${heroId}:${cardKey}`, { [item.field]: value });
    } else if (kind === "hero") {
      const [heroId, question] = rest;
      const item = HERO_QUESTIONS.find((entry) => entry.id === question);
      const values = item?.apply(value);
      if (!values) continue;
      patch(
        item.target === "sidekicks" ? "sidekicks" : "heroes",
        heroId,
        values,
      );
    } else if (kind === "plan") {
      const [heroId, question] = rest;
      const item = PLAN_QUESTIONS.find((entry) => entry.id === question);
      if (item) patch("heroes", heroId, { [item.field]: value });
    } else if (kind === "pair") {
      const [pair, question] = rest;
      const [a, b] = pair.split("|");
      if (question === "press" && PRESS[value]) {
        patch("matchups", `${a}|${b}`, { aggroMul: PRESS[value][0] });
        patch("matchups", `${b}|${a}`, { aggroMul: PRESS[value][1] });
      } else if (question === "target") {
        patch("matchups", `${a}|${b}`, { heroFocus: value });
      }
    }
  }
  return out;
}

export const exportTrainer = () => ({
  answers: trainer.answers,
  notes: trainer.notes,
  data: trainerData(trainer.answers),
});

const ACTION_TONE = { attack: "hot", scheme: "mid", maneuver: "cold" };
const ACTION_TEXT = {
  attack: ["Attack", "Атака"],
  scheme: ["Scheme", "Виверт"],
  maneuver: ["Maneuver", "Маневр"],
};

const cardById = new Map(
  [...buildAllCards(), ...buildCustomCards()].map((card) => [card.id, card]),
);

export function positionQuestions(positions = []) {
  const done = trained.answers || {};
  const list = [];
  for (const pos of positions) {
    const hero = heroById.get(pos.players[pos.seat].heroId);
    if (!(`pos:${pos.id}` in done)) {
      const actions = (
        pos.available || pos.scores.map(([action]) => action)
      ).filter((name) => ACTION_TEXT[name]);
      const schemeInHand = (pos.players[pos.seat].hand || []).some(
        (id) => cardById.get(id)?.type === "scheme",
      );
      const blocked = schemeInHand && !actions.includes("scheme");
      list.push({
        id: `pos:${pos.id}`,
        why: "action",
        noteEn: blocked
          ? "The schemes in hand can't be played right now: they belong to another fighter (another form, or a defeated sidekick)."
          : "",
        noteUa: blocked
          ? "Виверти в руці зараз не можна зіграти: їх грає інший боєць (інша форма героя або помічник, що вибув)."
          : "",
        kind: "position",
        heroes: pos.heroes,
        hero,
        pos,
        bot: pos.bot,
        blunder: Boolean(pos.blunder),
        en: `${hero?.name}'s turn, ${pos.actions} action(s) left. Best action?`,
        ua: `Хід ${hero?.name}, лишилось дій: ${pos.actions}. Найкраща дія?`,
        options: actions.map((name) =>
          opt(
            name,
            ACTION_TEXT[name][0],
            ACTION_TEXT[name][1],
            ACTION_TONE[name],
          ),
        ),
        weight: pos.blunder ? 8 : 5,
      });
    }
    const cards = (pos.attackCards || [])
      .map((id) => cardById.get(id))
      .filter(Boolean);
    if (cards.length >= 2 && !(`poscard:${pos.id}` in done)) {
      const attackerName =
        (pos.attacker &&
          pos.attacker !== "hero" &&
          pos.players[pos.seat].sidekicks?.find(
            (item) => item.id === pos.attacker,
          )?.name) ||
        hero?.name;
      list.push({
        id: `poscard:${pos.id}`,
        why: "card",
        kind: "position",
        heroes: pos.heroes,
        hero,
        pos,
        bot: pos.botCard,
        en: `${attackerName} attacks. Which card?`,
        ua: `${attackerName} атакує. Якою картою?`,
        options: cards.map((card) =>
          opt(card.key, card.name, card.name, "mid"),
        ),
        weight: 5,
      });
    }
    const schemes = (pos.schemeCards || [])
      .map((id) => cardById.get(id))
      .filter(Boolean);
    if (schemes.length >= 2 && !(`posscheme:${pos.id}` in done)) {
      list.push({
        id: `posscheme:${pos.id}`,
        why: "scheme",
        kind: "position",
        heroes: pos.heroes,
        hero,
        pos,
        bot: pos.botScheme,
        en: `${hero?.name} plays a scheme. Which one?`,
        ua: `${hero?.name} грає виверт. Яку?`,
        options: schemes.map((card) =>
          opt(card.key, card.name, card.name, "mid"),
        ),
        weight: 5,
      });
    }
  }
  return list;
}
