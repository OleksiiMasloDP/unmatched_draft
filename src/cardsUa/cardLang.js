import { ref } from "vue";

const CARD_LANG = "cardLang";
const readCardLang = () => {
  try {
    const v = localStorage.getItem(CARD_LANG);
    return v === "en" || v === "ua" ? v : "auto";
  } catch {
    return "auto";
  }
};
export const cardLang = ref(readCardLang());
export function setCardLang(value) {
  cardLang.value = value === "en" || value === "ua" ? value : "auto";
  try {
    localStorage.setItem(CARD_LANG, cardLang.value);
  } catch {
    return;
  }
}
