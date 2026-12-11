<template>
  <div class="rd">
    <div class="rd-wrap">
      <header class="rd-head">
        <div>
          <span class="rd-kicker">
            <RogueIcon name="laurels" metal="gold" size="18px" />
            {{ L.kicker }}
          </span>
          <h1>{{ L.title }}</h1>
          <p class="rd-sub">
            {{ L.season }}: {{ seasonLabel }} · {{ L.poolOf }} {{ pool.length }}
          </p>
        </div>
        <ol class="rd-steps">
          <li
            v-for="(step, index) in steps"
            :key="step"
            :class="{ on: stepIndex === index, done: stepIndex > index }"
          >
            <i>{{ index + 1 }}</i>{{ L.steps[step] }}
          </li>
        </ol>
      </header>

      <div class="rd-board">
        <aside class="rd-side is-me" :class="{ active: actor === 'me' }">
          <div class="rd-who">
            <img :src="me.avatar" alt="" />
            <div>
              <b>{{ me.nick }}</b>
              <small>{{ me.elo }} Elo</small>
            </div>
            <span v-if="roll.me" class="rd-roll"
              ><AppIcon name="rolling-dices" />{{ roll.me }}</span
            >
          </div>
          <div class="rd-slots">
            <div
              v-for="n in 4"
              :key="n"
              class="rd-slot"
              :class="slotClass(mine[n - 1], 'me')"
            >
              <template v-if="mine[n - 1]">
                <img :src="hero(mine[n - 1]).image" alt="" />
                <span>{{ hero(mine[n - 1]).name }}</span>
              </template>
            </div>
          </div>
        </aside>

        <section class="rd-center">
          <div class="rd-banner">
            <b>{{ bannerTitle }}</b>
            <span v-if="bannerText">{{ bannerText }}</span>
          </div>

          <div v-if="phase === 'intro'" class="rd-intro">
            <ul class="rd-rules">
              <li v-for="rule in L.rules" :key="rule">{{ rule }}</li>
            </ul>
            <button type="button" class="rd-btn is-gold" @click="startRoll">
              {{ L.rollBtn }}
            </button>
          </div>

          <div v-else-if="phase === 'roll'" class="rd-dice">
            <DiceRoll
              :rolls="{ p1: roll.me, p2: roll.foe }"
              :roll-key="rollKey"
              :winner="rollWinner"
              @done="afterRoll"
            />
          </div>

          <template v-else-if="phase === 'draft'">
            <div class="rd-order">
              <span
                v-for="(turn, index) in turns"
                :key="index"
                class="rd-pill"
                :class="[
                  turn.who === 'me' ? 'is-me' : 'is-foe',
                  { on: index === turnIndex, done: index < turnIndex },
                ]"
                >{{ turn.count }}</span
              >
            </div>
            <div class="rd-pool">
              <button
                v-for="item in pool"
                :key="item.id"
                type="button"
                class="rd-hero"
                :class="poolClass(item.id)"
                :disabled="!canPick(item.id)"
                @click="pickDraft(item.id)"
              >
                <img :src="item.image" alt="" />
                <span>{{ item.name }}</span>
              </button>
            </div>
          </template>

          <div
            v-else-if="['banFoe', 'banSelf', 'pick'].includes(phase)"
            class="rd-choice"
          >
            <button
              v-for="id in choiceList"
              :key="id"
              type="button"
              class="rd-big"
              :class="[
                phase === 'pick' ? 'is-pick' : 'is-ban',
                { chosen: myChoice === id },
              ]"
              :disabled="Boolean(myChoice)"
              @click="choose(id)"
            >
              <img :src="hero(id).image" alt="" />
              <span>{{ hero(id).name }}</span>
              <em>{{ phase === "pick" ? L.pickBtn : L.banBtn }}</em>
            </button>
          </div>

          <div v-else-if="phase === 'done'" class="rd-final">
            <div class="rd-duel">
              <div class="rd-fighter is-me">
                <img :src="hero(final.me).image" alt="" />
                <b>{{ hero(final.me).name }}</b>
                <small>{{ me.nick }}</small>
              </div>
              <span class="rd-vs">VS</span>
              <div class="rd-fighter is-foe">
                <img :src="hero(final.foe).image" alt="" />
                <b>{{ hero(final.foe).name }}</b>
                <small>{{ foe.nick }}</small>
              </div>
            </div>
            <p class="rd-next">{{ L.next }}</p>
            <div class="rd-actions">
              <button type="button" class="rd-btn" @click="restart">
                {{ L.again }}
              </button>
              <router-link :to="{ name: 'play' }" class="rd-btn is-ghost">
                {{ L.back }}
              </router-link>
            </div>
          </div>

          <ul v-if="log.length" class="rd-log">
            <li v-for="(line, index) in log" :key="index" :class="line.who">
              {{ line.text }}
            </li>
          </ul>
        </section>

        <aside class="rd-side is-foe" :class="{ active: actor === 'foe' }">
          <div class="rd-who">
            <img :src="foe.avatar" alt="" />
            <div>
              <b>{{ foe.nick }}</b>
              <small>{{ foe.elo }} Elo</small>
            </div>
            <span v-if="roll.foe" class="rd-roll"
              ><AppIcon name="rolling-dices" />{{ roll.foe }}</span
            >
          </div>
          <div class="rd-slots">
            <div
              v-for="n in 4"
              :key="n"
              class="rd-slot"
              :class="slotClass(theirs[n - 1], 'foe')"
            >
              <template v-if="theirs[n - 1]">
                <img :src="hero(theirs[n - 1]).image" alt="" />
                <span>{{ hero(theirs[n - 1]).name }}</span>
              </template>
            </div>
          </div>
          <p v-if="waiting" class="rd-wait"><i></i>{{ L.thinking }}</p>
        </aside>
      </div>
    </div>

    <VersusIntro
      v-if="versus"
      :left="versus.left"
      :right="versus.right"
      :left-hero="versus.leftHero"
      :right-hero="versus.rightHero"
      :skip="L.skip"
      :match="versus.match"
      @close="versus = null"
    />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import RogueIcon from "../RogueIcon.vue";
