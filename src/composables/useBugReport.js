import { ref } from "vue";
import { publicInfo } from "../errorLog";

const FENCE = "`".repeat(3);
const LIMIT = 1700;

const TEMPLATE = {
  en: { happened: "What happened:", expected: "What I expected:" },
  ua: { happened: "Що сталося:", expected: "Що мало бути:" },
};

const isOpen = ref(false);
const copied = ref(false);
const text = ref("");

const buildText = (lang, details) => {
  const words = TEMPLATE[lang] || TEMPLATE.en;
  const head = `**${words.happened}** \n**${words.expected}** \n\n`;
  const room = LIMIT - head.length - FENCE.length * 2 - 2;
  const info = publicInfo(lang, details, room).replaceAll("`", "'");
  return `${head}${FENCE}\n${info}\n${FENCE}`;
};

const fallbackCopy = (value) => {
  const area = document.createElement("textarea");
  area.value = value;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  let done = false;
  try {
    done = document.execCommand("copy");
  } catch {
    done = false;
  }
  area.remove();
  return done;
};

export function useBugReport() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text.value);
      copied.value = true;
    } catch {
      copied.value = fallbackCopy(text.value);
    }
  };

  const openBugReport = (lang, details = []) => {
    text.value = buildText(lang, details);
    copied.value = false;
    isOpen.value = true;
    return copy();
  };

  const closeBugReport = () => {
    isOpen.value = false;
  };

  return { isOpen, copied, text, copy, openBugReport, closeBugReport };
}
