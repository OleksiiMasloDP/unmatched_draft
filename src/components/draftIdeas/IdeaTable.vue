<template>
  <div class="it">
    <p class="it-hint">{{ L.table.hint }}</p>
    <div class="it-grid">
      <div class="it-corner">
        <span class="is-you">{{ L.you }}</span>
        <span class="is-foe">{{ L.opponent }}</span>
      </div>
      <div v-for="foe in foes" :key="foe.id" class="it-head">
        <img :src="foe.image" alt="" />
        <b>{{ foe.name }}</b>
      </div>
      <div class="it-head is-avg">{{ L.average }}</div>

      <template v-for="row in rows" :key="row.hero.id">
        <div class="it-side">
          <img :src="row.hero.image" alt="" />
          <b>{{ row.hero.name }}</b>
        </div>
        <div
          v-for="rate in row.rates"
          :key="rate.foe.id"
          class="it-cell"
          :class="rate.tone"
        >
          {{ rate.wr }}%
        </div>
        <div class="it-total" :class="{ 'is-top': row === top }">
          {{ row.avg }}%
        </div>
      </template>
    </div>
    <p class="it-verdict">
      <img :src="top.hero.image" alt="" />
      {{ verdict }}
    </p>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useDraftExample } from "./useDraftExample";

const props = defineProps({ L: { type: Object, required: true } });

const { foes, rows } = useDraftExample();
const top = computed(() =>
  rows.value.reduce((best, row) => (row.avg > best.avg ? row : best)),
);
const verdict = computed(() =>
  props.L.table.verdict
    .replace("{name}", top.value.hero.name)
    .replace("{wr}", top.value.avg),
);
</script>

<style scoped>
.it {
  padding: 26px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 24px;
}
.it-hint {
  margin: 0 0 16px;
  font-size: 1.1rem;
  font-weight: 800;
  text-align: center;
}
.it-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, 1fr)) minmax(
      0,
      0.9fr
    );
  gap: 8px;
}
.it-corner {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8px;
  font-size: 0.9rem;
  font-weight: 800;
}
.it-corner .is-foe {
  order: -1;
  color: var(--color-opponent, #ff4f6d);
  text-align: right;
}
.it-corner .is-you {
  color: var(--color-player, #4f7cff);
}
.it-head {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 2px solid var(--color-opponent, #ff4f6d);
  border-radius: 12px;
}
.it-head img {
  width: 100%;
  height: 104px;
  object-fit: cover;
  object-position: top;
}
.it-head b {
  position: absolute;
  inset: auto 0 0;
  padding: 22px 4px 6px;
  font-size: 0.85rem;
  text-align: center;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
}
.it-head.is-avg {
  font-size: 0.82rem;
  color: var(--text-muted, #cbd5e1);
  border-color: transparent;
}
.it-side {
  display: flex;
  gap: 12px;
  align-items: center;
  min-width: 0;
  padding: 6px;
  font-size: 0.95rem;
  background: rgba(var(--color-player-rgb, 79, 124, 255), 0.16);
  border: 2px solid var(--color-player, #4f7cff);
  border-radius: 12px;
}
.it-side img {
  flex: none;
  width: 52px;
  height: 52px;
  object-fit: cover;
  object-position: top;
  border-radius: 8px;
}
.it-cell,
.it-total {
  display: grid;
  place-items: center;
  font-size: 1.3rem;
  font-weight: 800;
  border-radius: 12px;
}
.it-cell.is-win {
  background: rgba(61, 220, 132, 0.2);
}
.it-cell.is-even {
  background: rgba(250, 204, 21, 0.16);
}
.it-cell.is-lose {
  background: rgba(255, 107, 107, 0.2);
}
.it-total {
  background: rgba(255, 255, 255, 0.06);
}
.it-total.is-top {
  color: #08130d;
  background: #3ddc84;
}
.it-verdict {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
  margin: 18px 0 0;
  font-weight: 700;
}
.it-verdict img {
  width: 40px;
  height: 40px;
  object-fit: cover;
  object-position: top;
  border-radius: 10px;
}
@media (max-width: 720px) {
  .it {
    padding: 12px;
  }
  .it-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 5px;
  }
  .it-corner {
    padding: 2px;
    font-size: 0.62rem;
  }
  .it-head img {
    height: 72px;
  }
  .it-head b,
  .it-side {
    font-size: 0.6rem;
  }
  .it-head.is-avg {
    font-size: 0.58rem;
  }
  .it-side {
    flex-direction: column;
    gap: 4px;
    text-align: center;
  }
  .it-side img {
    width: 100%;
  }
  .it-cell,
  .it-total {
    font-size: 0.95rem;
  }
  .it-verdict {
    font-size: 0.85rem;
  }
}
</style>
