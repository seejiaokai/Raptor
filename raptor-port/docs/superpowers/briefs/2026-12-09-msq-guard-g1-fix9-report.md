# G1's ninth fix round — a man deleted under "Edit on 142 →", and a `still` the page door dropped: the builder's report (chat 332, 9 Dec 26)

The brief: the coordinator's prompt (chat 332, `D:/raptor-work/332/g1-fix9-builder-prompt.md`), over the three blind reads of
fix round 8 (`D:/raptor-work/332/reads9/g1i-read-{astra,security,opus}.md`). Built by a fresh Fable 5.2 (his D2233: a fault a
fix meant to close, come back, is Fable's to fix) on `claude/msq-s1-guard-6ae5e1`, in `D:/raptor-work/chats/guard-323`, from
`bacebeaf4`. Nothing pushed.

## Status

**Both: READY FOR INDEPENDENT REVIEW.** Each reproduced red first, as the host had; neither was a false positive.

## What it does now, in plain words

1. **"Edit on 142 →"**, pressed on 149's Admin → Users with "Add a person" typed — "Discard what you typed?" stands; meanwhile
   another admin deletes the man. Now Discard keeps "Add a person" as typed and stays on 149. Before, Discard dropped the form
   and went to 142, where he has no row. The same with unsaved Tracker edits ("Discard them" is now a Stay, the chart edits
   kept), and with the press waiting for a save (nothing is picked once the save lands).
2. **The Leave War's New-period window asked for from a squadron he only views** — a call no button makes today (both callers
   are the Calendar's buttons, and the Calendar is never up there). Help's report typed, the card stands, a period made over
   those dates meanwhile. Now Discard keeps Help as typed and asks for no new period. Before, Help's report went and the Leave
   War opened with nothing asked.

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 1 | `fc2fef389` | `ui/UsersPanel.tsx` — `mayEditOn`, the one test of the press's target, also requires a current person record that is not deleted and not special. It is the same function at the first check, in the pick's `still` (every wait) and at the landing. An archived man is not turned away; the same-signed-in-person check is as it was | `ui/msq-guard-fix8-stands.test.tsx` +4: the form, the chart, the save wait, the save wait's control |
| 2 | the commit that carries this report (the one after `fc2fef389`) | `state/store.ts` — `pressDoor`, reusing the turn's kept door for a caller that names none, merges that caller's `still` and `gone` onto a copy of it (`ownOnto`) | the same file +2 (the direct call, its control); `ui/msq-guard-rollcall.test.ts` +2; `ui/msq-guard-drops.test.tsx` 1 re-pointed, +1 |

Tidiness (item 3): the stale header comment on the "Edit on" press — one sentence of step 3 now says the pick itself stops
after a wait (in item 1's commit). `bellTap`'s `carried` parameter: **left** — taking it out touches three places in
`ui/topstate.ts` (its signature and the two calls that pass it on), not one line.

**One older test re-pointed** (item 2's commit): `ui/msq-guard-drops.test.tsx`, D11's "openNewPeriod from a squadron he only
views". It called the function as Ranger, a member, for whom Create refuses. With the `still` no longer dropped, his press
stops after the card before anything closes, so the landing the test is about is never reached (it failed: his window was
still open). Its caller is now Hunter on 150, whose press stands, with the same expectation; Ranger's case is a new test
beside it (Discard closes nothing, his window as typed, no ask). No assertion loosened. No roll-call row re-pointed.

## Failing-first evidence

Logs in `D:/raptor-work/332/gfix9/`.
- **1** (`i1-red.txt`, on `bacebeaf4`'s code): 3 of 4 failed — the form: `['u142', 'admin']` for `['u149', 'admin']`; the
  chart: `['u142', false]` for `['u149', true]`; the save wait: `unit: 'u142'` for `'u149'`. The control passed. Green after
  (`i1-green.txt`).
- **2** (`i2-red.txt`, on `fc2fef389`'s code): the direct call failed — Help was `['leavewar', null, null]`, as the host saw;
  its control passed. The roll-call's two new tests failed too (the merge's text not there). Green after (`i2-green.txt`).

## The builder's readings (none is his rule; none tagged in the code)

1. **Where the reused door already has a `still` of its own and the caller hands another, both are judged** (the press stands
   only if both say so). The brief says "merge"; replacing the first with the second would drop a check, so both are kept. No
   call today has both.
2. **The caller's `gone` takes the kept door's place** where the caller hands one; the kept door's own stays otherwise. No
   call today has both.
3. **"Not deleted, not special" only.** An archived man is still let through, as the brief asks. A man whose record is
   missing altogether is turned away too.
4. **A direct call by one for whom Create refuses (a member) now keeps his open window after Discard.** Before, Discard
   closed it and the landing went on. It follows from the function's own check being kept; no button reaches it.
5. **The man deleted says nothing of its own**, as fix round 8's reading 2: the page is drawn again, so its own rule closes
   his short row.

## Not changed, noted

- **Opus's L1** (the Calendar's buttons say nothing when the dates were covered) and **L2**: not changed, as briefed —
  readings for the owner.
- `AdminPage.tsx`, `guardnote.ts`, `topbits.tsx`: not touched.
- The roll-call's new line is a text check of `pressDoor`'s and `ownOnto`'s bodies. With the merge out it names every call of
  the page door that hands a `still` with no door on the call (four today: `openNewPeriod`'s, and the three helpers that hand
  on their caller's opts), and a planted one.

## Words a person sees

None added, none changed.

## Re-walk steps for the coordinator (phone = his iPhone 402 × 874, desktop = 1536 × 864)

1. *Two admins, or one person and a second device signed in as another admin; desktop and phone.* Hunter on 149's Admin →
   Users: "Add a person" with a callsign and initials typed; Ranger's short row opened under "142"; press "Edit on 142 →" →
   the card. The other admin deletes Ranger (142's Admin → Users, his row, Delete). Discard. Expected: still 149, "Add a
   person" as typed, Ranger's short row gone, no second card. **Needs two admins.**
2. *The same, with unsaved Tracker edits instead of the form.* Press "Edit on 142 →" → "Save them before switching to 142?";
   the other admin deletes Ranger; "Discard them". Expected: still 149, the chart edits kept. **Needs two admins.**
3. *One person, one device — the control.* Step 1 with nobody deleted: Discard goes to 142, his whole row open. **Walkable
   alone.**
4. *Item 2 cannot be walked:* no button reaches it. Its hold is the two unit tests. The Calendar's two buttons on their real
   road are fix round 8's steps 4 and 6, unchanged — worth one pass of step 6 (dates still uncovered: the Leave War with its
   New-period window). **Walkable alone.**

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/332/gfix9/`.

| Check | Result |
|---|---|
| Each item's new tests | PASS — `i1-green.txt` (the file and `msq-s2-u3-edit`: 30 passed); `i2-green.txt` (the file 18, the roll-call 82: 100 passed) |
| The neighbours by path filter, under the checks lock — `src/ui/msq-guard-`, `src/state/`, `src/ui/msq-s2-u3`, `src/tracker/msq-`, `src/ui/topstate`, `src/ui/Holidays`, `src/ui/holidays`, `src/ui/Users`, `src/leavewar/ui/warask` (`final-neigh.txt`) | 305 files: 4829 passed, 1 expected fail, 9 to-do, **1 failed** — the older test in `ui/msq-guard-drops.test.tsx` named above (a direct call as a member, whose press never stood). Re-pointed, with the member's case added beside it; its file then run alone (`drops.txt`): **90 passed**, 2 to-do. The whole filter was not run a second time; no app code changed after it |
| Under the lock: `npm run build` (`final-build.txt`) | PASS |
| Under the lock: `e2e/msq-guard-discard.spec.ts`, every project (`final-e2e.txt`) | PASS — 62 passed, port 4395 |
| `npm run lint:changed` (`lint.txt`) | PASS — "no new finding" |
| `npm run docsize` (`docsize.txt`) | PASS — "docsize OK — every record accounted for" (its standing note, "OVER by 1634, deferred (D29)", is the branch's) |
| The full unit suite | NOT RUN, as briefed (the coordinator runs it) |

No browser case was added: each case is held by unit tests that press the real controls in jsdom, or (item 2) call the
function directly, no button reaching it.
