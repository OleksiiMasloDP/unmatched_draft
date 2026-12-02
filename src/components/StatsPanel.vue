<template>
  <div class="sp">
    <div class="sp-tabs">
      <button
        v-for="item in tabs"
        :key="item"
        type="button"
        class="sp-tab"
        :class="{ on: tab === item }"
        @click="tab = item"
      >
        {{ L.statTabs[item] }}
      </button>
    </div>

    <template v-if="tab === 'rogue'">
      <section class="sp-block">
        <h3 class="sp-bh">{{ L.statTabs.rogue }}</h3>
        <p class="sp-note">{{ L.rogueNote }}</p>
        <slot name="rogue"></slot>
      </section>
    </template>

    <template v-else-if="tab !== 'league'">
      <section class="sp-block">
        <h3 class="sp-bh">{{ L.summary }}</h3>
        <p v-if="L.xpRate[tab]" class="sp-note">{{ L.xpRate[tab] }}</p>
        <div class="sp-kpis">
          <div class="sp-kpi">
            <b>{{ view.wins }}</b><span>{{ L.wins }}</span>
          </div>
          <div class="sp-kpi">
            <b>{{ view.losses }}</b><span>{{ L.losses }}</span>
          </div>
          <div class="sp-kpi">
            <b>{{ rate(view.wins, view.wins + view.losses) }}%</b
            ><span>{{ L.winrate }}</span>
          </div>
          <div v-if="tab !== 'modes'" class="sp-kpi">
            <b>{{ view.dealt }}</b><span>{{ L.damage }}</span>
          </div>
        </div>
      </section>
      <StatFeature
        :sign="signature(view.heroes)"
        :streak="streakOf(view)"
        :L="L"
      />
      <section class="sp-block">
        <h3 class="sp-bh">{{ L.fighterStats }}</h3>
        <p v-if="!view.heroes.length" class="sp-note">{{ L.noStats }}</p>
        <FighterCard v-else :rows="view.heroes" :L="L" />
      </section>
      <section
        v-if="tab === 'players' && view.foes && view.foes.length"
        class="sp-block"
      >
        <h3 class="sp-bh">{{ L.frequentOpponents }}</h3>
        <div class="sp-foes">
          <router-link
            v-for="foe in foesShown"
            :key="foe.id"
            class="sp-foe"
            :to="{ name: 'player', params: { id: foe.id } }"
          >
            <img
              v-if="foeAvatar(foe.id)"
              class="sp-foe-ava"
              :src="foeAvatar(foe.id)"
              alt=""
            />
            <span v-else class="sp-foe-ava is-ph">{{
              (foe.nick || L.anonymous).charAt(0).toUpperCase()
            }}</span>
            <span class="sp-foe-main">
              <b>{{ foe.nick || L.anonymous }}</b>
              <small>{{ foe.played }} {{ L.gamesWord }}</small>
              <span class="sp-foe-bar"
                ><i :style="{ width: rate(foe.wins, foe.played) + '%' }"></i
              ></span>
            </span>
            <span class="sp-foe-rec">
              <span class="is-w">{{ foe.wins }}</span><i>–</i
              ><span class="is-l">{{ foe.played - foe.wins }}</span>
              <small>{{ rate(foe.wins, foe.played) }}%</small>
            </span>
          </router-link>
        </div>
        <button
          v-if="view.foes.length > 6"
          type="button"
          class="sp-more"
          @click="foesAll = !foesAll"
        >
          {{ foesAll ? L.tl.showLess : L.tl.showAll }}
        </button>
      </section>
      <section v-if="$slots.battles" class="sp-block">
        <h3 class="sp-bh">{{ L.tabs.history }}</h3>
        <slot
          name="battles"
          :mode="tab === 'players' ? 'online' : 'packDraft'"
        ></slot>
      </section>
    </template>

    <template v-else>
      <template v-if="data.league">
        <section class="sp-block">
          <h3 class="sp-bh">{{ L.summary }}</h3>
          <div class="sp-kpis">
            <div class="sp-kpi">
              <b>{{ leagueView.wins }}</b><span>{{ L.wins }}</span>
            </div>
            <div class="sp-kpi">
              <b>{{ leagueView.losses }}</b><span>{{ L.losses }}</span>
            </div>
            <div class="sp-kpi">
              <b>{{ rate(leagueView.wins, leagueView.games) }}%</b
              ><span>{{ L.winrate }}</span>
            </div>
          </div>
        </section>
        <StatFeature :sign="signature(leagueView.heroes)" :L="L" />
        <section class="sp-block">
          <h3 class="sp-bh">{{ L.fighterStats }}</h3>
          <FighterCard :rows="leagueView.heroes" :L="L" />
        </section>
        <div class="sp-sum">
          <b>{{ data.league.username }}</b>
          <span v-if="data.league.rating"
            >{{ L.tl.rating }}: {{ data.league.rating
            }}<template v-if="data.league.deviation">
              ± {{ data.league.deviation }}</template
            >
            · {{ data.league.ratedMatches }} {{ L.tl.rated }}</span
          >
          <span v-if="data.league.importedAt"
            >{{ L.tl.imported }}:
            {{ new Date(data.league.importedAt).toLocaleDateString() }}</span
          >
        </div>
        <div v-if="own" class="sp-toggles">
          <label
            ><input
              type="checkbox"
              :checked="prefs.leaguePrimary"
              @change="setPref('leaguePrimary', $event.target.checked)"
            />
            {{ L.leaguePrimary }}</label
          >
          <label
            ><input
              type="checkbox"
              :checked="prefs.leagueMerge"
              @change="setPref('leagueMerge', $event.target.checked)"
            />
            {{ L.leagueMerge }}</label
          >
        </div>
      </template>
      <p v-else-if="!own" class="sp-note">{{ L.noLeague }}</p>
      <slot name="league-form"></slot>
    </template>
  </div>
