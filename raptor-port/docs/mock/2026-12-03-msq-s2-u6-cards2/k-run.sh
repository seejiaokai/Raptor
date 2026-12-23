#!/usr/bin/env bash
# k-run - one drawing script under the checks lock, the lock released whatever the outcome (from raptor-port/).
#   bash docs/mock/2026-12-03-msq-s2-u6-cards2/k-run.sh <script.mjs> [args] ; the log: .tmp/u6-cards2/run-<script>.txt
cd "$(dirname "$0")/../../.." || exit 2
mkdir -p .tmp/u6-cards2
name=$(basename "$1" .mjs)
log=".tmp/u6-cards2/run-$name.txt"
node scripts/gatelock.mjs take "claude/msq-s2-u6q-235 — U6 cards 75+" || { echo "lock held"; node scripts/gatelock.mjs status; exit 3; }
node "docs/mock/2026-12-03-msq-s2-u6-cards2/$1" "${@:2}" > "$log" 2>&1
code=$?
node scripts/gatelock.mjs release
echo "exit $code" >> "$log"
cat "$log"
exit $code
