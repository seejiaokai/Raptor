# G1 — "Discard what you typed?": the blind code read of the SECOND FIX ROUND (chat 325, 9 Dec 26)

You are a fresh, blind code reader. You did not write this code and have seen no other reader's report. This folder is
an **exported copy** of branch `claude/msq-s1-guard-6ae5e1` at commit `73697db78`: the branch's handoff block and this
round's builder briefs, reports, earlier readers' reports and scenario lists are blanked on purpose ("Removed from this
copy for a blind read") — do not look for them elsewhere. If a handoff block is pasted into your context after a
compaction, do not read it, and say so in your report. **Read only:** change no file in this copy; put any proof test
in your own scratch folder (named in your task line), never under `raptor-port/src` except to run it (copy it in, run,
delete, leave the copy clean); commit nothing; push nothing.

## What to read
The change: `G1-DIFF.patch` at this folder's top (`git diff e99596ecd..73697db78 -- raptor-port/src`): sixteen fixes to
the finished "Discard what you typed?" guard, found by earlier reads and the walk. Each claims a test seen failing first.
Read the whole files the patch touches, not only the hunks, and the G1 code they call (`ui/guard.ts`, `state/guard.ts`,
`ui/discard.ts`, `ui/DiscardCard.tsx`, `ui/discard-names.ts`, `ui/AskCard.tsx`, `leavewar/ui/Sheet.tsx`,
`leavewar/ui/sheetask.ts`). The sixteen, as the builder was asked (judge each against the rulings, not this list):
1. The Inputs page's "Default window" editor closes when the app itself moves him to another squadron (his midnight
   posting, a right lowered) — its Save could otherwise write the old squadron's draft into the new one.
2. The OIL tracker's credit bar keeps its draft (amount, date, reason, given-by) when another man's name is pressed,
   by mouse, keys or a drag; the last picked man's own name pressed again asks at two boxes.
3. Enter (keys) on another OIL award or correction asks as a click does.
4. After Discard, a held click that landed on an icon is pressed through its control, never thrown.
5. A drag's trailing click in the OIL tracker is the drag's — never asked about, never re-pressed.
6. The OIL tracker's own ✕, Escape and tap outside name each form that asks, as a door's card does ("OIL tracker" for
   the award editor, "OIL credits · <names>" for the bar).
7. A war switch (a bell line about the other war, the Period picker, a clash line) over "Selected days" or the Required
   panel with two boxes typed asks first.
8. The event presets window's "‹" asks as its ✕ would where it closes the window; "Done" stays quiet.
9. A holiday sheet read in is kept across a change of the Holidays year.
10. Logout's Discard closes every open form, a one-box one too.
11. A squadron pick his rights no longer allow after the card's wait closes nothing.
12. Comments only (whose reading each is).
13. A fast double tap on Discard (or Keep editing) is one press — the second never presses what arrives under the finger.
14. The browser's text-undo keys (Ctrl/Cmd+Z, Ctrl+Y, Ctrl/Cmd+Shift+Z) do nothing behind a standing card.
15. Escape on Admin → Squadrons' "+ New squadron" closes it, asking at two boxes, as its sibling forms do.
16. "Calendar…" asked for again moves the Calendar to the month asked for, its forms kept.

## The promise — his rulings (open each full row: `grep -h '^| D3413 |' .claude/decisions-full/*.md`, the shell)
Read `.claude/rules/decisions/people-accounts.md` (the "Discard what you typed?" lines) and the full rows of **D3349,
D3613, D3413, D3436, D3442, D3446, D3492, D2825, D2594, D2627, D1626, D2176, D642, D641** (note the READING, OPEN marks
on D2176, D3413 and D642: those three are readings waiting for him — not findings). In short — the rows win: a form with
two or more boxes filled or changed is never lost silently at any door, ✕, Escape or tap outside; fewer close quietly;
only "Not saved" refuses (D2594); Keep editing changes nothing; Discard closes only what the step closes; nothing writes
OIL (earned leave, never pay — D25) or into the wrong squadron.

## Your task — use this wording
> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
> qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
> actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
> where the visible sign and the working gesture should exist in the production app. Then rank concrete failure
> scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the
> least-shared or most specialised surface.

Most important first:
1. **Does any fix open a new way to lose typed work silently, or write into the wrong squadron, man or OIL record?**
   Above all: item 13's double-tap eater swallowing a real, deliberate press (a second control, another card, a key);
   item 14's key block outliving the card or blocking typing in the card's own form after Keep editing; item 2's kept
   draft crediting men who were un-picked; item 7's ask leaving the war half switched; item 10 closing a form the person
   kept; item 16 moving the month when it should not, or losing a form at the move.
2. **Does each fix do what it claims, at every road** (mouse, touch, keys; desktop and phone; each door)?
3. **Does any door now ask where his rule says it must not** (one box, Cancel, Save, a self-saving box, a search box,
   "Done")?
4. **The tests:** does each new test fail before the fix and pass after for the right reason (its premise asserted
   before the press)? Was any older test loosened or re-pointed without its ruling named?

## Rules for findings
- This app's whole stored world is DEMO DATA, cleared before the database step. **Do not report a problem whose harm
  exists only in data already stored when the code is already correct going forward.** If new data would be hurt, it is
  a real finding.
- A finding counts only with the exact place (file and line), a concrete failure (what a person would see or lose), its
  cause, and **exact, step-by-step fix instructions**. State each finding the moment it is confirmed.
- Give **explicit negatives**: "I checked X and found nothing".
- Run a test before claiming it fails or passes, if your sandbox can (`npx vitest run <file> --maxWorkers=2` from
  `raptor-port/`, one file; never the whole suite or a build). If you cannot, name the exact input and the host runs it.
- Close with a short tidiness note — three questions of the changed lines — filed, not fixed; never about `src/engine/`.
- Write your report to the file named in your task line, and give the same as your final reply. Its head: you read an
  exported copy of `73697db78`, blind.
