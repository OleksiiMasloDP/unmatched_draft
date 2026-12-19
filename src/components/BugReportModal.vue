<template>
  <teleport to="body">
    <div v-if="isOpen" class="br-overlay" @mousedown.self="closeBugReport">
      <div
        ref="box"
        class="br-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="br-title"
        tabindex="-1"
      >
        <button
          type="button"
          class="br-close"
          :aria-label="L.close"
          @click="closeBugReport"
        >
          ×
        </button>
        <h2 id="br-title" class="br-title">{{ L.title }}</h2>
        <p class="br-state" :class="{ 'is-ok': copied }" role="status">
          {{ copied ? L.copied : L.notCopied }}
        </p>
        <ol class="br-steps">
          <li>{{ L.step1 }}</li>
          <li>{{ L.step2 }}</li>
          <li>{{ L.step3 }}</li>
        </ol>
        <div class="br-actions">
          <a
            class="br-open"
            :href="DISCORD_BUGS_URL"
            target="_blank"
            rel="noopener noreferrer"
            >{{ L.open }}</a
          >
          <button type="button" class="br-copy" @click="copy">
            {{ L.copy }}
          </button>
        </div>
        <details class="br-details" :open="!copied">
          <summary>{{ copied ? L.show : L.manual }}</summary>
          <textarea
            class="br-text"
            readonly
            rows="8"
            :value="text"
            :aria-label="L.show"
            @focus="$event.target.select()"
          ></textarea>
          <p>{{ L.privacy }}</p>
        </details>
      </div>
    </div>
  </teleport>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useBugReport } from "../composables/useBugReport";
import { useDraftState } from "../composables/useDraftState";
import { DISCORD_BUGS_URL } from "../links";

const { lang } = useDraftState();
const { isOpen, copied, text, copy, closeBugReport } = useBugReport();
const box = ref(null);

const L = computed(() =>
  lang.value === "ua"
    ? {
        title: "Повідомити про баг",
        copied: "✓ Дані про баг уже скопійовано",
        notCopied: "Не вдалося скопіювати. Скопіюйте текст нижче вручну",
        step1: "Відкрийте Discord і створіть новий допис у каналі bugs.",
        step2:
          "Вставте скопійований текст: Ctrl+V на комп'ютері або довге натискання й «Вставити» на телефоні.",
        step3: "Допишіть, що сталося, і додайте скриншот.",
        open: "Відкрити Discord",
        copy: "Скопіювати ще раз",
        show: "Що саме скопійовано",
        manual: "Текст для копіювання",
        privacy:
          "Допис у Discord бачать усі. Тут лише сторінка, браузер, матч і останні натискання, без пошти й кодів кімнат.",
        close: "Закрити",
      }
    : {
        title: "Report a bug",
        copied: "✓ Bug details are copied",
        notCopied: "Could not copy. Please copy the text below yourself",
        step1: "Open Discord and create a new post in the bugs channel.",
        step2:
          "Paste the copied text: Ctrl+V on a computer, or long press and Paste on a phone.",
        step3: "Add what happened and attach a screenshot.",
        open: "Open Discord",
        copy: "Copy again",
        show: "What was copied",
        manual: "Text to copy",
        privacy:
          "Everyone can see a Discord post. This is only the page, browser, match and your last taps, with no email or room codes.",
        close: "Close",
      },
);

watch(isOpen, async (open) => {
  if (!open) return;
  await nextTick();
  box.value?.focus();
});

const onKey = (event) => {
  if (event.key === "Escape" && isOpen.value) closeBugReport();
};
onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<style scoped>
.br-overlay {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(5, 8, 15, 0.72);
  backdrop-filter: blur(4px);
}
.br-box {
  position: relative;
  width: 100%;
  max-width: 460px;
  max-height: 92vh;
  overflow-y: auto;
  padding: 24px 22px 20px;
  color: var(--text-main, #f8fafc);
  background: var(--bg-dark, #0f172a);
  border: 1px solid var(--border-medium, rgba(255, 255, 255, 0.12));
  border-radius: 18px;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55);
  outline: none;
}
.br-close {
  position: absolute;
  top: 6px;
  right: 8px;
  width: 44px;
  height: 44px;
  font-size: 1.6rem;
  line-height: 1;
  color: var(--text-dim, #94a3b8);
  background: none;
  border: 0;
  cursor: pointer;
}
.br-close:hover {
  color: #fff;
}
.br-title {
  margin: 0 40px 10px 0;
  font-size: 1.25rem;
  font-weight: 800;
}
.br-state {
  margin: 0 0 14px;
  font-weight: 700;
  color: var(--color-warning, #facc15);
}
.br-state.is-ok {
  color: #34d399;
}
.br-steps {
  display: grid;
  gap: 8px;
  margin: 0 0 18px;
  padding-left: 22px;
  line-height: 1.45;
}
.br-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.br-open,
.br-copy {
  display: inline-flex;
  flex: 1 1 160px;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 16px;
  font-size: 0.95rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  background: #5865f2;
  border: 1px solid #5865f2;
  border-radius: 12px;
  cursor: pointer;
}
.br-open:hover {
  background: #4752c4;
}
.br-copy {
  background: transparent;
  border-color: var(--border-medium, rgba(255, 255, 255, 0.2));
}
.br-details {
  margin-top: 16px;
  font-size: 0.85rem;
  color: var(--text-muted, #cbd5e1);
}
.br-details summary {
  cursor: pointer;
}
.br-details p {
  margin: 8px 0 0;
}
.br-text {
  width: 100%;
  margin-top: 10px;
  padding: 10px;
  font:
    12px/1.45 ui-monospace,
    monospace;
  color: inherit;
  resize: vertical;
  background: var(--bg-slate, #1e293b);
  border: 1px solid var(--border-medium, rgba(255, 255, 255, 0.12));
  border-radius: 10px;
}
</style>
