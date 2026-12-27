Model: Opus 5.5 (claude-opus-5-5)

# U4 fix round 3: report (worktree D:/wt/a225-u4, branch claude/msq-s2-u4-225)

Both new faults from round 2's narrow read are fixed. Tests went red first, then green. Nothing is committed, staged or pushed, and HANDOFF.md was not read or touched.

## The red tests
All are in `raptor-port/src/ui/msq-s2-page.test.tsx`, R3a block, after round 2's tests. Rounds 1 and 2's tests are unchanged.

They share one opening, `heldOnMerlin`: Kestrel types "merlin", opens Merlin's row, types "Wizard" and clears the search. The opening asserts that the fold is held open on his row.

- **P2:** "zzqq" — held, counted, no note; cleared — open on his row, "Wizard" there.
- **P2 (a tick):** ticking Personnel hides him — held, counted, no note; unticked — open on his row, "Wizard" there. This one is extra; the reader named the tick path.
- **P3 (R3a's pin):** his press on "▾ Archived" folds the fold over the row — held, counted, no note; opened again, "Wizard" there.
- **P4:** another Admin card and back — open on his row, "Wizard" there, counted, no note.
  - To make this possible, the test helper `Live` now takes `away`, and `panel()` gains `away(b)`, which redraws the page with `shown={!b}`.
- **Control for P2:** the fold opened by his own tap, his row open, "Wizard" typed; "zzqq", then cleared — open, "Wizard" there. It passed on the old code, as it should.
- **Finding 2:** Merlin and Osprey both archived, the fold held open on Merlin's row; Osprey's row pressed — Osprey open, the fold still open, no note; Cancel — the fold shut, as he left it.

**Failing output on HEAD** (run filtered to these tests: 5 failed, 1 passed — the passing one is the control):
- P2: `hidden by his search: expected { counted: false, notes: +0 } to deeply equal { counted: true, notes: +0 }`
- P2 (a tick): `hidden by his tick: … "counted": true / + "counted": false`
- P3: `- "counted": true, + "counted": false` (fold `['false', false]`, notes 0)
- P4: `away: still counted: expected { counted: false, notes: +0 } to deeply equal { counted: true, notes: +0 }`
- Finding 2: `- fold ['true', true], notes 0, ospreyOpen true` / `+ fold ['false', false], notes 1, ospreyOpen false`

## The fix (`raptor-port/src/ui/UsersPanel.tsx`)

**Finding 1 — I took the reader's main fix, not the alternative.**
- `stillListed` now asks `rowInView(v, pid, true)`, and `archOpenIn` is deleted.
- I went one step further: `ListAt` no longer carries `arch`. The fix leaves it unread, so its two writes (in the judge and in `toggle`) and the `{ folds: … }` passed to `usersView` in `stillListed` are gone too.

Why this one:
- The list as it stood is taken only on a draw where the row is on the page: pressed open, drawn, or opened by a landing (a landing opens an archived man's fold for him).
- So the fold was open then, whatever held it open. The only question left is whether his search and ticks as they stood still keep him in the archived list.
- The alternative — recording the hold in `ListAt` — is fragile. `toggle` records the list before the hold exists, and the judge refreshes the record only when a field of his own changes, which the hold is not. The record would read "not held" exactly when it matters.
- For a man who is not archived, nothing changes: the archived list never holds him.

**Finding 2 — the reader's fix.**
- In `toggle`, right after `setOpenAt(at)`, I added `setArchOver(P(pid)?.archived ? pid : null)`.
- His press is on a row the open fold draws, so the hold passes to the man pressed in the same write. The next draw no longer lets the hold go before taking it.
- A press on any other man's row clears the hold; the draw-time letting-go would have done the same.

**Comments corrected** so they match the code:
- `ListAt`'s comment block.
- The older "remembers his search, his ticks and his fold" passage.
- `stillListed`'s comment.
- The `archOver` declaration.
- The hold's block above `archMan`.
- The draw-time take/let-go comment.

## Green
- `msq-s2-page.test.tsx` whole: 42 passed, 1 skipped (the KR skip that was already there).
- Every test file that mentions UsersPanel or usersfilter-model (33 files), plus accounts-newperson, onedoor-users and msq-guard-open (the brief names them, though they do not mention either), plus msq-s2-u3-edit (rounds 1 and 2 ran it): **37 files passed, 1062 tests passed, 1 skipped, 0 failed.**
- `npx tsc -b` from `raptor-port/`: exit 0.

## Pins changed
None. R3a's tests, rejudge3, rejudge5, and rounds 1 and 2's tests are all green and unchanged.

## Not done, or worth knowing
- No browser test, no build, not the whole suite, and the code check (`lint:changed`) was not run — the brief asked for none of them.
- The 37-file run was started in the foreground, but after 180 s the tool moved it to the background by itself. I waited for it to finish and read its full result above; it was not re-run.
- The checks lock was held by another chat's walk (claude/al-look-build-229). This run is a unit run of named files, not the full suite and not a browser test, so it needs no lock and builds nothing.
- The phone list-of-cards path is assumed to behave like P4 (it goes through the same page-shown switch); it was not run.
- Files touched: `raptor-port/src/ui/UsersPanel.tsx` and `raptor-port/src/ui/msq-s2-page.test.tsx`. `usersfilter-model.ts` is unchanged. The red output is saved at `C:\Users\User\AppData\Local\Temp\claude\2ddc9149a0da92fe\377ed7bf-8c93-4c85-aaf8-fcb044985ab7\scratchpad\red.txt` and the green output at `C:\Users\User\AppData\Local\Temp\claude\2ddc9149a0da92fe\377ed7bf-8c93-4c85-aaf8-fcb044985ab7\scratchpad\green.txt`.