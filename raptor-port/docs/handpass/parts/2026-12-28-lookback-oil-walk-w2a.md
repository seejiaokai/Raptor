# Walk report w2a: OIL and deleted people (C20 to C24)

FINDS, one line each:

`FIND 1 | TODAY | Hunter ; Leave War ; give OIL to Cinder and Rune for 14–16 Jul in one drag, drag the same six cells and Delete them (twice), Admin → Users: Delete Cinder (twice), back on the Leave War give Piston an award, press Undo (Piston's goes), press Undo again and again: the arrow stays lit as "Undo — OIL awards" and says the same sentence each time, and nothing older can be undone`

`FIND 2 | TODAY | Hunter ; Leave War ; give Ace an award, give OIL to Cinder and Rune for 14–16 Jul in one drag, Admin → Users: Delete Cinder (twice), back on the Leave War press Undo again and again: the same dead end with another sentence; Rune's award and Ace's older one cannot be undone`

`FIND 3 | TODAY | Saber ; Leave War ; post Static out from 10 Jul, delete him on 15 Jul, press his bare 11 Jul (nothing opens), drag his row 8–16 Jul, Grant OIL, Give FO: a window for 11 Jul opens by itself and covers the whole note that says which days were left out`

**The question asked.** Nobody was seen to get OIL they should not, and nobody lost OIL they were owed. All of it held after a reload. The three finds are about Undo and about a note nobody can read.

## 1. What was walked

- Commit `3ab3ff5ed7bf0854066cdbf9337d2527607c3d6c`; bundle `assets/index-CFp7oKBn.js`.
- The app's own date: 15 Jul 2026. The Users page filled the post-in box with "Wed 15 Jul 26", and awards were stamped "15 Jul 26". C23: the app's own stamp read 18/7. C21 after midnight: the delete had run from 16 Jul.
- Desktop: Chrome for Testing 159.0.8154.112, 1536 × 864. Phone engine: WebKit 26.5, 402 × 874, scale 3. Phone, finger: the same Chrome with touch, 402 × 874.
- `thinking=high`
- Start 27 Dec 2026 19:58 UTC, end 27 Dec 2026 20:33 UTC.
- Page errors and console errors: none in any world.

## 2. The scenarios

| Scenario | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| C20 | D | **FAIL**, one line: the note | `C20-D-s2-DECIDES-b.png` (control: `C20ctl-D-s2-DECIDES-b.png`) | The OIL is right: FO on 8–14 Jul, nothing on 15 or 16; the 11 Jul reason saved; one of the two on 9 Jul deleted; 15–16 refused in the exact words. But a window for 11 Jul opened by itself and lay over the whole note. In sight at first: 0 of 3 points. |
| C20 | Phone, finger | **FAIL**, the same line | `C20-F-s2-DECIDES-b.png` | The same in every part (all five steps were done, not only 3 and 4). |
| C21 | D | **PASS** | `C21A2-D-A3-DECIDES-before.png`, `C21A2-D-A3-DECIDES-give-b.png`, `C21B2-D-B2-DECIDES-before.png`, `C21C-D-C-DECIDES-give-b.png`, and each `…-DECIDES-reload.png` | The delete ran by itself within two seconds of midnight. Static's awards on 16 and 17 Jul went and never came back; 14 and 15 stayed; the neighbour got all three days, once. |
| C22 | D | **FAIL**, one line of world 2: "the arrow does not repeat one sentence for ever" | `C22w2-D-undo-undo4-b.png`, `C22stuck-D-undo4-b.png`, `C22w2-D-w2-DECIDES-reload.png` | No award of Cinder's on 15 or 16 Jul ever returned. But after Piston's award was undone the arrow stayed lit and repeated one sentence: 8 presses, then 3 presses in a second world with the note gone between them. Worlds 1 and 3 pass. |
| C22 | P (world 2) | **FAIL**, the same line | `C22w2-P-undo-undo4-b.png` | The same as on the desktop, 8 presses. |
| C23 | D | **PASS** | `C23-D-2-DECIDES.png`, `C23-D-4-DECIDES-b.png`, `C23-D-6-DECIDES-reload.png` | Friday's HO stayed, Friday never read pending, Cinder's puck stayed on it. The hand award landed on 17 Jul alone. Piston's HO never moved. |
| C24 | D | **PASS** | `C24-D-1-balances.png`, `C24-D-1-balances-landed-DECIDES-b.png`, `C24-D-4-DECIDES-b.png`, `C24-D-5-DECIDES-reload.png` | 14 Jul's FO stayed, the correction stayed, the new Cinder started with 0. In one grant the new one got 14, 15 and 16, the old one 14 alone. |

