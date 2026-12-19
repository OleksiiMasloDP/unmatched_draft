<template>
  <div class="iu">
    <DraftPreview still marks />
    <ol>
      <li v-for="(item, i) in L.tour" :key="item[0]">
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
import DraftPreview from "../DraftPreview.vue";

defineProps({ L: { type: Object, required: true } });
</script>

<style scoped>
ol {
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
  gap: 10px;
}
li i {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  font-style: normal;
  font-weight: 800;
  color: #1a1204;
  background: var(--color-warning, #facc15);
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
