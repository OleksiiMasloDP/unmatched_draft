<template>
  <TitleBadge
    v-if="def"
    class="lt"
    :class="{ 'lt-small': small }"
    :text="def.label[lang] || def.label.en"
    :rarity="def.rarity"
  />
</template>

<script setup>
import { computed } from "vue";
import TitleBadge from "./TitleBadge.vue";
import { titleDefs } from "./titles.js";
import { lookFor } from "./cosmetics.js";
import { useDraftState } from "../composables/useDraftState";

const props = defineProps({
  uid: { type: String, default: "" },
  small: { type: Boolean, default: true },
});

const { lang } = useDraftState();
const def = computed(() => titleDefs[lookFor(props.uid)?.title] || null);
</script>

<style scoped>
.tb.lt-small {
  padding: 2px 9px 2px 7px;
  gap: 5px;
  font-size: 0.68rem;
  vertical-align: middle;
}
</style>
