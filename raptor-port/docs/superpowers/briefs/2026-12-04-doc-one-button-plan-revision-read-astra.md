**The revised plan needs changes before build. Six findings follow, most serious first.**

This was a static, read-only review: no files changed, no tests or builds run. One limitation: the opening repository instructions led me to read the handoff before the brief prohibited it. That exposed earlier conclusions, so this was not fully blind. The findings below are supported by the plan, rulings and code read during this review.

1. **The 20-file check misses files combined by the subsequent leave action.**

   **Plan:** §4.12, lines 436–440: the limit is checked “when a file is picked”, so “neither the close nor a leave button has anything to refuse.”

   **Failure:** Select two half-day bids, each holding ten different files. Add one held file. Each bid would hold eleven, so the proposed picker check passes. Then press a whole-day leave: the resulting bid combines both original lists and the held file—21 files. Today that write silently retains only twenty.

   The same problem exists when a new one-day bid holds files and its range is subsequently extended over an existing bid. Checking the draft’s count does not check the resulting bid’s combined count. Neither example requires another tab or concurrent changes.

   **Evidence:** `setCell` combines the held files with every replaced bid, cuts the result to twenty, and creates a replacement record: [store.ts:3623](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/leavewar/state/store.ts:3623), particularly lines 3635–3649. Range writes reach that same function at line 3778. D3255 requires that “a file past 20 is refused” and that “no file already attached is ever dropped without a word.”

   **Exact plan change:** Replace §4.12’s claim that no subsequent action can refuse with:

   > The picker checks the draft and the current targets, but every write checks again after calculating the complete resulting file list. This includes a whole-day bid replacing two half-day bids, a range extended over existing bids, approval joins and put-back. Count distinct file ids across all records the action combines. A resulting list above 20 refuses that target before replacing or deleting any of its records, reports the full-leave reason, and preserves its existing files. No write truncates a list.

   Add to steps 1 and 4:

   > Test two ten-file half-day bids plus one held file followed by a whole-day leave; a new bid whose range later includes a nineteen-file bid plus two held files; and duplicate ids whose combined distinct count remains twenty. Check the records, displayed refusal and Undo.

   Also list the chosen handling of partial range refusals in §12; the current fallback that saves words while declining files is a planner choice, not wording supplied by D3255.

2. **A leave button can close the drag window without attaching its held files to a surviving refused bid.**

   **Plan:** §3, lines 219–224, and §4.12, lines 433–435: files attach to every selected bid “on its press or close”, “exactly as `keepWords` does today.”

   **Failure:** With automatic approval off, select an open day containing a refused bid and an empty day. Hold a new file, then press a leave button. The new pending bids receive the file and the window closes. The original refused bid survives without it.

   This differs from plain close, which calls `keepWords` and visits refused bids too. The plan treats those paths as equivalent and step 4 tests only plain close and placement over empty days.

   **Evidence:** The leave-button path calls `setCells` directly and closes through `onDone`: [SelectSheet.tsx:280](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/leavewar/ui/SelectSheet.tsx:280). `liveRequestsOn` explicitly excludes refused bids, so placement does not replace them: [warrecs.ts:463](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/leavewar/engine/warrecs.ts:463). The replacement preserves records outside that set at `store.ts:3648`. The parent’s `onDone` merely closes the window: [Matrix.tsx:4521](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/leavewar/ui/Matrix.tsx:4521).

   By contrast, `keepWords` calls `setRemarksOn`, whose loop includes every permitted request state: `SelectSheet.tsx:349`, `store.ts:3715`. D3249 says a file added there goes onto “every bid and war-approved leave in the selection when the window closes.”

   **Exact plan change:** Replace “exactly as `keepWords` does today” with:

   > Today plain close, Approve, Refuse and Move call `keepWords`; the leave-button and Delete paths do not. The build must account for each ending explicitly. A successful leave-button action attaches the held files to every permitted selected bid that survives, including a refused bid beside the new bid, and to the selected war-approved leaves; it skips Inputs-filed leaves. Carrying files, placing or replacing records, and the associated History changes belong to the same command. A Delete must not recreate anything it deletes.

   Add to step 4:

   > Exercise held files followed by placement over existing pending, refused and war-approved records, with empty days and Inputs-filed leaves beside them; then Approve, Refuse, Move, confirmed Delete, plain close and Escape. Assert the files on every surviving record and the command’s Undo result. Include the surviving refused-bid example above.

