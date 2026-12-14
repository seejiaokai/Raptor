# G1 fix round 9 — the security read (rights only)

An exported copy of `128ab1b41`, read blind. I opened no other reader's report and no blanked notes.

**Verdict on rights: no hole found.** Neither change lets anyone do, see or open anything their rights do not allow. Neither writes into the wrong squadron or onto the wrong man. The merge only ever adds checks: it never puts one press's `still` in place of another's. There are no findings. One latent behaviour is filed below as a note.

## What I read
- `G1-DIFF.patch` whole.
- `state/store.ts`: `pressDoor`, `ownOnto`, `setPage`, `ownSquadronFirst`, `ownPageRefused`, `ownSquadronRefused`, `stepPage`, `ownFirst`, `goneSince`, `landOwn`, `landAfterAsk`, `landThrough`.
- `state/guard.ts`: the `GuardOpts` type and `refuse`.
- `state/pick.ts` whole: `goneNow`, `stands`, `pickFrom`, `afterAsk`, `closeThenPick`, `trackerAtDoor`.
- `state/doorwait.ts`: `discardFirst`.
- `ui/UsersPanel.tsx`: `mayEditOn`, `editOnHome`, `editOnPress`, `rowLocks`.
- `ui/adminopen.ts`.
- `leavewar/sync.ts`: `openWarAt`, `openNewPeriod`, `openInputWindow`, `openInputsPage`.
- `leavewar/ui/sheetask.ts`: `askWarSwitch`.
- `state/belltap.ts`: `requestTap`.
- `ui/topstate.ts`: the line tap, `openInputOnPage`, the bug-report tap.
- `ui/interactions.ts`: the OIL-period create.
- How a deletion is marked, in `state/person-delete.ts` and `state/accounts.ts`.

## Item 2 — the merge at the page door (`state/store.ts`, lines 282–292)

### Every caller that reaches `pressDoor` with no door named, and what the merge does to each
1. **`ownPageRefused(p)` with no door and no options.** Callers: `openWarAt` (`leavewar/sync.ts:1812`), `openNewPeriod` (`:5102`), `openAdminUsers` (`ui/adminopen.ts:20`). No options are handed, so `ownOnto` returns the kept door unchanged, as before.
2. **`setPage(p, o)` on the other squadron's road, `o` naming no door:**
   - **`openNewPeriod` (`:5116`) hands its own `still`. This is the only call the merge changes.** Its first statement (point 1) has just recorded `{ door: 'page', opts: {} }` for the turn, unless an earlier press in the same synchronous turn recorded one. So the merged door is in effect a fresh page door carrying its `still`: nothing wrongly refused, no `gone` (it hands none), nothing of the kept door lost.
   - `openAdminUsers` with an empty `pass` (Quals' "+ Add person"; `UsersPanel`'s landing), `openInputWindow`, `openInputsPage`, the Drawer and Shell links, `Login`'s `back`, `WelcomeBack`'s "Check my quals", `probe-bridge`. None hands options, so all are unchanged.
   - `logout` (`discard` only) and `interactions.ts:1949` (`discard` only, and its page is always offered). Neither has a `still` or `gone`, so both are unchanged.
3. **`ownSquadronFirst` with no door:** no caller in the app. `topstate` names `'line'`.
4. **`stepPage`:** `pressDoor(undefined, undefined)`, unchanged.
5. **Every caller that hands a `still` and names its door** (the bell `'bell'`, bell lines `'line'`, the OIL card `'card'`, `openInputOnPage` through each of these) builds a fresh door. The merge never touches them.

**No button today makes a second press in the same synchronous turn before `openNewPeriod`.** The Calendar's two buttons call it straight from their own click. The recorded press is cleared on the next microtask (`queueMicrotask`), so it does not outlive the click.

### Can one press's `still` stand in for another's rights check, or drop one?
**No.** Where both doors have a `still`, `ownOnto` judges both: `() => was() && own()`. Where they are the same function, it judges it once. Where only one has a `still`, that one is kept. So the merge can only refuse more, never less.

The rights checks themselves (`refuse`, the pick's `mayRead`, the Leave War sheet's own Create check) are never carried in `still`, so the merge cannot remove them. The kept door's name, line, `skip`, `discard` and `asks` stay the first press's, exactly as before the change. The copy never changes the recorded press itself.

`goneSince` (after the card and after a save), `landOwn`'s Tracker question (`kept?.opts.still`) and `landAfterAsk` all read the merged `still`. I checked this and found nothing that reads the old one.

`openNewPeriod`'s own `still` checks three things: the same person is signed in, his own squadron is unchanged, and Create is not refused (`createWarProblem` includes "an admin"). So a sign-out and sign-in, or a right lowered, while the card stands now stops the press before anything closes. Before the change, that `still` was dropped on this road. Even then nobody gained a right: the sheet asked for still checks Create itself, and "the ask grants nothing".