import AppIcon from "../AppIcon.vue";
import DiceRoll from "../DiceRoll.vue";
import VersusIntro from "../VersusIntro.vue";
import { useDraftState } from "../../composables/useDraftState";
import { user } from "../../cloud/useAuth";
import { heroImage, profile } from "../../profile/profileStore";
import { matchStats } from "../../profile/matchStats";
import { isCalibrated, normalizeRating, seasonKey } from "../../profile/rating";
import { draftTurns, randomOf, seasonPool } from "../../profile/rankedFormat";
import { plainSeatCard } from "../../profile/seatCards";
import { profileDict } from "../../profile/profileDict";

const TEXT = {
  en: {
    kicker: "Ranked",
    title: "Ranked draft",
    season: "Season",
    poolOf: "hero pool:",
    steps: { roll: "Die roll", draft: "Draft", bans: "Bans", pick: "Pick" },
    rules: [
      "Every month the pool has 17 random heroes, the same for everyone.",
      "Both players roll a die: the higher roll drafts first.",
      "Draft order 1-2-2-2-1: one hero, then two, two, two and the last one. Each player gets 4.",
      "Ban one of the rival's heroes, then one of your own.",
      "Secretly pick your fighter from the 2 that are left.",
    ],
    rollBtn: "Roll the die",
    rollTie: "A tie, rolling again",
    firstMe: "You rolled higher and draft first",
    firstFoe: "The rival rolled higher and drafts first",
    yourPick: "Your pick",
    foePick: "Rival's pick",
    pickN: "Choose {n} hero(es)",
    banFoe: "Ban one of the rival's heroes",
    banSelf: "Ban one of your own heroes",
    pick: "Pick your fighter",
    pickHint: "The rival will not see your choice until both have picked",
    waitFoe: "Waiting for the rival…",
    thinking: "Rival is thinking…",
    banBtn: "Ban",
    pickBtn: "Pick",
    done: "Fighters are set",
    next: "Next the game starts as usual: map choice and the match.",
    again: "Run again",
    back: "Back to Play",
    skip: "Skip",
    logPick: "{who} picked {hero}",
    logBan: "{who} banned {hero}",
    logFinal: "{who} goes with {hero}",
    you: "You",
    ranked: "Ranked",
    intro: "Ranked format",
  },
  ua: {
    kicker: "Рейтинг",
    title: "Рейтинговий драфт",
    season: "Сезон",
    poolOf: "пул героїв:",
    steps: { roll: "Кубик", draft: "Драфт", bans: "Бани", pick: "Вибір" },
    rules: [
      "Щомісяця в пулі 17 випадкових героїв, однакових для всіх.",
      "Обидва гравці кидають кубик: у кого більше, той драфтить першим.",
      "Порядок драфту 1-2-2-2-1: один герой, потім два, два, два і останній. Кожен отримує 4.",
      "Забороніть одного героя суперника, потім одного свого.",
      "Таємно оберіть бійця з 2 героїв, що залишилися.",
    ],
    rollBtn: "Кинути кубик",
    rollTie: "Нічия, кидаємо ще раз",
    firstMe: "У вас більше, ви драфтите першим",
    firstFoe: "У суперника більше, він драфтить першим",
    yourPick: "Ваш вибір",
    foePick: "Вибір суперника",
    pickN: "Оберіть героїв: {n}",
    banFoe: "Забороніть одного героя суперника",
    banSelf: "Забороніть одного свого героя",
    pick: "Оберіть свого бійця",
    pickHint: "Суперник не побачить ваш вибір, доки обидва не оберуть",
    waitFoe: "Чекаємо на суперника…",
    thinking: "Суперник думає…",
    banBtn: "Заборонити",
    pickBtn: "Обрати",
    done: "Бійців обрано",
    next: "Далі гра починається як звичайно: вибір карти й матч.",
    again: "Пройти ще раз",
    back: "До сторінки Грати",
    skip: "Пропустити",
    logPick: "{who}: обрано {hero}",
    logBan: "{who}: заборонено {hero}",
    logFinal: "{who} грає за {hero}",
    you: "Ви",
    ranked: "Рейтингова",
    intro: "Рейтинговий формат",
  },
};

