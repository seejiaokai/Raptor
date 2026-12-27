# A blind code read — the guard rail's "no refusals" change (his D2825): what is MISSING

You are one of three independent readers. You are blind: you have not seen, and must not look for, any walk report,
builder report, scenario list or other reader's report. This reading copy is an exported snapshot of one commit; the
branch's handoff notes (`HANDOFF.md`), this round's builder briefs and reports (`raptor-port/docs/superpowers/briefs/*msq-s1-kr*`)
and this round's evidence folder (`raptor-port/docs/handpass/2026-12-06-msq-s1-kr/`) were each replaced by one line saying
so — do not look for them elsewhere. If your session is ever compacted and a handoff block is pasted back into it, do not
read it, and name that in your report.

Read ONLY inside this copy (`D:/rr/a300-read`). Do not open any other folder.

## What changed, and where

- The change under read: the diff from commit 85cd421ee to f3fd5255c, limited to `raptor-port/src`, saved for you as
  `kr.patch` at the copy's root (the copy has no history — read `kr.patch`, and the files themselves as they now stand).
  Two steps: "KR-3" (the squadron pick and the member/admin view switch stop refusing for open work) and "KR-4" (the
  bell's doors, the page door, the OIL list's card, Undo and Redo stop refusing; a list of doors that did not refuse is
  removed; every door now refuses only for "Not saved").
- The plan it was built from: `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §0–§5, §13, §14
  (§13 lists the planner's readings — none is the owner's rule; treat each as a question, not a requirement).
- The rulings: the People & accounts page `.claude/rules/decisions/people-accounts.md` (the guard rail's lines), and the
  full rows in `.claude/decisions-full/*.md` — search them with grep for `^| D2825 |`, `D2594`, `D2627`, `D2838`,
  `D2836`, `D2837`, `D2621`, `D2593`, `D2596`, `D2597`, `D2827`, `D2630`, `D2403`, `D2592`, `D2742`, `D2835`, `D2900`.
- The project guide `raptor-port/CLAUDE.md` (the architecture rules: the mutation funnel, the persistence funnel).

## The promise (copied from the full row of D2825, 27 Nov 26)

"The guard rail refuses nothing for an open window or work not saved: a pick of another squadron, the switch to or from
the member view, a bell line or a button bringing another squadron, and an Undo that changes the squadron go through;
what is open closes and anything half-typed is dropped, with no note — as within one squadron (D2821). Still standing:
'Not saved' (a change he pressed Save on that has not saved) stops them until Retry (D2594); the Tracker still asks about
unsaved chart edits; show-only windows close as before (D2596, D2597); Logic's and Quals' edit modes end."
D2838 (open its row): a box that saves itself when he clicks away (a plan's name, a calendar note, a template's time) keeps
what he typed at a squadron switch, saved into ITS OWN squadron first; if that save fails, the switch is stopped.

Two open readings on D2825 (6 Dec 26, not asked — rule each supported / contradicted / the owner's to decide, never a
requirement): (1) at an Undo or Redo that goes through and closes open work, the Undo's own "Undid: …" bubble still shows;
(2) a bell line or page door whose landing is stopped after the closing (a save the closing started fails) leaves him on
the page and squadron he was on, the windows closed. Any other reading you find the code making of a ruled word — name it.

## The job

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or
most specialised surface.

Hunt in particular for:
- a door (any press that changes squadron or view: the squadron picker in the top bar and the phone's ☰ menu, "Edit on
  142 →" in Admin → Users, the name badge and ☰'s view switch, a bell line, the lit bell, the bell's OIL tap, the SANS
  reminder, a holiday's bell line, the page door into his own squadron, the OIL list's card, Undo and Redo) that still
  refuses for open work, or that closes nothing, or closes the wrong thing, or closes the window it has just opened;
- typed work landing in the WRONG squadron (a box that saves on leaving saving after the squadron changed);
- an order step skipped at some door ("Not saved" checked first, before anything closes; a save in flight waited for;
  the Tracker's question asked before anything closes; the closing finished before the entry);
- a door that strands him (a dead screen, a question with no way out, a window left that nothing can close, focus left in
  a vanished box, a wait that never ends);
- a note that lies (a "Blocked:" note shown when nothing was blocked, or naming the wrong action; a note that should show
  and does not, under "Not saved");
- each state × event order for anything with a lifetime (a door's wait, a standing Tracker question, a second press while
  a door waits).

Give, for EVERY finding: the concrete failure a person would see (setup, presses, what he sees), its cause (file and
lines), and exact, step-by-step fix instructions — not a direction. Give **explicit negatives** too: "I checked X and found
nothing". State each finding in your output the moment you have confirmed it, so a stopped run keeps what it found.

**Proof:** where you can run a unit test (`cd raptor-port && npx vitest run <file>`), write a failing test that shows the
fault in a NEW file in your own scratch folder outside `raptor-port/src` and name it — never a file under the app's source
you leave behind. If you cannot run anything, name the exact input you would run, and the host runs it.

**A tidiness note** at the end (filed, not fixed): three questions of the changed lines only — is anything duplicated that
one helper would hold; is anything left that nothing now reads; is any name or comment now untrue — no size numbers,
never the rules engine (`src/engine/`).

## What is NOT a finding (do not report these)

- This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
  **Do not report a problem whose harm exists only in data already stored when the code is already correct going
  forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
  NEW data, report it: that is a real finding and this exclusion does not touch it.
- A road that needs code typed into the browser's developer tools to reach it.
- "Discard what you typed?" — the question for a form with two or more boxes filled is a later step, not built; a form
  with two or more boxes dropped silently is not a finding here.
- Work planned for the later steps KR-5 and KR-6 (plan §11): removing what nothing reads any more (`dirty`, `holds`,
  `rowRefuses`, the leads, `ROW_NAMES`, `calendarOver`, `usersOutOfSight`, …), and "Edit chart layout" closing at the
  member-view switch on his own squadron.
- Undo/Redo "row 21" (the Undo of "+ New squadron") not waiting for a save, not asking the Tracker's question and not
  waiting after the closing — a known limit the plan files for later (§14 risk 7).

## Your report

Head: who you are, that you read the exported copy `D:/rr/a300-read` of commit f3fd5255c, blind. Then the findings,
ranked; then the explicit negatives; then the readings ruled; then the tidiness note.
