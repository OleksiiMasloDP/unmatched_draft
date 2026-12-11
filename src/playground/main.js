import { createApp, h, ref } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import "../profile/cardArt.css";
import ProfileCard from "../components/ProfileCard.vue";
import StatsPanel from "../components/StatsPanel.vue";
import StylePicker from "../components/StylePicker.vue";
import GameResult from "../components/GameResult.vue";
import VersusIntro from "../components/VersusIntro.vue";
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
          frame: frame.id,
          effect:
            params.get("fx") === "0"
              ? "none"
              : cardEffects[index % cardEffects.length].id,
          motion: params.get("motion") !== "0",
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

const picked = ref(cardFrames[0].id);

const switcher = () =>
  h("div", { style: "display:flex;gap:16px" }, [
    h(
      "div",
      { style: "width:290px;height:410px;flex:none" },
      h(ProfileCard, {
        nick: "Test",
        title: "Duelist",
        art: "images/alice.webp",
        frame: picked.value,
        effect: "none",
        level,
        games: 10,
        winrate: 50,
      }),
    ),
    h(
      "div",
      { style: "display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start" },
      cardFrames.map((frame) =>
        h(
          "button",
          { "data-frame": frame.id, onClick: () => (picked.value = frame.id) },
          L.cardFrames[frame.id],
        ),
      ),
    ),
  ]);

const pickedEffect = ref("shine");

const picker = () =>
  h("div", { style: "display:flex;gap:16px;align-items:flex-start" }, [
    h(
      "div",
      { style: "width:290px;height:410px;flex:none" },
      h(ProfileCard, {
        nick: "Test",
        title: "Duelist",
        art: "images/alice.webp",
        frame: picked.value,
        effect: pickedEffect.value,
        level,
        games: 10,
        winrate: 50,
      }),
    ),
    h("div", { style: "width:520px" }, [
      h(StylePicker, {
        kind: "frame",
        items: cardFrames,
        labels: L.cardFrames,
        groupLabels: L.frameGroups,
        art: "images/alice.webp",
        modelValue: picked.value,
        "onUpdate:modelValue": (v) => (picked.value = v),
      }),
      h(StylePicker, {
        kind: "effect",
        items: cardEffects,
        labels: L.cardEffects,
        frame: picked.value,
        art: "images/alice.webp",
        modelValue: pickedEffect.value,
        "onUpdate:modelValue": (v) => (pickedEffect.value = v),
      }),
    ]),
  ]);

const ratedLabels = {
  ranked: "Ranked",
  training: "Training",
  calibration: "Calibration",
  rating: "Rating",
  pending: "Waiting for the result from both players…",
  failed: "The result was not confirmed, rating unchanged",
  limit: "Daily limit with this rival reached, rating unchanged",
  reason: "",
};

const ratedSamples = {
  ranked: { ranked: true, delta: 16, before: 1268, r: 1284, xp: 40 },
  loss: { ranked: true, delta: -12, before: 1284, r: 1272, xp: 15 },
  cal: { ranked: true, calibrating: true, cal: 4, delta: 40, r: 1040, xp: 40 },
  training: { ranked: false, xp: 40 },
  pending: { ranked: true, pending: true, xp: 40 },
  limit: { ranked: false, limited: true, xp: 40 },
};

const result = () =>
  h(GameResult, {
    mode: params.get("rated") === "loss" ? "loss" : "win",
    title: "Victory",
    kicker: "Online",
    subtitle: "Alice · 12 turns",
    heroName: "Alice",
    image: "images/alice.webp",
    actionLabel: "New game",
    closeLabel: "View the board",
    rated: {
      ...(ratedSamples[params.get("rated")] || ratedSamples.ranked),
      labels: ratedLabels,
    },
  });

const seat = (nick) => ({
  nick,
  title: "Duelist",
  art: "images/alice.webp",
  frame: "none",
  effect: "none",
  level,
  games: 10,
  winrate: 50,
});

const versus = () =>
  h(VersusIntro, {
    left: seat("Me"),
    right: seat("Rival"),
    leftHero: "Alice",
    rightHero: "Medusa",
    skip: "Skip",
    match:
      params.get("ranked") === "0"
        ? { ranked: false, label: "Training", left: "", right: "" }
        : { ranked: true, label: "Ranked", left: "1284", right: "Calibration" },
  });

const views = { stats, switch: switcher, picker, result, versus };

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: "/", component: { render: () => null } },
    { path: "/player/:id", name: "player", component: { render: () => null } },
  ],
});

createApp({ render: () => (views[view] || cards)() })
  .use(router)
  .mount("#app");
