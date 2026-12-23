#!/bin/bash
# wd-run3.sh — the phone's WD2 reruns with the day window closed before the trip back, and the phone's archive twice
D=D:/raptor-work/357/dist-2bb2ac5
O=D:/raptor-work/357/walk/d
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2b-ph-leave08 --phone --only leave --date 2026-12-08 > $O/wd2b-ph-leave08.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2b-ph-leave14 --phone --only leave --date 2026-12-14 > $O/wd2b-ph-leave14.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2b-ph-archive-1 --phone --only archive > $O/wd2b-ph-archive-1.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2b-ph-archive-2 --phone --only archive > $O/wd2b-ph-archive-2.log 2>&1
echo ALLDONE > $O/wd2-run3.done
