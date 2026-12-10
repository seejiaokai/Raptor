#!/usr/bin/env bash
# Stop hook — [DOCS-GUARD] F1 (Fable, 22 Sep 26; owner D30). At the end of every turn, check that
# no filed backlog record was destroyed. A STOP hook, not an edit hook, on purpose: on 22 Sep 26 the
# destruction was done by a script run through the shell, which an Edit/Write hook never sees; Stop
# fires however the edit was made. It runs only the inventory half of the document gate — a file
# over its line budget must never block a turn (that is D29 rule 3's whole point). Since 24 Sep 26 the
# inventory also carries the MISFILING checks (D140: a document put where the structure has no place for
# it) — those are about where a file sits, never its size, so they may block a turn.
#
# Exit 2 hands the failure back to the agent to fix before it stops. If the agent is already being
# held by this hook (stop_hook_active), it lets go rather than loop — CI runs the same check.
input=$(cat)
dir="${CLAUDE_PROJECT_DIR:-$(pwd)}"
script="$dir/raptor-port/scripts/docsize.mjs"
[ -f "$script" ] || exit 0
command -v node >/dev/null 2>&1 || exit 0
# Read the flag as JSON, not as text — `"stop_hook_active" : true` with any spacing is still true
# (Astra, 23 Sep 26). Unparseable input is treated as not active.
active=$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(JSON.parse(s).stop_hook_active===true?"1":"0")}catch{process.stdout.write("0")}})')
[ "$active" = "1" ] && exit 0
# Silent and exit 0 whenever every record is accounted for — the common case.
out=$(node "$script" --inventory 2>&1) && exit 0
{
  echo "BACKLOG GUARD: a filed record in OUTSTANDING.md / OUTSTANDING-ARCHIVE.md / the rulings looks lost, damaged or misfiled — or a document sits where the structure has no place for it (.claude/rules/doc-structure.md)."
  echo "$out" | grep -E '^\s+- |^FAIL'
  # [RULES-SECTION-SORT] (chat 347, 11 Dec 26): a ruling recorded on the general page that belongs in a section of the
  # when-needed guide is not a lost record — say what it is, so the line above is not read as "restore from the base"
  if printf '%s' "$out" | grep -q 'stated nowhere in raptor-port/docs/how-we-work-when-needed.md\|which is no section of raptor-port/docs/how-we-work-when-needed.md\|has no line on how-we-work.md pointing to it'; then
    echo "A ruling on the general rulings page belongs in a section of raptor-port/docs/how-we-work-when-needed.md — the line above names the section; nothing was lost. State it there and cite it on the page's line for that section, or, if it truly binds every chat, declare it in the commit: Docs-guard-allow: every-chat:D<n>."
  fi
  echo "Restore it from the base before stopping. If it is deliberate, declare it in the commit (a Docs-guard-allow: trailer)."
  echo "A rulings map out of step, a new full row not yet converted to its short line, or a replaced/spent ruling still live: node raptor-port/scripts/backlog-archive.mjs --rulings (it names any row it refuses, and the fix)"
} >&2
exit 2
