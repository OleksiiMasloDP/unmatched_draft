<template>
  <div class="game-chat">
    <div v-if="open" class="game-chat-panel">
      <div class="game-chat-head">
        <b>{{ t("chatTitle") }}</b>
        <button
          v-if="reportable"
          type="button"
          class="game-chat-report"
          :title="t('chatReport')"
          @click="report"
        >
          {{ t("chatReport") }}
        </button>
        <button type="button" class="game-chat-close" @click="toggle">×</button>
      </div>
      <div ref="listEl" class="game-chat-list">
        <p v-if="!messages.length" class="game-chat-empty">
          {{ t("chatEmpty") }}
        </p>
        <div
          v-for="message in messages"
          :key="message.id"
          class="game-chat-msg"
          :class="{ 'is-own': message.own }"
        >
          <span class="game-chat-who">
            {{ message.own ? t("chatYou") : foeName }}
          </span>
          <span class="game-chat-text">{{ message.text }}</span>
        </div>
      </div>
      <p v-if="muted" class="game-chat-muted">{{ t("chatMuted") }}</p>
      <form v-else class="game-chat-form" @submit.prevent="submit">
        <input
          v-model="draft"
          class="form-control form-control-sm"
          type="text"
          :maxlength="maxLength"
          :placeholder="t('chatPlaceholder')"
          autocomplete="off"
        />
        <button type="submit" class="btn btn-sm btn-success">
          {{ t("chatSend") }}
        </button>
      </form>
    </div>
    <button type="button" class="game-chat-fab" @click="toggle">
      {{ t("chatButton") }}
      <span v-if="unread" class="game-chat-badge">{{ unread }}</span>
    </button>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useChat } from "../composables/useChat";
import { useDraftState } from "../composables/useDraftState";
import { useOnline } from "../composables/useOnline";
import { canReport, openReport } from "../cloud/moderation.js";

const { t } = useDraftState();
const { net } = useOnline();
const { messages, unread, open, toggle, sendMessage, maxLength, muted } =
  useChat();
const reportable = computed(() => canReport(net.foe?.id));

function report() {
  openReport({
    target: net.foe?.id,
    nick: net.foe?.nick || "",
    place: "chat",
    context: {
      chat: messages
        .slice(-40)
        .map((message) => ({ own: message.own, text: message.text })),
    },
  });
}
const draft = ref("");
const listEl = ref(null);
const foeName = computed(() => net.foe?.nick || t("chatOpponent"));

function submit() {
  if (sendMessage(draft.value)) draft.value = "";
}

function scrollDown() {
  nextTick(() => {
    if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight;
  });
}

watch(() => messages.length, scrollDown);
watch(open, (value) => value && scrollDown());
</script>

<style scoped>
.game-chat-report {
  margin-left: auto;
  margin-right: 6px;
  padding: 2px 8px;
  font-size: 0.75rem;
  color: #fca5a5;
  background: transparent;
  border: 1px solid rgba(248, 113, 113, 0.45);
  border-radius: 8px;
  cursor: pointer;
}

.game-chat-muted {
  margin: 0;
  padding: 8px 10px;
  font-size: 0.8rem;
  color: #fca5a5;
}

.game-chat {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 1500;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.game-chat-fab {
  position: relative;
  padding: 8px 16px;
  border-radius: 20px;
  border: 1px solid var(--border-medium);
  background: var(--bg-slate);
  color: var(--text-light);
  font-weight: 600;
  cursor: pointer;
}

.game-chat-badge {
  position: absolute;
  top: -8px;
  right: -6px;
  min-width: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: #d9363e;
  color: #fff;
  font-size: 12px;
  line-height: 20px;
  text-align: center;
}

.game-chat-panel {
  width: min(320px, calc(100vw - 32px));
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  border: 1px solid var(--border-medium);
  background: var(--bg-slate);
  color: var(--text-light);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
}

.game-chat-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-light);
}

.game-chat-close {
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.game-chat-list {
  height: 220px;
  overflow-y: auto;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.game-chat-empty {
  margin: auto;
  color: var(--text-dim);
  font-size: 13px;
}

.game-chat-msg {
  display: flex;
  flex-direction: column;
  max-width: 85%;
  padding: 4px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.07);
  align-self: flex-start;
  word-break: break-word;
}

.game-chat-msg.is-own {
  align-self: flex-end;
  background: rgba(46, 160, 90, 0.25);
}

.game-chat-who {
  font-size: 11px;
  color: var(--text-dim);
}

.game-chat-text {
  font-size: 14px;
}

.game-chat-form {
  display: flex;
  gap: 6px;
  padding: 8px;
  border-top: 1px solid var(--border-light);
}
</style>
