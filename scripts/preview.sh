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
mkdir -p "${keep}/builds"
[ -d preview/assets/.builds ] && cp preview/assets/.builds/* "${keep}/builds/" 2>/dev/null || true
[ -f preview/assets/.manifest ] && cp preview/assets/.manifest "${keep}/builds/0-legacy"
for list in "${keep}"/builds/*; do
  [ -f "${list}" ] || continue
  while read -r name; do
    if [ -f "preview/assets/${name}" ] && [ ! -e "${keep}/${name}" ]; then
      cp "preview/assets/${name}" "${keep}/"
    fi
  done < "${list}"
done
rm -rf preview/*
cp -r /tmp/pv/* preview/
mkdir -p preview/assets/.builds
find "${keep}/builds" -type f ! -name 0-legacy -printf '%f\n' | sort | tail -n 9 | while read -r list; do
  cp "${keep}/builds/${list}" preview/assets/.builds/
done
ls /tmp/pv/assets > "preview/assets/.builds/$(date +%s)"
ls /tmp/pv/assets > preview/assets/.manifest
cat preview/assets/.builds/* | sort -u > "${keep}/wanted"
while read -r name; do
  if [ -f "${keep}/${name}" ] && [ ! -e "preview/assets/${name}" ]; then
    cp "${keep}/${name}" preview/assets/
  fi
done < "${keep}/wanted"
rm -rf "${keep}"
for route in rate-kl40 map-rate-vwwa insights-7q4m moderation-r8k3 battlepass-k3m9 battlepass ach-icons-p5d2 scenes-f6n1 bp-pick-r7t2 bp-s2-w4k8 leaderboard profile bot-train-sxe2 bot-coach-1ac6 map-editor-gw0g cards-ua-x7k2 game ranked play login pack-draft roguelike; do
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
