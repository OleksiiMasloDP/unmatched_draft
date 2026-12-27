<template>
  <div v-if="presence.ready" class="pb">
    <button type="button" class="pb-strip" @click="openModal('online')">
      <span class="pb-count">
        <i class="pb-pulse"></i>
        <b>{{ onlineCount }}</b>
        <span>{{ P.online }}</span>
      </span>
      <span class="pb-chips">
        <span v-if="!others.length" class="pb-none">{{ P.nobody }}</span>
        <span
          v-for="item in preview"
          :key="item.id"
          class="pb-chip"
          :class="item.status"
        >
          <PlayerAvatar :player="item" :size="22" />
          <span class="pb-nick">{{ item.nick }}</span>
        </span>
      </span>
      <span v-if="hidden > 0" class="pb-more">+{{ hidden }}</span>
      <span
        v-if="presence.offlineLoaded"
        class="pb-off"
        @click.stop="openModal('offline')"
      >
        {{ P.offline }} {{ presence.offline.length }}
      </span>
      <span class="pb-all">{{ P.showAll }}</span>
    </button>

    <Teleport to="body">
      <div v-if="open" class="pb-modal" @click.self="open = false">
        <div class="pb-dialog" role="dialog" aria-modal="true">
          <header class="pb-head">
            <h2>{{ P.title }}</h2>
            <button
              type="button"
              class="pb-x"
              :aria-label="P.close"
              @click="open = false"
            >
              ×
            </button>
          </header>

          <div class="pb-tabs">
            <button
              type="button"
              class="pb-tab"
              :class="{ on: tab === 'online' }"
              @click="tab = 'online'"
            >
              <i class="pb-dot idle"></i>{{ P.online }}
              <small>{{ onlineCount }}</small>
            </button>
            <button
              type="button"
              class="pb-tab"
              :class="{ on: tab === 'offline' }"
              @click="tab = 'offline'"
            >
              <i class="pb-dot off"></i>{{ P.offline }}
              <small>{{
                presence.offlineLoaded ? presence.offline.length : "…"
              }}</small>
            </button>
          </div>

          <input v-model="query" class="pb-search" :placeholder="P.search" />

          <ul v-if="rows.length" class="pb-list">
            <li
              v-for="item in rows"
              :key="item.id"
              class="pb-row"
              :class="{ me: item.id === myId }"
            >
              <component
                :is="item.account ? 'router-link' : 'div'"
                class="pb-who"
                v-bind="profileLink(item)"
                @click="item.account && (open = false)"
              >
                <PlayerAvatar
                  :player="item"
                  :size="38"
                  :status="tab === 'online' ? item.status : 'off'"
                />
                <div class="pb-main">
                  <b class="pb-name">
                    {{ item.nick }}
                    <LookTitle v-if="item.account" :uid="item.id" />
                    <em v-if="item.id === myId" class="pb-tag">{{ P.you }}</em>
                    <em v-else-if="!item.account" class="pb-tag">{{
                      P.guest
                    }}</em>
                  </b>
                  <span class="pb-sub">
                    <template v-if="tab === 'online'">
                      <span class="pb-state" :class="item.status">{{
                        stateLabel(item.status)
                      }}</span>
                    </template>
                    <template v-else
                      >{{ P.seen }} {{ ago(item.lastSeen) }}</template
                    >
                  </span>
                </div>
              </component>
              <button
                v-if="tab === 'online' && item.id !== myId"
                type="button"
                class="pb-btn"
                :disabled="
                  item.status === 'playing' || Boolean(presence.outgoing)
                "
                :title="item.status === 'playing' ? P.playing : P.challenge"
                @click="fight(item)"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
                  <path d="m13 19 6-6M16 16l4 4M19 21l2-2" />
                  <path d="M14.5 6.5 18 3h3v3l-3.5 3.5" />
                  <path d="m5 14 4 4M7 17l-3 3M3 19l2 2" />
                </svg>
                <span>{{ P.challenge }}</span>
              </button>
            </li>
          </ul>
          <p v-else class="pb-empty">
            <template v-if="query">{{ P.noMatch }}</template>
            <template
              v-else-if="tab === 'offline' && !presence.offlineLoaded"
              >{{ P.loading }}</template
            >
            <template v-else>{{
              tab === "online" ? P.nobody : P.nobodyOffline
            }}</template>
          </p>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import LookTitle from "../battlepass/LookTitle.vue";
import { useDraftState } from "../composables/useDraftState";
import { playersDict } from "../lobby/playersDict";
import { challenge, loadOffline, myId, presence } from "../lobby/presence";
import PlayerAvatar from "./PlayerAvatar.vue";

const PREVIEW = 8;
const ORDER = { idle: 0, hosting: 1, playing: 2 };

const { lang } = useDraftState();
const P = computed(() => playersDict[lang.value === "ua" ? "ua" : "en"]);

const open = ref(false);
const tab = ref("online");
const query = ref("");

const others = computed(() =>
  presence.list
    .filter((item) => item.id !== myId.value)
    .sort(
      (a, b) =>
        ORDER[a.status] - ORDER[b.status] ||
        Number(b.account) - Number(a.account) ||
        a.since - b.since,
    ),
);

const onlineCount = computed(() => presence.list.length);
const preview = computed(() => others.value.slice(0, PREVIEW));
const hidden = computed(() => others.value.length - preview.value.length);

const rows = computed(() => {
  const text = query.value.trim().toLowerCase();
  const me = presence.list.find((item) => item.id === myId.value);
  const base =
    tab.value === "online"
      ? [...(me ? [me] : []), ...others.value]
      : presence.offline;
  if (!text) return base;
  return base.filter((item) =>
    String(item.nick || "")
      .toLowerCase()
      .includes(text),
  );
});

