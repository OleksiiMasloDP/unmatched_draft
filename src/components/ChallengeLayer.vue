<template>
  <Teleport to="body">
    <div v-if="visible" class="cl">
      <div
        v-for="item in presence.incoming"
        :key="item.from.id"
        class="cl-card in"
      >
        <PlayerAvatar :player="item.from" :size="42" />
        <div class="cl-main">
          <b>{{ fill(P.incoming, item.from.nick) }}</b>
          <span>{{
            item.kind === "packDraft" ? P.incomingDraft : P.incomingGame
          }}</span>
          <span class="cl-type" :class="item.ranked ? 'is-ranked' : ''">{{
            item.ranked ? t("matchRanked") : t("matchTraining")
          }}</span>
          <div class="cl-actions">
            <button
              type="button"
              class="cl-btn ghost"
              @click="declineChallenge(item)"
            >
              {{ P.decline }}
            </button>
            <button
              type="button"
              class="cl-btn go"
              @click="acceptChallenge(item)"
            >
              {{ P.accept }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="presence.outgoing" class="cl-card out">
        <PlayerAvatar :player="presence.outgoing.to" :size="42" />
        <div class="cl-main">
          <b>{{
            fill(
              presence.outgoing.accepted ? P.accepted : P.waitingFor,
              presence.outgoing.to.nick,
            )
          }}</b>
          <span v-if="!presence.outgoing.accepted" class="cl-wait">
            <i></i>{{ P.waitingHint }}
          </span>
          <div v-if="!presence.outgoing.accepted" class="cl-actions">
            <button type="button" class="cl-btn ghost" @click="cancelChallenge">
              {{ P.cancel }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="presence.notice" class="cl-card note">
        {{ P[presence.notice] || presence.notice }}
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { playersDict } from "../lobby/playersDict";
import {
  acceptChallenge,
  cancelChallenge,
  declineChallenge,
  presence,
} from "../lobby/presence";
import PlayerAvatar from "./PlayerAvatar.vue";

const { lang, t } = useDraftState();
const P = computed(() => playersDict[lang.value === "ua" ? "ua" : "en"]);

const visible = computed(
  () =>
    presence.incoming.length > 0 ||
    Boolean(presence.outgoing) ||
    Boolean(presence.notice),
);

const fill = (template, name) => template.replace("{name}", name || "?");
</script>

<style scoped>
.cl {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2100;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(340px, calc(100vw - 32px));
}

.cl-type {
  align-self: flex-start;
  margin-top: 4px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: rgba(148, 163, 184, 0.2);
  color: #cbd5e1;
}

.cl-type.is-ranked {
  background: linear-gradient(135deg, #b45309, #f59e0b, #fde68a);
  color: #1c1003;
}

.cl-card {
  display: flex;
  gap: 12px;
  padding: 14px;
  border-radius: 16px;
  background: #121a2e;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
  color: #e2e8f0;
  animation: cl-in 0.25s ease-out;
}

.cl-card.in {
  border-color: rgba(250, 204, 21, 0.6);
  box-shadow:
    0 12px 40px rgba(0, 0, 0, 0.5),
    0 0 24px rgba(250, 204, 21, 0.15);
}

.cl-card.note {
  font-size: 13.5px;
  font-weight: 700;
}

@keyframes cl-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}

.cl-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cl-main b {
  font-size: 14px;
  font-weight: 900;
  overflow-wrap: anywhere;
}

.cl-main > span {
  color: #94a3b8;
  font-size: 12.5px;
}

.cl-wait {
  display: flex;
  align-items: center;
  gap: 7px;
}

.cl-wait i {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid rgba(250, 204, 21, 0.25);
  border-top-color: #facc15;
  animation: cl-spin 0.8s linear infinite;
}

@keyframes cl-spin {
  to {
    transform: rotate(360deg);
  }
}

.cl-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

.cl-btn {
  padding: 8px 16px;
  border: 0;
  border-radius: 10px;
  font-weight: 800;
  font-size: 13px;
}

.cl-btn.go {
  background: #facc15;
  color: #1a1204;
}

.cl-btn.ghost {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #cbd5e1;
}
</style>
