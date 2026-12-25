#!/bin/bash
# runs the named steps side by side: w.sh s1 s2 ...
cd /home/user/Raptor/raptor-port
D=docs/handpass/cloud-walk
for s in "$@"; do
  timeout 170 node --import=file://$PWD/scripts/pc-browser.mjs $D/$s.mjs > /tmp/$s.log 2>&1 &
done
wait
for s in "$@"; do cat /tmp/$s.log; done
