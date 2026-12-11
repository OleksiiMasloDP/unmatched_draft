<template>
  <div class="sa container">
    <header class="sa-head">
      <div>
        <h1>{{ S.title }}</h1>
        <p v-if="data" class="sa-dim">
          {{ S.since }} {{ date(data.since) }} · {{ S.updated }}
          {{ time(loadedAt) }}
        </p>
      </div>
      <div class="sa-tools">
        <div class="sa-range">
          <button
            v-for="n in [14, 30, 60]"
            :key="n"
            type="button"
            :class="{ on: range === n }"
            @click="range = n"
          >
            {{ n }}{{ S.d }}
          </button>
        </div>
        <button
          type="button"
          class="sa-btn ghost"
          :disabled="busy"
          @click="load"
        >
          {{ S.refresh }}
        </button>
      </div>
    </header>

    <form v-if="!data" class="sa-login" @submit.prevent="load">
      <label>{{ S.key }}</label>
      <input
        v-model="key"
        type="password"
        class="sa-input"
        autocomplete="off"
      />
      <button type="submit" class="sa-btn" :disabled="!key || busy">
        {{ S.open }}
      </button>
      <p v-if="error" class="sa-error">{{ error }}</p>
      <p class="sa-dim">{{ S.keyHint }}</p>
    </form>

    <template v-else>
      <section class="sa-tiles">
        <div v-for="tile in tiles" :key="tile.label" class="sa-tile">
          <span class="sa-label">{{ tile.label }}</span>
          <b>{{ tile.value }}</b>
          <small v-if="tile.note">{{ tile.note }}</small>
        </div>
      </section>

      <section class="sa-card">
        <div class="sa-card-head">
          <h2>{{ S.activeTitle }}</h2>
          <div class="sa-legend">
            <span
              ><i :style="{ background: C.back }"></i>{{ S.returning }}</span
            >
            <span><i :style="{ background: C.fresh }"></i>{{ S.fresh }}</span>
          </div>
        </div>
        <BarChart
          :days="days"
          :series="[
            { key: 'back', color: C.back, label: S.returning },
            { key: 'fresh', color: C.fresh, label: S.fresh },
          ]"
          :total-label="S.active"
        />
      </section>

      <div class="sa-pair">
        <section class="sa-card">
          <div class="sa-card-head">
            <h2>{{ S.matchesTitle }}</h2>
          </div>
          <BarChart
            :days="days"
            :series="[{ key: 'matches', color: C.back, label: S.matches }]"
            :width="420"
            :extra="[
              { key: 'challenges', label: S.challenges },
              { key: 'peak', label: S.peak },
            ]"
          />
        </section>

        <section class="sa-card">
          <div class="sa-card-head">
            <h2>{{ S.loyaltyTitle }}</h2>
          </div>
          <ul class="sa-buckets">
            <li v-for="row in buckets" :key="row.bucket">
              <span class="sa-bucket">{{ row.bucket }} {{ S.days }}</span>
              <span class="sa-track">
                <span
                  class="sa-fill"
                  :style="{
                    width: `${(row.n / bucketMax) * 100}%`,
                    background: C.back,
                  }"
                ></span>
              </span>
              <b>{{ row.n }}</b>
              <small>{{ pct(row.n, data.players) }}</small>
            </li>
          </ul>
          <p class="sa-dim sa-note">{{ S.loyaltyNote }}</p>
        </section>
      </div>

      <details class="sa-card sa-table">
        <summary>{{ S.table }}</summary>
        <table>
          <thead>
            <tr>
              <th>{{ S.date }}</th>
              <th>{{ S.active }}</th>
              <th>{{ S.fresh }}</th>
              <th>{{ S.returning }}</th>
              <th>{{ S.matches }}</th>
              <th>{{ S.challenges }}</th>
              <th>{{ S.peak }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in [...days].reverse()" :key="row.day">
              <td>{{ row.day }}</td>
              <td>{{ row.active }}</td>
              <td>{{ row.fresh }}</td>
              <td>{{ row.back }}</td>
              <td>{{ row.matches }}</td>
              <td>{{ row.challenges }}</td>
              <td>{{ row.peak }}</td>
            </tr>
          </tbody>
        </table>
      </details>

      <p class="sa-dim sa-note">{{ S.footnote }}</p>
    </template>
  </div>
</template>

<script setup>
import { computed, defineComponent, h, onMounted, ref } from "vue";
import { RELAY_URL } from "../../relayConfig.js";
import { useDraftState } from "../../composables/useDraftState";

const KEY = "unmatchedStatsKey";
const C = { back: "#3b82f6", fresh: "#bd8c0c" };

const dict = {
  en: {
    title: "Players statistics",
    since: "Collected since",
    updated: "updated",
    refresh: "Refresh",
    d: "d",
    key: "Access key",
    keyHint: "The key is STATS_KEY from the relay worker secrets.",
    open: "Open",
    wrongKey: "Wrong key.",
    noKey: "STATS_KEY is not set on the relay worker.",
    noServer: "The stats server is unavailable.",
    online: "Online now",
    players: "Players total",
    today: "Today",
    week: "Last 7 days",
    month: "Last 30 days",
    new7: "New in 7 days",
    returned: "Came back",
    regulars: "Regulars",
    stickiness: "Stickiness",
    matchesTotal: "Online matches",
    ofAll: "of all players",
    regularsNote: "5+ different days",
    stickNote: "daily / monthly",
    inRange: "in the period",
    activeTitle: "Active players per day",
    active: "Active",
    fresh: "New",
    returning: "Returning",
    matchesTitle: "Online matches per day",
    matches: "Matches",
    challenges: "Challenges",
    peak: "Peak online",
    loyaltyTitle: "How many days players came",
    days: "d.",
    loyaltyNote:
      "Players who came only once are visitors. Growth of the lower rows means people come back.",
    table: "Table by day",
    date: "Date",
    footnote:
      "A player is one browser or one account. Data is collected by the online server from the moment it was deployed; Google Analytics has the history before that.",
  },
  ua: {
    title: "Статистика гравців",
    since: "Збираємо з",
    updated: "оновлено",
    refresh: "Оновити",
    d: "д",
    key: "Ключ доступу",
    keyHint: "Ключ — це STATS_KEY із секретів relay-воркера.",
    open: "Відкрити",
    wrongKey: "Невірний ключ.",
    noKey: "На relay-воркері не задано STATS_KEY.",
    noServer: "Сервер статистики недоступний.",
    online: "Онлайн зараз",
    players: "Усього гравців",
    today: "Сьогодні",
    week: "За 7 днів",
    month: "За 30 днів",
    new7: "Нових за 7 днів",
    returned: "Повернулися",
    regulars: "Постійні",
    stickiness: "Липкість",
    matchesTotal: "Онлайн-матчів",
    ofAll: "від усіх гравців",
    regularsNote: "5+ різних днів",
    stickNote: "день / місяць",
    inRange: "за період",
    activeTitle: "Активні гравці по днях",
    active: "Активні",
    fresh: "Нові",
    returning: "Повторні",
    matchesTitle: "Онлайн-матчі по днях",
    matches: "Матчі",
    challenges: "Виклики",
    peak: "Пік онлайну",
    loyaltyTitle: "Скільки днів заходили гравці",
    days: "дн.",
    loyaltyNote:
      "Ті, хто зайшов лише раз, — відвідувачі. Якщо нижні рядки ростуть, люди повертаються.",
    table: "Таблиця по днях",
    date: "Дата",
    footnote:
      "Гравець — це один браузер або один акаунт. Дані збирає онлайн-сервер із моменту його розгортання; історію до того видно в Google Analytics.",
  },
};

const { lang } = useDraftState();
const S = computed(() => dict[lang.value === "ua" ? "ua" : "en"]);

const readKey = () => {
  try {
    return localStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
};

const key = ref(readKey());
const data = ref(null);
const error = ref("");
const busy = ref(false);
const range = ref(30);
const loadedAt = ref(0);

const base = () => RELAY_URL.replace(/^ws/, "http").replace(/\/+$/, "");

async function load() {
  if (!key.value) return;
  busy.value = true;
  error.value = "";
  try {
    const response = await fetch(
      `${base()}/stats?key=${encodeURIComponent(key.value)}`,
    );
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      error.value =
        body.error === "forbidden"
          ? S.value.wrongKey
          : body.error === "no-key"
            ? S.value.noKey
            : S.value.noServer;
      if (body.error === "forbidden") data.value = null;
      return;
    }
    data.value = body;
    loadedAt.value = Date.now();
    try {
      localStorage.setItem(KEY, key.value);
    } catch {
      return;
    }
  } catch {
    error.value = S.value.noServer;
  } finally {
    busy.value = false;
  }
}

const days = computed(() =>
  (data.value ? data.value.days : []).slice(-range.value).map((row) => ({
    ...row,
    back: Math.max(0, row.active - row.fresh),
  })),
);

const sum = (field) => days.value.reduce((total, row) => total + row[field], 0);

const pct = (part, whole) =>
  whole ? `${Math.round((part / whole) * 100)}%` : "—";

const tiles = computed(() => {
  const value = data.value;
  if (!value) return [];
  return [
    { label: S.value.online, value: value.online },
    { label: S.value.players, value: value.players },
    { label: S.value.today, value: value.dau },
    { label: S.value.week, value: value.wau },
    { label: S.value.month, value: value.mau },
    { label: S.value.new7, value: value.new7 },
    {
      label: S.value.returned,
      value: pct(value.returned, value.players),
      note: `${value.returned} ${S.value.ofAll}`,
    },
    {
      label: S.value.regulars,
      value: value.regulars,
      note: S.value.regularsNote,
    },
    {
      label: S.value.stickiness,
      value: pct(value.dau, value.mau),
      note: S.value.stickNote,
    },
    {
      label: S.value.matchesTotal,
      value: sum("matches"),
      note: S.value.inRange,
    },
  ];
});

const bucketOrder = ["1", "2-3", "4-7", "8-15", "16+"];
const buckets = computed(() => {
  const found = new Map(
    (data.value ? data.value.buckets : []).map((row) => [row.bucket, row.n]),
  );
  return bucketOrder.map((bucket) => ({ bucket, n: found.get(bucket) || 0 }));
});
const bucketMax = computed(() =>
  Math.max(1, ...buckets.value.map((row) => row.n)),
);

const date = (stamp) =>
  stamp
    ? new Date(stamp).toLocaleDateString(lang.value === "ua" ? "uk" : "en")
    : "—";
const time = (stamp) =>
  stamp
    ? new Date(stamp).toLocaleTimeString(lang.value === "ua" ? "uk" : "en", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const BarChart = defineComponent({
  props: {
    days: { type: Array, required: true },
    series: { type: Array, required: true },
    extra: { type: Array, default: () => [] },
    totalLabel: { type: String, default: "" },
    width: { type: Number, default: 720 },
  },
  setup(props) {
    const hover = ref(-1);
    const H = 200;
    const PAD = { top: 10, right: 8, bottom: 22, left: 30 };
    return () => {
      const W = props.width;
      const rows = props.days;
      const totals = rows.map((row) =>
        props.series.reduce((total, item) => total + row[item.key], 0),
      );
      const raw = Math.max(1, ...totals);
      const step = raw <= 5 ? 1 : Math.ceil(raw / 4 / 5) * 5 || 1;
      const max = Math.ceil(raw / step) * step;
      const plotW = W - PAD.left - PAD.right;
      const plotH = H - PAD.top - PAD.bottom;
      const slot = plotW / Math.max(1, rows.length);
      const barW = Math.max(3, Math.min(22, slot - 4));
      const y = (value) => PAD.top + plotH - (value / max) * plotH;
      const ticks = [];
      for (let value = 0; value <= max; value += step) ticks.push(value);
      const labelEvery = Math.ceil(rows.length / (W < 500 ? 5 : 8));

      const children = [];
      for (const value of ticks) {
        children.push(
          h("line", {
            x1: PAD.left,
            x2: W - PAD.right,
            y1: y(value),
            y2: y(value),
            class: value === 0 ? "sa-axis" : "sa-grid",
          }),
          h(
            "text",
            {
              x: PAD.left - 6,
              y: y(value) + 4,
              class: "sa-tick",
              "text-anchor": "end",
            },
            String(value),
          ),
        );
      }
      rows.forEach((row, index) => {
        const x = PAD.left + index * slot + (slot - barW) / 2;
        let acc = 0;
        const visible = props.series.filter((item) => row[item.key] > 0);
        visible.forEach((item, position) => {
          const top = y(acc + row[item.key]);
          const bottom = y(acc);
          const gap = position > 0 ? 2 : 0;
          const height = Math.max(0, bottom - top - gap);
          const last = position === visible.length - 1;
          const r = last ? Math.min(3, barW / 2, height) : 0;
          children.push(
            h("path", {
              d: `M${x},${top + height}V${top + r}q0,-${r} ${r},-${r}H${x + barW - r}q${r},0 ${r},${r}V${top + height}Z`,
              fill: item.color,
              opacity: hover.value === -1 || hover.value === index ? 1 : 0.45,
            }),
          );
          acc += row[item.key];
        });
        const tail = rows.length - 1 - index;
        if (
          (index % labelEvery === 0 &&
            (tail === 0 || tail >= labelEvery / 2)) ||
          tail === 0
        ) {
          children.push(
            h(
              "text",
              {
                x: PAD.left + index * slot + slot / 2,
                y: H - 6,
                class: "sa-tick",
                "text-anchor": "middle",
              },
              row.day.slice(5).replace("-", "."),
            ),
          );
        }
        children.push(
          h("rect", {
            x: PAD.left + index * slot,
            y: PAD.top,
            width: slot,
            height: plotH,
            fill: "transparent",
            onMouseenter: () => (hover.value = index),
            onMouseleave: () => (hover.value = -1),
          }),
        );
      });

      const tip = [];
      if (hover.value >= 0 && rows[hover.value]) {
        const row = rows[hover.value];
        const left = ((PAD.left + hover.value * slot + slot / 2) / W) * 100;
        tip.push(
          h(
            "div",
            {
              class: "sa-tip",
              style: {
                left: `${Math.min(80, Math.max(12, left))}%`,
              },
            },
            [
              h("b", row.day),
              props.totalLabel
                ? h("div", [
                    h("span", props.totalLabel),
                    h("b", String(totals[hover.value])),
                  ])
                : null,
              ...props.series.map((item) =>
                h("div", [
                  h("span", [
                    h("i", { style: { background: item.color } }),
                    item.label,
                  ]),
                  h("b", String(row[item.key])),
                ]),
              ),
              ...props.extra.map((item) =>
                h("div", [
                  h("span", item.label),
                  h("b", String(row[item.key])),
                ]),
              ),
            ],
          ),
        );
      }

      return h("div", { class: "sa-chart" }, [
        h("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" }, children),
        ...tip,
      ]);
    };
  },
});

onMounted(() => {
  if (key.value) load();
});
</script>

<style scoped>
.sa {
  max-width: 1072px;
  margin: 0 auto;
  padding: 24px 16px 48px;
  color: #e2e8f0;
}

.sa-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.sa-head h1 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 900;
}