const stateLabel = (status) =>
  status === "playing"
    ? P.value.playing
    : status === "hosting"
      ? P.value.atTable
      : P.value.free;

const ago = (time) => {
  const minutes = Math.floor((Date.now() - time) / 60000);
  if (minutes < 1) return P.value.justNow;
  if (minutes < 60) return `${minutes} ${P.value.minAgo}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${P.value.hAgo}`;
  return `${Math.floor(hours / 24)} ${P.value.dAgo}`;
};

const profileLink = (item) =>
  item.account
    ? {
        to: {
          name: "player",
          params: { id: String(item.id).replace(/^u-/, "") },
        },
      }
    : {};

const openModal = (next) => {
  tab.value = next;
  query.value = "";
  open.value = true;
  loadOffline();
};

const fight = async (item) => {
  open.value = false;
  await challenge(item);
};

const onKey = (event) => {
  if (event.key === "Escape") open.value = false;
};

watch(open, (value) => {
  if (value) window.addEventListener("keydown", onKey);
  else window.removeEventListener("keydown", onKey);
});

watch(
  () => presence.ready,
  (ready) => {
    if (ready) loadOffline();
  },
);

onMounted(() => {
  if (presence.ready) loadOffline();
});
</script>

<style scoped>
.pb {
  margin-bottom: 12px;
}

.pb-strip {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
  padding: 7px 10px 7px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(20, 28, 48, 0.78);
  color: #e2e8f0;
  text-align: left;
  transition: border-color 0.15s;
}

.pb-strip:hover {
  border-color: rgba(250, 204, 21, 0.45);
}

.pb-count {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: #94a3b8;
  font-weight: 700;
}

.pb-count b {
  color: #fff;
  font-size: 14px;
  font-weight: 900;
}

.pb-pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.6);
  animation: pb-pulse 2s infinite;
}

@keyframes pb-pulse {
  70% {
    box-shadow: 0 0 0 7px rgba(74, 222, 128, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(74, 222, 128, 0);
  }
}

.pb-chips {
  flex: 1;
  min-width: 0;
  display: flex;
  gap: 6px;
  overflow: hidden;
  mask-image: linear-gradient(90deg, #000 85%, transparent);
}

.pb-none {
  color: #64748b;
  font-size: 12.5px;
  white-space: nowrap;
}

.pb-chip {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  max-width: 130px;
  padding: 2px 9px 2px 2px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  font-size: 12.5px;
  font-weight: 700;
}

.pb-chip.playing {
  opacity: 0.55;
}

.pb-nick {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pb-more {
  flex: none;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(250, 204, 21, 0.14);
  color: #facc15;
  font-size: 12px;
  font-weight: 900;
}

.pb-off {
  flex: none;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #94a3b8;
  font-size: 11.5px;
  font-weight: 700;
}

.pb-off:hover {
  color: #e2e8f0;
}

.pb-all {
  flex: none;
  color: #facc15;
  font-size: 12px;
  font-weight: 800;
}

.pb-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.6);
}

.pb-dialog {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 460px;
  max-height: min(640px, 88vh);
  padding: 18px;
  border-radius: 18px;
  background: #121a2e;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #e2e8f0;
}

.pb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.pb-head h2 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 900;
}

.pb-x {
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.06);
  color: #cbd5e1;
  font-size: 20px;
  line-height: 1;
}

.pb-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  margin-bottom: 10px;
  border-radius: 12px;
  background: rgba(8, 11, 22, 0.6);
}

.pb-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #94a3b8;
  font-weight: 800;
  font-size: 13px;
}

.pb-tab small {
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  font-size: 11px;
}

.pb-tab.on {
  background: #facc15;
  color: #1a1204;
}

.pb-tab.on small {
  background: rgba(26, 18, 4, 0.15);
}

.pb-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.pb-dot.idle {
  background: #4ade80;
}

.pb-dot.off {
  background: #64748b;
}

.pb-search {
  padding: 9px 12px;
  margin-bottom: 10px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(8, 11, 22, 0.6);
  color: #fff;
  font: inherit;
  font-size: 14px;
}

.pb-list {
  list-style: none;
  margin: 0;
  padding: 0 2px 0 0;
  display: grid;
  gap: 6px;
  overflow-y: auto;
}

.pb-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 8px 10px;
  border-radius: 12px;
  background: rgba(20, 28, 48, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.pb-row.me {
  border-color: rgba(250, 204, 21, 0.35);
}

.pb-who {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  color: inherit;
  text-decoration: none;
}

a.pb-who:hover .pb-name,
a.pb-who:focus-visible .pb-name {
  color: #facc15;
}

.pb-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.pb-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
}

.pb-tag {
  margin-left: 6px;
  padding: 0 6px;
  border-radius: 6px;
  background: rgba(148, 163, 184, 0.2);
  color: #94a3b8;
  font-size: 10px;
  font-style: normal;
  text-transform: uppercase;
}

.pb-sub {
  color: #94a3b8;
  font-size: 12px;
}

.pb-state {
  font-weight: 800;
}

.pb-state.idle {
  color: #4ade80;
}

.pb-state.hosting {
  color: #facc15;
}

.pb-state.playing {
  color: #f87171;
}

.pb-btn {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 0;
  border-radius: 10px;
  background: #3b6bff;
  color: #fff;
  font-weight: 800;
  font-size: 12.5px;
}

.pb-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.pb-btn:disabled {
  opacity: 0.35;
}

.pb-empty {
  padding: 30px 0;
  margin: 0;
  text-align: center;
  color: #94a3b8;
}

@media (max-width: 640px) {
  .pb-all,
  .pb-off {
    display: none;
  }
  .pb-btn span {
    display: none;
  }
  .pb-btn {
    padding: 9px 11px;
  }
}
</style>
