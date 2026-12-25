#!/bin/bash
# go.sh <port> <run name> <case...>   (SIZE=phone for the phone ; WALK_BUILD to choose the build)
P=$1; R=$2; shift 2
cd D:/raptor-work/chats/Raptor/hungry-blackwell-1f3d7f/raptor-port
WALK_BROWSERS=1 WALK_BUILD=${WALK_BUILD:-D:/raptor-work/595/build-385f09b} WALK_PORT=$P WALK_RUN=$R node D:/raptor-work/595/walks/2026-12-25-fixes-1/run.mjs "$@" > D:/raptor-work/595/walks/2026-12-25-fixes-1/log-$R-$P.txt 2>&1
