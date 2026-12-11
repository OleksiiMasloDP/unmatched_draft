<template>
  <div class="br" :class="row.win ? 'is-win' : 'is-loss'">
    <div class="br-meta">
      <span class="br-mode">{{ L.modes[row.mode] || row.mode }}</span>
      <span
        v-if="row.mode === 'online'"
        class="br-type"
        :class="{ 'is-ranked': row.ranked }"
        >{{ row.ranked ? L.rating.ranked : L.rating.training
        }}<template v-if="row.ranked && row.rDelta != null">
          ·
          <i :class="row.rDelta < 0 ? 'down' : 'up'"
            >{{ row.rDelta >= 0 ? "+" : "−" }}{{ Math.abs(row.rDelta) }}</i
          ></template
        ></span
      >
      <span v-if="mapName" class="br-dot">{{ mapName }}</span>
      <span v-if="row.turns" class="br-dot">{{ row.turns }} {{ L.turns }}</span>
      <span class="br-date">{{ date }}</span>
    </div>

    <div class="br-duel">
      <div class="br-side">
        <div class="br-ava" :class="{ won: row.win }">
          <img v-if="meAvatar" class="br-face" :src="meAvatar" alt="" />
          <span v-else class="br-face br-ph">{{ initial(meNick) }}</span>
          <img
            v-if="mine.image"
            class="br-hero"
            :src="mine.image"
            :alt="mine.name"
          />
        </div>
        <div class="br-who">
          <b>{{ meNick }}</b>
          <small>{{ mine.name }}</small>
        </div>
      </div>

      <div class="br-score">
        <span :class="{ hot: row.win }">{{ row.win ? 1 : 0 }}</span>
        <i>–</i>
        <span :class="{ hot: !row.win }">{{ row.win ? 0 : 1 }}</span>
      </div>

      <div class="br-side is-foe">
        <div class="br-who">
          <router-link
            v-if="row.foeId"
            class="br-link"
            :to="{ name: 'player', params: { id: row.foeId } }"
            >{{ foeNick }}</router-link
          >
          <b v-else>{{ foeNick }}</b>
          <small>{{ theirs.name }}</small>
        </div>
        <div class="br-ava" :class="{ won: !row.win }">
          <img v-if="foePic" class="br-face" :src="foePic" alt="" />
          <span v-else class="br-face br-ph">
            <template v-if="row.foeId">{{ initial(foeNick) }}</template>
            <AppIcon v-else name="robot-golem" />
          </span>
          <img
            v-if="theirs.image"
            class="br-hero"
            :src="theirs.image"
            :alt="theirs.name"
          />
        </div>
      </div>
    </div>

    <div class="br-foot">
      <span class="br-res">{{ row.win ? L.win : L.loss }}</span>
      <span v-if="hasHp" class="br-hp">
        <AppIcon v-if="row.win" class="br-cup" name="trophy" />
        <span :class="{ dead: !row.hpLeft }"
          ><AppIcon :name="row.hpLeft ? 'hearts' : 'skull-crossed-bones'" />
          {{ row.hpLeft || 0 }}</span
        >
        <i>v</i>
        <span :class="{ dead: !row.foeHpLeft }"
          ><AppIcon :name="row.foeHpLeft ? 'hearts' : 'skull-crossed-bones'" />
          {{ row.foeHpLeft || 0 }}</span
        >
        <AppIcon v-if="!row.win" class="br-cup" name="trophy" />
      </span>
      <span v-if="moveText" class="br-move">{{ moveText }}</span>
    </div>
  </div>
</template>

<script setup>
import AppIcon from "./AppIcon.vue";
import { computed } from "vue";
import { getMap } from "../gameMaps";
import { resolveHero } from "../profile/heroLookup";
import { foeAvatar } from "../profile/foeAvatars";

const props = defineProps({
  row: { type: Object, required: true },
  L: { type: Object, required: true },
  meNick: { type: String, default: "" },
  meAvatar: { type: String, default: "" },
});

