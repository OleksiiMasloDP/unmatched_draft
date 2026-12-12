<template>
  <div class="guide-page container">
    <h1 class="page-main-title">{{ t("guideTitle") }}</h1>
    <p class="page-subtitle">{{ t("guideDesc") }}</p>

    <div v-if="!selectedChar" class="guide-list">
      <div class="guide-search-row">
        <input
          v-model="guideSearch"
          class="guide-search"
          type="search"
          :placeholder="t('searchPlaceholder')"
        />
      </div>
      <div class="guide-hero-grid">
        <button
          v-for="char in visibleGuideHeroes"
          :key="char.id"
          class="guide-hero-card"
          @click="selectMainCharacter(char)"
        >
          <img :src="char.image" :alt="char.name" loading="lazy" />
          <span class="guide-hero-name">{{ char.name }}</span>
        </button>
      </div>
      <p v-if="!visibleGuideHeroes.length" class="no-maps-text">
        {{ t("guideNoResults") }}
      </p>
    </div>

    <div v-else class="guide-body">
      <button class="guide-back-btn" @click="backToList">
        ← {{ t("guideAllGuides") }}
      </button>

      <div class="guide-hero-header">
        <img
          class="guide-hero-portrait"
          :src="selectedChar.image"
          :alt="selectedChar.name"
        />
        <div class="guide-hero-info">
          <h2 class="guide-hero-title">{{ selectedChar.name }}</h2>
          <div class="guide-hero-meta">
            <span v-if="localeData.style" class="guide-style-chip">{{
              localeData.style
            }}</span>
            <span v-if="selectedGuide.complexity" class="guide-complexity">
              <span class="q-label">{{ t("guideComplexity") }}</span>
              <span class="guide-stars">
                <span v-for="n in 5" :key="'star-' + n" class="star-container">
                  <span
                    class="star-filled"
                    :style="{
                      width: getStarFillWidth(n, selectedGuide.complexity),
                    }"
                    >★</span
                  >
                  <span class="star-empty">★</span>
                </span>
              </span>
              <span class="complexity-number">{{
                selectedGuide.complexity
              }}</span>
            </span>
          </div>
        </div>
      </div>

      <div class="guide-tabs">
        <button
          class="guide-tab"
          :class="{ active: activeTab === 'general' }"
          @click="activeTab = 'general'"
        >
          {{ t("guideTabGeneral") }}
        </button>
        <button
          class="guide-tab"
          :class="{ active: activeTab === 'matchups' }"
          @click="activeTab = 'matchups'"
        >
          {{ t("guideTabMatchups") }}
        </button>
      </div>

      <p v-if="guideLoading" class="guide-loading-text">
        {{ t("guideLoading") }}
      </p>

      <template v-else>
        <div v-if="activeTab === 'general'" class="guide-tab-content">
          <div class="guide-features-weaknesses-grid">
            <section class="guide-panel">
              <div class="guide-block-title playstyle">
                {{ t("guideFeatures") }}
              </div>
              <ul v-if="localeData.features?.length" class="guide-list-items">
                <li
                  v-for="(item, i) in localeData.features"
                  :key="i"
                  class="feature-item"
                >
                  {{ item }}
                </li>
              </ul>
              <p v-else class="no-maps-text">{{ t("guideNoContentYet") }}</p>
            </section>

            <section class="guide-panel">
              <div class="guide-block-title weaknesses">
                {{ t("guideWeaknesses") }}
              </div>
              <ul v-if="localeData.weaknesses?.length" class="guide-list-items">
                <li
                  v-for="(item, i) in localeData.weaknesses"
                  :key="i"
                  class="weakness-item"
                >
                  {{ item }}
                </li>
              </ul>
              <p v-else class="no-maps-text">{{ t("guideNoContentYet") }}</p>
            </section>
          </div>

          <div class="guide-block-title primary-accent">
            {{ t("guideGeneralTips") }}
          </div>
          <div v-if="localeData.generalTips?.length" class="guide-tips-grid">
            <div
              v-for="(p, i) in localeData.generalTips"
              :key="i"
              class="guide-tip-card"
            >
              <span class="guide-tip-num">{{ i + 1 }}</span>
              <p>{{ p }}</p>
            </div>
          </div>
          <p v-else class="no-maps-text">{{ t("guideNoContentYet") }}</p>

          <div class="guide-block-title primary-accent">
            {{ t("guideKeyCards") }}
          </div>
          <div
            v-if="selectedGuide.keyCards?.length"
            class="guide-pure-cards-grid"
          >
            <div
              v-for="(card, i) in selectedGuide.keyCards"
              :key="i"
              class="pure-card-item"
            >
              <img
                :src="`images/cards/${selectedChar.name}/${card.image || 'default.jpg'}`"
                :alt="card.image"
                loading="lazy"
                @error="handleCardImgError"
              />
            </div>
          </div>
          <p v-else class="no-maps-text">{{ t("guideNoContentYet") }}</p>
        </div>

        <div v-if="activeTab === 'matchups'" class="guide-tab-content">
          <div class="guide-opponent-grid scroll">
            <div
              v-for="opp in opponentsList"
              :key="opp.id"
              class="char-picker-item"
              :title="opp.name"
              @click="openMatchupPopup(opp)"
            >
              <img :src="opp.image" :alt="opp.name" loading="lazy" />
            </div>

            <p v-if="!opponentsList.length" class="no-maps-text">
              {{ t("matchupNoCharactersFound") || "Немає доступних матчапів" }}
            </p>
          </div>
        </div>
      </template>
    </div>

    <!-- Плавна поява оверлея + масштабування модалки -->
    <Transition name="modal-fade">
      <div
        v-if="matchupPopupOpponent"
        class="matchup-modal-overlay"
        @click.self="matchupPopupOpponent = null"
      >
        <div class="matchup-modal">
          <button
            class="matchup-modal-close"
            @click="matchupPopupOpponent = null"
          >
            ✕
          </button>

          <div class="matchup-modal-image">
            <img
              :src="matchupPopupOpponent.image"
              :alt="matchupPopupOpponent.name"
            />
            <div class="matchup-modal-image-label">
              {{ matchupPopupOpponent.name }}
            </div>
          </div>

          <div class="matchup-modal-content">
            <div class="matchup-winrate-section" v-if="matchupWinrate">
              <span class="winrate-label">Winrate</span>
              <span class="winrate-value">{{ matchupWinrate }}%</span>
            </div>

            <div v-for="(p, i) in matchupTips" :key="i" class="tip-paragraph">
              <span class="tip-bullet">•</span>
              <p>{{ p }}</p>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDraftState } from "../../composables/useDraftState";

