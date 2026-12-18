<template>
  <section class="rfate" :class="fate.kept ? 'is-kept' : 'is-broken'">
    <header class="rfate-head">
      <img :src="url('images/rogue/oracle/oracle.webp')" alt="" />
      <span
        class="rfate-hand"
        :style="{
          '--art': `url(${url(`images/rogue/hands/${fate.id}.webp`)})`,
        }"
      />
      <div>
        <h2>{{ title }}</h2>
        <p>{{ story }}</p>
        <strong>{{ outcome }}</strong>
      </div>
    </header>

    <div v-if="fate.packs.length" class="rfate-packs">
      <RoguePack
        v-for="pack in fate.packs"
        :key="pack.id"
        :pack="pack"
        :opened="fate.got === pack.id"
        :dim="!!fate.got && fate.got !== pack.id"
        :locked="!!fate.got"
        @open="pickFate"
      />
    </div>
    <div v-else-if="cards.length" class="rfate-cards">
      <PackCard
        v-for="card in cards"
        :key="card.id"
        :card="card"
        :clickable="!fate.got"
        @select="pickFate"
      />
    </div>

    <div v-if="!waiting" class="rfate-next">
      <button type="button" class="btn btn-success" @click="leaveFate">
        {{ t("oracleNext") }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { useRogue } from "../composables/useRogue";
import { ASHES_HP } from "../rogue/oracle.js";
import PackCard from "./PackCard.vue";
import RoguePack from "./RoguePack.vue";

const { t } = useDraftState();
const { run, getCard, pickFate, leaveFate } = useRogue();

const url = (path) => `${import.meta.env.BASE_URL}${path}`;
const fate = computed(() => run.fates[0]);
const waiting = computed(
  () =>
    fate.value.kept &&
    !fate.value.got &&
    (fate.value.options.length > 0 || fate.value.packs.length > 0),
);
const cards = computed(() =>
  (fate.value.got ? [fate.value.got] : fate.value.options)
    .map(getCard)
    .filter(Boolean),
);
const title = computed(() => {
  if (fate.value.id === "void") return t("oracleVoidSaved");
  return t(fate.value.kept ? "oracleFateKept" : "oracleFateBroken");
});
const story = computed(() =>
  fate.value.id === "void"
    ? t("oracleVoidText").replace("{n}", run.hp)
    : `${t("oracle_" + fate.value.id)}. ${t(`oracle_${fate.value.id}_goal`)}`,
);
const outcome = computed(() => {
  if (!fate.value.kept) {
    return t(
      fate.value.id === "flame" ? "oracleLostHealth" : "oracleLostGold",
    ).replace("{n}", fate.value.lost);
  }
  if (fate.value.id === "void") return t("oracle_void");
  if (fate.value.id === "ashes") {
    return t("oracleGotMaxHp").replace("{n}", ASHES_HP);
  }
  return t(waiting.value ? "oracleFatePick" : "oracleFateGot");
});
</script>

<style scoped>
.rfate {
  --tone: #4fe3a0;
}

.rfate.is-broken {
  --tone: #ff8a9c;
}

.rfate-head {
  position: relative;
  display: flex;
  align-items: center;
  gap: 18px;
  min-height: 190px;
  margin-bottom: 20px;
  padding: 20px 24px 20px 230px;
  border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
  border-radius: 20px;
  background: linear-gradient(90deg, #07502f, #04140d 65%);
  overflow: hidden;
}

.rfate-head img {
  position: absolute;
  inset: 0 auto 0 0;
  width: 250px;
  height: 100%;
  object-fit: cover;
  object-position: 50% 30%;
  mask-image: linear-gradient(90deg, #000 60%, transparent);
  -webkit-mask-image: linear-gradient(90deg, #000 60%, transparent);
}

.rfate.is-broken .rfate-head {
  background: linear-gradient(90deg, #4a1420, #14060a 65%);
}

.rfate.is-broken .rfate-head img {
  filter: hue-rotate(200deg) saturate(0.8);
}

.rfate-hand {
  position: relative;
  flex: none;
  width: 104px;
  height: 104px;
  background: var(--tone);
  mask: var(--art) center / contain no-repeat;
  -webkit-mask: var(--art) center / contain no-repeat;
}

.rfate-head div {
  position: relative;
}

.rfate-head h2 {
  margin: 0 0 4px;
  color: #f6fff0;
  font-size: 1.6rem;
  font-weight: 900;
}

.rfate-head p {
  margin: 0 0 8px;
  color: #c3d6cb;
}

.rfate-head strong {
  color: var(--tone);
  font-size: 1.1rem;
}

.rfate-packs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 28px;
}

.rfate-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 210px));
  justify-content: center;
  gap: 12px;
}

.rfate-next {
  margin-top: 22px;
  text-align: center;
}

@media (max-width: 720px) {
  .rfate-head {
    flex-wrap: wrap;
    padding: 178px 16px 16px;
  }

  .rfate-head img {
    inset: 0 0 auto 0;
    width: 100%;
    height: 190px;
    mask-image: linear-gradient(180deg, #000 50%, transparent);
    -webkit-mask-image: linear-gradient(180deg, #000 50%, transparent);
  }

  .rfate-hand {
    width: 72px;
    height: 72px;
  }

  .rfate-head div {
    flex: 1;
    min-width: 0;
  }

  .rfate-head h2 {
    font-size: 1.3rem;
  }

  .rfate-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
