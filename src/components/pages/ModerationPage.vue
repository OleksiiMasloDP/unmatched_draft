<template>
  <div class="md container">
    <h1>{{ L.title }}</h1>
    <p v-if="!user" class="md-note">{{ L.signIn }}</p>
    <p v-else-if="!moderation.loaded" class="md-note">…</p>
    <div
      v-else-if="!moderation.moderator && moderation.claimable"
      class="md-note"
    >
      <p>{{ L.claimHint }}</p>
      <button type="button" class="md-claim" @click="claim">
        {{ L.claim }}
      </button>
      <p v-if="error" class="md-error">{{ error }}</p>
    </div>
    <p v-else-if="!moderation.moderator" class="md-note">{{ L.noAccess }}</p>
    <template v-else>
      <nav class="md-tabs">
        <button
          v-for="item in tabs"
          :key="item"
          type="button"
          :class="{ on: tab === item }"
          @click="openTab(item)"
        >
          {{ L.tabs[item] }}
          <span v-if="item === 'reports' && reports.length" class="md-count">
            {{ reports.length }}
          </span>
        </button>
        <label class="md-require">
          <input
            type="checkbox"
            :checked="settings?.require_image_check"
            @change="toggleRequire($event.target.checked)"
          />
          {{ L.require }}
        </label>
      </nav>

      <p v-if="error" class="md-error">{{ error }}</p>
      <p v-if="busy" class="md-note">…</p>

      <form
        v-if="tab === 'search'"
        class="md-search"
        @submit.prevent="runSearch"
      >
        <input v-model="query" type="search" :placeholder="L.searchHint" />
        <button type="submit">{{ L.find }}</button>
      </form>

      <section v-if="tab === 'bans'" class="md-list">
        <p v-if="!bans.length && !busy" class="md-note">{{ L.empty }}</p>
        <div v-for="ban in bans" :key="ban.id" class="md-ban">
          <router-link :to="{ name: 'player', params: { id: ban.user_id } }">
            {{ ban.nick || ban.user_id }}
          </router-link>
          <b>{{ L.kinds[ban.kind] }}</b>
          <span>{{ ban.until ? when(ban.until) : L.forever }}</span>
          <span class="md-dim">{{ ban.reason }}</span>
          <button type="button" @click="act(() => modApi.unban(ban.id))">
            {{ L.unban }}
          </button>
        </div>
      </section>

      <section v-else class="md-list">
        <p v-if="!players.length && !busy" class="md-note">{{ L.empty }}</p>
        <article v-for="player in players" :key="player.id" class="md-player">
          <header class="md-player-head">
            <img
              v-if="player.card.avatarImg"
              class="md-ava"
              :src="player.card.avatarImg"
              alt=""
            />
            <div>
              <router-link :to="{ name: 'player', params: { id: player.id } }">
                <b>{{ player.nick || player.id }}</b>
              </router-link>
              <span v-if="player.card.imagesHidden" class="md-tag">
                {{ L.hiddenTag }}
              </span>
              <span
                v-for="ban in activeBans(player)"
                :key="ban.id"
                class="md-tag is-ban"
              >
                {{ L.kinds[ban.kind] }}
              </span>
              <p class="md-dim">
                {{ L.pastBans.replace("{n}", player.bans.length) }}
              </p>
            </div>
          </header>

          <div v-if="hasImages(player)" class="md-images">
            <a
              v-for="field in imageFields"
              v-show="player.card[field]"
              :key="field"
              :href="player.card[field]"
              target="_blank"
              rel="noopener"
            >
              <img :src="player.card[field]" :alt="L.fields[field]" />
            </a>
          </div>

          <ul v-if="player.reports" class="md-reports">
            <li v-for="item in player.reports" :key="item.id">
              <b>{{ L.reasons[item.reason] }}</b>
              <span class="md-dim">
                · {{ L.places[item.place] }} · {{ when(item.created_at) }} ·
                {{ item.reporterNick || item.reporter }}
              </span>
              <p v-if="item.details">{{ item.details }}</p>
              <details v-if="item.context?.chat?.length">
                <summary>{{ L.chat }}</summary>
                <p
                  v-for="(line, index) in item.context.chat"
                  :key="index"
                  class="md-chat"
                >
                  <b
                    >{{
                      line.own ? item.reporterNick || L.reporter : player.nick
                    }}:</b
                  >
                  {{ line.text }}
                </p>
              </details>
            </li>
          </ul>

          <div class="md-actions">
            <select v-model="draft(player).kind">
              <option v-for="kind in kinds" :key="kind" :value="kind">
                {{ L.kinds[kind] }}
              </option>
            </select>
            <select v-model="draft(player).days">
              <option
                v-for="days in durations"
                :key="String(days)"
                :value="days"
              >
                {{ days ? L.days.replace("{n}", days) : L.forever }}
              </option>
            </select>
            <input
              v-model="draft(player).reason"
              :placeholder="L.reason"
              maxlength="300"
            />
            <button type="button" class="is-danger" @click="ban(player)">
              {{ L.ban }}
            </button>
          </div>
          <div class="md-actions">
            <button
              v-if="hasImages(player)"
              type="button"
              @click="act(() => modApi.images(player.id, 'clear'))"
            >
              {{ L.clearImages }}
            </button>
            <button
              v-if="player.card.imagesHidden"
              type="button"
              @click="act(() => modApi.images(player.id, 'approve'))"
            >
              {{ L.approveImages }}
            </button>
            <button
              v-if="player.reports"
              type="button"
              @click="act(() => modApi.close(player.id, 'dismissed'))"
            >
              {{ L.dismiss }}
            </button>
          </div>
        </article>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { user } from "../../cloud/useAuth.js";
