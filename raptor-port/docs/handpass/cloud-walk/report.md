# Walk W12: Delete, amounts, a damaged week, days that hold two things

| | |
|---|---|
| Commit | `965137b05fb5a61bce693a634001b94796beb516` |
| Bundle | `assets/index-D_IWQDv8.js` |
| The app's date | Mon 5 Jan 2026 09:00 (UTC+08:00); Tue 14 Jul 2026 09:00 for G1-70, N-03, N-05 |
| Browsers | Desktop: Chrome for Testing 159.0.8154.112, 1440 × 900. Phone: WebKit 26.5, 402 × 874, touch |
| Start / end | 23 Dec 2026, 12:01 / 23 Dec 2026, 12:54 (UTC+08:00) |
| Pictures | 1422, all in this folder; what each run pressed and read is in `steps.txt` |
| Branch | `claude/cloud-walk-530-landing-w12-1` |

S = Saber (admin), R = Ranger (member). D = desktop, P = phone. "Drag window" = the window titled with several days; "one-day window" = the one a tap on a day opens, which can also be given a range. Every world was a new browser on real storage. On the phone a tap opens only the one-day window, so rows about the drag window were judged there by that window.

## Results in one table

| Scenario | Result | Why, in one line |
|---|---|---|
| G1-59 | PASS | Delete's question works; two leads (late lift, viewer) |
| G1-60 | FAIL | (a) nothing is said about the filed leave that stayed; (d) the note names no person |
| G1-66 | PASS on D | P: the window closes after the first save, so the row cannot be done there |
| G1-67 | FAIL | One-day window: a refused save closes it and says nothing. A blank amount gives 1 day |
| G1-70 (planted) | FAIL | One-day window: an OIL award lands while the note says "Nothing was saved"; a course lands and his words are dropped unsaid. The drag window saved nothing on any press but Post out, which goes through and says so |
| G1-72 | PASS on D | P: the boxes part cannot be reached, a closed day offers no box |
| N-03 | FAIL | (b) Delete leaves the filed half, rightly, but never says so |
| N-05 (planted) | FAIL | One-day window over a range: Refuse does one day, closes, and says nothing of the days it could not do |

## G1-59 · Delete's question: PASS

- **First tap (D):** "Delete 2 days for Ranger? Tap Delete again." stands above the buttons, the button reads "Delete — sure?", the window grows upwards with its bottom edge still. Nothing deleted. `g59-d-between-002-btw-first-duration.jpg`
- **RECORD, still armed after Duration, typing, till or Auto-approve?** Yes, all four: the next Delete deletes. One Undo brings all back. `g59-d-between-003…024`
- **Timing (D):** second tap at 0.2 s nothing; at 0.6 s deletes; mouse double click nothing; Enter held only asks, never deletes. `g59-d-timing-001`, `-002`, `-003`, `-005`
- **Begun early, lifted late (D):** pressed about 0.2 s after the first tap and lifted at about 0.9 s, it DELETES. READING: the half second is counted at the lift, not at the press. A lead. `g59-d-timing-004-tim-begun_early_lifted_late.jpg`
- **Reopened, new selection, Grant OIL opened between (D):** plain again, the first press only asks. `g59-d-timing_reopen-006…014`
- **Document viewer opened between (D):** still armed; the first Delete after closing the viewer deletes. One Undo restores. READING: the legend says the viewer costs no extra press on a way out; whether that is wanted for Delete is his to say. A lead. `g59b-d-004-viewer-viewer.jpg`, `g59b-d-007-viewer-after.jpg`
- **Award (D):** S is asked "Delete 2 days for Ranger, including 1 OIL award (Ranger 1 day)? Tap Delete again."; award and bids go; Undo, Redo and reload right. R is asked without the award, and only his bids go. `g59-d-award_awardR_approve-002`, `-004`, `-010`, `-012`
- **Approve while armed (D):** approves, nothing deleted. `…-018-app-approve-while-armed.jpg`. One-day Delete and the day's list Delete: one press, no question, one Undo restores. `…-020`, `…-023`
- **P (one-day window):** without an award one press deletes; with one it asks "Delete also takes Ranger's OIL award (1 day) — tap Delete again to go ahead.", then both go; Undo and Redo right. `n03-p-c-007-c-c-delete-1.jpg`, `n03-p-c-009-c-c-delete-2.jpg`. The drag window's own question cannot be reached by taps.
- **NOT DONE (exact fit).** Lead: "Delete — sure?" wraps to two lines, so the button grew from 31 to 45 px tall (its left, width and bottom edge stay) and the row beside it rose 7 px. `g59-d-between-002-btw-first-duration.jpg`

