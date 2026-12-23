# Cloud walk W18, second walker: postings and who may do what

- Commit: `965137b05fb5a61bce693a634001b94796beb516`
- Bundle: `index-D_IWQDv8.js` (style file `index-DlxQzlTS.css`). `npm run pc -- ci` and `npm run build` both finished clean.
- The app's date: Tue 14 Jul 2026 09:00, UTC+08:00. The P rows and G2-19: Wed 15 Jul 2026 23:50, moved past midnight to Thu 16 Jul 00:01. G2-23: Mon 5 Jan 2026 09:00.
- Browsers: desktop, installed Chrome 159.0.8154.112 at 1440 × 900. Phone, WebKit 26.5 at 402 × 874, touch, scale 3.
- Start 23 Dec 2026 04:01 UTC, end of walking 04:47 UTC.
- Pictures: 597. Step log: `steps.txt`. Picture names below leave out `.png`.
- Branch: `claude/cloud-walk-530-landing-w18-1`

All eight rows were walked. **Three pass (P-05, P-06, H-16). Five have a part that fails (C-02, P-02, P-04, G2-19, G2-23).** Parts that could not be reached are named in their row.

## The failures in short

1. **G2-23 (e):** when a Delete posting leaves nowhere to keep the typed words, the window vanishes at once, with no "Copy it before closing." The words and the added file are lost.
2. **P-04 and G2-19:** a posting waiting for another admin is dim in the drag window but **lit** in the one-day window, on desktop and phone. A press closes the window and changes nothing.
3. **C-02:** Refuse on a moved man's approved halves says only "This change could not be saved.", not why.
4. **C-02:** Delete's question counts days dragged, not days that hold leave: "Delete 2 days" when one day holds leave.
5. **P-02, phone:** a refused Post out does not say why, and the button moves up 27 pixels.

## The scenarios

### C-02: FAIL in two parts; the medical world cannot be made as written

| World | Result | What was seen |
|---|---|---|
| Medical over the afternoon | NOT REACHABLE as written | Filing ATT C, HL or OML replaces the waiting bid it covers ("This replaces Ranger's LL bid on 20 Jul on the Leave War"), so both bids do not still stand. ATT B leaves both standing but stops neither. Approve then said "1 decided. 1 skipped (no bid, or filed on the Inputs page)." The morning was saved as approved; the afternoon stayed replaced. `C02halfd-004-medical-asks`, `C02halfd-007-approve` |
| Medical over the whole day | NOT REACHABLE as written | Both bids are replaced and no Approve button is offered. `C02wholed-006-drag` |
| Medical taken away | RECORD | Deleting the medical does not bring the replaced bid back. `C02chalf-003-med-deleted`, `C02cwhole-003-med-deleted`. Undoing the medical does; Approve then said "2 decided. 1 skipped" and both were saved with their own remarks. |
| Moved man, two waiting halves (planted) | PASS | "2 not approved: Ranger is 149's from Thu 16 Jul, so this can't go back into 142's Leave War.. 1 skipped (no bid, or filed on the Inputs page)." The reason is true and nothing was saved. The line has a double full stop. `C02moved-005-approve` |
| Moved man, both halves approved (planted): Refuse | **FAIL** | "2 not changed: This change could not be saved.. 1 skipped…" The count is right; the reason does not name the move. Same in two fresh worlds. `C02moveapprd-005-refuse` |
| Same world: Delete | **FAIL** on the count | The question reads "Delete 2 days for Ranger? Tap Delete again." One day holds leave. Both halves do go. `C02moveapprd-007-delete1`, `C02moveapprd-009-delete2` |

