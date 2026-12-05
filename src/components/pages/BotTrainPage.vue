<template>
  <div class="bt">
    <div class="bt-wrap">
      <h1 class="bt-title">{{ L.title }}</h1>
      <p class="bt-sub">{{ L.sub }}</p>

      <div class="bt-level">
        <span class="bt-badge">{{ L.level }} {{ level }}</span>
        <div class="bt-bar">
          <i :style="{ width: progress + '%' }"></i>
        </div>
        <span class="bt-count">
          {{ answeredCount }} · <AppIcon name="flame" /> {{ streak }}
        </span>
      </div>

      <div class="bt-filters">
        <button
          v-for="item in kinds"
          :key="item"
          type="button"
          class="bt-chip"
          :class="{ on: kind === item }"
          @click="setKind(item)"
        >
          {{ L["kind_" + item] }}
          <small>{{ leftOf(item) }}</small>
        </button>
        <select v-model="heroId" class="bt-select" @change="next">
          <option value="">{{ L.anyHero }}</option>
          <option v-for="hero in heroes" :key="hero.id" :value="hero.id">
            {{ hero.name }}
          </option>
        </select>
      </div>

      <div v-if="current" class="bt-stage">
        <div
          class="bt-card"
          :class="[fly, 'k-' + current.kind]"
          :style="dragStyle"
          @pointerdown="dragStart"
          @pointermove="dragMove"
          @pointerup="dragEnd"
          @pointercancel="dragCancel"
        >
          <div v-if="dragHint" class="bt-hint" :class="'t-' + dragHint.tone">
            {{ optLabel(dragHint) }}
          </div>
          <span class="bt-tag">{{ L["kind_" + current.kind] }}</span>
          <span v-if="current.blunder" class="bt-flag">{{ L.blunder }}</span>

          <div v-if="current.kind === 'tactic'" class="bt-art">
            <AppIcon name="brain" size="1em" />
          </div>
          <div
            v-else-if="current.kind === 'hero' || current.kind === 'plan'"
            class="bt-hero"
          >
            <img :src="current.hero.image" :alt="current.hero.name" />
            <b>{{ current.hero.name }}</b>
          </div>
          <div v-else-if="current.kind === 'card'" class="bt-cardart">
            <PackCard :card="current.card" />
            <span class="bt-owner">{{ heroName(current.card.heroId) }}</span>
          </div>
          <div v-else-if="current.kind === 'position'" class="bt-pos">
            <GameBoard
              :map="getMap(current.pos.mapId)"
              :players="current.pos.players"
            />
            <div class="bt-sides">
              <span
                v-for="side in ['p1', 'p2']"
                :key="side"
                :class="{ me: side === current.pos.seat }"
              >
                <b>{{ heroName(current.pos.players[side].heroId) }}</b>
                <AppIcon name="hearts" /> {{ current.pos.players[side].hp }} ·
                <AppIcon name="poker-hand" />
                {{ current.pos.players[side].handCount }} ·
                <AppIcon name="book-pile" />
                {{ current.pos.players[side].deckCount }}
              </span>
            </div>
            <div class="bt-hand">
              <button
                v-for="id in current.pos.players[current.pos.seat].hand"
                :key="id"
                type="button"
                class="bt-handcard"
                @click="zoom = cardOf(id)"
              >
                <PackCard :card="cardOf(id)" />
              </button>
            </div>
          </div>
          <div v-else class="bt-pair">
            <div>
              <img :src="current.pair[0].image" :alt="current.pair[0].name" />
              <b>{{ current.pair[0].name }}</b>
            </div>
            <span>VS</span>
            <div>
              <img :src="current.pair[1].image" :alt="current.pair[1].name" />
              <b>{{ current.pair[1].name }}</b>
            </div>
          </div>

          <p class="bt-q">{{ current[lang] }}</p>
          <p v-if="questionNote" class="bt-note-line">{{ questionNote }}</p>
        </div>

        <div v-if="whyFor" class="bt-why">
          <p class="bt-why-q">{{ L.whyQ }}</p>
          <div class="bt-why-chips">
            <button
              v-for="item in whyOptions"
              :key="item.value"
              type="button"
              class="bt-chip"
              @click="giveWhy(item.value)"
            >
              {{ item[lang] }}
            </button>
          </div>
          <button type="button" class="bt-ghost" @click="giveWhy(null)">
            {{ L.whySkip }}
          </button>
        </div>
        <div v-else class="bt-opts">
          <button
            v-for="(item, index) in current.options"
            :key="String(item.value)"
            type="button"
            class="bt-opt"
            :class="'t-' + item.tone"
            @click="pick(item.value)"
          >
            <kbd>{{ index + 1 }}</kbd>
            <span class="bt-optText">
              {{ optLabel(item) }}
              <small v-if="optSub(item)">{{ optSub(item) }}</small>
            </span>
          </button>
        </div>

        <div class="bt-row">
          <button type="button" class="bt-ghost" @click="pick('skip')">
            {{ L.dunno }}
          </button>
          <button type="button" class="bt-ghost" @click="later">
            {{ L.later }}
          </button>
          <button
            type="button"
            class="bt-ghost"
            :class="{ on: noteOpen || hasNote }"
            @click="toggleNote"
          >
            ✎ {{ L.note }}
          </button>
          <button
            v-if="history.length"
            type="button"
            class="bt-ghost"
            @click="undo"
          >
            ↩ {{ L.undo }}
          </button>
        </div>
        <textarea
          v-if="noteOpen"
          v-model="noteText"
          class="bt-note"
          rows="3"
          :placeholder="L.notePh"
          @blur="saveNote"
        ></textarea>
        <p class="bt-keys">{{ L.keys }}</p>
      </div>
      <p v-else class="bt-done">{{ L.done }}</p>

      <div class="bt-export">
        <span class="bt-count">{{ L.fresh }}: {{ newCount }}</span>
        <button
          type="button"
          class="bt-ok"
          :disabled="!newCount"
          @click="downloadAnswers"
        >
          {{ L.copy }}
        </button>
        <button type="button" class="bt-ghost" @click="resetAll">
          {{ L.reset }}
        </button>
        <span v-if="flash" class="bt-flash">{{ flash }}</span>
      </div>
      <div class="bt-moves">
        <p>{{ L.movesInfo }}</p>
        <div class="bt-row">
          <span class="bt-count">{{ L.moves }}: {{ moveCount }}</span>
          <button
            type="button"
            class="bt-ok"
            :disabled="!moveCount"
            @click="downloadMoves"
          >
            {{ L.download }}
          </button>
          <button
            type="button"
            class="bt-ghost"
            :disabled="!moveCount"
            @click="dropMoves"
          >
            {{ L.clear }}
          </button>
        </div>
      </div>
      <div v-if="zoom" class="bt-zoom" @click="zoom = null">
        <PackCard :card="zoom" />
      </div>
      <div v-if="verdict" class="bt-verdict" :class="{ ok: verdict.same }">
        {{ verdict.same ? L.botSame : L.botOther }}
        <b>{{ verdict.label }}</b>
      </div>
    </div>
  </div>
