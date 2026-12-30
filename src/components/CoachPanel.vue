<template>
  <div class="coach-embed">
    <div v-if="ask" class="coach-box">
      <p class="coach-q">{{ question }}</p>
      <p class="coach-bot">
        {{ L.botWants }}: <b>{{ botLabel }}</b>
      </p>
      <p v-if="botReason" class="coach-hint">{{ botReason }}</p>
      <p class="coach-hand-title">
        {{ ask.kind === "card" ? L.pickCard : L.hand }}
      </p>
      <div v-if="ask.kind === 'card' && !chosen" class="coach-cards">
        <button
          v-for="item in options"
          :key="item.key"
          type="button"
          class="coach-card"
          :class="{ mine: item.isBot, empty: item.value === null }"
          @click="pick(item)"
        >
          <PackCard v-if="item.value !== null" :card="cardOf(item.value)" />
          <span v-else>{{ noneLabel }}</span>
        </button>
      </div>
      <p v-if="ask.kind === 'card'" class="coach-hand-title">
        {{ L.hand }}
      </p>
      <div class="coach-cards small">
        <button
          v-for="(id, index) in ask.hand"
          :key="index"
          type="button"
          class="coach-card"
          @click="zoom = cardOf(id)"
        >
          <PackCard :card="cardOf(id)" />
        </button>
      </div>
      <div v-if="!chosen && ask.kind === 'board'" class="coach-options">
        <p class="coach-hint">{{ L.boardHint }}</p>
        <button
          v-if="ask.bot"
          type="button"
          class="coach-opt mine"
          @click="pick({ key: ask.bot, value: ask.bot, isBot: true })"
        >
          {{ L.likeBot }}
        </button>
        <button
          v-if="ask.none"
          type="button"
          class="coach-opt"
          :class="{ mine: !ask.bot }"
          @click="pick({ key: 'none', value: null, isBot: !ask.bot })"
        >
          {{ L.stay }}
        </button>
      </div>
      <div
        v-if="!chosen && ask.kind !== 'card' && ask.kind !== 'board'"
        class="coach-options"
      >
        <button
          v-for="item in options"
          :key="item.key"
          type="button"
          class="coach-opt"
          :class="{ mine: item.isBot }"
          @click="pick(item)"
        >
          {{ item.label }}
        </button>
      </div>
      <div v-if="chosen" class="coach-why">
        <p class="coach-q">{{ L.why }}</p>
        <p class="coach-hint">{{ L.many }}</p>
        <div class="coach-options">
          <button
            v-for="item in reasons"
            :key="item.value"
            type="button"
            class="coach-opt coach-reason"
            :class="{ mine: picked.includes(item.value) }"
            @click="toggleReason(item.value)"
          >
            {{ item[lang] }}
          </button>
        </div>
        <textarea
          v-model="note"
          class="coach-note"
          rows="2"
          :placeholder="L.notePlaceholder"
        />
        <div class="coach-options">
          <button type="button" class="coach-opt" @click="finish(true)">
            {{ L.done }}
          </button>
          <button type="button" class="coach-opt ghost" @click="finish(false)">
            {{ L.skip }}
          </button>
        </div>
      </div>
    </div>
    <div v-if="zoom" class="coach-zoom" @click="zoom = null">
      <PackCard :card="zoom" />
    </div>
    <button type="button" class="coach-mode" @click="toggleAll">
      {{ coach.all ? L.askAll : L.askKey }}
    </button>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { botCoach } from "../composables/useBot.js";
import { noteCoach } from "../composables/useGame.js";
import { useDraftState } from "../composables/useDraftState";
import { getCard } from "../gameDecks";
import PackCard from "./PackCard.vue";

const { lang: rawLang } = useDraftState();
const lang = computed(() => (rawLang.value === "ua" ? "ua" : "en"));

