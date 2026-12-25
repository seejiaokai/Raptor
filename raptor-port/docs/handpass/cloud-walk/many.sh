#!/bin/bash
# runs the lines of a job file four at a time: many.sh <file>; each line "script arg arg …"
cd "$(dirname "$0")/../../.."
xargs -P 4 -I{} bash -c 'set -- {}; s=$1; shift; f="/tmp/$s-$(echo $* | tr " " "-").txt"; timeout 170 node --import=file://$PWD/scripts/pc-browser.mjs docs/handpass/cloud-walk/$s.mjs "$@" > "$f" 2>&1; echo "$s $* exit $?"' < "$1"
