const outline =
  'stroke="#1b1230" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

export const emotes = {
  gg: `
<defs>
  <linearGradient id="gg-blade" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#94a3b8"/>
  </linearGradient>
  <linearGradient id="gg-shield" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/>
  </linearGradient>
</defs>
<g ${outline}>
  <path d="M18 14 L60 56 L54 62 L12 20 L12 12 Z" fill="url(#gg-blade)"/>
  <path d="M82 14 L40 56 L46 62 L88 20 L88 12 Z" fill="url(#gg-blade)"/>
  <path d="M30 60 L40 50 M70 60 L60 50" fill="none"/>
  <rect x="22" y="64" width="14" height="8" rx="3" fill="#7c3aed" transform="rotate(45 29 68)"/>
  <rect x="64" y="64" width="14" height="8" rx="3" fill="#7c3aed" transform="rotate(-45 71 68)"/>
  <path d="M50 34 C62 38 72 38 76 36 C76 62 66 80 50 90 C34 80 24 62 24 36 C28 38 38 38 50 34 Z" fill="url(#gg-shield)"/>
</g>
<text x="50" y="70" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="26" fill="#fff" stroke="#1b1230" stroke-width="3" paint-order="stroke">GG</text>`,

  stone: `
<g ${outline}>
  <path d="M22 44 C10 30 20 12 30 20 C26 30 30 36 34 38" fill="#4ade80"/>
  <path d="M38 30 C34 12 50 6 54 18 C50 24 50 30 50 32" fill="#22c55e"/>
  <path d="M62 32 C64 14 82 14 80 28 C74 30 70 34 68 38" fill="#4ade80"/>
  <path d="M74 46 C90 38 96 56 84 60 C80 54 76 52 72 52" fill="#22c55e"/>
  <circle cx="27" cy="20" r="2.5" fill="#1b1230" stroke="none"/>
  <circle cx="53" cy="15" r="2.5" fill="#1b1230" stroke="none"/>
  <circle cx="79" cy="24" r="2.5" fill="#1b1230" stroke="none"/>
  <circle cx="88" cy="52" r="2.5" fill="#1b1230" stroke="none"/>
  <ellipse cx="50" cy="58" rx="28" ry="30" fill="#cbd5e1"/>
  <path d="M30 50 L36 58 M66 46 L62 56 M44 80 L50 74 L56 82" fill="none" stroke-width="2"/>
  <circle cx="40" cy="54" r="7" fill="#fff"/><circle cx="60" cy="54" r="7" fill="#fff"/>
  <circle cx="40" cy="54" r="2.5" fill="#1b1230"/><circle cx="60" cy="54" r="2.5" fill="#1b1230"/>
  <ellipse cx="50" cy="72" rx="6" ry="7" fill="#1b1230"/>
</g>`,

  dice: `
<defs>
  <linearGradient id="dice-face" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e2e8f0"/>
  </linearGradient>
</defs>
<g ${outline}>
  <path d="M50 16 L82 32 L82 68 L50 86 L18 68 L18 32 Z" fill="url(#dice-face)"/>
  <path d="M18 32 L50 48 L82 32 M50 48 L50 86" fill="none"/>
</g>
<g fill="#7c3aed">
  <ellipse cx="50" cy="32" rx="5" ry="3"/>
  <circle cx="30" cy="52" r="3.6"/><circle cx="38" cy="64" r="3.6"/><circle cx="30" cy="70" r="3.6"/>
  <circle cx="62" cy="56" r="3.6"/><circle cx="70" cy="52" r="3.6"/><circle cx="62" cy="70" r="3.6"/><circle cx="70" cy="66" r="3.6"/>
</g>
<g fill="#fde047" stroke="#1b1230" stroke-width="2">
  <path d="M86 8 L89 16 L97 19 L89 22 L86 30 L83 22 L75 19 L83 16 Z"/>
  <path d="M12 76 L14 82 L20 84 L14 86 L12 92 L10 86 L4 84 L10 82 Z"/>
</g>`,

  foot: `
<g ${outline}>
  <path d="M8 40 L26 40 M4 54 L22 54 M10 68 L26 68" fill="none" stroke="#38bdf8" stroke-width="4"/>
  <path d="M52 92 C34 92 30 78 34 64 C38 50 36 44 44 40 C54 36 64 42 68 52 C72 64 70 78 66 86 C64 90 58 92 52 92 Z" fill="#a16207"/>
  <ellipse cx="42" cy="28" rx="7" ry="8" fill="#a16207"/>
  <ellipse cx="56" cy="22" rx="7" ry="9" fill="#a16207"/>
  <ellipse cx="70" cy="26" rx="6" ry="8" fill="#a16207"/>
  <ellipse cx="80" cy="36" rx="5" ry="6" fill="#a16207"/>
  <ellipse cx="34" cy="38" rx="5" ry="6" fill="#a16207"/>
  <path d="M44 60 C48 54 56 54 60 60" fill="none" stroke="#fde68a" stroke-width="2.5"/>
</g>`,

  fangs: `
<g ${outline}>
  <path d="M14 30 L30 20 L50 30 L70 20 L86 30 L80 46 L20 46 Z" fill="#7f1d1d"/>
  <ellipse cx="50" cy="56" rx="32" ry="30" fill="#e9d5ff"/>
  <path d="M22 44 C30 36 40 34 50 40 C60 34 70 36 78 44 L74 30 C66 24 58 24 50 30 C42 24 34 24 26 30 Z" fill="#1e1b4b"/>
  <path d="M30 52 C34 48 40 48 44 52" fill="none"/>
  <path d="M56 52 C60 48 66 48 70 52" fill="none"/>
  <path d="M32 66 C40 78 60 78 68 66 Z" fill="#7f1d1d"/>
  <path d="M38 67 L41 76 L44 68 Z M56 68 L59 76 L62 67 Z" fill="#fff" stroke-width="2"/>
</g>
<path d="M72 74 C74 80 72 84 70 86 C68 84 66 80 68 74 Z" fill="#dc2626" stroke="#1b1230" stroke-width="2"/>`,

  hmm: `
<g ${outline}>
  <circle cx="44" cy="44" r="28" fill="#bae6fd"/>
  <circle cx="44" cy="44" r="20" fill="#fff"/>
  <path d="M64 64 L86 86" stroke-width="12" stroke="#1b1230"/>
  <path d="M64 64 L86 86" stroke-width="6" stroke="#92400e"/>
  <ellipse cx="44" cy="44" rx="12" ry="8" fill="#fff"/>
  <circle cx="44" cy="44" r="6" fill="#0ea5e9"/>
  <circle cx="44" cy="44" r="2.5" fill="#1b1230" stroke="none"/>
  <path d="M30 32 C36 28 40 30 42 32" fill="none" stroke-width="2.5"/>
</g>
<circle cx="38" cy="38" r="3" fill="#fff" opacity="0.9"/>
<text x="80" y="30" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="22" fill="#fde047" stroke="#1b1230" stroke-width="3" paint-order="stroke">?</text>`,
};

export const emoteSvg = (key) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${emotes[key] || ""}</svg>`;
