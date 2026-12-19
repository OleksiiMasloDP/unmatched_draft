import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./assets/style.css";
import Header from "./components/Header.vue";
import { installErrorLog, muteReports } from "./errorLog";

// Старий механізм запамʼятовування вкладки замінено роутингом
localStorage.removeItem("active_screen");

const RELOAD_WAIT = 10000;
let reloadingUntil = 0;

const reloadOnce = (target) => {
  if (Date.now() < reloadingUntil) return true;
  try {
    const last = Number(sessionStorage.getItem("chunkReloadAt") || 0);
    if (Date.now() - last < 15000) return false;
    sessionStorage.setItem("chunkReloadAt", String(Date.now()));
  } catch {}
  const url = new URL(target || window.location.href, window.location.href);
  url.searchParams.set("_r", String(Date.now()));
  reloadingUntil = Date.now() + RELOAD_WAIT;
  muteReports(RELOAD_WAIT);
  window.location.assign(url.href);
  return true;
};

router.isReady().then(() => {
  const route = router.currentRoute.value;
  if (!("_r" in route.query)) return;
  const query = { ...route.query };
  delete query._r;
  router.replace({ path: route.path, query, hash: route.hash });
});

window.addEventListener("vite:preloadError", (event) => {
  if (reloadOnce()) event.preventDefault();
});

const staleChunk = (error) =>
  /dynamically imported module|Importing a module script failed|error loading dynamically|Unable to preload CSS/i.test(
    String(error?.message || error),
  );

window.addEventListener("unhandledrejection", (event) => {
  if (staleChunk(event.reason) && reloadOnce()) event.preventDefault();
});

router.onError((error, to) => {
  const text = String(error?.message || error);
  if (
    /dynamically imported module|Importing a module script failed|Failed to fetch|error loading|Unable to preload CSS/i.test(
      text,
    )
  )
    reloadOnce(to?.fullPath ? router.resolve(to.fullPath).href : null);
});

const app = createApp(App);

app.component("Header", Header);
app.use(router);
installErrorLog(app, router);

app.mount("#app");

const loadBackground = () => {
  import("./composables/usePackDraft");
  import("./composables/useGame");
  import("./lobby/lobbyStore");
  import("./profile/leaderboard");
};
setTimeout(() => {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(loadBackground, { timeout: 3000 });
  } else {
    loadBackground();
  }
}, 3500);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(() => {});
  });
}
