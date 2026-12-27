# Walk report W4, job C603-FULL-W4

## 1. The build and the run

- Commit: `4bb4f209137d5fe0e114ac14823e135ddd973611` (checked with `git rev-parse HEAD`).
- Bundle: `assets/index-6G1nOxk6.js`, styles `assets/index-4axW2z7Y.css`.
- The app's date: the browser read Tue 14 Jul 2026, 09:00, GMT+08:00, and ran on from there. The Inputs calendar and the Leave War mark the 14th as today, and the history lines read "14/7 09:00". The Medical tab opens "as of 13 Jul" (see Recorded, 30).
- Browser: Google Chrome for Testing 159.0.8154.112, desktop 1536 × 864; members narrowed to 402 × 874 in the same browser. WebKit was not installed: none of these five scenarios is a phone one.
- `thinking=high`
- Start 09:48 UTC, end 10:17 UTC, 27 Dec 2026.
- Console: no error and no page error in any world.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 7 | PASS | `7-07-undo-on-142-work-on-150-DECIDES-at.png`, `7-13-menu-after-undid-adding-150-DECIDES.png` | With work on 150, Undo on 142 was refused both times with the right words and 150 stayed. After the note was undone on 150, Undo on 142 took 150 away from the menu, the Squadrons list, the bell and Hunter's row. Redo brought it back without the note. After a reload no trace was left. The two refusals of steps 4 and 5 read word for word as expected. Side lead: FIND 1. |
| 6 | PASS | `6-02-squadrons-page-after-step1-DECIDES.png`, `6-07-squadrons-page-after-six-undos-DECIDES.png` | All six Undo presses gave the expected words in the expected order, the sixth taking the note away. The Squadrons page was the same before and after. After a reload 142, 149 and 150 and the three places stood. In step 3 both rests read as expected, and 149's Undo put the time zone back for both squadrons. |
| 20 | PASS | `20-02-pick-149-DECIDES-at.png`, `20-03-member-view-DECIDES-at.png`, `20-34-press-the-149-line-DECIDES-at.png`, `20-06-undo-of-150-DECIDES-at.png` | Picking 149, the member view, a 149 bell line and the Undo that would remove 150 were each refused with a grey "Blocked:" note asking for Retry. Squadron, page and work stayed, and the bell line stayed unread. At the plain address nothing was kept, whole or half. |
| 30 | PASS | `30-27-kestrel-edit-thu-pending-DECIDES.png`, `30-40-ranger-after-al1-DECIDES.png` | One record on Medical, List, Calendar and the war (available pilots 4 instead of 5). Thursday read 1 pending while the issued face stayed as issued. After AL1 Ranger read the medical in full. He has no way to change it. No OIL question came. 142's Thursday was untouched, also after a reload. |
| 31 | FAIL | `31-30-friday-published-DECIDES.png` (the published Friday); `own-06-150-war-sep-DECIDES.png`, `own-08-150-tracker-DECIDES.png` (the failed line) | **The failed line: "150 opens empty".** 150's Leave War already holds an "Exercise week" and past bidding dates, and its Tracker a course with two students, the same as 142's and 149's. Twice, in two fresh worlds. Everything else passed: no name of 142 or 149 on any page of 150, nothing of 150's on 142 or 149, no page blank or broken, Hunter worked as admin, Bandit saw 150 alone, Friday was signed and published, and all of it was there after a reload with counts 60, 10 and 2. |

The other squadron, one line each:

- 7: 149 stayed in every list with 10 people. Its schedule was not opened.
- 6: 149's Friday looked as before (`6-08-149-friday.png`). The move and the time zone showed there as asked.
- 20: 149's Friday had no note after the reload (`20-17-149-friday-after-reload.png`).
- 30: 142's Thursday stayed at ORIG with the clock alone, and Osprey was on neither 142's schedule nor its war (`30-46-142-thu-after-reload.png`).
- 31: 142 and 149 kept "Days in a row" at 6, their own course list, bidding closed, and no Bandit or Viper (`31-51-142-*.png`, `31-53-149-*.png`).