## G1-60 · Delete or fill where something must stay: FAIL

- **(a) D: FAIL.** The question names the award. The approved afternoon OL and the award go; the morning LL filed on Inputs stays. The window then closes and nothing is said about the LL that stayed. Same silence in five more fresh worlds (N-03 (b)). `g60-d-a-004-a-a-1.jpg`, `g60-d-a-006-a-a-2.jpg`
- **(a) P: FAIL.** Same: the award is asked about, OL and award go, the window closes, nothing said. `g60-p-a-008-a-a-1.jpg`, `g60-p-a-010-a-a-2.jpg`
- **RECORD, is he told about the approved OL?** It goes with the Delete, it does not stay; only the award is named beforehand. Changes lists what went. `g60-d-a-007-a-a-changes.jpg`. One Undo returns award and OL; Redo and reload right at both sizes.
- **Fill (D):** LL over the same day: "1 written. 1 skipped: already holding leave or a medical." One Undo restores all.
- **(b) R:** D "2 deleted. 1 skipped: already decided, or filed on the Inputs page."; P "2 days deleted. 2 skipped: …". His approved leave stays. On D the words he had typed go onto it. One Undo returns the bids and the old remark. `g60-d-a_b-008-b-b-2.jpg`, `g60-p-a_b-011-b-b-1.jpg`
- **(c) D:** the last of three days goes, the leave becomes 10–11 Feb, one Undo restores. `g60-d-afill_c-009-c-c-2.jpg`
- **(d) D: FAIL on "by person".** Ranger and Saber dragged, Saber's filed LL stays: "2 deleted. 1 skipped: already decided, or filed on the Inputs page." Nobody is named, and with several people he cannot tell whose stayed. Same in three fresh worlds. `g60-d-d-006-d-d-2.jpg`. Undo, Redo, reload right.

## G1-66 · a refused action after a real partial save: PASS on D

- **The partial save (D):** courses filed with "First", document B, till off; the day already holding a course is said: "9 Feb 26 already holds a CSE — left as it is". The press that does nothing then saves nothing. `g66-d-a_b-003-a-partial.jpg`, `-005-a-nothing.jpg`
- **(a)** Refuse and the new words are one step; its Undo gives "First", B, till off. `-007`, `-009`
- **(b)** ✕ saves only the new words, one step; Undo and Redo right. `-017`, `-019`, `-021`
- **(c)** put back exactly: no new step. `g66-d-c_d-009-c-x.jpg`
- **(d)** the till date is back. `g66-d-c_d-012-d-tillon.jpg`, `-014`
- One documents line for each good save. `g66-d-a_b-010-a-a-changes.jpg`, `-022`
- **P: NOT DONE.** The one-day window closes after the partial filing ("3 days filed. 9 Feb 26 already holds a CSE — left as it is."), so there is no held draft to go on with. Lead (P): Refuse over a range with till off closes and the till tick is not kept. `g66-p-d-002-d-refuse.jpg`

## G1-67 · presses that do nothing, or an amount refused: FAIL

