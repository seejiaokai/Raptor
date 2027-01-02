#!/bin/bash
# step.sh <dir> : gives the code on stdin to the live world as its next step, waits for it, prints what came out
d=/tmp/walk/live/$1; mkdir -p $d
n=$(( $(ls $d/*.js 2>/dev/null | wc -l) + 1 ))
{ cat <<'P'
const win = async (...ids) => { for (const i of ids) say(i + ' :: ' + ((await k.text(i)) || '(not there)').slice(0, 900)) }
const B = (t, r = 'button') => k.p.getByRole(r, { name: t }).filter({ visible: true }).last()
P
cat; } > $d/.t && mv $d/.t $d/$n.js
for i in $(seq 1 400); do [ -f $d/$n.out ] && break; sleep 0.2; done
cat $d/$n.out 2>/dev/null || echo "no answer yet"
