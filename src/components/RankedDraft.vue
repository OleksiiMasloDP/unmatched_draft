<template>
  <div class="rd">
    <header class="rd-head">
      <div>
        <span class="rd-kicker">
          <RogueIcon name="laurels" metal="gold" size="18px" />
          {{ L.kicker }}
        </span>
        <h1>{{ L.title }}</h1>
        <p class="rd-sub">{{ L.season }}: {{ seasonLabel }}</p>
      </div>
      <ol class="rd-steps">
        <li
          v-for="(step, index) in steps"
          :key="step"
          :class="{ on: stepIndex === index, done: stepIndex > index }"
        >
          <i>{{ index + 1 }}</i><span>{{ L.steps[step] }}</span>
        </li>
      </ol>
    </header>

    <div class="rd-board">
      <aside class="rd-side is-me" :class="{ active: myTurn }">
        <span v-if="myTurn" class="rd-turn">{{ L.turnMine }}</span>
        <div class="rd-who">
          <img :src="me.avatar" alt="" />
          <div>
            <b>{{ me.nick }}</b>
            <small>{{ me.elo }}</small>
          </div>
          <span v-if="draft.rolls[seat]" class="rd-roll"
            ><AppIcon name="rolling-dices" size="18px" />{{
              draft.rolls[seat]
            }}</span
          >
        </div>
        <div v-if="roleOf(seat).length" class="rd-roles">
          <span v-for="role in roleOf(seat)" :key="role">{{ role }}</span>
        </div>
        <div class="rd-slots">
          <div
            v-for="n in 4"
            :key="n"
            class="rd-slot"
            :class="slotClass(draft.heroes[seat][n - 1], seat)"
          >
            <template v-if="draft.heroes[seat][n - 1]">
              <img :src="hero(draft.heroes[seat][n - 1]).image" alt="" />
              <span>{{ hero(draft.heroes[seat][n - 1]).name }}</span>
            </template>
          </div>
        </div>
      </aside>

      <section class="rd-center">
        <p v-if="draftFoul" class="rd-foul">{{ L.foul }}</p>
        <div
          class="rd-banner"
          :class="{
            'turn-me': myTurn && !foeTurn,
            'turn-foe': foeTurn && !myTurn,
          }"
        >
          <div>
            <b>{{ bannerTitle }}</b>
            <span v-if="bannerText">{{ bannerText }}</span>
          </div>
          <div
            v-if="secondsLeft !== null"
            class="rd-timer"
            :class="{ low: secondsLeft <= 10 }"
          >
            <svg viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" class="rd-timer-bg" />
              <circle
                cx="18"
                cy="18"
                r="15"
                class="rd-timer-fg"
                :style="{ strokeDashoffset: 94.25 * (1 - timerShare) }"
              />
            </svg>
            <b>{{ secondsLeft }}</b>
          </div>
        </div>

        <div v-if="draft.phase === 'roll' || replay" class="rd-dice">
          <DiceRoll
            :rolls="diceRolls"
            :roll-key="draft.rollKey"
            :winner="diceWinner"
          />
        </div>

        <template v-else-if="draft.phase === 'draft'">
          <div class="rd-order">
            <span
              v-for="(item, index) in turns"
              :key="index"
              class="rd-pill"
              :class="[
                item.who === seat ? 'is-me' : 'is-foe',
                {
                  on: index === draft.turnIndex,
                  done: index < draft.turnIndex,
                },
              ]"
              >{{ item.count }}</span
            >
          </div>
          <div class="rd-pool">
            <button
              v-for="item in poolList"
              :key="item.id"
              type="button"
              class="rd-hero"
              :class="poolClass(item.id)"
              :disabled="!canPick(item.id)"
              @click="selected = item.id"
            >
              <img :src="item.image" alt="" />
              <span>{{ item.name }}</span>
            </button>
          </div>
        </template>

        <div v-else-if="choicePhase" class="rd-choice">
          <button
            v-for="id in choiceList"
            :key="id"
            type="button"
            class="rd-big"
            :class="[
              isPickPhase ? 'is-pick' : 'is-ban',
              { chosen: (sentId || selected || revealedChoice) === id },
            ]"
            :disabled="Boolean(myChoice) || revealing"
            @click="selected = id"
          >
            <img :src="hero(id).image" alt="" />
            <span>{{ hero(id).name }}</span>
            <em>{{ isPickPhase ? L.pickBtn : L.banBtn }}</em>
          </button>
        </div>

        <div v-else-if="finalStage" class="rd-final">
          <div class="rd-duel">
            <div class="rd-fighter is-me">
              <img :src="hero(draft.final[seat]).image" alt="" />
              <b>{{ hero(draft.final[seat]).name }}</b>
            </div>
            <span class="rd-vs">VS</span>
            <div class="rd-fighter is-foe">
              <img :src="hero(draft.final[foeSeat]).image" alt="" />
              <b>{{ hero(draft.final[foeSeat]).name }}</b>
            </div>
          </div>
          <div v-if="orderStage" class="rd-orderpick">
            <button
              v-for="option in ['first', 'second']"
              :key="option"
              type="button"
              class="rd-order-btn"
              :class="{
                chosen:
                  selected === option ||
                  (draft.start &&
                    (draft.start === seat) === (option === 'first') &&
                    iChooseOrder),
              }"
              :disabled="!iChooseOrder || draft.phase !== 'order'"
              @click="selected = option"
            >
              <AppIcon
                :name="option === 'first' ? 'power-lightning' : 'target-arrows'"
              />
              {{ option === "first" ? L.goFirst : L.goSecond }}
            </button>
          </div>
          <p v-if="draft.start" class="rd-start-note">
            {{ draft.start === seat ? L.startMe : L.startFoe }}
          </p>
        </div>

        <div v-if="canConfirm" class="rd-confirm">
          <img v-if="confirmImage" :src="confirmImage" alt="" />
          <span
            >{{ confirmVerb }} <b>{{ confirmName }}</b>?</span
          >
          <button type="button" class="rd-btn ghost" @click="selected = ''">
            {{ L.cancel }}
          </button>
          <button
            type="button"
            class="rd-btn"
            :class="isBanPhase ? 'is-red' : 'is-gold'"
            @click="confirm"
          >
            {{ L.confirm }}
          </button>
        </div>

        <div
          class="rd-maps"
          :class="{ live: draft.phase === 'map' && iChooseMap }"
        >
          <span class="rd-maps-title"
            >{{ L.maps }}
            <em v-if="draft.phase !== 'roll'">{{
              iChooseMap ? L.mapByMe : fill(L.mapBy, { who: nickOf(mapSeat) })
            }}</em></span
          >
          <div class="rd-maps-list">
            <button
              v-for="item in mapList"
              :key="item.id"
              type="button"
              class="rd-map"
              :class="{
                chosen: draft.map === item.id || selected === item.id,
              }"
              :disabled="!(draft.phase === 'map' && iChooseMap)"
              @click="selected = item.id"
            >
              <img :src="item.image" alt="" />
              <span>{{ item.name }}</span>
            </button>
          </div>
        </div>

        <ul v-if="draft.log.length" class="rd-log">
          <li
            v-for="(line, index) in draft.log"
            :key="index"
            :class="line.seat === seat ? 'me' : 'foe'"
          >
            {{ logLine(line) }}
          </li>
        </ul>
      </section>

      <aside class="rd-side is-foe" :class="{ active: foeTurn }">
        <span v-if="foeTurn" class="rd-turn">{{ L.turnFoe }}</span>
        <div class="rd-who">
          <img :src="foe.avatar" alt="" />
          <div>
            <b>{{ foe.nick }}</b>
            <small>{{ foe.elo }}</small>
          </div>
          <span v-if="draft.rolls[foeSeat]" class="rd-roll"
            ><AppIcon name="rolling-dices" size="18px" />{{
              draft.rolls[foeSeat]
            }}</span
          >
        </div>
        <div v-if="roleOf(foeSeat).length" class="rd-roles">
          <span v-for="role in roleOf(foeSeat)" :key="role">{{ role }}</span>
        </div>
        <div class="rd-slots">
          <div
            v-for="n in 4"
            :key="n"
            class="rd-slot"
            :class="slotClass(draft.heroes[foeSeat][n - 1], foeSeat)"
          >
            <template v-if="draft.heroes[foeSeat][n - 1]">
              <img :src="hero(draft.heroes[foeSeat][n - 1]).image" alt="" />
              <span>{{ hero(draft.heroes[foeSeat][n - 1]).name }}</span>
            </template>
          </div>
        </div>
        <p v-if="foeTurn" class="rd-wait"><i></i>{{ L.thinking }}</p>
        <p v-else-if="foeReady" class="rd-ready">{{ L.foeReady }}</p>
        <slot name="foe-extra" />
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import RogueIcon from "./RogueIcon.vue";
import AppIcon from "./AppIcon.vue";
import DiceRoll from "./DiceRoll.vue";
import { useDraftState } from "../composables/useDraftState";
import {
  act,
  draft,
  draftFoul,
  draftDeadline,
  maps,
  optionsFor,
  pool,
} from "../composables/useRankedDraft";
import {
  CHOICE_SECONDS,
  PICK_SECONDS,
  draftTurns,
} from "../profile/rankedFormat";
import { rankedText } from "../profile/rankedText";
import { profileDict } from "../profile/profileDict";