**Proof, run** (`sec10-merge.test.tsx`, kept in my scratch folder, copied in, run, deleted; 3 of 3 pass). It plants a door-named press with its own `still` and `gone`, then calls `openNewPeriod` in the same turn, with Hunter on 150 and Help typed:
- (a) the planted press no longer stands → Discard closes nothing, still 150, no new-period ask;
- (b) the planted press stands, and a period is made over the dates → Discard closes nothing;
- (c) control, both stand → 142's Leave War.

### Filed note — not a finding: no current caller reaches it
After the merge, a `gone` is no longer tied to the `still` that failed:
- the caller's `gone` replaces the kept door's;
- where the caller has no `gone`, the kept door's `gone` runs when the **caller's own** `still` fails.

Proof (b) shows the second: the planted press's `gone` ran once for `openNewPeriod`'s own failure.

For a bell line as the kept door, that `gone` is "run the whole tap again". The tap re-judges itself from the start, so it gains no rights, but it could open the line's page for a press that did not fail. Only a same-turn pairing of a door-named press with a door-less caller that hands a `still` can reach this. **No code in the app makes that pairing today**, and the roll-call test (`msq-guard-rollcall.test.ts`) would only see the case where the merge is taken out.

If the host wants it closed: build the merged `gone` as `() => { if (was && !was()) k.opts.gone?.(); else opts.gone?.() }`, so each press's own `gone` runs for its own failure. Then add a planted test like (b), expecting no kept `gone`.

## Item 1 — `mayEditOn` (`ui/UsersPanel.tsx:1086–1089`)
- **A deleted man is refused on every road.** I checked each:
  - the first check (`editOnPress`, line 1106);
  - the pick's `still` (line 1115). `pickFrom`'s `goneNow` judges it after the card, after a save wait, inside the Tracker's question (`trackerAtDoor(u, () => stands(u, opts))`), in `afterAsk`, and twice in `closeThenPick`, all before anything closes;
  - the landing (line 1109).

  `mayEditOn` reads `adminOfUnit(home)` fresh each time. So a right lowered, or a different person signed in (`me() === who`), stops the press the same way.
- **The deletion mark is read safely.** The delete writes all four marks at once (`person-delete.ts:202`). `!man.deleted` is a truthiness check, so it also refuses a malformed `deleted: 1`, which `perms.ts:2662` warns about for `=== true` checks.
- **Nobody is wrongly refused.** Archived men pass. Every short row already reads its man through the same `P()` from `PEOPLE` (`PersonRow`), so another squadron's man is found. A man posted in or out today is judged by `homeOn(pid, today)` exactly as before. Placeholders ("special") never have a row on Admin → Users.
- **Rights:** the link is still drawn only for an admin of the man's home that day: its own admins, a Plan holder or a master admin. The landing opens only that squadron's Admin → Users, through `openAdminUsers`. On 142, that is the same-squadron road, with no `pressDoor` involved.
- **The same gap elsewhere:** I looked for it. The bell's posting line (`topstate.ts:330`) and squadron-plan line (`topstate.ts:228`) already turn away a deleted or placeholder man. I found no other place that opens a man's row on his home squadron's judgment alone.

## The tests (security view)
- **I ran the six G1-fix9 tests in `msq-guard-fix8-stands.test.tsx`: 6 pass.** Each asserts its premise before the press: the man deleted while his home history is unchanged, the card standing, the Tracker's question up.
- **The re-pointed D11 test is sound.** Hunter is 142's admin, so his own `still` stands and the test still proves its point: a landing stopped by a save. Ranger's new test asserts the card before Discard and checks that his window survives. That is the correct outcome for a member, for whom Create refuses.
- **The roll-call scan in `msq-guard-rollcall.test.ts`** checks the text of the merge. Its own plants (merge out; `gone` left out) prove it reacts. Being a text check, it does not prove the behaviour; proof (a) above does.

## Explicit negatives
- No change touches OIL, a published record, a save, or which squadron or man is written to.
- No path lets a member, a View holder, a Plan holder, an admin of another squadron or a master admin open a page or row they could not open before.
- I found no stale `still` surviving a sign-out or sign-in: `openNewPeriod` and the "Edit on 142 →" pick both check `me() === who`.

## Tidiness note (filed, not fixed)
1. **Is anything named unclearly?** `was` and `own` in `ownOnto` are terse. The file's comment carries the meaning.
2. **Is anything doubled?** `mayEditOn` now repeats the deleted-or-placeholder test that `topstate.ts:228` and `accounts.ts:248` (`personOk`) each have. One shared reader would keep them from drifting.
3. **Does anything do more than its name says?** `ownOnto` merges `still` and `gone` together. The `gone` half changes which press's `gone` runs (the filed note above), which its name does not suggest.
