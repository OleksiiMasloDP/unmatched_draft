export const SITE_URL = "https://oleksiimaslodp.github.io/unmatched_draft";
export const SITE_NAME = "Unmatched Draftsim";
export const INDEXABLE = false;
export const ROBOTS = INDEXABLE
  ? "index, follow, max-image-preview:large"
  : "noindex, nofollow, noarchive, noimageindex";
export const OG_IMAGE = `${SITE_URL}/og-image-v3.jpg`;

export const seoPages = [
  {
    path: "/",
    names: ["home"],
    changefreq: "weekly",
    priority: "1.0",
    title: {
      en: "Unmatched Draft Tool & Tier List: heroes, matchups, maps",
      ua: "Драфт і тір-лист Unmatched: герої, матчапи, мапи",
    },
    description: {
      en: "Free online draft tool for the Unmatched board game: pick and ban heroes, choose maps, explore hero matchups and read character guides.",
      ua: "Безкоштовний онлайн-інструмент для драфту в настільній грі Unmatched: піки та бани героїв, вибір мап, матчапи й гайди на персонажів.",
    },
    h1: {
      en: "Unmatched Draftsim",
      ua: "Unmatched Draftsim",
    },
  },
  {
    path: "/draft",
    names: ["main"],
    changefreq: "monthly",
    priority: "0.9",
    title: {
      en: "Unmatched Draft Simulator & Randomizer: pick, ban, maps",
      ua: "Симулятор драфту Unmatched: рандомайзер, піки, бани, мапи",
    },
    description: {
      en: "Run an Unmatched draft online: ban and pick heroes in turns or in ladder mode, get ban recommendations and win rates, then choose the best map.",
      ua: "Проведіть драфт Unmatched онлайн: бани та піки героїв по черзі або в режимі ladder, рекомендації щодо банів, вінрейти й вибір найкращої мапи.",
    },
    h1: {
      en: "Unmatched Draft Simulator",
      ua: "Симулятор драфту Unmatched",
    },
  },
  {
    path: "/matchups",
    names: ["matchups"],
    changefreq: "monthly",
    priority: "0.8",
    title: {
      en: "Unmatched Matchup Chart: hero vs hero win rates",
      ua: "Таблиця матчапів Unmatched: вінрейти героїв у дуелях",
    },
    description: {
      en: "Analyze head-to-head win rates between Unmatched heroes, find the best maps for the duel, or generate a balanced matchup from your own collection.",
      ua: "Аналізуйте вінрейти героїв Unmatched у дуелях, знаходьте найкращі мапи для поєдинку або згенеруйте збалансований матчап зі своєї колекції.",
    },
    h1: {
      en: "Unmatched Hero Matchups",
      ua: "Матчапи героїв Unmatched",
    },
  },
  {
    path: "/maps",
    names: ["maps"],
    changefreq: "monthly",
    priority: "0.8",
    title: {
      en: "Best Unmatched Maps for Every Hero: map guide",
      ua: "Найкращі мапи Unmatched для кожного героя: гайд",
    },
    description: {
      en: "Hero map guide for Unmatched: see which maps favor or disfavor each hero and pick the right battlefield for your fighter.",
      ua: "Гайд по мапах Unmatched: які мапи підходять кожному герою, а які ні, і як обрати правильне поле бою для свого бійця.",
    },
    h1: {
      en: "Unmatched Hero Map Guide",
      ua: "Гайд по мапах Unmatched",
    },
  },
  {
    path: "/guide",
    names: ["guide"],
    changefreq: "monthly",
    priority: "0.8",
    title: {
      en: "Unmatched Hero Guides: strategy, tips and matchups",
      ua: "Гайди на героїв Unmatched: стратегія, поради, матчапи",
    },
    description: {
      en: "Character guides for Unmatched: meta insights, tactical tips and strategic matchup breakdowns for your favorite fighters.",
      ua: "Гайди на персонажів Unmatched: мета-інсайти, тактичні поради та розбір матчапів для ваших улюблених бійців.",
    },
    h1: {
      en: "Unmatched Character Guides",
      ua: "Гайди на персонажів Unmatched",
    },
  },
  {
    path: "/heroes",
    names: ["heroes"],
    changefreq: "weekly",
    priority: "0.8",
    title: {
      en: "Unmatched Tier List: all heroes ranked by Elo",
      ua: "Тір-лист Unmatched: усі герої за рейтингом Elo",
    },
    description: {
      en: "Unmatched tier list: every hero ranked by Elo rating, with best maps, matchups and character guides.",
      ua: "Тір-лист Unmatched: усі герої за рейтингом Elo, найкращі мапи, матчапи та гайди на персонажів.",
    },
    h1: {
      en: "Unmatched Tier List: All Heroes",
      ua: "Тір-лист Unmatched: усі герої",
    },
  },
  {
    path: "/map-list",
    names: ["map-list"],
    changefreq: "weekly",
    priority: "0.7",
    title: {
      en: "All Unmatched Maps: best and worst heroes per map",
      ua: "Усі мапи Unmatched: найкращі й найгірші герої",
    },
    description: {
      en: "Browse Unmatched maps and see which heroes are favored or disfavored on each of them.",
      ua: "Перегляньте мапи Unmatched і дізнайтесь, яким героям кожна з них вигідна чи невигідна.",
    },
    h1: {
      en: "All Unmatched Maps",
      ua: "Усі мапи Unmatched",
    },
  },
  {
    path: "/formats",
    names: ["formats"],
    changefreq: "monthly",
    priority: "0.6",
    title: {
      en: "Unmatched Draft Formats: bans, picks and custom rules",
      ua: "Формати драфту Unmatched: бани, піки та власні правила",
    },
    description: {
      en: "Choose or create your own Unmatched draft format: set the number of bans, picks and post-bans, the pick order and allowed heroes and maps.",
      ua: "Оберіть або створіть власний формат драфту Unmatched: кількість банів, піків і постбанів, порядок піків, дозволені герої та мапи.",
    },
    h1: {
      en: "Unmatched Draft Formats",
      ua: "Формати драфту Unmatched",
    },
  },
];

