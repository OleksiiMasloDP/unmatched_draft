#!/bin/sh
cmd=$(cat)
if echo "$cmd" | grep -Eq 'git push[^"]*(origin[[:space:]]+)?(HEAD:)?main([^A-Za-z0-9_-]|$)'; then
  echo "Pushing to main by hand is not allowed" >&2
  exit 2
fi
exit 0
