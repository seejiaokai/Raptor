#!/bin/bash
# queue.sh a b c: walk scripts one after another (each at most 3 browsers), after those already queued.
# a:word runs only the worlds of a whose name holds the word, printed in a-word.txt
cd /tmp/walk
exec 9>/tmp/walk/.lock; flock 9
for s in "$@"; do f=${s%%:*}; o=""; n=$f; [[ $s == *:* ]] && { o=${s#*:}; n=$f-$o; }; ONLY=$o timeout 900 ./go.sh $f.mjs > logs/$n.txt 2>&1 9>&-; echo "$s $(date -u +%H:%M:%S)" >> logs/done; done