import { claimModerator, moderation, modApi } from "../../cloud/moderation.js";
import { useDraftState } from "../../composables/useDraftState";

const { lang } = useDraftState();
const tabs = ["reports", "hidden", "bans", "search"];
const kinds = ["chat", "images", "full"];
const durations = [1, 7, 30, null];
const imageFields = ["avatarImg", "bannerImg", "cardImg"];

const tab = ref("reports");
const reports = ref([]);
const hidden = ref([]);
const bans = ref([]);
const found = ref([]);
const settings = ref(null);
const query = ref("");
const busy = ref(false);
const error = ref("");
const drafts = reactive({});

const L = computed(() =>
  lang.value === "ua"
    ? {
        title: "Модерація",
        signIn: "Увійдіть в акаунт модератора.",
        noAccess: "У вас немає прав модератора.",
        claimHint:
          "Модератора ще немає. Перший, хто натисне кнопку, стане модератором.",
        claim: "Стати модератором",
        tabs: {
          reports: "Скарги",
          hidden: "Сховані картинки",
          bans: "Бани",
          search: "Пошук",
        },
        require: "Не зберігати неперевірені картинки",
        searchHint: "Нік або id гравця",
        find: "Знайти",
        empty: "Порожньо",
        hiddenTag: "картинки сховані",
        pastBans: "Банів усього: {n}",
        kinds: { full: "Повний бан", chat: "Бан чату", images: "Бан картинок" },
        reasons: {
          images: "Картинка",
          nick: "Нік",
          chat: "Чат",
          griefing: "Псує гру",
          cheating: "Шахрайство",
          other: "Інше",
        },
        places: { profile: "профіль", game: "гра", chat: "чат" },
        fields: { avatarImg: "Аватар", bannerImg: "Банер", cardImg: "Картка" },
        chat: "Чат",
        reporter: "Скаржник",
        days: "{n} дн.",
        forever: "Назавжди",
        reason: "Причина (побачить гравець)",
        ban: "Забанити",
        unban: "Зняти",
        clearImages: "Видалити картинки",
        approveImages: "Картинки в нормі",
        dismiss: "Відхилити скарги",
        failed: "Помилка",
      }
    : {
        title: "Moderation",
        signIn: "Sign in with a moderator account.",
        noAccess: "You have no moderator rights.",
        claimHint:
          "There is no moderator yet. The first person to press the button becomes the moderator.",
        claim: "Become the moderator",
        tabs: {
          reports: "Reports",
          hidden: "Hidden pictures",
          bans: "Bans",
          search: "Search",
        },
        require: "Do not save unchecked pictures",
        searchHint: "Player nick or id",
        find: "Find",
        empty: "Empty",
        hiddenTag: "pictures hidden",
        pastBans: "Bans in total: {n}",
        kinds: { full: "Full ban", chat: "Chat ban", images: "Picture ban" },
        reasons: {
          images: "Picture",
          nick: "Nickname",
          chat: "Chat",
          griefing: "Ruins the game",
          cheating: "Cheating",
          other: "Other",
        },
        places: { profile: "profile", game: "game", chat: "chat" },
        fields: { avatarImg: "Avatar", bannerImg: "Banner", cardImg: "Card" },
        chat: "Chat",
        reporter: "Reporter",
        days: "{n} d",
        forever: "Permanent",
        reason: "Reason (the player sees it)",
        ban: "Ban",
        unban: "Lift",
        clearImages: "Delete pictures",
        approveImages: "Pictures are fine",
        dismiss: "Dismiss reports",
        failed: "Error",
      },
);

