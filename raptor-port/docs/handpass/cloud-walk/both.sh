#!/bin/bash
# the same step to both live worlds at once
t=$(mktemp); cat > $t; ./step.sh p < $t > /tmp/walk/o.p & ./step.sh d < $t > /tmp/walk/o.d & wait; echo "## P"; cat /tmp/walk/o.p; echo "## D"; cat /tmp/walk/o.d
