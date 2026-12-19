import { FEEDBACK } from "./feedbackConfig";
import { botDiag } from "./botDiag.js";

const MAX_TRAIL = 40;
const DAY = 24 * 60 * 60 * 1000;
const SENT_KEY = "error_reports_sent";
const DAILY_LIMIT = 5;
const SEND_DELAY = 1500;

const IGNORED = [
  /ResizeObserver loop/i,
  /^Script error\.?$/i,
  /chrome-extension:|moz-extension:|safari-extension:/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
  /AbortError/i,
  /NetworkError when attempting to fetch/i,
  /^Load failed$/i,
  /^Failed to fetch$/i,
];

const trail = [];
const recentErrors = [];
const queue = [];
let flushTimer = null;
let installed = false;
let mutedUntil = 0;

export function muteReports(ms) {
  mutedUntil = Date.now() + ms;
}

const env = () =>
  import.meta.env.DEV
    ? "dev"
    : import.meta.env.BASE_URL.includes("/preview/")
      ? "preview"
      : "prod";

const stamp = () => new Date().toISOString().slice(11, 19);

const short = (value, max = 300) => {
  let text;
  if (value instanceof Error) text = `${value.name}: ${value.message}`;
  else if (typeof value === "string") text = value;
  else {
    try {
      text = JSON.stringify(value);
    } catch {
      text = String(value);
    }
  }
  text = text ?? String(value);
  return text.length > max ? `${text.slice(0, max)}…` : text;
};

export function logEvent(kind, text) {
  trail.push(`${stamp()} [${kind}] ${short(text)}`);
  if (trail.length > MAX_TRAIL) trail.shift();
}

const readSent = () => {
  try {
    const now = Date.now();
    const raw = JSON.parse(localStorage.getItem(SENT_KEY) || "{}");
    return Object.fromEntries(
      Object.entries(raw).filter(([, t]) => now - t < DAY),
    );
  } catch {
    return {};
  }
};

const writeSent = (map) => {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify(map));
  } catch {
    return;
  }
};

const signature = (message, stack) => {
  const frame =
    (stack || "")
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l.startsWith("at ") || l.includes("@")) || "";
  return `${message}|${frame.replace(/\?[^:)]*/g, "").replace(/:\d+:\d+/g, "")}`.slice(
    0,
    300,
  );
};

const storedLang = () => {
  try {
    return (
      JSON.parse(localStorage.getItem("unmatched_draft_state_v4") || "{}")
        .lang || ""
    );
  } catch {
    return "";
  }
};

export function technicalInfo(lang = storedLang()) {
  const lines = [
    `Env: ${env()}`,
    `Page: ${window.location.href}`,
    `Browser: ${navigator.userAgent}`,
    `Screen: ${window.innerWidth}x${window.innerHeight} (dpr ${window.devicePixelRatio})`,
    `Lang: ${lang || navigator.language || "?"}`,
    `Time: ${new Date().toISOString()}`,
  ];
  if (recentErrors.length) {
    lines.push("", "Recent errors:", ...recentErrors.slice(-5));
  }
  if (trail.length) lines.push("", "Log:", ...trail);
  if (botDiag.stall) lines.push("", "Bot stall:", botDiag.stall);
  if (botDiag.error) lines.push("", "Bot error:", botDiag.error);
  if (botDiag.trace.length) {
    lines.push("", "Bot trace:", botDiag.trace.slice(-25).join("\n"));
  }
  return lines.join("\n");
}

