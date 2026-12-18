<template>
  <div class="sa container">
    <header class="sa-head">
      <div>
        <h1>
          {{ S.title }}
        </h1>
        <p v-if="data" class="sa-dim">
          {{ S.since }} {{ date(data.since) }} · {{ S.updated }}
          {{ time(loadedAt) }}
        </p>
      </div>
      <div class="sa-tools">
        <button
          type="button"
          class="sa-me"
          :class="{ on: hiddenMe }"
          :aria-pressed="hiddenMe"
          :disabled="!presence.ready"
          :title="S.hideNote"
          @click="toggleMe"
        >
          <i></i>{{ S.hideMe }}
        </button>
        <div class="sa-range">
          <button
            v-for="key in ranges"
            :key="key"
            type="button"
            :class="{ on: range === key }"
            @click="range = key"
          >
            {{ S[key] }}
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

    <p v-if="!data" class="sa-dim">{{ error || S.loading }}</p>

    <template v-else>
      <h2 class="sa-group">{{ S[range] }}</h2>
      <section class="sa-tiles">
        <div v-for="tile in tiles" :key="tile.label" class="sa-tile">
          <span class="sa-label">{{ tile.label }}</span>
          <b>{{ tile.value }}</b>
          <small v-if="tile.note">{{ tile.note }}</small>
        </div>
      </section>

      <section v-if="range === 'month'" class="sa-card">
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

      <section class="sa-card">
        <div class="sa-card-head">
          <h2>{{ range === "month" ? S.hoursAvgTitle : S.hoursTitle }}</h2>
        </div>
        <BarChart
          v-if="hourRows.some((row) => row.players)"
          :days="hourRows"
          :series="[{ key: 'players', color: C.back, label: S.active }]"
        />
        <p v-else class="sa-dim">{{ S.empty }}</p>
      </section>

      <div class="sa-pair">
        <section v-for="list in lists" :key="list.title" class="sa-card">
          <div class="sa-card-head">
            <h2>{{ list.title }}</h2>
          </div>
          <ul v-if="list.rows.length" class="sa-buckets">
            <li v-for="row in list.rows" :key="row.label">
              <span class="sa-bucket">{{ row.label }}</span>
              <span class="sa-track">
                <span
                  class="sa-fill"
                  :style="{
                    width: `${(row.n / list.max) * 100}%`,
                    background: C.back,
                  }"
                ></span>
              </span>
              <b>{{ row.n }}</b>
              <small>{{ row.note }}</small>
            </li>
          </ul>
          <p v-else class="sa-dim">{{ S.empty }}</p>
          <p v-if="list.note" class="sa-dim sa-note">{{ list.note }}</p>
        </section>
      </div>

      <section v-if="range === 'month'" class="sa-card">
        <div class="sa-card-head">
          <h2>{{ S.matchesTitle }}</h2>
        </div>
        <BarChart
          :days="days"
          :series="[{ key: 'matches', color: C.back, label: S.matches }]"
          :extra="[
            { key: 'challenges', label: S.challenges },
            { key: 'peak', label: S.peak },
          ]"
        />
      </section>

      <h2 class="sa-group">{{ S.allTime }}</h2>
      <section class="sa-tiles">
        <div v-for="tile in totalTiles" :key="tile.label" class="sa-tile">
          <span class="sa-label">{{ tile.label }}</span>
          <b>{{ tile.value }}</b>
          <small v-if="tile.note">{{ tile.note }}</small>
        </div>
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

      <details v-if="range === 'month'" class="sa-card sa-table">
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
import { computed, defineComponent, h, onMounted, ref, watch } from "vue";
import { RELAY_URL } from "../../relayConfig.js";
import { useDraftState } from "../../composables/useDraftState";
import {
  hideFromStats,
  myId,
  presence,
  statsHiddenPref,
} from "../../lobby/presence";

const C = { back: "#3b82f6", fresh: "#bd8c0c" };

