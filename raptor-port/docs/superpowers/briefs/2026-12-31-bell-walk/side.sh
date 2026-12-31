# side.sh <script> <row-size>...: the rows side by side, four at most, each its own world. Run from raptor-port/, with
# WALK_BUILD (the served build's folder), WALK_PORT and WALK_TO (the folder for logs and pictures) set.
S=$1; shift
for a in "$@"; do
  mkdir -p "$WALK_TO/$a"
  WALK_URL=http://localhost:$WALK_PORT/ WALK_OUT="$WALK_TO/$a" WALK_BROWSERS=1 timeout ${WALK_LIMIT:-230} \
    node --import ./scripts/pc-browser.mjs "$S" "$a" > "$WALK_TO/$a/run.txt" 2>&1 &
  while [ "$(jobs -r | wc -l)" -ge 4 ]; do sleep 1; done
done
wait
for a in "$@"; do echo "== $a"; grep -E "^(PASS|FAIL|ERR|WAIT|REFUSED)|RESULTS|reads:|OIL ASKED|CARD|WINDOW|TRACKER|Error|lateness" "$WALK_TO/$a/run.txt" | cut -c1-420; done
