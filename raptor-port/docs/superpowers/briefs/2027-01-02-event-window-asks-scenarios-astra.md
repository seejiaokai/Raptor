“Scenario design brief: the FULL check of the Leave War's event window, which now asks at one change, closes at a holiday changed, and asks at "Move…" (chat 735, 2 Jan 27)” — “At most 3,500 words.”

Blind design from the exported copy, revision `606e59dc`, prepared 2 Jan 2027 at 14:43:55 Singapore time according to its initial commit. Preparation duration unknown. The job blocks and earlier checking material were withheld. I saw the supplied plan, drawings, rulings, backlog and source, and no other designer’s list. Nothing run or changed.

## 1. What the check must cover

### The less obvious places first

| Place | What should be visible and what to press |
|---|---|
| A holiday waiting for its year | Holidays → Save → Create the 2028 leave period. The eventual question belongs to Save, even after the creation button disappears. |
| Calendar above a Leave War window | Leave War ⚙ → Calendar… → Holidays. The question stays above both windows. The holiday button retains the keys after Keep editing. |
| The other Calendar entrances | Inputs → Calendar → ⚙ → Calendar…, Inputs → SANS → ⚙ → Calendar…, and a SANS day → Calendar…. Same holiday controls and consequences. |
| Imported holidays | Export sheet, Import sheet, file chooser, preview, year arrows and swipe, Cancel, Add. Read each row, totals, refusals, new marks and other-year note. |
| A hidden event | Undo of an unrelated meeting can leave the event behind Inputs. Returning must reveal exactly the work still owned by that window. |
| OIL | Automatic holiday list, both bars’ bells, holiday lines, individual input cards, Inputs list and day, schedule, Board, OIL tracker and balances. |
| Event presets | Open from Events or inside an event. Existing names and letters save on leaving their boxes. Kind, removal, reset and adding a preset can change actual holidays. |
| History | Top Undo/Redo, Board pair and offered Undo in a deletion note. Check the operation each actually owns. Tracker’s separate history must stay separate. |

**Grid and lists.** Try all six Event rows, added and removed through ⚙. Empty day, occupied day, the little information box and Edit, clipped ends of a merged bar, one repeated word, a drag over the whole run and part of it. Try both directions. Compare a blocked day’s reason with an actual event.

⚙ → Events… gives Squadron events and Holidays, their counts, dates, past entries, row and pencil, ＋ Event, Edit presets, twice-pressed removal and Undo. Check the phone’s full page and desktop columns. Enter from Grid, Balances and Approvals. Closing returns to the appropriate list. Moving brings forward the grid.

**Fields and writers.** Name, lit preset or Other…, effective kind, On grid, This day/A range, both ends, One merged bar/Repeat each day. Check Public holiday, Off day, No leave, Work and Note. Save, Delete, Move…, preset changes, both holiday saves, holiday Delete, delayed save, import Add and history can change what follows. Merely typing cannot.

**Where the result must agree.** Grid words, colours and dates, event information box, both lists, downloaded holiday sheet, Calendar month, Inputs calendar and day, SANS, flying-day settings, Required and Available, manning counters, bids, approved leave, Days taken, USED/BAL, person and My Leave. Check OIL questions, notices, awards and reasons, schedule editing and viewing, Board, publication status and Changes.

**Routes away.** Try the desktop bar and phone ☰ for Edit Schedule, View-only Sched, Inputs and its tabs, Quals, Logic, Leave War, Tracker, Help and Admin. Include Quals’ person route, Admin’s Users and Squadrons links, the squadron picker, member-view switch, Logout and Tracker’s subsequent question.

Include each bell’s direct OIL, access and report destinations, and its Input, Plan, posting, SANS, Leave War and holiday lines. Include a holiday list’s input card, approved input links, the closed-war route to Inputs, View’s period picker, New period, schedule’s period creation, Calendar’s uncovered dates, Approvals’ other period, clashes and history landings.

These additional entrances, particularly SANS day, the Board, indirect period changes and preset changes, need explicit coverage beyond the brief’s examples.

**People.** Saber as 142’s master admin, an ordinary home admin, an authorised planner of another squadron, an admin in member view, Ranger as member, and another squadron available only for viewing. Check their actual permissions, including who receives notices. D785 rules out a scheduler without admin rights.

