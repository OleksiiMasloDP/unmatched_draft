<template>
  <div class="pl">
    <div class="pl-wrap container">
      <h1 class="page-main-title">{{ L.title }}</h1>
      <p class="page-subtitle">{{ L.sub }}</p>

      <div class="pl-match">
        <button type="button" class="pl-main is-ranked" @click="playRanked">
          <div class="pl-main-art pl-art-ranked">
            <img
              v-for="(src, i) in rankedDuel"
              :key="src"
              :src="src"
              alt=""
              class="pl-duel"
              :class="'is-' + i"
            />
            <span class="pl-gold"></span>
            <span class="pl-emblem">
              <RogueIcon name="laurels" metal="gold" size="44px" />
            </span>
            <span v-if="user" class="pl-elo">
              <template v-if="calibrated">{{ rating.r }} Elo</template>
              <template v-else
                >{{ L.calibration }} {{ rating.cal || 0 }}/10</template
              >
            </span>
          </div>
          <div class="pl-main-body">
            <span class="pl-kicker">
              <RogueIcon name="laurels" metal="gold" size="18px" />
              {{ L.rankedKicker }}
            </span>
            <h2>{{ L.rankedTitle }}</h2>
            <p>{{ L.rankedText }}</p>
            <ul class="pl-tags">
              <li v-for="tag in L.rankedTags" :key="tag">{{ tag }}</li>
            </ul>
            <span class="pl-btn is-gold"
              >{{ user ? L.playRanked : L.signupRanked }} →</span
            >
          </div>
        </button>

        <button type="button" class="pl-main is-training" @click="playTraining">
          <div class="pl-main-art">
            <img
              v-for="(src, i) in duel"
              :key="src"
              :src="src"
              alt=""
              class="pl-duel"
              :class="'is-' + i"
            />
            <span class="pl-vs">VS</span>
          </div>
          <div class="pl-main-body">
            <span class="pl-kicker is-silver">
              <RogueIcon name="crossedSwords" metal="silver" size="18px" />
              {{ L.gameKicker }}
            </span>
            <h2>{{ L.gameTitle }}</h2>
            <p>{{ L.gameText }}</p>
            <ul class="pl-tags">
              <li v-for="tag in L.gameTags" :key="tag">{{ tag }}</li>
            </ul>
            <span class="pl-btn">{{ L.play }} →</span>
          </div>
        </button>
      </div>

      <div v-if="user && bpServer" class="pl-bp">
        <router-link :to="{ name: 'battlepass' }" class="pl-bp-main">
          <RogueIcon name="laurels" metal="gold" size="30px" />
          <span class="pl-bp-text">
            <b>{{ L.bpTitle }}</b>
            <small>{{ L.bpText }}</small>
          </span>
          <span class="pl-btn is-gold">{{ L.bpOpen }} →</span>
        </router-link>
        <router-link
          :to="{ name: 'profile', query: { tab: 'cards' } }"
          class="pl-bp-cards"
        >
          {{ L.bpCards }} →
        </router-link>
      </div>

      <h2 class="page-section-title">{{ L.modes }}</h2>
      <div class="pl-modes">
        <router-link
          v-for="mode in modes"
          :key="mode.route"
          :to="{ name: mode.route }"
          class="pl-mode"
          :style="{ '--accent': mode.accent }"
        >
          <div v-if="mode.key === 'pack'" class="pl-mode-art pl-art-pack">
            <img
              v-for="(card, i) in packCards"
              :key="card"
              :src="card"
              alt=""
              class="pl-fan"
              :style="{ '--i': i - (packCards.length - 1) / 2 }"
              loading="lazy"
            />
          </div>
          <div v-else class="pl-mode-art pl-art-rogue">
            <svg viewBox="0 0 100 50" preserveAspectRatio="none">
              <path
                v-for="(link, i) in rogueLinks"
                :key="i"
                :d="`M${rogueNodes[link[0]].x} ${rogueNodes[link[0]].y} L${rogueNodes[link[1]].x} ${rogueNodes[link[1]].y}`"
              />
            </svg>
            <span
              v-for="(node, i) in rogueNodes"
              :key="i"
              class="pl-node"
              :class="{ 'is-boss': node.type === 'boss' }"
              :style="{
                left: node.x + '%',
                top: node.y * 2 + '%',
                '--node': nodeTypes[node.type].color,
              }"
            >
              <RogueIcon
                :name="nodeTypes[node.type].icon"
                :metal="nodeTypes[node.type].metal"
                :size="node.type === 'boss' ? '30px' : '20px'"
              />
            </span>
          </div>
          <div class="pl-mode-body">
            <span class="pl-mode-icon">
              <RogueIcon :name="mode.icon" :metal="mode.metal" size="26px" />
            </span>
            <h3>{{ L[mode.key].title }}</h3>
            <p>{{ L[mode.key].text }}</p>
            <span v-if="mode.saved" class="pl-saved">{{ L.saved }}</span>
            <span class="pl-btn"> {{ mode.saved ? L.resume : L.play }} → </span>
          </div>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import RogueIcon from "../RogueIcon.vue";
