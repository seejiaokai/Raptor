# Walk W3 (job C603-FULL-W3): scenarios 8, 10, 19, 16, 26

## 1. The build and the run

- Commit `4bb4f209137d5fe0e114ac14823e135ddd973611` (checked out and printed). Bundle `index-6G1nOxk6.js`.
- `thinking=high`
- Browser: Google Chrome for Testing 159.0.8154.112, 1536 × 864, UTC+08:00. All five scenarios are desktop ones, so the phone engine was not installed or used.
- The date the app shows, with the clock at Tue 14 Jul 2026 09:00: the Inputs list opens on "14 Jul → 28 Jul"; Edit Schedule marks "Jul 13 · Today" (the known effect of a set clock). After scenario 16's two midnights the Inputs calendar marks 16 Jul on both squadrons.
- Start 09:49 UTC, end 10:10 UTC, 27 Dec 2026.
- No browser error in any run.
- Picture names: `<scenario><run>-<number>-<step>.png`. Runs `10a` and `10b` are scenario 10's two worlds; `19b`, `16b`, `26d` and `26e` are later runs in fresh worlds.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 8 | PASS | `8-014-r1-undo-DECIDES.png`, `8-020-r2-undo-DECIDES.png` ("Undid"); `8-025-r3-…`, `8-042-r6-…`, `8-047-r7-undo-DECIDES.png` (one note of each kind) | Rounds 1 and 2: "Undid: View of 149 given · Ranger", and the View went. Rounds 3 to 7 were refused, each with its right reason, and each told Ranger's true line. After a reload Ranger has View (round 7's words), and Condor and Nova each stand once on 149, Condor with no sign-in. Walked once. |
| 10 | PASS | `10a-009-1-redo1-DECIDES.png`, `10b-007-3-rest-redo-DECIDES.png` | All three steps gave the expected words to the letter. After a reload Friday's note, Ranger's View and his red dot are kept; after step 3 Ranger meets "Your access is suspended". Walked once. |
| 19 | PASS | `19b-008-2-undo2-DECIDES.png` | First press: the 149 access note with "The callsign is still Nova, not Ace. Change it back on Quals.", no tail. Second: "A later change touches the same thing and can’t be undone." Nova's row and new tick stayed whole; on 149 the View went. Kept after a reload, and no puck reads Ace. Twice (the first run took a tick off instead of putting one on). |
| 16 | PASS | `16b-006-2-undo1-DECIDES.png`, `16b-015-3-redo1-DECIDES.png` | Both refusals stood word for word over an untouched window; Title and Remarks, then Bandit and BD, kept their words; no discard question. After a reload 142 is at East base, 149 at Home base, no Bandit. Twice. |
| 26 | PASS | `26d-015-2-users-142-before-midnight-DECIDES.png`, `26d-016-2-users-142-after-midnight-DECIDES.png` | With no reload, 142's Users page went from "149 · 10 people" to "149 · 9 people" and from "From other squadrons · 1" to nobody. Squadrons: 10 to 9. Kestrel's bell and Osprey's suspended screen as expected; Friday reads "1 pending". Same counts and still one bell line after a reload. |

The refusals of scenario 8 in full:

- Round 3: "Can’t undo that, because you’ve changed the roster on 149 since. Ranger still has View of 149. Change it back on Admin → Users. Press Undo again for your older change: a day note."
- Round 4: the same, with "Ranger still has no View of 149."
- Round 5: the same as round 3.
- Round 6: "Can’t undo that, because you’ve changed a place on 149 since. Ranger still has no View of 149. …" (same ending)
- Round 7: "Can’t undo that, because you’ve added a squadron on 149 since. Ranger still has View of 149. …" (same ending)

**The other squadron, one line each**

- 8: at the end 142's Friday held its own "one" and 149's Friday held only its own.
- 10: 149's Friday had no note; Osprey alone was suspended there; 149's own Redo read "Nothing to redo."
- 19: 149's Friday was empty and its Quals had no Nova.
- 16: 149 stayed at Home base when 142 moved; both read 16 Jul as today.
- 26: 142's Friday had no pending change, and 142's Changes window read "0 entries this week" (`26e-004-142_changes-now.png`).

## 3. Records

- **10, step 2, which is offered first:** the day note. Rest: "Redo — a day note" (`10a-018-2-rest-redo.png`). Press: "Redid: a day note" (`10a-019-2-redo-DECIDES.png`). Rest again, grey: "Already redone. Ranger has View of 149 now." (`10a-021-2-rest-redo-again.png`).
- **19, the second line:** one press says it, in both runs: "A later change touches the same thing and can’t be undone. Press Undo again for your older change: a day note." The third press reached the note: "Undid: a day note" (`19b-010-2-undo3.png`). Then Undo is grey with the first press's words.
- **16, the second presses:** after the first refusal the arrow is grey and carries the same words. A second press moved nothing; the first note was still standing, so the same words were on screen (`16b-009-2_undo2_grey_pressed-now.png`, `16b-018-3_redo2_grey_pressed-now.png`). In a path of my own a press on a grey arrow with no note standing said nothing.
- **26, the second Undo:** it took Ranger's View back: "Undid: View of 149 given · Ranger" (`26d-021-2-undo2.png`). The posting that ran at midnight ended nothing. Three runs.
- **26, Hunter's bell:** "Nothing new" (`26d-042-4-hunter-open.png`). No line about Osprey's View.
- **26, Osprey's puck on Friday 17:** it stays, on Edit Schedule, the board and the issued face of View-only Sched (`26d-029-3-fri-149-board.png`, `26d-030-3-fri-149-view.png`).
- **26, who is named on Friday's one line:** Saber, at the time he filed the posting, not midnight: "Osprey / Saber / 14/7 23:50 / Posted out" (`26e-006-friday-line-DECIDES.png`; that run began at 23:50).
- **26, signers:** CUR CK Condor; SKED CK, PLANNED BY and APPROVED BY Kestrel.
- **26, before midnight:** 149's own Users page reads "People · 9" and "Outgoing · 1"; Squadrons and 142's heading count him in the 10.

## 4. Leads, and my own paths

**Lead 1. A refused callsign ends on "Quals saved".** Saber, Quals, 142: Edit, type a callsign already in use over Ace's, press Done. "Falcon is already taken — callsigns must be unique" shows for a fraction of a second, "Quals saved" replaces it, and the row reads Ace again. He is told it saved when his change was refused. The same with Falcon (149's man) and Blade (142's own). Pressing elsewhere first leaves the refusal standing. Five tries with Done (Falcon three times, Blade twice), all alike. Pictures `ownD-003-Falcon-typed.png`, `ownD-004-Falcon_done-now.png`; the refusal standing, `ownE-001-Falcon-elsewhere-first.png`. Pressed on 142's Quals only.

**Lead 2. The first press on an empty PEOPLE box is lost straight after typing a time.** Saber, the scheduler board, Friday: + Item, type the item, start and end, then press the line's empty PEOPLE box, then a man. The box press does not open the box, so the man is only picked out in blue and not put on; pressing the box again does not put him on either. No word is said, and I published a day without him that way (`26-004-1_publish-now.png`). Pressing any blank part of the board first makes it work. Same on 149 (`ownF-…`) and 142 (`ownI-…`). A quick scheduler can believe a man is on the line when he is not.

**Seen in passing, demo data only.** 142 is "People · 61" on Users but "60 people" on Squadrons and in 149's fold, which itself lists 61. The one between is Torch, marked "Posted out 13 Jan" but never archived. A man posted out in the app is archived, so I could not make this with new data.

**My own paths**

- *149's change itself taken back first* (`ownB`): GRANT Ranger View on 142, suspend Osprey on 149, Undo that on 149, go back to 142. 142's Undo is still grey: "Can’t undo that, because you’ve changed access on 149 since. Ranger still has View of 149. Change it back on Admin → Users." True words, though nothing on 149 differs any more. Once.
- *A squadron's move with a 149 change after it, before and after midnight* (`ownC`): refused both sides of midnight, nothing moved by the arrow, and the grey words then end "Check the squadron and its place on Admin → Squadrons." Once.
- *Undo of the View given to Osprey, after his posting ran* (`ownH`, `ownH2`): "The app changed this after your action (a posting out ran) — it can’t be undone now." He stays archived and suspended. Twice, nothing wrong.
- *The man pressed first, then the empty box* (`ownG`): the box shows a green ring for him, but pressing it only opens the box; he is not put on. Same on both squadrons. It may be as meant.

## 5. Where I had to look for a control

- Friday on Edit Schedule: off to the right; the week was wheeled sideways three turns.
- The "149" heading on 142's Users page: at the foot of 61 people, six turns of the wheel.
- "Archived" on 149's Users page: below the list, one turn.
- The day's ⓘ on 149's Friday: one turn, once the week had been left scrolled.
- Everything else was in sight. The desktop part of the way-finding page and the order's own routes were used throughout.

## 6. What I did not look at, and why

- The phone, and a member's narrowed view: no scenario of mine asks for them.
- Fit, wrapping and exact looks: judged elsewhere, by the order.
- Scenarios 8 and 10 a second time: nothing in them failed.
- In 26, the "Working draft" face of View-only Sched, and its count: not pressed. The heading and the board read "1 pending", the ⓘ window "1 unpublished edit", and "To go out" 1 line.
- In 26, three earlier runs (`26`, `26b`, `26c`) had no Osprey on Friday's line, through lead 2. The first two are kept for their counts, bell and Undo only; `26c` stopped at the set-up. The full scenario is `26d`.
- Lead 1 on 149's Quals, and lead 2 on the duty, sim and ground lines: not tried.

## 7. Count

- Pictures: 424. Branch: `claude/cloud-walk-614-w3`.

END: 5 of 5
