#!/bin/sh
# chat 248's re-walk of what the FULL check's fixes touched, on the frozen build of c656af4e2 (one script at a time).
# Pictures to docs/img/handpass/2026-12-05-msq-s2-u6c-rewalk/{f,p}; logs to .tmp/n244-{f,p}/rw248-*.txt.
cd "C:/Users/User/projects/Raptor/.claude/worktrees/heuristic-taussig-45794b/raptor-port" || exit 1
export F_DIST=D:/wt/u6c-dist-c656af4e2 F_BUNDLE=index-f6e-eWqG.js P_DIST=D:/wt/u6c-dist-c656af4e2 P_BUNDLE=index-f6e-eWqG.js
export F_OUT="$PWD/docs/img/handpass/2026-12-05-msq-s2-u6c-rewalk/f" P_OUT="$PWD/docs/img/handpass/2026-12-05-msq-s2-u6c-rewalk/p"
run() { echo "== $*"; "$@" 2>&1 | tail -40; }
F_LOG=rw248-j70.txt run node scripts/handpass/n244/f/f-j70.mjs
F_LOG=rw248-j64.txt run node scripts/handpass/n244/f/f-j64.mjs
F_LOG=rw248-j77.txt run node scripts/handpass/n244/f/f-j77.mjs
F_LOG=rw248-j77b.txt run node scripts/handpass/n244/f/f-j77.mjs
F_LOG=rw248-s6.txt ONLY=f86 run node scripts/handpass/n244/f/f-s6.mjs
F_LOG=rw248-s6b.txt ONLY=f86 run node scripts/handpass/n244/f/f-s6.mjs
P_LOG=rw248-s3.txt ONLY=pick run node scripts/handpass/n244/p/p-s3.mjs
P_LOG=rw248-probe3.txt run node scripts/handpass/n244/p/p-probe3.mjs
echo ALL DONE
