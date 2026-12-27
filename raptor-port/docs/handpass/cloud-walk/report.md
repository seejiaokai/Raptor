# Walk W9 — scenarios 25, 44, 42, 35

## 1. Set-up

- Commit `4bb4f209137d5fe0e114ac14823e135ddd973611`, built here; bundle `assets/index-6G1nOxk6.js`, styles `index-4axW2z7Y.css`.
- The app's own date: Tue 14 Jul 2026. Browser clock UTC+08:00, set to 14 Jul 2026 09:00 and running.
- Browser: Chrome for Testing 159.0.8154.112. Desktop 1536 x 864; members narrowed to 402 x 874. WebKit not used (no phone scenario in this order).
- `thinking=high`
- Start 09:48 UTC, end 10:11 UTC, 27 Dec 2026.
- No console error and no page error seen in any world.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 25 | PASS | `25-3-149-week3aug-DECIDES.png`, `25-3-149-week3aug-unavailable-DECIDES.png`, `25-4-142-week3aug-DECIDES.png`, `25-2-osprey-bell-DECIDES.png` | Osprey's leave went from bid to approval to the move to Tue 4 Aug, and stood once only on 149's Leave War, Inputs, Balances and schedule. Nothing of it showed on 142, and all of it was there after a reload. |
| 44 | FAIL | `44-3-one-box-fresh-world-DECIDES.png` (failed line); `44-2-balances-to149-DECIDES.png`, `44-4-view149-DECIDES.png`, `44-4-view142-DECIDES.png` (the rest) | Failed line: "one typed box closes quietly, two ask". In the OIL tracker one typed box also asks "Discard what you typed?"; seen in two worlds. Every other line held: 142's figures never showed on 149's Balances, each award and Undo stayed in its squadron, and the 2028 period was made for 149 alone. |
| 42 | PASS | `42-2-149-thu-DECIDES.png`, `42-2-142-thu-DECIDES.png`, `42-5-ranger-thu-DECIDES.png` | Done as a new person, without the guide. 142's Thursday was built, signed, published and amended as AL1; the half-typed in-time line was saved on 142 and nothing reached 149. Ranger read AL1, and all of it was there after a reload. |
| 35 | FAIL | `35-6-fresh-pick-after-move.png` (failed line); `35-2-142-chart-DECIDES.png`, `35-2-149-chart-DECIDES.png`, `35-1-149-marking-DECIDES.png`, `35-5-osprey-marking-DECIDES.png` (the rest) | Failed line: the question at PICK 149 after moving a ball. None came, because a moved ball saves itself at once; seen in two worlds. With an added event the question did come, with the right words. "Discard them" then dropped the event but kept a ball moved in the same edit. Students, marks and charts never crossed squadrons. |

## 3. The records

**25, the bell lines' words**
- Osprey: "Your leave Mon 3 Aug — LL approved · Kestrel — now" and "Leave War 1 Aug – 31 Aug — Bidding open · Kestrel — 1 min" (`25-2-osprey-bell-DECIDES.png`).
- Kestrel, after Osprey's bid: "Nothing new" (`25-2-kestrel-bell.png`). After Osprey moved the leave: "LL Tue 4 Aug — Now Tue 4 Aug · Osprey" (`25-3-kestrel-bell2.png`).
- Also seen: MY LEAVE read "approved by Kestrel · today 09:01"; once Osprey had moved the leave it read "Approved" alone. Inputs says "Placed by Kestrel for Osprey", though Osprey made the bid.

**44, the remark typed in step 2** ("swap with Cinch", Anvil, Wed 5 Aug)
- The first press on the squadron picker only closed the window, with no question and no note. The remark was lost: the box was empty on reopening. A second press opened the picker (`44-2-remark.png`, `44-2-pick-attempt.png`, `44-2-remark-reopened.png`).

**42, the Logic value**
- It adds one line to "To go out": "Suggested briefs changed · Brief before take-off · 2h20 → 2h · VL SAT, RU AD, VL BFM, RU BFM, ED BFM" (`42-4-togoout-logic-only.png`). With the Ace swap the count was 2; Undo took it to 1 and Redo back to 2.

**42, the week 142 opens on**
- The week last shown, whichever squadron showed it. 142 left on 13 Jul came back on 13 Jul; 142 on 20 Jul opened 149 on 20 Jul; 149 moved to 27 Jul brought 142 back on 27 Jul (`42-7-week-after-pick-back.png`).

**35, step 2: where he stands when the question comes from Quals**
- The question comes up over Quals with 142 still picked. After "Discard them" he is on 149, still on Quals (`35-2-question-from-quals.png`, `35-2-discarded.png`).
- Its words: "You have unsaved chart edits on “2026”. / Save them before switching to 149? / Stay · Discard them · Save them" (`35-2-question.png`).

