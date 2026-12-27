# KR-5 Part A — fresh, blind read (Fable) of `git diff 0690431b1..9ce71c197 -- raptor-port/src`

Read only; no file changed but this report. Not opened: the builder's report, any `*-fable-check.md` / `read-*.md`.

## Verdict

No fault found that a person would see or lose. The Retry note is word for word and place for place what it was.
Nothing removed is still read by the app, a test, a probe or a script. No off-limits file was touched.
Two low findings, both about tests that lost a state pin (not words) when their words went — F1, F2 below — and a
list of stale comments to file.

## Q1 — can anything a person sees or does change? No.

Traced end to end:
- `state/guard.ts refuse()` → `ask` = `ui/guard.ts guardAsk`, which (unchanged, l.529) returns a refusal ONLY for the
  `unsaved` row: `{ reason: 'unsaved', id: 'unsaved', where }`. No other id can reach `guardSay` in the app (every
  `refuse(` / `refusalAt(` caller — pick.ts, store.ts, belltap.ts, undo-wire.ts — goes through that one ask).
- `ui/guardnote.ts guardSay` (file untouched) → `guardWords(r.reason, row, door, to)` and `guardLead(row).names`.
  - Before: for the `unsaved` row `guardLead` returned `k('retry')` = words `GUARD_LEADS.retry`, names
    `ROW_NAMES['unsaved'] ?? LEAD_NAMES.retry` = `'.savestat.failed button'`. For the Undo door `guardUndoLead` passed
    the `retry` lead through as it was.
  - After: `guardLead` returns `{ key: 'retry', words: GUARD_LEADS.retry, names: '.savestat.failed button' }` for any
    row; `guardWords` joins it to the unchanged `guardEnding`. Identical for the one row that can arrive.
- So at every door that still refuses — the pick (bar and ☰ menu, `from: 'drawer'` → foot), the bell and a bell line,
  Undo, the view switch both ways — the words are "Blocked: press Retry to save your changes, then <ending>" as before,
  and `toastAt` gets the same `names`, so `placeNote` keeps the note clear of the Retry button (phone: risen 8px above
  it at the foot; desktop: under the band). Redo / a card / the page door still say nothing (`guardEnding` null).
- `GUARD_LEADS.retry`, `GUARD_ENDINGS`, `guardEnding`, `noteAtFor`, `toast.ts` — untouched.
- `GuardRefusal.reason` narrowed to `'unsaved'` is a type only; `guardWords`' first argument was already unused.

Run: `npx vitest run src/ui/msq-guard-note.test.tsx --maxWorkers=2` → 39 passed (includes the new F6 pin, which places
a real note on a phone above a made-up Retry and passes).

## Q2 — anything removed that is still read? No.

Grepped `raptor-port/src`, `e2e`, `probes`, `scripts` for every removed name: `guardUndoLead`, `GUARD_UNDO_LEADS`,
`ROW_NAMES`, `GuardWordsAt`, each removed `GUARD_LEADS.*` key, the four context fields (`underCal`, `usersOut`,
`squadronsOut`, `trkBehindInfo`), `reason: 'window' | 'row'` on a `GuardRefusal`. Only hit left: a COMMENT at
`src/ui/msq-guard-doors-undo.test.tsx` l.19 naming `GUARD_UNDO_LEADS` (stale, see Q5). The `reason: 'window'` hits in
`leavewar/` are a different, unrelated type. `whatIsOpen()` still returns `'window' | 'row' | 'unsaved'` (Part B, per
F2) and its test readers (`msq-guard-open`, `msq-guard-g`) are untouched. Imports in `ui/guard.ts` (`CURPAGE`,
`winAbove`, `phoneLayout`, `GuardRefusal`) are all still used.

## Q3 — any test deleted or loosened that pinned live behaviour? Two low findings.

Every deleted test compared with the old file (709 lines → 437). The deletions follow the brief's F5 list exactly, and
the K8 Undo sentence is still pinned in `msq-guard-doors-undo.test.tsx` l.241–245. But F5's list itself took three
state assertions that were not words:

**F1 (low) — "a form still counts when its Admin section is out of sight" is no longer pinned.**
- Place: old `msq-guard-note.test.tsx` l.453–462 — `expect(whatIsOpen()?.row.id, 'still the row (D2627 A6)').toBe('userrow')`
  after `goAdmin('Squadrons')`; and the same fact held implicitly (through `saysEvery(…, id)`) for `archrow` (l.463),
  `sqnmove` / `placeedit` (l.383), `newsqn` (l.400), `addperson` / `giveaccess` (l.469).
- Failure: none a person meets today. But this is exactly the state G1's out-of-sight case (Q-K; Part B keeps
  `usersOutOfSight` / `squadronsOutOfSight` for it) will read: a changed row whose section is not showing is still
  open work. If a later change made such a row stop counting, no test would now fail. I found no other test that opens
  one of these rows and then switches section (grep of `goAdmin('Squadrons'|'Users')` across the test files: only
  openers). NOT proven by a run — I may change no file to try it.
- Cause: the brief's F5 listed l.383–408 and l.453–484 as words-only; they also carried this state.
- Fix: add back one test — open `userrow`, `goAdmin('Squadrons')`, expect `whatIsOpen()?.row.id` `'userrow'` and
  `usersOutOfSight()` true; the same for `newsqn` with `goAdmin('Users')` and `squadronsOutOfSight()`.

