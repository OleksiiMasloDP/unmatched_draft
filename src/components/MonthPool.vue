<template>
  <section class="mp">
    <header class="mp-head">
      <RogueIcon name="laurels" metal="gold" size="20px" />
      <b>{{ L.monthTitle }} · {{ monthLabel }}</b>
    </header>
    <p class="mp-note">{{ L.monthNote }}</p>
    <h4>{{ L.monthHeroes }}</h4>
    <div class="mp-heroes">
      <div
        v-for="item in heroes"
        :key="item.id"
        class="mp-hero"
        :title="item.name"
      >
        <img :src="item.image" alt="" loading="lazy" />
        <span>{{ item.name }}</span>
      </div>
    </div>
    <h4>{{ L.monthMaps }}</h4>
    <div class="mp-maps">
      <div v-for="item in mapList" :key="item.id" class="mp-map">
        <img :src="item.image" alt="" loading="lazy" />
        <span>{{ item.name }}</span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import RogueIcon from "./RogueIcon.vue";
import { useDraftState } from "../composables/useDraftState";
import { seasonMaps, seasonPool } from "../profile/rankedFormat";
import { seasonKey } from "../profile/rating";
import { rankedText } from "../profile/rankedText";
import { profileDict } from "../profile/profileDict";

const { lang } = useDraftState();
const key = computed(() => (lang.value === "ua" ? "ua" : "en"));
const L = computed(() => rankedText[key.value]);
const season = seasonKey();
const heroes = seasonPool(season);
const mapList = seasonMaps(season);
const monthLabel = computed(() => {
  const [year, mon] = season.split("-");
  return `${profileDict[key.value].rating.months[Number(mon) - 1]} ${year}`;
});
</script>

<style scoped>
.mp {
  margin-bottom: 14px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid rgba(245, 158, 11, 0.35);
  background:
    radial-gradient(
      120% 120% at 0% 0%,
      rgba(245, 158, 11, 0.12),
      transparent 60%
    ),
    rgba(var(--bg-dark-rgb), 0.6);
}

.mp-head {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #fde68a;
}

.mp-note {
  margin: 6px 0 10px;
  color: var(--text-dim);
  font-size: 12.5px;
}

.mp h4 {
  margin: 12px 0 6px;
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.mp-heroes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
  gap: 6px;
}

.mp-hero {
  display: flex;
  flex-direction: column;
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.mp-hero img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: top;
}

.mp-hero span {
  padding: 3px 4px 4px;
  color: var(--text-light);
  font-size: 10.5px;
  font-weight: 700;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mp-maps {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
}

.mp-map {
  position: relative;
  border-radius: 9px;
  overflow: hidden;
}

.mp-map img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.mp-map span {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 10px 5px 3px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));
  color: #fff;
  font-size: 10.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 620px) {
  .mp-maps {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