const dict = {
  en: {
    title: "Players statistics",
    since: "Collected since",
    updated: "updated",
    refresh: "Refresh",
    noServer: "The stats server is unavailable.",
    loading: "Loading…",
    online: "Online now",
    players: "Players total",
    returned: "Came back",
    regulars: "Regulars",
    stickiness: "Stickiness",
    regularsNote: "5+ different days",
    stickNote: "daily / monthly",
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
    today: "Today",
    yesterday: "Yesterday",
    month: "30 days",
    hideMe: "Don't count me",
    hideNote: "Applies to this account and this browser",
    allTime: "All time",
    empty: "No data yet",
    before_today: "yesterday",
    before_yesterday: "the day before",
    before_month: "previous 30 days",
    accounts: "With an account",
    guests: "guests",
    time: "Time on site",
    timeNote: "average per player per day",
    games: "Games played",
    hoursTitle: "Players by hour",
    hoursAvgTitle: "Players by hour, daily average",
    pagesTitle: "Sections visited",
    modesTitle: "Game modes",
    gamesShort: "games",
    devicesTitle: "Devices",
    countriesTitle: "Countries",
    playersNote: "Players; next to it, the share of active ones",
    modesNote: "Players; next to it, games played to the end",
    d1: "Back the next day",
    d7: "Back within 7 days",
    ofNew: "of",
    sections: {
      home: "Home",
      draft: "Draft",
      play: "Lobby",
      game: "Game",
      "pack-draft": "Pack draft",
      rogue: "Roguelike",
      maps: "Maps",
      matchups: "Matchups",
      guide: "Guide",
      formats: "Formats",
      heroes: "Heroes",
      profile: "Profile",
      player: "Player card",
      auth: "Sign in",
    },
    modes: {
      ranked: "Ranked",
      online: "Online training",
      bot: "Against the bot",
      packDraft: "Pack draft",
      roguelike: "Roguelike",
    },
    devices: { desktop: "Computer", mobile: "Phone", tablet: "Tablet" },
    footnote:
      "A player is one browser or one account. Days follow Kyiv time. Hours, devices and countries are collected since 18 December 2026; sections, games and time on site need the updated site version.",
  },
  ua: {
    title: "Статистика гравців",
    since: "Збираємо з",
    updated: "оновлено",
    refresh: "Оновити",
    noServer: "Сервер статистики недоступний.",
    loading: "Завантаження…",
    online: "Онлайн зараз",
    players: "Усього гравців",
    returned: "Повернулися",
    regulars: "Постійні",
    stickiness: "Липкість",
    regularsNote: "5+ різних днів",
    stickNote: "день / місяць",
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
    today: "Сьогодні",
    yesterday: "Вчора",
    month: "30 днів",
    hideMe: "Не рахувати мене",
    hideNote: "Діє для цього акаунта і цього браузера",
    allTime: "За весь час",
    empty: "Даних поки немає",
    before_today: "вчора",
    before_yesterday: "позавчора",
    before_month: "попередні 30 днів",
    accounts: "З акаунтом",
    guests: "гостей",
    time: "Час на сайті",
    timeNote: "у середньому на гравця за день",
    games: "Зіграно партій",
    hoursTitle: "Гравці по годинах",
    hoursAvgTitle: "Гравці по годинах, у середньому за день",
    pagesTitle: "Які розділи відкривали",
    modesTitle: "Режими гри",
    gamesShort: "партій",
    devicesTitle: "Пристрої",
    countriesTitle: "Країни",
    playersNote: "Гравці; поруч частка від активних",
    modesNote: "Гравці; поруч скільки партій зіграно до кінця",
    d1: "Повернулися наступного дня",
    d7: "Повернулися за 7 днів",
    ofNew: "з",
    sections: {
      home: "Головна",
      draft: "Драфт",
      play: "Лобі",
      game: "Гра",
      "pack-draft": "Пак-драфт",
      rogue: "Рогалик",
      maps: "Мапи",
      matchups: "Матчапи",
      guide: "Гайд",
      formats: "Формати",
      heroes: "Герої",
      profile: "Профіль",
      player: "Картка гравця",
      auth: "Вхід",
    },
    modes: {
      ranked: "Рейтинг",
      online: "Онлайн-тренування",
      bot: "Проти бота",
      packDraft: "Пак-драфт",
      roguelike: "Рогалик",
    },
    devices: { desktop: "Комп'ютер", mobile: "Телефон", tablet: "Планшет" },
    footnote:
      "Гравець — це один браузер або один акаунт. Дні рахуються за київським часом. Години, пристрої та країни збираємо з 18 грудня 2026; розділи, партії та час на сайті — лише з оновленої версії сайту.",
  },
};

const { lang } = useDraftState();
const S = computed(() => dict[lang.value === "ua" ? "ua" : "en"]);

const data = ref(null);
const error = ref("");
const busy = ref(false);
const ranges = ["today", "yesterday", "month"];
const range = ref("today");
const hiddenMe = ref(statsHiddenPref());
const loadedAt = ref(0);

const base = () => RELAY_URL.replace(/^ws/, "http").replace(/\/+$/, "");

async function load() {
  busy.value = true;
  error.value = "";
  try {
    const response = await fetch(`${base()}/stats`);
    if (!response.ok) throw new Error("stats");
    const next = await response.json();
    if (!next.periods) throw new Error("stats");
    data.value = next;
    loadedAt.value = Date.now();
  } catch {
    error.value = S.value.noServer;
  } finally {
    busy.value = false;
  }
}

const toggleMe = () => {
  hiddenMe.value = !hiddenMe.value;
  hideFromStats(hiddenMe.value);
};

watch(
  () => [presence.ready, myId.value],
  ([ready]) => ready && hideFromStats(hiddenMe.value),
  { immediate: true, flush: "post" },
);
watch(() => presence.statsHidden, load);

const days = computed(() =>
  (data.value ? data.value.days : []).slice(-30).map((row) => ({
    ...row,
    back: Math.max(0, row.active - row.fresh),
  })),
);

