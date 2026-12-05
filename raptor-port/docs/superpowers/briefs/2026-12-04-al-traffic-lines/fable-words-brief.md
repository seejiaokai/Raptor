# Brief — a fresh Fable review of two new wordings (chat 287, 5 Dec 26; his D2441)

You are a fresh Fable word reviewer. Nobody who drafted these words is you. Change no file except your report; no
commit, no push. Working folder: `.claude/worktrees/al-traffic-lines-268`.

## The place

The day's Traffic window (a wave's list of traffic lines, e.g. "1 X HELO / SOUTH / 500-2000 / 1000H - 1130H"). On a
published day an amendment (AL1, AL2…) that removes a line leaves a small dot in its colour in the gap (his D3279). Two
wordings are proposed and will be put to the owner as mock-ups before anything is built:

1. **A bubble on the removed-line dot** (hover on a desktop, tap on a phone, as the app's existing change bubble).
   Drafted: a small grey heading "Removed in AL1" (shown in capitals by the bubble's style), then the removed line's
   own words. While the removal is still waiting to go out, the matching heading would be needed too: none drafted —
   propose one. Today the same app's other marks use "Changed at AL1" and "Edited — goes out as AL1" as hover titles.
   Picture: `raptor-port/docs/mock/2026-12-04-traffic-look/img3/i2-drawn-P.png`.
2. **The typing list's empty sentence** when every line has been removed. Built today: "No traffic booked yet — add a
   row." Drafted: "No traffic booked. Add a row." The read-only list's sentence stays "No traffic booked."
   Pictures: `img3/k1-typing-today-P.png` (today), `img3/k2-typing-drawn-P.png` (drawn).

## Read

- The design guide `raptor-port/docs/design-practices.md` §1, §1a and §1b whole (the writing guide), and §9's lessons
  whose text mentions a bubble, a hover, a dash or "AL".
- `cd raptor-port && npm run readings` — the readings the words may rest on; name any reading these words would settle.
- The rulings' full rows: `grep -h '^| D3279 \|\|^| D105 \|\|^| D834 \|\|^| D2441 \|' .claude/decisions-full/*.md`
  (shell; or grep each number separately).

## Report

Write to `raptor-port/docs/superpowers/briefs/2026-12-04-al-traffic-lines/fable-words-review.md`: for each wording,
keep / adjust, the exact words you recommend (both states for the bubble: out, and waiting), one line of reason each,
and any reading it would settle. Under 400 words. Final message: the path and the recommended words.