const { t, getAllCharacters, getWinrate, lang } = useDraftState();

const EMPTY_GUIDE = {
  complexity: 0,
  keyCards: [],
  style: { en: "", ua: "" },
  features: { en: [], ua: [] },
  weaknesses: { en: [], ua: [] },
  generalTips: { en: [], ua: [] },
  matchups: {},
};

// Список персонажів, у яких взагалі є гайд (легкий індекс-файл,
// без самого контенту — щоб не тягнути все одразу)
const guideIndex = ref([]);

// Кеш уже завантажених гайдів: { [characterName]: guideObject }
const guideCache = ref({});
const guideLoading = ref(false);

const selectedChar = ref(null);
const route = useRoute();
const router = useRouter();
const activeTab = ref("general");
const guideSearch = ref("");
const matchupPopupOpponent = ref(null);

onMounted(async () => {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}guides/index.json`);
    guideIndex.value = await res.json();
  } catch (e) {
    guideIndex.value = [];
  }
  openFromQuery();
});

watch(() => getAllCharacters().length, openFromQuery);

function openFromQuery() {
  const heroId = route.query.hero;
  if (!heroId || selectedChar.value) return;
  const char = getAllCharacters().find((c) => String(c.id) === String(heroId));
  if (char && guideIndex.value.includes(char.name)) selectMainCharacter(char);
}

function backToList() {
  selectedChar.value = null;
  if (route.query.hero) router.replace({ query: {} });
}

async function loadGuide(characterName) {
  if (guideCache.value[characterName]) return;

  guideLoading.value = true;
  try {
    const res = await fetch(
      `${import.meta.env.BASE_URL}guides/${encodeURIComponent(characterName)}.json`,
    );
    guideCache.value[characterName] = await res.json();
  } catch (e) {
    guideCache.value[characterName] = EMPTY_GUIDE;
  } finally {
    guideLoading.value = false;
  }
}

const selectedGuide = computed(() => {
  if (!selectedChar.value) return EMPTY_GUIDE;
  return guideCache.value[selectedChar.value.name] || EMPTY_GUIDE;
});

const localeData = computed(() => {
  const currentLang = lang?.value === "ua" ? "ua" : "en";
  const g = selectedGuide.value;
  return {
    style: g.style?.[currentLang] || "",
    features: g.features?.[currentLang] || [],
    weaknesses: g.weaknesses?.[currentLang] || [],
    generalTips: g.generalTips?.[currentLang] || [],
  };
});

const matchupTips = computed(() => {
  if (!selectedChar.value || !matchupPopupOpponent.value) return [];
  const currentLang = lang?.value === "ua" ? "ua" : "en";
  return (
    selectedGuide.value.matchups?.[matchupPopupOpponent.value.name]?.tips?.[
      currentLang
    ] || []
  );
});

// Winrate беремо напряму з тієї ж бази, яку вже звіряли (characters.json), щоб не було
// другого джерела правди для того самого числа
const matchupWinrate = computed(() => {
  if (!selectedChar.value || !matchupPopupOpponent.value) return null;
  return getWinrate(selectedChar.value.name, matchupPopupOpponent.value.name);
});

const guideHeroes = computed(() =>
  getAllCharacters()
    .filter((c) => guideIndex.value.includes(c.name))
    .sort((a, b) => a.name.localeCompare(b.name)),
);

const visibleGuideHeroes = computed(() => {
  const q = guideSearch.value.trim().toLowerCase();
  if (!q) return guideHeroes.value;
  return guideHeroes.value.filter((c) => c.name.toLowerCase().includes(q));
});

const opponentsList = computed(() => {
  if (!selectedChar.value) return [];
  const g = selectedGuide.value;

  return getAllCharacters().filter((c) => {
    if (c.id === selectedChar.value.id) return false;
    return !!g.matchups?.[c.name];
  });
});

function getStarFillWidth(starIndex, complexityValue) {
  const diff = complexityValue - (starIndex - 1);
  if (diff >= 1) return "100%";
  if (diff > 0) return diff * 100 + "%";
  return "0%";
}

function handleCardImgError(e) {
  e.target.src = "images/card-placeholder.jpg";
}

function selectMainCharacter(char) {
  selectedChar.value = char;
  activeTab.value = "general";
  loadGuide(char.name);
}

function openMatchupPopup(opp) {
  matchupPopupOpponent.value = opp;
}
</script>

<style scoped>
.guide-page {
  padding: 2rem 1rem;
}
.guide-list {
  margin-bottom: 2rem;
}
.guide-search-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 1.25rem;
}
.guide-search {
  flex: 1;
  width: 100%;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid var(--border-light);
  background: rgba(var(--bg-slate-rgb), 0.4);
  color: var(--text-main);
  font-size: 15px;
  outline: none;
}
.guide-search:focus {
  border-color: rgba(var(--color-player-rgb), 0.6);
}
.guide-hero-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 14px;
}
.guide-hero-card {
  position: relative;
  padding: 0;
  aspect-ratio: 3 / 4;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--bg-main);
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  transition:
    transform 0.2s,
    border-color 0.2s,
    box-shadow 0.2s;
}
.guide-hero-card:hover {
  transform: translateY(-4px);
  border-color: rgba(var(--color-player-rgb), 0.7);
  box-shadow: 0 10px 26px rgba(var(--color-player-rgb), 0.25);
}
.guide-hero-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  transition: transform 0.3s;
}
.guide-hero-card:hover img {
  transform: scale(1.05);
}
.guide-hero-name {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 28px 8px 10px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.9), transparent);
  color: var(--text-white);
  font-size: 13px;
  font-weight: 800;
  text-align: center;
  line-height: 1.2;
}
.guide-back-btn {
  padding: 8px 14px;
  margin-bottom: 1.25rem;
  border-radius: 10px;
  border: 1px solid var(--border-light);
  background: rgba(var(--bg-slate-rgb), 0.4);
  color: var(--text-dim);
  font-weight: 700;
  cursor: pointer;
}
.guide-back-btn:hover {
  color: var(--text-main);
  border-color: rgba(var(--color-player-rgb), 0.5);
}
.guide-hero-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid var(--border-light);
  background: linear-gradient(
    90deg,
    rgba(var(--color-player-rgb), 0.18),
    rgba(var(--bg-slate-rgb), 0.3) 60%
  );
  margin-bottom: 1.5rem;
}
.guide-hero-portrait {
  width: 110px;
  height: 110px;
  border-radius: 16px;
  object-fit: cover;
  object-position: top;
  border: 2px solid rgba(var(--color-player-rgb), 0.6);
  flex-shrink: 0;
}
.guide-hero-title {
  margin: 0 0 10px;
  font-size: 2rem;
  font-weight: 900;
  color: var(--text-white);
  text-transform: uppercase;
  letter-spacing: -0.3px;
}
.guide-hero-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 18px;
}
.guide-style-chip {
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.12);
  color: var(--color-info);
  font-weight: 700;
  font-size: 14px;
}
.guide-complexity {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.guide-body {
  margin-bottom: 2rem;
}
.q-label {
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--text-dim);
}
.complexity-number {
  font-size: 15px;
  font-weight: 900;
  color: var(--color-warning);
}
.guide-stars {
  display: inline-flex;
  gap: 2px;
}
.star-container {
  position: relative;
  display: inline-block;
  font-size: 16px;
  line-height: 1;
}
.star-empty {
  color: rgba(255, 255, 255, 0.15);
}
.star-filled {
  position: absolute;
  top: 0;
  left: 0;
  overflow: hidden;
  color: var(--color-warning);
  white-space: nowrap;
}

.guide-tabs {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid var(--border-light);
  margin-bottom: 2.5rem;
}
.guide-tab {
  padding: 14px 28px;
  border: none;
  background: none;
  color: var(--text-dim);
  font-weight: 800;
  cursor: pointer;
  text-transform: uppercase;
  font-size: 14px;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}
.guide-tab:hover {
  color: var(--text-light);
}
.guide-tab.active {
  color: var(--color-player);
  border-bottom-color: var(--color-player);
}

.guide-block-title {
  font-size: 16px;
  font-weight: 800;
  text-transform: uppercase;
  margin: 2rem 0 1.2rem;
  padding-left: 14px;
  border-left: 4px solid var(--color-player);
  color: var(--text-light);
  letter-spacing: 0.5px;
}
.guide-block-title.playstyle {
  border-color: var(--color-proceed);
}
.guide-block-title.weaknesses {
  border-color: var(--color-danger);
}
.guide-block-title.primary-accent {
  border-color: var(--color-player);
}

.guide-features-weaknesses-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.guide-panel {
  padding: 4px 20px 18px;
  border-radius: 18px;
  background: rgba(var(--bg-dark-rgb), 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.guide-panel .guide-block-title {
  margin: 1rem 0 0.8rem;
}
.guide-list-items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.guide-list-items li {
  position: relative;
  padding-left: 18px;
  font-size: 15px;
  line-height: 1.55;
  color: var(--text-main);
}
.guide-list-items li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.6em;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.feature-item::before {
  background: var(--color-proceed);
}
.weakness-item::before {
  background: var(--color-danger);
}
.guide-tips-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 12px;
}
.guide-tip-card {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(var(--bg-dark-rgb), 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.guide-tip-card p {
  margin: 0;
  font-size: 15px;
  line-height: 1.55;
  color: var(--text-main);
}
.guide-tip-num {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--color-player-rgb), 0.15);
  color: var(--color-player);
  font-size: 13px;
  font-weight: 800;
}
.tip-paragraph {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-main);
}
.tip-bullet {
  color: var(--color-player);
  font-weight: bold;
  font-size: 18px;
}

.guide-pure-cards-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 210px));
  gap: 12px;
  margin-top: 1.2rem;
}
.pure-card-item {
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-light);
  background: var(--bg-main);
  transition:
    transform 0.2s,
    border-color 0.2s;
  display: flex;
}
.pure-card-item:hover {
  transform: translateY(-4px);
  border-color: rgba(var(--color-player-rgb), 0.4);
}
.pure-card-item img {
  width: 100%;
  height: auto;
  object-fit: contain;
  filter: brightness(0.8);
  transition: filter 0.2s ease;
}

.guide-opponent-grid {
  margin-top: 1.25rem;
  padding: 12px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 16px;
  max-height: 600px;
  overflow-y: auto;
}
.char-picker-item {
  cursor: pointer;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid var(--border-light);
  height: 150px;
  transition: all 0.2s ease;
}
.char-picker-item:hover {
  border-color: var(--color-player);
  transform: scale(1.03);
}
.char-picker-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.no-maps-text {
  color: var(--text-dim);
  font-size: 15px;
  font-style: italic;
}

.guide-loading-text {
  color: var(--text-dim);
  font-size: 15px;
  font-style: italic;
  padding: 2rem 0;
  text-align: center;
}

/* ==========================================================================
   МАТЧАП ПОПАП — центрована модалка: зліва картинка впритул до країв,
   справа — контент з відступами
   ========================================================================== */
.matchup-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(8px);
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.matchup-modal {
  width: 80%;
  max-height: 85vh;
  background: var(--bg-dark);
  border: 1px solid var(--border-medium);
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
  display: flex;
  overflow: hidden;
  position: relative;
}

.matchup-modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 5;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(6px);
  color: var(--text-light);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: background 0.2s ease;
}
.matchup-modal-close:hover {
  background: rgba(239, 68, 68, 0.8);
}

.matchup-modal-image {
  position: relative;
  width: 38%;
  flex-shrink: 0;
  overflow: hidden;
}

.matchup-modal-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.matchup-modal-image-label {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 32px 16px 16px;
  background: linear-gradient(to top, rgba(2, 6, 23, 0.95) 45%, transparent);
  color: var(--text-white);
  font-weight: 800;
  font-size: 16px;
  text-align: center;
}

.matchup-modal-content {
  flex: 1;
  min-width: 0;
  padding: 1.75rem;
  overflow-y: auto;
}

@media (min-width: 769px) {
  .matchup-modal-content {
    padding-top: 4rem;
  }
}

.matchup-winrate-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(var(--color-player-rgb), 0.08);
  border: 1px solid rgba(var(--color-player-rgb), 0.15);
  border-radius: 18px;
  padding: 14px;
  margin-bottom: 1.5rem;
}
.winrate-label {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--color-info);
  letter-spacing: 0.5px;
}
.winrate-value {
  font-size: 26px;
  font-weight: 900;
  color: var(--text-white);
  margin-top: 2px;
}

/* ==========================================================================
   АНІМАЦІЯ (VUE TRANSITION) — плавна поява/зникнення з невеликим масштабуванням
   ========================================================================== */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}
.modal-fade-enter-active .matchup-modal,
.modal-fade-leave-active .matchup-modal {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
.modal-fade-enter-from .matchup-modal,
.modal-fade-leave-to .matchup-modal {
  transform: scale(0.95);
}

@media (max-width: 768px) {
  .guide-features-weaknesses-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  .guide-hero-header {
    padding: 12px;
    gap: 14px;
  }
  .guide-hero-portrait {
    width: 72px;
    height: 72px;
  }
  .guide-hero-title {
    font-size: 1.4rem;
    margin-bottom: 6px;
  }
  .guide-tips-grid {
    grid-template-columns: 1fr;
  }
  .guide-pure-cards-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .guide-hero-grid {
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 8px;
  }
  .guide-hero-name {
    font-size: 11px;
    padding: 20px 4px 6px;
  }
  .matchup-modal {
    flex-direction: column;
    max-height: 90vh;
    width: 100%;
  }
  .matchup-modal-image {
    width: 100%;
    height: 200px;
  }
}
</style>
