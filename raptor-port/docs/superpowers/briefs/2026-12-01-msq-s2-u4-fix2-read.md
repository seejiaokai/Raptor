Model: Opus 5.5 (claude-opus-5-5)

# Narrow read of fix round 2 (6f1cd2457, worktree D:/wt/a225-u4): the fresh, blind Opus reader

**Verdict:** the fix does close findings A and B, and it leaves the squadron folds untouched. But it breaks two things that round 1 had right.
- **Fault 1:** `stillListed` does not know about the new hold. So an open archived row that is held open only by the hold gets closed silently, and his typing is dropped, as soon as anything puts it out of sight. That includes his own press on "▾ Archived", which breaks R3a's pin.
- **Fault 2:** pressing a second archived man's row in a fold that is held open on the first man shuts the fold and gives the "changed while it was open" note.

All five proofs pass on round 1's page, so both faults are new in round 2. The fix below is two lines. I ran it on a copy of the page: my proofs went green, and 12 existing test files passed (the Archived fold's files that import the page directly).

## Finding 1 (high: work dropped silently; breaks R3a's pin and R7): the held row is closed by `stillListed` once it is out of sight

**How it happens:** with no search typed, the Archived fold is now open only because of the hold (`held: ARCHIVED`). His no-search tap stays false. The "list as it stood" is recorded on that draw as `{q:'', arch: folds}`, and the hold is not recorded with it. `stillListed` (UsersPanel.tsx l.1503–1509) then recomputes the view without the hold. In that view the fold reads as shut, so `rowInView(v, pid, archOpenIn(v))` gives false. `useOpenWorkJudged` treats that as `lost` (l.1573) and closes the row with no note.

**Scenario:** the shared opening for P2–P4 is: Kestrel types "merlin", opens Merlin's row, types "Wizard" and clears the search. This is the fixed case: the fold stays open on his row. From there:
- **P2:** he types "zzqq". The row is closed at once. Clearing the search does not bring it back, and "Wizard" is lost.
- **P3:** he presses "▾ Archived". The fold shuts and the row is closed; counted is false. R3a's pin requires the row to stay held and counted.
- **P4:** he goes to another Admin card and comes back. The row is gone.

The same happens with a Filter tick that hides him, and after Save name out of a search followed by any of these steps.

**Output on HEAD** (`zz-fix2read-proof-1`):
```
P2: AssertionError: counted while hidden: expected false to be true
P3: - "counted": true,  + "counted": false   (fold ['false', false], notes 0)
P4: - "box": "Wizard", "counted": true, fold ['true', true]
    + "box": null, "counted": false, fold ['false', false]
control (fold opened by his own tap, "zzqq", cleared): passed
Tests 4 failed | 1 passed (5)
```
The same file run against round 1's page (8cb112fef): `Tests 5 passed (5)`.

**Fix (UsersPanel.tsx l.1506):** change `return rowInView(v, pid, archOpenIn(v))` to `return rowInView(v, pid, true)`, and delete `archOpenIn` (l.1499), which is then unused.

Why this is exact:
- `at` is taken only on a draw where the row is on the page, so for an archived man the fold was open then.
- Recomputing with the same search and ticks: a search still typed opens the fold on its match (a press during the search is never on record, because `at` was taken while the fold was open). With no search, the fold was open by his tap or by the hold.
- So the fold's open state adds nothing to the question except this one wrong answer.
- For a man who is not archived, the archived list never holds him, so nothing changes for him.

**Alternative:** record the hold in `ListAt` and pass `held` to `usersView` in `stillListed`.

## Finding 2 (medium): pressing another archived man's row in a fold held open on the first shuts the fold, with the note

**Scenario:** Merlin and Osprey are both archived. Kestrel types "merlin", opens Merlin's row and clears the search, so the fold is held open with both men in it. He presses Osprey's row.

**What happens:**
1. On that draw, `archOver` is still Merlin, so `archHeld` is false.
2. With no search and his tap false, the fold is drawn shut, so `drawn` is false.
3. The seen state from `toggle` says the row was drawn, and nothing of his own changed. The judge therefore reads "left the list by no act of his", closes Osprey's row and shows the note.
4. The hold is let go, and is never taken for Osprey.

**Output on HEAD:**
```
- "fold": ['true', true], "notes": 0, "ospreyOpen": true
+ "fold": ['false', false], "notes": 1, "ospreyOpen": false
```
It passes on round 1's page.

**Cause:** UsersPanel.tsx l.2201–2202. The hold is let go on the first draw for the new man, before it can be taken.

**Fix:** in `toggle`, right after `setOpenAt(at)` (l.~2230), add:
```
setArchOver(P(pid)?.archived ? pid : null)
```
His press is on a row the open fold draws, so the hold passes to that man in the same write.

## Both fixes checked on a copy of the page (deleted afterwards)
- My proofs P1–P4 and the control: 5 passed.
- These existing files, each run alone against the copy, all passed: msq-s2-asis 24, msq-s2-page 36 (plus 1 skip that was already there, the KR test), rejudge 23, rejudge11 11, rejudge2 52, rejudge3 39, rejudge4 110, rejudge5 83, rejudge6 21, rejudge7 14, rejudge8 34, msq-s2-u3-page 37.
- I ran no `tsc -b`. The only new unused name is `archOpenIn`, which the fix deletes.

## Explicit negatives (on HEAD)
- **The write during the draw:** it cannot loop. At most two settles happen: let go to null, then taken for the man. Both depend only on `editing`, the store and `archOver`.
- **Strict mode:** it is pure under strict mode. A StrictMode proof (narrowed search, cleared, Save name out of the search, cleared, Cancel) passed 1/1.
- **Lag:** apart from finding 2, no frame shows the fold shut. `archHeld` is false at once when the row closes, and the hold is taken on a draw where the fold is already open.
- **The hold never acts on a later row:** it is keyed by the man and let go on any draw where the open row is not his. That covers Cancel then reopening, another man, Restore (pinned), Archive from People (pinned), a squadron pick (the row closes), a landing for another man (the row closes), and Undo of the archive (he is no longer archived).
- **A bell for the open archived man:** the landing writes his tap itself, so the fold is open whatever the hold.
- **Findings A, A2, B and B2:** closed, as the new tests show.
- **His press on "▾ Archived":** it still folds the fold over the row, held and counted, when there is a search, or no search with the fold open by his tap. With no search and the fold open only by the hold, it does not hold the row (finding 1).
- **`listedNow` and `rowInView` for `drawn`:** both read `archOpenNow` from the view that includes the hold, so they agree with what is drawn. Only `stillListed` disagrees (finding 1).
- **The squadron folds:** unchanged. `held` is `heldPlace ?? …`, `heldPlace` is always null for an archived man, and ARCHIVED matches no squadron key. "Nobody matches." and the two rules read `shows` and rows, never `open`.

## What I could not check
- No browser test, no build and no `tsc -b`.
- I did not run the other test files that import the page indirectly (accounts-newperson, onedoor-users, postout-landing, msq-guard-open) against the fixed copy.
- The phone list-of-cards path is reasoned to behave as P4, not run.

## Files
I made proof files `zz-fix2read-proof-1…4`, copies of the old and fixed page, and `-c-*` copies of the test files, all in `raptor-port/src/ui/`. All are deleted. `git status` now shows only `raptor-port/.tmp/`, which was there before me.