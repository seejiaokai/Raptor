#!/usr/bin/env bash
# n300 rewalk v1 (6 Dec 26) - the re-walk of KR's full-check fixes: the walkers' own scripts re-run, unchanged, on the
# fixed build (dcef54612, D:/wt/kr-dist-dcef54612) into a NEW picture folder (rewalk/<script>) - the first walk's
# pictures stay the defects' evidence. Run from raptor-port/.
set -u
R=$(pwd)
export KR_DIST=D:/wt/kr-dist-dcef54612 KR_BUNDLE=index-CIKnMWqx.js
run() { # name script [args...]
  local name=$1; shift
  export KR_OUT="$R/docs/img/handpass/2026-12-06-msq-s1-kr/rewalk/$name" KR_TMP="$R/.tmp/n300-rewalk" KR_LOG="rw-$name.txt"
  echo "=== $name: $*"
  timeout 600 node "$@" > "$R/.tmp/n300-rewalk-$name.log" 2>&1; echo "=== $name exit $?"
}
mkdir -p "$R/.tmp/n300-rewalk"
KR_WORLDS="$R/.tmp/n300-worlds" run w53-pick scripts/handpass/n300/wg/wg-w53.mjs pick 1536 960
KR_WORLDS="$R/.tmp/n300-worlds" run w53-badge scripts/handpass/n300/wg/wg-w53.mjs badge 1536 960
KR_WORLDS="$R/.tmp/n300-worlds" run w53-pick1280 scripts/handpass/n300/wg/wg-w53.mjs pick 1280 900
KR_WORLDS="$R/.tmp/n300-worlds" run w52d scripts/handpass/n300/wc/wc-w52d.mjs
KR_WORLDS="$R/.tmp/n300-wc-worlds" run w52p scripts/handpass/n300/wc/wc-w52p.mjs
KR_WORLDS="$R/.tmp/n300-worlds" run w15d scripts/handpass/n300/wc/wc-w15d.mjs
KR_WORLDS="$R/.tmp/n300-wc-worlds" run w15p scripts/handpass/n300/wc/wc-w15p.mjs
KR_WORLDS="$R/.tmp/n300-worlds" run w20b scripts/handpass/n300/wd/wd-w20b.mjs
KR_WORLDS="$R/.tmp/n300-worlds" run w23a scripts/handpass/n300/wd/wd-w23a.mjs
KR_WORLDS="$R/.tmp/n300-worlds" run w10p scripts/handpass/n300/we/we-w10-p.mjs
KR_WORLDS="$R/.tmp/n300-worlds" run w37 scripts/handpass/n300/wg/wg-w37.mjs
