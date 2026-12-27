# U5 fix round 2 — the narrow read (a fresh blind Opus 5.5, commit 9df141d5d; its final reply, saved by the host, 2 Dec 26)

Model: Opus 5.5 (claude-opus-5-5), as my environment states. I was a fresh, blind reader of commit 9df141d5d ("U5 fix round 2"). I did not open HANDOFF.md, the evidence sheet or any walk report. No repo file was changed: each probe was copied into raptor-port/src/ui/, run alone and deleted at once, and `git status` on src/ is clean.

## Verdict: no findings
Fixes A and B are right and complete for what they set out to fix. Loosening `stillListed` and adding `carried` let nothing through that must still be refused or noted. Every probe I wrote to break it passed.

## Why the loosening cannot reach another squadron's man (by reading)
- **Who the loosening covers.** `samePlace` and `ownStanding`/`ownAsHeld` only treat People, Outgoing and Incoming as one standing.
  - Outgoing and Incoming are built only from the page squadron's own roster (`usersView`: `moving(l.own, …)`).
  - The block excludes anyone on that roster (`blockOf`: `outside()` rejects `listed`).
  - So a man of another squadron can never have two places that both count as "own". For him `samePlace` is the same exact test as before.
  - The one non-own man who stands on People, a Plan holder whose home cannot be read (Pass 0 D6), is never a mover: movers come from `all.own` only.
- **The block fact stays exact.** `seen.at.block === blockAt` in `stillListed`, and `blockAt === rowBlock` in `carriedNow`, are both untouched.
- **A move onto or off the page's own still closes.** `ownAsHeld` vs `ownStanding` keeps doing that: Outgoing to archived, Incoming undone, a home move into a fold, a block man becoming own.
- **The pressed row's own press is unchanged.** `listedNow` is unchanged and still used by `askAgain` (the whole row's Save), the short row's line press and "Edit on 142 →".
- **Only `otherAtPress` reads `carried`.** It applies only when the row is the *other* piece.
- **Where the other press is still stricter than a draw, by design.** For a block regrouping (Plan lowered to View), a draw carries the row into "View only" (R8). At another control's press the row still closes with the note (R8a). Not loosened.

## Twin roads and their tests
All tests below pass on HEAD.

**Fixer's tests (page test file):**
- **Fix A, out of sight:**
  - Outgoing to People at midnight
  - People to Outgoing by the Leave War's door
  - Incoming to People
  - People to Incoming
  - Outgoing to People by Undo
  - archive on the day: closed, silently
  - delete on the day: closed, silently
- **Fix B, at Refuse:**
  - the same-day control
  - Outgoing to People
  - Incoming to People
  - People to Outgoing
  - Outgoing to People by Undo
  - archive on the day: closed, with the note
  - delete on the day: closed, silently
  - a Plan holder in the block, Plan taken: closed, with the note
- **Earlier pins:**
  - R8a, put away by search with his Plan taken (block copy and fold copy)
  - "a press on the screen still showing him under Outgoing … Save refused"

**Mine (written, run and deleted; all passed):**
- **P1:** Ranger in "View only", his View taken unseen, then Refuse: closed with the note, nothing given.
- **P1b:** Hunter's fold copy under "▾ 142", Plan taken unseen, then Refuse: closed with the note.
- **P1c:** Mako in "View only", given Plan unseen, then Refuse: closed with the note, his Plan stands.
- **P2:** Mako in "View only" put away by "zzqq", given Plan, search cleared: not reopened, Plan stands, no note.
- **P2b:** Ranger in "View only", Plan picked, put away, View taken, search cleared: not reopened, nothing given.
- **P4:** Osprey on People with typing; posting out set unseen; his own Save: refused, nothing written, the note. This is the pressed-row twin for People to Outgoing.
- **P4b:** Osprey under Outgoing; posting undone unseen; his own Save: refused, the note.
- **P3:** Fixes A and B together. Osprey's row under Outgoing put away by search; the day passes unseen; Refuse; search cleared: open on People, typing kept, no note.
- **P6:** Hunter in the block put away by search; Plan taken unseen; Refuse; search cleared: not reopened, nothing given, no note.
- **P5:** the add form's road (addWrite, D2962 day-gone path). Osprey under Outgoing with typing; Bandit typed in "+ Add a person"; the day passes unseen; Add: row carried to People, typing kept, no note for Osprey.

**Also run:**
- All 29 `src/ui/msq-s2-*` files: 900 passed, 1 skipped.
- The security reader's 5 proofs, copied in, run and deleted: 29 passed.

## Notes, not findings (tidiness, file for the code read's tidiness note)
1. `PressAt.listed` is now dead. Nothing in `pressPaths` or `otherAtPress` reads `x.listed` any more; `listedNow` reaches the editors through their own `listed` prop.
2. The head comment of `pressPaths` (UsersPanel.tsx, about lines 1766–1771) still says `listed` serves "the other piece of open work — otherAtPress". It is now stale; that is `carried`.
3. The fixer tested Fix B only on Refuse (`outsideWrite`). `giveWrite` and `closeFound` (Give access's press, or a press that found its work changed) go through the same `otherAtPress`. My P5 covers the add form's road; there is no test for Give access's road, but it is the same code.
4. Fix C and the "his question" pin change notes and add pins only; both pass. The contract and squadrons-model lines read correctly.

## What I could not check
- My probes were not run against the code before the fix. That would need repo files changed. Whether P3 would have failed before is reasoned, not run; Fable's proof 1 already showed that road failing.
- Lint: a direct `npx eslint` found no config, and I did not run `npm run lint:changed`. `npx tsc -b` was not run because it writes build files.
- No browser walk and no phone check.
- Whether "any press" in R8a should also cover another control's press is a ruling question, the host's. The fix follows the reading that it covers only the pressed row.
