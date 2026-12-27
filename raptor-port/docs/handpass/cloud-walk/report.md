# Walk W13 — report

## 1. What was walked

- Commit `dfe35a1d5a2769814d02c3aa31d02767797edff8`, bundle `assets/index-rUmb0hGZ.js`.
- The app's date: 14 Jul 2026 (the Leave War marks TUE 14; an archive reads "Archived 14 Jul 26"; a filed leave "Tue 14 Jul, 09:00").
- Desktop: Chrome 159.0.8154.112 at 1536 × 864. Phone: WebKit 26.5, 402 × 874, touch, scale 3.
- `thinking=high`
- 27 Dec 2026, 11:59 to 12:20 UTC.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 1 | PASS | `01-on149-DECIDES.png`, `01-reload-first-DECIDES.png`, `01-reload-second-DECIDES.png` | The bar at the foot went as soon as 149 was picked. Both squadrons' holiday stood on 1 Jan before and after the reload. Twice. |
| 2 | PASS | `02a-moved-DECIDES.png`, `02a-undo-DECIDES.png`, `02b-on149-DECIDES.png` | (a) 142's holiday went to 8 Jan with no question asked, and back with Undo; 149's stayed on 1 Jan. (b) The move ended at the pick. Osprey had nothing in August, Ranger's leave stood on 10 to 12, both also after a reload. Twice. |
| 3 | PASS | `03-undo1-DECIDES.png`, `03-reload-DECIDES.png` | The first press gave the expected words. Hunter's 149 line read None after the Restore and after the reload. The day note could be taken back. Twice. While he was archived his row showed no access line at all, so that moment rests on the refusals and on the None right after the Restore. |
| 4 | PASS | `04a-restored-DECIDES.png`, `04b-reload-DECIDES.png` | (a) View of 149 did not come back: refused twice, None after a Restore and after a reload (twice). (b) With nobody archived, Undo gave View back and it stood after the reload; 149 lists him under "From other squadrons" (once). |
| 5 | PASS | `05-undo1-DECIDES.png`, `05P-undo1-DECIDES.png` | Each press said only its own note, the row closed, and the role read Member, Admin, Member. The last press took back the day note. Desktop and phone. |
| 6 | PASS | `06a-undo-DECIDES.png`, `06b-q-DECIDES.png`, `06c-undo-DECIDES.png` | (a) The expected words; the typed name was saved nowhere, also after a reload. (b) The question came first; Keep editing kept the name and View; Discard then undid the role. (c) Hunter's row stayed open with what was typed. Once each. |
| 7 | PASS | `07-undo-DECIDES.png` | The note stood word for word and the press changed nothing. Doing as it says put 142 back on Perth, also after a reload. Twice. How the two were told apart: section 3. |
| 8 | PASS | `08-bar-149-settled-DECIDES.png`, `08-page-149-DECIDES.png`, `08P-bar-149-settled-DECIDES.png`, `08P-page-149-DECIDES.png` | The bar and the page agreed every time, on the desktop and on the phone. |
| 9 | PASS | `09a-refused-DECIDES.png`, `09b-142-DECIDES.png`, `09b-149-DECIDES.png` | (a) The box kept 12345; 15-A was refused with the expected words and nothing was saved; AB123 was made and stood after a reload. (b) 142's Quals had no band and no row for Osprey; 149's had the band with the expected words, and its button marked his row. Once each. See lead 3 for a passing note on 142. |
| 10 | **FAIL** | `10-09-pickedmid-DECIDES.png` | Failed line: "nothing typed goes without a word or a question". A sign-in name half typed in Osprey's row on Admin, Users was gone when 142 was picked, with no question and no note. Twice, in fresh worlds. Everything else held: Ace on 142's Friday duty and Osprey's leave on 149 were where they were made, nowhere else, also after the reload, and the role came back with Undo. |

## 3. The RECORD lines

- **1.** The tap on 149's 8 Jan opens a new, empty event window: "EVENT 1 · 8 Jan 26 · Edit presets · PRESETS PH, Off day, No Leave, SC, Other… · NAME · ON GRID · This day, A range · Save" (`01-tap8-b.png`). Closed with Escape.
- **1, the bar's words:** "Tap a day to move this event", with Cancel and no dots after it (`01-pickedup-b.png`). The order writes it with "…"; I read those as the order's own shortening. For a man's leave: "Tap a day to move 3 entries" (`02b-moving-b.png`).
- **3, every note in order:**
  1. "Something else changed this after your action — it can’t be undone now." (`03-undo1-DECIDES.png`)
  2. "A later change touches the same thing and can’t be undone. Press Undo again for your older change: a day note." (`03-undo2-b.png`)
  3. "Undid: a day note — the later archive stays; it isn’t undone here." The app went to Edit Schedule to show it (`03-undo3-a.png`).
  4. The arrow is then grey; its words at rest are those of note 1.
- **4(a), every note in order:** "Something else changed this after your action — it can’t be undone now.", then "A later change touches the same thing and can’t be undone.", then grey.
- **4(b):** "Undid: View of 149 ended · Ranger" (`04b-undo-b.png`).
- **7, telling the two places apart:** the Place list offers "Home base" and "Home base", with no city or time zone on either (`07-two.png`, `07-twochosen.png`). I could tell only because the one already chosen had to be the Darwin one, so I took the other. After choosing, the row still reads only "Home base". What confirms it is the PLACES list after Save (142 stands under Perth).
- **8, every pair (the bar, then the page one press later):**

