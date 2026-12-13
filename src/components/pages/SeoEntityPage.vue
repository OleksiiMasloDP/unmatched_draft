<template>
  <div class="entity-page container">
    <nav class="entity-crumbs">
      <router-link :to="{ name: 'home' }">{{ crumbs.home }}</router-link>
      <span>/</span>
      <router-link :to="{ name: hubRoute }">{{ crumbs.hub }}</router-link>
    </nav>

    <p v-if="status === 'loading'" class="entity-note">…</p>

    <template v-else-if="status === 'missing'">
      <h1 class="page-main-title">{{ crumbs.notFound }}</h1>
      <router-link :to="{ name: hubRoute }" class="entity-link">
        {{ crumbs.hub }}
      </router-link>
    </template>

    <template v-else-if="content">
      <header class="entity-hero" :class="'is-' + kind" :style="heroStyle">
        <img
          v-if="content.image"
          class="entity-hero-img"
          :src="content.image.src"
          :alt="content.image.alt"
        />
        <div class="entity-hero-text">
          <h1 class="entity-title">{{ content.h1 }}</h1>
          <div v-if="content.meta" class="entity-chips">
            <span
              v-if="tierOf(content.meta.rank)"
              class="entity-tier"
              :class="'t-' + tierOf(content.meta.rank)"
            >
              {{ crumbs.tier }} {{ tierOf(content.meta.rank) }}
            </span>
            <span v-if="content.meta.elo" class="entity-chip">
              <b>Elo {{ content.meta.elo }}</b>
            </span>
            <span v-if="content.meta.rank" class="entity-chip">
              #{{ content.meta.rank }} / {{ content.meta.total }}
            </span>
            <span v-if="content.meta.set" class="entity-chip">
              {{ content.meta.set }}
            </span>
            <span v-if="content.meta.complexity" class="entity-chip">
              {{ crumbs.complexity }}
              <i
                v-for="n in 5"
                :key="n"
                class="entity-dot"
                :class="{ on: n <= content.meta.complexity }"
              ></i>
            </span>
            <template v-if="kind === 'map'">
              <span class="entity-chip is-good"
                >▲ {{ content.meta.favored }}</span
              >
              <span class="entity-chip">● {{ content.meta.neutral }}</span>
              <span class="entity-chip is-bad"
                >▼ {{ content.meta.disfavored }}</span
              >
            </template>
          </div>
          <p class="entity-intro">{{ content.intro }}</p>
        </div>
      </header>

      <div v-if="kind === 'heroes'" class="entity-switch">
        <button
          v-for="mode in ['tier', 'set']"
          :key="mode"
          type="button"
          :class="{ on: hubView === mode }"
          @click="hubView = mode"
        >
          {{ mode === "tier" ? crumbs.byTier : crumbs.bySet }}
        </button>
      </div>

      <template v-if="kind === 'heroes' && hubView === 'tier'">
        <section
          v-for="row in tierRows"
          :key="row.tier"
          class="entity-tier-row"
        >
          <div class="entity-tier-label" :class="'t-' + row.tier">
            {{ row.tier === "new" ? "?" : row.tier }}
          </div>
          <div class="entity-tiles is-hero">
            <router-link
              v-for="hero in row.heroes"
              :key="hero.slug"
              class="tile-hero"
              :to="`/heroes/${hero.slug}`"
            >
              <img :src="hero.image" :alt="hero.name" loading="lazy" />
              <b>{{ hero.name }}</b>
              <small>{{ hero.elo ? `Elo ${hero.elo}` : crumbs.noData }}</small>
            </router-link>
          </div>
        </section>
      </template>

      <div v-else class="entity-grid">
        <section
          v-for="block in content.blocks"
          :key="block.h2"
          class="entity-block"
          :class="{
            'is-wide':
              block.kind !== 'paragraphs' &&
              kind !== 'maps' &&
              kind !== 'heroes',
            ['tone-' + block.tone]: block.tone,
          }"
        >
          <h2 class="entity-h2">
            <span v-if="block.tone" class="entity-tone"></span>
            {{ block.h2 }}
          </h2>

          <ul v-if="block.kind === 'paragraphs'" class="entity-points">
            <li v-for="(text, index) in block.items" :key="index">
              {{ text }}
            </li>
          </ul>

          <div v-else-if="block.kind === 'cards'" class="entity-cards">
            <figure
              v-for="item in block.items"
              :key="item.src"
              class="entity-card"
            >
              <img
                :src="item.src"
                :alt="item.alt"
                loading="lazy"
                decoding="async"
              />
              <figcaption>{{ item.text }}</figcaption>
            </figure>
          </div>

          <div v-else-if="block.tile === 'map'" class="entity-tiles is-map">
            <component
              :is="item.path ? 'router-link' : 'div'"
              v-for="item in block.items"
              :key="item.text"
              class="tile-map"
              :to="item.path || undefined"
            >
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.text"
                loading="lazy"
              />
              <span class="tile-map-name">{{ item.text }}</span>
              <span v-if="item.good !== undefined" class="tile-map-stats">
                <i class="is-good">▲ {{ item.good }}</i>
                <i class="is-bad">▼ {{ item.bad }}</i>
              </span>
            </component>
          </div>

          <div
            v-else-if="block.tile === 'matchup'"
            class="entity-tiles is-matchup"
          >
            <component
              :is="item.path ? 'router-link' : 'div'"
              v-for="item in block.items"
              :key="item.text"
              class="tile-matchup"
              :to="item.path || undefined"
            >
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.text"
                loading="lazy"
              />
              <span class="tile-matchup-text">
                <b>{{ item.text }}</b>
                <span class="tile-bar">
                  <i :style="{ width: item.value + '%' }"></i>
                </span>
                <small>{{ item.note }}</small>
              </span>
            </component>
          </div>

          <div v-else-if="block.tile === 'hero'" class="entity-tiles is-hero">
            <component
              :is="item.path ? 'router-link' : 'div'"
              v-for="item in block.items"
              :key="item.text"
              class="tile-hero"
              :to="item.path || undefined"
            >
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.text"
                loading="lazy"
              />
              <b>{{ item.text }}</b>
              <small v-if="item.note">{{ item.note }}</small>
            </component>
          </div>

          <ul v-else class="entity-list">
            <li v-for="item in block.items" :key="item.text">
              <router-link v-if="item.path" :to="item.path">{{
                item.text
              }}</router-link>
              <span v-else>{{ item.text }}</span>
              <span v-if="item.note" class="entity-note-inline">
                · {{ item.note }}</span
              >
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import { applySeoContent } from "../../seo.js";
import { loadGuide, loadSeoModel } from "../../seoClient.js";
import {
  heroContent,
  heroesHubContent,
  mapContent,
  mapsHubContent,
} from "../../seoData.js";