import { bpServer } from "../../battlepass/cosmetics.js";
import { useDraftState } from "../../composables/useDraftState";
import { setRankedPref, useOnline } from "../../composables/useOnline";
import { openAuth, user } from "../../cloud/useAuth";
import { matchStats } from "../../profile/matchStats";
import { isCalibrated, normalizeRating, seasonKey } from "../../profile/rating";
import { nodeTypes } from "../../rogueNodeTypes";

const { lang } = useDraftState();

const TEXT = {
  en: {
    title: "Play",
    sub: "Pick a mode. Every mode uses the same game engine, bots and online play.",
    gameKicker: "Training",
    gameTitle: "Training match",
    gameText:
      "Choose two heroes and a map and play against a bot, a friend on one screen or a player online. Elo is not at stake, XP is earned.",
    gameTags: ["Vs bot", "Hotseat", "Online"],
    rankedKicker: "Ranked",
    rankedTitle: "Ranked match",
    rankedText:
      "Online duel with a signed-in player. The first 10 games calibrate you, then Elo takes over: beating a stronger rival gives more, losing to a weaker one costs more. A new season starts every month and the best players get plates.",
    rankedTags: ["Online", "Elo", "10-game calibration", "Monthly seasons"],
    playRanked: "Play ranked",
    signupRanked: "Sign up to play",
    calibration: "Calibration",
    modes: "Modes",
    bpTitle: "Battle Pass",
    bpText: "Season rewards: frames, titles, alternative and holo cards",
    bpOpen: "Open",
    bpCards: "My card art",
    play: "Play",
    resume: "Continue",
    saved: "In progress",
    pack: {
      title: "Pack draft",
      text: "Open packs, pick cards one by one and build a deck for your hero, then fight with it.",
    },
    rogue: {
      title: "Roguelike",
      text: "One hero, a map of battles, events and shops. Grow your deck and beat the bosses.",
    },
    lbTitle: "Leaderboards",
    lbText: "Best players, streaks and roguelike runs",
  },
  ua: {
    title: "Грати",
    sub: "Оберіть режим. Усі режими працюють на одному рушії гри, з ботами та онлайном.",
    gameKicker: "Тренування",
    gameTitle: "Тренувальний матч",
    gameText:
      "Оберіть двох героїв і мапу та зіграйте проти бота, з другом на одному екрані або з гравцем онлайн. Elo не змінюється, досвід нараховується.",
    gameTags: ["Проти бота", "Один екран", "Онлайн"],
    rankedKicker: "Рейтинг",
    rankedTitle: "Рейтинговий матч",
    rankedText:
      "Онлайн-дуель з гравцем з акаунтом. Перші 10 ігор калібрують рейтинг, далі працює Elo: перемога над сильнішим дає більше, поразка від слабшого коштує більше. Щомісяця новий сезон, найкращі отримують плашки.",
    rankedTags: ["Онлайн", "Elo", "Калібрування 10 ігор", "Сезон щомісяця"],
    playRanked: "Грати рейтинг",
    signupRanked: "Зареєструватися",
    calibration: "Калібрування",
    modes: "Режими",
    bpTitle: "Батлпас",
    bpText: "Нагороди сезону: рамки, титули, альтернативні та голо-карти",
    bpOpen: "Відкрити",
    bpCards: "Мої арти карт",
    play: "Грати",
    resume: "Продовжити",
    saved: "Є збереження",
    pack: {
      title: "Пак-драфт",
      text: "Відкривайте паки, обирайте карти по одній і збирайте колоду для героя, а потім бийтеся нею.",
    },
    rogue: {
      title: "Роглайк",
      text: "Один герой, мапа боїв, подій і крамниць. Розвивайте колоду та перемагайте босів.",
    },
    lbTitle: "Таблиці лідерів",
    lbText: "Найкращі гравці, серії перемог і забіги роглайку",
  },
};

const L = computed(() => TEXT[lang.value === "ua" ? "ua" : "en"]);
const router = useRouter();
const { setMode } = useOnline();
const rating = computed(() => normalizeRating(matchStats.rating));
const calibrated = computed(() => isCalibrated(rating.value));
const rankedDuel = ["images/arthur.webp", "images/achilles.webp"];

