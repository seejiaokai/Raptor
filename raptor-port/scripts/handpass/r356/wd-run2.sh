#!/bin/bash
# wd-run2.sh — walker D's WD2 runs, each in its own picture folder (run from raptor-port)
D=D:/raptor-work/357/dist-2bb2ac5
O=D:/raptor-work/357/walk/d
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2-desk-leave14 --only leave --date 2026-12-14 > $O/wd2-desk-leave14.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2-desk-rename --only rename > $O/wd2-desk-rename.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2-desk-archive --only archive > $O/wd2-desk-archive.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2-ph-leave08 --phone --only leave --date 2026-12-08 > $O/wd2-ph-leave08.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2-ph-leave14 --phone --only leave --date 2026-12-14 > $O/wd2-ph-leave14.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2-ph-rename --phone --only rename > $O/wd2-ph-rename.log 2>&1
node scripts/handpass/r356/wd-wd2.mjs --dist $D --out $O/wd2-ph-archive --phone --only archive > $O/wd2-ph-archive.log 2>&1
echo ALLDONE > $O/wd2-run2.done