const props = defineProps({
  seat: { type: String, default: "p1" },
  me: { type: Object, required: true },
  foe: { type: Object, required: true },
});

const { lang } = useDraftState();
const key = computed(() => (lang.value === "ua" ? "ua" : "en"));
const L = computed(() => rankedText[key.value]);
const P = computed(() => profileDict[key.value]);

const foeSeat = computed(() => (props.seat === "p1" ? "p2" : "p1"));
const poolList = computed(() => pool());
const mapList = computed(() => maps());
const byId = computed(
  () => new Map(poolList.value.map((item) => [item.id, item])),
);
const hero = (id) => byId.value.get(id) || { name: "", image: "" };

const seasonLabel = computed(() => {
  const [year, mon] = (draft.season || "").split("-");
  return mon ? `${P.value.rating.months[Number(mon) - 1]} ${year}` : "";
});

const steps = ["roll", "draft", "bans", "pick", "map", "order"];
const stepIndex = computed(() => {
  const phase = draft.phase;
  if (phase === "roll") return 0;
  if (phase === "draft") return 1;
  if (phase.includes("ban")) return 2;
  if (phase.includes("pick")) return 3;
  if (phase.includes("map")) return 4;
  if (phase.includes("order")) return 5;
  return 6;
});

const mapSeat = computed(() => (draft.first === "p1" ? "p2" : "p1"));
const orderSeat = computed(() => draft.first);
const iChooseMap = computed(() => mapSeat.value === props.seat);
const iChooseOrder = computed(() => orderSeat.value === props.seat);
const finalStage = computed(() =>
  ["map", "reveal-map", "order", "reveal-order", "done"].includes(draft.phase),
);
const orderStage = computed(() =>
  ["order", "reveal-order", "done"].includes(draft.phase),
);
const nickOf = (seat) => (seat === props.seat ? props.me.nick : props.foe.nick);
const roleOf = (seat) => {
  if (draft.phase === "roll") return [];
  const out = [];
  if (seat === mapSeat.value) out.push(L.value.roleMap);
  if (seat === orderSeat.value) out.push(L.value.roleOrder);
  return out;
};

