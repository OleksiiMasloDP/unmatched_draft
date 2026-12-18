<template>
  <button
    type="button"
    class="rmtog"
    :class="{ 'is-on': open }"
    :aria-pressed="open"
    :title="t(open ? 'oracleHideMap' : 'oracleShowMap')"
    @click="open = !open"
  >
    <RogueIcon name="treasureMap" metal="gold" size="1.7em" />
    <span>{{ t(open ? "oracleHideMap" : "oracleShowMap") }}</span>
  </button>
</template>

<script setup>
import { useDraftState } from "../composables/useDraftState";
import RogueIcon from "./RogueIcon.vue";

const open = defineModel({ type: Boolean, default: false });
const { t } = useDraftState();
</script>

<style scoped>
.rmtog {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 4px 16px 4px 10px;
  border: 1px solid #8a6c43;
  border-radius: 12px;
  background: #1a120a;
  color: #ffecc8;
  font-weight: 700;
}

.rmtog:hover,
.rmtog.is-on {
  border-color: #f6c945;
  background: #33240f;
}
</style>
