# G1-4 — "Discard what you typed?" at Undo and Redo, asked in the Undo's own hook: the builder's report (chat 323, 8 Dec 26)

Built by a fresh Opus 5.5 builder on `claude/msq-s1-guard-6ae5e1`, in D:/raptor-work/chats/guard-323, from `3ad135a14`,
to the G1-4 brief (its layers winning from the foot up), the second Fable check's S1–S13 and F1–F10
(`2026-12-08-msq-guard-g1-4b-brief-fable-check.md`) and Revision 4's six coordinator decisions, plus the coordinator's
mid-build fact about the Events window. Five parts, committed in order: (a) the hook, the answer, the marks; (b) the
in-place cases; (c) the Leave War's panel and the Events window; (d) the re-points' browser file and this report; (e) the
Users rows and Give access, once the coordinator granted `ui/UsersPanel.tsx` for this case alone.

## Status

**READY — every case of the brief built, red first, and green; open items below.** Part (d) stopped on the Users rows'
in-place case (`ui/UsersPanel.tsx` was read only); the coordinator then granted that file for it, and part (e) builds it as
the second check's F4/F8 word it: a man's whole or archived row, and Give access, ask at an Undo or Redo exactly where
their own page's judge — asked over the rows as the step would leave them — says the step closes them. F9's browser
cases 1 and 2 are built on Hex's row (the demo's man with a sign-in on 142; Bandit, the drawing's man, is made only by
the tests' own "Add a person").

## What it does now, in plain words

- With something typed in a form, pressing the top bar's Undo or Redo where that step would throw the form away now asks
  first: the same "Discard what you typed?" card the doors ask, hung from the Undo (or Redo) button.
- **Keep editing:** nothing happens. The step is not taken, nothing is said, the step is not marked blocked, the caret
  goes back to the box, and the next press of Undo offers the same step (and asks again).
- **Discard:** the step is taken exactly as today's press takes it, its own "Undid: …" bubble said, and the forms the
  step closes close. Every check the Undo makes before it reaches the question is made again, so "Not saved" still stops
  it and a conflict still refuses it.
- The cases that ask: an Undo that takes the squadron in view away (row 21: "+ New squadron" undone with 151 in view —
  everything open is asked about, as a door would); one whose landing takes him back to his own squadron (row 13 — no
  button reaches it today, built as a belt); one that lands on another page of the same squadron; and, without moving,
  where the step removes the very thing a form stands on — the Input window over an input the Undo removes (one change
  is enough, his D3413 141 A), and a squadron's row in Admin → Squadrons over a squadron the Undo removes; and on the
  Leave War, the panel for picked days with two boxes filled, which every applied step drops (his rule, card 154
  part 1). A step made only of mission roles leaves that panel open, so it does not ask.
- And on Admin → Users (part (e)): a man's row, whole or archived, and Give access, wherever the step changes what the
  row was opened on — his sign-in, its name, his role, whether it is on, his Plan and View lines, his home today, his
  callsign, his archived mark, or (for Give access) the request itself or a sign-in made under its name. A step about
  another man leaves the row open and asks nothing; a home moved from tomorrow leaves today's row as it is and asks
  nothing.
- It asks only about the forms that Undo would close (his D3442 reading 9).
- After Discard at the Leave War's panel, nothing more is written: the panel goes the way it goes today, by the step
  itself — its own close would have saved the discarded words to the man's days as a new step (F2).