.sa-dim {
  margin: 4px 0 0;
  color: #94a3b8;
  font-size: 13px;
}

.sa-tools {
  display: flex;
  gap: 8px;
  align-items: center;
}

.sa-range {
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(8, 11, 22, 0.6);
}

.sa-range button {
  padding: 6px 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #94a3b8;
  font-weight: 800;
  font-size: 12.5px;
}

.sa-range button.on {
  background: #facc15;
  color: #1a1204;
}

.sa-btn {
  padding: 9px 18px;
  border: 0;
  border-radius: 10px;
  background: #3b6bff;
  color: #fff;
  font-weight: 800;
  font-size: 13px;
}

.sa-btn.ghost {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #cbd5e1;
}

.sa-btn:disabled {
  opacity: 0.5;
}

.sa-login {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 360px;
  padding: 20px;
  border-radius: 16px;
  background: rgba(20, 28, 48, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.sa-login label,
.sa-label {
  color: #94a3b8;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sa-input {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(8, 11, 22, 0.7);
  color: #fff;
  font: inherit;
}

.sa-error {
  margin: 0;
  color: #f87171;
  font-size: 13px;
}

.sa-tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.sa-tile {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(20, 28, 48, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.sa-tile b {
  color: #fff;
  font-size: 1.7rem;
  font-weight: 900;
  line-height: 1.15;
}

.sa-tile small {
  color: #64748b;
  font-size: 12px;
}

.sa-card {
  position: relative;
  padding: 16px 18px;
  margin-bottom: 14px;
  border-radius: 16px;
  background: rgba(20, 28, 48, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.sa-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.sa-card h2 {
  margin: 0;
  font-size: 1rem;
  font-weight: 900;
}

.sa-legend {
  display: flex;
  gap: 14px;
  color: #cbd5e1;
  font-size: 12.5px;
}

.sa-legend i {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 6px;
  border-radius: 3px;
}

.sa-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.sa-pair .sa-card {
  margin-bottom: 14px;
}

.sa-buckets {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.sa-buckets li {
  display: grid;
  grid-template-columns: 64px 1fr 40px 40px;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.sa-bucket {
  color: #cbd5e1;
}

.sa-track {
  height: 12px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.05);
  overflow: hidden;
}

.sa-fill {
  display: block;
  height: 100%;
  border-radius: 0 4px 4px 0;
}

.sa-buckets b {
  text-align: right;
}

.sa-buckets small {
  color: #94a3b8;
  text-align: right;
}

.sa-note {
  margin-top: 12px;
  font-size: 12px;
}

.sa-table summary {
  cursor: pointer;
  font-weight: 800;
}

.sa-table table {
  width: 100%;
  margin-top: 12px;
  border-collapse: collapse;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.sa-table th,
.sa-table td {
  padding: 6px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  text-align: right;
}

.sa-table th:first-child,
.sa-table td:first-child {
  text-align: left;
}

.sa-table th {
  color: #94a3b8;
  font-weight: 700;
}

:deep(.sa-chart) {
  position: relative;
}

:deep(.sa-chart svg) {
  display: block;
  width: 100%;
  height: auto;
}

:deep(.sa-grid) {
  stroke: rgba(255, 255, 255, 0.06);
}

:deep(.sa-axis) {
  stroke: rgba(255, 255, 255, 0.2);
}

:deep(.sa-tick) {
  fill: #64748b;
  font-size: 11px;
}

:deep(.sa-tip) {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  min-width: 150px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #0b1020;
  border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 12px;
  pointer-events: none;
}

:deep(.sa-tip > div) {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #cbd5e1;
}

:deep(.sa-tip i) {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  border-radius: 2px;
}

@media (max-width: 760px) {
  .sa-pair {
    grid-template-columns: 1fr;
  }
}
</style>
