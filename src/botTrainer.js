import { reactive } from "vue";
import base from "./botData.json";
import trained from "./botTrained.json";
import { buildAllCards, buildCustomCards, everyHero } from "./packDraftData.js";

const KEY = "botTrainer_v1";

const read = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {};
    return { answers: raw.answers || {}, notes: raw.notes || {} };
  } catch {
    return { answers: {}, notes: {} };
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

const opt = (value, en, ua, tone = "mid") => ({ value, en, ua, tone });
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
      opt("scheme", "Useful scheme first", "Спершу корисна схема", "mid"),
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
      opt("scheme", "Play a scheme", "Граю схему", "mid"),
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
        "Чекаю на буст чи сильнішу карту",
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
    ua: "Коли ви бустите атаку?",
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
    en: "How precious is this card?",
    ua: "Наскільки цінна ця карта?",
    options: [
      opt(9, "Save it for the right moment", "Бережу для свого моменту", "hot"),
      opt(5, "Normal card", "Звичайна карта", "mid"),
      opt(2, "Easy to spend", "Не шкода витратити", "cold"),
    ],
  },
  {
    id: "boost",
    field: "boostWill",
    when: (card) => (card.boost ?? 0) > 0,
    en: "Would you discard it as a boost?",
    ua: "Скинете її як буст?",
    options: [
      opt(9, "Gladly", "Охоче", "hot"),
      opt(5, "If needed", "Якщо треба", "mid"),
      opt(1, "Never", "Ніколи", "cold"),
    ],
  },
  {
    id: "lean",
    field: "lean",
    when: (card) => card.type === "versatile",
    en: "Mostly for attack or defense?",
    ua: "Здебільшого для атаки чи захисту?",
    options: [
      opt(8, "Attack", "Атака", "hot"),
      opt(5, "Both", "Обидва", "mid"),
      opt(2, "Defense", "Захист", "cold"),
    ],
  },
  {
    id: "timing",
    field: "timing",
    when: (card) => card.type === "scheme",
    en: "When do you play this scheme?",
    ua: "Коли граєте цю схему?",
    options: [
      opt(8, "As soon as I can", "Щойно можу", "hot"),
      opt(5, "When it fits", "Коли доречно", "mid"),
      opt(1, "Hold for the key moment", "Тримаю до ключового моменту", "cold"),
    ],
  },
  {
    id: "who",
    field: "who",
    when: (card, hero) => card.kind === "any" && hasKids(hero),
    en: "Who should play it?",
    ua: "Хто має її грати?",
    options: [
      opt(9, "The hero", "Герой", "hot"),
      opt(5, "Anyone", "Будь-хто", "mid"),
      opt(1, "A sidekick", "Помічник", "cold"),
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
      opt("pressure", "Press hard", "Тиснути", "hot"),
      opt("neutral", "Balanced", "Рівно", "mid"),
      opt("pass", "Patient, play for fatigue", "Терпляче, на втому", "cold"),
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
    en: "How many cards should {hero} keep in hand at least?",
    ua: "Скільки карт {hero} має тримати в руці мінімум?",
    options: [
      opt(2, "2", "2", "hot"),
      opt(3, "3", "3", "mid"),
      opt(4, "4", "4", "mid"),
      opt(5, "5", "5", "cold"),
    ],
    apply: (value) => ({ boostHand: value }),
  },
  {
    id: "fatigue",
    when: () => true,
    en: "Does outlasting the enemy deck matter for {hero}?",
    ua: "Чи важливо для {hero} пережити ворожу колоду?",
    options: [
      opt(2, "Yes, that's the plan", "Так, це план", "hot"),
      opt(1, "Sometimes", "Іноді", "mid"),
      opt(0, "No", "Ні", "cold"),
    ],
    apply: (value) => ({ fatigue: value }),
  },
  {
    id: "focus",
    when: () => true,
    en: "Whom does {hero} hit first?",
    ua: "Кого {hero} б'є насамперед?",
    options: [
      opt(9, "The enemy hero", "Ворожого героя", "hot"),
      opt(6, "Depends", "Залежить", "mid"),
      opt(3, "Sidekicks first", "Спершу помічників", "cold"),
    ],
    apply: (value) => ({ heroFocus: value }),
  },
  {
    id: "kids",
    when: hasKids,
    target: "sidekicks",
    en: "How important are {hero}'s sidekicks?",
    ua: "Наскільки важливі помічники {hero}?",
    options: [
      opt(9, "Core of the game", "Основа гри", "hot"),
      opt(5, "Normal", "Звичайні", "mid"),
      opt(2, "Expendable", "Витратні", "cold"),
    ],
    apply: (value) => ({ importance: value }),
  },
  {
    id: "block",
    when: hasKids,
    target: "sidekicks",
    en: "Should {hero}'s sidekicks body-block paths to the hero?",
    ua: "Чи мають помічники {hero} перекривати шлях до героя?",
    options: [
      opt(8, "Yes", "Так", "hot"),
      opt(4, "Sometimes", "Іноді", "mid"),
      opt(0, "No", "Ні", "cold"),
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
      opt(1, "Close in", "Зближуватись", "hot"),
      opt(0, "Depends", "Залежить", "mid"),
      opt(-1, "Keep away", "Триматись подалі", "cold"),
    ],
  },
  {
    id: "vsMelee",
    field: "vsMelee",
    en: "{hero} against a melee hero: distance?",
    ua: "{hero} проти героя ближнього бою: дистанція?",
    options: [
      opt(1, "Close in", "Зближуватись", "hot"),
      opt(0, "Depends", "Залежить", "mid"),
      opt(-1, "Keep away", "Триматись подалі", "cold"),
    ],
  },
  {
    id: "vsKids",
    field: "vsKids",
    en: "{hero} against a hero with sidekicks: whom first?",
    ua: "{hero} проти героя з помічниками: кого насамперед?",
    options: [
      opt(9, "The hero", "Героя", "hot"),
      opt(6, "Depends", "Залежить", "mid"),
      opt(2, "Sidekicks", "Помічників", "cold"),
    ],
  },
  {
    id: "foeEmpty",
    field: "foeEmpty",
    en: "{hero}: the enemy deck is almost empty. Plan?",
    ua: "{hero}: ворожа колода майже порожня. План?",
    options: [
      opt(1, "Press and finish", "Тиснути й добивати", "hot"),
      opt(0, "Depends", "Залежить", "mid"),
      opt(-1, "Back off and wait", "Відходити й чекати", "cold"),
    ],
  },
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
        en: fill(item.en, { hero: hero.name }),
        ua: fill(item.ua, { hero: hero.name }),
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
      list.push({
        id: `card:${cardKey}:${item.id}`,
        kind: "card",
        heroes: [card.heroId],
        card,
        en: item.en,
        ua: item.ua,
        options: item.options,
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
  save();
};

export function trainerData(answers = trainer.answers) {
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
  data: trainerData(),
});

const ACTION_TONE = { attack: "hot", scheme: "mid", maneuver: "cold" };
const ACTION_TEXT = {
  attack: ["Attack", "Атака"],
  scheme: ["Scheme", "Схема"],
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
      list.push({
        id: `pos:${pos.id}`,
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
      list.push({
        id: `poscard:${pos.id}`,
        kind: "position",
        heroes: pos.heroes,
        hero,
        pos,
        bot: pos.botCard,
        en: `${hero?.name} attacks. Which card?`,
        ua: `${hero?.name} атакує. Якою картою?`,
        options: cards.map((card) =>
          opt(card.key, card.name, card.name, "mid"),
        ),
        weight: 5,
      });
    }
  }
  return list;
}