3. **Opening the existing input component over Leave War does not provide the Inputs page’s date editor.**

   **Plan:** §4.6, lines 333–339: an Inputs-filed leave opens “the Inputs page’s window … over the Leave War, without leaving the page.”

   **Failure:** Merely opening the shared input component while Leave War remains current produces its schedule-style form. A saved ordinary input loses its date calendar. A member can reach Edit input but cannot shorten or move their own leave there; an admin encounters the same missing control for a shared leave.

   D3248 chose “the window where that leave is changed,” specifically the Inputs page’s window for these records. Routing to the component is insufficient to deliver that window’s capabilities.

   **Evidence:** [InputWindow.tsx:191](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/ui/InputWindow.tsx:191) defines `win` from `CURPAGE === 'inputs'`. The saved-input date editor requires `win` at line 843, and the calendar’s rendering condition is at line 1151. The same page-dependent distinction also influences the editor’s squadron context at lines 198–199.

   **Exact plan addition to §4.6:**

   > Opening the Inputs editor from a file window carries an explicit editor context. It must provide the Inputs editor’s permitted controls, including saved-input date editing, while Leave War remains the current page. Do not infer those capabilities or the editor’s owning squadron solely from `CURPAGE`, and do not change the page temporarily to obtain them. Presentation over the file window and input-editing capabilities are separate decisions.

   Add to step 3:

   > From My leave and the day list, open an Inputs-filed one-person leave, change its start and end dates, save, and verify the actual input and returning file window. Repeat as an admin on a shared input, on open and closed bidding days. Cancel preserves the original dates. The member’s shared-input case continues to hide Edit input as specified in 4.4.

4. **The stacking fix overlooks the floating input window used on Inputs and Medical.**

   **Plan:** §3, lines 200–210, says the input window keeps the bar covered and that both windows are pop-ups at level 460. §4.6 then describes lowering the file pop-up and correcting the rule that raises `.airpop`.

   **Failure:** On the Inputs page, including Medical, the input editor is a different window type. Correcting only the described pop-up layers can leave Edit input underneath the retained file viewer. Lowering the viewer enough to expose it still does not supply the required keyboard containment or covered top bar.

   **Evidence:** [InputWindow.tsx:1344](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/ui/InputWindow.tsx:1344) renders `FloatWin` on Inputs; the `.airpop` branch starts at line 1407. Floating windows stand at 410/411: [22-float-windows.css:10](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/ui/scheduler/22-float-windows.css:10). The input’s modal focus guard is disabled in that mode at `InputWindow.tsx:207`. Lines 360–364 explicitly describe desktop Undo remaining pressable over that window.

   D1645 requires that “an input’s own window and the question boxes keep the bar covered.” The existing covered-bar browser test exercises **Edit Schedule**, not the Inputs-page floating form: [keys-windows.spec.ts:105](C:/Users/User/projects/Raptor-lwsmall/raptor-port/e2e/keys-windows.spec.ts:105). The broader covered-bar discrepancy is already recorded in the backlog; the finding here is that this plan relies on it already being solved.

   **Exact plan change:** Replace the universal code fact in §3 with:

   > The input editor is an `.airpop` off the Inputs page, but a `FloatWin` on Inputs, including Medical. The floating form currently leaves desktop bar interaction available and does not use the modal focus guard. Both forms must be handled by the retained-viewer design.

   Add to §4.6 and step 3:

   > An editor opened above a retained file viewer has an explicit blocking presentation, regardless of the page underneath. Its controls stand above the viewer, its veil covers the top bar, and only its topmost child receives Escape, Tab and outside presses. Test this from an Inputs list and a Medical card as well as from Leave War, on phone and desktop. Check actual hit targets, focus containment, Save/Cancel return, and a second file viewer opened from that editor.

   Keep the existing Edit Schedule assertion; add coverage for the floating-form branch rather than treating that assertion as proof of both.

