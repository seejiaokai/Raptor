#!/bin/sh
# usage: w3-run.sh <script-name-without-.mjs> [run]
cd "D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/raptor-port" || exit 1
export SC_ORIGIN=http://localhost:4600 SC_DIST=D:/raptor-work/441/build-4a3c1370c9 SC_OUT=D:/raptor-work/457/walks/w3 SC_RUN=${2:-$1}
node scripts/handpass/l457/w3/$1.mjs > D:/raptor-work/457/walks/w3/$1.out 2>&1
echo "exit $?" >> D:/raptor-work/457/walks/w3/$1.out
