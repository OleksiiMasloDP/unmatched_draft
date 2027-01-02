# Unmatched Draft

Vue 3 + Vite app with i18n (en/ua). Repo OleksiiMasloDP/unmatched_draft. Work branch: claude/all-changes. Prod is live at https://oleksiimaslodp.github.io/unmatched_draft/ (gh-pages root, clone /home/claude/ghp), built from branch prod-live = claude/all-changes plus one commit that sets SITE_URL and the analytics host to that address (build with --base=/unmatched_draft/, keep preview/ and .gitignore, keep old assets). Preview: gh-pages preview/. Board animations live in src/scenes. Planned move to https://unmatched-draft.github.io/ (org repo not created yet; work branch already targets it, scripts/legacy-redirect.html and public/migrate.html carry local data over).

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

## Release state

Everything on claude/all-changes went live on 2026-12-31 (prod-live merges it in). Battle Pass is off in prod by a prod-live commit (route removed, bpServer = false); revert it when releasing Battle Pass. Ukrainian cards are off for Deadpool (UA_OFF in src/cardsUa/browser.js). Game modes are open to guests (ranked needs an account); secret-link pages: matchup rate /rate-kl40, map rate /map-rate-vwwa, bot coach /bot-coach-1ac6, bot trainer /bot-train-sxe2, map editor /map-editor-gw0g, players stats /insights-7q4m, moderation /moderation-r8k3, battle pass /battlepass (preview only) (alt arts in it: Robin Hood, Ciri, Dracula, Donatello, Leonardo, Krang), achievement icons /ach-icons-p5d2, board animations /scenes-f6n1, battle pass reward picker /bp-pick-r7t2, season 2 "Double life" picker /bp-s2-w4k8 (frames with two faces in src/battlepass/rings2.js, ringOrnate.js (relief metal frames), ringCanvas.js (2D frames: perfect-freehand, simplex-noise, d3-shape, delaunator, roughjs) ringCanvas2.js (zdog, matter-js, d3-delaunay, d3-force, flubber, bezier-js; library per frame is listed in rings2.js, drop unused deps after the pick) and ringShaders2.js, calm above half health, dark at half or less; not wired into the game yet), Ukrainian card editor /cards-ua-x7k2 (tab "Alternative art", ?tab=alt, puts a new art into a card and downloads a 500 px WebP; the user sends those files and they go to public/images/cards/<Hero>/<card>_alt.webp; tab texts has an eraser/restore tool that stores rectangle `patches` per card in the export). Battle pass is server-side: supabase/battlepass.sql (run in the Supabase SQL editor; rewards per tier in bp_rewards, weekly quests in bp_quests, XP only from online games both players report; seasons are 4 weeks from 2026-12-28, 4 quests a week, missing any 2 of the 16 quests still reaches tier 30; claimed rewards are permanent, table bp_owned). Equipped cosmetics are public in bp_look; src/battlepass/cosmetics.js applies them: own cards show your look, the opponent's cards show theirs. Cards that have an alt art file are listed in ALT_ART in src/cardsUa/browser.js. There is no demo or fake data mode.

## Tools

- `scripts/preview.sh "message"`: commit, push work branch, build preview, push gh-pages.
- `npm run sprt -- --a='{...}' --b='{...}'`: bot A vs bot B on identical deals (duplicate pairs) with SPRT; weights override DEFAULT_WEIGHTS in botSearch.js. `npm run arena` is the raw runner. `vite-node --config scripts/arena.config.mjs scripts/arena.mjs` runs twice as fast (plain objects instead of Vue proxies). `--features=file` saves positions for fitting the evaluation weights.
- `vite-node --config scripts/arena.config.mjs scripts/bot-check.mjs`: run after every bot change; checks that hidden cards never change the move (peek, facedown), repeatability, evaluation sign, obvious kills and saves. All rows must be 0 bad.
- `scripts/losses.mjs --seed=N --seconds=S --out=file`: plays bot games, re-solves the loser's moves with 15x more trials, with a repeat and with the true hand (to tell noise, weak evaluation and hand guessing apart).
- Bot lab on GitHub Actions: edit `scripts/lab/job.json` (runs are spread over 20 shards, up to 300 minutes) and push it to branch `bot-lab`; each shard commits its output to branch `bot-lab-results` under `results/`. Fetch that branch to read the results.
- `scripts/selfplay.mjs --games=N --seed=S`: self-play recorder for training the evaluation; one JSON line per game with heroes, map, winner and, for every root decision, the mover's features and the searched moves with values and trial counts. Results are gzipped in the lab.
- Ukrainian cards: `python3 scripts/cards-ua/clean.py <cards.json> [heroId...]` erases English text from card images into public/images/cards-ua and writes src/cardsUa/layout.json; texts come from src/cardsUa/titles.js, names.js and edits.json (exports from the editor go there); `vite-node scripts/cards-ua/preview.mjs --heroes=a,b --both=1` renders a check sheet (needs @napi-rs/canvas and the TTF fonts in /tmp/uacards).
- `npx vite --port 5199`, then open `/playground.html?view=cards|stats&lang=en|ua` to check profile cards and StatsPanel with fake data.