const props = defineProps({
  kind: { type: String, required: true },
  slug: { type: String, default: "" },
});

const { lang } = useDraftState();
const status = ref("loading");
const model = ref(null);
const guide = ref(null);

const isHero = computed(() => props.kind === "hero" || props.kind === "heroes");
const hubRoute = computed(() => (isHero.value ? "heroes" : "map-list"));

const crumbs = computed(() =>
  lang.value === "ua"
    ? {
        home: "Головна",
        hub: isHero.value ? "Усі герої" : "Усі мапи",
        notFound: "Сторінку не знайдено",
        tier: "Тір",
        complexity: "Складність",
        byTier: "За тірами",
        noData: "Недостатньо даних",
        bySet: "За наборами",
      }
    : {
        home: "Home",
        hub: isHero.value ? "All heroes" : "All maps",
        notFound: "Page not found",
        tier: "Tier",
        complexity: "Complexity",
        byTier: "By tier",
        noData: "Not enough data",
        bySet: "By set",
      },
);

const hubView = ref("tier");
const TIERS = [
  ["S", 0.1],
  ["A", 0.3],
  ["B", 0.6],
  ["C", 0.85],
  ["D", 1],
];

const tierOf = (rank) => {
  const total = model.value?.heroes.filter((hero) => hero.elo).length || 0;
  if (!rank || !total) return "";
  const share = rank / total;
  return TIERS.find(([, limit]) => share <= limit)?.[0] || "D";
};

const tierRows = computed(() => {
  if (!model.value) return [];
  return TIERS.map(([tier]) => ({
    tier,
    heroes: model.value.heroes.filter((hero) => tierOf(hero.rank) === tier),
  }))
    .concat({
      tier: "new",
      heroes: model.value.heroes.filter((hero) => !hero.elo),
    })
    .filter((row) => row.heroes.length);
});

const heroStyle = computed(() =>
  content.value?.image && props.kind === "map"
    ? { "--entity-bg": `url("${content.value.image.src}")` }
    : {},
);

const entity = computed(() => {
  if (!model.value) return null;
  if (props.kind === "hero")
    return model.value.heroBySlug.get(props.slug) || null;
  if (props.kind === "map")
    return model.value.mapBySlug.get(props.slug) || null;
  return {};
});

