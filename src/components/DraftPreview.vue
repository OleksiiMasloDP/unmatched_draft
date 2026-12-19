<template>
  <router-link :to="{ name: 'main' }" class="dp" :aria-label="L.cta">
    <span class="dp-glow" aria-hidden="true"></span>
    <div class="dp-window" aria-hidden="true">
      <div class="dp-bar">
        <i></i><i></i><i></i>
        <span>UNMATCHED <b>DRAFT</b></span>
      </div>

      <div class="dp-page">
        <div class="dp-turn" :class="finished ? 'is-done' : 'is-' + side">
          <i v-if="marks" class="dp-mark">1</i>
          {{ turnText }}
        </div>

        <div class="dp-cols">
          <div
            v-for="team in teams"
            :key="team.side"
            class="dp-team"
            :class="'is-' + team.side"
          >
            <div class="dp-team-name">{{ team.title }}</div>
            <div class="dp-bans">
              <i v-if="marks && team.side === 'player'" class="dp-mark">2</i>
              <span v-for="hero in team.bans" :key="hero.id">
                {{ hero.name }}
              </span>
            </div>
            <div v-for="n in 2" :key="n" class="dp-pick">
              <i
                v-if="marks && n === 1 && team.side === 'opponent'"
                class="dp-mark"
                >4</i
              >
              <Transition name="dp-drop">
                <div
                  v-if="team.picks[n - 1]"
                  :key="team.picks[n - 1].id"
                  class="dp-pick-in"
                >
                  <img :src="team.picks[n - 1].image" alt="" />
                  <b>{{ team.picks[n - 1].name }}</b>
                </div>
              </Transition>
            </div>
          </div>

          <div class="dp-pool">
            <div v-for="(card, i) in cards" :key="i" class="dp-cell">
              <Transition name="dp-fade">
                <div
                  :key="card.id"
                  class="dp-card"
                  :class="[{ 'is-aim': card.id === aimId }, 'is-' + side]"
                >
                  <div class="dp-art">
                    <img :src="card.image" alt="" />
                    <i v-if="marks && i === 0" class="dp-mark is-near">3</i>
                    <span class="dp-badge" :class="card.tone">
                      {{ card.score }}%
                    </span>
                  </div>
                  <b>{{ card.name }}</b>
                  <div class="dp-lines">
                    <span v-for="foe in card.foes" :key="foe.name">
                      <em>vs {{ foe.name }}</em>
                      <i :class="foe.tone">{{ foe.wr }}%</i>
                    </span>
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </div>
    </div>
    <span class="dp-cta">{{ L.cta }} →</span>
  </router-link>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useDraftState } from "../composables/useDraftState";

const props = defineProps({
  still: { type: Boolean, default: false },
  marks: { type: Boolean, default: false },
});

const ORDER = ["player", "opponent", "opponent", "player"];
const VISIBLE = 6;
const ROUND_TICKS = ORDER.length * 2 + 3;
const TICK_MS = 1300;

const { lang, t, characters, getWinrate } = useDraftState();

const dict = {
  en: { cta: "Open the draft simulator", done: "Lineups are ready" },
  ua: { cta: "Відкрити драфт-симулятор", done: "Склади готові" },
};
const L = computed(() => dict[lang.value] || dict.en);

const tick = ref(0);
const round = computed(() => Math.floor(tick.value / ROUND_TICKS));
const step = computed(() => tick.value % ROUND_TICKS);
const picksDone = computed(() =>
  Math.min(ORDER.length, Math.floor(step.value / 2)),
);
const finished = computed(() => picksDone.value === ORDER.length);
const side = computed(() => ORDER[picksDone.value] || "player");

const roster = computed(() => {
  const top = characters.value
    .filter((hero) => hero.image)
    .sort((a, b) => b.elo - a.elo)
    .slice(0, 48);
  if (top.length < 16) return [];
  return Array.from(
    { length: 16 },
    (_, i) => top[(i * 5 + round.value * 7) % top.length],
  ).filter((hero, i, list) => list.indexOf(hero) === i);
});

