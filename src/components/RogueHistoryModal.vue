<template>
  <div class="rhist" @click.self="emit('close')">
    <div class="rhist-box">
      <div class="rhist-head">
        <h3>
          <RogueIcon name="trophy" metal="gold" size="1.2em" />
          {{ t("rogueBest") }}
        </h3>
        <button type="button" class="rhist-close" @click="emit('close')">
          ×
        </button>
      </div>
      <RogueRuns :history="history" />
    </div>
  </div>
</template>

<script setup>
import { useDraftState } from "../composables/useDraftState";
import RogueIcon from "./RogueIcon.vue";
import RogueRuns from "./RogueRuns.vue";

defineProps({
  history: { type: Array, required: true },
});

const emit = defineEmits(["close"]);
const { t } = useDraftState();
</script>

<style scoped>
.rhist {
  position: fixed;
  inset: 0;
  z-index: 1500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  background: rgba(0, 0, 0, 0.75);
}

.rhist-box {
  width: min(900px, 100%);
  max-height: 94vh;
  overflow-y: auto;
  padding: 16px;
  border: 2px solid #8a6c43;
  border-radius: 16px;
  background: #151a22;
}

.rhist-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.rhist-head h3 {
  margin: 0;
}

.rhist-close {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  cursor: pointer;
}
</style>
