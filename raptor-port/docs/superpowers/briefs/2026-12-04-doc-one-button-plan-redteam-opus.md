# Red team — [DOC-ONE-BUTTON] build plan

Reader: Claude Opus 5.5, fresh and blind. Read an exported copy, commit 595ce2682 ("copy of a1354f459 (claude/docs-pictures-234), pictures left out"). Read only; nothing run that writes.

## Must fix before the build

**1. A file kept at once is undone by the Leave War's own "unsaved words" saves.**
Failure: on an iPhone a member types a remark on his held bid and, without leaving the box, taps the Document button, then adds a file in the file window. The file is saved straight away. When he closes the bid window, the window's "save words typed but not saved" step runs. It writes the file list it captured before the file was added, so the new file is removed. Remove works the same way in reverse: the removed file comes back. No warning is shown.
Cause: four places hold a copy of the file list that goes stale:
- `BidPicker.tsx` `heldEdit`/`heldSave` (`patchOf(draftOf(held.rec), heldEdit)`; `heldEdit.docIds` is stale);
- `ReqWords.tsx` `LeaveWords` (`pending.save` closes over `docIds` → `setLeaveRemarks(row, remarks, personId, docIds)`);
- `DayList.tsx` `ReqWordsRows` (`'commit'`: `patchOf(held, next)` with `next = edit`, which is stale);
- `ClosedNoteSheet.tsx` `closeKeeping` (`patchOf(draftOf(r), edit[r.id])`).
Section 4.3 fixes this only in the Inputs page's window.
Fix: add a step-4 item. Every words save on the Leave War saves the words only. `patchOf` callers drop `docIds`, and `LeaveWords` calls `setLeaveRemarks(row, remarks, personId, undefined, till)`. While words are being typed, the Document button reads the record, not the draft. Test, in each of the four windows: type, add a file through the file window, close the bid window → the file is still there. Repeat with Remove.

**2. "Edit input" over a file window that stays open: the file window still holds the keys and has only one place to keep its state.**
Failure (D3176): when the input's window opens over the file window:
- Escape in the input window also closes the file window. DocViewer listens on the document in the capture phase, and `stopPropagation` does not stop another listener on the same node. After that, "Save returns to the file window" has nothing to return to.
- `useSheetFocus` keeps Tab inside the topmost sheet ("a Tab pressed anywhere else on the page comes back into it"), so Tab in the input window's fields jumps into the file window.
- The input window's own Document button calls `setDocView` again. `DOCVIEW` is one global slot, so the list and the "Input k of n" place are lost.
Cause: `DocViewer.tsx` (Escape effect, `useSheetFocus`, `useBarFree`) and `pops.ts` `setDocView`. Plan 4.6 and step 3 do not mention these.
Fix: in step 3, while the input window is up, the file window stays mounted but pauses its Escape, its focus trap and its ← → keys. Opening the file window from that input window either pushes onto a two-deep stack or saves and restores the outer view. Tests: Escape, Tab and the Document button in the input window opened from a list's file window, then Save, then Cancel → back on the same entry, "Input k of n" unchanged.

**3. A "request" entry has no single record id, and the plan's live read loses it.**
Failure: a run of days is one record per day, each with its own id (`writeMany` → `setCell` → `newRecId()`). `setRequestWords` finds the run by content (`reqRunKey`: code, state, remarks, till, files), not by id. Plan 4.1 reads a request "by the record's id", and the top line comes from the list taken at the tap. The entry breaks in four cases:
- An admin approves it (`doorApprove` drops the request records, `lwEditLists drop`) → the entry vanishes.
- It is moved (same id, new date) → it cannot be found.
- A kind is retyped through Edit input (LL→OL mints a new id; the files are carried over) → the entry drops out.
- It is put back (new ids) → the input entry is cut and closes.
Two bids placed separately with the same content are also one run, so a file added from "1–3 Dec" lands on 4–5 Dec too, while the top line still says "1–3 Dec · 3 days".
Fix: write into 4.1 that a request entry is keyed by person, first date and id. Its dates and days are worked out live with the same run rule `setRequestWords` uses. Define what follows what:
- approved → becomes the input it joined (found through `lw` and the dates);
- moved → found by id on his row;
- retyped → the record that replaced it on the same half;
- otherwise the entry is marked gone, using the rule the window already has for an input.
The "may change" test is asked over every day of the run (the gate checks each day; one closed day where the bid is refused fails the whole command). Tests for each case.

**4. One person's leave on a shared input: the plan gives a different right and a different record from today.**
Failure: today, on a Leave War cell, `LeaveWords` → `setLeaveRemarks(row, …, personId, ids)` → `ownPartSave` first gives the man a leave of his own, then saves his files on it. That lets a member change his part of a leave filed for several people. Plan 4.1 uses `mayEditInput(row)`, and that returns false for a member on a shared input (`onlyNamed`), so he loses Add and Remove. An admin's file, written by a new door with no person, goes onto everyone's leave instead of his. If a person is passed, the window still reads the old shared record (by the old id) and does not show the file just added.
Fix: the input kind carries the person whose line it was opened from. Its "may change" is the same test `setLeaveRemarks` passes with a person. It reads through `rowInputOf(inputById(iid), person)`, as `LeaveWords` does. The Inputs list, which has no person, keeps whole-input writes. Step-1 tests: a member's file on his cell of a three-person leave → a leave of his own carries it and the others' leave is unchanged; the window then shows it; one Undo puts the shared leave back.

