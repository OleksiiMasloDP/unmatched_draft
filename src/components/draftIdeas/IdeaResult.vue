<template>
  <div class="ir">
    <div class="ir-top">
      <div v-for="team in teams" :key="team.side" :class="'ir-' + team.side">
        <h3>{{ team.title }}</h3>
        <div class="ir-heroes">
          <figure v-for="hero in team.heroes" :key="hero.id">
            <img :src="hero.image" alt="" />
            <figcaption>{{ hero.name }}</figcaption>
          </figure>
        </div>
      </div>
    </div>

    <p class="ir-label">{{ L.result.chance }}</p>
    <div class="ir-bar">
      <span class="is-mine" :style="{ width: total + '%' }">{{ total }}%</span>
      <span class="is-foe">{{ 100 - total }}%</span>
    </div>

    <div class="ir-facts">
      <div v-for="fact in facts" :key="fact.title" class="ir-fact">
        <small>{{ fact.title }}</small>
        <div class="ir-duel">
          <img :src="fact.duel.hero.image" alt="" />
          <strong :class="fact.duel.tone">{{ fact.duel.wr }}%</strong>
          <img :src="fact.duel.foe.image" alt="" />
        </div>
        <b>{{ fact.duel.hero.name }} vs {{ fact.duel.foe.name }}</b>
      </div>
      <div class="ir-fact">
        <small>{{ L.map }}</small>
        <img class="ir-map" :src="bestMap.map.image" alt="" />
        <b>{{ bestMap.map.name }}</b>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useDraftExample } from "./useDraftExample";

const props = defineProps({ L: { type: Object, required: true } });

const { mine, foes, total, duels, bestMap } = useDraftExample();
const teams = computed(() => [
  { side: "mine", title: props.L.you, heroes: mine.value },
  { side: "foe", title: props.L.opponent, heroes: foes.value },
]);
const facts = computed(() => [
  { title: props.L.result.best, duel: duels.value[0] },
  { title: props.L.result.worst, duel: duels.value.at(-1) },
]);
</script>

<style scoped>
.ir {
  padding: 26px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 24px;
}
.ir-top {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
}
.ir-mine {
  --team: var(--color-player, #4f7cff);
}
.ir-foe {
  --team: var(--color-opponent, #ff4f6d);
}
h3 {
  margin: 0 0 12px;
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--team);
}
.ir-foe h3 {
  text-align: right;
}
.ir-heroes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
figure {
  position: relative;
  margin: 0;
  overflow: hidden;
  border: 2px solid var(--team);
  border-radius: 14px;
}
figure img {
  display: block;
  width: 100%;
  height: 180px;
  object-fit: cover;
  object-position: top;
}
figcaption {
  position: absolute;
  inset: auto 0 0;
  padding: 26px 4px 8px;
  font-size: 0.82rem;
  font-weight: 800;
  text-align: center;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
}
.ir-label {
  margin: 24px 0 10px;
  font-weight: 800;
  text-align: center;
}
.ir-bar {
  display: flex;
  overflow: hidden;
  font-size: 1.35rem;
  font-weight: 800;
  border-radius: 14px;
}
.ir-bar span {
  padding: 10px 18px;
}
.ir-bar .is-mine {
  background: var(--color-player, #4f7cff);
}
.ir-bar .is-foe {
  flex: 1;
  text-align: right;
  background: var(--color-opponent, #ff4f6d);
}
.ir-facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}
.ir-fact {
  display: grid;
  gap: 10px;
  justify-items: center;
  padding: 14px;
  text-align: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
}
.ir-fact small {
  font-size: 0.8rem;
  color: var(--text-muted, #cbd5e1);
}
.ir-fact b {
  font-size: 0.88rem;
}
.ir-duel {
  display: flex;
  gap: 12px;
  align-items: center;
}
.ir-duel img {
  width: 56px;
  height: 56px;
  object-fit: cover;
  object-position: top;
  border-radius: 12px;
}
.ir-duel strong {
  font-size: 1.4rem;
}
.ir-map {
  width: 100%;
  height: 56px;
  object-fit: cover;
  border-radius: 12px;
}
@media (max-width: 720px) {
  .ir {
    padding: 14px;
  }
  .ir-top {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .ir-foe h3 {
    text-align: left;
  }
  figure img {
    height: 120px;
  }
  .ir-facts {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
