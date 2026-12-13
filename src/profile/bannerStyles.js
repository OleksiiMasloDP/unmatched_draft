export const bannerStyles = [
  {
    id: "midnight",
    name: { en: "Midnight", ua: "Північ" },
    css: "radial-gradient(circle at 20% 20%, #3b4c9b 0%, transparent 55%), radial-gradient(circle at 85% 30%, #5b2a86 0%, transparent 50%), linear-gradient(160deg, #111a3a, #070b18)",
  },
  {
    id: "gold",
    name: { en: "Gold", ua: "Золото" },
    css: "radial-gradient(circle at 25% 20%, #fde68a 0%, transparent 45%), linear-gradient(135deg, #b7791f, #f6c445 45%, #7c4a03)",
  },
  {
    id: "silver",
    name: { en: "Silver", ua: "Срібло" },
    css: "radial-gradient(circle at 30% 20%, #ffffff 0%, transparent 40%), linear-gradient(135deg, #64748b, #e2e8f0 50%, #475569)",
  },
  {
    id: "bronze",
    name: { en: "Bronze", ua: "Бронза" },
    css: "radial-gradient(circle at 25% 25%, #fdba74 0%, transparent 45%), linear-gradient(135deg, #7c2d12, #c2652b 50%, #431407)",
  },
  {
    id: "ruby",
    name: { en: "Ruby", ua: "Рубін" },
    css: "radial-gradient(circle at 70% 20%, #fb7185 0%, transparent 45%), linear-gradient(135deg, #4c0519, #be123c 55%, #1f0410)",
  },
  {
    id: "sunset",
    name: { en: "Sunset", ua: "Захід сонця" },
    css: "linear-gradient(120deg, #f97316, #ec4899 45%, #7c3aed)",
  },
  {
    id: "ocean",
    name: { en: "Ocean Depths", ua: "Глибини океану" },
    css: "radial-gradient(circle at 20% 80%, #22d3ee 0%, transparent 45%), linear-gradient(160deg, #0c4a6e, #082f49 55%, #020617)",
  },
  {
    id: "forest",
    name: { en: "Forest", ua: "Ліс" },
    css: "radial-gradient(circle at 80% 20%, #86efac 0%, transparent 40%), linear-gradient(150deg, #14532d, #166534 50%, #052e16)",
  },
  {
    id: "volcano",
    name: { en: "Volcano", ua: "Вулкан" },
    css: "radial-gradient(circle at 50% 110%, #f97316 0%, transparent 55%), linear-gradient(180deg, #1c0a05, #450a0a 60%, #7f1d1d)",
  },
  {
    id: "aurora",
    name: { en: "Aurora", ua: "Сяйво" },
    css: "radial-gradient(ellipse at 20% 30%, #34d399 0%, transparent 50%), radial-gradient(ellipse at 75% 20%, #818cf8 0%, transparent 50%), linear-gradient(170deg, #0f172a, #052e2b)",
  },
  {
    id: "nebula",
    name: { en: "Nebula", ua: "Туманність" },
    css: "radial-gradient(circle at 30% 40%, #c026d3 0%, transparent 45%), radial-gradient(circle at 75% 60%, #2563eb 0%, transparent 45%), linear-gradient(135deg, #1e1b4b, #0b0620)",
  },
  {
    id: "rose",
    name: { en: "Rose Quartz", ua: "Рожевий кварц" },
    css: "linear-gradient(135deg, #fbcfe8, #f9a8d4 40%, #a78bfa)",
  },
  {
    id: "glacier",
    name: { en: "Glacier", ua: "Льодовик" },
    css: "radial-gradient(circle at 70% 20%, #ffffff 0%, transparent 40%), linear-gradient(135deg, #a5f3fc, #60a5fa 55%, #1e3a8a)",
  },
  {
    id: "pastel",
    name: { en: "Pastel", ua: "Пастель" },
    css: "linear-gradient(120deg, #fde68a, #fbcfe8 35%, #bfdbfe 70%, #bbf7d0)",
  },
  {
    id: "graphite",
    name: { en: "Graphite", ua: "Графіт" },
    css: "repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0 12px, transparent 12px 24px), linear-gradient(160deg, #27272a, #09090b)",
  },
  {
    id: "royal",
    name: { en: "Royal", ua: "Королівський" },
    css: "radial-gradient(circle at 30% 20%, #facc15 0%, transparent 30%), linear-gradient(135deg, #312e81, #6d28d9 55%, #1e1b4b)",
  },
];

export const bannerStyleCss = (id) =>
  (bannerStyles.find((style) => style.id === id) || bannerStyles[0]).css;
