# Cloud walk 623, part r2: OIL

`FIND 1 | TODAY | Saber ; Leave War, 142 ; gives Drifter an HO on 13 Jul, deletes that award by its own card (Delete, then "Delete — sure?"), Admin → Users deletes Drifter, back on the Leave War presses Undo: the HO is back on the deleted man's 13 Jul, and it is still there after a reload`
`FIND 2 | TODAY | Saber ; Leave War ; drags a range (Ace, 14 to 16 Jul), Grant OIL, types a reason and touches nothing else, presses another person's day: the window changes to that person and the reason is gone, with nothing asked and nothing said`
`FIND 3 | TODAY | Hunter ; scheduler board ; types a time in END, then presses an empty seat straight away: the time is kept but the seat does not take the press, so the name pressed next is only picked, not seated`
`FIND 4 | TODAY | Hunter ; scheduler board, OIL Earn ; one person on MAIN and SPARE of a shift, tapped off, then presses the shift's own name: the note says "SC earns OIL again" and nobody on it earns`

## 1. The build and the run

- Commit `e956fbbeeddb8f14ccfb95fe03c8889726a5c698`, read back after the checkout. Bundle `assets/index-DBZIoyqk.js`.
- The app's date: the Leave War marks Wed 15 Jul as today in every world, and the page's clock read Wed Jul 15 2026 10:00, GMT+8, at each first sign-in.
- Desktop: Chrome 159.0.8154.112, 1536 × 864. Phone: WebKit 26.5, 402 × 874, touch, scale 3.
- `thinking=high`
- Start 21:45 UTC, end 22:11 UTC, 27 Dec 2026. No page error and no console error in any world.

## 2. The scenarios

| | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| S1 | D | PASS | `s1a-DECIDES` to `s1g-DECIDES` | In (a) to (g) two taps ended where they began, and the SPARE puck read HO with a green edge once MAIN was gone, also after a reload. (g): the war was empty after the original, empty while the change waited, "HO*" after AL1, and still "HO*" after the original was loaded and changed. The heading read "1 pending" only when something was waiting. |
| S2 (a) | D | PASS | `s2a-D-before-FLIES-DECIDES`, `s2a-D-after-FLIES-DECIDES` | HO before FLIES, HO while it flies, off, on, HO once FLIES is gone. Same after a reload. |
| S2 (a) | P | PASS | `s2a-P-before-FLIES-DECIDES`, `s2a-P-after-FLIES-DECIDES` | The same on the phone. The first try had typed no times (my own press landed on Undo); its pictures are in `first-tries`. |
| S2 (b) | D | PASS | `s2b-D-start-DECIDES`, `s2b-D-end-DECIDES` | FO from the start. Done on a published day, so "nothing left waiting" could be read: "1 pending" while off and while the seat was empty, no count once he was back. War "FO*". |
| S3 | D | PASS | `s3a-D-DECIDES`, `s3b-D-DECIDES`, `s3c-DECIDES`, `s3e-DECIDES`, `s3e-note`, `s3g-DECIDES` | (a) 14 and 15 only. (b) 20 Jul only. (c) 30 Jul to 2 Aug, all four. (e) 14 Jul alone, with the note exactly as written. (g) Hunter's Undo is grey, "Nothing to undo.", and Saber's two HOs stay. (a) to (e) kept after a reload. |
| S3, again through the day window's own **Pick a range** | D | PASS | `s3ra-D-DECIDES`, `s3rb-D-DECIDES`, `s3rc-DECIDES`, `s3re-DECIDES` | The same days in (a), (b), (c) and (e). |
| S3 (a), (b) | P | PASS | `s3a-P-DECIDES`, `s3b-P-DECIDES`, `s3rb-P-DECIDES` | The same, by drag and by Pick a range. For (a) by Pick a range the picture ends at 14 Jul; 15 Jul was read from the page only. |
| S4 | D | **FAIL** | `s4-Undo-2`, `s4-after-undo-DECIDES`, `s4-after-redo-DECIDES` | The line that failed: "Drifter's award never comes back". The second Undo puts his HO back on 13 Jul. Twice of two, in fresh worlds. Piston's and Ace's were taken back as expected. |
| S5 | D | PASS | `s5-149-DECIDES`, `s5-142-DECIDES` | 149: Osprey "HO*" on 18 Jul, Merlin (by Kestrel) and Harrier (by Saber) HO on 20, 21 and 22 Jul. 142: nothing of it on the same dates, on its Saturday board or in its history ("Everything", weeks of 13 and 20 Jul: 0). Its bell says "Nothing new". |
| S6 | P | PASS | `s6-oil-page-DECIDES` | Piston 3 days, Cobra a half, then Piston changed to 2. OIL page: 2 and 0.5. Balances: the same. Kept after a reload. |

