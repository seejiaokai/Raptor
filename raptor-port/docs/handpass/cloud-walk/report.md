# Walk c: the event window, money, Undo, reloads and bad orders (EVENT-WINDOW-ASKS)

**1. Setting**
- Commit `477beffa4528239f0705d3fadf80a7198d2160c0`; bundle `index-rArUpsVu.js`; date in the app Wed 15 Jul 2026, 10:00, UTC+08:00. `thinking=high`. 2 Jan 2027, 09:52 to about 10:40 UTC.
- **The phone ran in Chrome with a touch screen (`EV_PHONE=chrome`), not WebKit:** this machine's rules forbid `playwright install`. Chrome for Testing 159.0.8154.112 ran every size.
- No handoff block was pasted in. A hook of this session printed a shell error after most commands; it touched nothing walked.

**2. Scenarios**

| | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| c1 (a) | P | PASS | c1a-P-08-list | List opens by itself with 2 lines; Later; bell says 2; the move goes on to 24 Jul. Undo: the move, the change, Camp. |
| c1 (b) | D | PASS | c1b-D-12-bell-part | One answered, bell says 1. Four Undos, four Redos, none skipped. After the move there is nothing to publish again and no OIL. |
| c1 (c) | P | PASS | c1c-P-20-oil-after-again | 5, then 6 once AL1 is out, 5 once undone. Undo takes AL1 back before the event, so "publish once more" had nothing to publish; I walked that by moving the event (section 4). |
| c1 (d) ✕, beside | P, D | PASS | c1d-x-P-13-landed | ✕: the move is still on. Beside: the day is picked (P: Confirm; D: lands at once). |
| c1 (d) Escape | D | **FAIL** | own-esc2-D-07-Escape-once | Failed line: after Escape, the tap for the day is taken by something else. FIND 1. |
| c1 (e) | D | PASS | c1e1-D-10-landed | Off day, and PH on Sat 18 (no work that day): no list, no bell line. Off day: no OIL. |
| c2 (a) | P | PASS | c2a-P-17-reload-her-window | 19, 18, 19, 18 in Balances, her window and the grid, before and after the reload; also after Undo and Redo. |
| c2 (b) | P, L | PASS | c2b-P-10-deleted | The old window is gone; Delete takes the 14th alone; she stays at 19. |
| c2 (c) | P | PASS | c2c-P-09-gone | The Off day goes, the PH stays. |
| c2 (d) | P | PASS | c2a-P-22-ranger-tap | Ranger's box has no Edit; no gear on Inputs. |
| c3 (a) | P | PASS | c3a-P-13-undo1b-discard | Asked each time; one step each; the same from Inputs. |
| c3 (b) | D | PASS | c3b-D-04-x | No way to Undo with the window open: a press there counts as outside and asks. Ctrl+Z only changes the typed words. |
| c3 (c), (d) | P | PASS | c3c-bid-P-02-undo | Event, bar, preset, row: asked with "camp", quiet when untouched, then closed. Leave bid: window stays. |
| c3 (e) | P | PASS | c3e-presets-P-10-undo-over-presets2-discard | New event and Edit presets: the same. |
| c4 | P, L | PASS | c4-out-P-03-logout-asks | One card names both. No draft comes back; 149 shows nothing of 142's. |
| c5 (a)–(h) | D | PASS | c5-a-plain-D-04-tapped | 19 cases, each both ways. Only the chosen event ever moved. |
| c5 (a), (c), (d), (h) | P | PASS | c5-d2-plain-P-04-tapped | The same. |
| c6 (a)–(d) | P, D | PASS | c6brep-D-12-after-hol | Followers print HOL. A bar always prints its name, so "PH" stays on it; its On grid box reads HOL, as on a bar never touched. Undo arrow unchanged after each Save. |

c5 (h), Redo after "Save and move": NOT DONE, the save empties Redo. Exact looks and fit: NOT DONE, as ordered.

**3. Records**
- c1: the answer is a step of its own, between the move and the change: "Undo — an OIL answer"; two answers at once read "Undo — 2 inputs". Undoing it shows the Inputs page (c1b-D-18-b-undo2). After the move the bell has no Camp line; 24 Jul asks nothing.
- c3: the meeting's Undo shows Inputs; coming back, the event window still holds "camp" (c3c-meeting-P-03-back). Untouched, it closes at the next press.
- c4: "Discard what you typed? Add a holiday · Leave War event: Camp, 14 Jul". One box: "Leave War event: Camp, 14 Jul". The form's **Cancel** never asks, even with name and date filled; the event keeps "camp" (c4-two-P-03-form-cancel).
- c5: nothing says the move is over; the bar just goes. A tap on 22 Jul then opens a new event's window. Member view: first lead below.
- c6 (e): "Polling Day" prints PD before and after.