### The cells, before and after the reload

- **C20:** 8 FO, 9 FO and FO, 10 to 14 FO, 15 and 16 PO. After step 4 and after the reload: one FO on each of 8 to 14 (seven days), and 11 Jul's reason reads "Late claim, checked".
- **C21 A:** given 14–17 (no note). After midnight 14 and 15 only. After Give: Static 14 FO, 15 two FO; Cinder 15, 16, 17 FO. The same after the reload. A second grant of 15–17 landed on 15 alone.
- **C21 B:** Redo went grey at midnight; no award on 16 or 17, on screen or after the reload, for either of them.
- **C21 C:** FO on 13, 14 and 15 only, on screen and after the reload.
- **C22 world 1:** after the delete the Redo arrow is grey, "Nothing to redo."; no award, the same after the reload.
- **C22 worlds 2 and 3:** none of Cinder's on 14, 15 or 16 after the reload. World 2 leaves Piston's 14 Jul, which Redo brought back.
- **C23:** Cinder 17 HO and the FO by hand, 18 nothing; Piston 18 HO.
- **C24:** old Cinder 14 FO and HO; new Cinder 14, 15, 16 HO.

## 3. Every RECORD

**C20, step 1.** Pressing the bare 11 Jul of someone posted out and then deleted opens nothing and says nothing (`C20-D-s1-press11-b.png`). It is not harmless: see find 3.

**C20, words.** Note: "OIL granted for 8–14 Jul only. Static was deleted from 15 Jul." Refusal: "Blocked: Static was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul." (`C20-D-s5-refused-b.png`)

**C21, when the delete ran:** at midnight, with the page open. The cells changed between 23:59:59 and 00:00:01. No note was said.
- The question at the set-up: "Delete Static?" / "On 16 Jul the app deletes him automatically. Days he flew keep his puck."
- World A: the grant window stayed open over midnight, still reading "Static, Cinder 15–17 Jul · 3 days", with the typed reason "Two rows" kept. After Give: "OIL granted, except to Static on 16–17 Jul. Static was deleted from 16 Jul." The second grant: "OIL granted for 15 Jul only. Static was deleted from 16 Jul."
- World B, Redo arrow before midnight: "Redo — OIL awards". After: grey, "Static has been deleted — that change can't be undone".
- World C: the open window changed by itself from "13–20 Jul, All 8 days" to "13–15 Jul, All 3 days", the reason "On the course" kept (`C21C-D-mid-after.png`). Give said nothing, and there was nothing to say: it gave exactly the days the window named. The saved reason was not read back.

**C22, every sentence.**
- World 1: "Undid: OIL awards". After the delete the Undo arrow is grey: "Adding, archiving or restoring a person, and a posting, aren’t undone here — use Restore, Delete or the posting sheet’s own Undo. A delete is final."
- World 2, the drag's Delete asks: "Delete 3 days for Cinder, Rune, including 6 OIL awards (Cinder 14 Jul 1 day, Cinder 15 Jul 1 day, Cinder 16 Jul 1 day, Rune 14 Jul 1 day, Rune 15 Jul 1 day, Rune 16 Jul 1 day)? Tap Delete again."
- World 2, Undo 1: "Undid: Piston’s OIL award". Undo 2 and every one after: "A later change touches the same thing and can’t be undone." The removal of the awards is passed over without a word, as designed. The grant beneath it is not passed over: the arrow keeps offering it. Redo: "Redid: Piston’s OIL award", then grey, "Nothing to redo."
- World 3: **14 Jul does come back.** Undo 1: "Undid: removing OIL awards — the later delete stays; it isn’t undone here." and FO stands on 14 Jul for both. Undo 2: "Undid: OIL awards — the later delete stays; it isn’t undone here." and both go. Then grey. Picture `C22w3-D-undo-undo1-b.png`.

