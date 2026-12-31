<template>
  <div ref="root" class="hp">
    <input
      ref="input"
      v-model="query"
      class="form-control form-control-sm hp-input"
      :placeholder="currentLabel || placeholder"
      @focus="open = true"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter.prevent="choose(shown[active])"
      @keydown.esc="close"
    />
    <span v-if="!open && currentLabel" class="hp-current">{{
      currentLabel
    }}</span>
    <ul v-if="open" class="hp-list">
      <template v-for="(hero, i) in shown" :key="hero.id">
        <li v-if="doneLabel && i === firstDone" class="hp-group">
          {{ doneLabel }}
        </li>
        <li
          :class="{
            on: hero.id === modelValue,
            hot: i === active,
            done: done && done(hero),
          }"
          @mousedown.prevent="choose(hero)"
          @mouseenter="active = i"
        >
          <span>{{ hero.name }}</span>
          <small v-if="note">{{ note(hero) }}</small>
        </li>
      </template>
      <li v-if="!shown.length" class="hp-empty">—</li>
    </ul>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  modelValue: { type: String, default: "" },
  heroes: { type: Array, required: true },
  note: { type: Function, default: null },
  done: { type: Function, default: null },
  doneLabel: { type: String, default: "" },
  placeholder: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue"]);

const root = ref(null);
const input = ref(null);
const query = ref("");
const open = ref(false);
const active = ref(0);

const fold = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const currentLabel = computed(
  () => props.heroes.find((h) => h.id === props.modelValue)?.name || "",
);
const isDone = (hero) => Boolean(props.done && props.done(hero));
const sorted = computed(() =>
  [...props.heroes].sort(
    (a, b) =>
      Number(isDone(a)) - Number(isDone(b)) ||
      String(a.name).localeCompare(String(b.name)),
  ),
);
const shown = computed(() => {
  const q = fold(query.value).trim();
  if (!q) return sorted.value;
  return sorted.value.filter(
    (h) => fold(h.name).includes(q) || fold(h.id).includes(q),
  );
});

const firstDone = computed(() => shown.value.findIndex(isDone));

watch(query, () => {
  active.value = 0;
  open.value = true;
});

function move(step) {
  open.value = true;
  const n = shown.value.length;
  if (n) active.value = (active.value + step + n) % n;
}
function choose(hero) {
  if (!hero) return;
  emit("update:modelValue", hero.id);
  close();
}
function close() {
  open.value = false;
  query.value = "";
  input.value?.blur();
}
function outside(event) {
  if (root.value && !root.value.contains(event.target)) {
    open.value = false;
    query.value = "";
  }
}
onMounted(() => document.addEventListener("pointerdown", outside));
onBeforeUnmount(() => document.removeEventListener("pointerdown", outside));
</script>

<style scoped>
.hp {
  position: relative;
  width: 260px;
  max-width: 100%;
}
.hp-input {
  background: #0f1424;
  border-color: rgba(255, 255, 255, 0.18);
  color: #f8fafc;
}
.hp-input::placeholder {
  color: #f8fafc;
  opacity: 1;
}
.hp-input:focus::placeholder {
  color: rgba(248, 250, 252, 0.45);
}
.hp-current {
  display: none;
}
.hp-list {
  position: absolute;
  z-index: 40;
  left: 0;
  right: 0;
  top: calc(100% + 4px);
  max-height: 340px;
  overflow-y: auto;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: #151a2e;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
}
.hp-list li {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 7px;
  color: #e2e8f0;
  cursor: pointer;
  font-size: 0.88rem;
}
.hp-list li small {
  color: rgba(226, 232, 240, 0.5);
}
.hp-list li.hot {
  background: rgba(255, 255, 255, 0.08);
}
.hp-list li.hp-group {
  margin-top: 4px;
  padding: 8px 10px 4px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(74, 222, 128, 0.8);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  cursor: default;
}
.hp-list li.hp-group:hover {
  background: none;
}
.hp-list li.done {
  color: #4ade80;
}
.hp-list li.done small {
  color: rgba(74, 222, 128, 0.75);
}
.hp-list li.on {
  color: #fbbf24;
}
.hp-list li.hp-empty {
  cursor: default;
  color: rgba(226, 232, 240, 0.5);
}
</style>
