cat D:/raptor-work/595/walks/2026-12-25-fixes-2/f2-base.mjs D:/raptor-work/595/walks/2026-12-25-fixes-2/f2-more.mjs D:/raptor-work/595/walks/2026-12-25-fixes-2/f2-cx.mjs D:/raptor-work/595/walks/2026-12-25-fixes-2/f2-head.mjs > D:/raptor-work/595/walks/2026-12-25-fixes-2/f2-lib.mjs
# r.sh <name> [cmd folder]: body on stdin; waits for the answer, at most 230 s
C=D:/raptor-work/595/walks/2026-12-25-fixes-2/${2:-cmd}
cat > $C/$1.tmp && mv $C/$1.tmp $C/$1.js
for i in $(seq 1 1150); do [ -f $C/$1.out ] && sleep 0.1 && cat $C/$1.out && exit 0; sleep 0.2; done; echo STILL RUNNING
