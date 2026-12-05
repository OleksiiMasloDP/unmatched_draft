<template>
  <div class="coach-bar">
    <div v-if="!ask" class="coach-idle">
      <span>{{ L.idle }}</span>
      <span class="coach-count">{{ L.saved }}: {{ saved }}</span>
      <button type="button" class="coach-mode" @click="toggleAll">
        {{ coach.all ? L.askAll : L.askKey }}
      </button>
    </div>
    <button
      v-else-if="folded"
      type="button"
      class="coach-mode"
      @click="folded = false"
    >
      {{ L.show }}
    </button>
    <div v-else class="coach-box">
      <div class="coach-head">
        <p class="coach-q">{{ question }}</p>
        <button type="button" class="coach-mode" @click="folded = true">
          {{ L.hide }}
        </button>
      </div>
      <p class="coach-bot">
        {{ L.botWants }}: <b>{{ botLabel }}</b>
      </p>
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
          <span v-else>{{ L.none }}</span>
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
      <div v-if="!chosen && ask.kind !== 'card'" class="coach-options">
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
        <div class="coach-options">
          <button
            v-for="item in reasons"
            :key="item.value"
            type="button"
            class="coach-opt"
            @click="finish(item.value)"
          >
            {{ item[lang] }}
          </button>
          <button type="button" class="coach-opt ghost" @click="finish(null)">
            {{ L.skip }}
          </button>
        </div>
      </div>
    </div>
    <div v-if="zoom" class="coach-zoom" @click="zoom = null">
      <PackCard :card="zoom" />
    </div>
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
    idle: "Coach mode: the bot asks you before its decisions",
    saved: "Answers this session",
    hide: "Hide",
    show: "Show the bot's question",
    askKey: "Asks: only doubtful moves",
    askAll: "Asks: every decision",
    botWants: "Bot wants",
    hand: "Bot hand (tap to zoom)",
    pickCard: "Tap the card the bot should play",
    why: "Why not the bot's choice?",
    skip: "Skip",
    none: "No card",
    unknown: "not sure",
    action: "Bot's action. What should it do?",
    promptAttackCard: "Which card should the bot attack with?",
    promptDefenseCard: "Which card should the bot defend with?",
    promptSchemeCard: "Which scheme should the bot play?",
    promptBoost: "Which card should the bot boost with?",
    promptAttackWith: "Which fighter should attack?",
    promptAttackTarget: "Whom should the bot attack?",
    attack: "Attack",
    scheme: "Scheme",
    maneuver: "Maneuver",
  },
  ua: {
    idle: "Режим тренера: бот питає вас перед своїми рішеннями",
    saved: "Відповідей за сесію",
    hide: "Сховати",
    show: "Показати питання бота",
    askKey: "Питає: лише сумнівні ходи",
    askAll: "Питає: кожне рішення",
    botWants: "Бот хоче",
    hand: "Рука бота (натисніть, щоб збільшити)",
    pickCard: "Натисніть карту, яку має зіграти бот",
    why: "Чому не так, як бот?",
    skip: "Пропустити",
    none: "Без карти",
    unknown: "не знає",
    action: "Дія бота. Що йому зробити?",
    promptAttackCard: "Якою картою боту атакувати?",
    promptDefenseCard: "Якою картою боту захищатися?",
    promptSchemeCard: "Яку схему боту зіграти?",
    promptBoost: "Якою картою боту підсилитися?",
    promptAttackWith: "Яким бійцем атакувати?",
    promptAttackTarget: "Кого боту атакувати?",
    attack: "Атака",
    scheme: "Схема",
    maneuver: "Маневр",
  },
};
const L = computed(() => dict[lang.value]);

