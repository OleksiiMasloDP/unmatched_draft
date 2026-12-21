<template>
  <div class="online-panel">
    <div class="online-head">
      <span class="online-title">{{ t("onlineTitle") }}</span>
      <span v-if="net.status === 'connected'" class="online-status is-ok">
        {{ replaceSeat("onlineConnected") }}
      </span>
      <span
        v-if="mode === 'online' && net.role !== null"
        class="online-match"
        :class="matchRanked ? 'is-ranked' : 'is-training'"
      >
        {{ matchRanked ? t("matchRanked") : t("matchTraining") }}
      </span>
    </div>

    <MatchBanner v-if="kind === 'game'" :ranked="rankedOn" />

    <div v-if="!(kind === 'game' && rankedOn)" class="mode-options">
      <button
        type="button"
        class="mode-option"
        :class="{ 'is-selected': mode === 'online' }"
        @click="chooseMode('online')"
      >
        <span class="mode-icon"><AppIcon name="world" /></span>
        <span class="mode-name">{{ t("modeOnlineTitle") }}</span>
        <span class="mode-desc">{{ t("modeOnlineDesc") }}</span>
      </button>
      <button
        type="button"
        class="mode-option"
        :class="{ 'is-selected': mode === 'local' }"
        @click="chooseMode('local')"
      >
        <span class="mode-icon"><AppIcon name="pc" /></span>
        <span class="mode-name">{{ t("modeLocalTitle") }}</span>
        <span class="mode-desc">{{ t("modeLocalDesc") }}</span>
      </button>
      <button
        type="button"
        class="mode-option"
        :class="{ 'is-selected': mode === 'bot' }"
        @click="chooseMode('bot')"
      >
        <span class="mode-icon"><AppIcon name="robot-golem" /></span>
        <span class="mode-name">{{ t("modeBotTitle") }}</span>
        <span class="mode-desc">{{ t("modeBotDesc") }}</span>
      </button>
    </div>

    <template v-if="mode === 'online'">
      <template v-if="kind === 'game' && rankedOn && net.role === null">
        <MonthPool />
        <SeasonTable />
      </template>
      <PlayersBar v-if="net.role === null" />
      <TablesBoard v-if="net.role === null" :kind="kind" />
      <div v-if="net.role === null" class="online-actions">
        <input
          v-model="code"
          class="form-control form-control-sm search-field online-code"
          :placeholder="t('onlineCodePlaceholder')"
          maxlength="8"
          @keyup.enter="joinRoom"
        />
        <button
          class="btn btn-success btn-sm action-btn"
          :disabled="!code.trim()"
          @click="joinRoom"
        >
          {{ t("onlineJoin") }}
        </button>
      </div>

      <template v-else>
        <p v-if="net.status === 'creating'" class="online-line">
          {{ t("onlineCreating") }}
        </p>
        <p v-else-if="net.status === 'joining'" class="online-line">
          {{ t("onlineJoining") }}
        </p>
        <div v-else-if="net.status === 'hosting'" class="online-line">
          <div v-if="mine" class="online-table">{{ mine.name }}</div>
          <div>{{ t("onlineWaiting") }}</div>
          <div class="online-share">
            <span class="online-room">{{ net.code }}</span>
            <button class="btn btn-sm action-btn online-copy" @click="copyLink">
              {{ copied ? t("onlineCopied") : t("onlineCopyLink") }}
            </button>
          </div>
        </div>
        <p v-else-if="net.status === 'closed'" class="online-line is-bad">
          {{ t("onlineClosed") }}
        </p>
        <p v-else-if="net.status === 'error'" class="online-line is-bad">
          {{ t("onlineError").replace("{error}", errorText) }}
        </p>

        <div class="online-actions">
          <button class="btn btn-danger btn-sm action-btn" @click="leave">
            {{ t("onlineLeave") }}
          </button>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup>
