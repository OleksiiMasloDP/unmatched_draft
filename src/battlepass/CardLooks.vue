<template>
  <div class="cl">
    <div class="cl-head">
      <p class="cl-note">{{ L.note }}</p>
      <router-link :to="{ name: 'battlepass' }" class="cl-link">
        {{ L.bp }} · {{ L.level }} {{ level }} →
      </router-link>
    </div>
    <p v-if="bp.error" class="cl-error">{{ L.error }}</p>

    <div class="cl-bar">
      <div class="cl-tabs">
        <button
          v-for="item in KINDS"
          :key="item"
          type="button"
          class="cl-tab"
          :class="{ on: kind === item }"
          @click="kind = item"
        >
          {{ L.tabs[item] }}
        </button>
      </div>
      <input
        v-model.trim="query"
        type="search"
        class="cl-search"
        :placeholder="L.search"
        :aria-label="L.search"
      />
    </div>

    <h3 class="cl-title">{{ L.rewards }}</h3>
    <p v-if="!rewards.length" class="cl-note">{{ L.nothing }}</p>
    <div class="cl-grid">
      <div v-for="item in rewards" :key="item.key" class="cl-item">
        <button type="button" class="cl-art" @click="open(item.key, kind)">
          <FoilCard
            v-if="kind === 'holo'"
            :image="src(item.key, isOn(item.key, 'alt'))"
            foil="foil-holo"
            :size="170"
          />
          <img
            v-else
            :src="src(item.key, true)"
            :alt="item.name"
            loading="lazy"
          />
        </button>
        <span class="cl-name">{{ item.name }}</span>
        <span class="cl-hero">{{ heroName(item.key) }}</span>
        <button
          type="button"
          class="cl-variant"
          :class="{ on: isOn(item.key, kind) }"
          :disabled="isBlocked(item.key, kind)"
          @click="toggle(item.key, kind)"
        >
          {{ actionText(item.key, kind) }}
        </button>
      </div>
    </div>

    <template v-if="kind === 'holo'">
      <h3 class="cl-title">{{ L.allTitle }}</h3>
      <p class="cl-note">
        {{ L.allNote }}
        <template v-if="choice">
          {{ L.chosen }}: {{ heroName(choice) }}, {{ title(choice) }}.
        </template>
      </p>
      <select v-model="heroId" class="cl-select">
        <option v-for="hero in foundHeroes" :key="hero.id" :value="hero.id">
          {{ heroLabel(hero) }}
        </option>
      </select>
      <div class="cl-pick">
        <button
          v-for="key in heroCards"
          :key="key"
          type="button"
          class="cl-pick-card"
          :class="{ on: key === choice }"
          @click="open(key, 'holo')"
        >
          <img :src="src(key)" :alt="title(key)" loading="lazy" />
        </button>
      </div>
    </template>

    <Teleport to="body">
      <div v-if="viewing" class="cl-modal" @click.self="viewing = null">
        <div class="cl-box">
          <button
            type="button"
            class="cl-close"
            :aria-label="L.close"
            @click="viewing = null"
          >
            ✕
          </button>
          <FoilCard
            v-if="viewing.holo"
            :image="src(viewing.key, viewing.alt)"
            foil="foil-holo"
            :size="300"
          />
          <img
            v-else
            :src="src(viewing.key, viewing.alt)"
            :alt="title(viewing.key)"
            class="cl-big"
          />
          <span class="cl-name">{{ nameOf(viewing.key) }}</span>
          <span class="cl-hero">{{ heroName(viewing.key) }}</span>
          <div class="cl-tabs">
            <template v-if="rewardOf(viewing.key, 'alt')">
              <button
                type="button"
                class="cl-tab"
                :class="{ on: !viewing.alt }"
                @click="viewing.alt = false"
              >
                {{ L.standard }}
              </button>
              <button
                type="button"
                class="cl-tab"
                :class="{ on: viewing.alt }"
                @click="viewing.alt = true"
              >
                {{ L.alt }}
              </button>
            </template>
            <button
              type="button"
              class="cl-tab"
              :class="{ on: viewing.holo }"
              :aria-pressed="viewing.holo"
              @click="viewing.holo = !viewing.holo"
            >
              ✦ {{ L.holo }}
            </button>
          </div>
          <button
            v-for="look in actionsOf(viewing)"
            :key="look"
            type="button"
            class="cl-variant"
            :class="{ on: isOn(viewing.key, look) }"
            :disabled="isBlocked(viewing.key, look)"
            @click="toggle(viewing.key, look)"
          >
            {{ L[look] }}: {{ actionText(viewing.key, look) }}
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { UA_HEROES } from "../cardsUa/names.js";
import FoilCard from "./FoilCard.vue";
import { CARD_REWARDS, CHOICE_TIER } from "./cardRewards.js";
import { bp, claimTier, equipTier, loadBp } from "./cosmetics.js";
import { useDraftState } from "../composables/useDraftState";

