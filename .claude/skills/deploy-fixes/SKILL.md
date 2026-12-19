---
name: deploy-fixes
description: Deploy only selected fixes, or a full release, to prod at the current address. Use only when the user explicitly asks to deploy.
---

Prod is https://oleksiimaslodp.github.io/unmatched_draft/: the root of branch `gh-pages` in OleksiiMasloDP/unmatched_draft (clone /home/claude/ghp). `preview/` in the same branch is the preview site. Prod source is the branch `prod-live`: what is live, including the commit that sets SITE_URL in src/seoRoutes.js and the analytics host in index.html to the current address. `prod-base` is an old branch, do not use it.

1. Commit the fix on claude/all-changes and push it (so preview and prod stay in sync).
2. Sync prod-live (the clone is single-branch, so a plain `git fetch origin prod-live` does not update it): `git fetch --depth=1000 origin prod-live:refs/remotes/origin/prod-live`. Then `git worktree add --detach /tmp/prodwt origin/prod-live` and `cd /tmp/prodwt`.
3. Selected fixes: `git cherry-pick <fix commits>`, without preview-only features. Full release, only if the user asks for everything: `git merge --no-ff origin/claude/all-changes`. `git diff origin/claude/all-changes HEAD` must then show only the address commit. Keep the address commit when resolving conflicts.
4. Re-test the fix against the worktree if it is game logic.
5. `ln -s <repo>/node_modules node_modules`, then `npx vite build --base=/unmatched_draft/ --outDir /tmp/prod --emptyOutDir`. Open the main pages of the build locally before publishing.
6. In /home/claude/ghp: `git fetch origin gh-pages && git reset --hard origin/gh-pages`. Delete everything in the root except `.git`, `.gitignore`, `preview` and `assets`, then `cp -r /tmp/prod/. .`. Old files in `assets` stay so that open tabs keep working. `preview/` must not change.
7. Commit as `Prod: <what changed>` plus trailers, `git push origin HEAD:gh-pages`.
8. Push the worktree HEAD to `prod-live` (`git push origin HEAD:refs/heads/prod-live`), remove the worktree.
9. Wait for the Pages run (`gh run list`), then check that the new files are served. After a full release update the date in CLAUDE.md.
10. Tell the user which fixes went live and whether preview-only features were left out.

Planned move: when the repo `unmatched-draft/unmatched-draft.github.io` exists and the user asks to move, the old address gets `index.html` and `404.html` from `scripts/legacy-redirect.html`, and this skill must be updated.