const mine = computed(() => resolveHero({ key: props.row.hero }));
const theirs = computed(() =>
  props.row.enemy ? resolveHero({ key: props.row.enemy }) : { name: "" },
);
const mapName = computed(() =>
  props.row.map ? getMap(props.row.map)?.name || "" : "",
);
const date = computed(() =>
  new Date(props.row.at).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }),
);
const foeNick = computed(() => {
  if (props.row.foeId) return props.row.foeNick || props.L.foeLink;
  return props.row.mode === "online" ? props.L.unknownFoe : props.L.botFoe;
});
const foePic = computed(() => foeAvatar(props.row.foeId));
const hasHp = computed(
  () => props.row.foeHpLeft !== null && props.row.foeHpLeft !== undefined,
);
const moveText = computed(() => {
  if (props.row.first === null || props.row.first === undefined) return "";
  return props.row.first ? props.L.firstShort : props.L.secondShort;
});
const initial = (text) =>
  String(text || "?")
    .charAt(0)
    .toUpperCase();
</script>

<style scoped>
.br {
  position: relative;
  padding: 10px 14px 10px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 14px;
  background:
    radial-gradient(
      120% 140% at var(--glow-x, 0%) 50%,
      var(--glow, transparent),
      transparent 55%
    ),
    rgba(15, 23, 42, 0.72);
  overflow: hidden;
}

.br.is-win {
  --glow: rgba(34, 197, 94, 0.12);
  --glow-x: 0%;
}

.br.is-loss {
  --glow: rgba(239, 68, 68, 0.12);
  --glow-x: 100%;
}

.br-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  color: #94a3b8;
  font-size: 11.5px;
  font-weight: 600;
}

.br-type {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.br-type.is-ranked {
  background: linear-gradient(135deg, #b45309, #f59e0b, #fde68a);
  color: #1c1003;
}

.br-type i {
  font-style: normal;
}

.br-type i.up {
  color: #14532d;
}

.br-type i.down {
  color: #7f1d1d;
}

.br-mode {
  padding: 2px 8px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 999px;
  color: #cbd5e1;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.br-dot::before {
  content: "·";
  margin-right: 6px;
  opacity: 0.6;
}

.br-date {
  margin-left: auto;
}

.br-duel {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
}

.br-side {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.br-side.is-foe {
  justify-content: flex-end;
  text-align: right;
}

.br-ava {
  position: relative;
  flex: none;
  width: 50px;
  height: 50px;
}

.br-face {
  display: block;
  width: 100%;
  height: 100%;
  border: 2px solid rgba(148, 163, 184, 0.35);
  border-radius: 50%;
  object-fit: cover;
  background: #1e293b;
  box-sizing: border-box;
}

.br-ava.won .br-face {
  border-color: #4ade80;
  box-shadow: 0 0 12px rgba(74, 222, 128, 0.35);
}

.br-ph {
  display: grid;
  place-items: center;
  color: #e2e8f0;
  font-size: 20px;
  font-weight: 900;
}

.br-hero {
  position: absolute;
  right: -4px;
  bottom: -4px;
  width: 24px;
  height: 24px;
  border: 2px solid #0f172a;
  border-radius: 50%;
  object-fit: cover;
  background: #0f172a;
}

.br-who {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.br-who b,
.br-link {
  overflow: hidden;
  color: #f1f5f9;
  font-size: 15px;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.br-link {
  text-decoration: none;
}

.br-link:hover {
  color: #facc15;
  text-decoration: underline;
}

.br-who small {
  overflow: hidden;
  color: #94a3b8;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.br-score {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 22px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}

.br-score i {
  font-style: normal;
  font-size: 16px;
}

.br-score .hot {
  color: #34d399;
}

.br-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  color: #94a3b8;
  font-size: 12px;
  font-weight: 700;
}

.br-res {
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 900;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.is-win .br-res {
  background: rgba(34, 197, 94, 0.15);
  color: #4ade80;
}

.is-loss .br-res {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
}

.br-hp {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #fda4af;
}

.br-hp i {
  color: #64748b;
  font-style: normal;
}

.br-hp .dead {
  color: #f87171;
}

.br-cup {
  font-size: 13px;
}

@media (max-width: 520px) {
  .br-ava {
    width: 40px;
    height: 40px;
  }

  .br-who b,
  .br-link {
    font-size: 13px;
  }

  .br-score {
    font-size: 18px;
  }
}
</style>
