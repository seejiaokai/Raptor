#!/bin/sh
# fix2-rerun.sh <dist> <bundle> — U6 fix round 2: the walkers' own reproducers re-run on a fixed build, each to its own
# log (.tmp/n235-{p,e,q,d}/fix2-<name>.txt), the pictures to docs/img/handpass/2026-12-03-msq-s2-u6/fix2/ (never over a
# walker's own). Run from raptor-port, under the checks lock. The build is served inside the test browser (each walker's
# lib), so no port is held.
#   F-P1  p-s3 (X1r, his iPhone), p-s12 (on its side), q-s4 (J44 at every zoom)
#   F-P2  p-s10, p-s11 (J19: "Incoming" held at the foot, a Filter tick)
#   F-E1  e-j29r (the ring measured), e-j29p (its painted pixels)
#   F-E2  e-j32d, e-j32e (the first Admin screen at 820, the window drawn to 1024)
#   F-Q1  q-r1 ("Clear all"), q-r2 (the tick again, a search), fix2-q1-probe (both, what stands behind the pinned rows)
#   fix round 1's six: walker D's d-j20s d-j20t d-j20u d-j40r d-j36c d-j08b d-j16r and fix1-f6r
cd "$(dirname "$0")/../../../.." || exit 9
OUT="$(pwd)/docs/img/handpass/2026-12-03-msq-s2-u6/fix2"
export P_DIST="$1" P_BUNDLE="$2" P_OUT="$OUT" E_DIST="$1" E_BUNDLE="$2" E_OUT="$OUT" Q_DIST="$1" Q_BUNDLE="$2" Q_OUT="$OUT" D_DIST="$1" D_BUNDLE="$2" D_OUT="$OUT"
for n in p-s3 p-s12 p-s10 p-s11; do
  P_LOG="fix2-$n.txt" node "scripts/handpass/n235/p/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
for n in e-j29r e-j29p e-j32d e-j32e; do
  E_LOG="fix2-$n.txt" node "scripts/handpass/n235/e/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
PROFILES=SE150,SE,iP150,iP Q_LOG="fix2-q-r1.txt" node scripts/handpass/n235/q/q-r1.mjs > /dev/null 2>&1; echo "q-r1 exit $?"
for n in q-r2 q-s4; do
  Q_LOG="fix2-$n.txt" node "scripts/handpass/n235/q/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
PROFILES=iP150,SE150,iP,iP200,SE200 Q_LOG="fix2-q1-probe.txt" node scripts/handpass/n235/fix2/fix2-q1-probe.mjs > /dev/null 2>&1; echo "fix2-q1-probe exit $?"
for n in d-j20s d-j20t d-j20u d-j40r d-j36c d-j08b d-j16r; do
  D_LOG="fix2-$n.txt" node "scripts/handpass/n235/d/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
D_LOG="fix2-f6r.txt" node scripts/handpass/n235/fix1/fix1-f6r.mjs > /dev/null 2>&1; echo "fix1-f6r exit $?"
