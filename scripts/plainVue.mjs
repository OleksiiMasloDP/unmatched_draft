const same = (value) => value;
const box = (value) => ({ value });
const none = () => {};

export const reactive = same;
export const shallowReactive = same;
export const readonly = same;
export const markRaw = same;
export const toRaw = same;
export const ref = box;
export const shallowRef = box;
export const unref = (item) => item?.value ?? item;
export const isRef = () => false;
export const computed = (input) => {
  const read = typeof input === "function" ? input : input.get;
  return {
    get value() {
      return read();
    },
    set value(next) {
      input.set?.(next);
    },
  };
};
export const watch = none;
export const watchEffect = none;
export const nextTick = () => Promise.resolve();
export const onMounted = none;
export const onUnmounted = none;
export const onBeforeUnmount = none;
export const onScopeDispose = none;
export const getCurrentScope = none;
export const getCurrentInstance = none;
export const defineAsyncComponent = same;
export const h = none;
export const provide = none;
export const inject = none;
export const effectScope = () => ({ run: (fn) => fn(), stop: none });
export const triggerRef = none;
export const customRef = none;
