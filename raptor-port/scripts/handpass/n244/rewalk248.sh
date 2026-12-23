#!/bin/sh
# chat 248's re-walk of what the FULL check's fixes touched, on a frozen build (one script at a time).
# Round 1: c656af4e2 (index-f6e-eWqG.js). Round 2 (after the narrow read): RW_DIST / RW_BUNDLE / RW_TAG given.
# Pictures to docs/img/handpass/2026-12-05-msq-s2-u6c-rewalk/{f,p}[RW_TAG]; logs to .tmp/n244-{f,p}/rw248<RW_TAG>-*.txt.
cd "C:/Users/User/projects/Raptor/.claude/worktrees/heuristic-taussig-45794b/raptor-port" || exit 1
D=${RW_DIST:-D:/wt/u6c-dist-c656af4e2}; B=${RW_BUNDLE:-index-f6e-eWqG.js}; T=${RW_TAG:-}
export F_DIST=$D F_BUNDLE=$B P_DIST=$D P_BUNDLE=$B
export F_OUT="$PWD/docs/img/handpass/2026-12-05-msq-s2-u6c-rewalk/f$T" P_OUT="$PWD/docs/img/handpass/2026-12-05-msq-s2-u6c-rewalk/p$T"
run() { echo "== $*"; "$@" 2>&1 | tail -40; }
F_LOG=rw248$T-j70.txt run node scripts/handpass/n244/f/f-j70.mjs
F_LOG=rw248$T-j64.txt run node scripts/handpass/n244/f/f-j64.mjs
F_LOG=rw248$T-j77.txt run node scripts/handpass/n244/f/f-j77.mjs
F_LOG=rw248$T-j77b.txt run node scripts/handpass/n244/f/f-j77.mjs
F_LOG=rw248$T-s6.txt ONLY=f86 run node scripts/handpass/n244/f/f-s6.mjs
F_LOG=rw248$T-s6b.txt ONLY=f86 run node scripts/handpass/n244/f/f-s6.mjs
if [ -n "$T" ]; then
  F_LOG=rw248$T-s6-cpu6.txt F_CPU=6 ONLY=f86 run node scripts/handpass/n244/f/f-s6.mjs
  F_LOG=rw248$T-s6-cpu6b.txt F_CPU=6 ONLY=f86 run node scripts/handpass/n244/f/f-s6.mjs
  F_LOG=rw248$T-j77-cpu6.txt F_CPU=6 run node scripts/handpass/n244/f/f-j77.mjs
  F_LOG=rw248$T-pf.txt run node scripts/handpass/n244/f/x248-partfold.mjs
fi
P_LOG=rw248$T-s3.txt ONLY=pick run node scripts/handpass/n244/p/p-s3.mjs
P_LOG=rw248$T-probe3.txt run node scripts/handpass/n244/p/p-probe3.mjs
echo ALL DONE
