#!/usr/bin/env bash
set -euo pipefail

message="${1:?usage: scripts/preview.sh "commit message"}"
repo="$(cd "$(dirname "$0")/.." && pwd)"
ghp="${GHP_DIR:-/home/claude/ghp}"
session="${CLAUDE_SESSION_URL:-https://claude.ai/code/session_012s39hv5bvUZnFVyNGhuz3E}"
trailers="Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: ${session}"

cd "$repo"
git checkout -- src/seoRoutes.js 2>/dev/null || true
git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "${message}

${trailers}"
fi
git push -q origin claude/all-changes

npx vite build --base=/unmatched_draft/preview/ --outDir /tmp/pv --emptyOutDir

cd "$ghp"
git fetch -q origin gh-pages
git reset -q --hard origin/gh-pages
keep="$(mktemp -d)"
if [ -f preview/assets/.manifest ]; then
  while read -r name; do
    [ -f "preview/assets/${name}" ] && cp "preview/assets/${name}" "${keep}/"
  done < preview/assets/.manifest
fi
rm -rf preview/*
cp -r /tmp/pv/* preview/
ls /tmp/pv/assets > preview/assets/.manifest
cp -n "${keep}"/* preview/assets/ 2>/dev/null || true
rm -rf "${keep}"
for route in rate-kl40 map-rate-vwwa insights-7q4m leaderboard profile bot-train-sxe2 bot-coach-1ac6 map-editor-gw0g oracle-lab-9fk3 draft-lab-7h3v rex-walk-5t8d token-fx-8m2c animations-8m2c game ranked play login pack-draft roguelike; do
  mkdir -p "preview/${route}"
  cp preview/index.html "preview/${route}/index.html"
done
git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "Preview: ${message}

${trailers}"
fi
git push -q origin HEAD:gh-pages

echo "https://oleksiimaslodp.github.io/unmatched_draft/preview/"
