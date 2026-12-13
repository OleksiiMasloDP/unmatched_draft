---
name: deploy-fixes
description: Deploy only selected fixes to prod without shipping preview-only features. Use only when the user explicitly asks to deploy.
---

Prod source is the branch `prod-base` (not claude/all-changes). It holds what is live plus earlier cherry-picked fixes.

1. Commit the fix on claude/all-changes and push it (so preview and prod stay in sync).
2. Sync prod-base from the remote first (the clone is single-branch, so a plain `git fetch origin prod-base` does not update it): `git fetch origin prod-base:refs/remotes/origin/prod-base && git branch -f prod-base origin/prod-base`. Then `git worktree add -f /tmp/prodwt prod-base`, then `cd /tmp/prodwt` and `git cherry-pick <fix commits>`. Resolve conflicts; do not pull in preview-only features.
3. Re-test the fix against the worktree if it is game logic.
4. `ln -s <repo>/node_modules node_modules`, then `npx vite build` (default base `/`).
5. Prod lives in the repo `unmatched-draft/unmatched-draft.github.io` (branch `main`, Pages from root), clone at /home/claude/site. There: `git pull --rebase origin main`; delete everything except `.git`; `cp -r /tmp/prodwt/dist/. .`; `touch .nojekyll`.
6. Commit with a message describing the fix plus trailers, `git push origin HEAD:main`.
7. Move `prod-base` to the worktree HEAD (`git branch -f prod-base <sha>` from the main repo), push it, remove the worktree.
8. Tell the user which fixes went live and that preview-only features were not included.

The old address oleksiimaslodp.github.io/unmatched_draft/ (gh-pages of OleksiiMasloDP/unmatched_draft) only hosts `preview/` plus `index.html` and `404.html` copied from `scripts/legacy-redirect.html`, which carry local data to the new site through `/migrate.html`. Never put a prod build there again.
