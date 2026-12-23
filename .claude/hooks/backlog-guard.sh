#!/usr/bin/env bash
# Stop hook — [DOCS-GUARD] F1 (Fable, 22 Sep 26; owner D30). At the end of every turn, check that
# no filed backlog record was destroyed. A STOP hook, not an edit hook, on purpose: on 22 Sep 26 the
# destruction was done by a script run through the shell, which an Edit/Write hook never sees; Stop
# fires however the edit was made. It runs only the inventory half of the document gate — a file
# over its line budget must never block a turn (that is D29 rule 3's whole point), but for the general rulings page
# and the guide opened when needed, which the chat that filled them tidies at once (his D4502, 24 Dec 26). Since 24 Sep 26 the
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
# D4233: check every time. Remember only the last successful list in this worktree,
# including an empty list, so a returning finding shows again. Only counts go to him.
if out=$(node "$script" --inventory --stop 2>&1); then
  line=$(printf '%s\n' "$out" | grep '^stale-notes ') || exit 0
  read -r tag fingerprint summary <<< "$line"
  [[ "$fingerprint" =~ ^[0-9a-f]{64}$ ]] || exit 0
  folder=$(git -C "$dir" rev-parse --absolute-git-dir 2>/dev/null) || exit 0
  state="$folder/claude-stale-notes"
  if [ -f "$state" ]; then
    # Compare the complete record. Only a mismatch (1) needs a rewrite. Read errors let go.
    printf '%s\n' "$fingerprint" | cmp -s - "$state"
    [ "$?" = 1 ] || exit 0
  fi
  tmp=$(mktemp "$state.XXXXXX") || exit 0
  if ! printf '%s\n' "$fingerprint" > "$tmp" || ! mv -fT -- "$tmp" "$state"; then
    rm -f -- "$tmp"
    exit 0
  fi
  [ -z "$summary" ] || printf '%s\n' "$summary"
  exit 0
fi
# Only a nonempty list entirely about finished work can omit the usual recovery advice.
failures=$(printf '%s\n' "$out" | grep -E '^\s+- ')
other=$(printf '%s\n' "$failures" | grep -v '^  - stale: ')
if [ -n "$failures" ] && printf '%s\n' "$out" | grep -q '^FAIL ' && [ -z "$other" ]; then
  printf '%s\n' "$failures" >&2
  exit 2
fi
# only the page or its guide too full, or their figures (his D4502): each line says what to do, and nothing was lost
other=$(printf '%s\n' "$failures" | grep -v '^  - room: ')
if [ -n "$failures" ] && printf '%s\n' "$out" | grep -q '^FAIL ' && [ -z "$other" ]; then
  printf '%s\n' "$failures" "Nothing was lost. Finish the tidy before you hand the turn back; if it is half done, carry on with it." >&2
  exit 2
fi
{
  echo "BACKLOG GUARD: a filed record in OUTSTANDING.md / OUTSTANDING-ARCHIVE.md / the rulings looks lost, damaged or misfiled — or a document sits where the structure has no place for it (.claude/rules/doc-structure.md)."
  echo "$out" | grep -E '^\s+- |^FAIL'
  # [RULES-SECTION-SORT] (chat 347, 11 Dec 26): a ruling recorded on the general page that belongs in a section of the
  # when-needed guide, or the page's pointers and the guide's sections out of step, is not a lost record — say what each
  # is, and give "restore it from the base" only when some other failure is there too (Astra's read, 11 Dec 26)
  sorting='stated nowhere in raptor-port/docs/how-we-work-when-needed.md'
  pointing='which is no section of raptor-port/docs/how-we-work-when-needed.md\|has no line on how-we-work.md pointing to it\|how-we-work-when-needed.md is missing or has no'
  if printf '%s\n' "$other" | grep -q "$sorting"; then
    echo "A ruling on the general rulings page belongs in a section of raptor-port/docs/how-we-work-when-needed.md — the line above names the section. State it there, not on the page (D4500), unless most jobs need it, a chat that sees only the page would do harm without it, or it is in doubt. Then keep it on the page and declare it in the commit: Docs-guard-allow: every-chat:D<n>."
  fi
  if printf '%s\n' "$other" | grep -q "$pointing"; then
    echo "The general rulings page's pointer lines and the sections of raptor-port/docs/how-we-work-when-needed.md no longer meet — the line above says which; name each section on the page exactly as the guide's heading has it (no trailer clears this)."
  fi
  # ... and always when neither of those two is the failure — a crash prints no "  - " line (the fix read's (c))
  if [ -z "$other" ] || printf '%s\n' "$other" | grep -v "$sorting" | grep -vq "$pointing"; then
    echo "Restore it from the base before stopping. If it is deliberate, declare it in the commit (a Docs-guard-allow: trailer)."
    echo "A rulings map out of step, a new full row not yet converted to its short line, or a replaced/spent ruling still live: node raptor-port/scripts/backlog-archive.mjs --rulings (it names any row it refuses, and the fix)"
  elif ! printf '%s\n' "$other" | grep -q "$pointing"; then
    echo "Nothing was lost."
  fi
} >&2
exit 2
