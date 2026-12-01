import { computed, reactive, ref } from "vue";
import { useOnline } from "./useOnline";
import { fakeChat, fakeData, fakeReplies } from "../profile/fakeData";

const MAX_LENGTH = 200;
const MAX_MESSAGES = 100;
const MIN_GAP = 600;

const messages = reactive([]);
const unread = ref(0);
const open = ref(false);
let counter = 0;
let lastSent = 0;
let wired = false;

function push(own, text) {
  messages.push({ id: ++counter, own, text });
  if (messages.length > MAX_MESSAGES)
    messages.splice(0, messages.length - MAX_MESSAGES);
  if (!own && !open.value) unread.value += 1;
}

function wire() {
  if (wired) return;
  wired = true;
  const net = useOnline();
  if (fakeData) fakeChat.forEach((row) => push(row.own, row.text));
  net.on("chat", (payload) => {
    const text = String(payload?.text ?? "")
      .trim()
      .slice(0, MAX_LENGTH);
    if (text) push(false, text);
  });
  net.onEvent("closed", () => {
    messages.splice(0, messages.length);
    unread.value = 0;
    open.value = false;
  });
}

export function useChat() {
  wire();
  const net = useOnline();

  function sendMessage(raw) {
    const text = String(raw ?? "")
      .trim()
      .slice(0, MAX_LENGTH);
    const now = Date.now();
    if (!text || now - lastSent < MIN_GAP) return false;
    lastSent = now;
    net.send("chat", { text });
    push(true, text);
    if (fakeData)
      setTimeout(
        () => push(false, fakeReplies[counter % fakeReplies.length]),
        1200,
      );
    return true;
  }

  function toggle() {
    open.value = !open.value;
    if (open.value) unread.value = 0;
  }

  return {
    messages,
    unread: computed(() => unread.value),
    open,
    toggle,
    sendMessage,
    maxLength: MAX_LENGTH,
  };
}
