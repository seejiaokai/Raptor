# KR-5 brief — a fresh Fable's check (6 Dec 26)

Brief read: `raptor-port/docs/superpowers/briefs/2026-12-06-msq-s1-kr5-brief.md`, against the code at `877c1741e`
(holds `dcef54612`). Read only; nothing changed. Every "readers" claim below is from a grep of `src`, `e2e`, `probes`,
`scripts`.

**Verdict: NOT ready as written; ready for a builder once F1–F4 are folded in (F5–F9 are smaller, but each is a place
the builder would stop or leave a gap).**

## Findings

### F1 — `rowRefuses` and `rowReachable` are read by `whatIsOpen` itself, which the plan keeps (the main finding)
- **Place:** `ui/guard.ts whatIsOpen` (lines 315–325) calls `rowRefuses(row)` and `rowReachable(row)`, and reads
  `row.dirty`. The brief lists their readers as the two test-support files only.
- **Readers the brief does not name:** `whatIsOpen` (kept by the plan's §4 "Kept" list) → `src/testing/entry-checker.ts`
  (its first check at every entry by press), `test-support/msq-guard-a10.ts` (`GUARD_ROWS.filter(rowRefuses)` is the list
  the 151 "counted means drawn" tests are made from — `ui/msq-guard-drawn-{rights,midnight,role,landing,board}.test.tsx`),
  `ui/msq-guard-open.test.tsx` (l.80 the same list; l.930, 943 — A7's Tracker half), `ui/msq-guard-doors.test.tsx`
  (l.147 — B4's list of windows a pick closes), `ui/msq-guard-rollcall.test.ts`, and 17 test files through `whatIsOpen`.
- **Failure:** the builder must either (a) rewrite `whatIsOpen` to "every open row" — then the entry checker starts
  seeing show-only windows and unchanged Admin rows, the very change the KR sheet filed and did not make because "many
  test files would trip" (sheet §10, Opus F2); or (b) take "the helper dropped with its tests" at its word and delete
  A10's 151 tests and B4's list, which pin behaviour still live (a row that still counts is really drawn; every window
  closes at a pick). The brief's own pass-count rule ("less only the tests of a removed lead's words") contradicts
  "dropped with its tests". Also Part B keeps `dirty`/`holds`, and `rowRefuses` is one of their two readers — the plan's
  §2 names the three together ("`dirty`, `holds` and `rowRefuses` go at the end").
- **Fix to the brief:** move `rowRefuses` and `rowReachable` to Part B, with one line: "`whatIsOpen` answers exactly as
  today; its body is not touched." Strike "their test-support readers re-pointed or the helper dropped with its tests".
  `test-support/msq-guard-testkit.ts` and `msq-guard-a10.ts` then need no change in KR-5 — say so.

### F2 — `GuardRefusal.reason` narrowed: `whatIsOpen`'s own `reason` is not said, and its readers are not named
- **Place:** `state/guard.ts` l.19 (`GuardRefusal`), `ui/guard.ts` l.315 (`whatIsOpen`'s own return type, also
  `'window' | 'row' | 'unsaved'`), `guardWords(_reason: GuardRefusal['reason'], …)` l.649.
- **Failure:** the tests call `guardWords(w.reason, …)` with `w` from `whatIsOpen` (`msq-guard-doors`, `-switch`,
  `-bell`, `-undo`, `-note` l.58) — once `GuardRefusal['reason']` is `'unsaved'` alone these no longer type-check
  (`npm run build` checks `src`, tests included). `msq-guard-rollcall.test.ts` l.955 (R6's stand-in guard returns
  `{ reason: 'window' … }`) and `msq-guard-note.test.tsx` l.623 break the same way. And about 12 live assertions read
  `whatIsOpen()` as `{ reason: 'row' | 'window' }` (`msq-guard-open` l.265, 352, 468, 507, 532, 566, 635, 710, 851,
  911, 929; `msq-guard-g` l.175): a builder who narrows `whatIsOpen` too must rewrite or delete them — tests that pin
  what a door closes, not words.
- **Fix to the brief:** add: "Only `state/guard.ts GuardRefusal.reason` narrows to `'unsaved'`. `whatIsOpen`'s return
  type and value stay as they are (Part B, with F1). `guardWords` drops its unused first argument (or takes
  `string`); re-point its five test callers and R6's stand-in (`reason: 'unsaved'`) — no assertion on
  `whatIsOpen().reason` changes."

### F3 — the BL2 lines the brief says to "keep, word for word" are not on this branch
- **Place:** `ui/guardnote.ts` on `claude/msq-s1-guard-6ae5e1`: `lineEl` searches the whole document and `inside` is
  `() => document.querySelector('.bell-list')`. `bellListEl` exists only on `claude/msq-s3-bell-next` (`0e06abbea`,
  not an ancestor of this branch).
- **Failure:** the builder finds nothing to keep: either stops, or writes the helper in himself — then both branches add
  the same lines separately and the join clashes in the bell chat's own fix.
- **Fix to the brief:** replace the bullet with: "`ui/guardnote.ts` needs no change in Part A (`guardSay` still reads
  `guardLead(row).names` for the Retry note). Do not touch `lineEl` or the `'line'` case of `noteAtFor`: the bell
  chat's BL2 fix (`bellListEl`, on `claude/msq-s3-bell-next`) changes those two lines and is not on this branch — do not
  add it here. If a change to this file seems needed, STOP."

### F4 — three of the four "out of sight" answers are removed while the fourth is kept for G1; one of them touches the Tracker
- **Place:** Part A removes `calendarOver`, `winorder.ts winAbove`, `trackerBehindInfo` and the Tracker bridge's
  `behind: 'info'` (`tracker/app/core.js` l.201, `tracker/role.js`); Part B keeps `useGuardSection`,
  `usersOutOfSight`, `squadronsOutOfSight` because "G1's out-of-sight case may read whether the form is in view".
- **Failure (G1):** the same reasoning covers the other three. Round two's L5 (plan §16.1: "Keep typing with the form
  scrolled out of sight — bring it into view") is unanswered; both settings windows are counted forms (Q-A, answer 1)
  and on a phone can lie under the Calendar (`calendarOver`); a Tracker window with a choice in it (`lullPick`,
  `lullCopy` — `panel: 'info'`) can sit behind the Flow chart tab. If L5 is answered "bring it into view", G1 rebuilds
  exactly these.
- **Failure (tests, the Tracker):** `behind: 'info'` is read as a premise by A13 (`msq-guard-open.test.tsx` l.892–920,
  "a window behind the Flow chart tab is closed at the door" — the plan's §8.2 says re-pointed, never deleted). Taking
  the field off the bridge leaves A13 unable to prove the window was behind the tab. It is also the step's only change
  to a Tracker file, and the brief's checks have no Tracker smoke (the plan runs it whenever `core.js`/`role.js` change).
- **Fix to the brief:** move `calendarOver`, `winAbove`, `trackerBehindInfo` and the bridge's `behind: 'info'` to
  Part B, beside the section helpers, same one-line comment. Part A then removes only the lead context's four fields
  that read them. Add to Off limits: "No file under `src/tracker/` changes in KR-5."

### F5 — "`msq-guard-note.test.tsx` cut to the Retry note" would take tests that pin live behaviour or Part B code
- **Place:** `ui/msq-guard-note.test.tsx` (709 lines). Not about a removed lead's words:
  - l.83 — a door with no ending (card, page door, Redo) says nothing: still live for "Not saved"; it opens the OIL
    list as its state → re-point to `OPEN.unsaved`.
  - l.357 — the Tracker's question: the keys are held inside it, a press on its shade is Stay: live (FX2's
    neighbour); only its `saysEvery(GUARD_LEADS.window…)` line goes.
  - l.409, l.444 — the Squadrons / Users section's report (in sight, out of sight, nothing once Admin unmounts): the
    only tests of `useGuardSection`, `usersOutOfSight`, `squadronsOutOfSight`, which Part B keeps; only the five
    `guardLead(...)` lines at the end of l.409 go.
  - l.160 — "Every Tuesday" handed over: the only test of `workSay` (Part B) → re-point to
    `expect(workSay('everywd')).toBe('Every Tuesday')`; the holiday's `'new' | 'changed' | 'noleave'` the same (l.141–159).
  - l.185, l.202 (settings under the Calendar on a phone), l.329 (behind the Info tab): with F4, re-point each to its
    helper's value (`calendarOver('inputsset')`, `trackerBehindInfo()`), words lines out.
  - l.485 — every page's rows stop counting when the page is left: G1-3 rests on exactly this (plan §16.3); only its
    one `saysEvery` line goes.
  - l.506–706 (the door → place table, `toastAt`, `placeNote`) stay whole; l.613's second half
    (`guardSay({ reason: 'window', id: 'oilday' })`) re-pointed to the `unsaved` row.
- **Failure:** deleted, Part B's helpers are left with no test and no reader at all — React Doctor's unused-export rule
  then reports them as new findings in `npm run lint:changed`, and G1-1 inherits helpers nobody proves still work.
- **Fix to the brief:** replace "cut to the Retry note" with the list above: "delete a test only if every assertion in
  it is a removed lead's words; where a test also pins a state, a helper Part B keeps, or the place table, keep it and
  take out only the words lines." Name l.76–82, 88–140, 172–184, 195–201, 217–327, 383–408, 423–443, 453–484, 626–632
  as the words-only tests that go.

### F6 — nothing pins the one thing Part A must not break: the Retry note's own controls
- **Place:** `ui/guard.ts LEAD_NAMES.retry` (`'.savestat.failed button'`) → `guardLead(row).names` →
  `ui/guardnote.ts guardSay` → `toastAt(..., { names })`. No test in `src` holds that string or that hand-over (grep:
  no hit in any test file).
- **Failure:** the builder trims `LEAD_NAMES` / `ROW_NAMES` and the `names` plumbing in `guardLead`; if the retry entry
  or the `names` hand-over is lost, every test stays green and, on a phone, the "Blocked: press Retry…" note can stand
  over the Retry button it tells him to press.
- **Fix to the brief:** add to Tests: "Before any change, add a pin (green before and after): with `OPEN.unsaved`,
  `guardLead(guardRow('unsaved')!)` is `{ key: 'retry', words: GUARD_LEADS.retry, names: '.savestat.failed button' }`,
  and a refused pick's note is placed with those names (spy `toastAt`, or assert the note is not over the band's Retry
  in the existing `placeNote` style). An Undo's refusal under 'Not saved' reads `Blocked: ${GUARD_LEADS.retry}, then
  press Undo again.` — already held by `msq-guard-doors-undo` l.245; keep it."

### F7 — the tests of last night's four fixes are not in the builder's working set
- **Place:** brief §Checks: `msq-guard msq-s2 msq-trk msq-bell msq-s3-display accounts-ui`. FX1, FX3, FX4 live in
  `ui/msq-kr-fullcheck.test.tsx`, which none of those names matches (FX2's `tracker/msq-trk-ask-keys.test.tsx` is
  matched). KR-4's set also had `msq-night`.
- **Failure:** the before/after pass count cannot show a broken FX1/FX3/FX4; only the one full-suite run at the end
  would, after the report is half written.
- **Fix to the brief:** add `msq-kr msq-night` to the while-building set.

### F8 — `closeShown` is the removal the code itself promises for KR-5, and the brief places it nowhere
- **Place:** `state/guard.ts` l.80–87 ("`closeShown()` above has no caller in the app any more — KR-5 removes what is
  unused"), `setGuardClose`, `ui/guard.ts closeShown` / `guardCloseShown` (the only reader of `holds`, and one of two of
  `dirty`). Test readers: `test-support/msq-guard-testkit.ts` l.29, 127; `msq-guard-open.test.tsx` l.31;
  `msq-guard-doors-undo.test.tsx` l.43.
- **Failure:** a builder reading that comment removes it as "unused" though it is in neither part; with it gone,
  `holds` has no reader left and Part B's "rows' `dirty` and `holds`" is half emptied without anyone deciding it.
- **Fix to the brief:** add to Part B: "`closeShown`, `guardCloseShown`, `setGuardClose` — untouched (the readers of
  `holds` and `dirty`; re-read at G1-1)." And: "correct the three comments that promise more of KR-5 than Part A does —
  `state/guard.ts` l.86–87, `ui/guard.ts` l.376 and l.441 ('until KR-5', 'KR-5 drops `counts`, and with it the two hooks
  above') — to 'until G1-1 is built (KR-5 Part B)'." (No reading phrase in those words, so the document check stays green.)

### F9 — one test outside the note file reads a removed lead
- **Place:** `ui/msq-guard-doors-switch.test.tsx` l.152: `REASONS['a window open'].lead: () => GUARD_LEADS.window` —
  never read when the test runs (that branch returns before the words), but it stops compiling once the key is gone.
  The other five door files use only `GUARD_LEADS.retry`.
- **Failure:** a builder fixing the compile error may delete the whole "a window open" case — 24 tests of B5 that pin
  "the view switch closes the window and goes through".
- **Fix to the brief:** add: "`msq-guard-doors-switch.test.tsx` l.152: make `lead` optional and drop it from 'a window
  open'; the case and its tests stay. `scripts/handpass/n204/q-lib.mjs` (an old walk's probe that reads `guardWords`
  and `whatIsOpen` from the built bundle) is left as it is."

## The five questions, shortly
1. **Does Part A take anything G1 reads?** Not the count, the record or the page (`useGuardOpen`, `GuardRow.where`,
   `FLOAT_WHERE`, `GUARD_ROWS` are untouched), nor the form's name (`GuardRow.name`, `workSay` kept), nor the Undo hook
   (`undo-wire.ts squadronRefusal` reads none of Part A; `guardUndoLead` has no reader outside `guard.ts`). **Yes for
   the out-of-sight case — F4** — and F1's `whatIsOpen` feeds the entry checker G1's choke point is built beside.
2. **Does Part A change what he sees or what is saved?** Nothing saved. On screen only if the retry names are lost
   (F6). FX1–FX4 sit in `topstate.ts`, the Tracker's question layer, `store.ts landOwn`, `Drawer.tsx` — Part A touches
   none; their tests need adding to the set (F7).
3. **Part B dead even after G1?** `closeShown` / `guardCloseShown` / `setGuardClose` and with them `holds` are dead in
   the app today and G1 does not read them (F8) — clutter, safe to keep until G1-1's re-read.
4. **Tests at risk:** `msq-guard-drawn-*.test.tsx` (five files, 151 tests) and `msq-guard-doors.test.tsx` B4 (F1);
   `msq-guard-open.test.tsx` A7, A13 and its `reason` lines, `msq-guard-g.test.tsx` l.175 (F1, F2, F4);
   `msq-guard-note.test.tsx` (F5); `msq-guard-doors-switch.test.tsx` B5 (F9); `msq-guard-rollcall.test.ts` R6 (F2).
5. **Missing for the builder:** F3 (BL2), F4 (the Tracker file and its smoke), F8 (stale comments). The
   `kept for G1-1 (KR-5 brief, Part B)` comment carries no reading phrase, so it passes the document check as written.
   `UsersPanel.tsx` / `SquadronsPanel.tsx` need no change once the section helpers stay.

**Verdict: ready for a builder after F1–F4 are folded in (F5–F9 with them); not before.**