**For the owner**
- (i) Keys after "Keep editing", Calendar over the event window on the Leave War: on the holiday form's Delete; after Escape the same (own-keys2-L-05-kept).
- (ii) "Delete" with "camp" not saved: asks nothing, the event goes at once; one Undo brings back "Camp" (own-del-D-02-delete).
- (iii) Fair on the 16th renamed Camp beside Camps on the 14th and 15th: "Save and move" shows; the 16th alone moves (own-same-D-04-22-tapped).
- "Reading" and "[promise]" lines judged, all PASS: every way out counts (c3b-D-02-undo-poked, c4-149-P-03-149-asks); Redo as Undo (c3a-P-15-redo1); the long name (c4-out-P-03-logout-asks); the move on beneath the list (c1a-P-10-later); the move ending by itself (c5-e-plain-D-04-tapped); the list's Undo bringing back Camp only (c5-d1-plain-D-04-tapped); a changed kind or preset still moving (c5-f1-plain-D-04-events-list); unrelated changes not ending it (c5-g1-plain-D-03-tapped); Undo, 149, 2027 and Inputs ending it (c5-h3-plain-D-06-tapped).

**4. Faults, leads, my own roads**

**FIND 1, in all 3 worlds, D.** Saber, Leave War, a Note "Camp" on the published 17 Jul with Cinder's duty: Camp, Edit, PH, Move…, Save and move. The OIL list stands over the grid with "Tap a day to move this event" below. **Escape:** the list stays and the move ends, without a word. Tapping 24 Jul opens a new, empty event. A second Escape closes the list. Cost: he means to put the list away, loses the move and may make a second event. Script `c1c.mjs`, `own.mjs`; c1d-esc-D-07-escape, c1f-esc-D-09-end.

Leads:
- **"Nothing to move." and then it moves (5 of 5, P and D).** Move waiting, member view, a day tapped: the bar says "Nothing to move." and keeps saying it back in the admin view. The next day tapped moves Camp: on D at once, on P after Confirm (c5-h6-plain-D-04-the-moment, -06-tapped).
- **An OIL answer pressed but not saved is lost without a question** when the move gets its day (twice: c1f-answer-D-10-tap-24, own-answer2-P-11-confirmed). If Undo brings the holiday back, the bell counts 2 again.
- A public holiday moved ONTO a published day opens its list, but nothing says to publish again; only the event window has those words (once: own-onto-D-02-landed-on-17).
- On D, "OIL answered for 1 input" covers the move bar's Cancel for a moment (c1b-D-11-answered).
- The filed "one day given another date stays on its old day" also comes through "Save and move": PH on 14, changed to 15, moved to 22, leaves two holidays (c6d-day-D-04-before-hol).

My own roads, all right: OIL earned by AL1, the holiday moved away, AL2: 6 back to 5 (c1f-money-D-19-oil-al2); two Camps side by side and on two rows, each deleted under a waiting move (own-twin, own-rows); Camp deleted with Confirm on offer (own-confirm); the bell's count and its list agree, 1 and 1 (own-count-P-09-list).

**5. Plain round, and gaps**
- Hard to find: after "Other…" the cursor is not in Name, so what I typed went nowhere (plain2-P-05-typed). On P the 14th sits half off the right edge.
- I had read the order, controls included, before the plain round; I then pressed only by words on screen.
- Not looked at: c2 (a), (c), (d) on L; "Import sheet"; a held finger. "The bar over the grid": I found none with Cinder's figure, so I read the grid's +LVE column.
- Only a real iPhone can show its keyboard, its own taps, and all of this in Safari.

**6. Totals**
- Pictures: 1,055. Page errors: none. Stopped runs in `steps.txt` are my scripts' own slips, each run again or covered by another run. Branch `claude/cloud-walk-735-event-c`.
- I sign off nothing. I found no wrong leave or OIL figure, and no event moved but the one chosen. **I would hold back** FIND 1 and the "Nothing to move." bar: both tell a person one thing about a waiting move while another is true.

**7.**
FIND 1 | TODAY | Saber ; Leave War, computer ; a Note on a published day with a duty opened, Edit, PH, Move…, Save and move, Escape while the OIL list is up, then a day tapped

END: 6 of 6