</template>

<script setup>
import AppIcon from "../AppIcon.vue";
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import { everyHero } from "../../packDraftData";
import PackCard from "../PackCard.vue";
import GameBoard from "../GameBoard.vue";
import { getMap } from "../../gameMaps";
import { getCard } from "../../gameDecks";
import { clearHumanMoves, humanMoves } from "../../composables/useGame";
import {
  answer,
  exportTrainer,
  markSent,
  positionQuestions,
  questionBank,
  resetTrainer,
  setNote,
  trainer,
  unanswer,
} from "../../botTrainer";

const { lang: rawLang } = useDraftState();
const lang = computed(() => (rawLang.value === "ua" ? "ua" : "en"));

const dict = {
  en: {
    title: "Bot trainer",
    sub: "Answer quick questions about the game. Answers change how the bot plays in your browser right away. Copy them and send them over so everyone gets a smarter bot.",
    level: "Level",
    kind_all: "All",
    kind_tactic: "Tactics",
    kind_hero: "Heroes",
    kind_card: "Cards",
    kind_matchup: "Matchups",
    kind_position: "Positions",
    kind_plan: "Game plans",
    whyQ: "Why this choice?",
    whySkip: "Skip",
    movesInfo:
      "Your own moves in local games (vs the bot or hot-seat) are saved in this browser. Download the file and send it over: the bot learns from what you actually did. Downloading clears the saved moves.",
    moves: "Saved moves",
    download: "Download moves",
    clear: "Clear",
    confirmClear: "Delete all saved moves?",
    downloaded:
      "Downloaded. Saved moves are cleared, the next file will have only new ones.",
    blunder: "The bot lost ground here",
    botSame: "The bot agrees:",
    botOther: "The bot would pick:",
    anyHero: "Any hero",
    dunno: "Don't know",
    later: "Later",
    note: "Comment",
    notePh: "Anything the bot should know: combos, timing, traps…",
    undo: "Undo",
    keys: "Keys 1–4 answer, S later, Z undo. Swipe right for the first answer, left for the last.",
    done: "No questions left here. Try another filter.",
    copy: "Download answers",
    copied: "Downloaded. Answers cleared, send the file",
    fresh: "New answers",
    reset: "Reset",
    confirmReset: "Delete all your answers?",
  },
  ua: {
    title: "Тренер бота",
    sub: "Відповідайте на швидкі питання про гру. Відповіді одразу змінюють гру бота у вашому браузері. Скопіюйте їх і надішліть, щоб розумнішим став бот для всіх.",
    level: "Рівень",
    kind_all: "Усе",
    kind_tactic: "Тактика",
    kind_hero: "Герої",
    kind_card: "Карти",
    kind_matchup: "Матчапи",
    kind_position: "Позиції",
    kind_plan: "Плани на гру",
    whyQ: "Чому саме так?",
    whySkip: "Пропустити",
    movesInfo:
      "Ваші ходи в локальних іграх (проти бота чи вдвох за одним пристроєм) зберігаються в цьому браузері. Завантажте файл і надішліть: бот вчиться на тому, що ви справді зробили. Після завантаження збережені ходи очищаються.",
    moves: "Збережено ходів",
    download: "Завантажити ходи",
    clear: "Очистити",
    confirmClear: "Видалити всі збережені ходи?",
    downloaded:
      "Завантажено. Збережені ходи очищено, наступний файл буде лише з новими.",
    blunder: "Тут бот погіршив позицію",
    botSame: "Бот згоден:",
    botOther: "Бот обрав би:",
    anyHero: "Будь-який герой",
    dunno: "Не знаю",
    later: "Пізніше",
    note: "Коментар",
    notePh: "Що боту варто знати: комбо, таймінг, пастки…",
    undo: "Скасувати",
    keys: "Клавіші 1–4 — відповідь, S — пізніше, Z — скасувати. Свайп праворуч — перша відповідь, ліворуч — остання.",
    done: "Тут питань більше немає. Спробуйте інший фільтр.",
    copy: "Завантажити відповіді",
    copied: "Завантажено. Відповіді очищено, надішліть файл",
    fresh: "Нові відповіді",
    reset: "Скинути",
    confirmReset: "Видалити всі ваші відповіді?",
  },
};
const L = computed(() => dict[lang.value]);

