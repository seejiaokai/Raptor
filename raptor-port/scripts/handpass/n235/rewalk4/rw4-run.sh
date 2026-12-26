#!/bin/sh
# rw4-run.sh <new|old> <script name without .mjs> [pc|phone] — U6 re-walk 4: runs one script on the frozen build of
# fix round 4 (new: D:/wt/u6-dist-8a03818b2, index-B7qMImGt.js) or the build before it (old: D:/wt/u6-dist-04d3d97a1,
# index-BiAznLCM.js), on his PC (walker D's library) or his iPhone (walker P's). Pictures to
# docs/img/handpass/2026-12-03-msq-s2-u6/rewalk4/, the log to .tmp/n235-{d,p}/rw4-<tag>-<script>-<dev>.txt.
cd "$(dirname "$0")/../../../.." || exit 9
case "$1" in
  new) DIST=D:/wt/u6-dist-8a03818b2; BUNDLE=index-B7qMImGt.js ;;
  old) DIST=D:/wt/u6-dist-04d3d97a1; BUNDLE=index-BiAznLCM.js ;;
  *) echo "new or old"; exit 8 ;;
esac
DEV="${3:-pc}"
OUT="$(pwd)/docs/img/handpass/2026-12-03-msq-s2-u6/rewalk4"
mkdir -p "$OUT"
export D_DIST="$DIST" D_BUNDLE="$BUNDLE" D_OUT="$OUT" P_DIST="$DIST" P_BUNDLE="$BUNDLE" P_OUT="$OUT" RW_TAG="$1" RW_DEV="$DEV"
export D_LOG="rw4-$1-$2-$DEV.txt" P_LOG="rw4-$1-$2-$DEV.txt"
timeout 900 node "scripts/handpass/n235/rewalk4/$2.mjs" > /dev/null 2>&1
echo "$1 $2 $DEV exit $?"