const turns = computed(() => draftTurns(draft.first));
const current = computed(() => turns.value[draft.turnIndex] || null);
const choicePhase = computed(() =>
  ["banFoe", "banSelf", "pick"].includes(draft.phase.replace("reveal-", "")),
);
const revealing = computed(() => draft.phase.startsWith("reveal-"));
const basePhase = computed(() => draft.phase.replace("reveal-", ""));
const isPickPhase = computed(() => basePhase.value === "pick");
const isBanPhase = computed(() => basePhase.value.startsWith("ban"));
const revealedChoice = computed(() => {
  if (!revealing.value) return "";
  const phase = basePhase.value;
  if (phase === "banFoe") return draft.bans[props.seat].foe;
  if (phase === "banSelf") return draft.bans[props.seat].self;
  return draft.final[props.seat];
});
const myChoice = computed(() =>
  revealing.value ? "" : draft.choice[props.seat],
);
const myTurn = computed(
  () =>
    (draft.phase === "draft" && current.value?.who === props.seat) ||
    (["banFoe", "banSelf", "pick"].includes(draft.phase) &&
      !draft.choice[props.seat]),
);
const foeTurn = computed(
  () =>
    (draft.phase === "draft" && current.value?.who === foeSeat.value) ||
    (["banFoe", "banSelf", "pick"].includes(draft.phase) &&
      !draft.choice[foeSeat.value]),
);
const foeReady = computed(
  () =>
    ["banFoe", "banSelf", "pick"].includes(draft.phase) &&
    Boolean(draft.choice[foeSeat.value]),
);