const bans = computed(() => roster.value.slice(0, 6));

const script = computed(() => {
  const rest = roster.value.slice(6);
  const steps = [];
  for (let i = 0; i <= ORDER.length; i += 1) {
    const visible = rest.slice(0, VISIBLE);
    const next = i < ORDER.length ? visible[(i * 2 + 1) % VISIBLE] : null;
    steps.push({ visible, next });
    if (next) {
      const at = rest.indexOf(next);
      const spare = rest.splice(VISIBLE, 1);
      rest.splice(at, 1, ...spare);
    }
  }
  return steps;
});

const picksOf = (who) =>
  script.value
    .slice(0, picksDone.value)
    .filter((_, i) => ORDER[i] === who)
    .map((item) => item.next)
    .filter(Boolean);

const teams = computed(() => [
  {
    side: "player",
    title: t("teamYou"),
    bans: bans.value.filter((_, i) => i % 2 === 0),
    picks: picksOf("player"),
  },
  {
    side: "opponent",
    title: t("teamOpponent"),
    bans: bans.value.filter((_, i) => i % 2 === 1),
    picks: picksOf("opponent"),
  },
]);

const toneOf = (wr) => (wr >= 58 ? "is-win" : wr <= 42 ? "is-lose" : "is-even");

const ratesAgainst = (hero, list) =>
  list
    .filter((foe) => foe.id !== hero.id)
    .map((foe) => ({ name: foe.name, wr: getWinrate(hero.name, foe.name) }))
    .filter((foe) => foe.wr !== null && foe.wr !== undefined)
    .map((foe) => ({
      name: foe.name,
      wr: Math.round(foe.wr),
      tone: toneOf(foe.wr),
    }));

const averageOf = (list) =>
  list.length
    ? Math.round(list.reduce((sum, foe) => sum + foe.wr, 0) / list.length)
    : 50;

const cards = computed(() => {
  const foes = picksOf(side.value === "player" ? "opponent" : "player");
  return script.value[picksDone.value].visible.map((hero) => {
    const direct = ratesAgainst(hero, foes);
    const score = averageOf(
      direct.length ? direct : ratesAgainst(hero, characters.value),
    );
    return {
      id: hero.id,
      name: hero.name,
      image: hero.image,
      score,
      tone: toneOf(score),
      foes: direct,
    };
  });
});

const aimId = computed(() => {
  const next = script.value[picksDone.value].next;
  return next && step.value % 2 === 1 ? next.id : null;
});

const turnText = computed(() => {
  if (finished.value) return L.value.done;
  return side.value === "player" ? t("turnPlayerPick") : t("turnOpponentPick");
});

let timer = null;

onMounted(() => {
  if (
    props.still ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ) {
    tick.value = 5;
    return;
  }
  timer = setInterval(() => {
    if (!document.hidden) tick.value += 1;
  }, TICK_MS);
});

onBeforeUnmount(() => clearInterval(timer));
</script>

