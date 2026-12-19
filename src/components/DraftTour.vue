<template>
  <div class="dt">
    <DraftPreview />
    <ol>
      <li v-for="(item, i) in notes" :key="item[0]">
        <i>{{ i + 1 }}</i>
        <div>
          <b>{{ item[0] }}</b>
          <span>{{ item[1] }}</span>
        </div>
      </li>
    </ol>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import DraftPreview from "./DraftPreview.vue";

const { lang } = useDraftState();

const dict = {
  en: [
    ["Whose turn it is", "The site leads you through bans and picks."],
    ["Bans", "Heroes nobody can take any more."],
    ["Win rate", "Heroes go from best to worst against the opponent's picks."],
    ["Lineups", "Who has already been taken by both sides."],
  ],
  ua: [
    ["Чий зараз хід", "Сайт веде вас через бани та піки."],
    ["Бани", "Герої, яких уже ніхто не візьме."],
    ["Вінрейт", "Герої йдуть від кращих до гірших проти піків опонента."],
    ["Склади", "Кого вже взяли обидві сторони."],
  ],
};
const notes = computed(() => dict[lang.value] || dict.en);
</script>

<style scoped>
ol {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  max-width: 940px;
  padding: 0;
  margin: 24px auto 0;
  list-style: none;
}
li {
  display: flex;
  gap: 12px;
}
li i {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  font-size: 1.15rem;
  font-style: normal;
  font-weight: 900;
  line-height: 1;
  color: #1a1204;
  background: #ffd60a;
  border: 3px solid #fff;
  box-shadow: 0 0 18px rgba(255, 214, 10, 0.55);
  border-radius: 50%;
}
li b,
li span {
  display: block;
}
li span {
  margin-top: 2px;
  font-size: 0.82rem;
  color: var(--text-muted, #cbd5e1);
}
@media (max-width: 820px) {
  ol {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }
}
</style>