**C23, step 2.** Cinder's own HO on 18 Jul **went at the delete itself**, not at AL1. It read HO before the delete, nothing after it, and nothing after AL1. Sat's heading: "1 pending" and "Publish AL1". The count opens "Waiting to go out as AL1 · 1 change", "DUTY", "Cinder taken off", by Saber (`C23-D-2-sat-pend-b.png`). The issued face on View-only Sched still showed Cinder on DUTY 09:00–13:00 (`C23-D-2-view.png`); the working copy did not. So until AL1 goes out, the issued day shows Cinder at work and the Leave War shows no OIL for it.

**C23, step 3.** Pressing Cinder's 18 Jul opens nothing. **Step 4:** "OIL granted for 17 Jul only. Cinder was deleted from 18 Jul." **Step 5:** "Published AL1 · 1 item on Sat only · approved by Anvil".

**C24, step 1.** Before the delete the OIL read 5.5 on the tracker and in Balances; the grid's row shows leave, 19, not OIL. After it Balances reads 6. The +0.5 dated 8 Aug and the 1 day of OIL leave in May 2027 both fell away, and the −0.5 correction still counts. **The OIL tracker no longer lists Cinder.** Balances still does, and pressing its "6 ›" opens the tracker at its top, on other people, with no Cinder and no word why (`C24-D-1-balances-landed-DECIDES-b.png`).

**C24, step 2.** Everything reads: "Wed · Quals · Cinder: deleted — → yes; archived — → yes", "Wed · Leave War · Cinder: OIL -0.5 15 Jul — Counted twice: given", "Tue · Leave War · Cinder: FO 14 Jul: OIL award given · 1 day", all by Saber, 15/7 10:00 (`C24-D-2-changes-b.png`).

**C24, step 4.** "OIL granted, except to Cinder on 15–16 Jul. Cinder was deleted from 15 Jul." Which Cinder it means can only be worked out from "was deleted".

## 4. Leads, and my own paths

**Lead 1, two Cinders in Balances.** With a new Cinder on the books, Balances lists two rows with the same name and CAT: 6.5 (the deleted one) and 1.5. Pressing the deleted one's "6.5 ›" opens the tracker, where the only Cinder is the new one with 1.5, further down the list. A person could take that for the same Cinder and "correct" the wrong one's OIL. Picture `C24-D-5-balances-landed-DECIDES1-b.png`. Seen once.

**Lead 2, the two rows changed places.** On the grid the deleted Cinder stood above the new one before the reload and below it after. No OIL moved. Pictures `C24-D-4-DECIDES-b.png` and `C24-D-5-DECIDES-reload.png`.

**Lead 3, a sentence.** After Cinder's delete, undoing Ace's award says "Undid: Ace’s OIL award — the later delete stays; it isn’t undone here." The delete has nothing to do with Ace, and the note does not say whose it is. Seen twice (`OWN1-D-undo2-b.png`).

**Own path 1 (find 1).** *Why:* to see whether the stuck arrow only looks odd or really blocks. *Presses:* Ace's award first, then the presses of world 2. *Seen:* Ace's award could never be reached. Control: the same without deleting Cinder; every Undo worked in turn, down to Ace's. Pictures `C22stuck-D-undo2-b.png` to `undo4-b.png`, `C22stuckctl-D-undo4-b.png`. Find 1 in all: three worlds, two desktop and one phone.

