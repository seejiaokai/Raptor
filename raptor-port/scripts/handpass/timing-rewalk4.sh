#!/usr/bin/env bash
# From raptor-port/ on a built app. Supply TW_MAIN for W1d. Optional TW_OUT is a fresh parent.
# Each driver creates its own new folder, prints the path and writes its report there.
status=0
run_part() {
  local out=""
  if [[ -n "$TW_OUT" ]]; then out="$TW_OUT/$1"; fi
  TW_OUT="$out" ONLY="$2" node --import ./scripts/pc-browser.mjs "scripts/handpass/timing-walk$3.mjs" || status=1
}
run_part part1 W1,W1d,W2,W5 ""
run_part part2 W4,W7,W8,W9,W14,W22 -2
run_part w24 W24 -w24
run_part part3 W19,W19-without,W20,W21,W23-admin,W26 -3
run_part part4 "" -4
exit "$status"