const selected = ref("");
const replay = ref(false);
let seenRoll = 0;
let replayTimer = null;
watch(
  () => draft.rollKey,
  (key) => {
    if (!key || key === seenRoll) return;
    seenRoll = key;
    if (draft.phase === "roll") return;
    replay.value = true;
    clearTimeout(replayTimer);
    replayTimer = setTimeout(() => (replay.value = false), 3200);
  },
  { immediate: true },
);
onBeforeUnmount(() => clearTimeout(replayTimer));
const sentId = ref("");
watch(
  () => [draft.phase, draft.turnIndex, draft.turnPicked],
  () => {
    selected.value = "";
    sentId.value = "";
  },
);

const now = ref(Date.now());
const clock = setInterval(() => {
  now.value = Date.now();
}, 250);
onBeforeUnmount(() => clearInterval(clock));

const secondsLeft = computed(() => {
  if (!draftDeadline.value) return null;
  return Math.max(0, Math.ceil((draftDeadline.value - now.value) / 1000));
});
const timerShare = computed(() => {
  const total = draft.phase === "draft" ? PICK_SECONDS : CHOICE_SECONDS;
  return Math.min(1, (secondsLeft.value || 0) / total);
});

const taken = computed(() => new Set([...draft.heroes.p1, ...draft.heroes.p2]));
const canPick = (id) =>
  draft.phase === "draft" &&
  current.value?.who === props.seat &&
  !taken.value.has(id);

const poolClass = (id) => {
  if (draft.heroes[props.seat].includes(id)) return "is-mine";
  if (draft.heroes[foeSeat.value].includes(id)) return "is-theirs";
  if (selected.value === id) return "is-selected";
  return current.value?.who === props.seat ? "is-open" : "is-idle";
};

const slotClass = (id, side) => {
  if (!id) return "is-empty";
  const foe = side === "p1" ? "p2" : "p1";
  return {
    "is-banned": [draft.bans[foe].foe, draft.bans[side].self].includes(id),
    "is-final": draft.final[side] === id,
  };
};

const choiceList = computed(() => {
  if (revealing.value) {
    const phase = basePhase.value;
    if (phase === "banFoe") return [...draft.heroes[foeSeat.value]];
    if (phase === "banSelf")
      return draft.heroes[props.seat].filter(
        (id) => id !== draft.bans[foeSeat.value].foe,
      );
    return draft.heroes[props.seat].filter(
      (id) =>
        id !== draft.bans[foeSeat.value].foe &&
        id !== draft.bans[props.seat].self,
    );
  }
  return optionsFor(props.seat);
});

