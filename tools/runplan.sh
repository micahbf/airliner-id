#!/bin/sh
cd "$(dirname "$0")"
while IFS='|' read -r key n cats; do
  [ -z "$key" ] && continue
  if grep -qx "$key" .sampled 2>/dev/null; then continue; fi
  set --; IFS='|'; for c in $cats; do set -- "$@" "$c"; done; unset IFS
  ../.venv/bin/python -I sample3.py "$key" "$n" "$@" && echo "$key" >> .sampled
done < plan3.txt
