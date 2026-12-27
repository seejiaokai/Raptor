#!/bin/sh
# fix1-rerun.sh <dist> <bundle> — U6 fix round 1: walker D's reproducers re-run on a fixed build, each to its own log
# (.tmp/n235-d/fix1-<name>.txt), the pictures to docs/img/handpass/2026-12-03-msq-s2-u6/fix1/ (never over walker D's own).
# Run from raptor-port, under the checks lock. The build is served inside the test browser (d-lib), so no port is held.
cd "$(dirname "$0")/../../../.." || exit 9
export D_DIST="$1" D_BUNDLE="$2" D_OUT="$(pwd)/docs/img/handpass/2026-12-03-msq-s2-u6/fix1"
for n in d-j20s d-j20t d-j20u d-j40r d-j36c d-j08b d-j16r; do
  D_LOG="fix1-$n.txt" node "scripts/handpass/n235/d/$n.mjs" > /dev/null 2>&1; echo "$n exit $?"
done
D_LOG="fix1-f6r.txt" node scripts/handpass/n235/fix1/fix1-f6r.mjs > /dev/null 2>&1; echo "fix1-f6r exit $?"