const canConfirm = computed(() => {
  if (!selected.value) return false;
  if (draft.phase === "draft") return canPick(selected.value);
  if (draft.phase === "map")
    return (
      iChooseMap.value &&
      mapList.value.some((item) => item.id === selected.value)
    );
  if (draft.phase === "order")
    return iChooseOrder.value && ["first", "second"].includes(selected.value);
  return (
    ["banFoe", "banSelf", "pick"].includes(draft.phase) &&
    !draft.choice[props.seat] &&
    optionsFor(props.seat).includes(selected.value)
  );
});

const confirmVerb = computed(() => {
  if (draft.phase === "draft") return L.value.verbPick;
  if (draft.phase === "map") return L.value.verbMap;
  if (draft.phase === "order") return L.value.verbOrder;
  return isBanPhase.value ? L.value.verbBan : L.value.verbFinal;
});
const confirmName = computed(() => {
  if (draft.phase === "map")
    return mapList.value.find((item) => item.id === selected.value)?.name || "";
  if (draft.phase === "order")
    return selected.value === "first" ? L.value.goFirst : L.value.goSecond;
  return hero(selected.value).name;
});
const confirmImage = computed(() => {
  if (draft.phase === "map")
    return (
      mapList.value.find((item) => item.id === selected.value)?.image || ""
    );
  if (draft.phase === "order") return "";
  return hero(selected.value).image;
});

function confirm() {
  const id = selected.value;
  if (!canConfirm.value) return;
  selected.value = "";
  if (draft.phase === "draft") act({ t: "pick", id });
  else if (draft.phase === "map") act({ t: "map", id });
  else if (draft.phase === "order") act({ t: "order", first: id === "first" });
  else {
    sentId.value = id;
    act({ t: "choose", id });
  }
}

const diceRolls = computed(() => ({
  p1: draft.rolls[props.seat],
  p2: draft.rolls[foeSeat.value],
}));
const diceWinner = computed(() =>
  draft.rolls[props.seat] > draft.rolls[foeSeat.value] ? "p1" : "p2",
);

const fill = (text, params) =>
  Object.entries(params).reduce(
    (out, [name, value]) => out.replace(`{${name}}`, value),
    text,
  );

const bannerTitle = computed(() => {
  const T = L.value;
  const phase = basePhase.value;
  if (phase === "roll") return T.steps.roll;
  if (phase === "draft")
    return current.value?.who === props.seat ? T.yourPick : T.foePick;
  if (phase === "banFoe") return T.banFoe;
  if (phase === "banSelf") return T.banSelf;
  if (phase === "pick") return T.pick;
  if (phase === "map")
    return iChooseMap.value
      ? T.mapYours
      : fill(T.mapFoe, { who: props.foe.nick });
  if (phase === "order")
    return iChooseOrder.value
      ? T.orderYours
      : fill(T.orderFoe, { who: props.foe.nick });
  return T.done;
});

const bannerText = computed(() => {
  const T = L.value;
  if (draft.phase === "roll")
    return draft.first === props.seat ? T.firstMe : T.firstFoe;
  if (draft.phase === "draft" && current.value) {
    const left = current.value.count - draft.turnPicked;
    return current.value.who === props.seat
      ? fill(T.pickN, { n: left })
      : T.thinking;
  }
  if (revealing.value) return T.reveal;
  if (["banFoe", "banSelf", "pick"].includes(draft.phase))
    return draft.choice[props.seat]
      ? T.waitFoe
      : isPickPhase.value
        ? T.pickHint
        : T.banHint;
  if (draft.phase === "map") return iChooseMap.value ? T.mapHint : T.thinking;
  if (draft.phase === "order")
    return iChooseOrder.value ? T.orderHint : T.thinking;
  return "";
});

const logLine = (line) =>
  fill(L.value.log[line.kind], {
    who: line.seat === props.seat ? props.me.nick : props.foe.nick,
    hero: hero(line.id).name,
    map: mapList.value.find((item) => item.id === line.id)?.name || "",
  });
</script>

<style scoped>
.rd {
  margin: 0 0 20px;
  padding: 18px;
  border-radius: 20px;
  color: #e2e8f0;
  background:
    radial-gradient(
      900px 320px at 50% -80px,
      rgba(245, 158, 11, 0.2),
      transparent
    ),
    #0b0f19;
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
  flex: none;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  font-weight: 800;
}

