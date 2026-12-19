<template>
  <router-link :to="{ name: 'main' }" class="dp" :aria-label="L.cta">
    <span class="dp-glow" aria-hidden="true"></span>
    <div class="dp-window" aria-hidden="true">
      <div class="dp-bar">
        <i></i><i></i><i></i>
        <span>UNMATCHED <b>DRAFT</b></span>
      </div>

      <div class="dp-page">
        <div class="dp-turn">
          <i class="dp-mark">1</i>
          {{ t("turnPlayerPick") }}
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
              <i v-if="team.side === 'player'" class="dp-mark is-out">3</i>
              <span v-for="hero in team.bans" :key="hero.id">
                {{ hero.name }}
              </span>
            </div>
            <div v-for="n in 2" :key="n" class="dp-pick">
              <i v-if="n === 1 && team.side === 'opponent'" class="dp-mark">
                4
              </i>
              <template v-if="team.picks[n - 1]">
                <img :src="team.picks[n - 1].image" alt="" />
                <b>{{ team.picks[n - 1].name }}</b>
              </template>
            </div>
          </div>

          <div class="dp-pool">
            <div
              v-for="(card, i) in cards"
              :key="card.hero.id"
              class="dp-card"
              :class="{ 'is-threat': card.threat }"
            >
              <div class="dp-art">
                <img :src="card.hero.image" alt="" />
                <span class="dp-badge" :class="getPercentClass(card.score)">
                  {{ card.score }}%
                </span>
                <i v-if="i === 0" class="dp-mark is-near">2</i>
                <span v-if="card.threat" class="dp-threat">
                  <AppIcon name="hazard-sign" />
                  <em>{{ t("ghostThreat") }}</em>
                </span>
              </div>
              <b>{{ card.hero.name }}</b>
              <div class="dp-lines">
                <span v-if="card.threat" class="is-danger">
                  <em>vs {{ mine.name }}</em>
                  <i>{{ card.danger }}%</i>
                </span>
                <span v-for="rate in card.rates" :key="rate.name">
                  <em>vs {{ rate.name }}</em>
                  <i>{{ rate.wr }}%</i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <span class="dp-cta">{{ L.cta }} →</span>
  </router-link>
</template>

<script setup>
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import AppIcon from "./AppIcon.vue";

const MINE = "Doctor Strange";
const FOES = ["Sun Wukong", "Luke Cage"];
const BANS = 6;
const VISIBLE = 6;
const THREAT_FROM = 53;

const { lang, t, characters, getWinrate, getPickPercent, getPercentClass } =
  useDraftState();

const dict = {
  en: { cta: "Open the draft simulator" },
  ua: { cta: "Відкрити драфт-симулятор" },
};
const L = computed(() => dict[lang.value] || dict.en);

const heroes = computed(() => characters.value.filter((hero) => hero.image));
const byName = (name) => heroes.value.find((hero) => hero.name === name);

const mine = computed(() => byName(MINE));
const foes = computed(() => FOES.map(byName).filter(Boolean));
const picked = computed(() => [mine.value, ...foes.value].filter(Boolean));
const bans = computed(() =>
  heroes.value
    .filter((hero) => !picked.value.includes(hero))
    .sort((a, b) => b.elo - a.elo)
    .slice(0, BANS),
);

const teams = computed(() => [
  {
    side: "player",
    title: t("teamYou"),
    bans: bans.value.filter((_, i) => i % 2 === 0),
    picks: mine.value ? [mine.value] : [],
  },
  {
    side: "opponent",
    title: t("teamOpponent"),
    bans: bans.value.filter((_, i) => i % 2 === 1),
    picks: foes.value,
  },
]);

