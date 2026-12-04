# Scenario design brief — the look banner set as one sentence (his D3272, 4 Dec 26)

You design WALK scenarios (what a person presses and looks at in the running app) for one change. You are one of two
designers working blind to each other; do not look for another designer's list. Read-only: change no file. Do not
read HANDOFF.md, OUTSTANDING.md or any evidence sheet under raptor-port/docs/handpass/ — design from this brief and the
code. Ask "what is missing from a plan to test this", not "is the code wrong".

## The app and the change
A dark, dense squadron flying-schedule web app (desktop for schedulers, iPhone for members). Repo root:
C:\Users\User\projects\Raptor\.claude\worktrees\chat-226-handoff-slow-test-a20415 . Sign-ins: `ad`/`a` (admin,
Saber), `us`/`us` (member, Ranger). Pages: View-only Sched, Edit Schedule (the week), the Scheduler Board (opened
from a day on Edit Schedule).

The "look banner" (`.dprev-bar`) shows above a day when someone looks at a version that is not the live working copy.
Its versions, from the code (`raptor-port/src/ui/html.ts` ~2026–2053, `planBannerUse` ~336;
`raptor-port/src/ui/SchedBoard.tsx` ~504–518; style `raptor-port/src/ui/scheduler/03-week.css` ~533–580):
1. A saved plan, on View-only Sched (a member or admin picks another plan of an unpublished day in the day's
   selector): "Viewing Plan A — read-only. Plan B is the working copy."
2. A saved plan on the edit surfaces (Edit Schedule's week, the board): adds "← Back to live copy" (a button before
   the eye), "… Plan B is your working copy. Switch to Plan A to make it your working copy." and a "Switch to this
   plan" button. (Possibly reached by no screen today — find out how, or say it cannot be reached.)
3. An issued (published) version looked back at — View-only Sched's version selector / AL buttons, Edit Schedule's
   look back, the board's 👁 look: "Viewing the issued AL1 — read-only. This is what was sent out; it never changes."
   On the edit surfaces with "Load onto working copy", or, when the day has unpublished edits, the two-tap
   "Discard N edits & load — confirm" plus "Keep editing". An amendment's colour edges the bar and colours the bold name.
4. View-only Sched's working-draft face: "Viewing Working draft — not issued · the issued schedule is AL1" (no eye).
(A fifth use of the same class, the "protected week" quarantine note, is NOT a look banner and must not change.)

Today the bar is a wrapping flex row with a 9px gap, so every word group is a separate piece: odd gaps between words,
and a sentence drops whole onto its own row with a 9px gap. THE CHANGE (his ruling, D3272): every look banner sets
its words as one sentence with ordinary word spaces: one row where they fit; where they do not, each sentence kept
whole (the next sentence moves down whole, a sentence longer than the line wraps inside itself); the dash kept on
its name's line (a no-break space before "— read-only"); the eye aligned to the first line; its buttons drop to a row
of their own on a narrow phone rather than squeezing the words. The words themselves do not change. The order of
"← Back to live copy" before the eye does not change.

Sizes to consider: his iPhone (402 wide, WebKit), a smaller iPhone (375), his PC (1536 wide at 125% scaling), and the
board's narrower desktop widths. Plan names can be renamed by a scheduler (long names, e.g. "Wet weather backup").

## What to return
At most 20 scenarios, numbered, each: the set-up (who signs in, which page, how to reach the banner version — the
real controls a person presses), the steps, what to look at, and the pass condition in plain words. Mark the ones a
walker must picture at both phone and desktop. Then up to 5 things outside the banner a walker should glance at
because the same markup or style is shared (the plain-user round). Write it to the report path you were given.