5. **History’s “same record” restriction loses a file addition made during a retype.**

   **Plan:** §4.10, lines 386–387, limits the documents line to a request that remains the “same record.” Step 1, line 466, asks for no line “on … move or retype,” without the unchanged-files qualification used in §4.10.

   **Failure:** A pending LL bid holds file A. In the drag window, hold B and press OL. The resulting bid contains A and B, but replacement creates a new record id. A documents comparison confined to surviving ids misses the addition. An admin may see the kind-change line; the member may see neither line. Neither receives the required before-and-after document count.

   **Evidence:** `setCell` carries the combined files and creates `newRecId()` at [store.ts:3635](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/leavewar/state/store.ts:3635). History separates surviving ids from removed and added ids at [changelines.ts:240](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/state/changelines.ts:240); its existing retype handling is at lines 268–271. D3247 requires a file added to or removed from an unapproved bid to write “who, when, and the count before and after.”

   **Exact replacement for §4.10’s “When” bullet:**

   > Compare the files of a continuing bid even when a retype replaces its record id. Match the before and after request by the actual replacement relationship, person, day and portion; never pair unrelated morning and afternoon bids. A real file addition or removal writes the documents line alongside any kind or state line. A move or retype that only carries unchanged files writes no documents line. A genuinely new bid first placed with files remains excluded.

   Replace step 1’s unconditional exclusion with:

   > No documents line for unchanged files carried through approval, put-back, move or retype. Test a file addition in the same command as a state change, an in-place kind change, and a retype that creates a new id, for both member and admin. Test a multi-day command where only some days’ files change; group only those changed days. Undo and Redo must not manufacture another ordinary documents line.

6. **Step 3’s required tests now depend on the Medical work reserved for step 7.**

   **Plan:** Step 3, line 478, requires tests for “each row of 4.4.” That table now includes the Medical card and its section list. Yet lines 448–450 require the Medical tests to pass unchanged until step 7, and §4.11 says today’s Medical window remains whole until then.

   **Failure:** Step 3 cannot complete its stated red-first tests without either building the deferred Medical behaviour early or leaving required tests failing. Its “Input k of n” assertion also needs the list work assigned to step 5.

   There is a further conflicting Medical assertion: step 7 says the viewer “opens on the tapped card’s entry,” whereas §4.5 correctly specifies the card’s first entry with a file when the card’s own entry has none.

   **Evidence:** Plan §4.4, lines 294–301; §4.5, lines 325–328; steps 3, 5 and 7, lines 478–517. Today’s fallback behaviour is explicit at [MedicalView.tsx:207](C:/Users/User/projects/Raptor-lwsmall/raptor-port/src/ui/MedicalView.tsx:207).

   **Exact plan change:**

   > Step 3 tests the non-Medical rows implemented by that step, using a single-entry viewer. It proves entry/file identity and return focus. Step 5 adds the multi-entry “Input k of n” return assertions. Step 7 adds the Medical rows, section navigation and Upchit behaviour; existing Medical expectations remain unchanged until that step.

   Replace step 7’s opening assertion with:

   > Open on the tapped card’s own entry when it has a file; otherwise on that card’s first episode entry with a file. If its episode has no files, open its own entry alone. Exercise Edit input saves that shorten, move and delete listed entries, verifying live titles, surviving ids, removal of deleted entries and the live Upchit eligibility check.

**Checked and found right**

The following are verified code facts, not claims that the proposed implementation has passed tests.

