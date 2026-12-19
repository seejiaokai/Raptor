#!/bin/bash
# w2-run v1 - run one w2 script: w2-run.sh <script-stem> [PHONE=0|1]
cd "D:/raptor-work/chats/Raptor/vibrant-franklin-f667bf/raptor-port"
export SC_ORIGIN=http://localhost:4600 SC_DIST=D:/raptor-work/441/build-4a3c1370c9 SC_OUT=D:/raptor-work/452/walks/w2/$1 SC_RUN=$1
[ -n "$2" ] && export PHONE=$2
node scripts/handpass/l452/w2/w2-$1.mjs > D:/raptor-work/452/walks/w2/$1.txt 2>&1
echo "exit $?"
