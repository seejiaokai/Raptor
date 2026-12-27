# [LW-RETURN-KEEPS-SEARCH] — GPT-6 Astra's blind code read (chat 356, 11 Dec 26), its saved report whole

**Three findings. I would not clear this change yet.** The ordinary return preserves Balances, Days taken and the search as requested, but two explicit destinations still rely on leaving Balances having closed it. A page-wide layout effect makes the same assumption.

This was a blind, read-only review of the supplied export, its patch, relevant rules, source and tests. No other reader’s report was opened. No browser, tests or build were run, and no files were changed. The findings below follow from the code; the proposed tests have not been executed.

**1. [P2] Creating a period from the Calendar returns to Balances instead of showing the new period’s first day**

- **Setup and action:** As an admin, open Balances, choose Days taken and enter a search. Go to Edit Schedule, open Calendar and use an “Add a period for…” offer for uncovered dates. Complete Create.
- **Expected:** The newly created period is selected and its first day appears on the grid. This is the recorded create-then-work-in-it behaviour.
- **Failure:** The period is created and selected, but Balances remains in front. The first-day jump waits behind the hidden grid. Seeing Days taken after successful Create disproves the required landing.
- **Cause:** [sync.ts:5116](D:/raptor-work/356/rc/raptor-port/src/leavewar/sync.ts:5116) opens Leave War and requests the creation window without selecting Grid. After success, [WarSheet.tsx:94](D:/raptor-work/356/rc/raptor-port/src/leavewar/ui/WarSheet.tsx:94) selects the period and requests its first day, also without selecting Grid. Previously, leaving Leave War had already cleared Balances. The removed cleanup makes this external route retain it.
- **Exact fix:** On successful creation, select Grid before requesting the first-day landing. Do this in the shared successful-create path, so both Calendar offers receive it. A refusal or cancellation must not change the remembered page.
- **Red-first test:** Mount the complete Leave War page through its outer page lifecycle. Start with searched Days taken, leave, use the Calendar’s period offer and complete Create. Assert that the new period is selected, Grid is visible, Balances is absent and the grid is marked on screen. The current implementation fails the visibility assertions. A subsequent browser check must verify the first day is actually in view. Add cancellation coverage to retain Days taken and its search.

**2. [P2] Undo and Redo can return to Balances while changing something visible only on the grid**

- **Setup and action:** Rename an event on the Leave War grid. Open Balances, choose Days taken and enter a search. Go to Inputs without making another change, then press Undo. Repeat the return through Inputs before Redo.
- **Expected:** Undo or Redo brings the changed event into view. D670 and D672 preserve the current position only when the changed thing is already visible.
- **Failure:** The event changes, and Leave War comes forward, but Days taken remains visible. The event is hidden behind it.
- **Cause:** [undo-wire.ts:300](D:/raptor-work/356/rc/raptor-port/src/state/undo-wire.ts:300) changes the outer page. Its Leave War landing then requests the affected date without clearing Balances. [Matrix.tsx:3664](D:/raptor-work/356/rc/raptor-port/src/leavewar/ui/Matrix.tsx:3664) explicitly rejects that soft date request whenever Grid is not selected. These lines previously depended on the departure cleanup.
- **Exact fix:** When Undo or Redo successfully brings the user from another page to a dated Leave War grid change, select Grid before requesting the date. Preserve the page-door refusal checks. Do not reset Balances for an ordinary return, or indiscriminately for balance-only changes.
- **Red-first test:** Exercise the actual event writer and global Undo buttons through the sequence above. Assert the restored event, visible Grid and active grid measurement state; repeat for Redo. The current implementation restores the data but fails the visible-Grid assertion. Retain the ordinary-return test alongside it. Browser verification should then check the affected day’s position.

**3. [P2] Leaving Balances removes the normal bottom clearance from other pages**

- **Setup and action:** Open Balances, then go to Inputs or Help and scroll to the bottom.
- **Expected:** The destination page retains its normal bottom scrolling clearance. Balances’ screen-fitting rule applies only while Balances is visible.
- **Failure:** The destination loses the normal 120-pixel bottom padding because the hidden Balances page still owns a class on the document body. Returning to Grid removes it again, so another page’s layout now depends on the last Leave War view visited.
- **Cause:** [BalancesPage.tsx:607](D:/raptor-work/356/rc/raptor-port/src/leavewar/ui/BalancesPage.tsx:607) adds `lw-bal-on` for the component’s entire mounted lifetime and removes it only on unmount. The change deliberately keeps that component mounted while away. [balances.css:357](D:/raptor-work/356/rc/raptor-port/src/leavewar/ui/balances.css:357) therefore continues overriding the normal padding in [00-foundation-login.css:93](D:/raptor-work/356/rc/raptor-port/src/ui/scheduler/00-foundation-login.css:93).
- **Exact fix:** Give this global effect one visibility-aware owner. Apply the class only when the outer Leave War page is active **and** Balances is selected; remove it when either condition stops holding. Keep the Balances component mounted to preserve the requested state.
- **Red-first test:** Open searched Days taken, deactivate the outer page without unmounting it, and assert that the body class is removed. Reactivate it and assert the class returns while the view and search remain. Finally unmount and assert cleanup. The current implementation fails the first removal assertion. The existing test covers unmounting only. A browser check must confirm the destination’s computed padding and bottom clearance.

