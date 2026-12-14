#!/bin/sh
# rw-repro.sh <dist> <bundle> — U6 re-walk of fix rounds 2 and 3: the walkers' reproducers for fix round 2's five and
# walker D's for fix round 1's six, re-run on the frozen build of 04d3d97a1, one at a time, each to its own log
# (.tmp/n235-{p,e,q,d}/rw-<name>.txt, copied to D:/cx/u6-rewalk-raw/ after), the pictures to
# docs/img/handpass/2026-12-03-msq-s2-u6/rewalk/repro/ (never over a walker's own). Run from anywhere; served inside
# the test browser (each walker's lib), so no port is held. Same list as fix2-rerun.sh.
cd "$(dirname "$0")/../../../.." || exit 9
OUT="$(pwd)/docs/img/handpass/2026-12-03-msq-s2-u6/rewalk/repro"
mkdir -p "$OUT"
export P_DIST="$1" P_BUNDLE="$2" P_OUT="$OUT" E_DIST="$1" E_BUNDLE="$2" E_OUT="$OUT" Q_DIST="$1" Q_BUNDLE="$2" Q_OUT="$OUT" D_DIST="$1" D_BUNDLE="$2" D_OUT="$OUT"
for n in p-s3 p-s12 p-s10 p-s11; do
  P_LOG="rw-$n.txt" timeout 900 node "scripts/handpass/n235/p/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
for n in e-j29r e-j29p e-j32d e-j32e; do
  E_LOG="rw-$n.txt" timeout 900 node "scripts/handpass/n235/e/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
PROFILES=SE150,SE,iP150,iP Q_LOG="rw-q-r1.txt" timeout 900 node scripts/handpass/n235/q/q-r1.mjs > /dev/null 2>&1; echo "q-r1 exit $?"
for n in q-r2 q-s4; do
  Q_LOG="rw-$n.txt" timeout 900 node "scripts/handpass/n235/q/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
PROFILES=iP150,SE150,iP,iP200,SE200 Q_LOG="rw-q1-probe.txt" timeout 900 node scripts/handpass/n235/fix2/fix2-q1-probe.mjs > /dev/null 2>&1; echo "fix2-q1-probe exit $?"
for n in d-j20s d-j20t d-j20u d-j40r d-j36c d-j08b d-j16r; do
  D_LOG="rw-$n.txt" timeout 900 node "scripts/handpass/n235/d/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
D_LOG="rw-f6r.txt" timeout 900 node scripts/handpass/n235/fix1/fix1-f6r.mjs > /dev/null 2>&1; echo "fix1-f6r exit $?"
