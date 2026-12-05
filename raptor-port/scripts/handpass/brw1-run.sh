#!/bin/sh
# W1: one size's run, its own picture folder and log. Usage: sh scripts/handpass/brw1-run.sh <SIZE> [ONLY] [folder-suffix]
cd /c/Users/User/projects/Raptor/.claude/worktrees/chat-245-handoff-acd05a/raptor-port || exit 9
SCR=/c/Users/User/AppData/Local/Temp/claude/s/698995723786/scratchpad/w1
export SIZE="$1"
[ -n "$2" ] && export ONLY="$2"
TAG="$1$3"
export ALW_OUT="docs/img/handpass/2026-12-04-banner-row/W1/$TAG"
export TFB_LOG="$SCR/brw1-$TAG.log"
export TFB_RES="$SCR/brw1-$TAG.jsonl"
rm -f "$TFB_RES" "$TFB_LOG"
node scripts/handpass/brw1-walk.mjs > "$SCR/run-$TAG.txt" 2>&1
echo "exit $? size $TAG"
