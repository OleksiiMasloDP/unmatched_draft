<template>
  <div class="cl">
    <div class="cl-head">
      <p class="cl-note">{{ L.note }}</p>
      <router-link :to="{ name: 'battlepass' }" class="cl-link">
        {{ L.bp }} · {{ L.level }} {{ level }} →
      </router-link>
    </div>
    <p v-if="bp.error" class="cl-error">{{ L.error }}</p>
    <div class="cl-grid">
      <div v-for="item in items" :key="item.key" class="cl-item">
        <div class="cl-art">
          <FoilCard
            v-if="item.active === 'holo'"
            :image="src(item.key)"
            foil="foil-holo"
            :size="170"
          />
          <img
            v-else
            :src="src(item.key, item.active === 'alt')"
            :alt="item.name"
            loading="lazy"
          />
        </div>
        <span class="cl-name">{{ item.name }}</span>
        <span class="cl-hero">{{ item.hero }}</span>
        <div class="cl-variants">
          <button
            type="button"
            class="cl-variant"
            :class="{ on: !item.active }"
            :disabled="busy || !item.active"
            @click="reset(item)"
          >
            {{ L.standard }}
          </button>
          <button
            v-for="variant in item.variants"
            :key="variant.tier"
            type="button"
            class="cl-variant"
            :class="{ on: item.activeTier === variant.tier }"
            :disabled="
              busy || variant.tier > level || item.activeTier === variant.tier
            "
            @click="use(variant.tier, item.key)"
          >
            {{ L[variant.kind] }}
            <small v-if="variant.tier > level">
              {{ L.locked }} {{ variant.tier }}
            </small>
          </button>
        </div>
      </div>
    </div>

    <div class="cl-choice">
      <h3>{{ L.choiceTitle }}</h3>
      <p v-if="level < CHOICE_TIER" class="cl-note">
        {{ L.locked }} {{ CHOICE_TIER }}
      </p>
      <template v-else>
        <p class="cl-note">
          {{ choice ? `${L.chosen}: ${title(choice)}` : L.choose }}
        </p>
        <button
          v-if="choice"
          type="button"
          class="cl-variant"
          :disabled="busy"
          @click="use(CHOICE_TIER, choice)"
        >
          {{ L.off }}
        </button>
        <select v-model="heroId" class="cl-select">
          <option v-for="hero in heroes" :key="hero.id" :value="hero.id">
            {{ hero.name }}
          </option>
        </select>
        <div class="cl-pick">
          <button
            v-for="key in heroCards"
            :key="key"
            type="button"
            class="cl-pick-card"
            :class="{ on: key === choice }"
            :disabled="busy || key === choice"
            @click="use(CHOICE_TIER, key)"
          >
            <img :src="src(key)" :alt="title(key)" loading="lazy" />
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import FoilCard from "./FoilCard.vue";
import { CARD_REWARDS, CHOICE_TIER } from "./cardRewards.js";
import { bp, claimTier, equipTier, loadBp } from "./cosmetics.js";
import { useDraftState } from "../composables/useDraftState";

const TEXT = {
  en: {
    note: "Pick how your cards look in your matches. Opponents see it too.",
    bp: "Battle Pass",
    level: "level",
    standard: "Standard",
    alt: "Alt art",
    holo: "Holo",
    locked: "From level",
    error: "Battle Pass is not available right now.",
    choiceTitle: "Holo card of your choice",
    choose: "Pick any card of any hero.",
    chosen: "Holo is on",
    off: "Turn holo off",
  },
  ua: {
    note: "Оберіть, як виглядають ваші карти в матчах. Суперники бачать це теж.",
    bp: "Батлпас",
    level: "рівень",
    standard: "Звичайна",
    alt: "Альт арт",
    holo: "Голо",
    locked: "З рівня",
    error: "Батлпас зараз недоступний.",
    choiceTitle: "Голо-карта на вибір",
    choose: "Оберіть будь-яку карту будь-якого героя.",
    chosen: "Голо увімкнено",
    off: "Вимкнути голо",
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

const items = computed(() => {
  const byKey = new Map();
  for (const reward of CARD_REWARDS) {
    const item = byKey.get(reward.key) || {
      key: reward.key,
      hero: reward.key.split("/")[0],
      name: reward.name,
      variants: [],
    };
    item.variants.push(reward);
    byKey.set(reward.key, item);
  }
  return [...byKey.values()].map((item) => {
    const tier = equipped.value[item.key]?.tier;
    const own = item.variants.find((variant) => variant.tier === tier);
    return {
      ...item,
      activeTier: tier || 0,
      active: own?.kind || (tier === CHOICE_TIER ? "holo" : ""),
    };
  });
});

const choice = computed(
  () =>
    Object.keys(equipped.value).find(
      (slot) => equipped.value[slot]?.tier === CHOICE_TIER,
    ) || "",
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
const reset = (item) => use(item.activeTier, item.key);

const heroes = ref([]);
const heroId = ref("");
const heroCards = computed(() => {
  const hero = heroes.value.find((item) => item.id === heroId.value);
  return hero
    ? hero.files
        .filter((file) => file !== "cover")
        .map((file) => `${hero.dir}/${file}`)
    : [];
});

watch(
  () => level.value >= CHOICE_TIER,
  async (open) => {
    if (!open || heroes.value.length) return;
    const { cardImageSets } = await import("../packDraftData.js");
    heroes.value = cardImageSets().sort((a, b) => a.name.localeCompare(b.name));
    heroId.value = heroes.value[0]?.id || "";
  },
  { immediate: true },
);

onMounted(loadBp);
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
.cl-variants {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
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
.cl-variant small {
  display: block;
  font-weight: 600;
}
.cl-choice {
  margin-top: 24px;
}
.cl-choice h3 {
  font-size: 16px;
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
</style>