**Own path 2 (find 2).** *Why:* does it also happen when the awards were never removed? *Presses:* Ace's award; Cinder and Rune 14–16 Jul; Delete Cinder; Undo three times. *Seen, in two fresh worlds:* "A later change to a person (added, archived, restored or posted) touches the same thing, so this can’t be undone — change it back by hand." each time; the arrow stays lit; Rune's award and Ace's stay out of reach. The sentence lists added, archived, restored and posted, but not deleted, which is what happened. Pictures `OWN3-D-undo1-b.png` to `undo3-b.png`, `OWN3b-D-undo3-b.png`. Control: with the grant on 14 Jul alone, a day Cinder may still have, Undo worked and moved on, twice (`OWN1-…`, `OWN1b-…`).

**Own path 3 (find 3).** *Why:* is the waiting window forgotten when the page is left? *Presses:* as find 3, but Inputs and back between the press on 11 Jul and the grant (10–14 Jul). *Seen:* the window for 11 Jul still opened by itself after Give (`OWN2-D-give-b.png`). Tried once. Find 3 in all: three desktop worlds (one of them the page-left one) and one phone world with it, and none in the control, where 11 Jul was not pressed first and the note was in full sight. The window that opens has Delete and all the leave buttons on it.

**Own path 4, tried once.** *Why:* the course form offered OIL for Sat 18 and Sun 19 Jul, days after Static's Delete was set to run. *Presses:* world C of C21 with "All days" in place of "No OIL". *Seen:* no OIL on or after 16 Jul once the delete had run, nor after the reload (`C21Call-D-C-DECIDES-reload.png`). The form does not say that those days come after the Delete.

## 5. Where I had to look for a control

- Static's and Cinder's rows are below the fold on the Leave War: scrolled down with the wheel.
- After a visit to Admin, the Leave War opens scrolled down, with the months above the screen: scrolled up.
- + Item on the board, and 20 Jul in the new input's calendar: scrolled down, inside the board and inside the window.
- "All changes" has no button on the Leave War: it is the clock on Edit Schedule.
- For an archived person, Delete is under the row in ▾ Archived, beside Restore.
- After saving the holiday in C23, the app asked its OIL question about Nomad. Answered No, as a person would, before going on. Its window lay over the Calendar window's ✕ until then.

## 6. What I did not look at, and why

- **Fit, wrapping, exact looks:** NOT DONE, as ordered.
- **C24 and C23 on a phone, C21 on a phone, C22 worlds 1 and 3 on a phone:** not asked for.
- **The reason typed in C21 world C:** kept in the window over midnight, but not read back from the saved award.
- **A real swipe on the phone:** the driver cannot swipe up and down; the page was scrolled by the script there. The sideways move and the OIL drag in the finger world were made with touch. In the phone engine the drag was made with the mouse, as allowed.
- **Names in lists (the signers, Person, Type, seat, CAT)** were chosen through the driver, not by opening the list with the mouse.

**How the runs went.**
- **Test clock:** after a fast-forward and a reload the Leave War came up blank until the page was left and opened again. It also happened with no Delete set, and never when midnight passed without a fast-forward, so it is the test clock, not the app.
- **Runs cut short by my own scripts:** the first tries of C20, C22 world 2, C23 and C24 stopped on a script mistake and were run again in fresh worlds. Their pictures were cleared, so they are not cited. The first runs of C21 worlds A and B agree with the ones cited as far as they got; their steps are in `steps.txt` as C21A and C21B, without pictures.
- **Pushing:** saved and pushed once, at the end, not after every second scenario as the order asks.
- **First picture of each pair:** apart from the page moving to the changed place at an Undo, it shows only "Saving…" at the top right, or the note still fading in.

## 7. Pictures and branch

348 pictures, cut to 256 colours, whole windows. Steps: `steps.txt`. Branch: `claude/cloud-walk-623-oil-w2a`.

END: 5 of 5