const { lang } = useDraftState();
const key = computed(() => (lang.value === "ua" ? "ua" : "en"));
const L = computed(() => TEXT[key.value]);
const P = computed(() => profileDict[key.value]);

const season = seasonKey();
const pool = seasonPool(season);
const byId = new Map(pool.map((item) => [item.id, item]));
const hero = (id) => byId.get(id) || { name: "", image: "" };

const seasonLabel = computed(() => {
  const [year, mon] = season.split("-");
  return `${P.value.rating.months[Number(mon) - 1]} ${year}`;
});

const myRating = computed(() => normalizeRating(matchStats.rating));
const me = computed(() => ({
  nick: (user.value && profile.nick) || L.value.you,
  avatar: profile.avatarImg || heroImage(profile.avatar),
  elo: isCalibrated(myRating.value) ? myRating.value.r : 1000,
}));
const foe = { nick: "Kraken", avatar: "images/medusa.webp", elo: 1265 };

const steps = ["roll", "draft", "bans", "pick"];
const phase = ref("intro");
const roll = reactive({ me: 0, foe: 0 });
const rollKey = ref(0);
const first = ref("me");
const turns = ref([]);
const turnIndex = ref(0);
const turnPicked = ref(0);
const mine = ref([]);
const theirs = ref([]);
const bans = reactive({
  foeOfMine: "",
  mineOfFoe: "",
  selfMe: "",
  selfFoe: "",
});
const final = reactive({ me: "", foe: "" });
const myChoice = ref("");
const waiting = ref(false);
const log = ref([]);
const versus = ref(null);
const timers = new Set();

const later = (fn, ms) => {
  const id = setTimeout(() => {
    timers.delete(id);
    fn();
  }, ms);
  timers.add(id);
};
onBeforeUnmount(() => timers.forEach((id) => clearTimeout(id)));

const stepIndex = computed(() => {
  if (phase.value === "intro") return -1;
  if (phase.value === "roll") return 0;
  if (phase.value === "draft") return 1;
  if (phase.value === "banFoe" || phase.value === "banSelf") return 2;
  return 3;
});

