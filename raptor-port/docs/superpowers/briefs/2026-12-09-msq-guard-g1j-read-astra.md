**Astra — read an exported copy of `128ab1b41`, blind.**

**No concrete production defect found in this ninth-round change.** The deleted-person check covers the relevant waits, and the reused page door now retains the caller’s validity check without changing the recorded press.

This is a code-read conclusion, not a test pass. The permitted test run stopped before collecting or executing tests because the read-only sandbox denied creation of its temporary directory. I changed no files, committed nothing and pushed nothing. I did not seek the blanked material elsewhere.

**1. “Edit on 142”**

The change at [UsersPanel.tsx:1086](D:/raptor-work/332/rc10/raptor-port/src/ui/UsersPanel.tsx:1086) correctly distinguishes a current, editable person from somebody whose home history remains after deletion.

I checked these routes:

| Route | Result from the code read |
|---|---|
| First press | The row is judged again, then `mayEditOn` checks that the person exists, is neither deleted nor special, still belongs to the destination today, and the viewer remains its admin. |
| Discard card | Answering Discard returns through the pick’s validity check before closing the typed form. A deleted target stops it. |
| Save already waiting | When the save succeeds, the pick runs its checks again. Deletion stops the pending pick. |
| Tracker question | The combined check reaches the Tracker question. It runs **before** Save or Discard affects chart edits. A deleted target therefore produces the equivalent of Stay. |
| Save started by closing | The final check before entering the destination also checks the target. Forms already closed before that save remain closed; this change does not promise to restore them. |
| Landing | The destination and person are checked once more before requesting the whole row. |

The relevant continuation checks are at [pick.ts:132](D:/raptor-work/332/rc10/raptor-port/src/state/pick.ts:132), [pick.ts:164](D:/raptor-work/332/rc10/raptor-port/src/state/pick.ts:164), and [UsersPanel.tsx:1105](D:/raptor-work/332/rc10/raptor-port/src/ui/UsersPanel.tsx:1105). The Tracker checks validity before either destructive answer at [core.js:145](D:/raptor-work/332/rc10/raptor-port/src/tracker/app/core.js:145).

**I found no new rejection of an archived person.** The predicate deliberately does not reject `archived`. The landing can open the archived row. Existing checks against a stale row at the initial press still apply.

Posting dates remain governed by `homeOn(pid, todayIso())`:

- A transfer effective today invalidates the old destination.
- A future transfer does not prematurely invalidate today’s destination.
- A post-out that archives the person without changing their home does not become a deletion.
- A post-in effective today is judged against today’s home and current admin rights.

I also checked the neighbouring person-target checks: the Users row judge, row-opening checks, posting notices and Plan notices. They already reject deleted targets. Plan notices additionally reject archived targets because their destination differs. **I found no second instance of this deletion gap in those neighbouring routes.**

**2. Reusing the recorded page door**

At [store.ts:282](D:/raptor-work/332/rc10/raptor-port/src/state/store.ts:282), the merge:

- Requires both predicates when both exist and differ.
- Calls a shared predicate only once per evaluation when both references are identical.
- Uses the caller’s `gone` when supplied; otherwise retains the recorded callback.
- Preserves the recorded door, line, discard answers and other options.
- Returns a copy when adding either callback, leaving `PRESSED` unchanged.

The no-door callers and their consequences are:

| Caller or route | What happens with an already recorded press |
|---|---|
| `openAdminUsers`’ preliminary `ownPageRefused` | Supplies no options. Reuses the recorded press unchanged. |
| `openWarAt`’ preliminary `ownPageRefused` | Supplies no options. Reuses it unchanged. |
| `openNewPeriod`’ preliminary `ownPageRefused` | Supplies no options. Reuses it unchanged, or records the first empty page door. |
| `openNewPeriod`’s subsequent `setPage` | Supplies its combined caller/Create predicate. This is the substantive repair: that predicate now survives reuse. Current callers supply no replacement `gone`. |
| `openAdminUsers`’ subsequent `setPage` | Bell and notice callers explicitly name their door, so do not take the changed branch. The ordinary callers carry empty options or are already on an offered page. No new predicate or callback replacement. |
| `openWarAt`’s subsequent `setPage` | Its current production caller explicitly supplies the notice door. It does not take the changed branch. |
| Undo’s `stepPage` | Calls `pressDoor(undefined, undefined)`. Reuse remains unchanged; its existing handling of carried options follows afterward. |

I also checked the remaining apparently door-less page calls: navigation, sign-in, Welcome back, Logout’s Tracker page, the scheduler’s period action, `openInputWindow`, `openInputsPage`, and the developer bridge. Their current routes either bypass `pressDoor` because the page is offered, or do not establish a preceding press in that turn. `openInputOnPage` receives explicitly named doors from its current callers. Both squadron-only wrappers have explicitly named notice-door callers.

**I found no current route where the new merge replaces an existing `gone` callback, wrongly runs one, or adds a predicate that incorrectly refuses a valid press.** Callback replacement is implemented as specified, but remains a general capability rather than a demonstrated production interaction.

The new `openNewPeriod` case is correctly described as a direct-call safeguard. No current button reaches that return-to-own-squadron route. Its validity check is read-only; this merge introduces no OIL write or write into another squadron.

**3. Tests and D11**

These are expectations from reading the tests and their dependencies. They are **not observed red/green results**.

