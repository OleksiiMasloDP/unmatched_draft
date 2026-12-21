<template>
  <div class="pp">
    <div
      v-if="state !== 'loading' && state !== 'missing'"
      class="pp-bg is-wide"
    >
      <template v-if="card.bannerImg">
        <img class="pp-bg-blur" :src="card.bannerImg" alt="" />
        <img class="pp-bg-main" :src="card.bannerImg" alt="" />
      </template>
      <span
        v-else
        class="pp-bg-fill"
        :style="{ background: bannerStyleCss(card.bannerStyle) }"
      ></span>
      <span class="pp-shade"></span>
    </div>
    <div class="pp-wrap">
      <button type="button" class="pp-back" @click="goBack">
        ← {{ L.back }}
      </button>
      <p v-if="state === 'loading'" class="pp-note">…</p>
      <p v-else-if="state === 'missing'" class="pp-note">
        {{ L.playerNotFound }}
      </p>
      <template v-else>
        <section class="pp-head">
          <div class="pp-ava" :class="'fr-' + card.frame">
            <img :src="card.avatarImg || heroImage(row.avatar)" alt="" />
            <span class="pp-lvl">{{ card.level.level }}</span>
          </div>
          <div class="pp-id">
            <h1>{{ row.nick }}</h1>
            <p class="pp-title">
              {{ L.titles[row.title] || L.titles.newcomer }}
            </p>
          </div>
          <router-link v-if="isMe" :to="{ name: 'profile' }" class="pp-edit">
            {{ L.tabs.customize }}
          </router-link>
          <button
            v-else-if="canReport(row.id)"
            type="button"
            class="pp-edit pp-report"
            @click="
              openReport({ target: row.id, nick: row.nick, place: 'profile' })
            "
          >
            {{ L.reportPlayer }}
          </button>
        </section>

        <div class="pp-grid">
          <div class="pp-cardbox">
            <ProfileCard
              :nick="row.nick"
              :title="L.titles[row.title]"
              :art="card.cardImg || heroImage(card.cardHero || card.favHero)"
              :frame="card.cardFrame"
              :effect="card.cardEffect"
              :motion="card.cardMotion !== false"
              :level="card.level"
              :games="totals.games"
              :winrate="rate"
              :badges="badges"
            />
          </div>
          <section class="pp-stats">
            <StatsPanel
              v-if="card.data"
              :data="card.data"
              :L="L"
              :prefs="card"
            />
            <p v-else class="pp-box pp-note">{{ L.hiddenStats }}</p>
          </section>
        </div>

        <section v-if="row.rating" class="pp-box pp-rating">
          <RatingPanel
            :rating="row.rating"
            :L="L"
            :place="place"
            :field="board.length ? seasonBoard().length : 0"
            :motion="card.cardMotion !== false"
          />
        </section>

        <section class="pp-box">
          <h2>{{ L.tabs.achievements }}</h2>
          <div class="pp-ach">
            <div
              v-for="item in defs"
              :key="item.id"
              class="pp-badge"
              :class="{ dim: !card.done.includes(item.id) }"
            >
              <RogueIcon
                :name="item.icon"
                :metal="metals[item.rarity]"
                size="34px"
              />
              <b>{{ achName(item, lang) }}</b>
            </div>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import RogueIcon from "../RogueIcon.vue";
import ProfileCard from "../ProfileCard.vue";
import StatsPanel from "../StatsPanel.vue";
import RatingPanel from "../RatingPanel.vue";
import { useDraftState } from "../../composables/useDraftState";
import { user } from "../../cloud/useAuth";
import {
  board,
  loadBoard,
  loadPlayer,
  seasonBoard,
} from "../../profile/leaderboard";
import { heroImage } from "../../profile/profileStore";
import { bannerStyleCss } from "../../profile/bannerStyles";
import { profileDict } from "../../profile/profileDict";
import { achName, buildAchievements } from "../../profile/achievements";
import { empty } from "../../profile/matchStats";
import { knownPlayer } from "../../lobby/presence";
import { blankRow } from "../../profile/leaderboard";
import { mainTotals } from "../../profile/publicProfile";
import { canReport, openReport } from "../../cloud/moderation.js";

const { lang } = useDraftState();
const route = useRoute();
const router = useRouter();
const L = computed(() => profileDict[lang.value === "ua" ? "ua" : "en"]);

const metals = {
  common: "bronze",
  rare: "silver",
  epic: "ruby",
  legendary: "gold",
};
const defs = buildAchievements(empty());

const state = ref("loading");
const row = ref(null);
const card = computed(() => row.value.card);
const isMe = computed(() => user.value && row.value.id === user.value.id);

const load = async () => {
  state.value = "loading";
  const id = String(route.params.id);
  let found = await loadPlayer(id);
  if (!found) {
    const known = await knownPlayer(id);
    if (known) found = blankRow(id, known);
  }
  if (id !== String(route.params.id)) return;
  if (!found) {
    state.value = "missing";
    return;
  }
  row.value = found;
  state.value = "ready";
};
watch(() => route.params.id, load, { immediate: true });
const place = computed(() => {
  if (!row.value || !board.value.length) return 0;
  return seasonBoard().find((item) => item.id === row.value.id)?.place || 0;
});
if (!board.value.length) loadBoard();

