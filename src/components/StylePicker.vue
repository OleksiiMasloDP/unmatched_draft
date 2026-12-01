<template>
  <div class="sp">
    <div v-if="groups.length" class="sp-tabs">
      <button
        v-for="item in groups"
        :key="item"
        type="button"
        class="sp-tab"
        :class="{ on: group === item }"
        @click="group = item"
      >
        {{ groupLabels[item] }}
        <small>{{ counts[item] }}</small>
      </button>
    </div>
    <div ref="grid" class="sp-grid">
      <button
        v-for="item in visible"
        :key="item.id"
        type="button"
        class="sp-tile"
        :class="{ on: modelValue === item.id }"
        :title="labels[item.id]"
        @click="$emit('update:modelValue', item.id)"
      >
        <StyleThumb
          :art="art"
          :frame="kind === 'frame' ? item.id : frame"
          :effect="kind === 'effect' ? item.id : 'none'"
          :root="grid"
        />
        <span class="sp-name">{{ labels[item.id] }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import StyleThumb from "./StyleThumb.vue";

const props = defineProps({
  items: { type: Array, required: true },
  modelValue: { type: String, default: "" },
  labels: { type: Object, required: true },
  kind: { type: String, default: "frame" },
  art: { type: String, default: "" },
  frame: { type: String, default: "art-filigree" },
  groupLabels: { type: Object, default: () => ({}) },
});

defineEmits(["update:modelValue"]);

const grid = ref(null);

const groups = computed(() => [
  ...new Set(props.items.map((item) => item.group).filter(Boolean)),
]);

const counts = computed(() =>
  Object.fromEntries(
    groups.value.map((g) => [
      g,
      props.items.filter((item) => item.group === g).length,
    ]),
  ),
);

const groupOf = (id) => {
  const found = props.items.find((item) => item.id === id);
  return (found && found.group) || groups.value[0];
};

const group = ref(groupOf(props.modelValue));

watch(
  () => props.modelValue,
  (id) => {
    const g = groupOf(id);
    if (g && g !== group.value) group.value = g;
  },
);

watch(group, () => {
  if (grid.value) grid.value.scrollTop = 0;
});

const visible = computed(() =>
  groups.value.length
    ? props.items.filter((item) => item.group === group.value)
    : props.items,
);
</script>

<style scoped>
.sp {
  margin-bottom: 14px;
}

.sp-tabs {
  display: flex;
  gap: 2px;
  padding: 3px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.55);
}

.sp-tab {
  flex: 1 1 0;
  padding: 6px 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--mut);
  font-size: 12px;
  font-weight: 800;
}

.sp-tab small {
  margin-left: 4px;
  opacity: 0.6;
  font-weight: 700;
}

.sp-tab.on {
  color: var(--onacc);
  background: var(--acc);
}

.sp-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
  max-height: 372px;
  overflow-y: auto;
  padding: 2px 4px 2px 2px;
  overscroll-behavior: contain;
}

.sp-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 4px 6px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.35);
  color: var(--mut);
  cursor: pointer;
  transition:
    border-color 0.15s,
    background 0.15s;
}

.sp-tile:hover {
  border-color: var(--mut);
}

.sp-tile.on {
  border-color: var(--acc);
  background: rgba(250, 204, 21, 0.08);
  color: var(--txt, #fff);
  box-shadow: 0 0 0 1px var(--acc) inset;
}

.sp-name {
  width: 100%;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