## 3. Recorded

**Scenario 20, every note's words**
- Picking 149: "Blocked: press Retry to save your changes, then pick 149." (`20-02-pick-149-DECIDES-at.png`)
- The badge: "Blocked: press Retry to save your changes, then switch to the member view." (`20-03-member-view-DECIDES-at.png`)
- The bell line of 149: "Blocked: press Retry to save your changes, then press this line again." (`20-34-press-the-149-line-DECIDES-at.png`)
- Undo of adding 150: "Blocked: press Retry to save your changes, then press Undo again." (`20-06-undo-of-150-DECIDES-at.png`)
- The band: "Not saved keep this page open", with Retry.
- Retry: refused, as meant; the band stays and no new note comes (`20-08-after-retry.png`).
- Step 3, Undo of the day note. With 150 added after it, the note cannot be reached: Undo stops at 150 again (`20-09-undo-on-the-day-note-at.png`). In a second world with the note alone, Undo worked: "Undid: a day note", the word gone from Friday, the band still up, and picking 149 still refused (`20-37-undo-of-the-day-note-at.png`, `20-38-friday-after-undo.png`, `20-39-pick-149-after-undo-at.png`).
- The first world had no bell line of another squadron. I made one by pressing: Kestrel gave Hunter Plan of 149. Saber's bell shows it only once 149 is pressed on its Show row (`20-33b-show-149-settled.png`).

**Scenario 31, who each sign-off box offers**
- With Bandit (Scheduler tick) and Viper on 150: CUR CK Bandit, Viper. SKED CK, PLANNED BY and APPROVED BY: Bandit, Saber · 142 (`31-28-friday-signed.png`). I chose Bandit in all four.
- On 150 with nobody added: CUR CK "— none appointed —". The other three: Saber · 142 (`own-11-150-empty-sign-boxes.png`).
- Hunter, 150's first admin, is offered in none of the four. He has no Scheduler tick on 142 either. So a new squadron cannot publish until it has a person, and until someone has the tick only Saber can sign the other three. No dead end was met.

**Scenario 31, the count after changing one remark:** 1 on the board, the week, the ⓘ ("1 unpublished edit"), the Working draft and one line under "To go out"; the clock alone on the issued face; nothing on 142 or 149 (`31-33-to-go-out.png`, `31-34-week-1-pending.png`, `31-35-view-issued.png`, `31-36-view-draft.png`).

**Scenario 30, the count:** 1 on the board, the week, the ⓘ and the Working draft. "To go out" has one line, "Osprey · ATT C", counted in a second world (`own-22-149-thu-to-go-out.png`). Ranger saw the number on the Working draft only (`30-19-ranger-before-thu-working-draft.png`). 142's Thursday had no number.

**Scenario 30, other things**
- Signed by, 142 Thursday: Ace, Anvil, Anvil, Anvil. 149 ORIG: Condor, Kestrel, Kestrel, Kestrel. 149 AL1: Falcon, Kestrel, Kestrel, Kestrel.
- While the medical waited, the day said "1 issue · 1 warning" but Insights said "0 warning" and "No conflicts flagged", for Ranger, Osprey and Kestrel alike (`30-19-ranger-before-insights.png`, `own-23-kestrel-insights-pending.png`). After AL1 it said 1. The project's own page says Insights counts the published version only (D478), so I do not call it a fault.
- The Medical tab opened "as of 13 Jul" with the clock on 14 Jul, and "Nobody is medically down". With 16 Jul picked it showed Osprey (`30-22-kestrel-medical.png`, `30-22c-kestrel-medical-16-jul.png`). The code gives it the demo's fixed day, so this comes with the demo.
- With View of 149, Ranger's menu there has only View-only Sched and Help. Pressing the medical on the day opened nothing for him.

**Scenarios 6 and 7, Undo of a new note on 149 or 150:** two steps, "Undid: a day note" then "Undid: a change to the schedule".

**A refusal with nothing older under it** turns the arrow grey. On a desktop its words come up on resting the mouse. The browser draws that small label itself, so it is in `steps.txt` but not in the pictures.