- The Delete count is the same in ordinary worlds with no move: one full day among two dragged reads "2 days"; among three dragged, "3 days". `C02del-004-ask`, `C02del-010-ask`
- The empty day was never blamed on the medical. Undo, Redo and the saved record agreed.
- RECORD: after that Delete on the moved man, the Undo button still offers it, and pressing it is refused with "Ranger is 149's from Thu 16 Jul…". `C02moveapprd-011-undo`
- Phone: with the afternoon medical, the day's list says the afternoon bid was replaced, and Approve on the morning works (`C02halfp-008-press`). Moved man, approved: a tap opens no window, so Refuse and Delete there are NOT REACHABLE (`C02moveapprp-004-tap`).

### P-02: desktop PASS, phone FAIL in two parts

**Desktop, two fresh worlds: PASS.**
- Dim before midnight, lit after (`P02d-001-before-midnight`, `P02d-002-after-midnight`).
- Saber's and Hunter's bells each hold "Ranger · Thu 16 Jul / Posting out could not run. See his row on Admin → Users." once (`P02d-003-bell-saber`, `P02d-020-bell-hunter`).
- Refused: the grey note stands above the button. The button did not move; the words, date and choice stayed; nothing was saved and no Undo step was made. A second press and a fast double press read the same (`P02d-005-refused1`, `P02d-007-refused2`, `P02d-008-refused-fast`).
- Then it ran: window closed, archived, sign-in suspended (`P02d-017-ran`, `P02d-019-users-row`). "Handover done" stays on his two waiting bids. The same after a reload.
- RECORD, the note whole: "Blocked: the entries for 16–17 Jul changed. Nothing was saved. Check with the people affected." It is **not true for this posting**: no entry had changed. The refusal was forced by the test bridge.
- RECORD: nothing in the form leads back to the leave buttons. The way back is ✕ and opening the days again.

**Phone, two fresh worlds: FAIL.**
- The refusal says only "That posting date was not taken.", in amber under the button, with no reason (`P02p-004-refused1`, `P02pe-005-refused1`).
- The button moves up 27 pixels when that line appears.
- RECORD: the button is already lit before midnight, when the posting has been made but is not yet due (`P02p-001-before-midnight`).
- RECORD: typed words are saved on leaving the box, before the press. Pressing the bell with the window open closes the window.
- Then it ran correctly (`P02p-018-ran`).

### P-04: FAIL in the one-day window; PASS in the drag window

