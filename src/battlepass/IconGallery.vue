<template>
  <div class="ig">
    <div class="ig-head">
      <input
        v-model="query"
        type="search"
        :placeholder="labels.search"
        class="ig-search"
      />
      <span class="ig-count">{{ filtered.length }} / {{ names.length }}</span>
    </div>
    <p v-if="!names.length" class="ig-note">{{ labels.loading }}</p>
    <div class="ig-grid">
      <button
        v-for="name in shown"
        :key="name"
        type="button"
        class="ig-cell"
        :class="{ on: picked === name }"
        :title="name"
        @click="picked = name"
      >
        <BpBadge :body="icons[name].body" :tone="tone" :size="52" />
        <span>{{ name }}</span>
      </button>
    </div>
    <button
      v-if="shown.length < filtered.length"
      type="button"
      class="ig-more"
      @click="limit += 240"
    >
      {{ labels.more }}
    </button>
    <div class="ig-tones">
      <button
        v-for="item in tones"
        :key="item"
        type="button"
        :style="{ background: item }"
        :class="{ on: tone === item }"
        :aria-label="item"
        @click="tone = item"
      ></button>
    </div>
    <p class="ig-note">
      game-icons.net · Lorc, Delapouite and contributors · CC BY 3.0
    </p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, shallowRef } from "vue";
import BpBadge from "./BpBadge.vue";

defineProps({ labels: { type: Object, required: true } });

const icons = shallowRef({});
const names = computed(() => Object.keys(icons.value));
const query = ref("");
const limit = ref(240);
const picked = ref("");
const tones = [
  "#fbbf24",
  "#c084fc",
  "#38bdf8",
  "#f87171",
  "#4ade80",
  "#94a3b8",
];
const tone = ref(tones[0]);
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return q ? names.value.filter((name) => name.includes(q)) : names.value;
});
const shown = computed(() => filtered.value.slice(0, limit.value));

onMounted(async () => {
  const data = await import("@iconify-json/game-icons/icons.json");
  icons.value = (data.default || data).icons;
});
</script>

<style scoped>
.ig-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ig-search {
  flex: 1;
  max-width: 360px;
  padding: 10px 14px;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
}
.ig-count,
.ig-note {
  font-size: 0.78rem;
  color: #94a3b8;
}
.ig-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
  margin-top: 14px;
}
.ig-cell {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 10px 4px;
  overflow: hidden;
  font-size: 0.66rem;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  cursor: pointer;
}
.ig-cell span {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ig-cell.on,
.ig-cell:hover {
  border-color: #fbbf24;
}
.ig-more {
  display: block;
  margin: 14px auto 0;
  padding: 10px 20px;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px;
  cursor: pointer;
}
.ig-tones {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
.ig-tones button {
  width: 26px;
  height: 26px;
  border: 2px solid transparent;
  border-radius: 50%;
  cursor: pointer;
}
.ig-tones button.on {
  border-color: #fff;
}
</style>