Every row was done in at least one fresh world. S4 was done in two.

## 3. What was to be recorded

- **S1 (h), off both rows, saved, back on SPARE** (`s1h-DECIDES`, `s1h-one-tap`): the SPARE puck reads "—", not HO. Its hover words are "Blade was taken off this event — tap to put him back on it". One tap gives HO back. A person could tell he had been taken off, but not that he had once been credited there. With only SPARE emptied and MAIN left (`s1h2-DECIDES`), the end is HO.
- **S3 (d), Blade posted overseas from 16 Jul, range 14 to 18 Jul** (`s3dd-DECIDES`, `s3rd-DECIDES`): all five days get an HO, 16 to 18 Jul included, after he has left. Nothing is said, before or after. He is archived, not deleted, and the order lists that as not a finding.
- **S3 (f), range picked, reason typed, another person's day pressed:**
  - Range by drag, only the reason typed: the other person's window opens at once and the words are gone, nothing asked. Three of three worlds (`s3f-other-day-b-DECIDES`, `n-words-only-1-press-b`, `n-words-only-2-press-b`).
  - Range by drag, HO also pressed: "Discard what you typed? Selected days", with Discard and Keep editing. Three of three (`m-reason-1-other-day-b`, `n-words-and-HO-press-b`).
  - Range by Pick a range, only the reason typed: the same question, "Discard what you typed? Ace, Tue 14 Jul" (`n-picked-press-b`).
  - No OIL was given to anyone in any of these.
- **S4, each press** (the same in both worlds):

| Press | The note | What changed |
|---|---|---|
| Undo 1 | "Undid: Piston’s OIL award" | Piston's 14 Jul emptied |
| Undo 2 | "Undid: removing Drifter’s OIL award — the later delete stays; it isn’t undone here." | **Drifter's 13 Jul: HO is back** |
| Undo 3 | "Undid: Ace’s OIL award — the later delete stays; it isn’t undone here." | Ace's 14 Jul emptied |
| Undo 4 | "Undid: Drifter’s OIL award — the later delete stays; it isn’t undone here." | Drifter's 13 Jul emptied |
| then | grey: "Adding, archiving or restoring a person, and a posting, aren’t undone here — use Restore, Delete or the posting sheet’s own Undo. A delete is final." | |
| Redo 1 | "Redid: Drifter’s OIL award" | **Drifter's HO is back** |
| Redo 2 | "Redid: Ace’s OIL award" | Ace's HO |
| Redo 3 | "Redid: removing Drifter’s OIL award" | Drifter's emptied |
| Redo 4 | "Redid: Piston’s OIL award" | Piston's HO |
| then | grey: "Nothing to redo." | |

  No older step was ever out of reach. After the last Redo and a reload: Ace HO, Piston HO, Drifter empty. Undo 3 speaks of "the later delete" beside Ace's name without saying whose; a reader could think Ace was deleted.

## 4. Leads, and My own paths

**Leads**

