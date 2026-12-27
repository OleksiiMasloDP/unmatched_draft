<template>
  <span class="pa" :style="{ width: `${size}px`, height: `${size}px` }">
    <LookFrame v-if="src" :uid="player.id" :image="src" :size="size">
      <img :src="src" alt="" class="pa-img" />
    </LookFrame>
    <span
      v-else
      class="pa-img pa-initial"
      :style="{ fontSize: `${Math.max(11, Math.round(size * 0.42))}px` }"
      >{{ initial }}</span
    >
    <i
      v-if="dot"
      class="pa-dot"
      :class="dot"
      :style="{ width: `${dotSize}px`, height: `${dotSize}px` }"
    ></i>
  </span>
</template>

<script setup>
import { computed } from "vue";
import { playerPicture } from "../profile/foeAvatars";
import LookFrame from "../battlepass/LookFrame.vue";

const props = defineProps({
  player: { type: Object, required: true },
  size: { type: Number, default: 32 },
  status: { type: String, default: "" },
});

const src = computed(() => playerPicture(props.player.id, props.player.avatar));
const initial = computed(() =>
  String(props.player.nick || "?")
    .slice(0, 1)
    .toUpperCase(),
);
const dot = computed(() => props.status || props.player.status || "");
const dotSize = computed(() => Math.max(7, Math.round(props.size * 0.3)));
</script>

<style scoped>
.pa {
  position: relative;
  flex: none;
  display: inline-block;
}

.pa-img {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 1.5px solid rgba(255, 255, 255, 0.14);
}

.pa-initial {
  background: #2a3550;
  color: #cbd5e1;
  font-weight: 900;
}

.pa-dot {
  position: absolute;
  right: -1px;
  bottom: -1px;
  border-radius: 50%;
  border: 2px solid #121a2e;
}

.pa-dot.idle {
  background: #4ade80;
}

.pa-dot.hosting {
  background: #facc15;
}

.pa-dot.playing {
  background: #f87171;
}

.pa-dot.off {
  background: #64748b;
}
</style>
