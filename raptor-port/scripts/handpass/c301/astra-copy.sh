#!/bin/sh
# Chat 301: the exported copy for Astra's blind read of KR-5 (codex-guide.md, the recipe's steps 1-3).
set -e
REPO="C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e"
COPY="D:/raptor-work/301/astra-copy"
if [ -e "$COPY" ] && [ -n "$(ls -A "$COPY" 2>/dev/null)" ]; then echo "copy folder not empty - stop"; exit 1; fi
mkdir -p "$COPY"
git -C "$REPO" archive 1fe0e6ee5 -- . ':(exclude,glob)**/*.png' ':(exclude,glob)**/*.jpg' ':(exclude,glob)**/*.gif' ':(exclude,glob)**/*.mp4' ':(exclude,glob)**/*.webm' | tar -x -C "$COPY"
# step 2: what the reader must not see
B="$COPY/raptor-port/docs/superpowers/briefs"
for f in 2026-12-06-msq-s1-kr5-report.md 2026-12-06-msq-s1-kr5-read-fable.md; do
  [ -f "$B/$f" ] && printf '%s\n' "(Removed from this copy for a blind read - chat 301.)" > "$B/$f"
done
node -e '
const fs = require("fs"); const p = process.argv[1]; let s = fs.readFileSync(p, "utf8");
const a = s.indexOf("<!-- now:claude/msq-s1-guard-6ae5e1 -->"); const b = s.indexOf("<!-- /now -->", a);
if (a < 0 || b < 0) { console.error("block not found"); process.exit(1) }
s = s.slice(0, a) + "<!-- now:claude/msq-s1-guard-6ae5e1 -->\n(This branch'"'"'s block is removed from this copy for a blind read - chat 301.)\n" + s.slice(b);
fs.writeFileSync(p, s); console.log("block removed")
' "$COPY/HANDOFF.md"
git -C "$REPO" diff 0690431b1..1fe0e6ee5 -- raptor-port/src > "$COPY/KR5-DIFF.patch"
# step 3: make it a repo
git -C "$COPY" init -q
git -C "$COPY" -c core.longpaths=true add -A
git -C "$COPY" -c core.hooksPath=/dev/null -c user.name=copy -c user.email=copy@local commit -qm copy
git -C "$COPY" rev-parse --show-toplevel
git -C "$COPY" log --oneline -1
wc -l "$COPY/KR5-DIFF.patch"