**5. The midnight move band is bypassed.**
Failure: during the band at midnight on a move day, the file window's Add and Remove save into the old squadron's war. Today the word boxes refuse this (his D2243 Q7).
Cause: the band is checked only in the screens (`BidPicker.tsx` `onWords`/`heldSave`, `ReqWords.tsx` `save`), never in `setRequestWords` or `setLeaveRemarks`. Section 4.2 lists refusals but not this one.
Fix: in step 3, a press opened from the Leave War checks `warBand()` and refuses with the band's own wording. Test it.

**6. Step 2 breaks the Medical page and Upchit before U and V are answered.**
Failure: step 2 "replaces the three shapes `setDocView` takes today; every caller is moved". One of those shapes is the Medical card's episode pager (`MedicalView.tsx:212`, `{ rows, idx, up }`). The new file row "never moves on to another input" (D3158), and the Upchit button has no place in the new foot. So from step 2 to step 7 a person cannot step through his episode and cannot file his upchit from his pending card, and `e2e/medical.spec.ts`'s pager tests would have to be changed.
Fix: in step 2, keep a fifth shape, "episode, unchanged", drawn as today (including Upchit) until U and V are answered, and say so in 4.1. Or make U and V a gate before step 2.

## Should fix

**7. A put-back loses files above 20.** An input has no file limit, but a put-back cuts to 20 (`sync.ts` `doorDecideApproved`, `.slice(0, MAX_REQ_DOCS)`). A member who adds files "at once" to his approved leave until it holds 25, then has it put back, loses 5 without a word. Fix: refuse a 21st on any leave the war tracks (with the same sentence as section 9), or make the put-back refuse with that sentence. Test the round trip.

**8. "Drawn only for whoever may use it" (D3156) versus "shown, then refused".** In 4.1 "may change" is `mayEditInput` alone, so on a read-only week an admin sees Remove and ＋ Add, presses, and is refused. Fix: "may change" also checks `protectedInput(row)`. On a medical entry's last file Remove is greyed, not asked and then refused. Add both to step 3's tests.

**9. Gaps in the list of places (section 6).**
- The quiet "No document" mark on the Inputs list and its phone cards (`InputsPage.tsx:944`, `inputcard-model.ts` `doc:'none'`, his D1179). "Nothing with no file" (D3136) could be read as removing it. Name it "must not change" or put it to him.
- The lists draw the paperclip only where this browser holds the file (`rowDocIds(r).some(docHas)`), but 4.7 counts the record's files. A paperclip can read "3" with one viewable, and the list of 4.5 may hold entries with no paperclip. Pick one test for the mark, the number and Previous/Next.
- Name the real builders: `Matrix.tsx:179` (the held line's files) and `:4448` (the schedule entry's sheet), `InputsPage.tsx:801` (the cards), `personleave.ts:166/213` (My leave entries).

**10. The step order leaves a gap.** Step 3 adds "kept at once" before step 4 removes the draft's file list (4.3). In between, the input window's paperclip opens a file window that writes at once, and the window's Save then writes its old list back. Move 4.3 into step 3, or keep the file window look-only from inside an input window until step 4.

**11. D3154 is missing from section 2** (Previous and Next one width, the count centred, Add and Remove spaced evenly). Add it, with a drawn test.

## Notes

- After the picker returns, does the window open on the new file (D1292, "straight after it is added", narrowed by D3048)? And where does ＋ Add land in the file window? Both are readings to name.
- From an input's own window the bar stays covered (`barfree.ts`, "not over another veil"), so the claim that Undo works with the file window open does not hold there. Say so in 4.4 and in the tests.
- There is no syncing between tabs (no storage event or broadcast channel). 4.2's "from the record as it is at the press" holds only within one tab. Two tabs or two admins is the last save wins until the database step. Say so in section 7's seeds, so a walker does not report it as a new fault.
- 4.4 has no row for "the entry's own window, may not change" (a look at another person's bid window).

## Checked and sound

- Files are stored append-only, so Undo brings a removed file back (`docs.ts`).
- `setLeaveRemarks` → `commitInputEdit` carries the guards. A change of files alone keeps the late time (`docsOnly`). History writes the documents line (`changelines.ts:195`).
- The gate's `onlyChangesWords` allows `docIds` on his own pending or acknowledged bid on a closed day, and refuses a refused bid.
- The 20-file limit is where the plan says, and `setRequestWords` cuts silently.
- The plan's remark that today's "Edit input" gate (`canEditSched() || isMe`) is not `mayEditInput` is correct.
- `commitInput` treats a change of files on a shared input as a change.
- The draft's file branch (`inputedit.tsx:1530`) runs only when the draft carries a list, so 4.3's approach works for the Inputs window.