const dict = {
  en: {
    askKey: "Asks: only doubtful moves",
    askAll: "Asks: every decision",
    botWants: "Bot wants",
    hand: "Bot hand (tap to zoom)",
    pickCard: "Tap the card the bot should play",
    why: "Why not the bot's choice?",
    skip: "Skip",
    boardHint: "Tap a space on the board, or:",
    likeBot: "Like the bot (marked on the board)",
    stay: "Stay / stop here",
    marked: "the marked space",
    promptMoveSpace: "Where should the bot move?",
    promptMoveSidekick: "Where should the sidekick move?",
    promptMoveWith: "Which fighter should move?",
    pickSpace: "Which space should the bot choose?",
    promptVanishReturn: "Where should Invisible Man reappear?",
    promptFogTo: "Where should the fog token go?",
    promptFogPick: "Which fog token to move?",
    promptFogPlace: "Where to place the fog token?",
    promptFootDeploy: "Which path gets a Foot soldier?",
    done: "Done",
    many: "You can pick several reasons and add your own",
    notePlaceholder: "Your reason in your own words (optional)",
    none: "No card",
    noBoost: "No boost",
    unknown: "not sure",
    action: "Bot's action. What should it do?",
    promptAttackCard: "Which card should the bot attack with?",
    promptDefenseCard: "Which card should the bot defend with?",
    promptSchemeCard: "Which scheme should the bot play?",
    promptBoost: "Which card should the bot boost with?",
    promptManeuverBoost: "Should the bot boost its move? With which card?",
    promptAttackWith: "Which fighter should attack?",
    promptAttackTarget: "Whom should the bot attack?",
    attack: "Attack",
    scheme: "Scheme",
    maneuver: "Maneuver",
    promptMulligan: "Should the bot keep this hand or mulligan?",
    keep: "Keep",
    redraw: "Mulligan",
    why_keepCard: "Keeps it because of {card}",
    why_fewAttacks: "Fewer than 2 attack cards",
    why_weakHand: "Cards are weak on average",
    why_fineHand: "Enough attacks and the cards are strong enough",
  },
  ua: {
    askKey: "Питає: лише сумнівні ходи",
    askAll: "Питає: кожне рішення",
    botWants: "Бот хоче",
    hand: "Рука бота (натисніть, щоб збільшити)",
    pickCard: "Натисніть карту, яку має зіграти бот",
    why: "Чому не так, як бот?",
    skip: "Пропустити",
    boardHint: "Натисніть клітинку на полі або:",
    likeBot: "Як бот (позначено на полі)",
    stay: "Залишитися / зупинитися тут",
    marked: "позначена клітинка",
    promptMoveSpace: "Куди боту рухатися?",
    promptMoveSidekick: "Куди рухатися помічнику?",
    promptMoveWith: "Яким бійцем рухатися?",
    pickSpace: "Яку клітинку обрати боту?",
    promptVanishReturn: "Де Невидимці з'явитися?",
    promptFogTo: "Куди поставити туман?",
    promptFogPick: "Який туман рухати?",
    promptFogPlace: "Де поставити туман?",
    promptFootDeploy: "На який шлях поставити Foot soldier?",
    done: "Готово",
    many: "Можна вибрати кілька причин і дописати свою",
    notePlaceholder: "Своя причина своїми словами (необов'язково)",
    none: "Без карти",
    noBoost: "Без поліпшення",
    unknown: "не знає",
    action: "Дія бота. Що йому зробити?",
    promptAttackCard: "Якою картою боту атакувати?",
    promptDefenseCard: "Якою картою боту захищатися?",
    promptSchemeCard: "Який виверт боту зіграти?",
    promptBoost: "Якою картою боту підсилитися?",
    promptManeuverBoost: "Чи поліпшувати рух? Якою картою?",
    promptAttackWith: "Яким бійцем атакувати?",
    promptAttackTarget: "Кого боту атакувати?",
    attack: "Атака",
    scheme: "Виверт",
    maneuver: "Маневр",
    promptMulligan: "Боту залишити цю руку чи переробити?",
    keep: "Залишити",
    redraw: "Переробити",
    why_keepCard: "Залишає через {card}",
    why_fewAttacks: "Менше 2 карт атаки",
    why_weakHand: "Карти в середньому слабкі",
    why_fineHand: "Атак достатньо, карти досить сильні",
  },
};
const L = computed(() => dict[lang.value]);