const KINDS = ["alt", "holo"];

const TEXT = {
  en: {
    note: "Pick how your cards look in your matches. Opponents see it too.",
    bp: "Battle Pass",
    level: "level",
    tabs: { alt: "Alt art", holo: "Holo" },
    standard: "Standard",
    alt: "Alt art",
    holo: "Holo",
    search: "Search a hero",
    rewards: "Battle Pass cards",
    nothing: "No Battle Pass cards for this hero.",
    enable: "Turn on",
    enabled: "On · turn off",
    locked: "From level",
    allTitle: "Any card in holo",
    allNote: "Preview any card. From level 29 one of them can be yours.",
    chosen: "Your pick",
    close: "Close",
    error: "Battle Pass is not available right now.",
  },
  ua: {
    note: "Оберіть, як виглядають ваші карти в матчах. Суперники бачать це теж.",
    bp: "Батлпас",
    level: "рівень",
    tabs: { alt: "Альт арти", holo: "Голо" },
    standard: "Звичайна",
    alt: "Альт арт",
    holo: "Голо",
    search: "Пошук за героєм",
    rewards: "Карти батлпаса",
    nothing: "У цього героя немає карт у батлпасі.",
    enable: "Увімкнути",
    enabled: "Увімкнено · вимкнути",
    locked: "З рівня",
    allTitle: "Будь-яка карта в голо",
    allNote:
      "Подивіться будь-яку карту. З 29 рівня одна з них може стати вашою.",
    chosen: "Ваш вибір",
    close: "Закрити",
    error: "Батлпас зараз недоступний.",
  },
};

const { lang } = useDraftState();
const L = computed(() => TEXT[lang.value === "ua" ? "ua" : "en"]);

const busy = ref(false);
const level = computed(() =>
  Math.min(
    30,
    1 + Math.floor((bp.state?.xp || 0) / (bp.state?.perLevel || 1000)),
  ),
);
const equipped = computed(() => bp.state?.equipped || {});

const title = (key) => {
  const name = key.split("/")[1].replace(/_/g, " ");
  return name.charAt(0).toUpperCase() + name.slice(1);
};
const src = (key, alt = false) =>
  encodeURI(
    `${import.meta.env.BASE_URL}images/cards/${key}${alt ? "_alt" : ""}.webp`,
  );

const entryOf = (key, look) => {
  const plain = equipped.value[key];
  const own = rewardOf(key, look);
  if (look === "alt") return own && plain?.tier === own.tier ? plain : null;
  if (equipped.value[`holo:${key}`]) return equipped.value[`holo:${key}`];
  const legacy = plain?.tier === CHOICE_TIER || plain?.tier === own?.tier;
  return plain && legacy ? plain : null;
};
const choice = computed(() =>
  (
    Object.keys(equipped.value).find(
      (slot) => equipped.value[slot]?.tier === CHOICE_TIER,
    ) || ""
  ).replace(/^holo:/, ""),
);

const use = async (tier, key) => {
  if (busy.value) return;
  busy.value = true;
  try {
    if (!(bp.state?.claimed || []).includes(tier)) await claimTier(tier);
    await equipTier(tier, tier === CHOICE_TIER ? key : "");
  } catch (error) {
    bp.error = String(error?.message || error);
  } finally {
    busy.value = false;
  }
};
const heroes = ref([]);
const kind = ref("alt");
const query = ref("");
const heroId = ref("");
const viewing = ref(null);

const heroOfKey = (key) =>
  heroes.value.find((hero) => hero.dir === key.split("/")[0]);
const heroLabel = (hero) =>
  (lang.value === "ua" && UA_HEROES[hero.id]?.name) || hero.name;
const heroName = (key) => {
  const hero = heroOfKey(key);
  return hero ? heroLabel(hero) : key.split("/")[0];
};
const matches = (text) =>
  text.toLowerCase().includes(query.value.toLowerCase());
const heroMatches = (hero) =>
  [hero.name, hero.dir, UA_HEROES[hero.id]?.name || ""].some(matches);