- **Every day already holding it (D):** LL, Auto-approve LL, CSE, OD, Attach, Other: nothing saved, no step, the window, the words and the reason kept ("10 Feb 26 already holds a CSE — left as it is"; "Nothing could be written. Those cells are already holding leave or a medical."). ✕ then saves the words alone, one step. `g67-d-dutyA_LL-002`, `-006`, `-010`, `-014`, `-020`; `g67-d-dutyB_none-002`, `-006`
- **RECORD, a flash of "Saving…":** none seen on any of these presses.
- **Amounts (both sizes):** 0.3 "Days come in halves — 1, 1.5, 2 …"; 0 "Type how many days"; 366 "That is more than 365 days". Nothing saved. `g67-d-oil_redo-002`, `-004`, `-006`
- **Blank: FAIL by the letter (both sizes).** It is not refused: it GIVES 1 day. "FO · 1" was the lit choice and the button read "Give FO", so a person may expect it. READING: his to rule. `g67-d-oil_redo-007-oil-give-blank-0.jpg`, `-008-oil-give-blank.jpg`, `g67-p-LL_oil-019-oil-give-blank.jpg`
- **Corrected to 1 (D):** the grant and the words are one Undo. `g67-d-oil_redo-010`. Abandoned, then ✕: the words alone, one step. `-014`
- **Nothing eligible (D):** Approve, Refuse and Delete are not drawn over empty or filed days. `g67-d-dutyB_none-009`, `-011`
- **Redo lit, refused save, drag window (D):** "Blocked: the entries for 10–11 Feb changed. Nothing was saved. Check with the people affected."; nothing saved, Redo still lit. `g67-d-oil_redo-016-redo-bridge.jpg`. A press that does nothing leaves Redo lit too. The never-saved demo: the same.
- **The same refused save, one-day window (both sizes): FAIL.** The window closes, nothing is saved, and nothing is said; his words are gone. The same press without the refusal works. `own-d-bridge-002`, `-003`; `own-p-bridge-003`, `-004`
- **Post out exactly as saved (D):** the button is dim, nothing saved, no step. `extra-d-po-005-po-again.jpg`
- RECORD (P): in the one-day window the words are saved as a step of their own even when the press beside them is refused. `g67-p-LL_oil-002-LLapp-LLapp.jpg`

## G1-70 · a damaged week, words typed over an approved leave (planted): FAIL

- **Drag window (D), planted:** CSE, OD, Attach, Other, Give FO, Approve, Refuse, Move: "Blocked: the saved copy of the week of 20 Jul could not be read, so it can't be edited. Nothing was saved. Report it with "Report a problem" on the Help page." Nothing saved. `g70-d-p1-014`, `-019`; `g70-d-p2-004`, `-009`, `-014`, `-019`, `-024`; `g70-d-p3-004`
- **LL and Auto-approve LL (D), planted:** nothing saved, but the note is "Nothing could be written. Those cells are already holding leave or a medical." True, though the week is not named. `g70-d-p1-004-p1-LL.jpg`, `-009-p1-LLauto.jpg`
- **Post out (D), planted:** goes through and says "…Ranger was posted out from 20 Jul. Your remark wasn't saved. Tap ✕ to try saving it." The row says nothing is saved on any press; the legend has this very note, so I judge it right (READING). `g70-d-p3-009-p3-po.jpg`
- **Ways out (D), planted:** ✕, Escape and another day each show "…wasn't saved…" first and leave on the second. The remark reads "Trip" after a reload. `g70-d-ways-003`, `-004`, `-006`, `-007`, `-009`, `-010`
- **Dragged on its good Sunday only (D), planted:** the same week named, nothing saved. `g70-d-sun-004`, `-009`, `-014`, `-019`
- **One-day window, Give FO (both sizes), planted: FAIL.** With "Private" typed the OIL award LANDS, and is there after a reload, while the note says "Blocked: this week's saved copy could not be read… Nothing was saved." The words are not saved. READING, not pressed: believing the note, he may well give it a second time. Seen in fresh worlds at both sizes. `own-d-award_awardplain-003`, `-005`; `own-p-award_awardplain-004`, `-006`
- **One-day window on the good Sunday, CSE (both sizes), planted: FAIL.** A course is filed on Sun 19 Jul; the only word is "1 day filed. 20 Jul 26 is on a locked week — not filed." That "Private" was dropped is never said, and the week is not named by its date. In an undamaged week the same press puts "Private" on the leave. Two fresh worlds or more at each size. `last-d-002-sun-typed.jpg`, `last-d-004-sun-CSE.jpg`, `last-p-004-sun-CSE.jpg`, `undo9-d-018-good-CSE.jpg`. Undo takes the course back once its own windows are closed. `undo9-d-012-planted-undo3.jpg`
- **Other one-day presses (P), planted:** nothing saved; "That could not be saved — change it on the Inputs page." or "20 Jul 26 is on a locked week — not filed", with "Blocked: this week's saved copy could not be read…", which does not say which week.
- The damaged week's rows were letter for letter the same at the end of every run, planted.