const turn = computed(() => turns.value[turnIndex.value] || null);
const actor = computed(() => {
  if (phase.value === "draft") return turn.value?.who || "";
  if (["banFoe", "banSelf", "pick"].includes(phase.value))
    return myChoice.value ? "foe" : "me";
  return "";
});
const rollWinner = computed(() =>
  roll.me === roll.foe ? null : roll.me > roll.foe ? "p1" : "p2",
);

const fill = (text, params) =>
  Object.entries(params).reduce(
    (out, [name, value]) => out.replace(`{${name}}`, value),
    text,
  );

const bannerTitle = computed(() => {
  const T = L.value;
  if (phase.value === "intro") return T.intro;
  if (phase.value === "roll") return T.steps.roll;
  if (phase.value === "draft")
    return turn.value?.who === "me" ? T.yourPick : T.foePick;
  if (phase.value === "banFoe") return T.banFoe;
  if (phase.value === "banSelf") return T.banSelf;
  if (phase.value === "pick") return T.pick;
  return T.done;
});
const bannerText = computed(() => {
  const T = L.value;
  if (phase.value === "draft" && turn.value) {
    const left = turn.value.count - turnPicked.value;
    return turn.value.who === "me" ? fill(T.pickN, { n: left }) : T.thinking;
  }
  if (["banFoe", "banSelf", "pick"].includes(phase.value))
    return myChoice.value
      ? T.waitFoe
      : phase.value === "pick"
        ? T.pickHint
        : "";
  return "";
});

const taken = computed(() => new Set([...mine.value, ...theirs.value]));
const canPick = (id) =>
  phase.value === "draft" &&
  turn.value?.who === "me" &&
  !taken.value.has(id) &&
  !waiting.value;

const poolClass = (id) => {
  if (mine.value.includes(id)) return "is-mine";
  if (theirs.value.includes(id)) return "is-theirs";
  return turn.value?.who === "me" ? "is-open" : "is-idle";
};

const slotClass = (id, side) => {
  if (!id) return "is-empty";
  const banned =
    side === "me"
      ? [bans.foeOfMine, bans.selfMe]
      : [bans.mineOfFoe, bans.selfFoe];
  const picked = side === "me" ? final.me : final.foe;
  return {
    "is-banned": banned.includes(id),
    "is-final": picked === id,
  };
};

const choiceList = computed(() => {
  if (phase.value === "banFoe") return theirs.value;
  if (phase.value === "banSelf")
    return mine.value.filter((id) => id !== bans.foeOfMine);
  if (phase.value === "pick")
    return mine.value.filter(
      (id) => id !== bans.foeOfMine && id !== bans.selfMe,
    );
  return [];
});

const note = (who, template, id) => {
  log.value.unshift({
    who,
    text: fill(template, {
      who: who === "me" ? me.value.nick : foe.nick,
      hero: hero(id).name,
    }),
  });
};

function startRoll() {
  roll.me = 1 + Math.floor(Math.random() * 20);
  roll.foe = 1 + Math.floor(Math.random() * 20);
  rollKey.value += 1;
  phase.value = "roll";
}

function afterRoll() {
  if (roll.me === roll.foe) {
    log.value.unshift({ who: "sys", text: L.value.rollTie });
    later(startRoll, 900);
    return;
  }
  first.value = roll.me > roll.foe ? "me" : "foe";
  log.value.unshift({
    who: "sys",
    text: first.value === "me" ? L.value.firstMe : L.value.firstFoe,
  });
  turns.value = draftTurns(first.value);
  turnIndex.value = 0;
  turnPicked.value = 0;
  later(() => {
    phase.value = "draft";
    runFoeTurn();
  }, 900);
}

function advanceTurn() {
  if (turnPicked.value < turn.value.count) return;
  turnIndex.value += 1;
  turnPicked.value = 0;
  if (turnIndex.value >= turns.value.length) {
    later(() => {
      phase.value = "banFoe";
      myChoice.value = "";
    }, 700);
    return;
  }
  runFoeTurn();
}

function addPick(who, id) {
  (who === "me" ? mine : theirs).value.push(id);
  turnPicked.value += 1;
  note(who, L.value.logPick, id);
}

