#!/bin/bash
# save.sh "<message>" : copies the scripts, the prints and every picture into the one folder, looks for secrets, commits and pushes
set -e
R=/home/user/Raptor; D=$R/raptor-port/docs/handpass/cloud-walk
mkdir -p $D/pics $D/scripts
cp -n /tmp/walk/pics/*.png $D/pics/ 2>/dev/null || true
(cd /tmp/walk/scripts && cp --parents *.mjs *.sh live-P/*.mjs live-D/*.mjs $D/scripts/)
cat /tmp/walk/*.log > $D/steps.txt
for l in P D; do for f in /tmp/walk/scripts/live-$l/*.out; do echo "--- plain round $l, step $(basename $f .out)"; cat $f; done; done >> $D/steps.txt
[ -f /tmp/walk/report.md ] && cp /tmp/walk/report.md $D/report.md
cd $R
echo "looked for secrets:"; if grep -rlqiE -f /tmp/walk/words.txt $D --include=*.txt --include=*.mjs --include=*.sh --include=*.md; then echo "FOUND SOMETHING PRIVATE: not pushed"; grep -rliE -f /tmp/walk/words.txt $D --include=*.txt --include=*.mjs --include=*.sh --include=*.md; exit 1; fi
git add $D && git commit -q $AMEND -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01S6inFeXaKuUiJCY19kideK"
git status --short | head -3; du -sh $D; ls $D/pics | wc -l
git push -q $LEASE -u origin claude/cloud-walk-735-event-b && echo pushed