### How I read the promises

- **Supported** by D4991 and the plan — both periods of a transfer count. A refusal, unchanged save or preview changes nothing. A repeated word converted into a bar is a real change. Undo and Redo retain D4990.
- **Supported** by D4992, D3413 and D3613 — every exit losing the event’s change asks. Automatically supplied letters or kind alone do not count. A deliberate choice leaving a different effective kind does count, even when the app filled its button.
- **Supported by the plan** — delayed saving asks once, Keep ends the attempt, hidden forms use their opening names and dates, Calendar keeps the keys, and a press beside Move means Keep. D4942 treats the ordinary Discard question differently.
- **Supported** by D4993–94 — saving precedes moving, cancellation keeps the save, and the grey line names every change. A single Visit renamed Camp remains individually movable. D4920’s separate future changes to merged-day controls should not become expectations for this job.
- **His to decide** — Delete without a question is the plan’s reading, consistent with deliberately removing the event. D4992’s wording alone does not expressly exempt it. Show him the changed-name case.
- **Wider words to flag** — “holiday” includes Off day, “on Inputs” extends to the same Calendar opened elsewhere, “events” includes presets and row count, “changes” includes a lit choice alone, and “repeated” is judged from the selection. D4980’s extension to second fingers and delayed questions remains a reading.

## 2. Ranked scenarios

**Common setup for every ID.** Saber, 142, both **P** 402 WebKit touch and **D** 1536 Chrome, unless a specific person or device is named. Create fresh examples through the controls above. Use an available July period, Camp on 14 July as an Off day unless specified. Use corresponding real dates for publication tests.

**H** means make a Meeting last through Inputs → List → ＋ Input → choose person, Meeting and date → Add. Return to Leave War → Camp → Edit → change Name → enabled Undo on touch. Verify Inputs appears with the draft retained. Open Calendar there. For the overlaid version **W**, open Calendar from Leave War ⚙ first, move it aside, make the draft, use the meeting route and bring Calendar forward again, then return to Leave War with Calendar open.

A desktop click on the surround can close the event first. Record that separately. Use a genuine touch-capable Chrome setup for the initial Undo if needed, then the desktop mouse. Never force a press through a covering window. A route that cannot be reached earns no pass.

**Q** means press the named exit, Keep editing, repeat it, Escape, repeat it, Discard. Repeat independently untouched, after one change put back, and after one remaining change. The first two close quietly where closure is due. The third asks before loss. Keep preserves everything, Discard completes precisely the original action. D4991–92, D3413, D3442.

For **01–08** perform Q from **H and W**, with public holiday and Off day variants. After Discard reopen, repeat the operation on a fresh example, inspect history and reload. A question after writing, a second write, premature closure or a lost draft disproves every applicable case.

