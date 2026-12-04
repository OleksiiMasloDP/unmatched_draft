import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./assets/style.css";
import Header from "./components/Header.vue";
import { installErrorLog } from "./errorLog";

// Старий механізм запамʼятовування вкладки замінено роутингом
localStorage.removeItem("active_screen");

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
