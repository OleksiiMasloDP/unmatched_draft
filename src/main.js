import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./assets/style.css";
import Header from "./components/Header.vue";
import { installErrorLog } from "./errorLog";

// Старий механізм запамʼятовування вкладки замінено роутингом
localStorage.removeItem("active_screen");

const reloadOnce = (target) => {
  try {
    const last = Number(sessionStorage.getItem("chunkReloadAt") || 0);
    if (Date.now() - last < 15000) return false;
    sessionStorage.setItem("chunkReloadAt", String(Date.now()));
  } catch {}
  const url = new URL(target || window.location.href, window.location.href);
  url.searchParams.set("_r", String(Date.now()));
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
  /dynamically imported module|Importing a module script failed|error loading dynamically/i.test(
    String(error?.message || error),
  );

window.addEventListener("unhandledrejection", (event) => {
  if (staleChunk(event.reason) && reloadOnce()) event.preventDefault();
});

router.onError((error, to) => {
  const text = String(error?.message || error);
  if (
    /dynamically imported module|Importing a module script failed|Failed to fetch|error loading/i.test(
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