const rewards = computed(() =>
  CARD_REWARDS.filter((reward) => {
    if (reward.kind !== kind.value) return false;
    const hero = heroOfKey(reward.key);
    return hero ? heroMatches(hero) : matches(reward.key);
  }),
);
const foundHeroes = computed(() => heroes.value.filter(heroMatches));
watch(foundHeroes, (found) => {
  if (!found.some((hero) => hero.id === heroId.value))
    heroId.value = found[0]?.id || "";
});
const heroCards = computed(() => {
  const hero = foundHeroes.value.find((item) => item.id === heroId.value);
  return hero
    ? hero.files
        .filter((file) => file !== "cover")
        .map((file) => `${hero.dir}/${file}`)
    : [];
});

const rewardOf = (key, look) =>
  CARD_REWARDS.find((reward) => reward.key === key && reward.kind === look);
const nameOf = (key) =>
  CARD_REWARDS.find((reward) => reward.key === key)?.name || title(key);
const tierOf = (key, look) => rewardOf(key, look)?.tier || CHOICE_TIER;
const isOn = (key, look) => Boolean(entryOf(key, look));
const isBlocked = (key, look) =>
  busy.value || (!isOn(key, look) && tierOf(key, look) > level.value);
const actionText = (key, look) => {
  if (isOn(key, look)) return L.value.enabled;
  const tier = tierOf(key, look);
  return tier > level.value ? `${L.value.locked} ${tier}` : L.value.enable;
};
const toggle = (key, look) =>
  use(entryOf(key, look)?.tier || tierOf(key, look), key);
const actionsOf = (view) => [
  ...(view.alt ? ["alt"] : []),
  ...(view.holo ? ["holo"] : []),
];
const open = (key, look) => {
  viewing.value = {
    key,
    alt: look === "alt" || isOn(key, "alt"),
    holo: look === "holo" || isOn(key, "holo"),
  };
};

const onKey = (event) => {
  if (event.key === "Escape") viewing.value = null;
};

onMounted(async () => {
  window.addEventListener("keydown", onKey);
  loadBp();
  const { cardImageSets } = await import("../packDraftData.js");
  heroes.value = cardImageSets().sort((a, b) => a.name.localeCompare(b.name));
});
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<style scoped>
.cl-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}
.cl-note {
  margin: 0;
  color: var(--mut);
  font-size: 13px;
}
.cl-error {
  color: #f87171;
}
.cl-link {
  padding: 8px 14px;
  border: 1px solid #f59e0b;
  border-radius: 10px;
  color: #fbbf24;
  font-weight: 800;
  text-decoration: none;
}
.cl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}
.cl-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}
.cl-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
}
.cl-tabs {
  display: flex;
  gap: 4px;
}
.cl-tab {
  padding: 8px 18px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font-weight: 800;
  cursor: pointer;
}
.cl-tab.on {
  border-color: #f59e0b;
  background: rgba(245, 158, 11, 0.18);
}
.cl-search {
  flex: 0 1 260px;
  padding: 8px 12px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  background: #0f172a;
  color: #fff;
}
.cl-title {
  margin: 20px 0 10px;
  font-size: 16px;
}
.cl-art {
  padding: 0;
  border: 0;
  background: none;
  cursor: zoom-in;
}
.cl-art img {
  display: block;
  width: 170px;
  border-radius: 10px;
}
.cl-name {
  font-weight: 800;
}
.cl-hero {
  color: var(--mut);
  font-size: 12px;
}
.cl-variant {
  padding: 6px 10px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}
.cl-variant:disabled {
  cursor: default;
  opacity: 0.45;
}
.cl-variant.on {
  border-color: #22c55e;
  background: rgba(34, 197, 94, 0.18);
  opacity: 1;
}
.cl-select {
  display: block;
  margin: 10px 0;
  padding: 6px 10px;
  border-radius: 8px;
  background: #0f172a;
  color: #fff;
}
.cl-pick {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
}
.cl-pick-card {
  padding: 2px;
  border: 2px solid transparent;
  border-radius: 10px;
  background: transparent;
  cursor: pointer;
}
.cl-pick-card.on {
  border-color: #a855f7;
}
.cl-pick-card img {
  width: 100%;
  border-radius: 8px;
}
.cl-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  padding: 16px;
  overflow: auto;
  background: rgba(2, 6, 23, 0.86);
}
.cl-box {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin: auto;
  padding: 24px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 16px;
  background: #121828;
  color: #fff;
}
.cl-big {
  width: 300px;
  max-width: 100%;
  border-radius: 14px;
}
.cl-close {
  position: absolute;
  top: 6px;
  right: 10px;
  border: 0;
  background: none;
  color: #fff;
  font-size: 18px;
  cursor: pointer;
}
</style>
