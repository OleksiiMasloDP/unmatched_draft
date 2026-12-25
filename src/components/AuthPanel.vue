<template>
  <div class="pn pn-11">
    <div class="pn-head">
      <div class="pn-logo">
        <img :src="logo" alt="" />
        <span>Unmatched Draft</span>
      </div>
      <h1 class="pn-title">
        {{ C.titleA }}
        <span class="pn-words">
          <b v-for="word in C.words" :key="word">{{ word }}</b>
        </span>
      </h1>
      <p class="pn-lead">{{ C.lead }}</p>
    </div>

    <div class="pn-body">
      <ul class="pn-rows pn-rows-grid">
        <li v-for="row in C.rows" :key="row[1]">
          <span class="pn-ico"
            ><RogueIcon :name="row[0]" metal="gold" size="26px"
          /></span>
          <span
            ><strong>{{ row[1] }}</strong
            ><small>{{ row[2] }}</small></span
          >
        </li>
      </ul>
    </div>

    <div class="pn-foot">
      <img :src="hero" alt="" />
      <div class="pn-bubble">{{ C.quote }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import RogueIcon from "./RogueIcon.vue";
import { useDraftState } from "../composables/useDraftState";
import { portraitUrls } from "./authAssets";

const { lang } = useDraftState();

const hero = portraitUrls[2];
const logo = `${import.meta.env.BASE_URL}favicon.png`;

const dict = {
  ua: {
    titleA: "Ваші",
    words: ["драфти", "формати", "колоди", "профіль"],
    lead: "Безкоштовний акаунт зберігає ваш профіль і синхронізує драфти між телефоном і комп'ютером.",
    rows: [
      [
        "lockedChest",
        "Хмарна синхронізація",
        "Драфти, формати й колоди на будь-якому пристрої",
      ],
      ["pentacle", "Профіль гравця", "Аватар, банер, титули й рамки карток"],
      ["trophy", "Рейтингові ігри", "Рейтинг Ело, сезони й таблиці лідерів"],
      ["padlock", "Приватно", "Ваші дані бачите лише ви"],
    ],
    quote:
      "Я пройшов сім подорожей і жодного разу не загубив мапу. А ви свій драфт на телефоні — запросто. Зробіть акаунт!",
  },
  en: {
    titleA: "Your",
    words: ["drafts", "formats", "decks", "profile"],
    lead: "A free account keeps your player profile and syncs your drafts between phone and computer.",
    rows: [
      ["lockedChest", "Cloud sync", "Drafts, formats and decks on any device"],
      ["pentacle", "Player profile", "Avatar, banner, titles and card frames"],
      ["trophy", "Ranked games", "Elo rating, seasons and leaderboards"],
      ["padlock", "Private", "Only you can see your data"],
    ],
    quote:
      "I survived seven voyages and never lost my map. Your draft on a phone? Gone in a blink. Make an account!",
  },
};
const C = computed(() => dict[lang.value] || dict.en);
</script>

<style scoped>
.pn {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  padding: 36px 34px;
  color: #f8fafc;
  background:
    radial-gradient(circle at 15% 0%, rgba(79, 124, 255, 0.3), transparent 55%),
    radial-gradient(
      circle at 100% 100%,
      rgba(239, 68, 68, 0.26),
      transparent 55%
    ),
    rgba(255, 255, 255, 0.03);
}

.pn-head {
  display: grid;
  gap: 10px;
}

.pn-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
}

.pn-logo img {
  width: 34px;
  height: 34px;
  border-radius: 9px;
}

.pn-title {
  margin: 8px 0 0;
  font-size: 1.9rem;
  font-weight: 900;
  line-height: 1.1;
}

.pn-lead {
  margin: 0;
  color: #cbd5e1;
  line-height: 1.5;
}

.pn-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  justify-content: flex-start;
  padding-top: 18px;
}

strong {
  display: block;
  font-size: 0.93rem;
}

small {
  display: block;
  color: #94a3b8;
  font-size: 0.8rem;
  line-height: 1.4;
}

.pn-rows {
  display: grid;
  gap: 12px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.pn-rows li {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.pn-ico {
  display: grid;
  flex: none;
  place-items: center;
  width: 38px;
  height: 38px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
}

.pn-11 .pn-title {
  font-size: 2.7rem;
  letter-spacing: -0.5px;
}

.pn-11 .pn-lead {
  font-size: 0.95rem;
}

.pn-words {
  display: inline-grid;
  height: 1.15em;
  overflow: hidden;
  vertical-align: bottom;
  color: #facc15;
}

.pn-words b {
  grid-area: 1 / 1;
  opacity: 0;
  transform: translateY(100%);
  animation: pn-word 8s infinite;
}

.pn-words b:nth-child(2) {
  animation-delay: 2s;
}

.pn-words b:nth-child(3) {
  animation-delay: 4s;
}

.pn-words b:nth-child(4) {
  animation-delay: 6s;
}

@keyframes pn-word {
  0% {
    opacity: 0;
    transform: translateY(100%);
  }
  5%,
  22% {
    opacity: 1;
    transform: translateY(0);
  }
  27%,
  100% {
    opacity: 0;
    transform: translateY(-100%);
  }
}

.pn-rows-grid {
  grid-template-columns: 1fr 1fr;
  gap: 14px 16px;
}

.pn-rows-grid li:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}

.pn-rows-grid .pn-ico {
  width: 34px;
  height: 34px;
  border-radius: 10px;
}

.pn-foot {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.pn-foot img {
  flex: none;
  width: 54px;
  height: 54px;
  object-fit: cover;
  border: 2px solid #facc15;
  border-radius: 50%;
}

.pn-bubble {
  position: relative;
  padding: 9px 12px;
  color: #cbd5e1;
  font-size: 0.78rem;
  line-height: 1.4;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 14px;
}

.pn-bubble::before {
  position: absolute;
  bottom: 14px;
  left: -7px;
  width: 0;
  height: 0;
  content: "";
  border-top: 7px solid transparent;
  border-right: 8px solid rgba(255, 255, 255, 0.1);
  border-bottom: 7px solid transparent;
}

@media (max-width: 820px) {
  .pn-rows-grid {
    grid-template-columns: 1fr;
  }
  .pn-foot {
    display: none;
  }
  .pn {
    gap: 8px;
    padding: 22px 22px 18px;
  }
  .pn-title,
  .pn-11 .pn-title {
    font-size: 1.7rem;
  }
  .pn-logo {
    display: none;
  }
  .pn-body {
    display: flex;
  }
  .pn-rows {
    gap: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pn-words b {
    animation: none;
  }
  .pn-words b:first-child {
    opacity: 1;
    transform: none;
  }
}
</style>
