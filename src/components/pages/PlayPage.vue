<template>
  <div class="pl">
    <div class="pl-wrap">
      <h1 class="pl-title">{{ L.title }}</h1>
      <p class="pl-sub">{{ L.sub }}</p>

      <router-link :to="{ name: 'game' }" class="pl-main">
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
          <span class="pl-kicker">
            <RogueIcon name="crossedSwords" metal="gold" size="18px" />
            {{ L.gameKicker }}
          </span>
          <h2>{{ L.gameTitle }}</h2>
          <p>{{ L.gameText }}</p>
          <ul class="pl-tags">
            <li v-for="tag in L.gameTags" :key="tag">{{ tag }}</li>
          </ul>
          <span class="pl-btn">{{ L.play }} →</span>
        </div>
      </router-link>

      <h2 class="pl-h2">{{ L.modes }}</h2>
      <div class="pl-modes">
        <router-link
          v-for="mode in modes"
          :key="mode.route"
          :to="{ name: mode.route }"
          class="pl-mode"
          :style="{ '--accent': mode.accent }"
        >
          <img :src="mode.art" alt="" class="pl-mode-art" loading="lazy" />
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

      <router-link :to="{ name: 'leaderboard' }" class="pl-lb">
        <RogueIcon name="laurels" metal="gold" size="28px" />
        <span class="pl-lb-text">
          <strong>{{ L.lbTitle }}</strong>
          <span>{{ L.lbText }}</span>
        </span>
        <span class="pl-lb-go">→</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import RogueIcon from "../RogueIcon.vue";
import { useDraftState } from "../../composables/useDraftState";

const { lang } = useDraftState();

const TEXT = {
  en: {
    title: "Play",
    sub: "Pick a mode. Every mode uses the same game engine, bots and online play.",
    gameKicker: "Classic match",
    gameTitle: "Game",
    gameText:
      "Choose two heroes and a map and play a full match against a bot, a friend on one screen or a player online.",
    gameTags: ["Vs bot", "Hotseat", "Online"],
    modes: "Modes",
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
    gameKicker: "Класичний матч",
    gameTitle: "Гра",
    gameText:
      "Оберіть двох героїв і мапу та зіграйте повний матч проти бота, з другом на одному екрані або з гравцем онлайн.",
    gameTags: ["Проти бота", "Один екран", "Онлайн"],
    modes: "Режими",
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
    art: "maps/azuchi_castle.webp",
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
    art: "maps/kaer_morhen.webp",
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
  padding: 80px 16px 60px;
  color: var(--fg);
  background:
    radial-gradient(
      900px 400px at 50% -80px,
      rgba(59, 107, 255, 0.28),
      transparent
    ),
    #0b0f19;
}

.pl-wrap {
  max-width: 960px;
  margin: 0 auto;
}

.pl-title {
  margin: 0;
  font-size: 2.2rem;
  font-weight: 900;
  color: #fff;
}

.pl-sub {
  margin: 6px 0 22px;
  color: var(--mut);
}

.pl-main {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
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

.pl-main-art {
  position: relative;
  min-height: 260px;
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
  color: #fff;
}

.pl-main-body p,
.pl-mode-body p {
  margin: 0;
  color: var(--mut);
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
  border-radius: 12px;
  background: #3b6bff;
  color: #fff;
  font-weight: 800;
}

.pl-h2 {
  margin: 34px 0 14px;
  color: #fff;
  font-size: 1.3rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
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
  background: #131a2c;
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.2s,
    border-color 0.2s,
    box-shadow 0.2s;
}

.pl-mode-art {
  width: 100%;
  height: 150px;
  object-fit: cover;
  mask-image: linear-gradient(#000 55%, transparent);
}

.pl-mode-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  margin-top: -34px;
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
  color: #fff;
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
  background: #131a2c;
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
  color: #fff;
}

.pl-lb-text span {
  color: var(--mut);
  font-size: 14px;
}

.pl-lb-go {
  color: var(--mut);
  font-size: 1.3rem;
}

@media (max-width: 720px) {
  .pl {
    padding-top: 72px;
  }

  .pl-main {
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