function playRanked() {
  if (!user.value) {
    openAuth("signup");
    return;
  }
  setRankedPref(true);
  setMode("online");
  router.push({ name: "game" });
}

function playTraining() {
  setRankedPref(false);
  router.push({ name: "game" });
}

const packCards = [
  "images/cards/Sinbad/voyage_home.webp",
  "images/cards/Ciri/zireael.webp",
  "images/cards/Hellboy/pancakes.webp",
  "images/cards/Little Red/into_the_woods.webp",
  "images/cards/Black Panther/wakanda_forever.webp",
];

const rogueNodes = [
  { type: "fight", x: 8, y: 25 },
  { type: "mystery", x: 27, y: 12 },
  { type: "fight", x: 27, y: 38 },
  { type: "shop", x: 47, y: 12 },
  { type: "elite", x: 47, y: 38 },
  { type: "rest", x: 67, y: 25 },
  { type: "boss", x: 89, y: 25 },
];

const rogueLinks = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [1, 4],
  [3, 5],
  [4, 5],
  [5, 6],
];

const duel = ["images/bruce_lee.webp", "images/ali.webp"];

function savedPhase(key, ok) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Boolean(saved && ok(saved));
  } catch {
    return false;
  }
}

const modes = computed(() => [
  {
    key: "pack",
    route: "pack-draft",
    icon: "cardPlay",
    metal: "gold",
    accent: "#e0a83a",
    saved: savedPhase(
      "unmatched_pack_draft_v1",
      (s) => s.phase && s.phase !== "heroes",
    ),
  },
  {
    key: "rogue",
    route: "rogue",
    icon: "swordman",
    metal: "bronze",
    accent: "#c0453a",
    saved: savedPhase(
      "unmatched-rogue-run-v2",
      (s) => s.heroId && s.phase && s.phase !== "over" && s.phase !== "hero",
    ),
  },
]);
</script>

<style scoped>
.pl {
  min-height: 100vh;
  padding: 0 0 60px;
  color: var(--text-main);
}

.pl-wrap {
  padding: 2rem 1rem;
}

