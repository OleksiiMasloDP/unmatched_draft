<template>
  <div v-if="sign || streak" class="sf">
    <section v-if="sign" class="sf-card">
      <h3 class="sf-h">{{ L.signature }}</h3>
      <div class="sf-body">
        <img
          v-if="sign.image"
          class="sf-pic"
          :src="sign.image"
          :alt="sign.name"
        />
        <div class="sf-text">
          <b class="sf-name">{{ sign.name }}</b>
          <div class="sf-stats">
            <span
              ><b>{{ sign.played }}</b> {{ L.gamesWord }}</span
            >
            <span
              ><b>{{ sign.pct }}%</b> {{ L.wonWord }}</span
            >
          </div>
          <div class="sf-bar">
            <i :style="{ width: sign.pct + '%' }"></i>
          </div>
        </div>
      </div>
    </section>

    <section v-if="streak" class="sf-card">
      <h3 class="sf-h">{{ L.winStreak }}</h3>
      <div class="sf-body">
        <div class="sf-icon" :class="{ off: !streak.cur }">
          <AppIcon name="flame" size="34px" />
        </div>
        <div class="sf-text">
          <b class="sf-big">{{ streak.cur }}</b>
          <span class="sf-sub">{{ L.streakWins }}</span>
        </div>
        <div class="sf-best">
          <small>{{ L.streakBest }}</small>
          <b>{{ streak.best }}</b>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import AppIcon from "./AppIcon.vue";
defineProps({
  sign: { type: Object, default: null },
  streak: { type: Object, default: null },
  L: { type: Object, required: true },
});
</script>

<style scoped>
.sf {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
  margin: 0 0 14px;
}

.sf-card {
  padding: 18px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.72);
}

.sf-h {
  margin: 0 0 14px;
  color: #fff;
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.01em;
}

.sf-body {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sf-pic {
  flex: none;
  width: 76px;
  height: 76px;
  border: 2px solid rgba(250, 204, 21, 0.7);
  border-radius: 16px;
  object-fit: cover;
  background: #0f172a;
}

.sf-text {
  flex: 1;
  min-width: 0;
}

.sf-name {
  display: block;
  overflow: hidden;
  margin-bottom: 4px;
  color: #fff;
  font-size: 22px;
  font-weight: 900;
  line-height: 1.15;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sf-stats {
  display: flex;
  gap: 14px;
  color: #94a3b8;
  font-size: 13px;
}

.sf-stats b {
  color: #fff;
  font-size: 15px;
}

.sf-bar {
  height: 6px;
  margin-top: 8px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.2);
  overflow: hidden;
}

.sf-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #facc15;
}

.sf-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border: 1px solid rgba(249, 115, 22, 0.45);
  border-radius: 16px;
  background: rgba(249, 115, 22, 0.12);
  font-size: 32px;
}

.sf-icon.off {
  filter: grayscale(1);
  opacity: 0.5;
}

.sf-big {
  display: block;
  color: #fb923c;
  font-size: 40px;
  font-weight: 900;
  line-height: 1;
}

.sf-sub {
  color: #94a3b8;
  font-size: 13px;
}

.sf-best {
  flex: none;
  padding: 8px 14px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 12px;
  text-align: center;
}

.sf-best small {
  display: block;
  color: #94a3b8;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sf-best b {
  color: #fff;
  font-size: 22px;
  font-weight: 900;
}
</style>
