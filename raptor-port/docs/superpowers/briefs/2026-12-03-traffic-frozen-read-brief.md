# [TRAFFIC-FROZEN] — the code readers' brief (the same words for every code reader, 3 Dec 26, chat 240)

**You read an exported copy of commit 3289fc22e of branch `claude/traffic-frozen-239`** (this folder). This round's
handoff block and the walk's scenario files are taken out and replaced by one line each — do not look for them. If a
handoff block is pasted into your chat after a compaction, do not read it, and say so in your report. You see no other
reader's report and no walk's results. Read-only: change no file.

## The user promise and the rulings

- **D3141 (his ruling, 3 Dec 26, full row in `.claude/decisions-full/scheduler.md`):** "On a published day the Traffic
  window opened from the issued schedule shows the traffic as issued, read only, never the working copy's unpublished
  lines." **The agent's reading, told to him (a reading — rule it supported / contradicted / the owner's to decide):**
  the same holds for every frozen view whose window reads the live day — Edit Schedule's and the Scheduler Board's look
  at an older version, read only there too, even for an admin.
- **D1647:** on View-only Sched the Traffic window is the plain read-only list for everyone, an admin included.
- **D3014, narrowing D2976:** a changed Traffic is marked on every page that shows the day; in a look back the Scheduler
  Board shows the word "Traffic", marked — a word, not a button.
- **D1645:** the top bar stays pressable over the Traffic window; Undo and Redo work with it open.
- Engine rules AM5, AM24 (`raptor-port/docs/engine-rules.md`): changes stay out of sight until the next amendment.

**Open readings — each a target, to be ruled supported / contradicted / the owner's to decide, never part of the
promise:** (1) the saved-plan look on Edit Schedule (and View-only, if it offers one) counted as a frozen face, read
only (the builder's reading); (2) Edit Schedule's look at an older version opening a read-only list of that version
(built) against D3014's words "a look back showing the word, not a button" (an open question to him); (3) what the open
window should do when the version it shows changes or vanishes under it (another tab, Undo of a publish, an unpublish) —
not ruled. Also: what does the code make each ruled word in the promise cover — "the issued schedule", "a look back",
"read only" — so a reading nobody listed is found.

## The change

`git -C . log` has one commit; the change against `main` is in `raptor-port/src/ui/`: `html.ts` (the Traffic button
gains `data-airver` on a frozen face, under `PV`), `interactions.ts` (passes it), `pops.ts` (`setAirKey(k, ver)`,
`AIRVER`, `airWaves` reading the version through `engine/publish.ts daySnapOf`), `Modals.tsx` (`airGo` reads
`airWaves`; `airEditable` false with a version), and the test `frozen-traffic.test.tsx`. Read those files whole around
the change, and `engine/publish.ts daySnapOf`, `ui/board.ts` (its Traffic drawer), and every caller of the day builder.

## What you are asked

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

Ask in particular: every face that draws a Traffic button — does each frozen one carry its version, and does each live
one carry none (View-only's working draft is a preview too: what version does it pass, and what does `daySnapOf` return
for it)? Every write route of the window — typing, blur, ✕, Add row, Done, Undo / Redo with it open — is each refused
with a version? `reKeyAir` and the id-matching in `airGo`: with a version, can the window re-key onto the live day's
wave? What does the changed path no longer run? Every state × every event while the window is open (a publish, an
undo, an unpublish, a week or page change, a sign-out, another tab's save). The other windows a frozen face opens
(ALL AVAIL, day details, an input's window, stores, a warning) — do any read the live day or offer a write?

**For each finding:** the concrete failure (setup, action, what is seen), its cause in the code, and **exact,
step-by-step fix instructions** — not a direction. A claim is a finding only with all three (D489). **Give explicit
negatives:** "I checked X and found nothing", for each area you covered. You cannot run the app; where a finding needs a
run to prove, name the exact steps or the unit test you would write, and the host runs it.

**A tidiness note** at the end, filed not fixed: of the changed lines only — is anything duplicated that one helper
should hold, is a name misleading, is a comment untrue?

Write your whole report to the file your prompt names.
