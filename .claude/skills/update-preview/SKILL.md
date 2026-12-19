---
name: update-preview
description: Rebuild and publish the preview site (gh-pages /preview/) after a change on claude/all-changes.
---

1. Commit and push claude/all-changes first.
2. Build: `npx vite build --base=/unmatched_draft/preview/ --outDir /tmp/pv --emptyOutDir`.
3. In /home/claude/ghp: `rm -rf preview/*`, `cp -r /tmp/pv/* preview/`.
4. GitHub Pages has no SPA fallback inside preview/, so for each of `rate-kl40 map-rate-vwwa insights-7q4m leaderboard profile bot-train-sxe2 bot-coach-1ac6 map-editor-gw0g draft-lab-7h3v oracle-lab-9fk3 token-fx-8m2c animations-8m2c game ranked play login pack-draft roguelike` run `mkdir -p preview/$r && cp preview/index.html preview/$r/index.html`.
5. `git add -A`, commit with message `Preview: <what changed>` plus trailers, `git push origin HEAD`.
6. Preview URL: https://oleksiimaslodp.github.io/unmatched_draft/preview/