## G1-72 · a member over his refused bid on closed days: PASS on D

- **One box, ✕ (D):** closes with nothing said, nothing saved. `g72-d-closed-012-closed-onebox.jpg`
- **Two boxes, and a file alone, ✕ (D):** "Discard what you typed?" with Discard and Keep editing. Both answers do what they say, also on a fast double tap, and the Undo and Redo keys do not dismiss it. `g72-d-closed-015`, `-016`, `-019`, `-020`, `-023`, `-024`
- **Midnight with the window up (D):** ✕ closes, nothing saved. LL pressed over 10–11 Feb: "1 written. 1 skipped: closed for bidding, before today, or already holding leave or a medical."; the still-open 11th is written, the closed 10th untouched. `extra-d-mid-before-005-midbefore-x.jpg`, `extra-d-mid-x_mid-press-008-midpress-LL.jpg`
- **Midnight, one-day window (both sizes):** it turns into "Bidding is closed. To change your leave, seek management's approval…". Nothing saved; a typed word goes unsaid. `g72-d-midnight-009-midx-after-midnight.jpg`, `extra-p-mid-before_mid-press-004-midbefore-after.jpg`
- **SAVED:** the refused bid as it was, also after a reload.
- **P, the boxes part: NOT DONE.** A tap on the closed day gives the "Bidding is closed" note with no Remarks box. `g72-p-closed-011-closed-win-tap.jpg`

## N-03 · Delete and Refuse on days that hold two things: FAIL

- **(a) both sizes:** both halves go; both are refused. By the leave's own window, Delete removes that half. One Undo, Redo, reload right. `n03-d-a_bLeave-005`, `-008`, `-011`; `n03-p-a-007`, `-014`, `-018`
- **(b) both sizes: FAIL.** With the other half a filed leave, a medical (ATT C), a course or an overseas duty, Delete takes the approved half alone, which is right, and the window closes with nothing said about what stayed. `n03-d-a_bLeave-017-bLeave-bLeave-delete-2.jpg`, `n03m2-d-bMed-006-bMed-bMed-delete-2.jpg`, `n03-d-bMed_bCse-016-bCse-bCse-delete-2.jpg`, `n03-d-bOd_c-007-bOd-bOd-delete-2.jpg`, `n03-p-bLeave-008-bLeave-bLeave-delete-1.jpg`, `n03m2-p-bMed-008-bMed-bMed-delete-1.jpg`
- **(b) Refuse:** D says "1 decided. 1 skipped (no bid, or filed on the Inputs page)."; P closes and says nothing. `n03-d-a_bLeave-020`, `n03-p-bLeave-015`
- **(c) both sizes:** Delete takes both, the award named first; Refuse takes the leave only. `n03-d-bOd_c-013`, `-015`, `-018`; `n03-p-c-007`, `-009`, `-016`
- **(d) both sizes:** Delete takes both; Refuse takes the waiting bid only. `n03-d-d_reload-005`, `-008`; `n03-p-d-007`, `-014`
- **SAVED:** each record read; one Undo returns the lot every time.
- Notes: the Inputs page offers no half day for a course or an overseas duty, so those were filed whole. The pictures named `…bMed…` in `n03-d-bMed_bCse` hold an OL filed by my mistake; the real medical is in `n03m2-…`.