.rd-who > div {
  flex: 1;
  min-width: 0;
}

.rd-who > div b {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.rd-turn {
  display: block;
  margin: -2px 0 10px;
  padding: 6px 10px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 900;
  letter-spacing: 0.06em;
  text-align: center;
  text-transform: uppercase;
  color: #fff;
  animation: rd-turn-pulse 1.4s ease-in-out infinite;
}

.is-me .rd-turn {
  background: #2563eb;
}

.is-foe .rd-turn {
  background: #dc2626;
}

@keyframes rd-turn-pulse {
  50% {
    opacity: 0.65;
  }
}

.rd-banner.turn-me,
.rd-banner.turn-foe {
  padding: 10px 14px;
  border-radius: 14px;
}

.rd-banner.turn-me {
  background: rgba(37, 99, 235, 0.18);
  box-shadow: inset 4px 0 0 #3b82f6;
}

.rd-banner.turn-foe {
  background: rgba(220, 38, 38, 0.16);
  box-shadow: inset 4px 0 0 #ef4444;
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
  }

  .rd-side {
    order: -1;
  }

  .rd-fighter img {
    width: 130px;
  }
}

@media (max-width: 640px) {
  .rd {
    margin: 0 -6px 16px;
    padding: 12px 10px;
    border-radius: 14px;
  }

  .rd-head {
    gap: 10px;
    margin-bottom: 12px;
  }

  .rd-head h1 {
    font-size: 1.45rem;
  }

  .rd-steps {
    flex-wrap: nowrap;
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .rd-steps li {
    flex: none;
    padding: 4px 6px;
    font-size: 12px;
  }

  .rd-steps li:not(.on) span {
    display: none;
  }

  .rd-board {
    gap: 8px;
  }

  .rd-side {
    padding: 8px;
    border-radius: 14px;
  }

  .rd-who {
    gap: 6px;
    margin-bottom: 6px;
  }

  .rd-who img {
    width: 30px;
    height: 30px;
  }

  .rd-who b {
    max-width: 80px;
    overflow: hidden;
    font-size: 13px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .rd-who small {
    font-size: 11px;
  }

  .rd-roll {
    font-size: 12px;
  }

  .rd-roles {
    margin: 0 0 6px;
  }

  .rd-roles span {
    font-size: 10px;
  }

  .rd-slots {
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
  }

  .rd-slot {
    height: auto;
    aspect-ratio: 1;
    padding: 2px;
    border-radius: 8px;
  }

  .rd-slot img {
    width: 100%;
    height: 100%;
    border-radius: 6px;
  }

  .rd-slot span {
    display: none;
  }

  .rd-wait,
  .rd-ready {
    margin-top: 6px;
    font-size: 11px;
  }

  .rd-center {
    padding: 10px;
  }

  .rd-banner {
    flex-wrap: nowrap;
    align-items: flex-start;
  }

  .rd-banner > div:first-child {
    min-width: 0;
  }

  .rd-banner b {
    font-size: 1.05rem;
  }

  .rd-banner span {
    font-size: 12px;
  }

  .rd-timer {
    width: 40px;
    height: 40px;
  }

  .rd-pool {
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
  }

  .rd-hero {
    border-radius: 9px;
  }

  .rd-hero span {
    padding: 3px 2px 4px;
    font-size: 10px;
  }

  .rd-choice {
    gap: 8px;
  }

  .rd-big {
    width: calc(50% - 4px);
  }

  .rd-big span {
    font-size: 13px;
  }

  .rd-duel {
    gap: 10px;
  }

  .rd-fighter img {
    width: 110px;
  }

  .rd-vs {
    font-size: 1.4rem;
  }

  .rd-orderpick {
    flex-direction: column;
    align-items: stretch;
  }

  .rd-confirm {
    flex-wrap: wrap;
  }

  .rd-confirm span {
    flex-basis: calc(100% - 50px);
  }

  .rd-confirm .rd-btn {
    flex: 1;
    padding: 10px;
  }

  .rd-log {
    max-height: 110px;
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

.rd-banner {
  justify-content: space-between;
}

.rd-banner > div:first-child {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
}

.rd-timer {
  position: relative;
  flex: none;
  width: 46px;
  height: 46px;
}

.rd-timer svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.rd-timer circle {
  fill: none;
  stroke-width: 3.5;
}

.rd-timer-bg {
  stroke: rgba(255, 255, 255, 0.1);
}

.rd-timer-fg {
  stroke: #f59e0b;
  stroke-linecap: round;
  stroke-dasharray: 94.25;
  transition: stroke-dashoffset 0.25s linear;
}

.rd-timer b {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #fde68a;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

.rd-timer.low .rd-timer-fg {
  stroke: #ef4444;
}

.rd-timer.low b {
  color: #fca5a5;
  animation: rd-pulse 1s ease-in-out infinite;
}

.rd-hero.is-selected {
  border-color: #f59e0b;
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.35);
}

.rd-confirm {
  position: sticky;
  bottom: 12px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(245, 158, 11, 0.5);
  background: rgba(20, 16, 8, 0.95);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  animation: rd-in 0.25s ease-out;
}

.rd-confirm img {
  width: 40px;
  height: 40px;
  border-radius: 9px;
  object-fit: cover;
  object-position: top;
}

.rd-confirm span {
  flex: 1;
  min-width: 0;
}

.rd-confirm b {
  color: #fff;
}

.rd-btn.ghost {
  background: rgba(255, 255, 255, 0.08);
}

.rd-btn.is-red {
  background: linear-gradient(135deg, #991b1b, #ef4444);
}

.rd-ready {
  margin: 12px 0 0;
  color: #4ade80;
  font-size: 13px;
  font-weight: 700;
}

.rd-maps {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.rd-foul {
  margin: 0 0 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.5);
  color: #fecaca;
  font-weight: 700;
}

.rd-roles {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: -4px 0 10px;
}

.rd-roles span {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.16);
  color: #fde68a;
  font-size: 11px;
  font-weight: 800;
}

.rd-maps-title em {
  margin-left: 6px;
  color: #fde68a;
  font-style: normal;
  letter-spacing: 0;
  text-transform: none;
}

.rd-orderpick {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 16px;
}

.rd-order-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border: 2px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  background: #182038;
  color: #fff;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
}

.rd-order-btn:not(:disabled):hover,
.rd-order-btn.chosen {
  border-color: #f59e0b;
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.3);
}

.rd-order-btn:disabled:not(.chosen) {
  opacity: 0.5;
  cursor: default;
}

.rd-start-note {
  margin: 12px 0 0;
  color: #fde68a;
  font-weight: 700;
}

.rd-maps-title {
  display: block;
  margin-bottom: 8px;
  color: #64748b;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.rd-maps-list {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
}

.rd-map {
  position: relative;
  padding: 0;
  border: 0;
  background: none;
  color: #fff;
  font: inherit;
  text-align: left;
  border-radius: 10px;
  overflow: hidden;
  opacity: 0.45;
  filter: grayscale(0.6);
  transition:
    opacity 0.3s,
    filter 0.3s,
    transform 0.3s,
    box-shadow 0.3s;
}

.rd-map img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.rd-map span {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 10px 6px 4px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rd-maps.live .rd-map {
  opacity: 0.85;
  filter: none;
  cursor: pointer;
}

.rd-maps.live .rd-map:hover {
  transform: translateY(-3px);
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.6);
}

.rd-map.chosen {
  opacity: 1 !important;
  filter: none;
  transform: scale(1.06);
  box-shadow:
    0 0 0 2px #f59e0b,
    0 10px 30px rgba(245, 158, 11, 0.4);
}

@keyframes rd-pulse {
  50% {
    opacity: 0.5;
  }
}

@media (max-width: 700px) {
  .rd-maps-list {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