| Rank · part | Setup and presses | EXPECTED and what disproves it |
|---|---|---|
| **01 · 2** | H/W. Edit Camp’s holiday dates into an uncovered year → Save → Create the 2028 leave period → Q at automatic Save. After Keep, wait, Undo and Redo creation, then Save. | Plan §2.4. New period stays after Keep, original holiday and drafts remain, no automatic retry. Explicit Save asks afresh. A silent transfer disproves it. |
| **02 · 3** | Published workday with unanswered Duty. Make Camp PH → Move… → Save and move → answer its OIL list → Save → land elsewhere → Undo repeatedly. | D783, D4993. List above pending move, one line per qualifying input. Establish whether answers make their own step. Move, answers and event must reverse in order. Missing list or early credit fails. |
| **03 · 3** | As 02. Press Later, separately ✕ and Escape. Tap destination. Repeat with Cancel before landing → bell → holiday → answer → Save. | D783. Only outstanding answers reach entitled bells. Check both dates after moving. A question or credit surviving solely on a restored working day fails. |
| **04 · 2** | Camp Off day on 14–15, Anvil on LL on 15. H/W → Camp holiday → shorten to 14 → Save Q → ＋ Add → Camp PH on 15 → Save → return. | D4991. Old window gone. Reopen 14 and Delete. The independent PH on 15 survives. A lost PH or extra day charged reproduces the original harm. |
| **05 · 2** | H/W → Holidays → ＋ Add → kind → Name → On grid → dates → Save Q. Repeat editing an unrelated holiday’s name, letters, dates and kind individually. | D4991. Every actual change in this period closes once. A surviving event because another date changed fails. |
| **06 · 2** | H/W → ＋ Add → fill → Save and add another Q → fill next holiday → same button → Undo → Redo. | Plan §2. Kind retained, fresh empty fields, correct month and Saved line. Second addition needs no event question. Stale note or duplicated first holiday fails. |
| **07 · 2** | H/W → select an existing holiday → Delete Q. Repeat beside a same-name holiday on another row and a different year. | D4991. Only the selected holiday goes. Undo restores it alone. A neighbouring deletion or an event question after removal fails. |
| **08 · 2** | H/W → Import sheet → choose filled export containing both kinds and two periods → Add n holidays Q. | D1501, D4991. Keep retains preview, Discard commits once, marks additions, names other year. One Undo removes the batch. Wrong totals or partial save fails. |
| **09 · 2** | H → import existing, duplicate, invalid and new lines → turn year both ways → Cancel. Reimport → change a listed holiday through Calendar → Add → check again → Add. | D1501, plan. Preview alone never closes event. Changed classifications require another Add. All-existing means zero additions. A silent duplicate fails. |
| **10 · 2** | H → save into another period only. Then transfer 14th out and back, opening a draft in each affected period separately. Import into the other alone. | D4991. Only periods actually changed count. A question for the untouched period or either transfer missed fails. |
| **11 · 2** | Fill six rows through Grid. H → add overlapping holiday → Save. Try crossing a period edge. Save unchanged one-day holiday, bar, then repeated run. | D4950–51, plan. Refusal explains itself and retains both drafts. Unchanged saves stay quiet. Conversion into a bar closes. Any false success fails. |
| **12 · 2** | Leave one row free. Import two different holidays needing that last place on the same date → Add. Separately edit or cancel a waiting holiday before covering its dates. | Plan §2. No partial addition, false count, notice or resurrected save. RECORD exactly what it says. |
| **13 · 3** | Save and move Camp with changed letters. Before landing, use ⚙ → Calendar → Holidays → remove Camp → add Visit in its place → close Calendar → choose 20th. | D4993 subject check. Visit must stay. A different event moving is the suspected gap below. |
| **14 · 3** | Camp 14, another event 16, two rows. A range → 14–18 → One merged bar → Move… → Save and move → 21st → Confirm on P. | D4950, D4993. Amber explanation first, entire saved bar moves from row two. A stranded day or overwritten neighbour fails. |
| **15 · 3** | Camp 14 → pick 16–18 as bar → Save and move → 21st. Then open a bar → This day → Save and move. | Plan §3. Move the saved shape and days. Original single day remains in the disjoint case. A move starting from the opening dates fails. |
| **16 · 3** | Camp bar 14–18 → Repeat each day → change Name and kind → Move… → Keep → repeat → Discard and move → land. | D4993–94. Two buttons only, reason visible. Original bar moves intact. Save offered or discarded changes travelling fails. |
| **17 · 3** | Make Camp, Visit, Camp on 14–16 with matching kind and letters. Rename Visit Camp → Save and move → 20th. Repeat tapping the middle of a repeated run. | Plan §3. Save offered, only 15 moves. Whole-run list entry has no Move. Neighbours moving fails. |
| **18 · 3** | Camp 14 beside matching bar 15–17 → A range → 15 alone → Repeat each day → Save and move → 21st. | Plan §3. Take the actual bar covering the saved day. Check 14 separately. RECORD exactly what it says if saving writes nothing. |
| **19 · 3** | Other… → empty Name → Move… → Save and move. Repeat invalid letters, conflicting Note with preset name and no free row. Correct and retry. | D4993. Reason visible, typing retained, no move started. A banner or partial save before correction fails. |
| **20 · 3** | Rename → Save and move → Cancel, separately Escape, empty page, desktop right-click. Reopen expecting the old name → Undo. Repeat Undo before landing. | D4993 reading. Saved name remains until one Undo. Pending move ends. Old name immediately returning fails. |
| **21 · 3** | Rename → Save and move → original date, occupied date, last date with bar running beyond year, then a free date. On P retarget before Confirm. Undo twice → Redo twice. | D4993. Refusal explains why and permits retry. First Undo restores location, second restores name. A combined step fails. |
| **22 · 3** | Move unchanged and put-back events. Then change each field singly, pairs and all together. Press Move… → Keep, Escape, beside card, Discard and move, Save and move independently. | D4994 drawing A. No-change goes straight to grid. Each answer has its own effect. A missing change, premature save or underlying press fails. |
| **23 · 1** | New and existing events. Q at ✕, Escape, surround and an underlying control. Repeat from dragged range, list, pencil and grid. Press Enter in Name. | D4992, D3413. One difference asks. Underlying control does nothing. Enter does not save the event. |
| **24 · 1** | PH → ph, PH → OFF → PH, lowercase ph → OFF → PH, Work → PH → Other…, altered internal spaces, blank new → Other…, altered dates hidden by This day. Q each. | D4992, plan §1. Judge effective value and lit choice. Case-only loss or a question for fully restored values fails. |
| **25 · 1** | Change letters to XY and back → Save on follower, Inputs holiday, standalone, run and bar. Change preset letters later. Repeat with punctuation-only name and empty letters. | D4971, plan. Followers still follow, standalone stays independent. A split or frozen follower fails. |
| **26 · 1** | Event changed → Edit presets → enter one then two new-row fields → ‹, Done, Escape, outside, Undo separately. Repeat standalone. Rename, remove, reset and re-letter existing presets. | D3413, D4992. Count forms separately. ‹ protects its row alone. Whole exit names every qualifying form. Existing preset saves never invent event edits. |
| **27 · 1** | Make last change a different event, bar, preset, row count, bid or meeting. Open draft → Undo Q, then corresponding Redo Q. Include new and nested windows. | D4990. Event-changing steps close, unrelated same-period steps retain. Standalone presets remain. A retained stale editor fails. |
| **28 · 1** | H → take every navigation route listed above, including another period and Undo into it. Repeat with half-filled holiday form, unsaved Tracker edits and a bell line. Q each losing route. | D3442, D4005. Page-only hiding preserves draft. Genuine losses ask once, only relevant forms named. Keep leaves destination untouched. |
| **29 · 1** | Create two events and two holiday forms in succession. With edits, press same row, other row, ＋, pencil, removal, Calendar again, Logout and member switch. Try both people’s permissions. | D3413, D3442. Check which work is actually lost. Compare event Delete with list’s two presses. RECORD exactly what it says where unsettled. |
| **30 · 1–3** | Repeat every question with keyboard raised, keys alone, held mouse/finger, rapid second presses on trigger, all answers, ✕ and surround. Press Ctrl+Z/Y/Shift+Z while each stands. | D4942, D4980. No underlying typing changes, deletion or landing. Ordinary Discard stays beside presses. Move returns to editing. Held ordinary question waits for a fresh press. |