export const LANG_PREFIX = { en: "", ua: "/ua" };
export const HREFLANG = { en: "en", ua: "uk" };

export const pageUrl = (path, lang = "en") => {
  const prefix = LANG_PREFIX[lang] ?? "";
  if (path === "/") return `${SITE_URL}${prefix}/`;
  return `${SITE_URL}${prefix}${path}/`;
};

export const alternateLinks = (path) => [
  ...Object.keys(LANG_PREFIX).map((lang) => ({
    hreflang: HREFLANG[lang],
    href: pageUrl(path, lang),
  })),
  { hreflang: "x-default", href: pageUrl(path, "en") },
];

export const findSeoPage = (routeName) =>
  seoPages.find((page) => page.names.includes(routeName)) || null;

const esc = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export function renderHead(page, lang = "en") {
  const title = esc(page.title[lang]);
  const description = esc(page.description[lang]);
  const url = pageUrl(page.path, lang);
  const lines = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="robots" content="${ROBOTS}" />`,
    ...(INDEXABLE
      ? [
          `<link rel="canonical" href="${url}" />`,
          ...alternateLinks(page.path).map(
            (alt) =>
              `<link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`,
          ),
        ]
      : []),
    `<meta property="og:locale" content="${lang === "ua" ? "uk_UA" : "en_US"}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
  ];
  if (INDEXABLE && page.path === "/") {
    const ld = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_NAME,
      url,
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      description: page.description[lang],
      inLanguage: ["en", "uk"],
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    };
    lines.push(
      `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
    );
  }
  return lines.join("\n    ");
}

export function renderBody(page, lang = "en") {
  const html = page.bodyHtml?.[lang] ?? page.bodyHtml?.en;
  if (html) {
    return `<main class="seo-fallback seo-entity">${html}</main>`;
  }
  const links = seoPages
    .filter((item) => item.path !== "/")
    .map(
      (item) =>
        `<a href="${pageUrl(item.path, lang)}">${esc(item.h1[lang])}</a>`,
    )
    .join(" · ");
  return `<main class="seo-fallback"><h1>${esc(page.h1[lang])}</h1><p>${esc(
    page.description[lang],
  )}</p><nav>${links}</nav></main>`;
}

export function renderSitemap(date, pages = seoPages) {
  const alternates = (page) =>
    alternateLinks(page.path)
      .map(
        (alt) =>
          `<xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`,
      )
      .join("");
  const urls = pages
    .flatMap((page) =>
      Object.keys(LANG_PREFIX).map(
        (lang) =>
          `  <url><loc>${pageUrl(page.path, lang)}</loc>${alternates(page)}<lastmod>${date}</lastmod><changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority></url>`,
      ),
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}