const totals = computed(() => {
  const data = card.value.data;
  if (!data)
    return { games: row.value.stats.games, wins: row.value.stats.wins };
  return mainTotals(data, card.value.leaguePrimary, card.value.leagueMerge);
});
const rate = computed(() =>
  Math.round((totals.value.wins / Math.max(1, totals.value.games)) * 100),
);
const badges = computed(() =>
  card.value.showcase
    .map((id) => defs.find((item) => item.id === id))
    .filter(Boolean)
    .map((item) => ({
      id: item.id,
      icon: item.icon,
      metal: metals[item.rarity],
    })),
);

const goBack = () => {
  if (window.history.length > 1) router.back();
  else router.push({ name: "leaderboard" });
};
</script>

<style scoped>
.pp {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  background: #0b0f19;
  padding: 60px 14px 60px;
  color: #e2e8f0;
}

.pp-wrap {
  position: relative;
  max-width: 1040px;
  margin: 0 auto;
}

.pp-back,
.pp-edit {
  display: inline-block;
  margin-bottom: 12px;
  padding: 7px 14px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.6);
  color: inherit;
  font-weight: 700;
  text-decoration: none;
}

.pp-report {
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.45);
  cursor: pointer;
}

.pp-note {
  padding: 40px 0;
  text-align: center;
  color: #94a3b8;
}

.pp-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 430px;
  overflow: hidden;
  pointer-events: none;
}

.pp-bg-fill {
  position: absolute;
  inset: 0;
}

.pp-bg img {
  position: absolute;
  display: block;
  opacity: 0.9;
}

.pp-bg-blur {
  inset: -40px;
  width: calc(100% + 80px);
  height: calc(100% + 80px);
  object-fit: cover;
  filter: blur(30px) saturate(1.2);
}

.pp-bg .pp-bg-blur {
  opacity: 0.6;
}

.pp-bg-main {
  top: 0;
  left: 50%;
  height: 100%;
  width: auto;
  max-width: 100%;
  object-fit: contain;
  transform: translateX(-50%);
  -webkit-mask-image: linear-gradient(
    90deg,
    transparent,
    #000 18%,
    #000 82%,
    transparent
  );
  mask-image: linear-gradient(
    90deg,
    transparent,
    #000 18%,
    #000 82%,
    transparent
  );
}

.pp-bg.is-wide .pp-bg-main {
  inset: 0;
  width: 100%;
  object-fit: cover;
  transform: none;
  -webkit-mask-image: none;
  mask-image: none;
}

.pp-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(0deg, #0b0f19, transparent 80%);
}

.pp-head {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 18px;
  margin: 194px 0 24px;
}

.pp-ava {
  position: relative;
  flex: none;
  width: 150px;
  height: 150px;
  padding: 5px;
  box-sizing: border-box;
  border-radius: 50%;
}

.pp-ava img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  background: #0f172a;
}

.pp-lvl {
  position: absolute;
  right: -6px;
  bottom: -6px;
  min-width: 28px;
  padding: 2px 6px;
  box-sizing: border-box;
  border: 2px solid #facc15;
  border-radius: 10px;
  background: #0b0f19;
  color: #facc15;
  font-weight: 900;
  font-size: 13px;
  text-align: center;
}

.pp-id {
  flex: 1;
  min-width: 200px;
}

.pp-id h1 {
  margin: 0;
  font-size: 2.6rem;
  font-weight: 900;
  line-height: 1.1;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.7);
}

.pp-title {
  margin: 2px 0 8px;
  color: #facc15;
  font-weight: 700;
}

.pp-grid {
  display: grid;
  grid-template-columns: minmax(240px, 300px) 1fr;
  gap: 16px;
  margin-bottom: 16px;
  align-items: start;
}

.pp-cardbox {
  padding: 6px 6px 30px;
}

.pp-stats {
  min-width: 0;
}

.pp-rating {
  margin-bottom: 16px;
}

.pp-box {
  padding: 16px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.6);
}

.pp-box h2 {
  margin: 0 0 12px;
  font-size: 1rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.pp-ach {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
}

.pp-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 6px;
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.1);
  text-align: center;
  font-size: 12px;
}

.pp-badge.dim {
  opacity: 0.35;
  filter: grayscale(1);
}

@media (max-width: 720px) {
  .pp-bg {
    height: 340px;
  }
  .pp-head {
    gap: 12px;
    margin-top: 144px;
  }
  .pp-id h1 {
    font-size: 1.6rem;
  }
}

@media (max-width: 760px) {
  .pp-grid {
    grid-template-columns: 1fr;
  }

  .pp-cardbox {
    max-width: 300px;
    margin: 0 auto;
  }
}
</style>