### Exact checks running through those scenarios

**Words.** For 22 compare the saved name in “Move "Camp" with or without your changes?” and the two-button “Move "Camp" without your changes?”. Use “this event” without a name. Check “Your change to the name”, “Your pick under Presets”, quoted shape choices, then new name, kind, On grid letters and day/days in order. Include only personally typed letters. Force three grey lines on P. Check “Once saved, the event repeats each day and can't be moved in one go.” Blue Keep editing last, reddish Discard and move, third button on its own row.

Ordinary Discard names Event 1, New event and Event presets locally. Elsewhere and from Holidays check “Leave War event: Camp, 14–15 Jul”, single-day, dated and undated new event, and “Leave War event presets”. Use opening values, including a name containing a separator. Keep restores the appropriate visible box or initiating button without scrolling the hidden page.

**Money’s worth of the leave and OIL check.** Before 02 add Duty through Inputs, another qualifying input and separate ordinary LL. Publish a working day through Edit Schedule and Board, completing the required times and four signature fields. Check green republication words before Save. Compare Off day, weekend and already-PH controls.

Try Yes · FO, Yes · HO, No, Yes to all, No to all and partial Save. Check scheduler and filer notices separately. Cancelled and information-only inputs earn nothing. Verify actual credited work after republication and withdrawal after reversal and republication. Off day alone earns nothing. Ordinary weekday LL costs one on Off day and zero on PH, every-day leave still costs one, overlapping PH counts once. Compare scheduled absence, Required and Available separately. Repeat after reload at each committed stage in independent runs.