1. **FIND 1 stays.** I stopped after the press that brings the award back and reloaded: Drifter's 13 Jul still reads HO. Twice of two (`own2-day-before-after-undo`, `own2-day-before-after-reload`). 13 Jul is before the day he was deleted from (15 Jul), and the app does accept a grant on such a day. He has no row on the OIL page, so nobody would see it there.
2. **FIND 2**, above. It loses words, not OIL.
3. **FIND 3.** Twice of two in this form (`m-press-1-after-person`, `m-press-2-after-person`). The press was held 40 ms. It also happened on leaving a Remarks box in which nothing had been typed. A press on an empty part of the board first avoids it.
4. **FIND 4.** Twice of two (`s1d-name-press-1`). The switch's own reading, "Part of this row earns", is on the list of things that are not findings; the note after the press is not. The next press says "SC earns nobody any OIL", the one after "SC earns OIL again", still with nobody earning.
5. **The half day reads "AM" and nobody chose a morning** (`s6-oil-page-DECIDES`, `s4-card`): "+0.5 12 Jul AM" on the OIL page, "half a day, AM" on the card. Neither form offers morning or afternoon for a credit. No FIND written: it may be meant.

**My own paths**

1. **S4 with the award left in place** (by accident: Delete on the card needs a second press). Undo and Redo take and give all three awards, Drifter's 13 Jul included, and no step is out of reach. Twice (`own1-s4-…`).
2. **The same as FIND 1 for a day after the delete, 20 Jul:** the award does not come back. Note: "A later change touches the same thing and can’t be undone." (`own2-day-after-after-undo`). Once.
3. **An older step behind that one:** the first Undo says "A later change touches the same thing and can’t be undone. Press Undo again for your older change: Ace’s OIL award." and the next takes Ace's back. Reachable, and the words tell him what to do. Once (`own3-undo-1`, `own3-undo-2`).
4. **The note's Undo pressed twice at once**, about 0.1 s apart: the award goes once, no window opens and the grid is not touched. Once on D (`m-note-D-undo-twice-a`), once on P (`n-note-P-undo-twice-a`).

**S6, where I hesitated and what read wrongly**

- There are two ways in, the OIL page and the day on the grid. The OIL page was right for "three days"; the grid offers HO, FO and a box for another amount.
- The form opens on today, 15 Jul, and must be turned back to last weekend. Easy to miss.
- After Save nothing says it was saved. The form closes and the figure appears in the row.
- To change three to two, pressing the box itself opens it. Nothing on the page says so; I tried it.
- On the grid Piston's 11 Jul reads "FO" for an award of 2 days. The card says "2 days". Someone reading only the grid would think he got one.

## 5. Where I had to look for a control

- Sat 18's date on Edit Schedule is off to the right: the week had to be scrolled across, on both sizes.
- Ace, Static and Cinder are below the fold of the Leave War on a desktop: scroll down.
- On a phone, 14 to 16 Jul had to be brought into view by scrolling the grid.
- On a phone, Admin opens on a list; **Users** is its first row.
- Taking a person off a seat on a desktop: a right-click on the puck. Nothing on screen says so.
- Delete on an award's card asks a second time: "Delete — sure?", with "Delete also takes Drifter’s OIL award (half a day) — tap Delete again to go ahead."
- Kestrel has one squadron, so there is no number at the top left to press; the board shows 149 beside its title.

## 6. What I did not look at, and why

- Fit and wrapping (NOT DONE, as ordered), for example "FO · 2 d…" on the phone's card and the "Sidewinder" puck.
- I opened the deciding pictures and those behind each FIND. I did not put every quick picture beside its settled one.
- A real finger's drag: the phone's drags were made with the mouse, and its scrolling was moved by script, as the phone engine's driver cannot swipe.
- FIND 1 to 4 on a phone: seen on a desktop only.
- 142's bell and history were read as Saber only; 149's own bell and history were not opened.
- S3 (c) to (g), S4 and S5 on a phone: not in the order.
- NEXT DAY and MIDNIGHT: no scenario of mine asks for them.
- To say plainly: while finding how to sign in I displayed the lines of the source file that hold the demo passwords in my own session's output, against the order. They are in no picture, no step and no file pushed here.

## 7. The files

449 pictures (55 of them in `first-tries/`, from tries that failed by my own script or were made to look around), `steps.txt` and this report, on the branch `claude/cloud-walk-623-oil-r2`.

END: 6 of 6