const ACTION_WHY = [
  { value: "hit", en: "Deal damage", ua: "Нанести урон" },
  { value: "kill", en: "Finish a fighter", ua: "Добити бійця" },
  {
    value: "drain",
    en: "Make them spend defense",
    ua: "Змусити витратити захист",
  },
  {
    value: "bait",
    en: "Bait out a defense or cancel",
    ua: "Виманити захист чи відміну",
  },
  { value: "draw", en: "Need more cards", ua: "Мало карт у руці" },
  { value: "defense", en: "Need defense cards", ua: "Потрібні карти захисту" },
  {
    value: "escape",
    en: "Get out of their reach",
    ua: "Відійти, щоб не дістали",
  },
  { value: "close", en: "Get closer", ua: "Підійти ближче" },
  { value: "position", en: "Better spot or zone", ua: "Краща позиція чи зона" },
  {
    value: "block",
    en: "Block a path or protect",
    ua: "Перекрити шлях чи прикрити",
  },
  { value: "setup", en: "Set up next turn", ua: "Підготувати наступний хід" },
  { value: "combo", en: "Combo or extra action", ua: "Комбо чи додаткова дія" },
  { value: "effect", en: "Card effect", ua: "Ефект карти" },
  { value: "heal", en: "Heal", ua: "Лікування" },
  { value: "discard", en: "Make them discard", ua: "Змусити скинути карти" },
  { value: "keep", en: "Keep my hand", ua: "Бережу руку" },
  { value: "limit", en: "Hand limit", ua: "Ліміт руки" },
  { value: "fatigue", en: "Deck and fatigue", ua: "Колода і втома" },
  { value: "wait", en: "Wait for their move", ua: "Чекаю на їхній хід" },
  { value: "risk", en: "Too risky", ua: "Занадто ризиковано" },
  { value: "nothing", en: "Nothing better", ua: "Нічого кращого" },
  { value: "other", en: "Other", ua: "Інше" },
];
const CARD_WHY = [
  { value: "damage", en: "More damage", ua: "Більше урону" },
  { value: "kill", en: "Finish a fighter", ua: "Добити бійця" },
  { value: "win", en: "Win the combat", ua: "Виграти бій" },
  { value: "effect", en: "Its effect", ua: "Ефект карти" },
  {
    value: "after",
    en: "Effect works even if I lose",
    ua: "Ефект спрацює й при програші",
  },
  {
    value: "bait",
    en: "Bait, weaker card first",
    ua: "Приманка, спершу слабша карта",
  },
  {
    value: "cheap",
    en: "Cheapest card is enough",
    ua: "Вистачить найдешевшої",
  },
  { value: "save", en: "Saving a better card", ua: "Бережу кращу карту" },
  { value: "guard", en: "Keeping defenses", ua: "Бережу захист" },
  {
    value: "versatile",
    en: "Saving a versatile card",
    ua: "Бережу універсальну",
  },
  { value: "boost", en: "Better used as a boost", ua: "Краще як поліпшення" },
  { value: "nodef", en: "Not worth defending", ua: "Не варто захищатися" },
  { value: "cancel", en: "Fear of a cancel", ua: "Боюся відміни" },
  { value: "theirs", en: "Counter their card", ua: "Проти їхньої карти" },
  { value: "limit", en: "Hand limit", ua: "Ліміт руки" },
  { value: "move", en: "Movement", ua: "Переміщення" },
  { value: "draw", en: "Draws cards", ua: "Добір карт" },
  { value: "heal", en: "Healing", ua: "Лікування" },
  { value: "timing", en: "Right moment for it", ua: "Саме час для неї" },
  { value: "other", en: "Other", ua: "Інше" },
];
const MOVE_WHY = [
  {
    value: "hero",
    en: "Get closer to their hero",
    ua: "Ближче до їхнього героя",
  },
  { value: "kid", en: "Get closer to a sidekick", ua: "Ближче до помічника" },
  { value: "strike", en: "Attack this turn", ua: "Атакувати цього ходу" },
  { value: "next", en: "Attack next turn", ua: "Атакувати наступного ходу" },
  {
    value: "escape",
    en: "Get out of their reach",
    ua: "Відійти, щоб не дістали",
  },
  { value: "away", en: "Keep distance", ua: "Тримати дистанцію" },
  { value: "center", en: "Take the center", ua: "Зайняти центр мапи" },
  {
    value: "zone",
    en: "Zone for ranged attacks",
    ua: "Зона для атаки здалеку",
  },
  { value: "cover", en: "Hide from ranged", ua: "Сховатися від стрільця" },
  { value: "block", en: "Block their path", ua: "Перекрити шлях" },
  { value: "protect", en: "Protect my fighter", ua: "Прикрити свого бійця" },
  { value: "together", en: "Stay with my fighters", ua: "Триматися разом" },
  { value: "split", en: "Split their fighters", ua: "Розділити їхніх бійців" },
  { value: "corner", en: "Don't get cornered", ua: "Не дати загнати в кут" },
  {
    value: "item",
    en: "Token, item or terrain",
    ua: "Жетон, предмет чи місцевість",
  },
  { value: "stay", en: "Better to stay", ua: "Краще лишитися" },
  { value: "other", en: "Other", ua: "Інше" },
];
const TARGET_WHY = [
  { value: "hero", en: "Go for the hero", ua: "Бити героя" },
  { value: "kill", en: "Finish a fighter", ua: "Добити бійця" },
  { value: "weak", en: "Weaker defense", ua: "Слабший захист" },
  { value: "nocard", en: "They have few cards", ua: "У них мало карт" },
  { value: "danger", en: "Most dangerous one", ua: "Найнебезпечніший" },
  { value: "block", en: "It blocks the way", ua: "Він заважає" },
  { value: "safe", en: "No counterattack", ua: "Без відповіді" },
  { value: "effect", en: "For my card effect", ua: "Для ефекту моєї карти" },
  { value: "other", en: "Other", ua: "Інше" },
];

