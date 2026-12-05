GPT-6 Astra. I reviewed the exported copy of **`a1354f459`**, from `claude/docs-pictures-234`, without pictures. This was a read-only review; I changed no files and ran no tests.

**The plan needs revision before building.**

1. **Must fix before build — ordinary medical edits would be refused.**  
   Section 4.3 says “the draft stops carrying files for a saved input.” But `inputedit.tsx` → `normalizeInputDraft` treats an absent list as empty: editing the remark on a medical entry with a file would trigger “Keep at least one document.” `docGate` can also ask unnecessarily when changing an entry’s kind.  
   **Add:** distinguish “files unchanged” from “replace with an empty list” throughout validation, prompts, draft comparison and saving. Resolve unchanged files from the live record. Test medical remark edits, retyping, unchanged Save, and Save after independent file changes.

2. **Must fix before build — closing a Leave War window can restore a removed file.**  
   Section 4.3 protects only the input editor. In `ReqWords.tsx`, `LeaveWords` captures the current file list in a pending remark-save closure. On an iPhone: type with files `[A,B]`; remove B through the new viewer, saving `[A]`; close the parent window; the pending `setLeaveRemarks` saves `[A,B]` again. An addition can similarly disappear. Request editors retain whole drafts through `BidPicker` and `ClosedNoteSheet` too.  
   **Add:** pending words and till changes must write only those fields, never captured files. Test typing → viewer Add/Remove → blur, close and action, including Undo/Redo and no duplicate command.

3. **Must fix before build — the input description loses whose part is being changed.**  
   Section 4.1 gives an input only its id and `mayEditInput(row)`. A member named on shared leave can currently change his own part through `setLeaveRemarks(row, …, person)`, although `mayEditInput` refuses the shared row. The proposed gate would hide his buttons. An admin’s person-specific change could instead affect everyone if the person is omitted.  
   **Add:** distinguish the whole input from one person’s part. Carry that person through permission checks and writes; preserve `ownPartSave` and `rowInputOf` forwarding. Test two changes after a split, Undo/Redo, and another person’s intervening change; everyone else’s files must remain untouched.

4. **Must fix before build — the drag window is a fifth kind.**  
   Section 4.1 calls it “nothing saved yet”; R1 says it behaves like a new bid. In `SelectSheet.tsx`, `closeKeeping` calls `keepWords`: closing can attach staged files to existing requests through `setRemarksOn` and approved leave through `setLeaveRemarks`. A selection can contain saved entries and empty days together.  
   **Add:** describe this batch operation separately. Ask how immediate saving and Remove should work across mixed selections; D3216’s new-input exception does not settle that. Specify closing, partial refusal, target scope and one-step Undo, then test them.

5. **Must fix before build — a request is not one durable record id.**  
   Section 4.1 promises a live read “by the record’s id.” `setRequestWords` actually needs person, date and daily record id, then discovers a run using `reqRunKey`. Approval removes requests; put-back creates new ids; partial approval can leave only part of a run. An open viewer can therefore lose its anchor while related days remain.  
   **Add:** define request identity, live run membership and the outcome of approval, refusal, movement, replacement and their Undo/Redo. Recheck identity and permission after the picker returns. Extend the caller map to `personleave.ts`, `approvals.ts` and `Matrix.tsx`. Existing helpers discard identity; `requestDocRow` also forces all-day, while DayList sometimes passes only words and files. Preserve person, code, half-day, dates and scope; test those headers and transitions.

6. **Must fix before build — newly added files can disappear on put-back.**  
   Section 4.2 guards “a request already holding 20,” but inputs have no equivalent limit. In `sync.ts`, approval can join neighbouring leaves and union more than 20 files; `doorDecideApproved` later uses `.slice(0, MAX_REQ_DOCS)`. Approve adjacent pieces containing 20 distinct files and one more, then put the leave back: only 20 survive.  
   **Add:** choose a lossless policy for every transition, with an explicit refusal before mutation where necessary. Check the resulting total for a multi-file pick too. Test 19 plus two, approval joins, put-back and Undo/Redo. Any changed limit needs his decision.

7. **Must fix before build — read-only users lose their viewing button.**  
   Section 5 removes the footer paperclip. In `InputWindow.tsx`, the replacement’s location is inside `inert={readOnly}`; today’s footer button deliberately sits outside it. A member opening someone else’s input would no longer be able to open its files from that window.  
   **Add:** keep the viewing control outside the inert editing area, without granting Add/Remove. Verify this in a real browser with mouse and keyboard; a component test alone will miss native inert behaviour.

8. **Must fix before build — “latest record” does not protect two tabs.**  
   Section 4.2 reads the current tab’s record. `storage/browser.ts` loads a snapshot and later writes whole records; there is no cross-tab refresh or version check. With both tabs holding `[A]`, tab one adds B and saves `[A,B]`; tab two removes A from its stale `[A]` and saves `[]`, losing B. The local Undo history cannot detect that foreign change.  
   **Add:** establish a shared stale-write check with a safe check-and-write boundary, including Undo/Redo, or explicitly resolve this limitation before claiming the guarantee. Test conflicting writes and reload the stored result. “Added in one tab, looked at in another” is insufficient for D148.

9. **Must fix before build — Escape can destroy the promised return path.**  
   Section 4.6 keeps the viewer under an editor. `DocViewer.tsx` currently closes on every captured Escape without checking the topmost window. Pressing Escape in the new editor or its question can close the underlying viewer, so Cancel has nowhere to return.  
   **Add:** suspend the viewer’s keyboard, focus and outside-click handling while a child is open. Test Remove confirmation, editor, unsaved-changes question, Save and Cancel; each must preserve the correct entry, file and return focus.

10. **Should fix — step 2 depends on the Medical decisions deferred to step 7.**  
    Step 2 moves “every caller” to the new one-entry viewer, “look-only for now.” Medical currently supplies an episode’s multiple entries and an Upchit action. Migrating it there can remove both before U and V are answered, contradicting the promise to preserve existing tests.  
    **Add:** resolve U/V before that migration, or explicitly retain Medical’s existing behaviour through a temporary adapter. Name the episode-paging and Upchit tests that must continue passing at each step.

11. **Should fix — the Undo promise omits D1645’s exception.**  
    Section 2 says “the bar stays pressable over the file window”; section 5 tests Undo while open. D1645 explicitly keeps the bar covered under an input editor or question. `barfree.ts` preserves that distinction, and `keys-windows.spec.ts` asserts it. A file viewer opened from an input editor therefore cannot offer the same top-bar access as one opened from a list.  
    **Add:** state and test both cases. Preserve the existing covered-bar assertion; specify when Undo becomes accessible. Ask him explicitly if universal access is intended.

12. **Should fix — R2 needs an explicit choice between two editor destinations.**  
    Section 4.6 says every Leave War origin opens its Leave War window. D3160 specifies that for My leave, but D3176 explicitly names “the Inputs page’s” editor for a viewer opened from a list. For an admin on the day list, those destinations offer different editing controls.  
    **Add:** present that conflict directly, with the affected origins. Keep My leave’s specific rule and obtain an explicit answer for the others, rather than treating the broader extension as standing unless rejected.

Checked and found sound:

- Keeping file contents separately supports restoring references through Undo.
- Preserving unavailable file ids and clearing both input document fields are necessary and correctly recognised.
- Reusing guarded commands, rather than adding direct screen writes, is sound.
- Separate file and entry paging, stable footer positions and filtered list order match the stated design.
- Deferring Approve/Refuse and asking separately about request-file History are appropriately identified.

Rulings: none this session.