function pickDraft(id) {
  if (!canPick(id)) return;
  addPick("me", id);
  advanceTurn();
}

function runFoeTurn() {
  if (turn.value?.who !== "foe") return;
  waiting.value = true;
  const step = () => {
    const open = pool.filter((item) => !taken.value.has(item.id));
    addPick("foe", randomOf(open).id);
    if (turnPicked.value < turn.value.count) later(step, 900);
    else {
      waiting.value = false;
      advanceTurn();
    }
  };
  later(step, 1100);
}

function foeChoice() {
  if (phase.value === "banFoe") return randomOf(mine.value);
  if (phase.value === "banSelf")
    return randomOf(theirs.value.filter((id) => id !== bans.mineOfFoe));
  return randomOf(
    theirs.value.filter((id) => id !== bans.mineOfFoe && id !== bans.selfFoe),
  );
}

function choose(id) {
  if (myChoice.value) return;
  myChoice.value = id;
  waiting.value = true;
  const current = phase.value;
  later(() => {
    const theirsChoice = foeChoice();
    waiting.value = false;
    if (current === "banFoe") {
      bans.mineOfFoe = id;
      bans.foeOfMine = theirsChoice;
      note("me", L.value.logBan, id);
      note("foe", L.value.logBan, theirsChoice);
      later(() => {
        myChoice.value = "";
        phase.value = "banSelf";
      }, 900);
    } else if (current === "banSelf") {
      bans.selfMe = id;
      bans.selfFoe = theirsChoice;
      note("me", L.value.logBan, id);
      note("foe", L.value.logBan, theirsChoice);
      later(() => {
        myChoice.value = "";
        phase.value = "pick";
      }, 900);
    } else {
      final.me = id;
      final.foe = theirsChoice;
      note("me", L.value.logFinal, id);
      note("foe", L.value.logFinal, theirsChoice);
      later(finish, 700);
    }
  }, 1300);
}

function finish() {
  phase.value = "done";
  myChoice.value = "";
  versus.value = {
    left: plainSeatCard(me.value.nick, "", hero(final.me).image),
    right: plainSeatCard(foe.nick, "", hero(final.foe).image),
    leftHero: hero(final.me).name,
    rightHero: hero(final.foe).name,
    match: {
      ranked: true,
      label: L.value.ranked,
      left: String(me.value.elo),
      right: String(foe.elo),
    },
  };
}

function restart() {
  timers.forEach((id) => clearTimeout(id));
  timers.clear();
  phase.value = "intro";
  roll.me = 0;
  roll.foe = 0;
  mine.value = [];
  theirs.value = [];
  Object.assign(bans, {
    foeOfMine: "",
    mineOfFoe: "",
    selfMe: "",
    selfFoe: "",
  });
  Object.assign(final, { me: "", foe: "" });
  myChoice.value = "";
  waiting.value = false;
  log.value = [];
}
</script>

<style scoped>
.rd {
  min-height: 100vh;
  padding: 80px 16px 60px;
  color: #e2e8f0;
  background:
    radial-gradient(
      900px 420px at 50% -60px,
      rgba(245, 158, 11, 0.22),
      transparent
    ),
    #0b0f19;
}

.rd-wrap {
  max-width: 1180px;
  margin: 0 auto;
}

.rd-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.rd-kicker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #fcd34d;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.rd-head h1 {
  margin: 4px 0 2px;
  color: #fff;
  font-size: 2rem;
  font-weight: 900;
}

.rd-sub {
  margin: 0;
  color: #94a3b8;
}

