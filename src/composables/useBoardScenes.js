import { computed, onBeforeUnmount, ref, watch } from "vue";
import { sceneOf } from "../scenes/index.js";

const calm = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const planScenes = (events) => {
  const plan = new Map();
  let start = 0;
  if (calm()) return plan;
  for (const event of events) {
    const scene = sceneOf(event);
    if (!scene || (scene.quiet && start)) continue;
    plan.set(event.id, {
      start,
      hit: start + (scene.lead || 0) + (scene.hit || 0),
    });
    start += (scene.lead || 0) + scene.ms;
  }
  return plan;
};

export function useBoardScenes(list, speed = () => 1) {
  const sceneEvent = ref(null);
  const sceneNow = ref(null);
  const airborne = ref(false);
  const newest = () => Math.max(0, ...list().map((item) => item.id));
  let last = newest();
  let queue = [];
  let timers = [];

  const halt = () => {
    timers.forEach(clearTimeout);
    timers = [];
    airborne.value = false;
  };
  const clear = () => {
    halt();
    queue = [];
    sceneNow.value = null;
  };
  const next = () => {
    halt();
    const event = queue.shift();
    if (!event) {
      sceneNow.value = null;
      return;
    }
    const scene = sceneOf(event);
    const lead = scene.lead || 0;
    sceneEvent.value = event;
    sceneNow.value = event;
    airborne.value = Boolean(scene.land);
    if (scene.land)
      timers.push(
        setTimeout(
          () => (airborne.value = false),
          (lead + scene.land) / speed(),
        ),
      );
    timers.push(setTimeout(next, (lead + scene.ms) / speed()));
  };

  watch(newest, (id) => {
    if (id < last) clear();
    const fresh = list().filter((item) => item.id > last);
    last = id;
    const plan = planScenes(fresh);
    const events = fresh.filter(
      (item) => plan.has(item.id) && !(sceneNow.value && sceneOf(item).quiet),
    );
    if (!events.length) return;
    queue.push(...events);
    if (!sceneNow.value) next();
  });
  onBeforeUnmount(clear);

  const sceneFlying = computed(() => {
    if (!airborne.value) return null;
    const { flyer, player, fighter } = sceneEvent.value;
    return flyer ? `${flyer.owner}-${flyer.fighter}` : `${player}-${fighter}`;
  });
  return { sceneEvent, sceneNow, sceneFlying, clearScenes: clear };
}