**F2 (low) — two smaller pins of Part B helpers went the same way.**
- `calendarOver('inputsset')` is `false` on a DESKTOP with the Calendar brought forward (old l.181–182, "a desktop:
  both in sight"). The two kept tests both call `asPhone()`, so the helper's phone gate (`phoneLayout()`) is unpinned:
  dropping it would fail no test. Fix: one line in the kept inputs-settings test, before `asPhone()`, or a desktop twin.
- The order two open things are named in — a window, then a row, then the failed save; a half-done holiday before
  changed settings (old l.217–238, D2627 A10 / D2729 Q4) — was held only through the words. `whatIsOpen`'s order is
  Part B ("answers exactly as today"); the roll-call only checks every row is in `GUARD_ORDER` once, not the order.
  No person sees the order now (D2825), so file it, and re-read at G1-1 whether the card needs it.

Not loosened: `REASONS['a window open'].lead` made optional in `msq-guard-doors-switch.test.tsx` — that case never
reads `lead` (it takes the `!refuses` branch); the refusing case still compares the whole sentence. R6's stand-in
(`reason: 'unsaved'`) only satisfies the narrowed type. The re-pointed "through the seam" test now asks `guardSay` for
the `unsaved` row at `toAdmin` — still a real check of the seam.

## Q4 — did Part A take anything Part B / G1 needs, or touch an off-limits file? No.

- The diff under `src` is six files: `state/guard.ts`, `ui/guard.ts`, `ui/winorder.ts` (a comment only) and three test
  files. `ui/guardnote.ts`, `src/tracker/`, `undo/timeline.ts`, `src/engine/`, `test-support/` — untouched.
- Kept, each with the Part B comment: `workSay` + `SAYS`, `useGuardWork`'s third argument, `useGuardSection`,
  `usersOutOfSight`, `squadronsOutOfSight`, `calendarOver`, `winAbove`, `trackerBehindInfo` (the bridge's
  `behind: 'info'` still read), `useGuardOpen`'s `counts`, `rowRefuses`, `rowReachable`, `whatIsOpen` (body and return
  type as they were), `closeShown` / `guardCloseShown` / `setGuardClose`.
- One departure from the brief, harmless: F2 offered "drops its unused first argument (or takes `string`)" — the
  builder took `string`, so the five test callers needed no re-pointing.

## Q5 — stale comments / docs now false (filed, not fixed)

1. `src/ui/msq-guard-doors-undo.test.tsx` l.19 — "read from the tables (guardWords, GUARD_LEADS, GUARD_UNDO_LEADS,
   GUARD_ENDINGS)": `GUARD_UNDO_LEADS` is gone.
2. `src/state/pick.ts` l.36–37 — `askBeforeEntering`: "left for KR-5, which removes what is unused". KR-5 Part A did
   not remove it and it still has no caller; should read as the others now do ("until G1-1 … KR-5 Part B"), or be
   decided at G1-1.
3. `src/ui/guard.ts` l.306–308 (`rowReachable`'s comment) — "it refuses and the note says where": no note says where
   any more. Likewise `whatIsOpen`'s doc ("what refuses a door's press") and `rowRefuses`' ("a row that can refuse a
   press") — false since KR-4, now also without words; they describe what counts, not what refuses.
4. `src/ui/guard.ts` comment above `GUARD_LEADS` — "The tests read every lead and ending from these two tables": true,
   but "every lead" is one lead; and `guardLead`'s row argument is now unused (`_row`).
5. `src/ui/msq-guard-note.test.tsx`:
   - header l.16 — "No door calls the seam yet (K4–K6)": false long since (old), still there.
   - l.194 test title — "…none still counts but the Leave War's and the Tracker's, which have their words": they have
     no words now.
   - l.281 `const W = 'Blocked: close the open window, then pick 149.'` — sample text for the placing tests; a sentence
     the app can no longer say. Harmless, but a reader will take it for live words.
   - l.400–402 — "the phone Calendar's holiday with no leave period … Cancel and Save": the note no longer names those
     controls; the geometry test is still valid for any named control.
6. `src/ui/guardnote.ts` header (off limits — file only): "No door calls the seam yet (K4–K6): installed, never asked".
7. `src/ui/toast.ts` l.136 — "the controls its words name (… ui/guard.ts guardLead)": still true, now always the Retry.
8. Docs: no reference doc under `raptor-port/docs` (outside briefs, plans, hand-pass sheets, archive) names a removed
   symbol; `file-map.md`, `ui-contracts.md`, `feature-impact.md` do not name `guardLead` / `GUARD_LEADS` at all.

## Tidiness note (the changed lines; filed, not fixed)

- **Half-removed?** `guardLead(_row)` keeps a parameter it never reads, and `guardWords(_reason: string, row, …)` keeps
  two; `LEAD_NAMES` is a one-entry table and `GuardLeadKey` a one-member type. All deliberate (the seam's shape, G1
  next) — but it is scaffolding for one constant.
- **Named for what it no longer does?** `whatIsOpen` / `rowRefuses` no longer say what refuses; `GUARD_LEADS` (plural)
  holds one lead; the describe "the words — the one lead left…; what the forms still hand over" now mostly tests
  Part B helpers, not words, in a file named for the note.
- **Any comment now false?** The Q5 list; of the changed lines themselves, none — the new comments say what was kept
  and why.

## Runs

- `src/ui/msq-guard-note.test.tsx` — 39 passed, exit 0.
- `src/ui/msq-guard-doors-switch.test.tsx` — 104 passed, exit 0.
- `src/ui/msq-guard-rollcall.test.ts` — 53 passed, exit 0.
- `src/ui/msq-guard-doors-undo.test.tsx` — 22 passed, 1 todo, exit 0.
- No build, no full suite (the brief forbids both); so the type narrowing is read, not compiled, by me.