- The Events window's own Undo (the note after deleting an event) cannot be pressed while the picked-days panel is
  open — the window sits above the note (the coordinator's fact). That is pinned by a test; nothing was changed there.

## Changes

- `state/undo-wire.ts` — the hook (`squadronRefusal`) asks through the seam with one `which` per case (`'all'` for row
  21, `'signout'` for row 13, the step's own changes for the rest) and hands back the unsaid reason where a card stands;
  `undoPress(dir, run, closeForm?)` holds the press's body for the call; `withAnswer` holds the answer for one re-run,
  matched on the step's number and direction, spent where the hook lets its own step through; the landing's page change
  carries the answer (`snapView`); a bare call (a test's or the probe's) re-runs the engine and tells the page. Row 21's
  close carries the answer instead of the old mark.
- `state/guard.ts` — `DiscardMark` is `'undrawn'` alone; `DiscardStep` (the step's changes, whether it restores, whether
  the page moves); `DiscardAsked.after`; `askDiscardAt(…, at)`; `WarSheet.goesAt` and `warSheetGoesAt`.
- `state/store.ts` — `stepPage(p, opts)` carries the answer on its three roads (the page offered, the waited road with
  `{ door: 'page', discard: … }`, the step's own); comments that named the old mark rewritten.
- `ui/guard.ts` — the asker takes the step shape: the page's forms where the page moves; the Leave War's panel only
  where its sheet says it goes at a restore and the step restores (never in `after`); the forms that close where their
  record is removed (`inputedit`, `inputdlg`, `sqnmove`, `placeedit`, `giveaccess`), read from the last change of each
  record in the step (F5), ids compared directly or through the local id; it hangs the card from the control of an
  earlier ask where that is still on the page (F10).
- `ui/topstate.ts` — the Undo and Redo bodies named once and handed to `undoPress`. Reading 10 is not built: no closer is
  handed; the comment there says the one change that builds it.
- `leavewar/ui/Sheet.tsx`, `SelectSheet.tsx` — the one granted prop, `goesAt="restore"`; `sheetcount.ts` comment.
- `testing/entry-checker.ts` — comment (the Undo's mark is gone).
- Part (e):
  - `ui/UsersPanel.tsx` (granted) — the judge's reads handed in (`Reads`): `LIVE`, the store as it is, the default
    everywhere, so every caller is unchanged; `afterStep(changes)`, the store with the step's images laid on, read and
    never written — the man (the roster rows), the sign-ins (read the loader's own way), the squadron rows (his home, his
    Plan and View lines — the commit gate's `unitRowsAfter`), the record of changes with the step counted after it, and
    who is looking. `judgeRow` and `judgeGive` take it as one last argument; `byHisPick` is never asked over a step.
    `rowClosesAt` and `giveClosesAt` hand that verdict to the question while the row or Give access is open. No other
    behaviour changed, no word on screen.
  - `ui/guard.ts` — `useGuardClosesAt(id, open, closesAt)`: a form that judges itself; at risk (and in `after`) where its
    judge says the step closes it; a judge that throws counts as "closes" — asked, never lost silently.
  - `state/guard.ts` — `StepChange` carries each record's `before` and `after` images.
  - `state/accounts.ts` `adminNow` and `ui/useraccess-model.ts` `accessLinesOf` take optional squadron rows;
    `accessChangedSince` takes an optional step not yet taken — each the same body, unchanged when left out.
- Tests: four new files (below); re-pointed, each naming his D3413 137 A — `msq-guard-rollcall.test.ts`,
  `msq-guard-drops.test.tsx`, `msq-guard-discard.test.tsx`, `msq-guard-discard-bell.test.tsx`; a comment in
  `msq-guard-pagedoor.test.tsx` and in `msq-guard-discard-undo-inplace.test.tsx`. `e2e/msq-guard-discard.spec.ts` gains
  four cases. `docs/file-map.md`, one line a part.
- Off limits kept: `undo/timeline.ts`, `src/engine/`, `AdminPage.tsx`, `guardnote.ts`, `topbits.tsx`, `DisplayPanel.tsx`,
  `EventsSheet.tsx` and every Leave War file but the grant — untouched; `UsersPanel.tsx` only for part (e), as granted.

## Checks, with real counts

| Check | Result |
|---|---|
| Part (e)'s set, after its last change: the guard files, the Undo files by path filter, `src/state/perms-scan`, and the Users files (`src/ui/msq-s2*`, `accounts*`, `useraccess*`, `users*`, `src/state/accounts*`) | **109 files, 2953 passed, 1 skipped, 10 to-do, none failed** |
| Part (d)'s final set: the guard files, the Undo files by path filter, every Leave War sheet file under `src/leavewar/ui/`, `src/state/perms-scan` | **202 files, 3651 passed, 20 skipped, 10 to-do, none failed** |
| Part (c)'s set (guard + Undo + the Leave War sheet files) | 97 files, 2117 passed, 10 to-do |
| Part (b)'s set (guard + Undo) | 68 files, 1658 passed, 10 to-do |
| Part (a): guard files with the re-points / the Undo filter | 6 files, 280 passed / 42 files green |
| `npm run build` | first run **failed** on a type the unit runner does not check (the asker's list of names, typed as row ids) — fixed; green since |
| `e2e/msq-guard-discard.spec.ts` (under the checks lock, port 4335 checked free) | **23 passed** (19 before + 4 new), on the build of part (e)'s last source change; part (d)'s 21 and part (e)'s first runs had new cases red — see below |
| `npm run lint:changed` | part (d): one new finding (a list searched inside a loop, in the asker) — fixed with a set, then no new finding; part (e): no new finding |
| `npm run build` (part (e)) | green; the type check (`tsc -b`) green before it |
| `npm run docsize` | "docsize OK — every record accounted for", at part (d) and again at part (e) (its size line is over, deferred under D29: a change touching `src` never trims a document) |
| `npm run readings` | none of G1-4: the whole run is the same as before the build (23 open, 111 unrecorded); named on the nine touched source files, 0 open and 3 unrecorded, all three in `SelectSheet.tsx` and there before G1-4. Part (e), named on its five source files: 5 open (D3101, D2961, D2806, D2730 — the Users page's own, older) and 2 unrecorded in `accounts.ts`, there before G1-4; none of G1-4's |
| The full unit suite | not run, by the coordinator's decision 5 (the second check's F7.6 asked for it) |

The browser file's first run: the desktop case measured 10px from Undo where the helper wanted 9 — Undo's lower edge sits
on part of a pixel and the card is placed on whole pixels, so 9.5 rounds to 10; the case now measures unrounded and
holds 9 ≤ gap < 10, saying so. The iPhone case found Admin still showing one card (Squadrons) after the screen was made
narrow; it now steps back to Admin's list first. Neither was a fault of the build. Part (e)'s two cases: the first run
read Hex's "row" from a schedule puck carrying the same person mark (now read on Admin's list alone); the second found
that after Discard the row's own grey note takes the place of the "Undid: …" bubble — today's fact while his D3442
reading 10 is unbuilt, now pinned as such in the case, the one line to change when it is built.

## Failing-first evidence per test

Each new file was run on the code before its part and failed for the missing behaviour (outputs in
D:/raptor-work/chats/guard-323-out/):

- `msq-guard-discard-undo.test.tsx` (28) on the old code: **25 failed, 3 passed** — the three that passed are pins (one
  box → no card, at row 21 and on the same-squadron landing; "Not saved" up → the Retry note). The 25 cover: row 21's
  card, Keep editing, Discard; the Redo belt; row 13's five (the Input window over 149; Keep editing; Discard; Redo;
  the waited road, F7); the same-squadron landing's five (Quals → Admin, Keep editing, Discard, Redo, the page check's
  hold); Safari's way twice; Escape; the keys; signed out under the card; the form closed by another road; "Not saved"
  asked again on the re-run; the bare call; the answer's direction and step (by hand); the answer inside one call; the
  marks scan.
- `msq-guard-discard-undo-inplace.test.tsx` (12 + 1 to-do) on part (a)'s code: **7 failed, 3 passed** (pins: a step that
  changes the input rather than removing it; a Redo that puts it back; a step that removes another squadron); the two
  by-hand closer tests **failed** on part (a)'s code too (run with the three source files set back to part (a), then
  restored and compared byte for byte). The to-do names D3442 reading 10.
- `msq-guard-discard-undo-war.test.tsx` (8) on part (b)'s code: **5 failed, 3 passed** (pins: one box; the mission-roles
  belt, which today also leaves the panel open; the Events window fact).
