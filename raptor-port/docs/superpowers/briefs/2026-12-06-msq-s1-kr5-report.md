# Section 1 (the guard rail), step KR-5 Part A — the builder's report (chat 301's builder, 6 Dec 26)

Brief: `2026-12-06-msq-s1-kr5-brief.md`, its closing section (F1–F9) winning. Working copy
`.claude/worktrees/al-traffic-lines-bug-check-ec060e`, branch `claude/msq-s1-guard-6ae5e1` at `0690431b1`. Nothing
committed, nothing pushed, the branch not switched, no stash.

**Status: READY FOR INDEPENDENT REVIEW.** Nothing a person sees or saves changes: the Retry note keeps its words and its
place (pinned, below). Nothing stopped on.

## Files changed, and why

- `src/ui/guard.ts` — Part A:
  - `GUARD_LEADS` cut to its one key, `retry`; `GUARD_UNDO_LEADS` and `guardUndoLead` removed; `ROW_NAMES` removed;
    `LEAD_NAMES` cut to `retry` (`'.savestat.failed button'`), typed `Record<GuardLeadKey, string>`.
  - The lead context removed whole: the `GuardWordsAt` type, `live()`, and the `at` parameter of `guardLead` and
    `guardWords` (the four out-of-sight fields, `say:` — and `page`, see "Readings of mine").
  - `guardLead(_row)` returns `{ key: 'retry', words: GUARD_LEADS.retry, names: LEAD_NAMES.retry }`.
  - `guardWords(_reason: string, row, door, to)` — its unused first argument now takes `string` (F2's second option); an
    Undo takes the Retry lead as before (the old `guardUndoLead` returned it unchanged for `retry`).
  - F8's comments: l.376 and l.441 now read "until G1-1 is built (KR-5 Part B)".
  - Part B kept, comment only — `kept for G1-1 (KR-5 brief, Part B)` on `calendarOver`, `trackerBehindInfo`,
    `useGuardSection`, `usersOutOfSight`, `squadronsOutOfSight`, and on `workSay` / `SAYS` (see Readings). Their
    comments that said "read by the note's words" now say the words went in KR-5.
  - Untouched (F1, F2, F8 — Part B): `whatIsOpen` (body and return type), `rowRefuses`, `rowReachable`, `closeShown`,
    `guardCloseShown`, `useGuardOpen`'s `counts`, `useGuardWork`, `GUARD_ENDINGS`, `guardEnding`, `GuardDoor`.
- `src/state/guard.ts` — `GuardRefusal.reason` narrowed to `'unsaved'` (its comment says so); F8's comment l.86–87 now
  reads "it stays until G1-1 is built (KR-5 Part B)".
- `src/ui/winorder.ts` — comment only on `winAbove`: `kept for G1-1 (KR-5 brief, Part B)` (F4). Its one reader,
  `calendarOver`, stays.
- `src/ui/msq-guard-note.test.tsx` — F5's deletions and re-pointings (below), and F6's pin (below).
- `src/ui/msq-guard-doors-switch.test.tsx` — F9: `lead` optional in `REASONS`, dropped from "a window open"
  (`reason.lead!()` where the refused case reads it). The case and its 24 tests stay.
- `src/ui/msq-guard-rollcall.test.ts` — R6's stand-in guard returns `reason: 'unsaved'` (F2), with a one-line comment.
- `ui/guardnote.ts` — **not changed** (F3). `src/tracker/` — **not changed** (F4).

## Each removed symbol, and the grep that showed its readers

`grep -rn "guardWords\|guardLead\|guardUndoLead\|GUARD_UNDO_LEADS\|GUARD_LEADS\|LEAD_NAMES\|ROW_NAMES\|GuardLeadKey\|GuardWordsAt\|GuardDoor\b" src e2e probes scripts`
(the `.ts .tsx .js .jsx .mjs .cjs` files), before the change, outside `ui/guard.ts` and the note's test file:
- `GUARD_UNDO_LEADS`: `msq-guard-note.test.tsx` only (and a comment, `msq-guard-doors-undo.test.tsx` l.19).
- `guardUndoLead`, `ROW_NAMES`, `LEAD_NAMES`, `GuardWordsAt`, `live`: no reader outside `ui/guard.ts` (`GuardWordsAt`:
  the note's test file).
- `GUARD_LEADS` keys other than `retry`: the note's test file, and `msq-guard-doors-switch.test.tsx` l.152 (F9). The
  five other door/drop files read `GUARD_LEADS.retry` only.
- `guardLead`: `ui/guardnote.ts` (`.names`, kept working) and the note's test file.
- `guardWords`: `ui/guardnote.ts`, the five door test files (`doors`, `-switch`, `-bell`, `-undo`, the note's), and
  `scripts/handpass/n204/q-lib.mjs` (an old walk's probe, left as it is — F9). With the first argument typed `string`,
  none of them changes.
- `GuardRefusal['reason']`'s `'window'` / `'row'`: `msq-guard-rollcall.test.ts` l.955 and `msq-guard-note.test.tsx` l.623
  (both re-pointed); the `reason: 'window'` hits in `leavewar/` are the Leave War's own move refusals, another type.
After the change the same grep finds no reader of any removed symbol; only the comment at `msq-guard-doors-undo.test.tsx`
l.19 still names `GUARD_UNDO_LEADS` (a comment in a file outside Part A — left, listed below).

## Tests deleted — each whose every assertion was a removed lead's words (F5), with the ruling it named

All in `src/ui/msq-guard-note.test.tsx`, by their old line:
1. l.76 a window open (the OIL list) — "close the open window" (D2996)
2. l.88 a Leave War window, in sight / behind the Inputs tab (D2627 A7)
3. l.95 a Tracker window (Show All), in sight / behind the Inputs tab (D2627 A7)
4. l.102 the open row — Users row, archived row, a squadron's move, a place (D2627 A6)
5. l.116 a Users row "…on Users" (D2627 A6)
6. l.121 Give access (D2627 A6)
7. l.126 "+ New squadron" (D2627 A6)
8. l.131 Add a person (D2655 D1, D2729)
9. l.136 Quals' "Add qualification" (D2729 Q2)
10. l.172 a holiday sheet read in (D2729)
11. l.177 Inputs calendar settings in sight on a desktop (D2729 Q3)
12. l.195 SANS calendar settings in sight on a desktop (D2741)
13. l.218 two at once: a half-done holiday, then the settings (D2627 A10, D2729 Q4)
14. l.228 a window, a row and a failed save, one at a time (D2627 A10)
15. l.250 K8: the two Undo sentences he saw (D2729, group 5)
16. l.257 K8: the Cancel halves (the words review)
17. l.275 K8: the half-done holiday's Undo lead (D2729; D2814's Undo half)
18. l.284 K8: a change not saved, the Undo — the Retry lead (D2627 A13) — still held by `msq-guard-doors-undo` l.245,
    kept (F6)
19. l.289 K8: the leads with no Cancel half (D2814)
20. l.383 a squadron's move / a place, "…on Squadrons" (D2814)
21. l.400 "+ New squadron" "…on Squadrons" (D2814)
22. l.423 the five sentences he saw (D2813, D2814)
23. l.431 each new lead names the controls its plain lead names (D2814)
24. l.453 a Users row then Squadrons shown, "…on Users" (D2627 A6)
25. l.463 an archived man's row, "…on Users" (D2627 A6)
26. l.469 Add a person / Give access "…on Users" (D2814)
27. l.626 the names a lead hands the note (the holiday form's controls; §4.6)

Whole describes that went with them: "two at once" and "K8 — the Undo ending".

## Tests kept and re-pointed (F5, F2, F9)

- l.83 (a door with no ending says nothing) — opens `OPEN.unsaved` instead of the OIL list.
- l.141, l.147, l.153 (the holiday's `'new' | 'changed' | 'noleave'`) — the `workSay` checks kept, the words lines out;
  retitled.
- l.160 — now only "Every Tuesday": `expect(workSay('everywd')).toBe('Every Tuesday')`; the Monday half was words only.
- l.185 (Inputs settings, phone) and l.202 (SANS settings, phone) — the `calendarOver(…)` values only (`false` with no
  Calendar up, `true` once it is brought forward); words out.
- l.210 (a change not saved: the Retry lead, every ending) — kept whole.
- l.329 (the Tracker window behind the Flow chart tab) — the `trackerBehindInfo()` values only.
- l.357 (the Tracker's question: no press reaches a door) — its one words line out; retitled.
- l.409 (the Squadrons section's report) — its five `guardLead` lines out; retitled.
- l.444 (the Users section's report) — whole.
- l.485 (every page's rows stop counting when the page is left) — its one words line out.
- l.613 (through the seam) — its second half: `guardSay({ reason: 'unsaved', id: 'unsaved', … }, 'toAdmin', …)` reads the
  Retry lead.
- l.506–706 (the door → place table, `toastAt`, `placeNote`) — whole.
- `msq-guard-doors-switch.test.tsx` B5's "a window open" — 24 tests kept; `msq-guard-rollcall.test.ts` R6 — kept.
- No assertion on `whatIsOpen().reason` changed (F2).

## F6's pin — added first, green before and after

`msq-guard-note.test.tsx`, "KR-5 — the one lead left: …": with `OPEN.unsaved`, `guardLead(guardRow('unsaved')!)` is
`{ key: 'retry', words: GUARD_LEADS.retry, names: '.savestat.failed button' }`; then, on a phone, a made-up Retry drawn
where the note would stand at the foot, a refused pick's note reads the Retry sentence and rises to stand 8px above that
Retry. Instead of spying on `toastAt` (no module spy is used in this repo's tests) it asserts the place, which only the
names handed over can give.
- On the old code: written while the before-run was going and caught by it, it failed there on its own last line (it read
  `style.top`; at the foot the note is placed by `style.bottom`) — a fault of the test, fixed; then run alone on the old
  code: **1 passed**.
- On the new code: passed. Two mutations, each put back at once: the names emptied in `guardLead` → the pin fails on its
  first assertion; with that assertion also left out → it fails on the place (702 where 652 is right). So both halves
  hold the hand-over.
- `msq-guard-doors-undo` l.245 (the Undo's "Blocked: press Retry to save your changes, then press Undo again.") is kept
  and passes.

## Pass counts — the working set (F7's set), `--maxWorkers=4`

`npx vitest run msq-guard msq-s2 msq-trk msq-bell msq-s3-display accounts-ui msq-kr msq-night --maxWorkers=4`
- Before (old code): 107 files; **3151 passed**, 1 skipped, 9 todo — plus the pin (failed in that run for the test fault
  above; green on the old code alone) = **3152** with the pin.
- After: 107 files, **3125 passed**, 1 skipped, 9 todo, none failed. 3152 − 3125 = **27**, exactly the 27 words-only
  tests above. (`msq-guard-note.test.tsx`: 66 → 39.)

## The lock runs

- `node scripts/gatelock.mjs status` → free; `node scripts/gatelock.mjs exec "301-guard — KR-5 build" -- npm run build` →
  **PASS** (exit 0; type-check of `src`, tests included, and the bundle; the lock released).
- `node scripts/gatelock.mjs exec "301-guard — KR-5 full suite" -- npm test` → **PASS**: 1292 files, 20915 passed,
  5 expected fail, 21 skipped, 16 todo; exit 0; the lock released.
- `npm run lint:changed` → **PASS**: "no new finding".
- `npm run docsize` → **PASS** ("docsize OK — every record accounted for"; its size lines are the usual deferred ones,
  D29). Run again after this report was written: see the closing line of the reply.

## Readings of mine (each mine, not his rule)

1. **`guardWords` keeps its first argument, typed `string`** (F2 offers it) rather than dropping it: dropping it would
   change `ui/guardnote.ts` (F3: no change there) and the five test callers. With `string`, nothing outside `ui/guard.ts`
   changes; F2's "re-point its five test callers" became unneeded.
2. **`guardLead` answers the Retry lead for any row**, its row argument unread: since D2825 only the change not saved
   refuses, so a refusal's lead is always the Retry note's. A row that never refuses is never asked by the app; the one
   old walk probe that asks for any open row (`q-lib.mjs`, left as it is) would now read the Retry words for it.
3. **The lead context went whole, `page` with it** — the brief names the four out-of-sight fields and `say:`; `page` was
   read only by the "…on the Leave War" / "…on the Tracker" leads, so it had no reader left once those went, and `live()`
   with it. Removed as part of "every lead but retry", nothing else touched for it.
4. **The Part B comment is also on `workSay` / `SAYS`** (the brief asks it for the section helpers, F4 for
   `calendarOver`, `winAbove`, `trackerBehindInfo`): they are unread by the app now too.
5. **The Tracker bridge's `behind: 'info'` carries no Part B comment** — F4 asks for one but forbids any change under
   `src/tracker/`; the ban won. `trackerBehindInfo` and its pinned test say it is kept.

## Left as they are — outside Part A, for the host

- `src/ui/msq-guard-doors-undo.test.tsx` l.19 — a comment still naming `GUARD_UNDO_LEADS`.
- `src/ui/HolidaysPanel.tsx` l.311 — a comment saying the holiday's `say` is read by `guardLead` (Part B's reporter).
- `.claude/rules/decisions/people-accounts.md` l.105 — still states the note's words of D2741, D2813 and D2814; since
  this step no test names D2813 or D2814 (the document check passed regardless). The records are KR-8's.
- `docs/file-map.md` — no file added, removed or renamed; no entry written (the host's records step).