| Area | Verified result and evidence |
|---|---|
| Medical section order | Medically Down and Pending Upchit use crew order; Upchit Complete uses the newest-first result. `MedicalView.tsx:191–199`; `engine/medical.ts:87–94`. |
| Medical episodes | `medEpisode` gathers touching/overlapping medical entries and associated upchits in chronological order. `engine/medical.ts:115–128`. |
| Current Medical file count | The card counts locally held files using `docHas`. Its multi-entry viewer includes entries with at least one locally held file; with fewer than two such entries it opens the card’s own entry alone. `MedicalView.tsx:205–213`. |
| Empty Medical cards | Their opener has no file-presence guard. Preserving the empty-card route is necessary for reaching Upchit. `MedicalView.tsx:207–214`. |
| Current Upchit placement and action | Only the card’s own episode entry receives `up`; the viewer also checks admin/self. Its action closes the viewer and seeds a new Upchit for that person, dated today. `MedicalView.tsx:210`; `DocViewer.tsx:129–140,182`. |
| Upchit permissions | The filing permission distinguishes admin/self from filing eligible non-medical kinds for others. Reusing the filing gate is sound; copying the viewer’s existing display condition would not be equivalent. `state/perms.ts:392–405`. |
| Live pending status | `pendingUpchits` checks current medical coverage, later medical starts and existing upchits. Extending medical coverage can remove the person from Pending Upchit. `engine/medical.ts:69–83`. |
| Medical writes and last-file protection | `commitInputEdit` invokes the medical trim logic and protected-week checks. `normalizeInputDraft` already rejects stripping an existing required medical document. The new absent-files convention must preserve that distinction. `ui/inputedit.tsx:862–864,1403–1418`. |
| One person’s shared leave | `setLeaveRemarks` resolves the person’s current row and uses `ownPartSave` for a shared input. A refused inner save throws, rolling back the split; a successful split records the new identity for subsequent edits. `ui/inputedit.tsx:723–749`. |
| Viewer identity after changes | The existing viewer resolves known input ids live, removes deleted entries and preserves the displayed entry/file where possible. `DocViewer.tsx:47–88`. |
| Present History behaviour | Input documents are compared at `changelines.ts:195–196`. Existing `warLines` compares surviving requests’ kind and state, not files, and writes individual day/record lines. `changelines.ts:240–285`. |
| Grouped History and reversal | `warInputLines` and `runsWords` provide existing date grouping. Normal change lines ignore non-user origins; Undo/Redo have `logReversed`. `changelines.ts:347–417,655–706,710–718`. |
| History machine-mark readers | Withdrawal reporting reads `withdrawn`; person-leave readers use `deleted`, `moved`, `kind`, `back`; the person-specific bubble filter reads `whose` and `one`. `leavewar/sync.ts:4644`; `personleave.ts:104,113,220`; `histbubble.ts:340`. A distinct documents mark is the right separation. |
| Window lifetime | There is one app-wide input editor and one file viewer. Page navigation resets the file viewer; it does not itself reset the input editor. `App.tsx:62`; `pops.ts:113,243`. |
| Leave War routing | Grid routing depends on role, ownership and open-day state. It is therefore unsuitable as the sole origin test for D3248. `Matrix.tsx:3684,3713,3731`. |
| Move handoff | Move closes the bid window and waits for a grid destination. Ending the retained file-viewer visit is necessary to leave that destination reachable. `Matrix.tsx:4870–4878`. |
| Existing drag attachment path | Plain close invokes `keepWords`; Approve/Refuse wrap it with the decision; Move invokes it before handing control to the grid. It skips Inputs-filed leaves and unions files on war-approved leaves. `SelectSheet.tsx:349–396,453`. |
| New bid draft | Before placement, files remain in the one-day window’s draft. The leave action passes them to the writer; closing an unplaced draft does not create a bid. Refused-bid rebidding explicitly carries its displayed words/files. `BidPicker.tsx:507–526,568–570,607`; `reqdraft.ts:18–22`. |
| Existing silent cuts | New/replacement bid writes, request-word writes and put-back contain twenty-file cuts. Approval joining combines lists. The proposed writer-level protection is necessary. `store.ts:3635,3683`; `leavewar/sync.ts:798,1005`. |

**Remaining answers to the brief**

- **Rulings:** Apart from the concrete gaps above, I found no further contradiction in the revised treatment of D3245–D3255. Approvals staying look-only for admins, retaining “No document,” holding new-bid files until placement, and keeping the viewer closed after the first external pick agree with the rulings.
- **Medical saved records:** I found no additional defect in the proposed use of the existing input writer, last-file refusal, live-id refresh or live Upchit eligibility. The shortened/moved/deleted-entry cases need the explicit step-7 coverage stated in finding 6.
- **Other History cases:** No additional design defect found in grouping only changed days, using the finished command, keeping Undo/Redo separate, or assigning a distinct machine mark. The state-change, replacement-id and partial-run tests need the additions in finding 5.
- **Other Edit input cases:** No additional contradiction found in hiding Edit input for a member’s shared input while retaining permitted file changes, following surviving entries after approval/refusal/retype, or removing deleted/put-back entries. Findings 3 and 4 prevent treating the proposed routing and layer checks as complete.
- **Existing tests:** The plan correctly names the changed raised-pop-up and Medical expectations. The covered-bar test’s assertion should remain, but its chip-based opening sequence at `keys-windows.spec.ts:111–112` must be adapted when step 4 removes those chips.
- **Verification limits:** No browser, phone interaction, test execution or rendered-layout verification was performed. Cross-tab races, old stored-data-only cases and non-admin schedulers were excluded as instructed.

**Rulings:** None recorded; this was a read-only review.

