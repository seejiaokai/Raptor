# Code read — D672's row on the Leave War (chat 375, 12 Dec 26)

You read the finished code of one change, blind: you have seen no walk report and no other reader's report, and you
must not look for them. If a handoff block was pasted into your context after a compaction, do not read it, and say so
in your report. Read-only: change no file in the copy. Any proof test you write goes in your own scratch folder, never
under the app's source.

## The change under review

Commit `5edc2a912` on `claude/msq-s1-guard-340` (its parent `985ba66d1`): an Undo or a Redo of a Leave War step now
brings the changed man's ROW into view, up or down, when it is out of view — before, only the day's column was brought
into view sideways. Files: `raptor-port/src/state/undo-wire.ts` (`lwPersonOf`, and `snapView` passing `row` to the war's
`focusDay`), `raptor-port/src/leavewar/state/store.ts` (`focusDay`'s `row`, `takeFocusRow`),
`raptor-port/src/leavewar/ui/cellring.ts` (`stopRowLook`, `rowBand`, `bringRowIntoView`),
`raptor-port/src/leavewar/ui/Matrix.tsx` (the focus effect, `jumpTo`, the hidden-grid kept jump), tests
`raptor-port/src/state/undo-wire.test.ts` and `raptor-port/e2e/leavewar.spec.ts` ("Undo and Redo bring the changed man’s
row into view…"). See them with `git show 5edc2a912` and read the files whole around each change, with their callers.

## The promise, and the rulings it comes from

- **D672** (his words, 8 Oct 26, the full row): *"…if it's already in view, undo/redo don't need to snap to view. Unless
  it's outside the screen view then it's ok to snap into view."* The rule: everywhere in the app, Undo and Redo leave the
  screen where it is when what they change is already in view; the screen moves to the change only when it is out of
  view. Readings told to him with it: (6) "in view" for a row means wholly on screen, clear of the app's top bar; (7) the
  changed row or day is still outlined as before; (8) an Undo that changes something on ANOTHER page still takes him to
  that page.
- **D670** (the Leave War's Undo, the day's column): readings (1) "in view" means the day's column wholly between the
  frozen name columns and the grid's right edge; (2) it holds for everything Undo and Redo land on the war — a bid, an
  OIL award, an event or a holiday, a Required figure, a day's class; (3) the grid's other jumps unchanged; (4) an Undo
  pressed on another page that brings him to the Leave War follows the same rule once the page is up.
- Left as they are, the host's reading of the code before this change: the day clock's ask (D1266) moves the mark, never
  the view; with Balances or Approvals in front of the grid, an Undo pressed on the war moves nothing (the Balances
  builder's 4); the war left from Balances reopens on Balances ([LW-RETURN-KEEPS-SEARCH], D3610).

**Targets, each to be ruled supported / contradicted / the owner's to decide — never part of the promise:**
(a) the build keeps the row clear of the grid's pinned date row as well as the top bar (the host's reading of D672 (6));
(b) a row in a folded group, or a SANS man with SANS off the war, is not drawn and nothing moves (the host's reading —
the two scenario designers disagreed: one would unfold); (c) with Approvals or Balances in front, the row ask is dropped,
never replayed later (the host's reading); (d) for a step touching several men (a group leave), the first man named is
the one brought into view (the host's reading); (e) what else the code makes "in view" cover — the slim Approvals bar,
the passing note at the foot, the manning bubble, an open window — say what it does with each.

## How to read — use this wording as your instruction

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

- A claim is a finding only with a concrete failure (setup, action, what the person sees), its cause, and **exact,
  step-by-step fix instructions**. State each finding in your output the moment you have confirmed it.
- Give **explicit negatives**: for every area you checked and found nothing, say "I checked X and found nothing".
- Every kind of war step Undo can take back (`lw.*` command types in `src/leavewar/state/store.ts`, and the war-approved
  inputs): which man does `lwPersonOf` name, and is it the man whose change the person would look for? Every page Undo
  can be pressed on: does the row ask arrive and land? Every order: Undo then Redo, several fast, leaving and coming back,
  a reload, a war switched, a squadron switched, the grid hidden then shown.
- If you cannot run something, name the exact input you would run; the host will run it.
- End with a tidiness note: three questions of the changed lines (is anything duplicated, is any name misleading, is
  anything left that does nothing) — filed, not fixed.
