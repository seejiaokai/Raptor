#!/bin/bash
# step.sh <live folder> <nn> : waits (at most 70 s) for what that step printed
f=/tmp/walk/scripts/$1/$2.out
for i in $(seq 1 280); do [ -f $f ] && break; sleep 0.25; done
cat $f 2>/dev/null || echo "no answer yet"