const MULLIGAN_WHY = [
  { value: "attacks", en: "Enough attacks", ua: "Вистачає атак" },
  { value: "noattacks", en: "Too few attacks", ua: "Замало атак" },
  { value: "defense", en: "Good defenses", ua: "Добрий захист" },
  { value: "nodefense", en: "No defenses", ua: "Немає захисту" },
  { value: "keycard", en: "Has a key card", ua: "Є ключова карта" },
  { value: "nokey", en: "Need a key card", ua: "Потрібна ключова карта" },
  { value: "combo", en: "Cards work together", ua: "Карти працюють разом" },
  { value: "boosts", en: "Good boosts", ua: "Добрі поліпшення" },
  { value: "matchup", en: "Fits this matchup", ua: "Підходить під суперника" },
  { value: "weak", en: "Weak cards", ua: "Слабкі карти" },
  { value: "other", en: "Other", ua: "Інше" },
];

const coach = botCoach;
const ask = computed(() => botCoach.ask);
const toggleAll = () => {
  botCoach.all = !botCoach.all;
};
const chosen = ref(null);
const picked = ref([]);
const note = ref("");
const toggleReason = (value) => {
  picked.value = picked.value.includes(value)
    ? picked.value.filter((item) => item !== value)
    : [...picked.value, value];
};
const zoom = ref(null);
const cardOf = (id) => getCard(id) || { id, name: id };
watch(ask, () => {
  chosen.value = null;
  picked.value = [];
  note.value = "";
  zoom.value = null;
});

const cardInfo = (id) => {
  const card = getCard(id);
  return { name: card?.name || id, value: card?.value, type: card?.type };
};

const labelOf = (value) => {
  const item = ask.value;
  if (!item) return "";
  if (value === null || value === undefined) {
    if (item.kind === "board") return L.value.stay;
    return item.kind === "card" && item.none
      ? noneLabel.value
      : L.value.unknown;
  }
  if (item.kind === "action") return L.value[value] || value;
  if (item.kind === "mulligan") return value ? L.value.redraw : L.value.keep;
  if (item.kind === "board") return L.value.marked;
  if (item.kind === "space") return item.labels[value] || value;
  const card = cardInfo(value);
  return card.value !== undefined && card.value !== null
    ? `${card.name} (${card.value})`
    : card.name;
};

const options = computed(() => {
  const item = ask.value;
  if (!item) return [];
  const seen = new Set();
  const list = [];
  for (const value of item.options) {
    const key = item.kind === "card" ? getCard(value)?.key || value : value;
    if (seen.has(key)) continue;
    seen.add(key);
    const botKey =
      item.kind === "card" && item.bot ? getCard(item.bot)?.key : item.bot;
    list.push({ key, value, label: labelOf(value), isBot: botKey === key });
  }
  if (item.none) {
    list.push({
      key: "none",
      value: null,
      label: noneLabel.value,
      isBot: !item.bot,
    });
  }
  return list;
});

const noneLabel = computed(() =>
  /Boost$/.test(ask.value?.title || "") ? L.value.noBoost : L.value.none,
);
const question = computed(() =>
  ask.value
    ? L.value[ask.value.title] ||
      (ask.value.kind === "board" ? L.value.pickSpace : L.value.action)
    : "",
);
const botLabel = computed(() => (ask.value ? labelOf(ask.value.bot) : ""));
const botReason = computed(() => {
  const reason = ask.value?.reason;
  if (!reason) return "";
  const text = L.value[`why_${reason}`] || "";
  return text.replace("{card}", cardInfo(ask.value.reasonCard).name);
});
const reasons = computed(() => {
  const kind = ask.value?.kind;
  if (kind === "action") return ACTION_WHY;
  if (kind === "space") return TARGET_WHY;
  if (kind === "board") return MOVE_WHY;
  if (kind === "mulligan") return MULLIGAN_WHY;
  return CARD_WHY;
});