const kinds = ["all", "position", "plan", "tactic", "hero", "card", "matchup"];
const positions = ref([]);
const bank = computed(() => [
  ...questionBank(),
  ...positionQuestions(positions.value),
]);
const cardOf = (id) => getCard(id) || { id, name: id };
const verdict = ref(null);
const zoom = ref(null);
const moveCount = ref(0);
const refreshMoves = async () => {
  moveCount.value = (await humanMoves()).length;
};
const downloadMoves = async () => {
  const list = await humanMoves();
  if (!list.length) return;
  const blob = new Blob([JSON.stringify(list)], {
    type: "application/json",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `unmatched-moves-${Date.now()}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  await clearHumanMoves();
  moveCount.value = 0;
  showFlash(L.value.downloaded);
};
const dropMoves = async () => {
  if (!window.confirm(L.value.confirmClear)) return;
  await clearHumanMoves();
  moveCount.value = 0;
};
let verdictTimer = null;
const heroes = [...everyHero].sort((a, b) => a.name.localeCompare(b.name));
const heroName = (id) => everyHero.find((hero) => hero.id === id)?.name ?? "";

const kind = ref("all");
const heroId = ref("");
const current = ref(null);
const later_ = ref(new Set());
const history = ref([]);
const streak = ref(0);
const fly = ref("");
const flash = ref("");
const noteOpen = ref(false);
const noteText = ref("");

const open = (item) =>
  !(item.id in trainer.answers) && !(item.id in trainer.sent) && !item.known;
const fits = (item, wanted) =>
  (wanted === "all" || item.kind === wanted) &&
  (!heroId.value || item.heroes.includes(heroId.value));

const leftOf = (wanted) =>
  bank.value.filter((item) => open(item) && fits(item, wanted)).length;

const answeredCount = computed(
  () =>
    Object.values({ ...trainer.sent, ...trainer.answers }).filter(
      (value) => value !== "skip",
    ).length,
);
const level = computed(() => Math.floor(answeredCount.value / 15) + 1);
const progress = computed(() => ((answeredCount.value % 15) / 15) * 100);

const hasNote = computed(
  () => Boolean(current.value) && Boolean(trainer.notes[current.value.id]),
);

const optLabel = (item) => item[lang.value];
const questionNote = computed(() =>
  current.value
    ? lang.value === "ua"
      ? current.value.noteUa
      : current.value.noteEn
    : "",
);
const optSub = (item) => (lang.value === "ua" ? item.subUa : item.subEn);

const SHARE = {
  position: 4,
  plan: 4,
  tactic: 4,
  hero: 3,
  card: 2.5,
  matchup: 1,
};

const next = () => {
  noteOpen.value = false;
  const pool = bank.value.filter(
    (item) => open(item) && fits(item, kind.value),
  );
  const fresh = pool.filter((item) => !later_.value.has(item.id));
  const source = fresh.length ? fresh : pool;
  if (!fresh.length) later_.value = new Set();
  if (!source.length) {
    current.value = null;
    return;
  }
  const last = history.value[history.value.length - 1];
  const chosen_ = last && trainer.answers[last.id];
  const follow =
    last?.id?.startsWith("pos:") &&
    { attack: "poscard:", scheme: "posscheme:" }[chosen_];
  const followUp =
    follow &&
    bank.value.find(
      (item) => item.id === follow + last.id.slice(4) && open(item),
    );
  if (followUp) {
    current.value = followUp;
    return;
  }
  const sameCard =
    last?.card &&
    source.find(
      (item) =>
        item.card &&
        item.card.key === last.card.key &&
        item.card.heroId === last.card.heroId,
    );
  if (sameCard) {
    current.value = sameCard;
    return;
  }
  const groups = {};
  for (const item of source) (groups[item.kind] ||= []).push(item);
  const names = Object.keys(groups);
  const total = names.reduce((sum, name) => sum + SHARE[name], 0);
  let roll = Math.random() * total;
  let chosen = names[names.length - 1];
  for (const name of names) {
    roll -= SHARE[name];
    if (roll <= 0) {
      chosen = name;
      break;
    }
  }
  const list = groups[chosen];
  const sum = list.reduce((total, item) => total + item.weight, 0);
  let left = Math.random() * sum;
  current.value =
    list.find((item) => (left -= item.weight) <= 0) || list[list.length - 1];
};

const setKind = (item) => {
  kind.value = item;
  next();
};

const animate = (cls) => {
  fly.value = cls;
  setTimeout(() => {
    fly.value = "";
    next();
  }, 200);
};

const pick = (value) => {
  if (!current.value || fly.value) return;
  saveNote();
  answer(current.value.id, value);
  if (current.value.kind === "position" && value !== "skip") {
    const bot = current.value.bot;
    const item = current.value.options.find((entry) => entry.value === bot);
    verdict.value = { same: bot === value, label: item ? optLabel(item) : bot };
    clearTimeout(verdictTimer);
    verdictTimer = setTimeout(() => (verdict.value = null), 2500);
  }
  history.value.push(current.value);
  if (history.value.length > 30) history.value.shift();
  streak.value = value === "skip" ? streak.value : streak.value + 1;
  if (current.value.why && value !== "skip") {
    whyFor.value = { id: current.value.id, value, kind: current.value.why };
    return;
  }
  const index = current.value.options.findIndex((item) => item.value === value);
  animate(
    value === "skip"
      ? "fly-down"
      : index === 0
        ? "fly-right"
        : index === current.value.options.length - 1
          ? "fly-left"
          : "fly-up",
  );
};

const whyFor = ref(null);
const ACTION_WHY = {
  attack: [
    { value: "hit", en: "Deal damage", ua: "Нанести урон" },
    { value: "kill", en: "Finish a fighter", ua: "Добити бійця" },
    {
      value: "drain",
      en: "Make them spend defense",
      ua: "Змусити витратити захист",
    },
    {
      value: "effect",
      en: "The attack card's effect",
      ua: "Ефект карти атаки",
    },
    { value: "first", en: "Strike before they do", ua: "Вдарити першим" },
  ],
  scheme: [
    { value: "effect", en: "Strong scheme effect", ua: "Сильний ефект схеми" },
    { value: "draw", en: "Draws cards", ua: "Добір карт" },
    { value: "action", en: "Extra action", ua: "Додаткова дія" },
    { value: "move", en: "Movement", ua: "Переміщення" },
    { value: "damage", en: "Damage or healing", ua: "Урон чи лікування" },
    {
      value: "combo",
      en: "Combo with other cards",
      ua: "Комбо з іншими картами",
    },
  ],
  maneuver: [
    { value: "draw", en: "Need more cards", ua: "Мало карт у руці" },
    {
      value: "defense",
      en: "Need defense cards",
      ua: "Потрібні карти захисту",
    },
    { value: "close", en: "Get closer", ua: "Підійти ближче" },
    {
      value: "escape",
      en: "Get out of their reach",
      ua: "Відійти, щоб не дістали",
    },
    {
      value: "setup",
      en: "Position for next turn",
      ua: "Позиція на наступний хід",
    },
    {
      value: "keep",
      en: "Keep my hand, don't spend",
      ua: "Бережу руку, не витрачаю",
    },
    {
      value: "nothing",
      en: "Nothing better to do",
      ua: "Нічого кращого немає",
    },
  ],
};
const whyOptions = computed(() => {
  if (!whyFor.value) return [];
  const other = { value: "other", en: "Other", ua: "Інше" };
  if (whyFor.value.kind === "action") {
    return [...(ACTION_WHY[whyFor.value.value] || []), other];
  }
  if (whyFor.value.kind === "scheme") return schemeWhy;
  return whyList;
});
const whyList = [
  { value: "damage", en: "More damage", ua: "Більше урону" },
  { value: "effect", en: "Its effect", ua: "Ефект карти" },
  { value: "draw", en: "Draws cards", ua: "Добір карт" },
  { value: "kill", en: "Finish a fighter", ua: "Добити бійця" },
  { value: "cancel", en: "Fear of a cancel", ua: "Боюся відміни" },
  { value: "save", en: "Saving a better card", ua: "Бережу кращу карту" },
  { value: "guard", en: "Keeping defenses", ua: "Бережу захист" },
  { value: "other", en: "Other", ua: "Інше" },
];
const schemeWhy = [
  { value: "effect", en: "Stronger effect", ua: "Сильніший ефект" },
  { value: "draw", en: "Draws cards", ua: "Добір карт" },
  { value: "move", en: "Movement", ua: "Переміщення" },
  { value: "damage", en: "Damage or healing", ua: "Урон чи лікування" },
  { value: "timing", en: "Right moment for it", ua: "Саме час для неї" },
  { value: "save", en: "Saving the other one", ua: "Бережу іншу" },
  { value: "other", en: "Other", ua: "Інше" },
];
const giveWhy = (reason) => {
  const done = whyFor.value;
  whyFor.value = null;
  if (done && reason) answer(`why:${done.id}`, reason);
  const index = current.value.options.findIndex(
    (item) => item.value === done?.value,
  );
  animate(index === 0 ? "fly-right" : "fly-up");
};

const later = () => {
  if (!current.value || fly.value) return;
  saveNote();
  later_.value.add(current.value.id);
  animate("fly-down");
};

const undo = () => {
  const item = history.value.pop();
  if (!item) return;
  unanswer(item.id);
  streak.value = Math.max(0, streak.value - 1);
  current.value = item;
  noteOpen.value = false;
};

const toggleNote = () => {
  if (noteOpen.value) {
    saveNote();
    noteOpen.value = false;
    return;
  }
  noteText.value = trainer.notes[current.value?.id] || "";
  noteOpen.value = true;
};

const saveNote = () => {
  if (noteOpen.value && current.value)
    setNote(current.value.id, noteText.value);
};

const drag = ref(null);
const dragStyle = computed(() =>
  drag.value
    ? {
        transform: `translateX(${drag.value.dx}px) rotate(${drag.value.dx / 20}deg)`,
        transition: "none",
      }
    : {},
);
const dragHint = computed(() => {
  if (!drag.value || !current.value) return null;
  const options = current.value.options;
  if (drag.value.dx > 60) return options[0];
  if (drag.value.dx < -60) return options[options.length - 1];
  return null;
});
const dragStart = (event) => {
  if (event.target.closest("button, textarea, select")) return;
  drag.value = { x: event.clientX, dx: 0 };
  event.currentTarget.setPointerCapture?.(event.pointerId);
};
const dragMove = (event) => {
  if (drag.value) drag.value.dx = event.clientX - drag.value.x;
};
const dragEnd = () => {
  const hint = dragHint.value;
  drag.value = null;
  if (hint) pick(hint.value);
};
const dragCancel = () => {
  drag.value = null;
};

const onKey = (event) => {
  if (event.target.closest?.("textarea, input, select")) return;
  if (!current.value || whyFor.value) return;
  const number = Number(event.key);
  if (number >= 1 && number <= current.value.options.length) {
    pick(current.value.options[number - 1].value);
  } else if (event.key === "s" || event.key === "S") later();
  else if (event.key === "z" || event.key === "Z") undo();
};

const showFlash = (text) => {
  flash.value = text;
  setTimeout(() => (flash.value = ""), 2500);
};

const newCount = computed(() => Object.keys(trainer.answers).length);
const downloadAnswers = () => {
  if (!newCount.value) return;
  const blob = new Blob([JSON.stringify(exportTrainer(), null, 1)], {
    type: "application/json",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `unmatched-answers-${Date.now()}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  markSent();
  history.value = [];
  showFlash(L.value.copied);
};

const resetAll = () => {
  if (!window.confirm(L.value.confirmReset)) return;
  resetTrainer();
  history.value = [];
  streak.value = 0;
  next();
};

onMounted(async () => {
  next();
  refreshMoves();
  try {
    positions.value = (await import("../../botPositions.json")).default;
  } catch {
    positions.value = [];
  }
  if (!current.value || current.value.kind !== "position") next();
  window.addEventListener("keydown", onKey);
});
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<style scoped>
.bt {
  padding: 24px 16px 60px;
  color: #e5e7eb;
}
.bt-wrap {
  max-width: 560px;
  margin: 0 auto;
  text-align: center;
}
.bt-title {
  font-size: 28px;
  margin: 0 0 6px;
}
.bt-sub {
  color: #94a3b8;
  margin: 0 0 16px;
  font-size: 14px;
}
.bt-level {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.bt-badge {
  padding: 3px 10px;
  border-radius: 999px;
  background: #4f46e5;
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  white-space: nowrap;
}
.bt-bar {
  flex: 1;
  height: 8px;
  border-radius: 4px;
  background: #1e293b;
  overflow: hidden;
}
.bt-bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #6366f1, #22c55e);
  transition: width 0.3s;
}
.bt-count {
  color: #cbd5e1;
  font-size: 13px;
  white-space: nowrap;
}
.bt-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
  margin-bottom: 16px;
}
.bt-chip {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid #334155;
  background: #11182b;
  color: #cbd5e1;
  font-size: 13px;
  cursor: pointer;
}
.bt-chip small {
  color: #64748b;
  margin-left: 4px;
}
.bt-chip.on {
  border-color: #818cf8;
  background: #1e1b4b;
  color: #fff;
}
.bt-select {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid #334155;
  background: #11182b;
  color: #cbd5e1;
  font-size: 13px;
}
.bt-stage {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.bt-card {
  position: relative;
  padding: 18px 16px 16px;
  border-radius: 18px;
  border: 2px solid #2a3350;
  background: linear-gradient(160deg, #141c33, #0b1120);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  touch-action: pan-y;
  user-select: none;
  cursor: grab;
  transition:
    transform 0.2s,
    opacity 0.2s;
}
.bt-card.k-tactic {
  border-color: #6366f1;
}
.bt-card.k-plan {
  border-color: #a855f7;
}
.bt-card.k-hero {
  border-color: #f59e0b;
}
.bt-card.k-card {
  border-color: #22c55e;
}
.bt-card.k-matchup {
  border-color: #ef4444;
}
.bt-card.fly-right {
  transform: translateX(120%) rotate(12deg);
  opacity: 0;
}
.bt-card.fly-left {
  transform: translateX(-120%) rotate(-12deg);
  opacity: 0;
}
.bt-card.fly-up {
  transform: translateY(-60%);
  opacity: 0;
}
.bt-card.fly-down {
  transform: translateY(40%);
  opacity: 0;
}
.bt-tag {
  position: absolute;
  top: 10px;
  left: 12px;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
}
.bt-flag {
  position: absolute;
  top: 8px;
  right: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #7f1d1d;
  color: #fecaca;
  font-size: 11px;
}
.bt-hint {
  position: absolute;
  top: 10px;
  right: 12px;
  padding: 4px 10px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 13px;
  z-index: 2;
}
.bt-art {
  font-size: 64px;
  line-height: 1.2;
  margin: 10px 0 4px;
}
.bt-hero img {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 50%;
  border: 3px solid #f59e0b;
  margin-top: 12px;
}
.bt-hero b,
.bt-pair b {
  display: block;
  margin-top: 6px;
  font-size: 16px;
}
.bt-cardart {
  max-width: 190px;
  margin: 14px auto 0;
  pointer-events: none;
}
.bt-owner {
  display: block;
  margin-top: 6px;
  color: #94a3b8;
  font-size: 13px;
}
.bt-pos {
  margin-top: 16px;
}
.bt-pos :deep(.game-board) {
  width: 100%;
  height: auto;
  border-radius: 10px;
  pointer-events: none;
}
.bt-sides {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 6px;
  font-size: 13px;
  color: #94a3b8;
}
.bt-sides .me {
  color: #fde68a;
}
.bt-hand {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
  gap: 4px;
  margin-top: 8px;
}
.bt-handcard {
  padding: 0;
  border: 0;
  background: none;
  cursor: zoom-in;
}
.bt-handcard :deep(.pack-card) {
  pointer-events: none;
}
.bt-zoom {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 6, 23, 0.8);
  cursor: zoom-out;
}
.bt-zoom :deep(.pack-card) {
  width: min(300px, 80vw);
}
.bt-verdict {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  padding: 10px 16px;
  border-radius: 12px;
  background: #451a03;
  border: 1px solid #f59e0b;
  color: #fde68a;
  font-size: 14px;
  z-index: 20;
}
.bt-verdict.ok {
  background: #052e16;
  border-color: #22c55e;
  color: #bbf7d0;
}
.bt-pair {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 14px;
}
.bt-pair img {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 50%;
  border: 3px solid #334155;
}
.bt-pair > span {
  font-weight: 900;
  color: #ef4444;
  font-size: 22px;
}
.bt-why {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}
.bt-why-q {
  margin: 0;
  font-weight: 600;
}
.bt-why-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}
.bt-note-line {
  margin: 8px 0 0;
  color: #fbbf24;
  font-size: 13px;
  line-height: 1.35;
}
.bt-q {
  font-size: 18px;
  font-weight: 600;
  margin: 14px 0 0;
  line-height: 1.35;
}
.bt-opts {
  display: grid;
  gap: 8px;
}
.bt-opt {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #334155;
  background: #11182b;
  color: #f1f5f9;
  font-size: 15px;
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.1s,
    border-color 0.1s;
}
.bt-opt:hover {
  transform: translateY(-1px);
}
.bt-optText {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.bt-optText small {
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.3;
}
.bt-opt kbd {
  min-width: 22px;
  padding: 1px 6px;
  border-radius: 6px;
  background: #1e293b;
  color: #94a3b8;
  font-size: 12px;
  text-align: center;
}
.t-hot {
  border-color: #b45309;
}
.t-hot:hover,
.bt-hint.t-hot {
  background: #451a03;
  border-color: #f59e0b;
  color: #fde68a;
}
.t-mid:hover,
.bt-hint.t-mid {
  background: #1e293b;
  border-color: #94a3b8;
  color: #fff;
}
.t-cold {
  border-color: #1d4ed8;
}
.t-cold:hover,
.bt-hint.t-cold {
  background: #172554;
  border-color: #60a5fa;
  color: #bfdbfe;
}
.bt-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}
.bt-ghost {
  background: none;
  border: 1px solid #334155;
  color: #cbd5e1;
  border-radius: 8px;
  padding: 7px 14px;
  cursor: pointer;
}
.bt-ghost.on {
  border-color: #818cf8;
  color: #fff;
}
.bt-note {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #334155;
  background: #0b1120;
  color: #fff;
  font: inherit;
  resize: vertical;
}
.bt-keys {
  color: #64748b;
  font-size: 12px;
  margin: 0;
}
@media (hover: none) {
  .bt-keys,
  .bt-optText {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .bt-optText small {
    color: #94a3b8;
    font-size: 12px;
    line-height: 1.3;
  }
  .bt-opt kbd {
    display: none;
  }
}
.bt-done {
  color: #94a3b8;
  padding: 40px 0;
}
.bt-export {
  margin-top: 24px;
  padding: 10px;
  display: flex;
  gap: 12px;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  background: rgba(10, 14, 26, 0.92);
  border-top: 1px solid #1e293b;
}
.bt-ok {
  background: #4f46e5;
  border: 0;
  color: #fff;
  border-radius: 8px;
  padding: 8px 20px;
  font-weight: 700;
  cursor: pointer;
}
.bt-moves {
  margin-top: 20px;
  padding: 12px;
  border: 1px dashed #334155;
  border-radius: 12px;
  color: #94a3b8;
  font-size: 13px;
}
.bt-moves p {
  margin: 0 0 8px;
}
.bt-flash {
  color: #4ade80;
  font-size: 13px;
}
</style>