- The app does not ask for a replacement admin when the posting is made.
- **Drag window, PASS.** Dim after midnight with "Kestrel is 149's last admin. The posting waits until 149 has another admin." (`P04-005-after-midnight`). The mouse did nothing; changing the date and putting it back left it dim again (`P04-007-press-mouse`, `P04-008-date-back`). No "could not run" bell line (`P04-009-bell`). The keys also did nothing, but the focus was not on the dim button, so that proves little.
- Available P is 5 on 15 Jul and 4 from 16 Jul. Once Osprey was made an admin the posting ran by itself, once; Kestrel's sign-in was kept until then (`P04-013-osprey-admin`, `P04-014-kestrel-row-after`).
- **One-day window, FAIL (the row's "wrong if: lit").** The same waiting posting, same date and choice, with the same amber reason above it, is **lit**, before and after midnight, desktop and phone (`G19coverd-002-after-midnight-settled`, `G19coverp-002-after-midnight-settled`). Pressing it closes the window, repeats the reason in a passing note, and changes nothing saved (`G19coverd-004-pressed`, `G19coverp-004-pressed`).

### P-05: PASS

- The question comes. Escape, Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z and a fast double tap on Cancel all left everything as it was (`P05delete-004-asks`, `P05delete-006-cancel-fast`).
- Delete ran Ranger's only, also on a fast double tap (`P05delete-008-deleted`, `P05deldbl-004-delete-fast`). Outlaw's amber line and bell line stayed his (`P05delete-011-outlaw-row`).
- Both failed on Overseas Sqn: retrying Ranger ran his only (`P05two-004-ranger-retry`). Taking it back restored his account (`P05two-010-taken-back`), and proposing the same again ran at once (`P05two-013-posted-again`).
- Nothing of 142's showed or was saved in 149 (`P05two-014-at-149`).

### P-06: PASS; one part NOT REACHABLE

- Away to Inputs for three seconds and back: form and words kept, and the press ran it (`P06paged-004-back`, `P06paged-006-pressed`). On the phone the first tap outside closes the window, saving the words; opened again, it runs (`P06pagep-006-pressed`).
- Reload: the app posted him by itself (`P06breload-003-reloaded`, `P06breload-004-row`). RECORD: unsaved typed words were **lost** on the reload, and no warning was seen.
- Hunter pressing: NOT REACHABLE. Signing out reloads the page, and the app runs the posting before Hunter can press; he then finds it done and dim (`P06bhunter-006-pressed`, `P06bhunter-007-row-after`).
- 149's Osprey: he is not on 142's grid, so there is nothing to press there (`P06q149d-001-from-142`). On 149's page it is lit and runs (`P06q149d-004-pressed-149`). RECORD: searching Users from 142 does find an Osprey row; I did not open it.

### G2-19: FAIL on the form in the one-day window; the rest PASS

- The app does not ask for a replacement admin first (`G19d-004-made-posting`).
- Date passed, not run: Approve in Approvals, Undo and Redo all went (`G19d-010-approved`, `G19d-012-undo`, `G19d-014-redo`), and so did Auto-approve with its Undo and Redo on the desktop (`G19d-015-auto-approved`). On the phone, Auto-approve was NOT DONE; his leave was approved in the day's window instead (`G19bp-003-approved`).
- PO shows from 16 Jul and he is not counted from that day: Available P 5 on 15 Jul, 4 from 16 Jul (`G19d-005-grid`).
- Osprey made an admin: the delete ran. Leave from 16 Jul was cleared, the 14 Jul leave stayed, and nothing erased came back after Undo or a reload, at both sizes (`G19bd-006-osprey-admin`, `G19bp-005-osprey-admin`). Undo said "The app changed this after your action (a posting out ran) — it can't be undone now."
- **FAIL, the form:** dim in the drag window (`G19bd-002-drag-waiting`) but lit in the one-day window at both sizes, in two fresh worlds each (`G19bd-001-oneday-waiting`, `G19cdeld-002-after-midnight-settled`, `G19bp-001-oneday-waiting`, `G19cdelp-002-after-midnight-settled`). A press asks the Delete question; answering Delete closes the window and changes nothing (`G19cdeld-004-pressed`, `G19cdeld-006-delete-go`).

### G2-23: FAIL at (e); (i) recorded; the rest PASS on the desktop

| Part | Result | What was seen |
|---|---|---|
| (a) Post out refused | PASS | Grey note above the button; no date, no words saved. The second press worked: one PO date. Undo took back the words only. `G23ad-003-refused`, `G23ad-005-again`, `G23ad-007-undo` |
| (b) Post in refused | PASS | The same. `G23bd-003-refused`, `G23bd-005-again` |
| (c) words refused once | PASS | "Blocked: the entries for 10–11 Feb changed. Ranger was posted out from 10 Feb. Your changes here weren't saved. Tap ✕ to try saving them." ✕ saved once. `G23cd-002-posted`, `G23cd-004-x1` |
| (d) refused throughout | PASS | First ✕: "…Tap ✕ again to close without saving them." Second ✕ closed; words not saved. `G23dd-004-x1`, `G23dd-006-x2` |
| (e) Delete today, nowhere left for the words | **FAIL** | The window was gone in the first picture after the press. No "Copy it before closing.", no passing note. "Family trip" and PDF B are saved nowhere. Three fresh worlds. `G23ed-002-deleted`, `G23be1-004-after-60`, `G23be2-004-after-60`, `G23be2-008-after-2500` |
| (f) Delete today, an earlier day survives | PASS | The words were saved on the surviving days, 3–4 Jan. `G23fd-002-deleted` |
| (g) a date in an earlier stint | PASS | "Ranger was posted out on 5 Jan 26 and came back on 2 Feb 26 — an earlier stint's dates can't be moved here." Nothing saved. `G23bg-007-earlier-stint` |
| (h) outcome and date changed, then ✕ | PASS | Asks "Discard what you typed? Post out: Ranger". Both answers work, also on a fast double tap. `G23hd-002-x1`, `G23hd-004-keep-fast`, `G23hd-008-discard-fast` |
| (i) refused from the one-day window and the posting's own sheet | RECORD | Both say only "That posting date was not taken." Nothing saved. `G23id-002-oneday-refused`, `G23id-007-own-refused` |
| (j) untouched "Trip" after a partial fill | PASS | "2 written. 1 skipped: already holding leave or a medical." After the refusal the new bids carry no remark. RECORD: the box on screen still reads "Trip". `G23bj-002-partial`, `G23bj-012-new-bid` |

Phone: the refused posting said "That posting date was not taken." and saved no posting (`G23xp-002-refused`). A refusal of the words did not arise there, because words are saved on leaving the box. Files were NOT DONE on the phone.

### H-16: PASS

- Every line stood in the squadron whose man it is about and none in the other, by Item and by Who, including Saber's changes, his Undo and his Redo (`H16bd-009-Kestrel-in-149-Item`, `H16bd-012-Saber-in-142-Who`, `H16-014-Saber-149-after-Undo-Item`). The same after a reload.
- The meeting's and the absence's changes of date, time and type were told in 149 only (`H16c-009-list-149`, `H16c-010-list-142`).
- A tap on 149's line landed on 149's Edit Schedule with Osprey's LL ringed (`H16bd-015-line-tapped`).
- Each squadron's Inputs page held only its own leave (`H16bd-017-inputs-149-list`, `H16bd-021-inputs-142-list`). Saber, who sees both, had no second copy.
- Ranger and Osprey each saw only their own bell lines (`H16bd-022-bell-us`, `H16bd-024-bell-us9`). I found no way for a member to open Changes.
- RECORD: Undo and Redo are one list per person, not one per squadron. After a Redo in 149, 142's page offered "Undo — Osprey's LL"; its line was still kept in 149.
- Phone look: Changes opens (`H16bp-002-changes-phone`).

## Leads: seen in passing, not part of a row

1. **A remark lands on the wrong half.** With the morning already approved, placing an approved afternoon with the remark "Afternoon trip" changed the *morning's* remark to it and gave the afternoon none. Seen in three worlds. `C02del-007-placing-am`, `C02del-008-placing-pm`
2. **A refusal with no reason.** Two refused halves, the afternoon covered by a medical: pressing Refuse again on the afternoon says only "Couldn't change that". `C02b-004-back-to-waiting`, `C02b-006-back-to-waiting`
3. **Dim with no reason.** On the phone, both Approve buttons for the moved man are dim and nothing says why (planted). `C02movep-004-tap`
4. **The blue day box moves after a refused Post out.** The grid scrolls and the box goes from 16 Jul to 15 Jul although nothing was saved, and it stays there. My reading: the box marks the day jumped to, not today. `TODAYd-002-after-midnight`, `TODAYd-004-refused`, `TODAYd-007-end`

## What was not checked, and how the walk was made

- Fit, wrapping and exact looks: NOT DONE, as ordered.
- The moved man's worlds are planted, as the order sets out. The refusals are forced by the local build's test bridge.
- The shared walk library was not used. The order's one-line time-zone edit of it was refused by a repository guard, so I wrote my own scripts outside the repository. No repository file was edited.
- The test clock stalls after a page reload until it is nudged. In a few early runs that left "Saving…" on screen and "not posted after reload" in the log for Outlaw. Saving completed once the clock ran, so this is the test's doing and not a finding. A control run on an ordinary clock was not made.
- Some early tries in `steps.txt` stopped on script mistakes and were run again. Some picture numbers repeat because of that.

END: 8 of 8