<style scoped>
.dp {
  --blue: var(--color-player, #4f7cff);
  --red: var(--color-opponent, #ff4f6d);
  position: relative;
  display: block;
  max-width: 940px;
  margin: 0 auto;
  color: var(--text-main, #f8fafc);
  text-decoration: none;
}
.dp-glow {
  position: absolute;
  inset: 6% -4% 4%;
  background:
    radial-gradient(
      ellipse at 12% 50%,
      rgba(var(--color-player-rgb, 79, 124, 255), 0.42),
      transparent 55%
    ),
    radial-gradient(
      ellipse at 88% 50%,
      rgba(var(--color-opponent-rgb, 255, 79, 109), 0.36),
      transparent 55%
    );
  filter: blur(36px);
  pointer-events: none;
}
.dp-window {
  position: relative;
  height: 560px;
  overflow: hidden;
  background: linear-gradient(180deg, #1c2638, #0b0f19);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 20px;
  box-shadow: 0 36px 80px rgba(0, 0, 0, 0.55);
  transition: border-color 0.3s ease;
}
.dp-window::after {
  content: "";
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 100px;
  background: linear-gradient(transparent, rgba(9, 13, 23, 0.96) 85%);
}
.dp:hover .dp-window,
.dp:focus-visible .dp-window {
  border-color: rgba(var(--color-player-rgb, 79, 124, 255), 0.75);
}
.dp-bar {
  display: flex;
  gap: 7px;
  align-items: center;
  padding: 11px 16px;
  background: rgba(8, 12, 22, 0.7);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.dp-bar i {
  width: 10px;
  height: 10px;
  background: #ff5f57;
  border-radius: 50%;
}
.dp-bar i:nth-child(2) {
  background: #febc2e;
}
.dp-bar i:nth-child(3) {
  background: #28c840;
}
.dp-bar span {
  margin-left: 10px;
  font-size: 0.78rem;
  font-weight: 800;
}
.dp-bar b {
  color: transparent;
  background: linear-gradient(90deg, var(--blue), var(--red));
  -webkit-background-clip: text;
  background-clip: text;
}
.dp-page {
  padding: 16px 18px;
}
.dp-turn {
  position: relative;
  padding: 9px;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-align: center;
  text-transform: uppercase;
  white-space: nowrap;
  border-radius: 10px;
  transition: background 0.4s ease;
}
.dp-turn.is-player {
  background: var(--blue);
}
.dp-turn.is-opponent {
  background: var(--red);
}
.dp-turn.is-done {
  background: #0f9f6e;
}
.dp-mark {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  font-size: 0.85rem;
  font-style: normal;
  font-weight: 800;
  letter-spacing: 0;
  color: #1a1204;
  background: var(--color-warning, #facc15);
  border-radius: 50%;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.5);
}
.dp-mark.is-near {
  right: auto;
  left: 60px;
}
.dp-cols {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr) 128px;
  gap: 18px;
  margin-top: 16px;
}
.dp-team {
  display: grid;
  grid-row: 1;
  gap: 8px;
  align-content: start;
  min-width: 0;
}
.dp-team.is-player {
  --team: var(--blue);
  --team-rgb: var(--color-player-rgb, 79, 124, 255);
  grid-column: 1;
}
.dp-team.is-opponent {
  --team: var(--red);
  --team-rgb: var(--color-opponent-rgb, 255, 79, 109);
  grid-column: 3;
}
.dp-team-name {
  padding: 8px 4px;
  overflow: hidden;
  font-size: 0.78rem;
  font-weight: 800;
  text-align: center;
  text-overflow: ellipsis;
  text-transform: uppercase;
  background: var(--team);
  border-radius: 9px;
}
.dp-bans {
  position: relative;
  display: grid;
  gap: 5px;
}
.dp-bans span {
  padding: 4px 6px;
  overflow: hidden;
  font-size: 0.68rem;
  font-weight: 700;
  text-align: center;
  text-decoration: line-through;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: rgba(var(--team-rgb), 0.14);
  border: 1px solid rgba(var(--team-rgb), 0.5);
  border-radius: 7px;
}
.dp-pick {
  position: relative;
  height: 108px;
  overflow: hidden;
  border: 1.5px dashed rgba(var(--team-rgb), 0.45);
  border-radius: 12px;
}
.dp-pick-in,
.dp-pick-in img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.dp-pick-in img {
  object-fit: cover;
  object-position: top;
}
.dp-pick-in b {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 18px 6px 6px;
  overflow: hidden;
  font-size: 0.72rem;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
}
.dp-pool {
  display: grid;
  grid-row: 1;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-column: 2;
  gap: 12px;
  align-content: start;
}
.dp-cell {
  display: grid;
  min-width: 0;
}
.dp-card {
  grid-area: 1 / 1;
  min-width: 0;
  overflow: hidden;
  background: #080c16;
  border: 1.5px solid rgba(255, 255, 255, 0.13);
  border-radius: 12px;
  transition:
    transform 0.3s ease,
    border-color 0.3s ease,
    box-shadow 0.3s ease;
}
.dp-card.is-aim {
  transform: translateY(-4px);
}
.dp-card.is-aim.is-player {
  border-color: var(--blue);
  box-shadow: 0 0 22px rgba(var(--color-player-rgb, 79, 124, 255), 0.6);
}
.dp-card.is-aim.is-opponent {
  border-color: var(--red);
  box-shadow: 0 0 22px rgba(var(--color-opponent-rgb, 255, 79, 109), 0.6);
}
.dp-art {
  position: relative;
}
.dp-art img {
  display: block;
  width: 100%;
  height: 124px;
  object-fit: cover;
  object-position: top;
}
.dp-badge {
  position: absolute;
  top: 7px;
  left: 7px;
  padding: 2px 7px;
  font-size: 0.72rem;
  font-weight: 800;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid currentColor;
  border-radius: 7px;
}
.is-win {
  color: #3ddc84;
}
.is-even {
  color: #facc15;
}
.is-lose {
  color: #ff6b6b;
}
.dp-card > b {
  display: block;
  padding: 7px 9px 4px;
  overflow: hidden;
  font-size: 0.8rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dp-lines {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2px;
  align-content: start;
  height: 42px;
  padding: 0 9px;
}
.dp-lines span {
  display: flex;
  gap: 6px;
  justify-content: space-between;
  font-size: 0.68rem;
}
.dp-lines em {
  min-width: 0;
  overflow: hidden;
  font-style: normal;
  color: var(--text-muted, #cbd5e1);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dp-lines i {
  font-style: normal;
  font-weight: 800;
}
.dp-cta {
  position: absolute;
  bottom: 22px;
  left: 50%;
  padding: 11px 24px;
  font-size: 0.92rem;
  font-weight: 800;
  color: #fff;
  white-space: nowrap;
  background: var(--blue);
  border-radius: 999px;
  box-shadow: 0 10px 30px rgba(var(--color-player-rgb, 79, 124, 255), 0.5);
  transform: translateX(-50%);
  transition: transform 0.25s ease;
}
.dp:hover .dp-cta,
.dp:focus-visible .dp-cta {
  transform: translateX(-50%) translateY(-3px);
}
.dp:focus-visible {
  outline: none;
}
.dp:focus-visible .dp-cta {
  outline: 3px solid #fff;
  outline-offset: 3px;
}

.dp-drop-enter-active {
  transition:
    transform 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.2),
    opacity 0.3s ease;
}
.dp-drop-enter-from {
  opacity: 0;
  transform: scale(1.25);
}
.dp-drop-leave-active,
.dp-fade-enter-active,
.dp-fade-leave-active {
  transition: opacity 0.4s ease;
}
.dp-drop-leave-to,
.dp-fade-enter-from,
.dp-fade-leave-to {
  opacity: 0;
}

@media (max-width: 720px) {
  .dp-window {
    height: 440px;
  }
  .dp-page {
    padding: 10px;
  }
  .dp-turn {
    font-size: 0.6rem;
    letter-spacing: 0.04em;
  }
  .dp-cols {
    grid-template-columns: 70px minmax(0, 1fr) 70px;
    gap: 8px;
    margin-top: 10px;
  }
  .dp-team-name {
    padding: 6px 2px;
    font-size: 0.56rem;
  }
  .dp-bans span {
    padding: 3px 4px;
    font-size: 0.56rem;
  }
  .dp-pick {
    height: 84px;
  }
  .dp-pick-in b {
    font-size: 0.6rem;
  }
  .dp-pool {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .dp-art img {
    height: 78px;
  }
  .dp-badge {
    top: 4px;
    left: 4px;
    padding: 1px 5px;
    font-size: 0.62rem;
  }
  .dp-card > b {
    padding: 5px 6px 2px;
    font-size: 0.68rem;
  }
  .dp-lines {
    height: 34px;
    padding: 0 6px;
  }
  .dp-lines span {
    font-size: 0.58rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dp-window,
  .dp-card,
  .dp-cta {
    transition: none;
  }
}
</style>