</template>

<script setup>
import { computed, defineComponent, h, ref, useSlots, watch } from "vue";
import { resolveHero } from "../profile/heroLookup";
import { foeAvatar } from "../profile/foeAvatars";
import StatFeature from "./StatFeature.vue";

const props = defineProps({
  data: { type: Object, required: true },
  L: { type: Object, required: true },
  prefs: { type: Object, required: true },
  own: { type: Boolean, default: false },
});
const emit = defineEmits(["pref"]);

const setPref = (key, value) => emit("pref", key, value);

const rate = (wins, games) => (games ? Math.round((wins / games) * 100) : 0);

const pctOf = (row) => rate(row.wins, row.played);

const signature = (rows) => {
  if (!rows || !rows.length) return null;
  const top = [...rows].sort(
    (a, b) => b.played - a.played || b.wins - a.wins,
  )[0];
  if (!top.played) return null;
  const hero = resolveHero(top);
  return { ...hero, played: top.played, pct: pctOf(top) };
};

const streakOf = (v) =>
  v && (v.curStreak || v.bestStreak)
    ? { cur: v.curStreak || 0, best: v.bestStreak || 0 }
    : null;

const heroRow = (row, extra) => {
  const hero = resolveHero(row);
  return h("div", { class: "sp-row", key: row.key || row.name }, [
    hero.image
      ? h("img", { src: hero.image, alt: "" })
      : h("span", { class: "sp-noimg" }),
    h("div", { class: "sp-main" }, [
      h("div", { class: "sp-top" }, [
        h("span", hero.name),
        h("span", { class: "sp-val" }, extra(row)),
      ]),
      h("div", { class: "sp-bar" }, [
        h("i", { style: { width: pctOf(row) + "%" } }),
      ]),
    ]),
  ]);
};

const byPlayed = (a, b) => b.played - a.played || b.wins - a.wins;

