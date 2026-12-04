# Scenario design brief — the look banner as version E (his D3224, D3228, 4 Dec 26)

You design WALK scenarios (what a person presses and looks at in the running app) for one change. You are one of two
designers working blind to each other; do not look for another designer's list. Read-only: change no file except the
report path you were given. Do not read HANDOFF.md, OUTSTANDING.md, any evidence sheet under
`raptor-port/docs/handpass/` or any other `*-scenarios-*.md` brief — design from this brief and the code. Ask "what is
missing from a plan to test this", not "is the code wrong".

## The app and the change
A dark, dense squadron flying-schedule web app (desktop for schedulers, iPhone for members). Repo root:
`C:\Users\User\projects\Raptor\.claude\worktrees\plan-banner-d3228-build-b2c548` (branch `claude/plan-banner-241`; the
change is its last commit, `git show HEAD`). Sign-ins: `ad`/`a` (admin, Saber), `us`/`us` (member, Ranger). Pages:
View-only Sched, Edit Schedule (the week), the Scheduler Board (opened from a day on Edit Schedule).

The "look banner" (`.dprev-bar`) shows above a day when someone looks at a version that is not the live working copy.
Its faces, from the code (`raptor-port/src/ui/html.ts`, search `pvBannerText(`; `raptor-port/src/ui/SchedBoard.tsx`,
search `dprev-bar`; the style `raptor-port/src/ui/scheduler/03-week.css`, search `.dprev-bar`):
1. A saved plan on View-only Sched: "Viewing Plan A — read-only. Plan B is the working copy." No buttons.
2. A saved plan on the edit surfaces (Edit Schedule's week, the board): "← Back to live copy", the eye, the words, and
   a "Switch to this plan" button.
3. An issued (published) version looked back at — Edit Schedule's look back, the board's look: "← Back to live copy",
   the eye, the words, "Load onto working copy"; when the day has unpublished edits, Load arms on the first press into
   the pair "Discard N edits & load — confirm" + "Keep editing". An amendment's colour edges the bar and colours the
   bold name. On View-only Sched an issued look has no buttons.
4. View-only Sched's working-draft face: "Viewing Working draft — not issued · the issued schedule is AL1" (no eye, no
   buttons, dashed amber edge).
5. The same bar class also carries the "protected week" note (an unreadable or older saved week) — plain text, no
   eye, no buttons; it must look as before.

THE CHANGE (his rulings): D3224 — as his 8 Nov drawing, "← Back to live copy", the eye and the first words share one
row, never Back alone on a row of its own. D3228 ("E with wording B") — the bar is one flow of text: Back and the eye
inline at its start, the words one sentence running on under Back (D3175: a dash or a colon never starts a line), and
the action button(s) at the end of the last line of words where there is room, else on a row below at the right.
And the issued look now reads "Viewing the issued AL1: read-only. It never changes." (was "Viewing the issued AL1 —
read-only. This is what was sent out; it never changes."). The saved-plan banner's dash wording is unchanged. Before
the change the bar was a wrapping flex row: on a phone Back took a row alone, the words the next, the button a third.

Approved pictures of what he expects (his iPhone 402 wide, his PC):
`raptor-port/docs/mock/2026-12-04-banner-q2b/img-wb/` — `week-E-P.png`, `week-armed-E-P.png`, `week-E-D.png`,
`week-armed-E-D.png`, `board-E-P.png`, `board-E-D.png`, `view-E-P.png`, `view-E-D.png` (drawn by
`raptor-port/scripts/handpass/br-opts.mjs` with OPTS=E WB=1). The 8 Nov drawing the drawing check compares against:
`raptor-port/scripts/drawcheck/specs/sched-marks.mjs` names it.

Sizes to consider: his iPhone (402 wide, WebKit, Apple's letters wider than Windows'), a smaller iPhone (375), his PC
(1536 wide at 125% scaling), wider desktops (2560), and the board's narrower side column. Plan names can be renamed
by a scheduler (long names). Amendment numbers grow (AL1 … AL12), and the first version reads "Original".

## What to return
At most 15 scenarios, numbered, each: the set-up (who signs in, which page, how to reach the banner face — the real
controls a person presses; say so where only a test bridge reaches it), the steps, what to look at, and the pass
condition in plain words. Mark the ones a walker must picture at both phone and desktop. Then up to 5 things outside
the banner a walker should glance at because the same style is shared (the plain-user round). Write it to the report
path you were given.
