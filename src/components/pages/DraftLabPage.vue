<template>
  <div class="dl">
    <h1>{{ L.title }}</h1>
    <p class="dl-lead">{{ L.lead }}</p>
    <template v-if="ready">
      <section v-for="(item, i) in ideas" :key="item.key" class="dl-item">
        <header>
          <i>{{ i + 1 }}</i>
          <div>
            <h2>{{ L.names[item.key][0] }}</h2>
            <p>{{ L.names[item.key][1] }}</p>
          </div>
        </header>
        <component :is="item.view" v-bind="item.key === 'tour' ? {} : { L }" />
        <router-link
          v-if="item.key !== 'tour'"
          :to="{ name: 'main' }"
          class="dl-cta"
        >
          {{ L.cta }} →
        </router-link>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useDraftState } from "../../composables/useDraftState";
import DraftTour from "../DraftTour.vue";
import { draftIdeasDict } from "../draftIdeas/draftIdeasDict";
import { useDraftExample } from "../draftIdeas/useDraftExample";
import IdeaAnswer from "../draftIdeas/IdeaAnswer.vue";
import IdeaResult from "../draftIdeas/IdeaResult.vue";
import IdeaSteps from "../draftIdeas/IdeaSteps.vue";
import IdeaTable from "../draftIdeas/IdeaTable.vue";

const { lang } = useDraftState();
const { ready } = useDraftExample();
const L = computed(() => draftIdeasDict[lang.value] || draftIdeasDict.en);

const ideas = [
  { key: "steps", view: IdeaSteps },
  { key: "answer", view: IdeaAnswer },
  { key: "result", view: IdeaResult },
  { key: "table", view: IdeaTable },
  { key: "tour", view: DraftTour },
];
</script>

<style scoped>
.dl {
  max-width: 1080px;
  padding: 40px 16px 100px;
  margin: 0 auto;
  color: var(--text-main, #f8fafc);
}
h1 {
  margin: 0 0 8px;
  font-size: 1.9rem;
  font-weight: 800;
}
.dl-lead {
  margin: 0;
  color: var(--text-muted, #cbd5e1);
}
.dl-item {
  padding-top: 64px;
}
.dl-item > header {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-bottom: 20px;
}
.dl-item > header i {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  font-size: 1.2rem;
  font-style: normal;
  font-weight: 800;
  color: #1a1204;
  background: var(--color-warning, #facc15);
  border-radius: 12px;
}
h2 {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 800;
}
.dl-item > header p {
  margin: 0;
  font-size: 0.92rem;
  color: var(--text-muted, #cbd5e1);
}
.dl-cta {
  display: block;
  width: fit-content;
  padding: 12px 26px;
  margin: 22px auto 0;
  font-weight: 800;
  color: #fff;
  text-decoration: none;
  background: var(--color-player, #4f7cff);
  border-radius: 999px;
}
.dl :deep(.is-win) {
  color: #3ddc84;
}
.dl :deep(.is-even) {
  color: #facc15;
}
.dl :deep(.is-lose) {
  color: #ff6b6b;
}
</style>