## 4. Leads

**FIND 1. Undo or Redo of adding a squadron works, but the note says nothing was saved.** Twice, in two worlds.
- Who and where: Saber, 142, Admin → Users.
- Presses: add 150; Undo; Admin → Users; search Hunter; press his row, type nothing; press Redo.
- Seen: 150 comes back in the menu and the Squadrons list, the page jumps to Squadrons, and the only note is "Hunter’s row changed while it was open, so nothing was saved. Open it again." "Redid: adding 150" never shows.
- Further in: the same with Ranger's row open, whom the change does not touch. The same with Undo while Hunter's row is open: 150 goes, same note. With no row open the notes are right ("Undid: adding 150", "Redid: adding 150").
- Why it matters: he is told nothing was saved when a whole squadron has just come back or gone. Nothing was lost.
- Pictures: `7-17-redo-adding-150-at.png`, `own-01-redo-with-hunters-row-open-settled.png`, `own-03-redo-with-rangers-row-open-settled.png`, `own-04-undo-with-hunters-row-open-at.png`, and the right one `own-05-redo-on-quals-at.png`.

**FIND 2. A new squadron does not open empty** (the failed line of 31). Twice, in two worlds.
- Presses: Saber adds 150; pick 150; Leave War, SEP; the "Bidding closed" button; Tracker.
- Seen: "Exercise week" on 14 to 19 Sep; "1 Jan – 31 Mar, past" as bidding dates; course 26ABSG with STUDENT A and STUDENT B. 142 and 149 show the same week and course.
- Further in: these are separate copies, not another squadron's live records. Marking ST-01 done on 150 left 142 at 0 done (`own-09-150-st01-done.png`, `own-10-142-tracker-after.png`). In the code the week and the dates come from the demo's sample leave year. Public holidays show too (9 Aug).
- Why it matters: a new squadron's admin finds an exercise week and two students nobody there entered. If only the demo does this, it goes with the demo data; that is for the host to judge.

### My own paths

- **Logout with "Not saved" up** (scenario 20 stops the other doors, so I tried this one). Logout is not refused. The sign-in card keeps the band and Retry. Signing in again as Saber waits: "The last change has not saved yet — check the connection. Sign in waits until it saves." Reloading raises the browser's own leave-page question. Nobody gets in over the unsaved work. Tried once (`20-12-own-logout-settled.png`, `20-13-own-signed-in-again.png`).
- **Redo with a man's row open:** FIND 1.
- **Is a new squadron's Tracker its own?** Yes, see FIND 2. Tried once.
- **Who can sign on a squadron with nobody in it?** See Recorded, 31. Tried once.
- **Insights while a medical waits:** see Recorded, 30. Tried twice, three people.

## 5. Where I had to look for a control

- Friday's and Thursday's date on Edit Schedule: off to the right of the week; reached with the wheel.
- The dots for the days, narrowed, on 142: below the first screen on a long day; reached with the wheel.
- The bell's 149 lines: hidden until 149 is pressed on the bell's Show row.
- Osprey on Medical: only after picking 16 Jul on the "as of" button.
- Inputs and Leave War reopen on the tab last used (Medical, Balances), so List and Grid were one press further away.

## 6. What I did not look at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- The phone engine (WebKit) and finger swipes: no phone scenario in this order.
- In scenario 30 Osprey and Ranger were walked narrowed only, apart from the second look at Insights.
- 149's schedule during scenario 7.
- A member trying to change another squadron's medical by any road other than the controls on screen.
- Any month of 150's Leave War but July to October, and the 2027 period.
- Blindness: I read no walk report, evidence sheet, plan, scenario list or handoff. I did read, for finding my way or before calling something a fault, the find-your-way guide, parts of the notifications register and of the interface notes, a few rulings, and a few lines of code. The project's rule files also load by themselves.
- One picture was changed: in `20-13-own-signed-in-again.png` the password box is painted over.

## 7. Count

286 pictures, 256 colours, none cropped. Every press is in `steps.txt`. Branch: `claude/cloud-walk-614-w4`.

END: 5 of 5