.pl-match {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.pl-bp {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 16px;
}

.pl-bp-main,
.pl-bp-cards {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  border: 1px solid rgba(245, 158, 11, 0.55);
  border-radius: 16px;
  background: linear-gradient(135deg, #2a1d0a, #121828 70%);
  color: inherit;
  text-decoration: none;
}

.pl-bp-main {
  flex: 1 1 360px;
}

.pl-bp-text {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.pl-bp-cards {
  justify-content: center;
  font-weight: 800;
}

.pl-main {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  background: linear-gradient(135deg, #1a2240, #121828);
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.2s,
    border-color 0.2s,
    box-shadow 0.2s;
}

.pl-main:hover,
.pl-mode:hover,
.pl-lb:hover {
  transform: translateY(-3px);
  border-color: rgba(255, 255, 255, 0.28);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
}

.pl-main.is-ranked {
  border-color: rgba(245, 158, 11, 0.55);
  background:
    radial-gradient(
      140% 90% at 50% 0%,
      rgba(245, 158, 11, 0.18),
      transparent 60%
    ),
    linear-gradient(160deg, #2a1d0a, #121828 60%);
  box-shadow: 0 10px 34px rgba(245, 158, 11, 0.12);
}

.pl-main.is-ranked:hover {
  border-color: #f59e0b;
  box-shadow: 0 16px 44px rgba(245, 158, 11, 0.28);
}

.pl-art-ranked .pl-duel {
  filter: saturate(1.1) contrast(1.05);
}

.pl-gold {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      circle at 50% 50%,
      rgba(253, 230, 138, 0.35),
      transparent 30%
    ),
    linear-gradient(180deg, rgba(120, 53, 15, 0.15), rgba(28, 16, 3, 0.55));
  mix-blend-mode: normal;
  pointer-events: none;
}

.pl-emblem {
  position: absolute;
  left: 50%;
  top: 50%;
  display: grid;
  place-items: center;
  width: 74px;
  height: 74px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle, #2a1d0a 55%, #120c04);
  border: 2px solid #f59e0b;
  box-shadow:
    0 0 0 4px rgba(245, 158, 11, 0.25),
    0 0 30px rgba(245, 158, 11, 0.55);
}

.pl-elo {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(10, 8, 4, 0.8);
  border: 1px solid rgba(253, 230, 138, 0.55);
  color: #fde68a;
  font-size: 13px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.pl-kicker.is-silver {
  color: var(--text-muted);
}

.pl-btn.is-gold {
  background: linear-gradient(135deg, #b45309, #f59e0b 50%, #fcd34d);
  color: #1c1003;
}

.pl-main-art {
  position: relative;
  min-height: 230px;
  overflow: hidden;
  background: #0d1220;
}

.pl-duel {
  position: absolute;
  top: 0;
  width: 62%;
  height: 100%;
  object-fit: cover;
}

.pl-duel.is-0 {
  left: 0;
  clip-path: polygon(0 0, 100% 0, 70% 100%, 0 100%);
}

.pl-duel.is-1 {
  right: 0;
  clip-path: polygon(30% 0, 100% 0, 100% 100%, 0 100%);
}

.pl-vs {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 8px 14px;
  border-radius: 12px;
  background: rgba(10, 14, 26, 0.85);
  color: #ffd166;
  font-weight: 900;
  font-size: 1.4rem;
  letter-spacing: 0.08em;
}

.pl-main-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 28px;
}

.pl-kicker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #ffd166;
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.pl-main-body h2 {
  margin: 0;
  font-size: 2rem;
  font-weight: 900;
  color: var(--text-white);
}

.pl-main-body p,
.pl-mode-body p {
  margin: 0;
  color: var(--text-dim);
  line-height: 1.5;
}

.pl-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pl-tags li {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  color: #dfe6ff;
  font-size: 13px;
  font-weight: 700;
}

.pl-btn {
  margin-top: auto;
  padding: 10px 18px;
  border-radius: 10px;
  background: var(--color-player);
  color: var(--text-white);
  font-size: 14px;
  font-weight: 800;
}

.pl-modes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.pl-mode {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 18px;
  background: var(--bg-card);
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.2s,
    border-color 0.2s,
    box-shadow 0.2s;
}

.pl-mode-art {
  position: relative;
  width: 100%;
  height: 220px;
  overflow: hidden;
}

.pl-art-pack {
  background:
    radial-gradient(
      circle at 50% 110%,
      color-mix(in srgb, var(--accent) 45%, transparent),
      transparent 70%
    ),
    #0d1220;
}

.pl-fan {
  position: absolute;
  left: 50%;
  bottom: -6px;
  width: clamp(110px, 27%, 150px);
  border-radius: 6px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
  transform-origin: 50% 170%;
  transform: translateX(-50%) rotate(calc(var(--i) * 15deg));
  transition: transform 0.25s;
}

.pl-mode:hover .pl-fan {
  transform: translateX(-50%) rotate(calc(var(--i) * 18deg)) translateY(-6px);
}

.pl-art-rogue {
  background:
    radial-gradient(
      circle at 88% 50%,
      color-mix(in srgb, var(--accent) 40%, transparent),
      transparent 55%
    ),
    repeating-linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.025) 0 6px,
      transparent 6px 12px
    ),
    #0d1220;
}

.pl-art-rogue svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.pl-art-rogue path {
  stroke: rgba(255, 255, 255, 0.28);
  stroke-width: 1.4;
  stroke-dasharray: 2 2;
  vector-effect: non-scaling-stroke;
  fill: none;
}

.pl-node {
  position: absolute;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 2px solid var(--node);
  border-radius: 50%;
  background: var(--bg-card);
  box-shadow: 0 0 12px color-mix(in srgb, var(--node) 40%, transparent);
  transform: translate(-50%, -50%);
}

.pl-node.is-boss {
  width: 54px;
  height: 54px;
}

.pl-mode-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  position: relative;
  z-index: 1;
  margin-top: -24px;
  padding: 0 20px 20px;
}

.pl-mode-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border: 2px solid var(--accent);
  border-radius: 14px;
  background: #0d1220;
}

.pl-mode-body h3 {
  margin: 4px 0 0;
  color: var(--text-white);
  font-size: 1.3rem;
  font-weight: 900;
}

.pl-mode .pl-btn {
  margin-top: 8px;
  background: var(--accent);
}

.pl-saved {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(10, 14, 26, 0.85);
  color: #86efac;
  font-size: 12px;
  font-weight: 800;
}

.pl-lb {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 16px;
  padding: 16px 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: var(--bg-card);
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.2s,
    border-color 0.2s,
    box-shadow 0.2s;
}

.pl-lb-text {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.pl-lb-text strong {
  color: var(--text-white);
}

.pl-lb-text span {
  color: var(--text-dim);
  font-size: 14px;
}

.pl-lb-go {
  color: var(--text-dim);
  font-size: 1.3rem;
}

@media (max-width: 720px) {
  .pl {
    padding-top: 72px;
  }

  .pl-match {
    grid-template-columns: 1fr;
  }

  .pl-main-art {
    min-height: 180px;
  }

  .pl-main-body {
    padding: 20px;
  }

  .pl-main-body h2 {
    font-size: 1.6rem;
  }

  .pl-btn {
    align-self: stretch;
    text-align: center;
  }
}
</style>
