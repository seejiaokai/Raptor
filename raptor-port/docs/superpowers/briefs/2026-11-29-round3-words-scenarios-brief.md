# Round 3's sentences — scenario design brief (chat 213, 29 Nov 26)

SCENARIO DESIGN — blind, read-only. You are one of two designers; you will not see the other's list. Do not read
HANDOFF.md (its chat blocks hold the builder's own walk notes), any evidence sheet under raptor-port/docs/handpass/, or
any file under raptor-port/docs/superpowers/briefs/ dated 2026-11-29. If a handoff block is pasted into your context
after a compaction, do not read it, and name that in your report. Change no file in the repo.

Your job is to hunt for what is MISSING — the cases the builder did not think to test — not to review the code. You are
designing the walk of the running app (a person pressing real controls in the built app, on a phone and a desktop) and
the break tests beside it.

## The repo and the change
The repo: the folder you are given, branch `claude/round3-words-212`, commit ff06c01e0. The change is the code commits
on top of `main` (`git diff origin/main...HEAD -- raptor-port/src`, or `git diff 4eb383b9d ff06c01e0 -- raptor-port/src`
where origin/main is missing). The owner is not technical; the app is a squadron's flying schedule (Scheduler Board,
Edit Schedule's week, the Inputs pages, the Logic page, the Leave War with its OIL cards). OIL is time off banked, never
pay. The change rewords sentences that were untrue — warning names, notes after hiding a warning, hover text, refusal
pop-ups, an OIL source line, a Logic page line. Words only, but every word must be TRUE wherever a person meets it, and
said by the right line to the right person.

## The owner's rulings it builds (copied from the full rows; the full row: `grep -h '^| D2946 |' .claude/decisions-full/*.md`)
- **F1 (D2856, D2802):** the OIL Earn window's hint for an item whose OIL answer is No reads "The OIL answer for this …
  is No, so by default nobody behind it earns. …" — it names nobody (the app keeps no record of who answered; an admin
  may answer on the day's OIL list). Unanswered keeps "The OIL question for this … has not been answered yet, …".
- **F2/F7, replaced by D2940 and D2941:** the Leave War OIL card's "Where it came from" line is one short sentence naming
  the source: "Worked out by the app from the published schedule.", "Worked out by the app from an accepted duty
  input.", "Awarded by hand by an admin." A hand award now shows the row too (before, only the app's own did).
- **F3 (D2856, D2855):** the input window's foot, for someone who may not change a one-man input: "Only Ace, Ranger (who
  filed it) or an admin can change this." — naming the filer only while he may change it (the members' switch on, a
  kind he may file for others), otherwise "Only Ace or an admin can change this." (Ace = the man the input is for,
  Ranger = the member who filed it for him.)
- **D2944:** the three refusal pop-ups for a one-man input take F3's line: "Only Ace, Ranger (who filed it) or an admin
  can change this." for a change or a move (dragging a chip to another day), "Only Ace, Ranger (who filed it) or an admin
  can delete this input." for a delete, with the same two forms. Before: "You can only edit your own inputs", "You can
  only delete your own inputs", "Only a scheduler can move someone else's input". An input of several people, or an ALL
  AVAIL placeholder, keeps its own shared sentence ("Only <filer> — who filed it — or an admin can … for everyone").
- **F4 (D2615, D2855):** "overlap" replaces "misses" on the four brief checks — the Legend ("overlap flight brief",
  "overlap sim brief" under the B chip, "overlap flight debrief", "overlap sim debrief" under D), the warnings' short
  headings, the Logic page's check names and its key, a flagged puck's hover. The chips stay B and D.
- **F5 (D2856, D2855 E10) and D2943:** the note shown after the ✕ hides a conflict between two schedule items, or an
  "Overlaps standby" line: "Warning hidden: no flag, not counted. It stays hidden while the same man is on the same two
  items, even if their times change." Every other hidden warning keeps "Warning hidden: no flag, not counted. It returns
  if the warning changes." (approved 14 Oct, D838, D839).
- **F6, replaced by D2942:** the Logic page's line under "An input closes its hours": "On the working copy, an input
  makes the man it is for busy for the hours it covers, from the moment it is filed. It stops once a scheduler rejects
  it, cancels it (CX) or marks it Info only. SANS availability and upchits never make anyone busy."
- **D2946:** the ✕'s hover (before hiding) on a warning kept by its man and two items is his own words: "Hide this
  warning. No flag. It remains hidden when the same man is on 2 items or timing changed. Else it comes back." Every other
  warning keeps "Hide this warning — it flags no puck and is not counted; it comes back if the situation changes".
- Unchanged: a hidden conflict stays hidden while the same man is on the same two items whatever their times, and comes
  back when the man or either item is a different one (D2001); a hidden warning on a published day shows struck as it
  went out (D471); only a scheduler hides or flags again, only on the working copy (D475).

## Open readings — each a target: rule it supported / contradicted / the owner's to decide
- **D2946 (not asked):** "the same man is on 2 items" read as the same two items as when it was hidden (the app's rule);
  the other reading: any two items. Design a case on each side, each marked "the reading's case — shown to him".
- Ask yourself what the code makes each ruled word cover — "a warning kept by its man and two items" (which warnings
  carry two items?), "may change it" (who, under which switches?), "a kind he may file for others" — and list any
  reading nobody listed.

## Area rulings to read
`.claude/rules/decisions/scheduler.md` (the warning words, the round-3 sentences line), `.claude/rules/decisions/oil.md`
(How it shows), `.claude/rules/decisions/inputs.md` (who may change an input), `.claude/rules/decisions/leave-war.md`.
Who may: `raptor-port/src/state/perms.ts` (mayEditInput, filedForOther).

## Not a finding (D56)
This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going
forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
NEW data, report it: that is a real finding and this exclusion does not touch it. Also not a finding: anything about a
scheduler who is not an admin (a scheduler is always an admin here, D785).

## The method (verbatim)
Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or
most specialised surface.

In particular: every OTHER place in the app that still says one of the old sentences, or says the same thing another way
(a second home, a phone layout, a read-only view, View-only Sched, a look at an old version, a bell line, a toast) — name
each with its file and where a person meets it. Roles: an admin, a member who filed for someone else (members' switch on
and off), the man himself, a member who is neither, a guest.

## What to hand back
A numbered list of scenarios, most valuable first, at most 30. Each: **the setup** (which page, which day, which
inputs, which role, switches), **the steps** a person takes (which control), and an **EXPECTED** line naming its source
(a ruling above, "as on main today", or "RECORD exactly what it shows" where no ruling settles it). Mark each phone,
desktop or both. Then a short list: **missing call sites** — places still saying an old or untrue sentence — each with
its file and line. Then explicit negatives ("I checked X and found nothing"). Write the whole report to the file your
prompt names, and state each finding in your output the moment you confirm it.
