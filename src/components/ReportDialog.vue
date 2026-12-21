<template>
  <teleport to="body">
    <div v-if="reportDialog.open" class="rp-overlay" @mousedown.self="close">
      <div
        ref="box"
        class="rp-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rp-title"
        tabindex="-1"
      >
        <button
          type="button"
          class="rp-close"
          :aria-label="L.close"
          @click="close"
        >
          ×
        </button>
        <h2 id="rp-title" class="rp-title">
          {{
            reportDialog.nick
              ? L.titleNick.replace("{nick}", reportDialog.nick)
              : L.title
          }}
        </h2>
        <template v-if="state !== 'sent'">
          <p class="rp-hint">{{ L.hint }}</p>
          <div class="rp-reasons" role="radiogroup">
            <label
              v-for="item in reasons"
              :key="item"
              class="rp-reason"
              :class="{ on: reason === item }"
            >
              <input
                v-model="reason"
                type="radio"
                name="rp-reason"
                :value="item"
              />
              {{ L.reasons[item] }}
            </label>
          </div>
          <textarea
            v-model="details"
            class="rp-details"
            rows="3"
            maxlength="500"
            :placeholder="L.details"
          ></textarea>
          <p v-if="state === 'error'" class="rp-error">{{ errorText }}</p>
          <button
            type="button"
            class="rp-send"
            :disabled="!reason || state === 'busy'"
            @click="submit"
          >
            {{ state === "busy" ? L.sending : L.send }}
          </button>
        </template>
        <template v-else>
          <p class="rp-done">{{ L.sent }}</p>
          <button type="button" class="rp-send" @click="close">
            {{ L.ok }}
          </button>
        </template>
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
import { reportDialog, sendReport } from "../cloud/moderation.js";
import { useDraftState } from "../composables/useDraftState";

const { lang } = useDraftState();
const box = ref(null);
const reason = ref("");
const details = ref("");
const state = ref("idle");
const failure = ref("");

const reasons = computed(() =>
  reportDialog.place === "profile"
    ? ["images", "nick", "other"]
    : ["chat", "griefing", "cheating", "nick", "images", "other"],
);

const L = computed(() =>
  lang.value === "ua"
    ? {
        title: "Скарга на гравця",
        titleNick: "Скарга на {nick}",
        hint: "Оберіть причину. Скаргу побачить лише модератор, гравець не дізнається, хто її надіслав.",
        reasons: {
          images: "Непристойна картинка (18+, насильство)",
          nick: "Образливий нік",
          chat: "Образи або погана поведінка в чаті",
          griefing: "Псує гру (тягне час, кидає матч)",
          cheating: "Шахрайство",
          other: "Інше",
        },
        details: "Що сталося? (необов'язково)",
        send: "Надіслати скаргу",
        sending: "Надсилаємо…",
        sent: "Дякуємо! Модератор перевірить скаргу.",
        ok: "Гаразд",
        close: "Закрити",
        tooMany: "Забагато скарг за добу. Спробуйте завтра.",
        failed: "Не вдалося надіслати скаргу. Спробуйте пізніше.",
      }
    : {
        title: "Report a player",
        titleNick: "Report {nick}",
        hint: "Choose a reason. Only a moderator sees reports; the player will not know who sent it.",
        reasons: {
          images: "Inappropriate picture (adult, violence)",
          nick: "Offensive nickname",
          chat: "Insults or bad behaviour in chat",
          griefing: "Ruins the game (stalls, abandons)",
          cheating: "Cheating",
          other: "Other",
        },
        details: "What happened? (optional)",
        send: "Send report",
        sending: "Sending…",
        sent: "Thank you! A moderator will review the report.",
        ok: "OK",
        close: "Close",
        tooMany: "Too many reports today. Try again tomorrow.",
        failed: "Could not send the report. Try again later.",
      },
);

const errorText = computed(() =>
  failure.value.includes("too-many-reports") ? L.value.tooMany : L.value.failed,
);

const close = () => {
  reportDialog.open = false;
};

const submit = async () => {
  if (!reason.value || state.value === "busy") return;
  state.value = "busy";
  try {
    await sendReport({ reason: reason.value, details: details.value.trim() });
    state.value = "sent";
  } catch (error) {
    failure.value = String(error?.message || "");
    state.value = "error";
  }
};

watch(
  () => reportDialog.open,
  async (open) => {
    if (!open) return;
    reason.value = "";
    details.value = "";
    state.value = "idle";
    failure.value = "";
    await nextTick();
    box.value?.focus();
  },
);

const onKey = (event) => {
  if (event.key === "Escape" && reportDialog.open) close();
};
onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<style scoped>
.rp-overlay {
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
.rp-box {
  position: relative;
  width: 100%;
  max-width: 440px;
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
.rp-close {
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
.rp-title {
  margin: 0 40px 8px 0;
  font-size: 1.2rem;
  font-weight: 800;
}
.rp-hint {
  margin: 0 0 14px;
  font-size: 0.88rem;
  color: var(--text-dim, #94a3b8);
}
.rp-reasons {
  display: grid;
  gap: 6px;
  margin-bottom: 12px;
}
.rp-reason {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 42px;
  padding: 0 12px;
  border: 1px solid var(--border-medium, rgba(255, 255, 255, 0.14));
  border-radius: 10px;
  cursor: pointer;
}
.rp-reason.on {
  border-color: #f87171;
  background: rgba(248, 113, 113, 0.1);
}
.rp-details {
  box-sizing: border-box;
  width: 100%;
  margin-bottom: 12px;
  padding: 10px 12px;
  color: inherit;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-medium, rgba(255, 255, 255, 0.14));
  border-radius: 10px;
  resize: vertical;
}
.rp-error {
  margin: 0 0 10px;
  color: #fca5a5;
}
.rp-done {
  margin: 4px 0 16px;
  font-weight: 700;
  color: #34d399;
}
.rp-send {
  width: 100%;
  min-height: 46px;
  font-weight: 700;
  color: #fff;
  background: #dc2626;
  border: 0;
  border-radius: 12px;
  cursor: pointer;
}
.rp-send:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