const players = computed(() =>
  tab.value === "reports"
    ? reports.value
    : tab.value === "hidden"
      ? hidden.value
      : found.value,
);

const when = (value) =>
  new Date(value).toLocaleString(lang.value === "ua" ? "uk-UA" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

const activeBans = (player) =>
  player.bans.filter(
    (ban) =>
      !ban.lifted_at && (!ban.until || Date.parse(ban.until) > Date.now()),
  );

const hasImages = (player) => imageFields.some((field) => player.card[field]);

const draft = (player) => {
  if (!drafts[player.id])
    drafts[player.id] = { kind: "chat", days: 7, reason: "" };
  return drafts[player.id];
};

const load = async () => {
  if (!moderation.moderator) return;
  busy.value = true;
  error.value = "";
  try {
    if (tab.value === "reports") reports.value = await modApi.reports("open");
    else if (tab.value === "hidden") hidden.value = await modApi.hidden();
    else if (tab.value === "bans") bans.value = await modApi.bans();
    else if (query.value.trim())
      found.value = await modApi.search(query.value.trim());
    if (!settings.value) settings.value = await modApi.settings();
  } catch (failure) {
    error.value = `${L.value.failed}: ${failure.message}`;
  }
  busy.value = false;
};

const openTab = (item) => {
  tab.value = item;
  load();
};

const runSearch = () => load();

const act = async (action) => {
  busy.value = true;
  error.value = "";
  try {
    await action();
  } catch (failure) {
    error.value = `${L.value.failed}: ${failure.message}`;
  }
  busy.value = false;
  load();
};

const ban = (player) => {
  const { kind, days, reason } = draft(player);
  act(() => modApi.ban(player.id, kind, days, reason));
};

const claim = async () => {
  error.value = "";
  try {
    await claimModerator();
  } catch (failure) {
    error.value = `${L.value.failed}: ${failure.message}`;
  }
};

const toggleRequire = (value) =>
  act(async () => {
    settings.value = await modApi.settings(value);
  });

watch(() => moderation.moderator, load, { immediate: true });
</script>

<style scoped>
.md {
  max-width: 980px;
  padding: 24px 16px 60px;
}
.md a {
  color: #93c5fd;
}
.md-note {
  padding: 24px 0;
  color: var(--text-dim, #94a3b8);
}
.md-claim {
  min-height: 42px;
  padding: 0 18px;
  font-weight: 700;
  color: #fff;
  background: #2563eb;
  border: 0;
  border-radius: 10px;
  cursor: pointer;
}
.md-error {
  color: #fca5a5;
}
.md-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}
.md-tabs button,
.md-search button,
.md-actions button,
.md-ban button {
  min-height: 38px;
  padding: 0 14px;
  color: inherit;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  cursor: pointer;
}
.md-tabs button.on {
  border-color: #60a5fa;
  background: rgba(96, 165, 250, 0.15);
}
.md-count {
  margin-left: 6px;
  padding: 0 7px;
  font-size: 0.8rem;
  background: #dc2626;
  border-radius: 99px;
}
.md-require {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  font-size: 0.85rem;
}
.md-search {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.md-search input,
.md-actions input,
.md-actions select {
  min-height: 38px;
  padding: 0 10px;
  color: inherit;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
}
.md-search input {
  flex: 1;
}
.md-actions select option {
  color: #0f172a;
}
.md-list {
  display: grid;
  gap: 14px;
}
.md-player,
.md-ban {
  padding: 14px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
}
.md-ban {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.md-player-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.md-ava {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 50%;
}
.md-tag {
  margin-left: 8px;
  padding: 1px 8px;
  font-size: 0.75rem;
  background: rgba(250, 204, 21, 0.2);
  border-radius: 99px;
}
.md-tag.is-ban {
  background: rgba(220, 38, 38, 0.3);
}
.md-dim {
  margin: 2px 0 0;
  font-size: 0.82rem;
  color: var(--text-dim, #94a3b8);
}
.md-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}
.md-images img {
  max-height: 160px;
  border-radius: 8px;
}
.md-reports {
  display: grid;
  gap: 8px;
  margin: 12px 0;
  padding-left: 18px;
}
.md-reports p {
  margin: 4px 0 0;
}
.md-chat {
  font-size: 0.85rem;
}
.md-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.md-actions input {
  flex: 1 1 200px;
}
.md-actions .is-danger {
  color: #fff;
  background: #dc2626;
  border-color: #dc2626;
}
</style>