const content = computed(() => {
  if (!model.value || !entity.value) return null;
  const language = lang.value === "ua" ? "ua" : "en";
  if (props.kind === "hero") {
    return heroContent(model.value, entity.value, guide.value, language);
  }
  if (props.kind === "map")
    return mapContent(model.value, entity.value, language);
  return props.kind === "heroes"
    ? heroesHubContent(model.value, language)
    : mapsHubContent(model.value, language);
});

async function load() {
  status.value = "loading";
  guide.value = null;
  try {
    model.value = await loadSeoModel();
  } catch {
    status.value = "missing";
    return;
  }
  if (!entity.value) {
    status.value = "missing";
    return;
  }
  if (props.kind === "hero") guide.value = await loadGuide(entity.value.name);
  status.value = "ready";
}

watch(() => [props.kind, props.slug], load, { immediate: true });

// title/description/canonical під поточну сторінку й мову
watch(
  [content, status],
  ([page, state]) => {
    if (state === "missing") applySeoContent(null);
    else if (page) applySeoContent(page, lang.value);
  },
  { immediate: true },
);
</script>

<style scoped>
.entity-page {
  max-width: 1100px;
  padding: 1.5rem 1rem 3rem;
}

.entity-crumbs {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
  color: var(--text-dim);
  font-size: 13px;
  font-weight: 700;
}

.entity-crumbs a,
.entity-link,
.entity-list a {
  color: #7aa2ff;
  text-decoration: none;
}

.entity-crumbs a:hover,
.entity-link:hover,
.entity-list a:hover {
  text-decoration: underline;
}

.entity-hero {
  position: relative;
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 22px;
  padding: 22px;
  overflow: hidden;
  border: 1px solid var(--border-medium);
  border-radius: 22px;
  background:
    radial-gradient(circle at 0% 0%, rgba(79, 124, 255, 0.28), transparent 55%),
    radial-gradient(
      circle at 100% 100%,
      rgba(192, 132, 252, 0.18),
      transparent 55%
    ),
    rgba(var(--bg-slate-rgb), 0.85);
}

.entity-hero.is-map {
  background:
    linear-gradient(90deg, rgba(15, 23, 42, 0.96) 35%, rgba(15, 23, 42, 0.7)),
    var(--entity-bg) center / cover;
}

.entity-hero-img {
  flex: none;
  width: 180px;
  height: 180px;
  border: 3px solid rgba(255, 255, 255, 0.14);
  border-radius: 20px;
  object-fit: cover;
  object-position: top;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.5);
}

.entity-hero.is-map .entity-hero-img {
  width: 300px;
  height: auto;
  aspect-ratio: 16 / 11;
  object-fit: contain;
  background: rgba(0, 0, 0, 0.3);
}

.entity-hero.is-heroes .entity-hero-img,
.entity-hero.is-maps .entity-hero-img {
  display: none;
}

.entity-hero-text {
  min-width: 0;
}

.entity-title {
  margin: 0 0 10px;
  color: var(--text-white);
  font-family:
    system-ui,
    -apple-system,
    sans-serif;
  font-size: clamp(1.8rem, 4vw, 2.8rem);
  font-weight: 800;
  line-height: 1.1;
  text-transform: uppercase;
  letter-spacing: -0.5px;
}

.entity-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.entity-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border: 1px solid var(--border-medium);
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.25);
  color: var(--text-light);
  font-size: 12.5px;
  font-weight: 700;
}

.entity-chip b {
  color: #fff;
}

.entity-chip.is-good,
.tile-map-stats .is-good {
  color: #4ade80;
}

.entity-chip.is-bad,
.tile-map-stats .is-bad {
  color: #f87171;
}

.entity-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(148, 163, 184, 0.35);
}

.entity-dot.on {
  background: #facc15;
}

.entity-tier,
.entity-tier-label {
  display: inline-grid;
  place-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  color: #0b1220;
  font-size: 12.5px;
  font-weight: 900;
}

.t-S {
  background: #facc15;
}

.t-A {
  background: #4ade80;
}

.t-B {
  background: #60a5fa;
}

.t-C {
  background: #c084fc;
}

.t-D {
  background: #94a3b8;
}

.t-new {
  background: #475569;
}

.entity-intro {
  max-width: 720px;
  margin: 0;
  color: var(--text-muted);
  font-size: 15px;
  line-height: 1.55;
}

.entity-switch {
  display: inline-flex;
  gap: 4px;
  margin-bottom: 16px;
  padding: 4px;
  border: 1px solid var(--border-light);
  border-radius: 12px;
  background: rgba(var(--bg-dark-rgb), 0.5);
}

.entity-switch button {
  padding: 7px 16px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 800;
}

.entity-switch button.on {
  background: #e2e8f0;
  color: #0b1220;
}

