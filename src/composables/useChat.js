import { computed, reactive, ref } from "vue";
import { useOnline } from "./useOnline";
import { banOf } from "../cloud/moderation.js";

const MAX_LENGTH = 200;
const MAX_MESSAGES = 100;
const MIN_GAP = 600;

const messages = reactive([]);
const unread = ref(0);
const open = ref(false);
const mutedUntil = ref("");
let counter = 0;
let lastSent = 0;
let wired = false;

function push(own, text, system = false) {
  messages.push({ id: ++counter, own, text, system });
  if (messages.length > MAX_MESSAGES)
    messages.splice(0, messages.length - MAX_MESSAGES);
  if (!own && !open.value) unread.value += 1;
}

function wire() {
  if (wired) return;
  wired = true;
  const net = useOnline();
  net.on("chat", (payload) => {
    const text = String(payload?.text ?? "")
      .trim()
      .slice(0, MAX_LENGTH);
    if (text) push(false, text);
  });
  net.on("chat-muted", (payload) => {
    mutedUntil.value = payload?.until || "forever";
    const last = messages[messages.length - 1];
    if (last && last.own) messages.pop();
  });
  net.onEvent("closed", () => {
    messages.splice(0, messages.length);
    mutedUntil.value = "";
    unread.value = 0;
    open.value = false;
  });
}

const muted = computed(() => Boolean(mutedUntil.value || banOf("chat")));

export function useChat() {
  wire();
  const net = useOnline();

  function sendMessage(raw) {
    const text = String(raw ?? "")
      .trim()
      .slice(0, MAX_LENGTH);
    const now = Date.now();
    if (!text || now - lastSent < MIN_GAP || muted.value) return false;
    lastSent = now;
    net.send("chat", { text });
    push(true, text);
    return true;
  }

  function toggle() {
    open.value = !open.value;
    if (open.value) unread.value = 0;
  }

  return {
    muted,
    messages,
    unread: computed(() => unread.value),
    open,
    toggle,
    sendMessage,
    maxLength: MAX_LENGTH,
  };
}