const withoutSecrets = (line) =>
  line
    .replace(/[?#][^\s)"']*/g, "")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
    .replace(/\b[A-Z0-9]{4,10}\b/g, "[code]");

export function publicInfo(lang, details = [], limit = 1500) {
  const browser = navigator.userAgent.replace(/^Mozilla\/5\.0 /, "");
  const head = [
    `Page: ${window.location.pathname} (${env()})`,
    ...details,
    `Browser: ${browser}`,
    `Screen: ${window.innerWidth}x${window.innerHeight}, ${lang}`,
    `Time: ${new Date().toISOString().slice(0, 19)}Z`,
  ];
  const extra = [];
  if (recentErrors.length) extra.push("Errors:", ...recentErrors.slice(-3));
  if (botDiag.stall) extra.push(`Bot stall: ${botDiag.stall}`);
  if (botDiag.error) extra.push(`Bot error: ${botDiag.error}`);
  const clean = [
    ...head,
    ...extra.map((line) => withoutSecrets(short(String(line), 220))),
  ];
  const steps = trail
    .filter((line) => /\[(click|route)\]/.test(line))
    .slice(-12)
    .map((line) => withoutSecrets(short(line, 90)));
  const join = (list) =>
    [...clean, ...(list.length ? ["Last steps:", ...list] : [])].join("\n");
  while (steps.length && join(steps).length > limit) steps.shift();
  return join(steps).slice(0, limit);
}

async function sendReport(item) {
  const body = [
    `Source: ${item.source}`,
    `Message: ${item.message}`,
    item.info ? `Info: ${item.info}` : "",
    "",
    "Stack:",
    item.stack || "(none)",
    "",
    "---",
    item.context,
  ]
    .filter((l) => l !== "")
    .join("\n");
  try {
    await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: FEEDBACK.web3formsKey,
        subject: `Unmatched Draft · ⚠️ [${env()}] ${item.message.slice(0, 80)}`,
        from_name: "Unmatched Draft auto-report",
        message: body.slice(0, 15000),
        botcheck: "",
      }),
    });
  } catch {
    return;
  }
}

function flush() {
  flushTimer = null;
  const sent = readSent();
  while (queue.length) {
    const item = queue.shift();
    if (sent[item.sig]) continue;
    if (Object.keys(sent).length >= DAILY_LIMIT) break;
    sent[item.sig] = Date.now();
    sendReport(item);
  }
  queue.length = 0;
  writeSent(sent);
}

export function reportError(error, source = "error", info = "") {
  const message = short(error, 500);
  const stack = error instanceof Error ? error.stack || "" : "";
  recentErrors.push(`${stamp()} ${source}: ${message}`);
  if (recentErrors.length > 10) recentErrors.shift();
  logEvent("error", `${source}: ${message}`);

  if (env() === "dev" || !FEEDBACK.web3formsKey) return;
  if (Date.now() < mutedUntil) return;
  if (IGNORED.some((re) => re.test(message) || re.test(stack))) return;

  const sig = signature(message, stack);
  if (queue.some((q) => q.sig === sig)) return;
  queue.push({
    sig,
    source,
    message,
    stack: stack.slice(0, 4000),
    info: short(info, 200),
    context: technicalInfo(),
  });
  if (!flushTimer) flushTimer = setTimeout(flush, SEND_DELAY);
}

export function installErrorLog(app, router) {
  if (installed) return;
  installed = true;

  window.addEventListener("error", (event) => {
    if (event.target && event.target !== window && !event.error) {
      const src = event.target.src || event.target.href || "";
      logEvent("resource", `failed to load ${src}`);
      return;
    }
    reportError(event.error || event.message, "window.onerror");
  });

  window.addEventListener("unhandledrejection", (event) => {
    reportError(event.reason, "unhandledrejection");
  });

  app.config.errorHandler = (error, instance, info) => {
    const name = instance?.$options?.name || instance?.$options?.__name || "";
    reportError(error, "vue", `${name} ${info}`.trim());
    console.error(error);
  };

  const origError = console.error.bind(console);
  console.error = (...args) => {
    logEvent("console.error", args.map((a) => short(a, 200)).join(" "));
    origError(...args);
  };
  const origWarn = console.warn.bind(console);
  console.warn = (...args) => {
    logEvent("console.warn", args.map((a) => short(a, 200)).join(" "));
    origWarn(...args);
  };

  if (router) {
    router.afterEach((to) => logEvent("route", to.fullPath));
    router.onError((error) => reportError(error, "router"));
  }

  document.addEventListener(
    "click",
    (event) => {
      const el = event.target?.closest?.("button, a, [role=button]");
      if (!el) return;
      const label = (el.getAttribute("aria-label") || el.textContent || "")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 40);
      const cls =
        typeof el.className === "string" ? el.className.split(" ")[0] : "";
      logEvent(
        "click",
        `${el.tagName.toLowerCase()}${cls ? "." + cls : ""} ${label}`,
      );
    },
    true,
  );
}
