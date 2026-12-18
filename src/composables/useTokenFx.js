import { computed, onBeforeUnmount, ref, watch } from "vue";
import { tokenFxMs } from "../tokenFx/scenes.js";

const LANDED_AT = 1980;

const calm = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function useTokenFx(list, speed = () => 1) {
  const tokenEvent = ref(null);
  const tokenNow = ref(null);
  const flyingNow = ref(false);
  const newest = () => Math.max(0, ...list().map((item) => item.id));
  let last = newest();
  let timers = [];

  const clear = () => {
    timers.forEach(clearTimeout);
    timers = [];
    tokenNow.value = null;
    flyingNow.value = false;
  };

  watch(newest, (id) => {
    const fresh = list().filter(
      (item) => item.type === "token" && item.id > last,
    );
    last = id;
    const event = fresh[fresh.length - 1];
    if (!event || !tokenFxMs(event.token) || calm()) return;
    clear();
    tokenEvent.value = event;
    tokenNow.value = event;
    flyingNow.value = Boolean(event.to);
    timers = [
      setTimeout(() => (flyingNow.value = false), LANDED_AT / speed()),
      setTimeout(clear, tokenFxMs(event.token) / speed()),
    ];
  });
  onBeforeUnmount(clear);

  const tokenFlying = computed(() =>
    flyingNow.value
      ? `${tokenEvent.value.player}-${tokenEvent.value.fighter}`
      : null,
  );
  return { tokenEvent, tokenNow, tokenFlying };
}
