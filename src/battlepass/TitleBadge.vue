<template>
  <span class="tb" :class="rarity">
    <span class="tb-gem" aria-hidden="true"></span>
    <span class="tb-text">{{ text }}</span>
  </span>
</template>

<script setup>
defineProps({
  text: { type: String, required: true },
  rarity: { type: String, default: "common" },
});
</script>

<style scoped>
.tb {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 14px 5px 10px;
  overflow: hidden;
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  white-space: nowrap;
  border-radius: 8px;
  clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
}
.tb-gem {
  width: 9px;
  height: 9px;
  flex: none;
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
}
.common {
  color: #e2e8f0;
  background: linear-gradient(180deg, #4b5563, #1f2937);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.common .tb-gem {
  background: #cbd5e1;
}
.rare {
  color: #e0f2fe;
  background: linear-gradient(180deg, #0ea5e9, #0c4a6e);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}
.rare .tb-gem {
  background: #bae6fd;
}
.epic {
  color: #fdf4ff;
  background: linear-gradient(135deg, #7c3aed, #c026d3 60%, #6d28d9);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 0 14px rgba(192, 38, 211, 0.45);
}
.epic .tb-gem {
  background: #f5d0fe;
  box-shadow: 0 0 6px #f0abfc;
}
.legendary {
  color: #3b2300;
  background: linear-gradient(
    90deg,
    #fbbf24,
    #fff3c4,
    #f59e0b,
    #fff3c4,
    #fbbf24
  );
  background-size: 300% 100%;
  box-shadow: 0 0 18px rgba(251, 191, 36, 0.5);
  animation: tb-sweep 4s linear infinite;
}
.legendary .tb-gem {
  background: #b91c1c;
}
.legendary::after {
  position: absolute;
  inset: 0;
  content: "";
  background: linear-gradient(
    110deg,
    transparent 40%,
    rgba(255, 255, 255, 0.8) 50%,
    transparent 60%
  );
  background-size: 250% 100%;
  animation: tb-shine 3s ease-in-out infinite;
}
@keyframes tb-sweep {
  to {
    background-position: 300% 0;
  }
}
@keyframes tb-shine {
  0%,
  50% {
    background-position: 150% 0;
  }
  100% {
    background-position: -100% 0;
  }
}
</style>