const cards = computed(() =>
  heroes.value
    .filter(
      (hero) => !picked.value.includes(hero) && !bans.value.includes(hero),
    )
    .map((hero) => ({ hero, score: getPickPercent(hero, foes.value) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, VISIBLE)
    .map(({ hero, score }) => {
      const danger = mine.value ? getWinrate(hero.name, mine.value.name) : null;
      return {
        hero,
        score,
        danger,
        threat: danger !== null && danger >= THREAT_FROM,
        rates: foes.value
          .map((foe) => ({
            name: foe.name,
            wr: getWinrate(hero.name, foe.name),
          }))
          .filter((rate) => rate.wr !== null),
      };
    }),
);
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
  background: var(--blue);
}
.dp-mark {
  position: absolute;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  font-size: 1.15rem;
  font-style: normal;
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0;
  color: #1a1204;
  background: #ffd60a;
  border: 3px solid #fff;
  border-radius: 50%;
  box-shadow:
    0 0 0 5px rgba(255, 214, 10, 0.35),
    0 0 22px rgba(255, 214, 10, 0.75),
    0 4px 12px rgba(0, 0, 0, 0.6);
}
.dp-turn .dp-mark {
  top: 50%;
  right: 12px;
  transform: translateY(-50%);
}
.dp-mark.is-near {
  top: 8px;
  left: 60px;
}
.dp-mark.is-out {
  top: -14px;
  right: -16px;
}
.dp-pick .dp-mark {
  top: -12px;
  left: -16px;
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
  border: 1.5px dashed rgba(var(--team-rgb), 0.45);
  border-radius: 12px;
}
.dp-pick img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  border-radius: 10px;
}
.dp-pick b {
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
  border-radius: 0 0 10px 10px;
}
.dp-pool {
  display: grid;
  grid-row: 1;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-column: 2;
  gap: 12px;
  align-content: start;
}
.dp-card {
  min-width: 0;
  overflow: hidden;
  background: #080c16;
  border: 1.5px solid rgba(255, 255, 255, 0.13);
  border-radius: 12px;
}
.dp-card.is-threat {
  border-color: rgba(var(--color-opponent-rgb, 255, 79, 109), 0.65);
  box-shadow: 0 0 12px rgba(var(--color-opponent-rgb, 255, 79, 109), 0.25);
}
.dp-art {
  position: relative;
}
.dp-art img {
  display: block;
  width: 100%;
  height: 112px;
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
.dp-badge.green {
  color: #3ddc84;
}
.dp-badge.yellow {
  color: #facc15;
}
.dp-badge.red {
  color: #ff6b6b;
}
.dp-threat {
  position: absolute;
  top: 7px;
  right: 7px;
  display: flex;
  gap: 4px;
  align-items: center;
  padding: 2px 7px;
  font-size: 0.7rem;
  font-weight: 800;
  background: #ef4444;
  border-radius: 6px;
}
.dp-threat em {
  font-style: normal;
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
  height: 62px;
  padding: 0 9px;
}
.dp-lines span {
  display: flex;
  gap: 6px;
  justify-content: space-between;
  font-size: 0.68rem;
}
.dp-lines .is-danger i {
  color: #ff6b6b;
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

@media (max-width: 720px) {
  .dp-window {
    height: auto;
  }
  .dp-window::after {
    display: none;
  }
  .dp-page {
    padding: 12px 10px 14px;
  }
  .dp-turn {
    padding: 11px 44px;
    font-size: 0.74rem;
    letter-spacing: 0.04em;
    white-space: normal;
  }
  .dp-cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 10px;
    margin-top: 12px;
  }
  .dp-pool {
    grid-row: 1;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-column: 1 / -1;
    gap: 10px;
  }
  .dp-team {
    grid-row: 2;
  }
  .dp-team.is-opponent {
    grid-column: 2;
  }
  .dp-card:nth-child(n + 5) {
    display: none;
  }
  .dp-art img {
    height: 116px;
  }
  .dp-card > b {
    padding: 8px 8px 4px;
    font-size: 0.78rem;
    line-height: 1.25;
    white-space: normal;
  }
  .dp-lines {
    gap: 3px;
    height: auto;
    padding: 0 8px 9px;
  }
  .dp-lines span {
    font-size: 0.72rem;
  }
  .dp-bans span {
    font-size: 0.74rem;
  }
  .dp-pick {
    display: flex;
    gap: 8px;
    align-items: center;
    height: 52px;
    padding: 4px;
  }
  .dp-pick img {
    flex: none;
    width: 42px;
    border-radius: 8px;
  }
  .dp-pick b {
    position: static;
    padding: 0;
    overflow: visible;
    font-size: 0.76rem;
    line-height: 1.2;
    text-align: left;
    white-space: normal;
    background: none;
    border-radius: 0;
  }
  .dp-mark {
    width: 30px;
    height: 30px;
    font-size: 1rem;
    border-width: 2px;
    box-shadow:
      0 0 0 3px rgba(255, 214, 10, 0.35),
      0 0 14px rgba(255, 214, 10, 0.75);
  }
  .dp-turn .dp-mark {
    right: 8px;
  }
  .dp-mark.is-near {
    top: 36px;
    left: 8px;
  }
  .dp-mark.is-out {
    top: -13px;
    right: -10px;
  }
  .dp-pick .dp-mark {
    top: -14px;
    right: -6px;
    left: auto;
  }
  .dp-cta {
    position: relative;
    bottom: auto;
    left: auto;
    display: block;
    width: fit-content;
    margin: 16px auto 0;
    transform: none;
  }
  .dp:hover .dp-cta,
  .dp:focus-visible .dp-cta {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dp-window,
  .dp-cta {
    transition: none;
  }
}
</style>
