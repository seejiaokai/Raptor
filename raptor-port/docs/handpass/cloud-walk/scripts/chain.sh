#!/bin/bash
# chain.sh <pid to wait for, or 0> <script> … : my scripts one after another, each with its own print
p=$1; shift
while [ "$p" != 0 ] && kill -0 "$p" 2>/dev/null; do sleep 1; done
for s in "$@"; do /tmp/walk/scripts/run.sh "$s" > "/tmp/walk/$s.log" 2>&1; done