## N-05 · a week whose saved copy cannot be read (planted): FAIL

- **Drag 20–22, "Private", Refuse (D), planted:** nothing changes, the words stay, the grey "Blocked:" note names the week of 20 Jul. Cleared: "1 decided. 2 not changed: the saved copy of the week of 20 Jul could not be read, so it can't be edited." Wed alone with "Private": refused. `n05-d-r1-003`, `-005`, `-007`
- **Delete over 20–23 (D), planted:** "1 deleted. 2 not deleted: the saved copy of the week of 20 Jul…". `n05-d-r2-005-r2-delete-over2.jpg`
- **Own window, Delete and Refuse (both sizes), planted:** Blocked, the week named. `n05-d-r2-008`, `-010`
- **A leave half in a good week (both sizes), planted:** "Only part was deleted. Some leave is still there: the saved copy of the week of 20 Jul…". `extra-d-part-005-part-part-delete2.jpg`. "Only part was changed" never came up on any press I tried.
- **Day's list (D), planted:** nothing changes, but it says "20 Jul 26 is on a locked week — not deleted" / "— not changed": the day named, not the saved copy. A lead. `n05-d-list-004`, `-006`
- **Approvals (both sizes), planted:** refusing the waiting Wed 22 works, "Refused Ranger's LL · Wed 22 Jul"; one Undo restores. `appr2-d-005-appr-refuse.jpg`, `appr2-p-005-appr-refuse.jpg`
- **Second world, Sun 26 alone (both sizes), planted:** Delete and Refuse Blocked, naming the week of 27 Jul; ✕ with words asks for the second press, then leaves. `n05-d-w2-005`, `-007`, `-009`, `-011`
- **Move (both sizes), planted:** nothing moves; the reason given is "That lands outside what you can edit — pick another day.", even when aimed at a good day, Thu 16 Jul. A lead: the damaged week is not mentioned. `n05-d-w2-017-w2-move-aim-2026-07-16.jpg`
- **One-day window with the range 19–22, Refuse (both sizes), planted: FAIL.** Only Wed 22 is refused; the window closes; nothing says that 20–21 are still approved, and typed words are dropped unsaid. Same in fresh worlds with and without words. `own-d-range-002`, `-004`, `-009`, `-011`; `own-p-range-002`, `-004`, `-009`, `-011`. Delete over the same range does say it: "1 day deleted. 2 days not deleted: the saved copy of the week of 20 Jul…". `own-d-range-007`
- **SAVED, planted:** the leave of the damaged week as it was after a reload; the damaged rows letter for letter the same.

## What was not walked, and how the walk differed from the order

- Exact fit, wrapping and look: NOT DONE, one lead under G1-59.
- P: G1-59's drag-window question, G1-60 (c), (d), G1-66 after its first save, G1-72's boxes, and N-05's day's list were not walked: either no tap reaches them or they were not that row's deciding step.
- I wrote my own scripts and did not use the ready helpers; no file of the project was changed. The report was pushed once, at the end, not after every four or five scenarios.
- To plant the damage: the saved row carries the squadron in its name, and exists only once a note is also typed on the Wednesday, so notes were typed on both Monday and Wednesday.
- When a run was repeated under the same name, its later pictures took the place of the earlier ones with the same number. Pictures ending `notdrawn` are tries where a script looked for a control that was not on screen. Phone pictures were made smaller for the push.
- An early lead, that Undo did not take back the course, was my script pressing under two open windows. It is not a fault.

END: 8 of 8