import AppIcon from "./AppIcon.vue";
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDraftState } from "../composables/useDraftState";
import { rankedScope, useOnline } from "../composables/useOnline";
import TablesBoard from "./TablesBoard.vue";
import PlayersBar from "./PlayersBar.vue";
import MatchBanner from "./MatchBanner.vue";
import MonthPool from "./MonthPool.vue";
import SeasonTable from "./SeasonTable.vue";
import { mine } from "../lobby/lobbyStore";

const emit = defineEmits(["local", "bot", "online"]);
const { t } = useDraftState();
const { net, mode, setMode, join, leave, rankedLive, rankedOn } = useOnline();
const matchRanked = computed(() =>
  net.status === "connected" ? rankedLive.value : net.ranked,
);
const route = useRoute();
const router = useRouter();

const kind = computed(() =>
  route.name === "pack-draft" ? "packDraft" : "game",
);
const code = ref("");
const copied = ref(false);

const errorText = computed(() => {
  if (net.error === "peer-unavailable") return t("onlineErrorNotFound");
  if (net.error === "relay-not-configured") return t("onlineErrorConfig");
  if (net.error === "server-timeout") return t("onlineErrorServer");
  if (net.error === "room-full") return t("onlineErrorFull");
  if (net.error === "banned") return t("onlineErrorBanned");
  return net.error;
});

const replaceSeat = (key) =>
  t(key).replace(
    "{player}",
    t(net.seat === "p1" ? "packPlayer1" : "packPlayer2"),
  );

function chooseMode(next) {
  if (next !== "online" && net.role !== null) leave();
  setMode(next);
  if (next === "local") emit("local");
  if (next === "bot") emit("bot");
  if (next === "online") emit("online");
}

function joinRoom() {
  join(code.value);
}

async function copyLink() {
  const href = router.resolve({
    name: route.name,
    query: { join: net.code },
  }).href;
  try {
    await navigator.clipboard.writeText(new URL(href, location.origin).href);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch {
    copied.value = false;
  }
}

watch(
  kind,
  (value) => {
    rankedScope.value = value === "game";
  },
  { immediate: true },
);

watch(
  () => kind.value === "game" && rankedOn.value,
  (ranked) => {
    if (ranked && mode.value !== "online") chooseMode("online");
  },
  { immediate: true },
);

onMounted(() => {
  const target = route.query.join;
  if (typeof target === "string" && target && net.role === null) {
    setMode("online");
    code.value = target.toUpperCase();
    join(target);
  }
});
</script>

<style scoped>
.online-panel {
  margin: 0 0 16px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--border-light);
  background: rgba(var(--bg-slate-rgb), 0.8);
}

.mode-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.mode-option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 2px solid var(--border-light);
  background: rgba(var(--bg-dark-rgb), 0.5);
  color: var(--text-light);
  text-align: left;
}

.mode-option.is-selected {
  border-color: var(--color-proceed);
  background: rgba(var(--color-proceed-rgb), 0.12);
}

.mode-icon {
  font-size: 20px;
}

.mode-name {
  color: var(--text-white);
  font-size: 14px;
  font-weight: 800;
}

.mode-desc {
  color: var(--text-dim);
  font-size: 11.5px;
}

.online-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 8px;
}

.online-title {
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.online-match {
  margin-left: auto;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.online-match.is-ranked {
  background: linear-gradient(135deg, #b45309, #f59e0b, #fde68a);
  color: #1c1003;
}

.online-match.is-training {
  background: rgba(148, 163, 184, 0.2);
  color: #cbd5e1;
}

.online-status.is-ok {
  color: var(--color-success-light);
  font-size: 13px;
  font-weight: 700;
}

.online-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.online-code {
  width: 140px;
  text-transform: uppercase;
}

.online-line {
  margin: 0 0 8px;
  color: var(--text-muted);
  font-size: 13px;
}

.online-line.is-bad {
  color: var(--color-danger);
}

.online-share {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
}

.online-copy {
  color: var(--text-light);
  background: transparent;
  border: 1px solid var(--border-strong) !important;
}

.online-copy:hover {
  color: var(--text-white);
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--text-muted);
}

.online-room {
  color: var(--text-white);
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 4px;
}

.online-table {
  font-weight: 800;
  margin-bottom: 2px;
}
</style>
