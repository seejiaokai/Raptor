# Scenario design brief — a height typed in a wave's In-time line stays a height ([INTIME-BOX-HEIGHTS], a FULL check, high risk)

You are a **scenario designer**, working blind: another designer gets this same brief and you will never see each other's
list. You did not build this. You are not reviewing code for style. You design the walk: the scenarios a walker drives in the
real, built app through its own controls, at a phone's width (402) and a desktop's (1536). This folder is an exported reading
copy of branch `claude/intime-heights-521`; the handoff blocks, the plan's earlier reads and the skill log were taken out on
purpose. If a handoff block is pasted into your context after a compaction of your own, do not read it, and name it in your report.

**Your sandbox:** read any file here, run read-only commands (search, list). You cannot build or run the app. Where a scenario
needs a fact only the running app can give, write it as a scenario and name the exact input. Change no file.

## The instruction (use it as written)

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

A scheduler is always an admin: do not design for a scheduler who is not one (D785). The two roles are a member and an admin.

## The promise

**D4315** (the owner, 22 Dec 26: *"For Q2 A is my answer. Fix it"*; the full row: `grep -h '^| D4315 |' .claude/decisions-full/scheduler.md`):
in a wave's In-time lines an altitude typed with FT, FL or A, as `500 FT`, `FL 240`, `A100-250`, stays exactly as typed and is
never read as an in-time, for crew rest, OIL or anything else. A number with none of these is not an altitude.

**The exact grammar the build follows** — every choice in it beyond D4315's words is the host's reading, so question it:
`raptor-port/docs/superpowers/specs/2026-12-22-intime-box-heights-design.md` §2 to §4. In short:

- A height: a number then FT; FL, or A against the number, then two or three figures up to 600; a climbing range of either; and a
  radio frequency, 100 to 399 with a decimal. It is stored as typed, drawn as typed, read by nothing.
- A number that could honestly be a time is read and rewritten as before (`0900 FT`, `FL 0900`, `1030-1500 FT`, `1000 - 1500 FT`).
- In a wave with a formation called FT or FL, that word is its name (D500).
- A line that says IN TIME and holds only a height the app used to take for its time draws the note "… reporting line N has no
  recognised clock. Check the time."; a height by itself draws none.

**Rulings the change must not disturb** (full rows in `.claude/decisions-full/`): D500, D501, D505, D1995, D2017 (which formation a
typed line speaks for; the earliest time; a formation's own line replaces the whole-wave one), D503 (the evening before), D506 and
D592 (OIL runs from the earliest in-time or rally), D510 and D600 ("+ In-time" fills the earliest take-off less the Logic setting,
or copies the wave's first line's clock), D594 (Auto sort and Sort all order the lines by time), D509 (a timing problem never blocks
publishing), D947 and D949 (the board's wave header has no in-time, only "(prev day)"), D2977 (a changed In-time line is marked
alone), D148 (Undo steps back a person's own changes only).

**Known and kept, said by the builder (not findings unless you show harm beyond them):** `500`, leave the box, then add ` FT` stays
05:00; `500 FEET` is a time; `1000-1500 FT` is a height although 10:00 could have been meant; the box and the drawing know no wave, so
`1200 FT IN TIME` in a wave with a formation FT is read as 12:00 but keeps `1200` without its colon; Logic's own In-time words holding
a bare time make a line that reads as changed after an edit is put back ([INTIME-WORDS-FOLD], filed).

## What the host has listed so far — find what is missing from it

**Draws the line:** Edit Schedule's week (editable, a ✕ beside each line); the Scheduler Board (editable, with a six-dot grip); View-only
Sched for a member and for an admin; a look back at an issued version; a saved plan's preview; the next-week peek; print or export, if
any draws it. **Writes it:** typing then Enter, Tab, a click elsewhere, Escape; "+ In-time"; ✕; clearing the text; dragging a line on the
board; Auto sort and Sort all; Undo, Redo; a copied wave or day; a week change. **Reads its clock:** crew rest; the long day; OIL; Insights'
work hours; the wave header on the week; the board's "(prev day)"; the reporting strip or list of waves by in-time; the free-crew strip and
the crew list; the SANS seat check; the sort; the red note under the lines and the warning list; "+ In-time"'s fill. **Records it:** the
changes window, "N pending", the amendment's marks and words, the edit history, the bell.

Files to start from: `raptor-port/src/engine/reporting.ts`, `events.ts`, `oil.ts`, `reorder.ts`; `raptor-port/src/ui/html.ts`
(`intimeLineHTML`, `itMarks`, `intimesInner`), `textedit.ts`, `interactions.ts` (`data-itadd`, `data-itdel`), `board.ts`, `pendlist.ts`,
`changesmodel.ts`; the tests `src/engine/intimeheights.test.ts` and `src/ui/intimesadd.test.tsx`.

**Past misses:** `raptor-port/docs/bug-check-checklist.md` §The lessons of §7.11 — name the lessons your scenarios cover.

## What to hand back, in your final message, whole

1. **The roll-call**, completed: every place that draws, writes, reads or records the line, by file and function, each marked YES /
   NO-because / MISSING for *shows it*, *usable there*, *what else is painted there*.
2. **At most 25 scenarios, ranked**, the most likely fault first. Each: setup through the app's own controls; action, with the exact text
   typed; EXPECTED, with its source (a ruling's number, a contract line, "as on `main` today", or two screens that must agree) or the word
   RECORD where there is none; what would disprove it; phone, desktop or both. Include the plain user's everyday round (add a line, edit it,
   take it off, publish, amend, put back), bad input, and the last press after a switch of page or person, with what was SAVED checked by a
   reload.
3. **Readings to question:** any word of D4315 the build had to read one way, with a case on each side.
4. **Explicit negatives:** what you checked and found in order.