## 3. Plain-user half hour

**0–8 minutes.** Saber opens July, adds two rows, creates Camp, drags a second event, opens every information box, edits and cancels, saves and reopens.

**8–15.** Rename, move, confirm, cancel another move, undo and redo, remove through both routes. Open Events, both sections, ＋ Event, preset editor, add, edit, remove and reset. Use every back, close and outside gesture.

**15–23.** Inputs Calendar → Holidays. Add PH and Off day, Save and add another, edit, cancel, delete, export, inspect the downloaded sheet, import a filled copy, cancel and repeat Add. Open Calendar through SANS and Leave War too.

**23–30.** Answer one OIL list now and another later. Check every reader listed above, leave balances, publication, Changes, then reload and check as Ranger. Record anything forgotten, misunderstood or unexpectedly hard to find.

## 4. Lessons carried

| Lessons | Scenarios and evidence |
|---|---|
| 1, 25, 43 | 05–27. Cross every saved field and shape with every reader. Exclude hidden range values, automatic suggestions and unchanged preset defaults. |
| 2–6, 13–17, 20–24, 23b, 26–28, 30–31 | 14–23, 30. Slow, ordinary, flick, hold, curl and drifting pinch. Photograph first frame, within 100 ms and settled without preparatory scrolling. Measure paired heights, neighbours, opaque pinned parts, keyboard clearance, spill and wheel ends. Real 125% windows at neighbouring heights. |
| 7, 8, 9, 11, 18 | 08, 14, 22. Compare approved pictures after every repair, measure every list row, inspect exports in both browsers, zoom out at 1536 and 2560 and press both year ends. No new frame-controlled motion or print output. |
| 10, 12, 19, 29, 32–33 | 01–30. Every entrance and answer twice, return immediately and after idle, cross midnight open and reopened, compare each disputed reading and sibling wording. |
| 34–41, 47 | 22, 26, 28, 30. Real mouse then Space/Enter/Tab, actual focus and scrolling, pinned controls themselves, partially hidden rows, rebuild lists mid-scroll, resize both ways, rings at both edges, visible and layout screen tops. |
| 42, 44, 50, 53 | 24–27. Put back directly and through history. First save on untouched demo, Undo and Redo. Host to reverse older one-change expectations under D4992 without losing restored-value checks. |
| 45–46, 49, 51–52, 54 | 01, 08, 30. Moving and stationary wheel, scrollbar alone, immediate repetition, late starts, re-entry inside and beyond six-second marks. Bound timing checks and prove they detect lateness. |
| 48 | Posting-date outcomes do not determine these event questions. Keep posting status constant for leave comparisons. |
| 55–57, 59–62 | 07, 13, 26–30. Double presses, browser undo, covered navigation by keys, two subjects, same target after waiting, disappearance and return. Check every listed door individually. |
| 58 | Concurrent withdrawal of rights is unavailable. Host check **Pending holiday or move loses authority** must preserve both drafts and the second target. |
| 63 | 06, 09, 11–12, 19. Success, refusal, unchanged repetition, zero additions, history and reload. Host check **Final save refused after Discard** for the unreachable inner refusal. |

## 5. Negatives and suspected omission

I checked Calendar’s flying-day choices and found no holiday writer there. I checked member event information and found no editing route. I found no independent Logic holiday writer, no general browser shortcut replacing the app’s Undo, and no reachable simultaneous second-admin edit. Existing-only data faults and the four expressly excluded cases are outside this report.

**Suspected missing check — 13.** `raptor-port/src/leavewar/ui/Matrix.tsx` retains the pending row and dates. `raptor-port/src/leavewar/state/store.ts` checks what occupies them when landing. I found no matching check that it is still the event originally picked. Compare replacement, removal without replacement and an unchanged control. This is a suspicion requiring a real press.

Saber, 142 admin, Leave War Grid, presses Save and move, replaces Camp through ⚙ → Calendar → Holidays, then presses another day and Confirm.

**Rulings:** No new owner decision in this assignment.

**Not checked:** Design only. No app execution, build, tests or confirmed defect. Actual iPhone keyboard, bounce, folding toolbar and real desktop wheel remain for physical checking.