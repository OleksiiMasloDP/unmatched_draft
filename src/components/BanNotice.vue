<template>
  <div
    v-if="moderation.bans.length && !hidden"
    class="ban-notice"
    role="status"
  >
    <div v-for="(ban, index) in moderation.bans" :key="index" class="ban-line">
      <b>{{ L.kinds[ban.kind] || L.kinds.full }}</b>
      <span>
        {{
          ban.until ? L.until.replace("{date}", banUntil(ban, lang)) : L.forever
        }}
      </span>
      <span v-if="ban.reason" class="ban-reason">
        {{ L.reason }}: {{ ban.reason }}
      </span>
    </div>
    <button
      type="button"
      class="ban-close"
      :aria-label="L.close"
      @click="hidden = true"
    >
      ×
    </button>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { banUntil, moderation } from "../cloud/moderation.js";
import { useDraftState } from "../composables/useDraftState";

const { lang } = useDraftState();
const hidden = ref(false);

const L = computed(() =>
  lang.value === "ua"
    ? {
        kinds: {
          full: "Модератор заблокував вам гру онлайн, чат і зміну профілю.",
          chat: "Модератор заблокував вам чат.",
          images: "Модератор заборонив вам завантажувати картинки.",
        },
        until: "До {date}.",
        forever: "Назавжди.",
        reason: "Причина",
        close: "Сховати",
      }
    : {
        kinds: {
          full: "A moderator has blocked online play, chat and profile changes for you.",
          chat: "A moderator has blocked chat for you.",
          images: "A moderator has blocked picture uploads for you.",
        },
        until: "Until {date}.",
        forever: "Permanently.",
        reason: "Reason",
        close: "Hide",
      },
);
</script>

<style scoped>
.ban-notice {
  position: relative;
  display: grid;
  gap: 4px;
  margin: 8px auto 0;
  max-width: 1100px;
  padding: 10px 44px 10px 14px;
  font-size: 0.9rem;
  color: #fecaca;
  background: rgba(127, 29, 29, 0.55);
  border: 1px solid rgba(248, 113, 113, 0.5);
  border-radius: 12px;
}
.ban-line {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ban-reason {
  color: #fca5a5;
}
.ban-close {
  position: absolute;
  top: 4px;
  right: 6px;
  width: 36px;
  height: 36px;
  font-size: 1.3rem;
  color: #fecaca;
  background: none;
  border: 0;
  cursor: pointer;
}
</style>