| New or changed check | Expected before → after | Assessment |
|---|---|---|
| Deleted target under the Add a person card | Fail → pass | Exercises the actual deletion gap while explicitly retaining home history. |
| Deleted target under the Tracker question | Fail → pass | Exercises preservation of unsaved chart edits before Discard acts. |
| Deleted target during a save wait | Fail → pass | Exercises revalidation after the save. |
| Save-wait control with target unchanged | Pass → pass | Necessary positive control, not a regression that should fail beforehand. |
| Covering period created under the direct-call card | Fail → pass | Exercises loss of the later caller’s predicate. |
| Direct-call control with dates still free | Pass → pass | Checks that the repair does not stop the valid action. |
| New Ranger/member D11 case | Fail → pass | Create is invalid, so Discard must preserve the existing input window. |
| Re-pointed Hunter D11 case | Pass → pass | Keeps the closing-save failure scenario valid after the repair. |
| New roll-call check | Fail → pass | Pins the merge’s source text. |
| Roll-call mutation self-check | Fixture check | Proves its scanner notices selected textual mutations; it is not runtime proof of predicate or callback composition. |

**The D11 re-pointing is justified.** Ranger cannot create the period. Once his validity check survives the page door, his action should stop before closing the input window; that setup can no longer prove failure of a save started by closing. Hunter on view-only 150 retains permission to create on his own 142, so the revised setup can reach the intended wait. Keeping Ranger as a separate preservation case is appropriate.

There are several evidence weaknesses worth tightening:

- [The Add a person case:342](D:/raptor-work/332/rc10/raptor-port/src/ui/msq-guard-fix8-stands.test.tsx:342) types both values but does not assert their exact contents before pressing the link.
- [The save-wait case:371](D:/raptor-work/332/rc10/raptor-port/src/ui/msq-guard-fix8-stands.test.tsx:371) establishes “still on 149”, which alone does not prove that a save is pending. Its positive control helps, but an explicit pending-save assertion would make the premise direct.
- The direct-call helper checks Help’s exact contents after calling the action, rather than before it.
- [D11:1207](D:/raptor-work/332/rc10/raptor-port/src/ui/msq-guard-drops.test.tsx:1207) does not explicitly assert that closing started the save before answering it. The answering helper silently does nothing if no answer is queued.
- Ranger’s new D11 case checks the window identity and existence afterward, but not its claimed preserved text.
- [The roll-call addition:1769](D:/raptor-work/332/rc10/raptor-port/src/ui/msq-guard-rollcall.test.ts:1769) checks source strings, not runtime behaviour. In particular, it does not pin the binding of `was` to the recorded predicate.

These are test-strengthening notes, not demonstrated application failures.

**Exact host checks**

Run these separately from `raptor-port`, one file at a time:

```text
npx.cmd vitest run src/ui/msq-guard-fix8-stands.test.tsx --maxWorkers=2
npx.cmd vitest run src/ui/msq-guard-drops.test.tsx --maxWorkers=2
npx.cmd vitest run src/ui/msq-guard-rollcall.test.ts --maxWorkers=2
```

For stronger proof, use these exact inputs and expected results:

1. **Deletion/card:** Hunter on 149; Ranger’s “Edit on 142” available; Add a person contains callsign `Bandit` and initials `BK`. Assert both values before pressing. While the card stands, mark Ranger deleted while leaving his home history at 142. Discard must leave 149/Admin, both values unchanged, no Bandit saved, no Ranger row opened and no second card.

2. **Deletion/Tracker:** Make a chart edit on 149, record the edited chart contents and assert dirty state. Press Ranger’s link, delete him while the Tracker question stands, then choose Discard them. Expect 149, the same edited chart contents and dirty state still true.

3. **Deletion/save:** Start a save, assert that it is pending, then press Ranger’s link. Delete Ranger before answering the save successfully. Expect 149 and no whole Ranger row. Repeat without deletion: expect 142 and Ranger’s whole row.

4. **Archived control:** Repeat the card case, but archive Ranger without deleting him or changing his home. Discard must reach 142 and open his archived row. A transfer to 150 effective today must instead preserve the form on 149; the same transfer effective tomorrow must not block today’s action.

5. **Period validity:** Hunter on view-only 150; Help contains `BUG_CATS[1]` and `KEEP THIS REPORT`, asserted before the call. Call `openNewPeriod('2031-08-01', '2031-08-31')`. While its card stands, create `Cover` covering `2031-01-01` through `2031-12-31`. Discard must retain Help’s values on 150 and leave no new-period request. Without `Cover`, expect 142’s Leave War and the new-period request.

6. **D11:** With Hunter on 150, open his input with `KR dropped words`. First assert that Create permits `2031-03-01` through `2031-03-31`. Call the action and answer its discard card. Before failing the closing save, assert that a save was sent, remains pending, the input window has closed, and 150’s View-only Schedule remains shown. Answer failure: expect that page unchanged and no period request. In Ranger’s negative case, also assert the surviving text is exactly `KR dropped words`.

7. **Merge semantics:** At the helper seam, give the recorded door predicate `A` and callback `G0`; give the later caller predicate `B` and callback `G1`. Evaluate the returned predicate once for `(A,B) = (false,true), (true,false), (true,true)`: expect `false, false, true`. The first case must short-circuit `B`. With identical predicate references, expect one invocation per evaluation. On invalidation, expect only `G1`; omit it and expect only `G0`. Verify the original recorded object still contains `A/G0`, and all other recorded options remain unchanged.

Rulings: none this session.

**Three-question tidiness note — filed here, not fixed**

- **New responsibility in an already busy file?** No. Both production changes remain within their existing validation responsibilities.
- **Feature-only branch added to a shared flow?** No. The page-door merge contains no Leave War-specific branch.
- **Existing helper duplicated?** None found in the changed production lines. The new deletion tests repeat the nearby setup for opening Ranger’s row; that is a possible later test tidy, not a fix made during this read.