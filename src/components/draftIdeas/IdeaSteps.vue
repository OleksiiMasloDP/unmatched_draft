<template>
  <div class="is">
    <section class="is-step">
      <header>
        <i>1</i>
        <div>
          <h3>{{ L.steps.ban[0] }}</h3>
          <p>{{ L.steps.ban[1] }}</p>
        </div>
      </header>
      <ul class="is-body">
        <li v-for="item in threats" :key="item.hero.id" class="is-row is-ban">
          <span class="is-face"><img :src="item.hero.image" alt="" /></span>
          <span class="is-name">
            <b>{{ item.hero.name }}</b>
            <small>{{ L.steps.against }}</small>
          </span>
          <strong class="is-lose">{{ item.avg }}%</strong>
        </li>
      </ul>
    </section>

    <section class="is-step">
      <header>
        <i>2</i>
        <div>
          <h3>{{ L.steps.pick[0] }}</h3>
          <p>{{ L.steps.pick[1] }}</p>
        </div>
      </header>
      <ul class="is-body">
        <li
          v-for="(item, i) in options"
          :key="item.hero.id"
          class="is-row"
          :class="{ 'is-best': i === 0 }"
        >
          <span class="is-face"><img :src="item.hero.image" alt="" /></span>
          <span class="is-name">
            <b>{{ item.hero.name }}</b>
            <span class="is-bar">
              <i :class="item.tone" :style="{ width: item.avg + '%' }"></i>
            </span>
          </span>
          <strong :class="item.tone">{{ item.avg }}%</strong>
        </li>
      </ul>
    </section>

    <section class="is-step">
      <header>
        <i>3</i>
        <div>
          <h3>{{ L.steps.map[0] }}</h3>
          <p>{{ L.steps.map[1] }}</p>
        </div>
      </header>
      <div class="is-body is-map">
        <div class="is-map-art">
          <img :src="bestMap.map.image" alt="" />
          <b>{{ bestMap.map.name }}</b>
        </div>
        <p v-if="bestMap.helps.length" class="is-effect">
          <img v-for="h in bestMap.helps" :key="h.id" :src="h.image" alt="" />
          <span class="is-win">{{ L.helps }}</span>
        </p>
        <p v-if="bestMap.hurts.length" class="is-effect">
          <img v-for="h in bestMap.hurts" :key="h.id" :src="h.image" alt="" />
          <span class="is-lose">{{ L.hurts }}</span>
        </p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useDraftExample } from "./useDraftExample";

defineProps({ L: { type: Object, required: true } });

const { threats, rows, bestMap } = useDraftExample();
const options = computed(() =>
  [...rows.value].sort((a, b) => b.avg - a.avg).slice(0, 3),
);
</script>

<style scoped>
.is {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
.is-step {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 20px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
}
.is-step header {
  display: flex;
  gap: 14px;
  min-height: 62px;
}
.is-step header > i {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  font-style: normal;
  font-weight: 800;
  background: var(--color-player, #4f7cff);
  border-radius: 50%;
}
h3 {
  margin: 0 0 2px;
  font-size: 1.15rem;
  font-weight: 800;
}
header p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-muted, #cbd5e1);
}
.is-body {
  display: grid;
  flex: 1;
  gap: 10px;
  align-content: start;
  padding: 0;
  margin: 0;
  list-style: none;
}
.is-row {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 8px 12px 8px 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1.5px solid transparent;
  border-radius: 14px;
}
.is-row.is-best {
  background: rgba(61, 220, 132, 0.1);
  border-color: #3ddc84;
}
.is-face {
  position: relative;
  flex: none;
  width: 56px;
  height: 56px;
  overflow: hidden;
  border-radius: 10px;
}
.is-face img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}
.is-ban .is-face img {
  filter: grayscale(1) brightness(0.85);
}
.is-ban .is-face::after {
  content: "✕";
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  font-size: 0.8rem;
  font-weight: 900;
  background: var(--color-opponent, #ff4f6d);
  border-bottom-left-radius: 8px;
}
.is-name {
  display: grid;
  flex: 1;
  gap: 4px;
  min-width: 0;
}
.is-name b {
  overflow: hidden;
  font-size: 0.92rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.is-name small {
  font-size: 0.74rem;
  color: var(--text-muted, #cbd5e1);
}
.is-row strong {
  font-size: 1.1rem;
}
.is-bar {
  height: 6px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 6px;
}
.is-bar i {
  display: block;
  height: 100%;
  background: currentColor;
  border-radius: 6px;
}
.is-map-art {
  position: relative;
  overflow: hidden;
  border-radius: 14px;
}
.is-map-art img {
  display: block;
  width: 100%;
  height: 132px;
  object-fit: cover;
}
.is-map-art b {
  position: absolute;
  inset: auto 0 0;
  padding: 22px 12px 8px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.88));
}
.is-effect {
  display: flex;
  gap: 6px;
  align-items: center;
  margin: 0;
  font-size: 0.86rem;
  font-weight: 700;
}
.is-effect img {
  width: 34px;
  height: 34px;
  object-fit: cover;
  object-position: top;
  border-radius: 8px;
}
.is-effect span {
  margin-left: 4px;
}
@media (max-width: 820px) {
  .is {
    grid-template-columns: minmax(0, 1fr);
  }
  .is-step header {
    min-height: 0;
  }
}
</style>
