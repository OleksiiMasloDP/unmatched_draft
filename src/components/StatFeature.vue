<template>
  <div v-if="sign || streak" class="sf">
    <div v-if="sign" class="sf-sign">
      <img v-if="sign.image" class="sf-sign-bg" :src="sign.image" alt="" />
      <div class="sf-sign-pic">
        <img v-if="sign.image" :src="sign.image" :alt="sign.name" />
      </div>
      <div class="sf-sign-text">
        <small>{{ L.signature }}</small>
        <b class="sf-sign-name">{{ sign.name }}</b>
        <div class="sf-sign-stats">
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

    <div v-if="streak" class="sf-streak" :class="{ hot: streak.cur > 0 }">
      <div class="sf-streak-icon">🔥</div>
      <div class="sf-streak-main">
        <small>{{ L.winStreak }}</small>
        <b>{{ streak.cur }}</b>
        <span>{{ L.streakWins }}</span>
      </div>
      <div class="sf-streak-best">
        <small>{{ L.streakBest }}</small>
        <b>{{ streak.best }}</b>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  sign: { type: Object, default: null },
  streak: { type: Object, default: null },
  L: { type: Object, required: true },
});
</script>

<style scoped>
.sf {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 10px;
  margin: 0 0 14px;
}

.sf-sign,
.sf-streak {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 112px;
  padding: 14px 16px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.75);
  overflow: hidden;
}

.sf-sign-bg {
  position: absolute;
  inset: -30px;
  width: calc(100% + 60px);
  height: calc(100% + 60px);
  object-fit: cover;
  filter: blur(22px) saturate(1.3);
  opacity: 0.35;
}

.sf-sign-pic {
  position: relative;
  flex: none;
  width: 84px;
  height: 84px;
  padding: 3px;
  border-radius: 18px;
  background: linear-gradient(135deg, #facc15, #f97316 55%, #a855f7);
  box-shadow: 0 6px 22px rgba(250, 204, 21, 0.25);
}

.sf-sign-pic img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 15px;
  object-fit: cover;
  background: #0f172a;
}

.sf-sign-text {
  position: relative;
  flex: 1;
  min-width: 0;
}

.sf-sign-text small,
.sf-streak small {
  display: block;
  color: #facc15;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.sf-sign-name {
  display: block;
  overflow: hidden;
  margin: 2px 0 4px;
  color: #fff;
  font-size: 21px;
  font-weight: 900;
  line-height: 1.15;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sf-sign-stats {
  display: flex;
  gap: 14px;
  color: #cbd5e1;
  font-size: 13px;
}

.sf-sign-stats b {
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
  background: linear-gradient(90deg, #3b82f6, #facc15);
}

.sf-streak {
  background:
    radial-gradient(
      120% 120% at 0% 100%,
      rgba(249, 115, 22, 0.22),
      transparent 60%
    ),
    rgba(15, 23, 42, 0.75);
}

.sf-streak-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(249, 115, 22, 0.15);
  font-size: 34px;
  filter: grayscale(1);
  opacity: 0.6;
}

.sf-streak.hot .sf-streak-icon {
  filter: none;
  opacity: 1;
  box-shadow: 0 0 24px rgba(249, 115, 22, 0.45);
}

.sf-streak-main {
  flex: 1;
  min-width: 0;
}

.sf-streak-main b {
  display: block;
  color: #fff;
  font-size: 38px;
  font-weight: 900;
  line-height: 1;
}

.sf-streak.hot .sf-streak-main b {
  color: #fb923c;
}

.sf-streak-main span {
  color: #94a3b8;
  font-size: 12px;
}

.sf-streak-best {
  flex: none;
  padding: 8px 12px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 12px;
  text-align: center;
}

.sf-streak-best small {
  color: #94a3b8;
}

.sf-streak-best b {
  display: block;
  color: #fff;
  font-size: 22px;
  font-weight: 900;
}
</style>
