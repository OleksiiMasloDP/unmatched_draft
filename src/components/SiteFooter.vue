<template>
  <footer class="fc">
    <div v-if="roster.length" class="fc-ticker" aria-hidden="true">
      <div class="fc-track">
        <img
          v-for="(c, i) in [...roster, ...roster]"
          :key="i"
          :src="c.image"
          alt=""
          loading="lazy"
        />
      </div>
    </div>
    <div class="fc-in">
      <span class="fc-logo">UNMATCHED <b>DRAFT</b></span>
      <nav class="fc-nav">
        <router-link
          v-for="l in links"
          :key="l.route"
          :to="{ name: l.route }"
          >{{ l.label }}</router-link
        >
        <button type="button" @click="openBugReport(lang)">
          {{ T.report }}
        </button>
        <a
          class="fc-discord"
          :href="DISCORD_URL"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
            />
          </svg>
          {{ T.discord }}
        </a>
      </nav>
    </div>
    <p class="fc-stats">
      {{ characters.length }} {{ T.heroes }} · {{ maps.length }}
      {{ T.mapsWord }}
    </p>
    <p class="fc-legal">{{ T.disclaimer }}</p>
  </footer>
</template>

<script setup>
import { computed } from "vue";
import { useDraftState } from "../composables/useDraftState";
import { useBugReport } from "../composables/useBugReport";
import { DISCORD_URL } from "../links";

const { lang, characters, maps } = useDraftState();
const { openBugReport } = useBugReport();

const ua = computed(() => lang.value === "ua");

const T = computed(() =>
  ua.value
    ? {
        heroes: "героїв",
        mapsWord: "мап",
        report: "Повідомити про баг",
        discord: "Ми в Discord",
        disclaimer:
          "Неофіційний фанатський проєкт — не пов'язаний з Restoration Games і не схвалений нею. Unmatched і весь ігровий контент © Restoration Games, LLC та її ліцензіари. Усі права захищені.",
      }
    : {
        heroes: "heroes",
        mapsWord: "maps",
        report: "Report a bug",
        discord: "Join our Discord",
        disclaimer:
          "Unofficial fan project — not affiliated with or endorsed by Restoration Games. Unmatched and all game content © Restoration Games, LLC and its licensors. All rights reserved.",
      },
);

const links = computed(() => [
  { route: "main", label: ua.value ? "Драфт" : "Draft" },
  { route: "formats", label: ua.value ? "Формати" : "Formats" },
  { route: "maps", label: ua.value ? "Мапи героїв" : "Hero maps" },
  { route: "matchups", label: ua.value ? "Матчапи" : "Matchups" },
  { route: "guide", label: ua.value ? "Гайди" : "Guides" },
]);

const roster = computed(() => characters.value.filter((c) => c.image));
</script>

<style scoped>
.fc {
  margin-top: 100px;
  background: rgba(var(--bg-dark-rgb, 15, 23, 42), 0.55);
  border-top: 1px solid var(--border-light, rgba(255, 255, 255, 0.08));
}
.fc-ticker {
  overflow: hidden;
  padding: 16px 0 6px;
  -webkit-mask-image: linear-gradient(
    90deg,
    transparent,
    #000 12%,
    #000 88%,
    transparent
  );
  mask-image: linear-gradient(
    90deg,
    transparent,
    #000 12%,
    #000 88%,
    transparent
  );
}
.fc-track {
  display: flex;
  gap: 8px;
  width: max-content;
  animation: fc-scroll 160s linear infinite;
}
.fc-ticker:hover .fc-track {
  animation-play-state: paused;
}
.fc-track img {
  flex: none;
  width: 44px;
  height: 44px;
  object-fit: cover;
  object-position: top;
  border-radius: 10px;
  filter: grayscale(1);
  opacity: 0.45;
  transition:
    filter 0.25s ease,
    opacity 0.25s ease,
    transform 0.25s ease;
}
.fc-track img:hover {
  filter: none;
  opacity: 1;
  transform: translateY(-4px);
}
@keyframes fc-scroll {
  to {
    transform: translateX(-50%);
  }
}
.fc-in {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 28px;
  max-width: 1080px;
  margin: 0 auto;
  padding: 14px 16px 14px;
}
.fc-logo {
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--text-main, #f8fafc);
}
.fc-logo b {
  background: linear-gradient(
    90deg,
    var(--color-player, #4f7cff),
    var(--color-opponent, #ff4f6d)
  );
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.fc-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  align-items: center;
}
.fc-nav a,
.fc-nav button {
  padding: 0;
  background: none;
  border: 0;
  cursor: pointer;
  font-size: 0.85rem;
  text-decoration: none;
  color: var(--text-dim, #94a3b8);
  transition: color 0.15s ease;
}
.fc-nav a:hover,
.fc-nav button:hover {
  color: var(--text-white, #fff);
}
.fc-nav .fc-discord {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 8px 16px;
  font-weight: 700;
  color: #fff;
  background: #5865f2;
  border-radius: 999px;
  transition: background 0.15s ease;
}
.fc-nav .fc-discord:hover {
  background: #4752c4;
}
.fc-discord svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}
.fc-stats {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 16px 6px;
  font-size: 0.75rem;
  color: var(--text-dim, #94a3b8);
  opacity: 0.7;
}

.fc-legal {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 16px 20px;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--text-dim, #94a3b8);
  opacity: 0.7;
}

@media (prefers-reduced-motion: reduce) {
  .fc-track {
    animation: none;
  }
}
</style>