**35, step 3: the Tracker's own Redo**
- Still there after leaving for the schedule, and after a pick away and back: "Redo the mark on ACG-01 for TALISMAN (Ctrl+Y)" (`35-3-redo-after-leaving.png`).
- Undo's words: on 142 "Undo the mark on ACG-01 for TALISMAN (Ctrl+Z)", on 149 "Undo the mark on ST-02 for STUDENT A (Ctrl+Z)" (`35-3-142-tracker-undo-rest.png`, `35-3-149-tracker-undo-rest.png`).

**35, step 4: the schedule's Redo after a Tracker mark**
- Still stands: "Redo — a day note". Pressed, it said "Redid: a day note" (`35-4-schedule-redo-rest.png`, `35-4-schedule-redo-pressed.png`).

**35, the down-day figure**
- "0 days" for both Talisman and Condor with their courses filed. Condor's window: "Down days — CONDOR · 0 days · No medical inputs since the course start. Since the course start, 14 Jul 2026. Medical inputs are changed on the Inputs page." (`35-1-149-downdays.png`). A course does not count as down days. STUDENT A and B show "—".

## 4. Leads

1. **"Discard them" does not discard a moved ball, and empties the Tracker's Undo.** On 142: Edit chart layout, add an event, move a ball, pick 149, "Discard them", back to 142. The added event was gone, the ball stayed where it was moved, and Undo was empty, so neither that move nor the earlier marks could be undone. Two worlds (`35-2-142-after-discard.png`, `35-6-fresh-after-discard.png`).
2. **An early Undo on the approval note is ignored without a word.** On 149's Approvals and again on 142's: Approve, then Undo on the passing note. Pressed about 0.2, 0.4 and 0.55 seconds after approving, nothing happened: the leave stayed approved. At 0.9, 1.2 and 1.5 seconds it worked. It may be a deliberate guard against a double press (`25-2-note-undo-after-200ms.png`, `25-2-note-undo-after-550ms.png`, `25-2-note-undo-after-900ms.png`, `93-note-undo-400ms.png`, `93-note-undo-1200ms.png`).
3. **The typed remark is lost without a question** when the squadron picker is pressed (the 44 record above). The next press opens the picker as if nothing had been typed.
4. The calendars mark the 13th as today, while the rest of the app says Tue 14 Jul (`44-4-duty-form.png`). Probably the demo week's starting day.
5. After a pick away and back, the week still shows Thursday but the AIRCREW panel has gone back to Monday (`42-2-142-back.png`).
6. 149's sign lists offer "Kestrel" and "Saber · 142" but not Hunter, who was working there with Plan of 149. He has no Scheduler tick, so this may be right (`42-3-149-signs.png`).
7. A new wave lands out of sight lower on the board; only the note "Wave added" tells of it (`42-1-wave-added.png`).
8. Pressing a crew puck in a seat and then a name only lights the person up; the swap needed a drag.

### My own paths

- **Early Undo on the note:** tried because the first Undo seemed to do nothing. Lead 2 above.
- **Add an event and move a ball, then Discard:** tried because the moved ball had raised no question. Lead 1 above.
- **Marking window left open on 142, then pick 149:** the window closes and nothing is marked (`90-marking-open-across-pick.png`). Found nothing.
- **Tracker "Edit details" with two boxes typed, then the picker:** it asks; Keep editing and Save changed 142 alone (`90-details-press-picker.png`, `90-149-details.png`). Found nothing.
- **142's publishes in 149's change history or Kestrel's bell:** neither shows them; 142's history lists both (`91-149-history.png`, `91-142-history.png`, `91-kestrel-bell.png`). Found nothing.
- **ATT C filed for Condor on 149:** his down days went to "1 day"; Talisman on 142 stayed at 0 (`92-149-downdays.png`). Found nothing.

The last four were each tried once, not twice.

## 5. Where I had to look for a control

- "Edit chart layout": behind the pencil beside SYLLABUS on the Tracker.
- "No. of Down Days": lower down in the Tracker's Info panel.
- Grant OIL in the Grid's day window: needs a second press while the "⋯" menu is open.
- The squadron picker: covered while the OIL tracker is open.
- The new wave, duty desk and sim rows: below, on the board.
- 142's Thursday heading: hides under the top bar once the page is scrolled; scroll to the top first.
- The input window's lower calendar weeks: covered by the window's foot until it is scrolled.
- On a narrow screen, another day: the calendar button.

## 6. What I did not look at, and why

- Fit, wrapping and exact looks: judged elsewhere, by the order.
- The phone engine (WebKit): no phone scenario in this order.
- 44 step 3, "PICK 142" from inside the OIL tracker: the tracker covers the picker. Done from the Grid's Grant OIL window instead: with two boxes typed it asked "Discard what you typed?", Keep editing kept both, and Discard closed it (`44-3-pick142-asks.png`, `44-3-pick142-discarded.png`).
- Attached documents: none was attached to any filing.
- Leads 3 to 8 were seen in passing and not followed further.

## 7. Count

222 pictures, branch `claude/cloud-walk-614-w9`.

END: 4 of 4