const period = computed(() => data.value.periods[range.value]);

const hourRows = computed(() =>
  period.value.hours.map((players, hour) => ({
    day: `${String(hour).padStart(2, "0")}:00`,
    label: String(hour),
    players,
  })),
);

const pct = (part, whole) =>
  whole ? `${Math.round((part / whole) * 100)}%` : "—";

const duration = (seconds) => {
  if (seconds === null || seconds === undefined) return "—";
  const unit = (value, name) =>
    new Intl.NumberFormat(lang.value === "ua" ? "uk" : "en", {
      style: "unit",
      unit: name,
      unitDisplay: "short",
    }).format(value);
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return unit(seconds, "second");
  if (minutes < 60) return unit(minutes, "minute");
  return `${unit(Math.floor(minutes / 60), "hour")} ${unit(minutes % 60, "minute")}`;
};

const tiles = computed(() => {
  const now = period.value;
  const prev = now.prev;
  const against = (field) =>
    prev ? `${S.value[`before_${range.value}`]}: ${prev[field]}` : "";
  return [
    { label: S.value.active, value: now.active, note: against("active") },
    { label: S.value.fresh, value: now.fresh, note: against("fresh") },
    {
      label: S.value.returning,
      value: now.returning,
      note: against("returning"),
    },
    {
      label: S.value.accounts,
      value: now.accounts,
      note: `${S.value.guests}: ${now.active - now.accounts}`,
    },
    {
      label: S.value.time,
      value: duration(now.seconds),
      note: S.value.timeNote,
    },
    { label: S.value.games, value: now.games, note: against("games") },
    { label: S.value.matches, value: now.matches, note: against("matches") },
    {
      label: S.value.challenges,
      value: now.challenges,
      note: against("challenges"),
    },
    { label: S.value.peak, value: now.peak, note: against("peak") },
  ];
});

const totalTiles = computed(() => {
  const value = data.value;
  const { d1, d7 } = value.retention;
  const kept = (row) => `${row.kept} ${S.value.ofNew} ${row.size}`;
  return [
    { label: S.value.online, value: value.online },
    { label: S.value.players, value: value.players },
    {
      label: S.value.accounts,
      value: value.accounts,
      note: pct(value.accounts, value.players),
    },
    {
      label: S.value.returned,
      value: pct(value.returned, value.players),
      note: kept({ kept: value.returned, size: value.players }),
    },
    { label: S.value.d1, value: pct(d1.kept, d1.size), note: kept(d1) },
    { label: S.value.d7, value: pct(d7.kept, d7.size), note: kept(d7) },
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
  ];
});

const countryName = (code) => {
  try {
    return new Intl.DisplayNames([lang.value === "ua" ? "uk" : "en"], {
      type: "region",
    }).of(code);
  } catch {
    return code;
  }
};

const lists = computed(() => {
  const now = period.value;
  const share = (rows, label) =>
    rows.map((row) => ({
      label: label(row.name),
      n: row.n,
      note: pct(row.n, now.active),
    }));
  return [
    {
      title: S.value.pagesTitle,
      rows: share(now.pages, (name) => S.value.sections[name] || name),
      note: S.value.playersNote,
    },
    {
      title: S.value.modesTitle,
      rows: now.modes.map((row) => ({
        label: S.value.modes[row.name] || row.name,
        n: row.n,
        note: `${row.games} ${S.value.gamesShort}`,
      })),
      note: S.value.modesNote,
    },
    {
      title: S.value.devicesTitle,
      rows: share(now.devices, (name) => S.value.devices[name] || name),
    },
    {
      title: S.value.countriesTitle,
      rows: share(now.countries, countryName),
    },
  ].map((list) => ({
    ...list,
    max: Math.max(1, ...list.rows.map((row) => row.n)),
  }));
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
  },
  setup(props) {
    const hover = ref(-1);
    const H = 200;
    const PAD = { top: 10, right: 8, bottom: 22, left: 30 };
    return () => {
      const W = 720;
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
      const labelEvery = Math.ceil(rows.length / 8);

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
              row.label ?? row.day.slice(5).replace("-", "."),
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

onMounted(load);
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
  flex-wrap: wrap;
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

.sa-me {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 4px;
  border: 0;
  background: transparent;
  color: #cbd5e1;
  font-weight: 700;
  font-size: 13px;
}

.sa-me i {
  position: relative;
  width: 34px;
  height: 20px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.16);
}

.sa-me i::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.15s;
}

.sa-me.on i {
  background: #3b6bff;
}

.sa-me.on i::after {
  transform: translateX(14px);
}

.sa-me:disabled {
  opacity: 0.5;
}

.sa-group {
  margin: 22px 0 10px;
  font-size: 1.1rem;
  font-weight: 900;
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

.sa-label {
  color: #94a3b8;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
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
  margin-bottom: 14px;
}

.sa-pair .sa-card {
  margin-bottom: 0;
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
  grid-template-columns: minmax(64px, 130px) 1fr 32px minmax(40px, auto);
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