- Re-pointed tests: the roll-call's and the drops file's were red on the new code before their re-point (9 failed in 2
  files of the guard set) and green after; the bell test and `msq-guard-discard.test.tsx`'s sample rested on the mark
  G1-4 removes and were moved to the new road without first going red. None lost an assertion — the row-13 door's press
  now answers Discard, three drops tests add the answer, the bell test's road carries `{ door: 'page', discard:
  ['helpbug'] }` with the closing's and the page's passes asserted.
- `msq-guard-discard-undo-users.test.tsx` (19, part (e)) on part (d)'s code (the five source files set back to the last
  commit, run, then put back and type-checked): **13 failed, 6 passed** — the six are pins: another man's sign-in renamed
  (its case and its agreement), his home moved from tomorrow (its case and its agreement), one box, and Give access under
  a step that leaves its request as it is. The 13: the whole row's three real steps (sign-in renamed, role changed,
  switched off) and their three agreements, Discard, Redo, his home moved from today and his callsign changed (by
  hand), the archived row (by hand), and Give access's changed request and a sign-in made under its name (by hand).
- The four browser cases cannot be seen failing on the old code except by the card's absence (the old code draws none
  at Undo).

## Each S and F with the test or change that holds it

| Item | Held by |
|---|---|
| S1 five marks removed, `DiscardMark` `'undrawn'` alone | the marks scan (part a); `rollcall` planted sample |
| S2 the landing already carries the pass | the same-squadron Discard test (the page check passes with the answer) |
| S3 the waited road `{ door: 'page', discard }` | the row-13 waited-road test; `rollcall` row 21 source pin |
| S4 section D struck; `otherRoad`'s comment | comment rewritten in `store.ts` |
| S5 the four shapes plus the step's | `losesOf` typed without the step; `isStep` branch first |
| S6 no new menu host | unchanged |
| S7 / F6 the re-points | listed above, each naming his D3413 137 A |
| S8 `closeNamedForm` as the after-step closer | the by-hand closer tests (part b); never for the panel (part c) |
| S9 line list | used as read; nothing in `timeline.ts` moved |
| S10 readings 9 and 10 ruled | 9 built (asks only what the step closes); 10 not built tonight, a to-do naming it (decision 1) |
| S11 the panel his rule | part (c) |
| S12 comments | `state/guard.ts`, `entry-checker.ts`, `store.ts`, `ui/guard.ts`, `sheetcount.ts` rewritten |
| S13 the pair drawn on five pages | row 13 built as a belt; row 21 keeps `'all'` (no Undo on Help) |
| F1 the panel, `goesAt`, never the war record, not at a mission-roles step | war tests 1–3, 5, the mission-roles belt |
| F2 nothing written after Discard at the panel | war test "NOTHING WRITTEN AFTER IT" and the by-hand closer test |
| F3 the Events window | pinned (the note at 420 under the window at 481); `EventsSheet.tsx` and the Tab trap left alone |
| F4 row 13 a belt, `'signout'`; the member case | the row-13 tests; Ranger's Input window test |
| F5 removal read from the last change | the Input window tests and their change-only pin |
| F7 one shape: `undoPress`, `withAnswer`, the bare call | the bare-call test; the answer-in-one-call test; the by-hand closer tests |
| F8 the Users rows' judge | part (e): `judgeRow` / `judgeGive` themselves over `afterStep(changes)`, every clause but `byHisPick`; the agreement test, one world a kind (asked with two boxes ⇔ closed with none), over the real steps — sign-in renamed, role changed, switched off, another man's rename, a home moved from tomorrow — plus F8's two settings-command cases by hand (home from today, callsign). Clauses read on the store as it is, said why: the archived row's callsign box (`taken`: whether another man holds his callsign — the whole roster), the page and the squadron in view (a step that moves them is the landing's, asked first), the requests waiting (Give access's own row is read from the step) |
| F9 missing tests | built: Keep editing per case, Escape, the keys, signed out, closed by another road, the direction, the mission-roles step, F2, F3, the member, the bare call, browser cases 1 and 2 (Hex's row, Undo and Redo) and two of row 21. Not built: see Open items |
| F10 the earlier ask's control; `tellFirst` | the asker takes the first ask's control (built, no test of its own); `tellMovesFirst` read: the second pass writes only moves not yet told, keyed by today, the account and the day — nothing said twice |

## Saved data: what this build could write, and the test that proves it does not

- **Keep editing writes nothing** — every Keep editing test checks the step is not taken and the same step is offered.
- **Discard takes exactly today's step** — no extra write: the row-21, row-13 and same-squadron Discard tests check the
  form is gone and its words stored nowhere.
- **The one place it could write where today's press does not** is the Leave War panel's own close after Discard (F2):
  it would save the discarded words on the man's days and make a new step. The war test checks the change stream holds
  the restore and nothing after it, Redo still offered, "Family trip" stored nowhere; the by-hand test checks a handed
  closer is never asked for the panel.
- **Part (e) reads the store as a step would leave it — never writes it**: `afterStep` copies the rows it reads and lays
  the step's images on the copies. Each by-hand test checks nothing was written (his callsign, his home and the row as
  typed after Keep editing); the Discard test checks the typed sign-in name is stored on no account.
- No OIL figure or published day is read or written by the hook.

## Open items

1. The Users rows (part (e)): the three cases built by hand — a home moved from today and a callsign changed in a
   settings command, the archived row, Give access's changed request — are belts: no door a test can reach makes those
   steps undoable by the admin. The archived row's callsign box is judged on the roster as it is (above). The short row
   (another squadron's man) counts one box at most, so it never reaches two and never asks: unchanged.
2. **Reading 10 (no second grey note) not built** (decision 1): one change — `closeNamedForm` as the third argument of
   `undoPress` on both lines of `ui/topstate.ts` — plus turning the to-do into its test; its picture first.
3. Not built of F9: the posting panel's name ("Post out: <cs>"); the Tracker's Stay at row 13; row 21 with an in-place
   form as well (one card, each form once); after Discard, the second conflict check refusing (cannot be set up without
   `undo/timeline.ts` or deep stand-ins — no after-step close runs tonight in any case); a Tab from the schedule's Input
   pop-up; browser cases 4–6 (the board's Undo, the Leave War panel, the Input window).
4. Not pressed before building: whether any Undo closes the Leave War's Required panel (it carries no `goesAt`, so it
   never asks), and the seven forms the first check named (judged by reading the code: only the removal rows close in
   place).
5. The card's place on a re-ask that asks afresh (F10) is built, not tested by itself.
6. Reads owed (high risk — the Undo and saved data): a fresh, blind Fable and Astra on the finished code.

## Readings

- The builder's: the seven forms judged by reading the code, not pressed (open item 4); the Required panel never asks
  because it does not say it goes at a restore. Part (e): who is looking, over a step, lapses where the step takes his
  sign-in, switches it off, changes its role or its man, or archives or deletes him — the reasons the app's own session
  check gives, read over the step's images; a judge that throws counts as "closes" (asked, never lost silently).
- Kept from the plan: the four cases as the reading of "would close the form"; "Not saved" asked only at the two squadron
  cases; the answer held inside one call.
- Ruled, cited: his D3442 readings 9 (built) and 10 (to-do); reading 15 (the panel named "Selected days"); his D3413
  137 A and 141 A; card 154 part 1 for the panel.
