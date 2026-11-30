import { createApp, h } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import "../profile/cardArt.css";
import ProfileCard from "../components/ProfileCard.vue";
import StatsPanel from "../components/StatsPanel.vue";
import { cardEffects, cardFrames } from "../profile/profileStore.js";
import { profileDict } from "../profile/profileDict.js";

const params = new URLSearchParams(location.search);
const view = params.get("view") || "cards";
const L = profileDict[params.get("lang") === "ua" ? "ua" : "en"];

const level = { level: 5, xp: 30, need: 100 };

const cards = () =>
  h(
    "div",
    { style: "display:flex;flex-wrap:wrap;gap:12px" },
    cardFrames.map((frame, index) =>
      h(
        "div",
        { style: "width:290px;height:410px" },
        h(ProfileCard, {
          nick: "Test",
          title: "Duelist",
          art: "images/alice.webp",
          avatar: "images/alice.webp",
          frame: frame.id,
          effect: cardEffects[index % cardEffects.length].id,
          avatarFrame: "gold",
          level,
          games: 10,
          winrate: 50,
        }),
      ),
    ),
  );

const heroes = [
  { key: "alice", played: 10, wins: 8 },
  { key: "moon_knight", played: 6, wins: 2 },
  { key: "michelangelo", played: 4, wins: 4 },
];

const statsData = {
  players: {
    wins: 20,
    losses: 8,
    games: 28,
    dealt: 100,
    curStreak: 3,
    bestStreak: 7,
    heroes,
    foes: [{ id: "u1", nick: "Oleh", played: 5, wins: 3 }],
  },
  bots: { wins: 0, losses: 0, games: 0, dealt: 0, heroes: [] },
  modes: { wins: 0, losses: 0, games: 0, dealt: 0, heroes: [] },
  league: {
    username: "player",
    rating: 1500,
    ratedMatches: 9,
    fighters: [
      { name: "Alice", key: "", wins: 2, games: 3 },
      { name: "Sun Wukong", key: "", wins: 5, games: 6 },
    ],
  },
};

const stats = () =>
  h(
    "div",
    { style: "max-width:700px" },
    h(
      StatsPanel,
      { data: statsData, L, prefs: {}, own: true },
      { "league-form": () => h("div", "league form slot") },
    ),
  );

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: "/", component: { render: () => null } },
    { path: "/player/:id", name: "player", component: { render: () => null } },
  ],
});

createApp({ render: () => (view === "stats" ? stats() : cards()) })
  .use(router)
  .mount("#app");
