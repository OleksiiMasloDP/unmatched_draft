<template>
  <div class="ia">
    <div class="ia-left">
      <h3>{{ L.answer.left }}</h3>
      <div class="ia-foes">
        <figure v-for="hero in opened" :key="hero.id">
          <img :src="hero.image" alt="" />
          <figcaption>{{ hero.name }}</figcaption>
        </figure>
      </div>
    </div>

    <svg class="ia-arrow" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 24h30M27 12l12 12-12 12" />
    </svg>

    <div class="ia-right">
      <h3>{{ L.answer.right }}</h3>
      <div
        v-for="(item, i) in best"
        :key="item.hero.id"
        class="ia-row"
        :class="{ 'is-top': i === 0 }"
      >
        <img :src="item.hero.image" alt="" />
        <div class="ia-info">
          <b>{{ item.hero.name }}</b>
          <span v-for="rate in item.rates" :key="rate.foe.id">
            vs {{ rate.foe.name }} <i :class="rate.tone">{{ rate.wr }}%</i>
          </span>
        </div>
        <strong :class="item.tone">{{ item.avg }}%</strong>
      </div>
      <div class="ia-row is-bad">
        <img :src="worst.hero.image" alt="" />
        <div class="ia-info">
          <b>{{ worst.hero.name }}</b>
          <span>{{ L.answer.avoid }}</span>
        </div>
        <strong class="is-lose">{{ worst.avg }}%</strong>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useDraftExample } from "./useDraftExample";

defineProps({ L: { type: Object, required: true } });

const { opened, answers } = useDraftExample();
const best = computed(() => answers.value.slice(0, 3));
const worst = computed(() => answers.value.at(-1));
</script>

<style scoped>
.ia {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 48px minmax(0, 1.15fr);
  gap: 22px;
  align-items: center;
  padding: 26px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 24px;
}
h3 {
  margin: 0 0 14px;
  font-size: 1.1rem;
  font-weight: 800;
}
.ia-foes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
figure {
  position: relative;
  margin: 0;
  overflow: hidden;
  border: 2px solid var(--color-opponent, #ff4f6d);
  border-radius: 16px;
}
figure img {
  display: block;
  width: 100%;
  height: 290px;
  object-fit: cover;
  object-position: top;
}
figcaption {
  position: absolute;
  inset: auto 0 0;
  padding: 30px 10px 10px;
  font-weight: 800;
  text-align: center;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
}
.ia-arrow {
  width: 48px;
  fill: none;
  stroke: var(--color-warning, #facc15);
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ia-row {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 8px 16px 8px 8px;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1.5px solid transparent;
  border-radius: 14px;
}
.ia-row:last-child {
  margin-bottom: 0;
}
.ia-row img {
  flex: none;
  width: 54px;
  height: 54px;
  object-fit: cover;
  object-position: top;
  border-radius: 10px;
}
.ia-row.is-top {
  background: rgba(61, 220, 132, 0.12);
  border-color: #3ddc84;
}
.ia-row.is-bad {
  border: 1.5px dashed rgba(255, 107, 107, 0.5);
}
.ia-row.is-bad img {
  filter: grayscale(0.8);
}
.ia-info {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 2px 12px;
  min-width: 0;
  font-size: 0.78rem;
  color: var(--text-muted, #cbd5e1);
}
.ia-info b {
  flex: 1 0 100%;
  font-size: 1rem;
  color: #fff;
}
.ia-info i {
  font-style: normal;
  font-weight: 800;
}
.ia-row strong {
  font-size: 1.5rem;
  font-weight: 800;
}
@media (max-width: 820px) {
  .ia {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 16px;
  }
  .ia-arrow {
    width: 36px;
    margin: 0 auto;
    transform: rotate(90deg);
  }
  figure img {
    height: 160px;
  }
}
</style>