| When | Bar | Page |
|---|---|---|
| Desktop and phone: 149, first time | "1 pending · 1 new" | "1 pending · 1 new" |
| 142 picked again | "12 pending" | "12 pending" |
| 142, after approving Static's | "11 pending" | "11 pending" |
| 149, last time | "1 pending" | "1 pending" |

  142's page also says "+2 pending in JAN - DEC 27" (phone: "+2 in JAN - DEC 27"), which the bar leaves out. Pictures `08-bar-…`, `08-page-…`, `08P-bar-…`, `08P-page-…`.
- **10, not understood at first sight:**
  - Adding a duty name: lead 2.
  - An admin's own entry of Osprey's leave is approved at once, so 149's Approvals then said "0 pending … Nothing waiting for a decision." (`10-06-approvals.png`). Right, but I had expected to find it there.

## 4. Leads, and my own paths

**Lead 1. Text typed in an Admin form is lost without a word when another squadron is picked** (scenario 10's failure, followed further). Saber, Admin; type, then press the picker and the other squadron:

| Form | What happened | Tries |
|---|---|---|
| Users, a man's row, only the sign-in name typed | gone, no question, no note (`X7-on149-b.png`; phone `X7-P-picked149-menu-open.png`) | twice on 142 to 149, twice on 149 to 142, once on the phone |
| Users, "+ Add a person", callsign typed | form closed, gone, silent (`X8-on149-b.png`) | twice |
| Squadrons, "+ New squadron", number typed | form closed, gone, silent (`X6-on149-a.png`) | twice |
| Squadrons, a place's name typed over | form closed, gone, silent (`X9-on149-b.png`) | twice |
| Users, the name typed AND View pressed | **asks** "Discard what you typed?" and stays on 142 (`Y1-on149-b.png`) | twice |
| Inputs, "+ Input", a remark typed | **asks** "Discard what you typed?" and stays on 142 (`Y3-2-on149-b.png`) | once |
| Edit Schedule, a Scheduler note typed on the week | **kept**, on 142 only, also after a reload (`Y2-on142.png`) | twice |

Nothing of it was saved on either squadron. It is not only the squadron pick: "+ New squadron" half filled is also lost, silently, by opening Quals and coming back (`X6b-backadmin.png`, once).

**Lead 2. On the scheduler board, choosing the man first does not put him on a duty.** Saber, 142, Friday 17: press Ace in the crew list, and the people boxes light up green; press the SDO line's green box, and he is not placed. The box is only selected, with no word why, while Ace stays lit (`D1-1.png`). A second press on the box deselects it (`D1-2.png`). Seen every time I tried it, four worlds. The other order works: the box first, then Ace, gives "Ace planned" (`D2-2.png`). Nothing is lost, but the green boxes invite a press that does nothing.

**Lead 3. A passing note of one squadron still stands after another is picked.** "Osprey restored — he can sign in, and he'll be asked to check his quals and CAT" stood on 142's Quals (`09b-142-DECIDES.png`). "Undid: suspending Osprey’s sign-in", made on 149, stood on 142 and went 3.4 seconds after the press (`X4-142.png`). The other way too: `02a-149.png`. It only shows; nothing is saved wrongly.

**Lead 4. An old refusal stands over a success.** Scenario 9(a): AB123 is made, while "Type the squadron number — letters and digits, at most 5" from the press before is still on screen, and no note says it was made (`09a-made-b.png`).

**Lead 5. The words for undoing a moved holiday.** The arrow says "Undo — the war’s dates or name" and the note "Undid: the war’s dates or name" (`02a-undo-DECIDES.png`). It does put the holiday back, but does not name it.

**Lead 6.** "Undid: a day note — the later archive stays; it isn’t undone here." speaks of Hunter's archive when a Friday note is taken back, two things with nothing to do with each other (`03-undo3-a.png`).

**My own paths that found nothing**
- The holiday picked up to move, then another period chosen in VIEW: the move ended, and nothing moved in either year (once).
- Redo with something typed in the row: "Redid: Ranger’s role. Your unsaved change to Ranger’s row was lost." (once).
- An event's or a leave's own window open, then another squadron: the page behind is covered until the window is closed, so no pick is possible.

No error appeared in the browser's console in any world.

## 5. Where I had to look for a control

- Friday on Edit Schedule (desktop): not in sight; two presses on › in the bar at the foot. In the first try its date lay under the AIRCREW panel.
- Friday on the phone: opened Monday by its date, then pressed › four times on the board.
- "Move…" of a holiday: press the holiday, then Edit; it is inside that window.
- A man's leave over several days: "Pick a range" in the leave window opens a small calendar.
- The phone's menu stays open after a squadron is picked and covers the page, the Approvals bar included; a tap beside it closes it.

## 6. What I did not look at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- Scenario 10 "without the guide": only partly blind. I had already read the guide's parts for the earlier scenarios' pages (signing in, squadrons, the board, notes, leave, Users). I had not read the part on putting a man on a duty; I was stuck there, and opened it then.
- Drop-down lists (Role, Place, time zone, First admin, VIEW) were set by the driver, not by a mouse press on the open list, which the browser draws outside the page.
- On the phone the page was scrolled by the script, since that engine cannot swipe. No finger drag was made in Chrome.
- Several worlds ran at the same time, each in its own browser. The work was pushed once, at the end, not after every second scenario.
- Lead 1 was not tried on Squadron config, Data, Display, Logic or the Tracker.

## 7. Count

- 356 pictures. Branch `claude/cloud-walk-614-w13`. A name ending `-again` or `-2` is a second try.
- In `steps.txt`, lines reading STOPPED are my own set-up presses that could not act; each was corrected and run again.
- Rulings: none this session.

END: 10 of 10
