#!/bin/bash
# the rest of b7, beside its first half: the keys up, the button held, and the two presses over Cancel or a free day
while pgrep -f "chain.sh .*b5e2" > /dev/null || pgrep -f "scripts/own2.mjs" > /dev/null || pgrep -f "scripts/b5e2.mjs" > /dev/null; do sleep 1; done
cd /tmp/walk/scripts
MOST=2 ONLY=b7d ./run.sh b7 > /tmp/walk/b7d.log 2>&1
MOST=2 ONLY=b7c ./run.sh b7 > /tmp/walk/b7c.log 2>&1
MOST=2 ./run.sh b7s2 > /tmp/walk/b7s2.log 2>&1