const send = (item, why, text = "") => {
  const current = ask.value;
  if (!current) return;
  const value =
    current.kind === "card"
      ? item.value === null
        ? []
        : [item.value]
      : item.value;
  const keyOf = (id) =>
    current.kind === "card" ? (id ? getCard(id)?.key || id : null) : id;
  noteCoach({
    seat: current.seat,
    kind: current.kind,
    title: current.title,
    turn: current.turn,
    actions: current.actions,
    hand: current.hand,
    options: current.options,
    bot: keyOf(current.bot),
    human: keyOf(item.value),
    same: item.isBot,
    why: why?.length ? why : null,
    note: text || null,
    snapshot: current.snapshot,
  });
  botCoach.reply = {
    key: current.key,
    value,
    bot: current.kind === "action" ? current.bot : null,
  };
  botCoach.ask = null;
};

watch(
  () => botCoach.pick,
  (space) => {
    if (!space || ask.value?.kind !== "board") return;
    botCoach.pick = null;
    pick({ key: space, value: space, isBot: space === ask.value.bot });
  },
);

const pick = (item) => {
  if (item.isBot) return send(item, null);
  chosen.value = item;
};

const finish = (keep) => {
  const item = chosen.value;
  const why = keep ? [...picked.value] : [];
  const text = keep ? note.value.trim() : "";
  chosen.value = null;
  picked.value = [];
  note.value = "";
  if (item) send(item, why, text);
};
</script>

<style scoped>
.coach-embed {
  text-align: left;
  padding-right: 28px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}
.coach-mode {
  margin-top: 8px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: transparent;
  color: inherit;
  border-radius: 8px;
  padding: 2px 8px;
  font: inherit;
  cursor: pointer;
}
.coach-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}
.coach-chip small {
  margin-left: 3px;
  opacity: 0.8;
}
.coach-q {
  margin: 0 0 4px;
  font-weight: 700;
}
.coach-bot {
  margin: 0 0 6px;
  opacity: 0.85;
}
.coach-cards {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  margin-bottom: 8px;
  padding-bottom: 2px;
}
.coach-cards .coach-card {
  flex: 0 0 84px;
}
.coach-cards.small .coach-card {
  flex: 0 0 56px;
}
.coach-card {
  padding: 2px;
  border: 2px solid transparent;
  border-radius: 10px;
  background: none;
  color: inherit;
  cursor: pointer;
  font: inherit;
}
.coach-card :deep(.pack-card) {
  pointer-events: none;
}
.coach-card.mine {
  border-color: #e8b04a;
}
.coach-card.empty {
  border: 1px dashed rgba(255, 255, 255, 0.35);
  min-height: 60px;
}
.coach-card.empty.mine {
  border: 2px solid #e8b04a;
}
.coach-zoom {
  position: fixed;
  inset: 0;
  z-index: 70;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.coach-zoom :deep(.pack-card) {
  width: min(320px, 80vw);
}
.coach-hand {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 8px;
  align-items: center;
}
.coach-hand-title {
  font-size: 12px;
  opacity: 0.7;
}
.coach-chip {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
}
.coach-chip.attack {
  background: rgba(220, 70, 60, 0.3);
}
.coach-chip.defense {
  background: rgba(60, 120, 220, 0.3);
}
.coach-chip.versatile {
  background: rgba(150, 80, 200, 0.3);
}
.coach-chip.scheme {
  background: rgba(230, 180, 60, 0.3);
}
.coach-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.coach-opt {
  flex: 1 1 auto;
  min-width: 90px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  cursor: pointer;
  font: inherit;
}
.coach-opt.mine {
  border-color: #e8b04a;
  background: rgba(232, 176, 74, 0.18);
}
.coach-reason {
  flex: 0 1 auto;
  min-width: 0;
  padding: 6px 10px;
  font-size: 13px;
}
.coach-hint {
  margin: 0 0 6px;
  font-size: 12px;
  opacity: 0.7;
}
.coach-note {
  width: 100%;
  margin: 8px 0;
  padding: 8px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  font: inherit;
  resize: vertical;
}
.coach-opt.ghost {
  opacity: 0.6;
}
</style>
