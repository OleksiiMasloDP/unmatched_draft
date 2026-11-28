#!/bin/sh
f=$(cat | sed -n 's/.*"file_path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -1)
case "$f" in
  */src/seoRoutes.js|*/src/seo*.js) exit 0 ;;
  *.js|*.vue|*.css|*.json) npx prettier --write "$f" >/dev/null 2>&1 ;;
esac
exit 0
