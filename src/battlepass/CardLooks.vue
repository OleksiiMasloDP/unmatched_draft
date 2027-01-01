<template>
  <div class="cl">
    <div class="cl-head">
      <p class="cl-note">{{ L.note }}</p>
      <router-link :to="{ name: 'battlepass' }" class="cl-link">
        {{ L.bp }} · {{ L.level }} {{ level }} →
      </router-link>
    </div>
    <p v-if="bp.error" class="cl-error">{{ L.error }} ({{ bp.error }})</p>

    <div class="cl-bar">
      <span class="cl-count">{{ L.on }}: {{ enabledCount }}</span>
      <span class="cl-saved" role="status">{{ saved ? L.saved : "" }}</span>
      <input
        v-model.trim="query"
        type="search"
        class="cl-search"
        :placeholder="L.search"
        :aria-label="L.search"
      />
    </div>

    <p v-if="!rows.length" class="cl-note">{{ L.nothing }}</p>
    <table v-else class="cl-table">
      <thead>
        <tr>
          <th>{{ L.card }}</th>
          <th>{{ L.alt }}</th>
          <th>{{ L.holo }}</th>
          <th>{{ L.preview }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.key"
          :class="{ active: isOn(row.key, 'alt') || isOn(row.key, 'holo') }"
        >
          <td>
            <div class="cl-card">
              <span class="cl-thumb" :class="{ holo: isOn(row.key, 'holo') }">
                <img
                  :src="src(row.key, isOn(row.key, 'alt'))"
                  alt=""
                  loading="lazy"
                />
              </span>
              <span>
                <b>{{ nameOf(row.key) }}</b>
                <small>{{ heroName(row.key) }}</small>
              </span>
            </div>
          </td>
          <td v-for="look in LOOKS" :key="look" :data-label="L[look]">
            <span
              v-if="look === 'alt' && !rewardOf(row.key, 'alt')"
              class="cl-none"
              >—</span
            >
            <button
              v-else
              type="button"
              role="switch"
              class="cl-switch"
              :class="{ on: isOn(row.key, look) }"
              :aria-checked="isOn(row.key, look)"
              :aria-label="`${L[look]}: ${nameOf(row.key)}`"
              :disabled="isBlocked(row.key, look)"
              @click="toggle(row.key, look)"
            >
              <span class="cl-knob"></span>
              <span class="cl-state">{{ stateText(row.key, look) }}</span>
            </button>
          </td>
          <td>
            <button type="button" class="cl-eye" @click="open(row.key)">
              {{ L.preview }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <button
      type="button"
      class="cl-more"
      :aria-expanded="showAll"
      @click="showAll = !showAll"
    >
      {{ showAll ? "▾" : "▸" }} {{ L.allTitle }}
    </button>
    <template v-if="showAll">
      <p class="cl-note">{{ L.allNote }}</p>
      <select v-model="heroId" class="cl-select" :aria-label="L.search">
        <option v-for="hero in foundHeroes" :key="hero.id" :value="hero.id">
          {{ heroLabel(hero) }}
        </option>
      </select>
      <table class="cl-table">
        <tbody>
          <tr
            v-for="key in heroCards"
            :key="key"
            :class="{ active: isOn(key, 'holo') }"
          >
            <td>
              <div class="cl-card">
                <span class="cl-thumb" :class="{ holo: isOn(key, 'holo') }">
                  <img :src="src(key)" alt="" loading="lazy" />
                </span>
                <b>{{ nameOf(key) }}</b>
              </div>
            </td>
            <td :data-label="L.holo">
              <button
                type="button"
                role="switch"
                class="cl-switch"
                :class="{ on: isOn(key, 'holo') }"
                :aria-checked="isOn(key, 'holo')"
                :aria-label="`${L.holo}: ${nameOf(key)}`"
                :disabled="isBlocked(key, 'holo')"
                @click="toggle(key, 'holo')"
              >
                <span class="cl-knob"></span>
                <span class="cl-state">{{ stateText(key, "holo") }}</span>
              </button>
            </td>
            <td>
              <button type="button" class="cl-eye" @click="open(key)">
                {{ L.preview }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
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
          <b>{{ nameOf(viewing.key) }} · {{ heroName(viewing.key) }}</b>
          <div class="cl-compare">
            <figure>
              <img :src="src(viewing.key)" :alt="L.before" />
              <figcaption>{{ L.before }}</figcaption>
            </figure>
            <span class="cl-arrow">→</span>
            <figure>
              <FoilCard
                v-if="viewing.holo"
                :image="src(viewing.key, viewing.alt)"
                foil="foil-holo"
                :size="260"
              />
              <img v-else :src="src(viewing.key, viewing.alt)" :alt="L.after" />
              <figcaption>{{ L.after }}</figcaption>
            </figure>
          </div>
          <div class="cl-checks">
            <label v-if="rewardOf(viewing.key, 'alt')">
              <input v-model="viewing.alt" type="checkbox" />
              {{ L.alt }}
            </label>
            <label>
              <input v-model="viewing.holo" type="checkbox" />
              {{ L.holo }}
            </label>
          </div>
          <p class="cl-note">{{ L.previewNote }}</p>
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

const LOOKS = ["alt", "holo"];

const TEXT = {
  en: {
    note: "Pick how your cards look in your matches. Opponents see it too.",
    bp: "Battle Pass",
    level: "level",
    card: "Card",
    alt: "Alt art",
    holo: "Holo",
    preview: "Preview",
    search: "Search a hero",
    nothing: "No Battle Pass cards for this hero.",
    on: "Turned on",
    saved: "Saved ✓",
    yes: "On",
    no: "Off",
    locked: "level",
    allTitle: "Holo card of your choice (level 29)",
    allNote: "Any card of any hero. Only one can be holo this way.",
    before: "Standard",
    after: "With the changes",
    previewNote: "Preview only. Turn it on with the switches in the table.",
    close: "Close",
    error: "Battle Pass is not available right now.",
  },
  ua: {
    note: "Оберіть, як виглядають ваші карти в матчах. Суперники бачать це теж.",
    bp: "Батлпас",
    level: "рівень",
    card: "Карта",
    alt: "Альт арт",
    holo: "Голо",
    preview: "Превʼю",
    search: "Пошук за героєм",
    nothing: "У цього героя немає карт у батлпасі.",
    on: "Увімкнено",
    saved: "Збережено ✓",
    yes: "Увімк.",
    no: "Вимк.",
    locked: "рівень",
    allTitle: "Голо-карта на вибір (29 рівень)",
    allNote: "Будь-яка карта будь-якого героя. Так голо може бути лише одна.",
    before: "Звичайна",
    after: "Зі змінами",
    previewNote: "Це лише перегляд. Вмикається перемикачами в таблиці.",
    close: "Закрити",
    error: "Батлпас зараз недоступний.",
  },
};

const { lang } = useDraftState();
const L = computed(() => TEXT[lang.value === "ua" ? "ua" : "en"]);

const busy = ref(false);
const saved = ref(false);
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
const use = async (tier, key) => {
  if (busy.value) return;
  busy.value = true;
  saved.value = false;
  bp.error = "";
  try {
    if (!(bp.state?.claimed || []).includes(tier)) await claimTier(tier);
    await equipTier(tier, tier === CHOICE_TIER ? key : "");
    saved.value = true;
  } catch (error) {
    bp.error = String(error?.message || error);
  } finally {
    busy.value = false;
  }
};
const heroes = ref([]);
const showAll = ref(false);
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

const rows = computed(() =>
  [...new Set(CARD_REWARDS.map((reward) => reward.key))]
    .filter((key) => {
      const hero = heroOfKey(key);
      return hero ? heroMatches(hero) : matches(key);
    })
    .map((key) => ({ key })),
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
const stateText = (key, look) => {
  if (isOn(key, look)) return L.value.yes;
  const tier = tierOf(key, look);
  return tier > level.value ? `🔒 ${L.value.locked} ${tier}` : L.value.no;
};
const enabledCount = computed(
  () =>
    Object.values(equipped.value).filter(
      (entry) =>
        entry.tier === CHOICE_TIER ||
        CARD_REWARDS.some((reward) => reward.tier === entry.tier),
    ).length,
);
const toggle = (key, look) =>
  use(entryOf(key, look)?.tier || tierOf(key, look), key);
const open = (key) => {
  viewing.value = {
    key,
    alt: Boolean(rewardOf(key, "alt")),
    holo: !rewardOf(key, "alt") || isOn(key, "holo"),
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
.cl-head,
.cl-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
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
.cl-count {
  font-weight: 800;
}
.cl-saved {
  flex: 1;
  color: #22c55e;
  font-weight: 800;
}
.cl-search,
.cl-select {
  padding: 8px 12px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  background: #0f172a;
  color: #fff;
}
.cl-select {
  margin: 10px 0;
}
.cl-table {
  width: 100%;
  border-collapse: collapse;
}
.cl-table th {
  padding: 8px;
  color: var(--mut);
  font-size: 12px;
  text-align: left;
}
.cl-table td {
  padding: 8px;
  border-top: 1px solid rgba(148, 163, 184, 0.2);
  vertical-align: middle;
}
.cl-table tr.active td {
  background: rgba(34, 197, 94, 0.1);
}
.cl-table tr.active td:first-child {
  box-shadow: inset 3px 0 0 #22c55e;
}
.cl-card {
  display: flex;
  align-items: center;
  gap: 10px;
}
.cl-card b,
.cl-card small {
  display: block;
}
.cl-card small {
  color: var(--mut);
}
.cl-thumb {
  position: relative;
  display: block;
  flex: none;
  width: 44px;
}
.cl-thumb img {
  display: block;
  width: 100%;
  border-radius: 4px;
}
.cl-thumb.holo::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 4px;
  background: linear-gradient(
    115deg,
    rgba(255, 0, 128, 0.35),
    rgba(0, 255, 255, 0.35),
    rgba(255, 255, 0, 0.35)
  );
  mix-blend-mode: screen;
}
.cl-none {
  color: var(--mut);
}
.cl-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
}
.cl-switch:disabled {
  cursor: default;
  opacity: 0.45;
}
.cl-knob {
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: 10px;
  background: #475569;
  transition: background 0.15s;
}
.cl-knob::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.15s;
}
.cl-switch.on .cl-knob {
  background: #22c55e;
}
.cl-switch.on .cl-knob::after {
  transform: translateX(16px);
}
.cl-eye,
.cl-more {
  padding: 6px 12px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}
.cl-more {
  margin-top: 18px;
  margin-bottom: 8px;
  font-size: 14px;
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
  gap: 12px;
  margin: auto;
  padding: 24px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 16px;
  background: #121828;
  color: #fff;
}
.cl-compare {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.cl-compare figure {
  margin: 0;
  text-align: center;
}
.cl-compare img {
  width: 260px;
  max-width: 100%;
  border-radius: 12px;
}
.cl-compare figcaption {
  margin-top: 8px;
  font-weight: 800;
}
.cl-arrow {
  font-size: 28px;
}
.cl-checks {
  display: flex;
  gap: 20px;
  font-weight: 800;
}
.cl-checks input {
  margin-right: 6px;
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
@media (max-width: 600px) {
  .cl-table thead {
    display: none;
  }
  .cl-table tr {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    border-top: 1px solid rgba(148, 163, 184, 0.2);
  }
  .cl-table td {
    border: 0;
  }
  .cl-table td:first-child {
    grid-column: 1 / -1;
  }
  .cl-table td[data-label]::before {
    content: attr(data-label);
    display: block;
    color: var(--mut);
    font-size: 11px;
  }
  .cl-compare img {
    width: 200px;
  }
}
</style>
