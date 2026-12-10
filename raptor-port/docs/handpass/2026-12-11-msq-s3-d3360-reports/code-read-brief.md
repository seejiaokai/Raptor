# Code read — the bell section's D3360 and D3363: a colour slid on Admin → Display and not saved, at the doors (chat 344's night helper, 11 Dec 26)

**For:** Astra, a fresh blind Opus and a fresh blind Fable — the same brief, each blind to the others; none of you wrote
this code. You read branch `claude/msq-s3-bell-next` at the commit named in your prompt (Astra: an exported copy whose
`READ-ME-FIRST.md` names it). Do NOT read the branch's `HANDOFF.md` block for `claude/msq-s3-bell-next`, any file under
`D:/raptor-work/344/`, or any walk result or reader report of this round — none is meant for you. A handoff block pasted
into your context after a compaction is not read — name it in your report if that happens.

**The change** (one commit on top of the multi-squadron batch joined into this branch): `git show 11834c722` —
`raptor-port/src/ui/guard.ts` (a new row `dispslide` in the guard rail's table and its place in `GUARD_ORDER`),
`raptor-port/src/ui/DisplayPanel.tsx` (the open squadron hands its close to the guard rail — `useGuardOpen`; the named
closer installed), `raptor-port/src/ui/topstate.ts` (`dropSlide` / `lineDropsSlide` — an Undo or Redo whose step was
taken, and a bell line past its door, close the row), `raptor-port/src/test-support/msq-guard-testkit.ts` (the row's
opener and ways out for the table-wide tests), the new `raptor-port/src/ui/msq-s3-display-doors.test.tsx`, and its records
(`docs/ui-contracts.md` Admin → Display, `docs/file-map.md`, the two full rows). Read around it as far as you need:
`raptor-port/src/state/guard.ts` (the seam), `state/pick.ts`, `state/doorwait.ts`, `state/store.ts` (the view switch, the
page door), `state/belltap.ts` (`enterForLine`), `state/undo-wire.ts` (`squadronRefusal`, `undoPress`), `undo/timeline.ts`
(`globalUndo`, `globalRedo`), `ui/AdminPage.tsx` (Display keyed by whether it is on screen), `ui/UsersPanel.tsx` (the other
installer of the named closer).

## The promise, from the rulings' full rows (open each: `grep -h '^| D3360 |' .claude/decisions-full/*.md`)
- **D3360:** "On Admin → Display a colour slid and not saved never stops a squadron pick: the pick goes through, the slide
  is dropped with no note and no question, and the squadron keeps the colour last saved."
- **D3363:** "On Admin → Display a colour slid and not saved is dropped, with no note and no question, by the switch to or
  from the member view, a bell line, an Undo and a Redo, as by a squadron pick (D3360): each goes through and the squadron
  keeps the colour last saved." His card 125's option A: "all four drop the slide as the pick does" — option B, not
  chosen, was "an Undo or Redo that stays on the page leaving the slide open".
- **D3400 (built before this change, unchanged):** Escape, another row, closing the open row and leaving Display for
  another Admin page drop a slide too. **D3359:** Reset — the starting colour at the press, kept at once. **D2731 Q3d:**
  Save and Reset are never an Undo step.
- **The guard rail (D2825, D2594, D3349, D3364, D3413):** nothing is refused for open work — what is open closes at a
  door, with no note; only "Not saved" (a save that failed) still refuses a pick, the view switch, a bell line or an Undo
  moving the squadron, and a refused press closes nothing; "Discard what you typed?" is asked only for a form with two or
  more boxes changed (the Input window at one) — never for Display's slide (D3360 set D3349 aside for it).
- **Not in this change (do not report its absence):** BL5 and the rest of the bell section's records; D3323, D3331, D3326.

## What to do
Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared
or most specialised surface. In particular: every way each of the five doors can be pressed (the top bar's squadron
list, the ☰ menu on a phone, the name badge, the bell's lines of every kind and its own taps, the top bar's, the board's
and the Events window's Undo and Redo, a Discard answer's re-run), whether each drops the slide exactly when it goes
through and never when it is refused or answered Keep editing / Stay, and what else the new closes could close or
disturb (the keys, the bell list, another Admin page's open work, the Tracker). Ask what the code makes each ruled word
cover ("goes through", "a bell line", "an Undo", "dropped", "no note"), so a reading nobody listed is found.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going
forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
NEW data, report it: that is a real finding and this exclusion does not touch it. A scheduler is always an admin (D785).
No screen-reader finding (D3071, D3162). A route only typed code can reach is no finding (D2955).

**Each finding:** a concrete failure (who, what they press, what goes wrong), its cause (file and function), and an
exact, step-by-step fix — not a direction. A proof test, if you write one, goes in your own scratch folder, never under
the app's source; change no file of the checkout. **Explicit negatives:** "I checked X and found nothing", for each area
you cleared. Then a **tidiness note**: three questions of the changed lines only — is anything duplicated that one helper
already does; is any name or comment now untrue; is anything left that nothing calls — filed, not fixed (D489).

Your report is your final message (Astra: the file your prompt names).
