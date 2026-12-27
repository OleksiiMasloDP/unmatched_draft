<template>
  <Teleport to="body">
    <div class="vs" @click="$emit('close')">
      <div
        v-if="match"
        class="vs-match"
        :class="match.ranked ? 'is-ranked' : 'is-training'"
      >
        <span>{{ match.label }}</span>
      </div>
      <p v-if="match && match.note" class="vs-note">{{ match.note }}</p>
      <div class="vs-stage">
        <div class="vs-side vs-left">
          <ProfileCard v-bind="left" />
          <LookTitle :uid="leftId" :small="false" />
          <b class="vs-hero">{{ leftHero }}</b>
          <span v-if="match && match.left" class="vs-elo">{{
            match.left
          }}</span>
        </div>
        <div class="vs-mid">
          <span class="vs-flash"></span>
          <span class="vs-text">VS</span>
        </div>
        <div class="vs-side vs-right">
          <ProfileCard v-bind="right" />
          <LookTitle :uid="rightId" :small="false" />
          <b class="vs-hero">{{ rightHero }}</b>
          <span v-if="match && match.right" class="vs-elo">{{
            match.right
          }}</span>
        </div>
      </div>
      <button type="button" class="vs-skip" @click.stop="$emit('close')">
        {{ skip }}
      </button>
    </div>
  </Teleport>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import ProfileCard from "./ProfileCard.vue";
import LookTitle from "../battlepass/LookTitle.vue";

defineProps({
  left: { type: Object, required: true },
  right: { type: Object, required: true },
  leftHero: { type: String, default: "" },
  rightHero: { type: String, default: "" },
  leftId: { type: String, default: "" },
  rightId: { type: String, default: "" },
  skip: { type: String, default: "" },
  match: { type: Object, default: null },
});
const emit = defineEmits(["close"]);

let timer = 0;
onMounted(() => {
  timer = window.setTimeout(() => emit("close"), 4200);
});
onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<style>
.vs {
  position: fixed;
  inset: 0;
  z-index: 6000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(30, 20, 60, 0.92),
    rgba(4, 6, 14, 0.97)
  );
  animation: vs-fade 0.35s ease-out both;
  overflow: hidden;
}

.vs-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
}

.vs-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.vs-left {
  animation: vs-in-left 0.7s cubic-bezier(0.2, 0.9, 0.25, 1.1) both;
}

.vs-right {
  animation: vs-in-right 0.7s cubic-bezier(0.2, 0.9, 0.25, 1.1) 0.1s both;
}

.vs-match {
  position: absolute;
  top: 7vh;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 34px;
  clip-path: polygon(
    14px 0,
    calc(100% - 14px) 0,
    100% 50%,
    calc(100% - 14px) 100%,
    14px 100%,
    0 50%
  );
  font-size: 1rem;
  font-weight: 900;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  animation: vs-match 0.6s cubic-bezier(0.2, 1.4, 0.4, 1) 0.2s both;
}

.vs-match.is-ranked {
  background: linear-gradient(
    135deg,
    #78350f,
    #f59e0b 45%,
    #fde68a 55%,
    #b45309
  );
  color: #1c1003;
  box-shadow: 0 0 40px rgba(245, 158, 11, 0.45);
}

.vs-match.is-training {
  background: linear-gradient(135deg, #334155, #94a3b8, #334155);
  color: #0f172a;
}

.vs-note {
  position: absolute;
  top: calc(7vh + 52px);
  left: 50%;
  width: min(90vw, 520px);
  margin: 0;
  transform: translateX(-50%);
  color: #cbd5e1;
  font-size: 13px;
  text-align: center;
  animation: vs-fade 0.5s ease-out 0.5s both;
}

.vs-elo {
  padding: 3px 12px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.55);
  border: 1px solid rgba(253, 230, 138, 0.5);
  color: #fde68a;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  animation: vs-fade 0.5s ease-out 0.9s both;
}

@keyframes vs-match {
  from {
    opacity: 0;
    transform: translate(-50%, -30px) scale(0.6);
  }
}

.vs-hero {
  color: #fff;
  font-size: 1.15rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-shadow: 0 2px 10px #000;
  animation: vs-fade 0.5s ease-out 0.7s both;
}

.vs-mid {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 110px;
}

.vs-text {
  position: relative;
  font-size: 4rem;
  font-weight: 900;
  font-style: italic;
  color: #facc15;
  text-shadow:
    0 0 24px rgba(250, 204, 21, 0.85),
    0 4px 0 #7c2d12;
  animation: vs-slam 0.55s cubic-bezier(0.2, 1.4, 0.3, 1) 0.55s both;
}

.vs-flash {
  position: absolute;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.95),
    rgba(250, 204, 21, 0.4) 40%,
    transparent 70%
  );
  animation: vs-burst 0.7s ease-out 0.6s both;
}

.vs-skip {
  position: absolute;
  right: 18px;
  bottom: 18px;
  padding: 8px 16px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.4);
  color: #e2e8f0;
  font-weight: 700;
}

@keyframes vs-fade {
  from {
    opacity: 0;
  }
}

@keyframes vs-in-left {
  from {
    opacity: 0;
    transform: translateX(-70vw) rotate(-14deg);
  }
}

@keyframes vs-in-right {
  from {
    opacity: 0;
    transform: translateX(70vw) rotate(14deg);
  }
}

@keyframes vs-slam {
  from {
    opacity: 0;
    transform: scale(4);
  }
}

@keyframes vs-burst {
  from {
    opacity: 1;
    transform: scale(0.1);
  }
  to {
    opacity: 0;
    transform: scale(2.2);
  }
}

@media (max-width: 760px) {
  .vs-stage {
    flex-direction: column;
    gap: 0;
  }

  .vs-side {
    zoom: 0.55;
  }

  .vs-mid {
    height: 70px;
  }

  .vs-text {
    font-size: 3rem;
  }

  .vs-match {
    top: 10px;
    font-size: 0.8rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .vs *,
  .vs {
    animation-duration: 0.01s !important;
    animation-delay: 0s !important;
  }
}
</style>
