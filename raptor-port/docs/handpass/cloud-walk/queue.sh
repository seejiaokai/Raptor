#!/bin/bash
# queue.sh a b c: walk scripts one after another (each at most 3 browsers), after those already queued
cd /tmp/walk
exec 9>/tmp/walk/.lock; flock 9
while pgrep -f 'walk/scripts/a1.mjs' >/dev/null; do sleep 1; done
for s in "$@"; do timeout 900 ./go.sh $s.mjs > logs/$s.txt 2>&1 9>&-; echo "$s $(date -u +%H:%M:%S)" >> logs/done; done
