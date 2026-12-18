<template>
  <div class="fl container">
    <h1 class="page-main-title">{{ t("fxLabTitle") }}</h1>

    <nav class="fl-tabs" :aria-label="t('fxLabTitle')">
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        :class="{ 'is-on': tab === item.id }"
        :aria-pressed="tab === item.id"
        @click="go({ tab: item.id })"
      >
        {{ t(item.label) }}
      </button>
    </nav>

    <nav v-if="tab === 'heroes'" class="fl-heroes">
      <button
        v-for="id in heroes"
        :key="id"
        type="button"
        :class="{ 'is-on': hero === id }"
        :aria-pressed="hero === id"
        @click="go({ tab, hero: id })"
      >
        <img :src="getHero(id).image" alt="" />
        {{ getHero(id).name }}
      </button>
    </nav>

    <FxBoardLab v-if="tab === 'maps'" :groups="mapGroups" />
    <template v-else-if="tab === 'heroes'">
      <FxBoardLab
        v-if="hero === 'deadpool'"
        hero="deadpool"
        :groups="deadpoolGroups"
      />
      <RexWalkPage v-else-if="hero === 't-rex'" class="fl-inner" />
      <FxGameLab v-else :only="['die']" />
    </template>
    <OracleLabPage v-else-if="tab === 'rogue'" class="fl-inner" />
    <FxGameLab v-else />
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDraftState } from "../../composables/useDraftState";
import { getHero } from "../../gameDecks";
import { buildAllCards } from "../../packDraftData";
import { gameMaps } from "../../gameMaps";
import { TOKENS, tokenIds } from "../../gameTokens";
import { SCENES } from "../../scenes/index.js";
import FxBoardLab from "../FxBoardLab.vue";
import FxGameLab from "../FxGameLab.vue";

const RexWalkPage = defineAsyncComponent(() => import("./RexWalkPage.vue"));
const OracleLabPage = defineAsyncComponent(() => import("./OracleLabPage.vue"));

const { t, lang } = useDraftState();
const route = useRoute();
const router = useRouter();

const tabs = [
  { id: "maps", label: "fxLabMaps" },
  { id: "heroes", label: "fxLabHeroes" },
  { id: "rogue", label: "fxLabRogue" },
  { id: "game", label: "fxLabGame" },
];
const heroes = ["deadpool", "t-rex", "krang"].filter(getHero);
const pick = (list, value) => (list.includes(value) ? value : list[0]);
const tab = computed(() =>
  pick(
    tabs.map((item) => item.id),
    route.query.tab,
  ),
);
const hero = computed(() => pick(heroes, route.query.hero));
const go = (query) => router.replace({ query });

const TOKEN_RESULT = {
  "laser-turret": { harm: 2 },
  "first-aid-kit": { heal: 2 },
  "xl-slushie": { heal: 3 },
  "electrified-floor": { harm: 1 },
};
const mapGroups = computed(() => [
  ...gameMaps
    .map((map) => ({
      title: map.name,
      items: tokenIds("scheme", map.id).map((id) => ({
        id,
        token: id,
        map: map.id,
        image: TOKENS[id].image,
        name: t("token_" + id),
        text: t("tokenDesc_" + id),
        ...TOKEN_RESULT[id],
      })),
    }))
    .filter((group) => group.items.length),
  ...gameMaps
    .filter((map) => map.danger?.length || map.doors?.length)
    .map((map) => {
      const kind = map.danger?.length ? "danger" : "door";
      const label = kind === "danger" ? "fxLabDanger" : "fxLabDoor";
      return {
        title: map.name,
        items: [
          {
            id: map.id + "-" + kind,
            [kind]: true,
            map: map.id,
            image: map.image,
            wide: true,
            name: t(label),
            text: t(label + "Text"),
          },
        ],
      };
    }),
]);

const CARD_RESULT = {
  "deadpool-merc-for-hire-llc": { harm: 1 },
  "rob-s-pouch-shoe-emporium": { push: true },
  "klunkin-heads": { pack: true, harm: 3 },
  "excuse-me-while-i-grow-some-limbs": { count: 2 },
  "gaze-of-stone": { harm: 8 },
  "non-retinal-scan-access-to-danger": { heal: 1 },
  "gimme-gimme-chimichanga": { heal: 1 },
  "i-always-get-the-last-word": { harm: 1 },
  "and-for-my-next-move": { harm: 2, mode: "hit" },
  "they-have-an-amazing-buffet": { heal: 2 },
  "transit-card": { move: 330 },
  sweeet: { move: 400 },
  "dumpster-divin-deadpool": { heal: 1, count: 5 },
  faint: { heal: 2 },
};
const HOME = "hells-kitchen";
const heroCards = (id) => buildAllCards().filter((card) => card.heroId === id);
const deadpoolGroups = computed(() => {
  const items = heroCards("deadpool")
    .filter((card) => SCENES["deadpool/" + card.key])
    .flatMap((card) => {
      const item = {
        id: card.key,
        scene: "deadpool/" + card.key,
        map: HOME,
        image: card.image,
        name: card.name,
        text: card.text?.[lang.value] || card.text?.en || "",
        ...CARD_RESULT[card.key],
      };
      if (card.key !== "and-for-my-next-move") return [item];
      return [
        item,
        {
          ...item,
          id: card.key + "-move",
          name: t("fxLabMove").replace("{name}", card.name),
          text: t("fxLabMoveText"),
          mode: "move",
          harm: 0,
        },
      ];
    });
  return [
    {
      title: "",
      items: [
        ...items,
        {
          id: "regen",
          scene: "deadpool/regen",
          map: HOME,
          image: getHero("deadpool").image,
          name: t("fxLabRegen"),
          text: t("fxLabRegenText"),
          heal: 1,
        },
      ],
    },
  ];
});
</script>

<style scoped>
.fl {
  padding-block: 24px 48px;
  color: var(--text-white);
}

.fl-tabs,
.fl-heroes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.fl-tabs button,
.fl-heroes button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 16px;
  border: 2px solid var(--border-medium);
  border-radius: 999px;
  background: var(--bg-slate);
  color: var(--text-white);
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
}

.fl-heroes button {
  padding: 4px 14px 4px 4px;
}

.fl-heroes img {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
  object-position: top;
}

.fl-tabs button.is-on {
  border-color: var(--color-player);
  background: var(--color-player);
}

.fl-heroes button.is-on {
  border-color: var(--color-warning);
}

.fl-tabs button:focus-visible,
.fl-heroes button:focus-visible {
  outline: 3px solid var(--color-warning);
  outline-offset: 2px;
}

.fl-inner {
  padding: 0;
}
</style>