.rd-steps {
  display: flex;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.rd-steps li {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px 6px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: #64748b;
  font-size: 13px;
  font-weight: 700;
}

.rd-steps i {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  font-style: normal;
  font-size: 12px;
}

.rd-steps li.on {
  background: rgba(245, 158, 11, 0.16);
  color: #fde68a;
}

.rd-steps li.on i {
  background: #f59e0b;
  color: #1c1003;
}

.rd-steps li.done {
  color: #cbd5e1;
}

.rd-steps li.done i {
  background: rgba(74, 222, 128, 0.25);
  color: #4ade80;
}

.rd-board {
  display: grid;
  grid-template-columns: 210px 1fr 210px;
  gap: 16px;
  align-items: start;
}

.rd-side {
  padding: 14px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: #121828;
  transition:
    border-color 0.25s,
    box-shadow 0.25s;
}

.rd-side.is-me.active {
  border-color: #3b82f6;
  box-shadow:
    0 0 0 1px #3b82f6 inset,
    0 10px 30px rgba(59, 130, 246, 0.2);
}

.rd-side.is-foe.active {
  border-color: #ef4444;
  box-shadow:
    0 0 0 1px #ef4444 inset,
    0 10px 30px rgba(239, 68, 68, 0.2);
}

.rd-who {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.rd-who img {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
}

.is-me .rd-who img {
  box-shadow: 0 0 0 2px #3b82f6;
}

.is-foe .rd-who img {
  box-shadow: 0 0 0 2px #ef4444;
}

.rd-who b {
  display: block;
  color: #fff;
}

.rd-who small {
  color: #fde68a;
  font-weight: 700;
}

.rd-roll {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  font-weight: 800;
}

.rd-slots {
  display: grid;
  gap: 8px;
}

.rd-slot {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 4px;
  border-radius: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

.rd-slot img {
  width: 44px;
  height: 44px;
  border-radius: 9px;
  object-fit: cover;
}

.rd-slot span {
  font-size: 13px;
  font-weight: 700;
}

.rd-slot:not(.is-empty) {
  border-style: solid;
  background: rgba(255, 255, 255, 0.04);
  animation: rd-in 0.35s ease-out;
}

.is-me .rd-slot:not(.is-empty) {
  border-color: rgba(59, 130, 246, 0.5);
}

.is-foe .rd-slot:not(.is-empty) {
  border-color: rgba(239, 68, 68, 0.5);
}

.rd-slot.is-banned {
  opacity: 0.4;
  filter: grayscale(1);
}

.rd-slot.is-banned::after {
  content: "";
  position: absolute;
  left: 6px;
  right: 6px;
  top: 50%;
  height: 2px;
  background: #ef4444;
  transform: rotate(-8deg);
}

.rd-slot.is-final {
  border-color: #f59e0b !important;
  box-shadow: 0 0 18px rgba(245, 158, 11, 0.35);
}

.rd-wait {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 12px 0 0;
  color: #fca5a5;
  font-size: 13px;
}

.rd-wait i {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-top-color: #ef4444;
  border-radius: 50%;
  animation: rd-spin 0.8s linear infinite;
}

.rd-center {
  min-width: 0;
  padding: 16px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: #0f1524;
}

.rd-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 14px;
}

.rd-banner b {
  color: #fff;
  font-size: 1.25rem;
  font-weight: 900;
}

.rd-banner span {
  color: #94a3b8;
  font-size: 14px;
}

.rd-rules {
  margin: 0 0 18px;
  padding-left: 20px;
  line-height: 1.7;
  color: #cbd5e1;
}

.rd-btn {
  display: inline-block;
  padding: 11px 20px;
  border: 0;
  border-radius: 12px;
  background: #3b6bff;
  color: #fff;
  font: inherit;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
}

.rd-btn.is-gold {
  background: linear-gradient(135deg, #b45309, #f59e0b 50%, #fcd34d);
  color: #1c1003;
}

.rd-btn.is-ghost {
  background: rgba(255, 255, 255, 0.08);
}

.rd-dice {
  height: 300px;
}

.rd-order {
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
}

.rd-pill {
  display: grid;
  place-items: center;
  width: 38px;
  height: 30px;
  border-radius: 8px;
  font-weight: 900;
  opacity: 0.45;
}

.rd-pill.is-me {
  background: rgba(59, 130, 246, 0.25);
  color: #93c5fd;
}

.rd-pill.is-foe {
  background: rgba(239, 68, 68, 0.25);
  color: #fca5a5;
}

.rd-pill.on {
  opacity: 1;
  transform: scale(1.12);
  box-shadow: 0 0 0 2px currentColor;
}

.rd-pill.done {
  opacity: 0.8;
}

.rd-pool {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 10px;
}

.rd-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 12px;
  background: #182038;
  color: #e2e8f0;
  font: inherit;
  overflow: hidden;
  cursor: pointer;
  transition:
    transform 0.15s,
    border-color 0.15s,
    opacity 0.2s;
}

.rd-hero img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: top;
}

.rd-hero span {
  padding: 5px 6px 7px;
  font-size: 12px;
  font-weight: 700;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rd-hero.is-open:hover {
  transform: translateY(-3px);
  border-color: #3b82f6;
}

.rd-hero.is-idle {
  cursor: default;
}

.rd-hero.is-mine,
.rd-hero.is-theirs {
  opacity: 0.35;
  cursor: default;
}

.rd-hero.is-mine {
  border-color: #3b82f6;
}

.rd-hero.is-theirs {
  border-color: #ef4444;
}

.rd-choice {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
}

.rd-big {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 170px;
  padding: 0;
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: #182038;
  color: #fff;
  font: inherit;
  overflow: hidden;
  cursor: pointer;
  transition:
    transform 0.15s,
    border-color 0.15s,
    box-shadow 0.15s;
  animation: rd-in 0.35s ease-out;
}

.rd-big img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  object-position: top;
}

.rd-big span {
  padding: 8px 8px 2px;
  font-weight: 800;
}

.rd-big em {
  margin: 6px 10px 10px;
  padding: 6px;
  border-radius: 9px;
  font-style: normal;
  font-size: 13px;
  font-weight: 800;
}

.rd-big.is-ban em {
  background: rgba(239, 68, 68, 0.2);
  color: #fca5a5;
}

.rd-big.is-pick em {
  background: rgba(245, 158, 11, 0.2);
  color: #fde68a;
}

.rd-big:not(:disabled):hover {
  transform: translateY(-4px);
}

.rd-big.is-ban:not(:disabled):hover {
  border-color: #ef4444;
  box-shadow: 0 10px 30px rgba(239, 68, 68, 0.25);
}

.rd-big.is-pick:not(:disabled):hover {
  border-color: #f59e0b;
  box-shadow: 0 10px 30px rgba(245, 158, 11, 0.25);
}

.rd-big:disabled {
  cursor: default;
  opacity: 0.45;
}

.rd-big.chosen {
  opacity: 1;
}

.rd-big.is-ban.chosen {
  border-color: #ef4444;
}

.rd-big.is-pick.chosen {
  border-color: #f59e0b;
  box-shadow: 0 0 26px rgba(245, 158, 11, 0.4);
}

.rd-final {
  text-align: center;
}

.rd-duel {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.rd-fighter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.rd-fighter img {
  width: 180px;
  aspect-ratio: 3 / 4;
  border-radius: 16px;
  object-fit: cover;
  object-position: top;
}

.rd-fighter.is-me img {
  box-shadow:
    0 0 0 3px #3b82f6,
    0 14px 40px rgba(59, 130, 246, 0.3);
}

.rd-fighter.is-foe img {
  box-shadow:
    0 0 0 3px #ef4444,
    0 14px 40px rgba(239, 68, 68, 0.3);
}

.rd-fighter b {
  margin-top: 6px;
  color: #fff;
  font-size: 1.1rem;
}

.rd-fighter small {
  color: #94a3b8;
}

.rd-vs {
  color: #fcd34d;
  font-size: 2rem;
  font-weight: 900;
  font-style: italic;
}

.rd-next {
  margin: 18px 0 14px;
  color: #94a3b8;
}

.rd-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.rd-log {
  max-height: 150px;
  margin: 16px 0 0;
  padding: 10px 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  overflow: auto;
  list-style: none;
  font-size: 13px;
}

.rd-log li {
  padding: 2px 0;
  color: #94a3b8;
}

.rd-log li.me {
  color: #93c5fd;
}

.rd-log li.foe {
  color: #fca5a5;
}

@keyframes rd-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.96);
  }
}

@keyframes rd-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 900px) {
  .rd-board {
    grid-template-columns: 1fr 1fr;
  }

  .rd-center {
    grid-column: 1 / -1;
    order: -1;
  }

  .rd-fighter img {
    width: 130px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rd *,
  .rd-slot,
  .rd-big {
    animation: none !important;
    transition: none !important;
  }
}
</style>