const ACTION_WHY = [
  { value: "hit", en: "Deal damage", ua: "Нанести урон" },
  {
    value: "drain",
    en: "Make them spend defense",
    ua: "Змусити витратити захист",
  },
  { value: "draw", en: "Need more cards", ua: "Мало карт у руці" },
  { value: "defense", en: "Need defense cards", ua: "Потрібні карти захисту" },
  {
    value: "escape",
    en: "Get out of their reach",
    ua: "Відійти, щоб не дістали",
  },
  { value: "close", en: "Get closer", ua: "Підійти ближче" },
  { value: "effect", en: "Card effect", ua: "Ефект карти" },
  { value: "keep", en: "Keep my hand", ua: "Бережу руку" },
  { value: "other", en: "Other", ua: "Інше" },
];
const CARD_WHY = [
  { value: "damage", en: "More damage", ua: "Більше урону" },
  { value: "effect", en: "Its effect", ua: "Ефект карти" },
  { value: "kill", en: "Finish a fighter", ua: "Добити бійця" },
  { value: "save", en: "Saving a better card", ua: "Бережу кращу карту" },
  { value: "guard", en: "Keeping defenses", ua: "Бережу захист" },
  { value: "nodef", en: "Not worth defending", ua: "Не варто захищатися" },
  { value: "cancel", en: "Fear of a cancel", ua: "Боюся відміни" },
  { value: "other", en: "Other", ua: "Інше" },
];
const TARGET_WHY = [
  { value: "hero", en: "Go for the hero", ua: "Бити героя" },
  { value: "kill", en: "Finish a fighter", ua: "Добити бійця" },
  { value: "weak", en: "Weaker defense", ua: "Слабший захист" },
  { value: "danger", en: "Most dangerous one", ua: "Найнебезпечніший" },
  { value: "other", en: "Other", ua: "Інше" },
];

const coach = botCoach;
const ask = computed(() => botCoach.ask);
const toggleAll = () => {
  botCoach.all = !botCoach.all;
};
const chosen = ref(null);
const zoom = ref(null);
const cardOf = (id) => getCard(id) || { id, name: id };
const folded = ref(false);
const saved = ref(0);
watch(ask, () => {
  chosen.value = null;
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
    return item.kind === "card" && item.none ? L.value.none : L.value.unknown;
  }
  if (item.kind === "action") return L.value[value] || value;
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
      label: L.value.none,
      isBot: !item.bot,
    });
  }
  return list;
});

const question = computed(() =>
  ask.value ? L.value[ask.value.title] || L.value.action : "",
);
const botLabel = computed(() => (ask.value ? labelOf(ask.value.bot) : ""));
const reasons = computed(() => {
  const kind = ask.value?.kind;
  if (kind === "action") return ACTION_WHY;
  if (kind === "space") return TARGET_WHY;
  return CARD_WHY;
});

const send = (item, why) => {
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
    why: why || null,
    snapshot: current.snapshot,
  });
  saved.value += 1;
  botCoach.reply = {
    key: current.key,
    value,
    bot: current.kind === "action" ? current.bot : null,
  };
  botCoach.ask = null;
};

const pick = (item) => {
  if (item.isBot) return send(item, null);
  chosen.value = item;
};

const finish = (why) => {
  const item = chosen.value;
  chosen.value = null;
  if (item) send(item, why);
};
</script>

<style scoped>
.coach-bar {
  position: fixed;
  left: 8px;
  right: 8px;
  bottom: 12px;
  margin: 0 auto;
  z-index: 60;
  max-width: 640px;
  background: var(--surface, #1d1b22);
  color: var(--text, #f3eee6);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 14px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
  padding: 10px 14px;
  font-size: 14px;
}
.coach-idle {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  opacity: 0.75;
  font-size: 12px;
}
.coach-mode {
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
.coach-box {
  max-height: 70vh;
  overflow-y: auto;
}
.coach-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
  gap: 6px;
  margin-bottom: 8px;
}
.coach-cards.small {
  grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
  gap: 4px;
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
.coach-opt.ghost {
  opacity: 0.6;
}
</style>
