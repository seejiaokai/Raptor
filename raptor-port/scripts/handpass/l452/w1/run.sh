#!/bin/bash
# usage: run.sh <script-name-without-ext> [RUN name]
cd "D:/raptor-work/chats/Raptor/vibrant-franklin-f667bf/raptor-port" || exit 1
export SC_ORIGIN=http://localhost:4601 SC_DIST=D:/raptor-work/441/build-4a3c1370c9 SC_OUT=D:/raptor-work/452/walks/w1 SC_RUN="${2:-$1}" SC_KEEP=1
node scripts/handpass/l452/w1/$1.mjs > "D:/raptor-work/452/walks/w1/log-$1.txt" 2>&1
echo "exit $?"
cut -c1-1500 "D:/raptor-work/452/walks/w1/log-$1.txt"
