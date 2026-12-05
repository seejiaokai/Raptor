# S2 step U5, Pass D — the records (documents only)

Run on **Sonnet 5.5 (claude-sonnet-5-5)**, checked at the start. Worktree `D:/wt/a232-u5`, branch `claude/msq-s2-u5-232`.
Documents only; nothing under `src`, `e2e` or `.claude/` touched; nothing committed, staged or pushed; no lock.

## Files changed

- **`raptor-port/docs/ui-contracts.md`** (§Admin → Users — one door):
  - The Filter paragraph's "Showing n of m" now says People's own men alone, the search narrowing its "of" (D3081, D3085).
  - "The other squadrons, folded": the stale "a Plan holder stands on People and under his home's heading too" is replaced by
    the block; the page's order is now Waiting, People, Archived, Outgoing, Incoming, "From other squadrons" (with "View
    only"), then the squadron headings, rule B over them only where a group above shows; the Plan line's tap lands in the block.
  - A new paragraph, "The groups above the squadron headings", written as how it works now: the headings and their
    markup (`data-group`, containers); who stands in the block (Plan holders, other squadrons' master admins; "View
    only"; a suspended holder stays; a home that cannot be read stays on People; the count); Outgoing and Incoming (the
    squadron's own men, one posting reader, his full People row, opens in place, Incoming too, by date, one place,
    People's count and "Showing" without him, other pages' counts whole); shown once while searching and the open row
    following (D3084); the folds and their defaults, the one fold rule, E9h; D3085's line; the 18px first-line gap; the
    day a posting lands; the guard's block fact (R8a) and the note on every refused press; the landing (R9). Cites D-numbers
    as the file does; no "U5" history.
- **`raptor-port/docs/feature-impact.md`** §4 drift-seams: the U4 line's "(U5's three)" corrected, and one line added — the
  block's members through one grant reader and one matcher, the guard's Plan fact is the block standing (`blockAt`) not
  People, the posting groups and the tag read `postingAheadOf`, a new group joins the model's one `order`.
- **`raptor-port/docs/notifications-register.md`**: no new line; the Plan line's "what a tap opens" now lands in "From
  other squadrons" (a Plan holder or master admin) or "View only", and the old "wait on U5" is gone.
- **`raptor-port/docs/file-map.md`**: one new top entry for chat 232 — the two new test files, the six pass reports
  (0, A, B1, B2, C, D) and the changed files.
- **`OUTSTANDING.md`**: `[MSQ-S2-U3-LEADS]` lead 1 gains the four new folds, lead 3 marked changed by U5 (People only),
  lead 7 left as it is with B1's test named; `[MSQ-S2-U4-LEADS]` lead 8 (the midnight test owed) marked built in U5's model
  test, and its priority line corrected; new item `[MSQ-S2-U5-LEADS]` (six leads: unrun browser tests, the Transfer
  step's held half, the flipped pins, the dropped Hunter case, tidiness notes, the drawings' "· 4") and its line in the
  priority list above U4's.
- **`raptor-port/docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md`** §21.2's U5 row: marked built on
  `claude/msq-s2-u5-232` (passes A–C), FULL check owed.
- **`data-schema.md` / `data-model.md`**: unchanged — nothing saved changes.

## Where a report and the code differed

None that changed what I wrote. Checked in code: `postingAheadOf` (`leavewar/sync.ts`), `blockAt` (`UsersPanel.tsx`), the
`od-gnomatch` class, the words "Nobody from another squadron plans or views 149.", "View only · n person/people", and the
18px rule for People, the Archived fold and `.od-grp` (`postout.css`). B1's open item 1 (the Archived gap) is closed by
its own "Fix after" section; I followed that. The landing's order (block, "View only", then Outgoing / Incoming /
People / the home heading) is written from `landFold` and `openPlace`; the brief's older "`out` / `in`" place keys are
`'outgoing'` / `'incoming'` in the code.

## docsize

`npm run docsize` from `D:/wt/a232-u5/raptor-port`: "docsize OK — every record accounted for." Its size line reads "OVER by
562, deferred (D29)" — the known one.