.entity-tier-row {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 14px;
  margin-bottom: 12px;
  padding: 12px;
  border: 1px solid var(--border-light);
  border-radius: 18px;
  background: rgba(var(--bg-slate-rgb), 0.7);
}

.entity-tier-label {
  align-self: stretch;
  border-radius: 12px;
  font-size: 28px;
}

.entity-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 14px;
}

.entity-block {
  padding: 18px;
  border: 1px solid var(--border-light);
  border-radius: 18px;
  background: rgba(var(--bg-slate-rgb), 0.75);
}

.entity-block.is-wide {
  grid-column: 1 / -1;
}

.entity-h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  color: #fff;
  font-size: 1.15rem;
  font-weight: 900;
}

.entity-tone {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.tone-good .entity-tone {
  background: #4ade80;
  box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.18);
}

.tone-bad .entity-tone {
  background: #f87171;
  box-shadow: 0 0 0 4px rgba(248, 113, 113, 0.18);
}

.entity-points {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.entity-points li {
  position: relative;
  padding-left: 16px;
  color: var(--text-light);
  font-size: 14px;
  line-height: 1.55;
}

.entity-points li::before {
  content: "";
  position: absolute;
  top: 0.6em;
  left: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #7aa2ff;
}

.entity-tiles {
  display: grid;
  gap: 10px;
}

.entity-tiles.is-hero {
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
}

.entity-tiles.is-map {
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
}

.entity-tiles.is-matchup {
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}

.tile-hero,
.tile-map,
.tile-matchup {
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.15s,
    border-color 0.15s;
}

.tile-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 6px 10px;
  border: 1px solid var(--border-light);
  border-radius: 14px;
  background: rgba(var(--bg-dark-rgb), 0.45);
  text-align: center;
}

.tile-hero img {
  width: 100%;
  aspect-ratio: 1;
  margin-bottom: 6px;
  border-radius: 10px;
  object-fit: cover;
  object-position: top;
}

.tile-hero b {
  overflow: hidden;
  width: 100%;
  color: #fff;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tile-hero small,
.tile-matchup small {
  color: var(--text-dim);
  font-size: 11.5px;
  font-weight: 700;
}

.tile-map {
  position: relative;
  display: block;
  overflow: hidden;
  aspect-ratio: 16 / 11;
  border: 1px solid var(--border-light);
  border-radius: 14px;
  background: #0f172a;
}

.tile-map img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tile-map-name {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 22px 10px 8px;
  background: linear-gradient(transparent, rgba(2, 6, 23, 0.92));
  color: #fff;
  font-size: 13.5px;
  font-weight: 800;
}

.tile-map-stats {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
}

.tile-map-stats i {
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(2, 6, 23, 0.85);
  font-size: 11px;
  font-style: normal;
  font-weight: 800;
}

.tile-matchup {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: 1px solid var(--border-light);
  border-radius: 14px;
  background: rgba(var(--bg-dark-rgb), 0.45);
}

.tile-matchup img {
  flex: none;
  width: 52px;
  height: 52px;
  border-radius: 10px;
  object-fit: cover;
  object-position: top;
}

.tile-matchup-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  gap: 4px;
}

.tile-matchup-text b {
  overflow: hidden;
  color: #fff;
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tile-bar {
  height: 6px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.2);
  overflow: hidden;
}

.tile-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
}

.tone-good .tile-bar i {
  background: #4ade80;
}

.tone-bad .tile-bar i {
  background: #f87171;
}

a.tile-hero:hover,
a.tile-map:hover,
a.tile-matchup:hover {
  border-color: #7aa2ff;
  transform: translateY(-2px);
}

.entity-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  font-weight: 700;
}

.entity-note-inline {
  color: var(--text-dim);
  font-weight: 600;
}

.entity-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}

.entity-card {
  margin: 0;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 700;
  text-align: center;
}

.entity-card img {
  display: block;
  width: 100%;
  height: auto;
  margin-bottom: 6px;
  border-radius: 10px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
}

.entity-note {
  color: var(--text-dim);
}

@media (max-width: 640px) {
  .entity-hero {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px;
  }

  .entity-hero-img {
    width: 120px;
    height: 120px;
  }

  .entity-hero.is-map .entity-hero-img {
    width: 100%;
  }

  .entity-grid {
    grid-template-columns: 1fr;
  }

  .entity-tier-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 10px;
  }

  .entity-tier-label {
    justify-self: start;
    min-width: 56px;
    padding: 2px 16px;
    font-size: 18px;
  }

  .entity-tiles.is-hero {
    grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
    gap: 8px;
  }

  .entity-tiles.is-map {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>
