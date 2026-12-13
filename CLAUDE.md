# Unmatched Draft

Vue 3 + Vite app with i18n (en/ua). Repo OleksiiMasloDP/unmatched_draft. Work branch: claude/all-changes. Prod: https://unmatched-draft.github.io/ (repo unmatched-draft/unmatched-draft.github.io, clone /home/claude/site). Preview: gh-pages of this repo, clone /home/claude/ghp, served at oleksiimaslodp.github.io/unmatched_draft/preview/; the gh-pages root only redirects old links to the new site.

## Rules

- No code comments.
- Format with Prettier. If Prettier touches seo files (src/seoRoutes.js and similar), `git checkout` them.
- Every i18n key must exist in both en and ua.
- Event and log texts must not name characters.
- Commit trailers: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: <session url>`.
- Push the work branch after each change. Never push to main by hand.
- After each change rebuild the preview and push gh-pages (skill update-preview).
- Deploy to prod only when the user explicitly asks, and only the requested fixes (skill deploy-fixes). Preview-only features stay out of prod.
- Never paste the database password.
- Reply to the user briefly, in Russian.

## Preview-only features (not on prod)

Accounts (game modes /play, /game, /pack-draft, /roguelike, /bot-coach-1ac6 need an account; Play hidden in the menu for guests), profile, leaderboards, sync, Tabletop import, stats tabs, public player page, VS intro, card frames and effects, rogue events update, match history, mobile fixes, secret-link pages, not in the menu: matchup rate /rate-kl40, map rate /map-rate-vwwa, bot coach /bot-coach-1ac6, bot trainer /bot-train-sxe2, map editor /map-editor-gw0g, players list and challenges (presence via relay /lobby), players stats page (/insights-7q4m, secret link, not in menu), ranked Elo and seasons (server logic in supabase/ranked.sql), ranked lobby and draft on /game. There is no demo or fake data mode: accounts, players, tables and stats are always real.

## Tools

- `scripts/preview.sh "message"`: commit, push work branch, build preview, push gh-pages.
- `npm run sprt -- --a='{...}' --b='{...}'`: bot A vs bot B on identical deals (duplicate pairs) with SPRT; weights override DEFAULT_WEIGHTS in botSearch.js. `npm run arena` is the raw runner.
- `npx vite --port 5199`, then open `/playground.html?view=cards|stats&lang=en|ua` to check profile cards and StatsPanel with fake data.
