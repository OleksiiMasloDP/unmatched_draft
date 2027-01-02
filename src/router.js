import { createRouter, createWebHistory } from "vue-router";
import { watch } from "vue";
import { cloudEnabled } from "./cloud/client.js";
import { authReady, user } from "./cloud/useAuth.js";
const DraftPage = () => import("./components/pages/DraftPage.vue");
const HeroMapGuide = () => import("./components/pages/HeroMapGuide.vue");
const MatchupExplorer = () => import("./components/pages/MatchupExplorer.vue");
const CharacterGuide = () => import("./components/pages/CharacterGuide.vue");
const FormatsPage = () => import("./components/pages/FormatsPage.vue");
const FormatEditor = () => import("./components/pages/FormatEditor.vue");
const PackDraftPage = () => import("./components/pages/PackDraftPage.vue");
const GamePage = () => import("./components/pages/GamePage.vue");
const RoguePage = () => import("./components/pages/RoguePage.vue");
const PlayPage = () => import("./components/pages/PlayPage.vue");
const MapEditor = () => import("./components/pages/MapEditor.vue");
const CardsUaEditor = () => import("./components/pages/CardsUaEditor.vue");
const HomePage = () => import("./components/pages/HomePage.vue");
const BotTrainPage = () => import("./components/pages/BotTrainPage.vue");
const SeoEntityPage = () => import("./components/pages/SeoEntityPage.vue");
const AuthPage = () => import("./components/pages/AuthPage.vue");
const PlayerPage = () => import("./components/pages/PlayerPage.vue");
const ProfilePage = () => import("./components/pages/ProfilePage.vue");
const RatePage = () => import("./components/pages/RatePage.vue");
const MapRatePage = () => import("./components/pages/MapRatePage.vue");
const StatsAdminPage = () => import("./components/pages/StatsAdminPage.vue");
const BattlePassPage = () => import("./components/pages/BattlePassPage.vue");
const AchIconsPage = () => import("./components/pages/AchIconsPage.vue");
const ScenesPage = () => import("./components/pages/ScenesPage.vue");
const BpPickPage = () => import("./components/pages/BpPickPage.vue");
const BpSeasonPage = () => import("./components/pages/BpSeasonPage.vue");
const ModerationPage = () => import("./components/pages/ModerationPage.vue");

export const FRESH_KEY = "fresh-reload";

