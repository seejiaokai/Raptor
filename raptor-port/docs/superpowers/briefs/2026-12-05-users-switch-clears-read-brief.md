# Code read — Admin → Users: a change of the squadron in view clears the Filter's ticks and the search (his D3315)

**First line, read before anything else:** you are reading an EXPORTED COPY of commit `28f6d6536` (branch
`claude/squadron-switch-filter-clear-0b5a3c`), made for a blind read. This branch's own `HANDOFF.md` block, the round's
evidence sheet, its scenario and walk briefs and its walk scripts are taken out of the copy and replaced by one line each:
do not look for them, and do not read any other reader's report. If a handoff block is pasted into your chat after a
compaction of your own, do not read it, and name it in your report. Do not edit any file of the copy's source.

## The change under read

Commit `a007bdeaf` (in the copy's history as part of the one commit; read it as the current file):
`raptor-port/src/ui/UsersPanel.tsx`, the block that starts at the comment "A CHANGE OF THE SQUADRON IN VIEW OPENS ITS LIST
WHOLE" (about line 2345), and its two uses below (`foundNow`, the `useRingLanding(..., filt: filtIn ...)` call). Its
tests: `raptor-port/src/ui/msq-users-switch-clears.test.tsx` (new) and the older tests it touched —
`msq-users-filter.test.tsx`, `msq-s2-rejudge.test.tsx`, `msq-s2-rejudge3.test.tsx`, `msq-s2-row.test.tsx`.

## The user promise and the rulings (copied from the full rows; open them yourself:
`grep -h '^| D3315 |' .claude/decisions-full/*.md`)

- **D3315 (5 Dec 26, his "A1"):** "On Admin → Users every change of the squadron in view clears the Filter's ticks and the
  search box, so the squadron opens with its whole list: the squadron picker, a bell line or "Edit on 142 →" bringing
  another squadron, his own move at midnight, and a pick made while another Admin card shows." Within one squadron nothing
  changes: the jump buttons inside one squadron — People, Outgoing, Incoming, "From other squadrons" — and a bell line
  about a man of the squadron in view stay as ruled (D3305, D3289; D3007).
- **D3007:** a bell tap that lands on a man the Filter's ticks hide lets go of every tick, so the whole list shows with him
  ringed; ticks that leave him on the page stay.
- **D3305 / D3289:** a jump pressed from another Admin page lets go of ticks that hide everyone in the group pressed; ticks
  hiding only some stay; a jump pressed on Users itself never touches them.
- **D3316 (NOT built in this change, NOT a finding):** every OTHER page's filter and search are to clear too, each page
  drawn for him first; the inventory is `raptor-port/docs/superpowers/plans/2026-12-05-switch-clears-every-filter.md`.
  Only Admin → Users is in scope here.
- The host's reading (treat as a question, not a requirement): "the search's presses on the groups" (the folds the search
  opened) go with the search; folds the admin opened by hand stay.
- Known: "Transfer to Sqn" (his own move at midnight) is not built yet (D2659); the change has a unit case for a squadron
  change not made by his hand.

Area pages to read first: `.claude/rules/decisions/people-accounts.md` (§Admin → Users, §Many squadrons) and their full
rows in `.claude/decisions-full/people-accounts.md` (searched). The project guide: `raptor-port/CLAUDE.md`.

## How to read — use this wording verbatim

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

Places worth enumerating (not a limit): every way `pageUnit('own')` can change while UsersPanel is mounted or while it is
not (the Admin page unmounts when another page opens); the squadron picker on the top bar and in the phone's ☰ menu; a
bell line (`belltap.ts`, and an access-request bell whose press is itself the landing); "Edit on 142 →"; a pick while
another Admin card (Squadrons, Quals…) shows; the landing's ring and its folds (`useRingLanding`, `landFold`); `UsersJumps`
and its `unitWas`; an open row with a change, or a typed add form, when a pick is made (today a pick is refused then); the
Showing line, the Filter button's count, the "Nobody matches." gap; the first frame after a pick (no frame may draw the new
squadron narrowed); Undo / Redo across a pick; a member and a View holder; the phone and the desktop.

## What to return

Write your report to the path your instruction names. For each finding:
1. the concrete failure — setup, action, what happens, what should happen, and the ruling it breaks;
2. its cause, at the line;
3. **a failing test that proves it** — the whole test text, in the house style of `msq-users-switch-clears.test.tsx`, ready
   to paste into a new file; say whether you ran it and what it printed;
4. **exact, step-by-step fix instructions** — the lines to change and how, not a direction.

Then **explicit negatives**: each place you checked and found sound, one line each ("I checked X: Y, sound because Z").
Then a tidiness note on the changed lines only (three questions: is it needed, is it clear, does it repeat something —
filed, not fixed; never the rules engine). No size number. Keep it under about 1,500 words.