const FighterCard = defineComponent({
  props: { rows: Array, L: Object },
  setup(p) {
    const mode = ref("hero");
    const more = ref(false);
    return () => {
      const rows = p.rows || [];
      const L = p.L;
      const pool = rows.filter((r) => r.played >= 3);
      let list = rows;
      if (mode.value === "most") list = [...rows].sort(byPlayed).slice(0, 8);
      if (mode.value === "best")
        list = [...(pool.length ? pool : rows)]
          .sort((a, b) => pctOf(b) - pctOf(a) || byPlayed(a, b))
          .slice(0, 8);
      if (mode.value === "hero" && !more.value) list = rows.slice(0, 8);
      const line = (r) => [
        h("b", `${pctOf(r)}%`),
        ` · ${r.played} ${L.gamesWord} · ${r.wins} ${L.wonWord}`,
      ];
      const heroLine = (r) => [
        h("b", `${pctOf(r)}%`),
        ` · ${L.winsWord}: ${r.wins} ${L.of} ${r.played}`,
      ];
      const tabs = [
        ["hero", L.byHero],
        ["most", L.mostPlayed],
        ["best", L.bestPerforming],
      ];
      return h("div", { class: "sp-card" }, [
        h(
          "div",
          { class: "sp-sub" },
          tabs.map(([id, label]) =>
            h(
              "button",
              {
                type: "button",
                class: ["sp-chip", { on: mode.value === id }],
                onClick: () => (mode.value = id),
              },
              label,
            ),
          ),
        ),
        ...list.map((r) => heroRow(r, mode.value === "hero" ? heroLine : line)),
        mode.value === "hero" && rows.length > 8
          ? h(
              "button",
              {
                type: "button",
                class: "sp-more",
                onClick: () => (more.value = !more.value),
              },
              more.value ? L.tl.showLess : L.tl.showAll,
            )
          : null,
      ]);
    };
  },
});

const leagueOn = computed(() => Boolean(props.data.league));
const slots = useSlots();
const tabs = computed(() => {
  const own = slots.rogue
    ? ["players", "modes", "rogue"]
    : ["players", "modes"];
  return props.prefs.leaguePrimary && leagueOn.value
    ? ["league", ...own]
    : [...own, "league"];
});
const tab = ref(tabs.value[0]);
watch(
  () => props.prefs.leaguePrimary,
  () => {
    tab.value = tabs.value[0];
  },
);
const foesAll = ref(false);

const foesShown = computed(() =>
  (view.value.foes || []).slice(0, foesAll.value ? 9999 : 6),
);

const leagueRows = computed(() =>
  (props.data.league ? props.data.league.fighters : []).map((row) => ({
    key: row.key,
    name: row.name,
    played: row.games,
    wins: row.wins,
  })),
);

const leagueView = computed(() => {
  const heroes = leagueRows.value;
  const games = heroes.reduce((sum, row) => sum + row.played, 0);
  const wins = heroes.reduce((sum, row) => sum + row.wins, 0);
  return { wins, losses: games - wins, games, heroes };
});

const mergeRows = (base, extra) => {
  const map = new Map();
  [...base, ...extra].forEach((row) => {
    const id = row.key || "n:" + row.name;
    const have = map.get(id) || { ...row, played: 0, wins: 0 };
    have.played += row.played;
    have.wins += row.wins;
    map.set(id, have);
  });
  return [...map.values()].sort((a, b) => b.played - a.played);
};

const view = computed(() => {
  const d = props.data;
  const base = d[tab.value];
  if (tab.value === "players" && props.prefs.leagueMerge && d.league) {
    const league = leagueView.value;
    return {
      wins: base.wins + league.wins,
      losses: base.losses + league.losses,
      dealt: base.dealt,
      heroes: mergeRows(base.heroes, league.heroes),
    };
  }
  return base;
});
</script>

