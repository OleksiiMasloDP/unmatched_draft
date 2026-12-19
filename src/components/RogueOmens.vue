<template>
  <ul v-if="items.length" class="romen">
    <li
      v-for="item in items"
      :key="item.key"
      :class="['k-' + item.kind, { 'is-pending': item.id === pending }]"
    >
      <span
        class="romen-hand"
        :style="{
          '--art': `url(${url(`images/rogue/hands/${item.id}.webp`)})`,
        }"
      />
      <span class="romen-text">
        <b>{{ item.title }}</b>
        <small>{{ item.text }}</small>
      </span>
      <span v-if="item.faces.length" class="romen-faces">
        <img
          v-for="face in item.faces"
          :key="face.name"
          :src="url(face.image)"
          :alt="face.name"
        />
      </span>
    </li>
  </ul>
</template>

<script setup>
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { useRogue } from "../composables/useRogue";
import { getHero } from "../gameDecks";
import { gestures } from "../rogue/oracle.js";

defineProps({ pending: { type: String, default: null } });

const { t } = useDraftState();
const { run } = useRogue();

const url = (path) => `${import.meta.env.BASE_URL}${path}`;

const items = computed(() => {
  const list = run.prophecies.map((item) => ({
    key: item.id,
    id: item.id,
    kind: "prophecy",
    title: t("oracle_" + item.id),
    text:
      item.id === "tears"
        ? t("oracle_tears_goal")
        : `${t(`oracle_${item.id}_goal`)}. ${t("oracleNodesLeft").replace("{n}", item.left)}`,
    faces: [],
  }));
  if (run.foreseen.length && run.phase === "map") {
    const faces = run.foreseen.map((foe) => getHero(foe.heroId));
    list.push({
      key: "foe",
      id: "foe",
      kind: "vision",
      title: t("oracleNextFoes"),
      text: faces.map((hero) => hero.name).join(", "),
      faces,
    });
  }
  const lasting = {
    boss: run.bossCut && t("oracle_boss_text"),
    life: run.lead > 0 && t("oracleFightsLeft").replace("{n}", run.lead),
    void: run.ward && t("oracle_void_text"),
  };
  for (const [id, text] of Object.entries(lasting)) {
    if (!text) continue;
    list.push({
      key: id,
      id,
      kind: gestures[id].kind,
      title: t("oracle_" + id),
      text,
      faces: [],
    });
  }
  return list;
});
</script>

<style scoped>
.romen {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0 0 14px;
  padding: 0;
  list-style: none;
}

.romen li {
  --tone: #ff8a9c;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 100%;
  padding: 6px 14px 6px 8px;
  border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
  border-radius: 12px;
  background: #07120d;
  transition:
    opacity 0.3s ease,
    scale 0.5s cubic-bezier(0.2, 1.4, 0.4, 1);
}

.romen li.is-pending {
  opacity: 0;
  scale: 0.6;
}

.romen .k-vision {
  --tone: #ffe45c;
}

.romen .k-deal {
  --tone: #7fd8ff;
}

.romen-hand {
  flex: none;
  width: 42px;
  height: 42px;
  background: var(--tone);
  mask: var(--art) center / contain no-repeat;
  -webkit-mask: var(--art) center / contain no-repeat;
}

.romen-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
}

.romen-text b {
  color: var(--tone);
}

.romen-text small {
  color: #c3d6cb;
  font-size: 0.85rem;
}

.romen-faces {
  display: flex;
  flex: none;
}

.romen-faces img {
  width: 38px;
  height: 38px;
  border: 2px solid var(--tone);
  border-radius: 50%;
  object-fit: cover;
  object-position: top;
}

.romen-faces img + img {
  margin-left: -8px;
}
</style>