async function unknownPage(to) {
  try {
    if (sessionStorage.getItem(FRESH_KEY) === to.path) {
      sessionStorage.removeItem(FRESH_KEY);
      return { name: "home" };
    }
    const current = [...document.scripts]
      .map((script) => script.src)
      .find((src) => /\/assets\/index-[^/]+\.js$/.test(src));
    const response = await fetch(
      `${import.meta.env.BASE_URL}index.html?v=${Date.now()}`,
      { cache: "no-store" },
    );
    const html = response.ok ? await response.text() : "";
    const latest = html.match(/assets\/index-[^"']+\.js/)?.[0];
    if (current && latest && !current.endsWith(latest)) {
      sessionStorage.setItem(FRESH_KEY, to.path);
      const url = new URL(window.location.href);
      url.searchParams.set("v", String(Date.now()));
      window.location.replace(url.toString());
      return false;
    }
  } catch {
    return { name: "home" };
  }
  return { name: "home" };
}

const routes = [
  { path: "/", name: "home", component: HomePage },
  { path: "/profile", name: "profile", component: ProfilePage },
  { path: "/player/:id", name: "player", component: PlayerPage },
  { path: "/leaderboard", name: "leaderboard", redirect: { name: "play" } },
  { path: "/draft", name: "main", component: DraftPage },
  { path: "/maps", name: "maps", component: HeroMapGuide },
  { path: "/matchups", name: "matchups", component: MatchupExplorer },
  { path: "/rate-kl40", name: "rate", component: RatePage },
  { path: "/map-rate-vwwa", name: "map-rate", component: MapRatePage },
  { path: "/insights-7q4m", name: "stats", component: StatsAdminPage },
  { path: "/moderation-r8k3", name: "moderation", component: ModerationPage },
  { path: "/battlepass", name: "battlepass", component: BattlePassPage },
  { path: "/battlepass-k3m9", redirect: { name: "battlepass" } },
  { path: "/ach-icons-p5d2", name: "ach-icons", component: AchIconsPage },
  { path: "/scenes-f6n1", name: "scenes", component: ScenesPage },
  { path: "/bp-pick-r7t2", name: "bp-pick", component: BpPickPage },
  { path: "/bp-s2-w4k8", name: "bp-season", component: BpSeasonPage },
  { path: "/guide", name: "guide", component: CharacterGuide },
  { path: "/formats", name: "formats", component: FormatsPage },
  { path: "/formats/new", name: "format-new", component: FormatEditor },
  {
    path: "/formats/:id",
    name: "format-edit",
    component: FormatEditor,
    props: true,
  },
  {
    path: "/pack-draft",
    name: "pack-draft",
    component: PackDraftPage,
  },
  { path: "/play", name: "play", component: PlayPage },
  { path: "/game", name: "game", component: GamePage },
  { path: "/ranked", name: "ranked", redirect: { name: "game" } },
  {
    path: "/bot-coach-1ac6",
    name: "bot-coach",
    component: GamePage,
    props: { coach: true },
  },
  { path: "/roguelike", name: "rogue", component: RoguePage },
  {
    path: "/heroes",
    name: "heroes",
    component: SeoEntityPage,
    props: { kind: "heroes" },
  },
  {
    path: "/heroes/:slug",
    name: "hero",
    component: SeoEntityPage,
    props: (route) => ({ kind: "hero", slug: String(route.params.slug) }),
  },
  {
    path: "/map-list",
    name: "map-list",
    component: SeoEntityPage,
    props: { kind: "maps" },
  },
  {
    path: "/maps/:slug",
    name: "map-detail",
    component: SeoEntityPage,
    props: (route) => ({ kind: "map", slug: String(route.params.slug) }),
  },
  { path: "/login", name: "auth", component: AuthPage },
  { path: "/map-editor-gw0g", name: "map-editor", component: MapEditor },
  { path: "/cards-ua-x7k2", name: "cards-ua", component: CardsUaEditor },
  { path: "/bot-train-sxe2", name: "bot-train", component: BotTrainPage },
  { path: "/:pathMatch(.*)*", beforeEnter: unknownPage, component: {} },
];

const LOCALIZED = new Set([
  "home",
  "main",
  "maps",
  "matchups",
  "guide",
  "formats",
  "heroes",
  "hero",
  "map-list",
  "map-detail",
]);

for (const route of routes) {
  if (LOCALIZED.has(route.name)) {
    route.path = route.path === "/" ? "/:lng(ua)?" : `/:lng(ua)?${route.path}`;
  }
}

export const isLocalized = (name) => LOCALIZED.has(name);

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

const MEMBER_ROUTES = new Set(["bot-coach"]);

const whenAuthReady = () =>
  authReady.value
    ? Promise.resolve()
    : new Promise((resolve) => {
        const timer = setTimeout(done, 5000);
        const stop = watch(authReady, (ready) => ready && done());
        function done() {
          clearTimeout(timer);
          stop();
          resolve();
        }
      });

router.beforeEach(async (to) => {
  if (!cloudEnabled || !MEMBER_ROUTES.has(to.name)) return true;
  await whenAuthReady();
  if (user.value) return true;
  return { name: "auth", query: { mode: "signin", next: to.fullPath } };
});

router.afterEach((to) => {
  if (typeof window.gtag === "function") {
    const screen = String(to.name || "main");
    window.gtag("event", "page_view", {
      page_title: `Screen: ${screen}`,
      page_location: location.origin + router.resolve(to).href,
      page_path: to.path,
    });
  }
});

export default router;
