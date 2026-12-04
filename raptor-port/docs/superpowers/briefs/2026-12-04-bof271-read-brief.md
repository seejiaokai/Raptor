# Brief — the code read of [BANNER-OLD-FINDS] L1, L5, L8 (chat 271, 4 Dec 26)

You are a fresh, blind CODE READER. Another reader gets this same brief; you are blind to each other — read no file
named `READ-271-*`, no walk report, no evidence sheet. If a handoff block is pasted into you after a compaction of your
own, do not read it and say so in your report. Change no file in the copy you are given.

The copy you read is an exported copy of branch `claude/banner-old-finds-271` at its head (`main` plus this job's
commits). This branch's handoff block, its walk report, its evidence sheet, its scenario and walk briefs and its
questions page were taken out of the copy. The app lives in `raptor-port/`.

## What changed — the promise

Three older faults of the Scheduler's "look" banner and its neighbours (`OUTSTANDING.md` `[BANNER-OLD-FINDS]`). The
"look banner" is the bar shown when a scheduler looks at an issued version (or a saved plan) of one day — on Edit
Schedule's week (each day's column) and on the Scheduler Board (the board's side column, `#sbWarn`). For an issued
version it carries "← Back to live copy" and "Load onto working copy"; when the day has unpublished edits the first
press of Load ARMS it ("Discard N edits & load — confirm" + "Keep editing"), a second press of the confirm loads.

- **L1** (`src/ui/interactions.ts`, `keysBackOnBanner` and the Load / Keep editing handlers): a KEYBOARD press
  (`e.detail === 0`) of Load that arms it puts the keys on "Keep editing" — the design guide's keyboard table
  (`raptor-port/docs/design-practices.md` §2): "A dangerous question: the keyboard starts on the SAFE answer"; a
  keyboard press of Keep editing puts the keys back on Load ("when it closes, the keyboard goes back to the button that
  opened it"); each on the SAME surface pressed — the week stays in the page behind the open board, so the same day's
  banner is drawn twice. A mouse or finger press is left as before. A held Enter must never load.
- **L5** (`src/ui/DraftsModal.tsx`, the plans rename window): the name used to be committed by the name box's blur as a
  press BEGAN, re-wrapping the plan tabs and moving the centred window, so Done (or a tab, ✕) moved from under the
  finger and the press was lost. Now each button's mousedown is prevented (the keys stay in the name box) and each
  button commits the name itself as its press ends, then does its own work. Unchanged: empty / duplicate names refused
  with a toast; Escape drops a half-typed name; one rename is one undo step; a press on the shade still commits (blur).
- **L8** (`src/ui/floatwin.ts`, `useFloatWin`): a window the APP placed (ALL AVAIL, changes) is placed again when the
  board's preview bar changes SIZE (a ResizeObserver on the element `opts.clear()` returns, re-observed when the panel
  replaces it) and when a box holding the bar scrolls (the Live Checks box). Unchanged: a window he dragged keeps his
  place; one only resized keeps his size and left edge, its top the app's (D1523); the phone's bottom panel; D1106's
  8px below the bars.

See the diff: `git log --oneline -6` and `git diff HEAD~4 -- raptor-port/src` in the copy (the job's code commits are
the last ones whose message starts "Chat 271"). Its browser tests: the end of `raptor-port/e2e/lookbanner.spec.ts`.
Rulings to open (shell): `grep -h '^| D1523 |' .claude/decisions-full/*.md`, and D1106, D1646, D3271, D3272, D3228;
`.claude/rules/decisions/scheduler.md`, `.claude/rules/decisions/design.md`.

## Your job — verbatim, the finder wording

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

A claim is a finding only with a concrete failure (setup, action, what goes wrong on screen or in saved data), its
cause (file and line) and its EXACT step-by-step fix. Say what you checked and found nothing in (explicit negatives).
Ask especially: what is missing — a door, an order of presses, a twin path (Undo/Redo, open/close, add/remove), a
redraw that replaces a node the code holds, an observer that outlives its window, a press the new code swallows
(keyboard Space/Enter on the rename window's buttons; a touch on iOS; a disabled button), anything that now commits a
name twice or on the wrong plan.

End with a **tidiness note** (filed, not fixed — never the rules engine): three questions of the changed lines — is
anything repeated that one place could hold, is anything named or commented so the next reader is misled, is anything
left that nothing uses. No size number.

## Write your report

Write it whole to the file the host's prompt names, and end your answer with that path.
