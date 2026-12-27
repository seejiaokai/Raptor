Model: Fable 5.2 (claude-fable-5-2). U6 fix round 5 done in `D:/wt/a235-u6b`, branch `claude/msq-s2-u6-235b`, two commits on top of `24fcb9a9b`, not pushed. No file outside that worktree touched; the checks lock taken and released.

## R5-1 — the count (a reshape, not a patch) — commit `995174ee8`
**Cause.** `accessChangedSince` judged each changed sign-in ROW by hand and so re-derived a rule the store owns ("no stored sign-in row = the seeded list"). Round 4 patched "nothing → his row" (first save); the mirror "his row → nothing" (that save's Undo, which empties the store back to the seeds) read as a change of every man.
**Fix.**
- `raptor-port/src/state/accounts.ts`:
  - `accountsReadFrom(rows, why?, person?)` — the loader's whole reading in one home (no rows → seed; else `readAccounts` plus the lock-out way back). `accountsLoad` now calls it (behaviour unchanged). `accountRowsNow()` hands out the stored rows.
  - `accessFactsOf(a)` = `JSON.stringify([levelAcct(a), a.name, a.on])` — beside `levelAcct`.
- `raptor-port/src/ui/useraccess-model.ts`: `accessChangedSince` now (1) rebuilds the stored sign-in rows as at the mark (rows now, every later change taken back newest first), (2) walks forward one command at a time, (3) before and after each command that touched a sign-in row reads the sign-ins via `accountsReadFrom` and compares HIS (by `pid`, and by every sign-in id he has held, the mark's included) via `accessFactsOf`. First differing command → changed (so a change put back still counts; a new sign-in, one moved on/off him, a real removal all differ). Grants' path as before. A short-cut: no sign-in row touched since the mark → only the grants check.
- The mark is now `{ at, acct }` — round 4's `facts` and the `known` map are gone. `acct` kept: it is the "sign-in id he held" the count needs (and an existing test reads it).

**The `adminFrom` lead (what I included and why).** The comparison is no longer a hand-picked list: it is `levelAcct(a)` — the one body by which any account reaches the level reader (id, pid, pidFrom, role, master, adminOf, adminFrom) — plus name and on/off. So `adminFrom` (read by `adminRoleHolds`) and `pidFrom` (the day of the link, which a right's start reads) are now counted, and any field `levelAcct` gains later is counted by itself. Left out as no access: the moments (`adminAt`, `masterAt`, `createdAt`), `seenFrom`, `offBy`, `kept`, and `masterFrom` (read by the bell alone, `notices.ts adminThen`). No door changes `adminFrom` alone, so it is tested on `accessFactsOf` itself, not end to end.

**Two decisions worth the host's eye.**
1. The reading includes the loader's lock-out repair (it is the loader's own body), evaluated with today's homes and people on both sides of each command.
2. The count reads rows with a neutral roster (`person: () => undefined`) — the record of changes is rebuilt for sign-ins only, not the roster. Without this, a man deleted since the mark would have his old row dropped by today's "deleted" mark on both sides and read "not changed". Stated in the comment.

**Tests** — all in `raptor-port/src/ui/msq-s2-u6-d3101.test.tsx` (27 → 39). Red first on the tip: 8 failed, each for its stated reason; after the fix 39/39.
- The readers' proofs moved in: Fable 1 (count + whole row), Fable 3 / Opus 1 (count), Opus 1 (whole row), Opus 1b (short row), Astra's proof from its report (2 cases, opened before / after the first save; adapted to this file's world with `neverSaved()`, its premises kept). 7 red → green.
- The Redo pin (passed before, passes).
- New pins: on a never-saved store Hunter's OWN rename undone still counts (passed before and after); a real removal on a saved store still counts, Hunter not (passed before and after); **a sign-in dropped by the store's FIRST save** (Osprey deleted on a never-saved store) — this was RED on round 4 (`osprey: false`; the security reader's "mirror case 7", which it called harmless because the row's own "gone" check stops the Save) and is green now: an extra cure of the same root.
- `accessFactsOf` case for `adminFrom` / `adminOf` / `pidFrom` / name / on / master / pid counted, moments and bell not.
- The four untracked `zz-*-proof*.test.tsx` files ran green against the fix (7/7), then were deleted (their content is in the d3101 file).

## R5-2 — the browser test's strength — commit `e95c2fa28`
`raptor-port/e2e/msq-s2-u6-band.spec.ts` "R4-3 …": the wait for the heading's white after the second press now has `{ timeout: 700 }` (white comes at 120 ms when right, at 1.5 s when the measure is wrong). No sleep added.
- Shown failing: with `hasWay` forced to return true throughout, the test fails with "Timeout 700ms exceeded" at that wait. Reverted (`UsersJumps.tsx` is unchanged in the commits), then passing.
- **A thing to know:** forcing only `hasWay`'s "already on the line" branch to true did NOT fail the test — in this test the "others" heading stands with the page at its end, so it exercises the page-end branch, not the on-the-line branch. The on-the-line branch has no browser test. Not fixed (the jumps' timing was not mine); worth a line in the leads.

## Counts
- `msq-s2-u6-d3101.test.tsx`: 39 passed.
- `npx vitest run src/state/msq-s2 src/ui/msq-s2 kbscroll users-fit onedoor src/state/accounts src/state/lockout src/state/lastadmin`: 76 files, 1975 passed, 1 skipped (before the last small short-cut edit); after it `src/ui/msq-s2-u6*`: 3 files, 224 passed.
- `npx tsc -b`: clean. `npm run lint:changed -- --base HEAD --include-untracked`: no new finding.
- Browser, under the lock, port 4466 (4173 and 4391 were held by others): `msq-s2-u6-band.spec.ts` + `msq-s2-u6-fix2.spec.ts` 16 passed.
- Not run: the full unit suite, a frozen copy, any walk (host's).

## Not fixed / left
- Changes made in another browser tab never reach the record of changes (security reader's note) — unchanged, outside this round.
- `accountsAfter` (the Undo's candidate reader) still has its own one-line "no rows → seed" — it returns raw row images for the gates, a different shape; left as is, could share later.
- The owner's open question (an admin's own Undo stopping his Save) untouched. Note the reshape removes the variant the Fable reader described (own Undo of a change to a DIFFERENT man on a never-saved store closing Hunter's row).

## Proposed §7.11 lesson lines (next after 52)
- 53: A rule the store owns ("no stored sign-in means the seeded list") re-derived by hand in a screen's count was fixed for one direction (the first save) and its mirror (that save's Undo) slipped; a count over the record of changes reads the thing through the store's own reader before and after each command, and every "first save" scenario carries its Undo and Redo twins on a never-saved store.
- 54: A browser test that waits for a sign with no time bound cannot fail when the sign arrives late by the fallback clock; where the timing is the thing tested, the wait is bounded, and the test is shown failing with the measure forced wrong before it is believed.

## Commits
- `995174ee8` U6 fix round 5, R5-1: the count reads his sign-in the store's own way, command by command (a reshape)
- `e95c2fa28` U6 fix round 5, R5-2: the browser test of "nowhere to go" bounds its wait for the white

Rulings: none this session.