<style>
.sp-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.sp-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  padding: 4px;
  margin-bottom: 14px;
  border: 1px solid var(--line, rgba(255, 255, 255, 0.1));
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.55);
}

.sp-tab {
  flex: 1 1 auto;
  padding: 7px 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--mut, #94a3b8);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}

.sp-tab:hover {
  color: var(--strong, #fff);
}

.sp-tab.on {
  color: #0b1220;
  background: #e2e8f0;
}

.sp-block {
  margin-bottom: 14px;
  padding: 18px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.72);
}

.sp-bh {
  margin: 0 0 14px;
  color: #fff;
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.01em;
}

.sp-block .sp-kpis {
  margin-bottom: 0;
}

.sp-block .sp-card {
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
}

.sp-chip {
  padding: 5px 13px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font-weight: 700;
  font-size: 13px;
}

.sp-chip.on {
  background: rgba(59, 107, 255, 0.25);
  border-color: #3b6bff;
}

.sp-note {
  margin: 0 0 12px;
  font-size: 12px;
  color: #64748b;
}

.sp-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.sp-kpi {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 6px;
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.1);
}

.sp-kpi b {
  font-size: 22px;
}

.sp-kpi span {
  font-size: 12px;
  color: #94a3b8;
}

.sp-h {
  margin: 4px 0 10px;
  font-size: 14px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #cbd5e1;
}

.sp-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.sp-row img,
.sp-noimg {
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  object-fit: cover;
  background: rgba(148, 163, 184, 0.15);
}

.sp-main {
  flex: 1;
  min-width: 0;
}

.sp-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  margin-bottom: 4px;
}

.sp-top > span:first-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 700;
}

.sp-val {
  flex: none;
  color: #94a3b8;
}

.sp-bar {
  height: 6px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.18);
  overflow: hidden;
}

.sp-bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #3b6bff, #f5c518);
}

.sp-more {
  margin-top: 4px;
  padding: 6px 14px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  background: transparent;
  color: inherit;
}

.sp-sum {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 8px 0 12px;
}

.sp-card {
  margin-bottom: 14px;
  padding: 12px 14px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 14px;
  background: rgba(148, 163, 184, 0.06);
}

.sp-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.sp-foes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 8px;
  margin-bottom: 10px;
}

.sp-foe {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.6);
  color: inherit;
  text-decoration: none;
  transition:
    border-color 0.15s,
    transform 0.15s;
}

.sp-foe:hover {
  border-color: rgba(250, 204, 21, 0.6);
  transform: translateY(-1px);
}

.sp-foe-ava {
  flex: none;
  width: 44px;
  height: 44px;
  border: 2px solid rgba(148, 163, 184, 0.35);
  border-radius: 50%;
  object-fit: cover;
  background: #1e293b;
  box-sizing: border-box;
}

.sp-foe-ava.is-ph {
  display: grid;
  place-items: center;
  color: #e2e8f0;
  font-weight: 900;
}

.sp-foe-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.sp-foe-main b {
  overflow: hidden;
  color: #f1f5f9;
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sp-foe-main small {
  color: #94a3b8;
  font-size: 11.5px;
}

.sp-foe-bar {
  height: 4px;
  margin-top: 5px;
  border-radius: 999px;
  background: rgba(239, 68, 68, 0.35);
  overflow: hidden;
}

.sp-foe-bar i {
  display: block;
  height: 100%;
  background: #22c55e;
}

.sp-foe-rec {
  flex: none;
  text-align: right;
  font-size: 16px;
  font-weight: 900;
}

.sp-foe-rec i {
  margin: 0 2px;
  color: #64748b;
  font-style: normal;
}

.sp-foe-rec .is-w {
  color: #4ade80;
}

.sp-foe-rec .is-l {
  color: #f87171;
}

.sp-foe-rec small {
  display: block;
  color: #94a3b8;
  font-size: 11px;
  font-weight: 700;
}

.sp-toggles {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
  font-size: 14px;
}
</style>
