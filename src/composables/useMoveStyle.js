import { ref, watch } from "vue";

const KEY = "unmatched-move-style";
export const MOVE_STYLES = ["drag", "tap", "step"];

const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const first = saved();
export const moveStyle = ref(MOVE_STYLES.includes(first) ? first : "tap");

watch(moveStyle, (value) => {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    return;
  }
});
