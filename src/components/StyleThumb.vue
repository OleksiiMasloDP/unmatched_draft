<template>
  <span ref="box" class="st">
    <span v-if="seen" class="st-in">
      <ProfileCard
        mini
        nick=""
        :art="art"
        :frame="frame"
        :effect="effect"
        :motion="false"
        :level="level"
      />
    </span>
  </span>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import ProfileCard from "./ProfileCard.vue";

const props = defineProps({
  art: { type: String, default: "" },
  frame: { type: String, default: "art-filigree" },
  effect: { type: String, default: "none" },
  root: { type: Object, default: null },
});

const level = { level: 1, xp: 0, need: 1 };
const box = ref(null);
const seen = ref(false);
let observer = null;

onMounted(() => {
  observer = new IntersectionObserver(
    ([entry]) => {
      seen.value = entry.isIntersecting;
    },
    { root: props.root, rootMargin: "120px 0px" },
  );
  observer.observe(box.value);
});

onBeforeUnmount(() => observer && observer.disconnect());
</script>

<style scoped>
.st {
  position: relative;
  display: block;
  width: 84px;
  height: 120px;
  margin: 0 auto;
}

.st-in {
  position: absolute;
  top: 0;
  left: 0;
  transform: scale(0.3);
  transform-origin: 0 0;
  pointer-events: none;
}
</style>