**Coverage and remaining scenario order**

The table continues from the specialised routes above toward the ordinary return. These are source-read conclusions and proposed observations, not runtime passes.

| Surface or order of actions | Visible result and working gesture required | Read result / observation that would disprove correctness |
|---|---|---|
| Bell → Leave War, including a person/day target | Grid opens at the requested day; the requested cell is marked | The bell route explicitly clears Balances. A remembered Balances page covering that target would fail. |
| Person window → leave line; event → Move; Rearrange | The relevant grid position or editing mode becomes visible | These routes explicitly clear Balances. A hidden target or action behind Days taken would fail. |
| Clash note, with and without a grid row | Open the person’s grid day, or the matching Approvals request | The grid route starts from Grid; the rowless route selects Approvals, which clears Balances. A missing target or wrong request mark would fail. |
| OIL opened through its tab, a balance figure or a person window | Closing OIL restores the underlying Balances or Approvals view | The overlay and underlying page remain separate. Losing the Balances search, or ending Approvals merely by opening OIL, would fail D1503/D1506. |
| Figure box → Enter → blur; Escape → retype → blur | Save once, or discard the escaped edit; show any refusal beside the box | The pending text is cleared before saving, preventing Enter followed by blur from repeating the save. A duplicate history step would fail. |
| Figure typed → leave without blur → later return or unmount | Behaviour depends on the unresolved save/drop choice below | Removing the unmount means departure no longer guarantees that save attempt. Pending text can survive until a later commit or unmount. This is an open choice, not a finding. |
| Pending figure → squadron change; permission or balance-lock change before save | No old-squadron write; current editing restrictions apply | The figure retains its originating squadron check; the save path rechecks current permissions and lock. A write into the new squadron or a now-forbidden write would fail. |
| Grade picker, Grades window, red refusal tags → leave/return | Their controls must not intercept another page; any retained state must remain valid | Reviewed their listeners and the shared window guards. No further concrete hidden-key interception was established. An unrelated Escape or click acting on the hidden window would disprove that conclusion. |
| Admin and member; desktop and phone search | Both roles can return to their view and search; members retain only permitted editing | No new permission bypass found. A member gaining another person’s editable figure or grade controls would fail. A scheduler without admin rights is excluded by the rulings. |
| Visible or hidden Balances → squadron A → B → A | Keep Balances/Days taken; clear search on each real change | The squadron subscription still runs while mounted. Restoring A’s old search would fail D3317/D3318. |
| Ordinary tab return; return after leaving Grid or Approvals | Restore Balances and its view/search; Grid remains Grid; leaving Approvals ends its visit | The added tests address the ordinary Balances/Grid returns and hidden squadron change. Retained Approvals visit marks or a changed Balances search would fail. |
| Hidden page → store updates, resize, then return | Current data on return; no unwanted work or layout changes elsewhere | Balances remains subscribed and its resize listener remains installed. Finding 3 is a concrete global effect. Additional processing cost is plausible but unmeasured, so I am not reporting a performance fault. |
| Sign-out, another sign-in, reload, first visit | No delayed write attributed to another person; initial landing remains valid | The production sign-out path requires reload before another sign-in proceeds. I found no demonstrated cross-person save route. Retention across these boundaries remains an open product choice. |

**Questions the rulings leave open**

These are not faults and do not need answers to fix the three findings.

1. **List position:** Return to the same place in Balances, or return to its top?
2. **Half-typed figure:** Save it when leaving, or drop it? The current implementation does not guarantee either outcome at departure when no blur occurs.
3. **Balances → Grid → Balances within one visit:** Restore the prior view/search, or open Balances afresh?
4. **Sign-out and later sign-in:** Clear the remembered page/view/search, or restore them for the same person and squadron?
5. **Reload:** Start afresh, or restore the remembered page/view/search?

**Tidiness note — changed lines only**

- **New responsibility in an already busy file?** No new business responsibility. The change extends page-state lifetime, but its dependent visibility effects were not all adjusted; that is covered by the functional findings.
- **Feature-only branch in shared flow?** Yes: activation now distinguishes Balances from Grid. That distinction belongs here, but ordinary return and explicit destination requests need consistent treatment.
- **Existing helper duplicated?** No new helper or duplicated save logic was introduced.

No separate tidiness refactor proposed or filed; this review changed no files.

**Rulings: none this session.**

