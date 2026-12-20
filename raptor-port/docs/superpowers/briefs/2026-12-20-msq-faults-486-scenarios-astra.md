<!-- Chat 486: the walk's scenarios, Astra (GPT-6.3, high), 20 Dec 26, as handed back -->

# Chat 486 — independent walk design

**FULL check.** The highest risks are answering the wrong squadron’s OIL questions, retaining access after Plan ends, and offering someone for a day he is away. OIL is earned time off, so the walk must check the eventual credit as well as the question.

I designed this from the promises and rulings, independently of the other designer. No files changed, server started or browser opened. These are proposed scenarios, with no claim that the fix passes them.

## Set up once

Use the production app at both sizes.

- **Desktop** — Chromium, 1536 × 864, 125%.
- **Phone** — touch WebKit, 402 × 874, including the Scheduler Board’s desktop layout on the phone.
- **Both** below means a separate walk at each size.

Through Admin → Squadrons, add **150** to 142 and 149. Give 150 its own people and admin. Through Admin → Users, arrange the following accounts, using distinct callsigns.

| Person | Rights and purpose |
|---|---|
| Hunter | 142 admin, Plan of 149 and 150 initially. Later cut one to View while retaining the other. |
| Saber | Master admin, home 142. |
| Two other admins | One at home in 149, one at home in 150. |
| Ranger | 142 member, View of 149. |
| Other members | Two or more in each squadron, including pilots and WSOs. |
| New arrivals | Pilot, WSO, SANS aircrew and Personnel, with different post-in dates. |
| Departures | Ordinary overseas posting, Delete, SANS and a separate last-admin case. |

Use three squadrons even when a particular comparison names two. Give them identifiable duties on identical dates, different names for holidays, and at least one pair sharing a place. Set up matching Leave War periods first.

Use a working weekday, an otherwise identical weekday made a public holiday, a published Saturday and an unpublished Sunday. Include a change of week and dates well ahead of today. Use the app’s displayed date as the reference.

For date boundaries, call the effective date **D**. Check D−1, D and D+1, before D arrives, then again when it arrives. Keep unrelated work off the people used to establish the numerical differences.

## Ranked failure scenarios

### 1. Leave War’s several-man filing opens another squadron’s OIL list

**Both · Plan holder, repeated as master admin · Browser required**

**Setup and action.** Leave unanswered holiday work in 142 and 150 on the same date as a 149 holiday. Have Hunter pick 149. On its Leave War grid drag across two or three men and file OD. Repeat with the order of making the three holidays reversed.

**Expected — D782, D804, D2195, D2197, D2201.** One OIL window opens above the war. Its date, names, kinds, number awaiting answers and offered credits belong to 149. Its cards open the corresponding 149 inputs. The bar still identifies 149.

**Disproof.** An empty list despite successful qualifying filings, a 142 or 150 name, another squadron’s count or holiday heading, or a card opening an input belonging elsewhere.

### 2. Correct-looking list saves answers into the wrong squadron

**Both · Plan holder and master admin · Browser required**

**Setup and action.** Use scenario 1 with three individually identifiable inputs in 149. Give the first Yes, the second No and leave the third unanswered. Save. Inspect all three squadrons. Undo, Redo, then reload. Repeat with Yes to all and No to all.

**Expected — D782, D783, D2195, D2593.** Only the selected 149 answers change. No is an answer. The unanswered input stays unanswered. One Undo takes back the saved answers together, leaving the filed work. Redo restores those answers. The other squadrons’ questions, counts and credits stay as they were.

**Disproof.** An answer lands on a similarly dated input elsewhere, an untouched answer changes, Undo removes the work instead of the answers, or reload produces a different result.

### 3. A former Plan holder still gets another squadron’s duty through the bell

**Both · 142 admin formerly holding Plan of 149 · Browser required**

**Setup and action.** As Hunter, file a shared 149 duty for two 149 men, leaving Hunter himself out. Make its date a holiday afterwards and leave the answer waiting. Establish that Hunter can reach it while authorised. As 149’s own admin or a master admin, change Hunter’s Plan to None. Sign back in as Hunter. Repeat independently with Plan changed to View.

Keep an unanswered 150 duty and a personal 142 question as positive controls.

**Expected — D2310, D2621, D2622.** The 149 duty contributes no alert, question, notice or opening. This applies to read and unread lines. Hunter’s own question and his continuing 150 rights survive. His notification that his access changed may remain.

**Disproof.** Either bell still lights solely for that duty, opens its question, names the other men, switches to their input, or offers an answer through any remaining route.

### 4. Same-date foreign holiday swallows his personal question

**Both · Admin holding several rights, then master admin · Browser required**

**Setup and action.** Make a quiet 142 weekday a holiday before it has eligible work. File Hunter’s own work there through the Leave War and close the unanswered question. In 149, make the same date a holiday **after** filing work, leaving its holiday notice waiting. Keep 150 picked.

Press the bell. Repeat on the Scheduler Board. Reverse the order of creating the two questions.

**Expected — D769, D782, D2195, D2621.** Hunter goes directly to his own 142 question, with the correct squadron in view first. Answering it leaves 149’s holiday notice and work intact.

**Disproof.** The bell goes only to the list, opens 149’s work, says nothing is waiting, or answering one removes the other.

This is the strongest test of whether the bell is matching the **squadron and date together**.

### 5. The last admin is still offered for a flight while his posting waits

**Both · Master admin setting the posting, last local admin affected · Browser required**

**Setup and action.** Make 150’s only local admin an aircrewman. Keep another squadron’s admin holding Plan of 150. From 150’s Leave War set its last local admin’s Overseas Sqn posting for D. Repeat separately with Delete. Inspect D−1, D and D+1. Let D arrive, then give another local person a working admin sign-in.

**Expected — D4247, D306, D2247, D2328.**

- Before D he remains available normally.
- From D he is absent from both crew lists, the available-crew figures, CUR CK and the relevant planning counts.
- While the posting waits, he can sign in and remains on Quals. The warning before confirmation and explanation on Users remain.
- Leave War and Who’s available retain their existing correct counts.
- The posting completes automatically once another qualifying admin can sign in.

**Disproof.** A selectable or crossed-out crew puck, a contribution to a planning count, premature loss of sign-in or Quals, or changing Leave War’s count to include him again.

### 6. A future arrival leaks through the specialised SANS or Personnel sections

**Both · Squadron admin and Plan holder · Browser required**

**Setup and action.** Add a pilot, WSO and ground-crew person with future post-in dates. Give one aircrew arrival the SANS tick. Open Edit Schedule’s AIRCREW panel and the Scheduler Board’s drawer before and from each arrival date. Check with no seat picked and with a compatible seat picked.

**Expected — D308, D2328, D2313, D2243.** Before joining, each is absent from the relevant Pilots, WSOs, SANS Avail or Personnel section and its free count. From joining, each appears subject to ordinary seat and availability rules. The account may already work.

**Disproof.** A name hidden in the main columns but still present lower down, a disappearing name still counted, or an eligible arrival absent merely because today precedes his joining date.

### 7. The independent Available crew panel still offers an excluded man

**Both · Admin, Plan holder · Browser required**

**Setup and action.** Use one future arrival and one departure. On both the edit week and Board, expand and collapse Available crew. Create two waves, give a control pilot a timed task that leaves the other wave free, and repeat on a day with no waves. Try dragging a displayed available man onto a flight.

**Expected — D2328, D4247; the day’s crew list and Available crew must agree on membership.** Inspect all-day names, each wave’s names and “can fly” figure, the folded summary and its SANS offering count. An excluded man contributes to none of the applicable figures or drag sources.

**Disproof.** AIRCREW correctly excludes him while Available crew still shows or counts him, particularly in a later wave or when folded.

### 8. “Free all day” remains wrong behind a correct crew list

**Both · Admin, member and View holder · Browser required**

**Setup and action.** Establish a baseline day with a free ordinary pilot. Change only his post-in or posting-out boundary through the Leave War. Open the day’s information button on Edit Schedule and the Board. Open the day name, date and information button wherever offered on View-only Sched. Check the working copy and an issued version separately.

**Expected — D2328, D4247, D44, D45.** On the working day, the free figure changes by exactly one when this otherwise free pilot enters or leaves eligibility. The issued day retains its original answer. A member sees the document actually displayed.

**Disproof.** The visible lists change while the day’s figure does not, or an issued version silently adopts today’s roster.

Avoid comparing absolute figures that count different groups. Compare the effect of the same one ordinary pilot.

### 9. CUR CK filters correctly but another sign-off box loses legitimate people

**Both · Local admin, Plan holder and master admin · Browser required**

**Setup and action.** Give the relevant admins the Scheduler tick on Quals. Include a ticked local arrival, an unticked local person, an outside admin with Plan, a View holder and a master admin. Open all four name lists on both the week and Board around D. Select eligible names and sign.

**Expected — D2243, D2245, D2646, D3340.**

| Box | Expected choices |
|---|---|
| CUR CK | That squadron’s own eligible people on the schedule date. |
| SKED CK | Eligible local people with the Scheduler tick, followed by eligible outside Plan holders and master admins with the tick. |
| PLANNED BY | Same as SKED CK. |
| APPROVED BY | Same as SKED CK. |

The phone’s shorter labels identify the same boxes. Existing signatures remain visible when a person subsequently stops being a fresh choice.

**Disproof.** An early arrival in any applicable list, outside Plan appearing in CUR CK, a missing qualified outside signer, duplicate choices, or an existing signature going blank.

### 10. A week change or selected seat makes the list use the wrong date

**Both · Admin · Browser required**

**Setup and action.** Put an effective date on Monday. Start on Sunday. On Edit Schedule use the day name, AIRCREW’s previous and next arrows, horizontal week movement and the date that opens the Board. On the Board use day chips, previous and next, swipe and the week controls. Repeat with a seat selected, after releasing it, and after returning from another page.

**Expected — D2328, D2313, D1646.** The crew correspond to the day identified by the list, or the selected seat’s day while planning it. Sunday and Monday differ immediately. Going back restores Sunday’s answer.

**Disproof.** Monday’s heading with Sunday’s people, a correct list only after reload, a hidden page returning stale, or a selected seat borrowing the previous week’s crew.

### 11. Another visible way to place a person bypasses the crew restriction

**Both · Admin, Plan holder · Browser required**

**Setup and action.** Make a day containing front and rear cockpit seats, SC MAIN and SPARE, AVALON or BB, duty desks, sim seats and passengers, extras, Ground Programme, Common Programme and an input’s row. Try an empty seat, an occupied seat and “+ add”. Use tap-to-plan and drag from both crew sources. Search or highlight the person and repeat.

**Expected — D2328, D4247; the two crew sources and the resulting seat must agree.** No excluded man is offered as a new crew choice on that day. From his eligible date, compatible choices work. Ordinary currency, seat and clash restrictions continue to apply.

**Disproof.** A different drawer, search result, stale selection or drag supplies someone the ordinary list excludes. Test the actual placement, including whether it survives reload.

For moving a person already placed before his posting was changed, **RECORD exactly what it says**. The promise about new offers does not by itself settle every existing seat.

### 12. SANS becomes a blanket exclusion or starts on the wrong day

**Both · Admin and SANS member · Browser required**

**Setup and action.** Set a future SANS posting. Before D arrives, inspect D−1, D and D+1. File availability spanning the boundary through Inputs → SANS. Try no filing, matching hours, wrong hours and a different event type. Put him on a briefing, remove it, then add a conflicting task. Repeat with the Leave War’s + SANS display off and on.

**Expected — D2313, D2329, D2340, D2388, D2584, D2587.**

- Before D he is ordinary crew.
- From D he belongs in SANS, even when planned ahead.
- Advance filing works for eligible dates. Earlier dates are left out.
- ALL AVAIL counts him from D only when planned with the squadron and free at the relevant time.
- A SANS man awaiting post-in is still excluded before joining.
- The scheduler is never instructed to file the man’s availability for him.

**Disproof.** He vanishes from planning entirely, appears in both sections, moves early, changes only when today reaches D, or changing the war’s display changes the actual crowd.

### 13. Posting out ahead works only after the automatic posting runs

**Both · Admin and master admin · Browser required**

**Setup and action.** Through the one-day Leave War window and separately through a single-person range, set Overseas Sqn and Delete for future dates. Move the dates earlier and later through the existing posting sheet. Use Undo post out. Repeat with a man who has no sign-in.

**Expected — D2328, D306, D4247, D350, D1102.** The crew boundary moves with the saved date immediately. Taking the posting back restores eligibility. The ordinary Undo arrows do not undo a posting. Delete brought forward to today requires its own confirmation.

**Disproof.** Planning waits for actual archival, the old boundary survives an edit, a cancelled confirmation still removes him, or the posting cannot be reversed through its proper control.

### 14. A restored, archived or deleted person corrupts earlier days

**Both · Admin and member reading the issued day · Browser required**

**Setup and action.** Publish a day with a named person, one with him only behind ALL AVAIL, and another signed by him. Archive one person, delete another and restore the archived one with a later post-in date. Inspect the previous stint, the gap and his return. Give a new person the deleted man’s callsign.

**Expected — D297, D320, D327, D2858, D44, D45.** Earlier issued names, crowds and signatures remain attached to the original person. The restored man is away in the gap. An archived man’s earlier crew membership follows the day. A deleted man’s past puck survives without making his replacement that person.

**Disproof.** The old occupant disappears, the wrong person inherits his history, a gap offers the restored man, or an unchanged past crowd acquires pending changes.

A genuine future seat removal after deletion is a separate case. D297 allows that to make the working copy pending.

### 15. The holiday’s own list and the Leave War filing disagree

**Both · Local admin, Plan holder, master admin · Browser required**

**Setup and action.** On separate dates use every filing route:

- Leave War’s CSE, OD, Attach and Other, including a half-day Other or Attach.
- One man, several men, several consecutive days and a range interrupted by a duplicate.
- Inputs’ Training, Course, Meeting, Attach, Appointment, Duty, Event, Overseas duty and Other.
- Other under Ground Programme and under Unavailable.
- One shared input, ALL and ALL AVAIL where permitted.

Declare holidays through Inputs → Holidays and Leave War → date → New event → PH. Include ordinary weekends and a run crossing a working day.

**Expected — D782, D783, D804, D762, D1318, D1365, D1373, D1380.** The correct squadron’s open qualifying inputs appear. One shared input receives one answer. Separate inputs from a war drag receive separate answers. A single qualifying filing reaches its own question. An ordinary working day does not generate a holiday question.

**Disproof.** A particular kind or door is missing, a run produces duplicate answers, or the same work asks differently depending on where it was entered.

### 16. The list’s own controls or overlapping windows lose the squadron

**Both · Plan holder and master admin · Browser required**

**Setup and action.** Open a several-man list. Pick and unpick individual answers, select all then reverse one, press Later, close and reopen. Open a card inside the OIL list, answer there, return to the original list and save its remaining choices. Repeat after changing week, switching squadron, changing view and closing the last remaining input.

**Expected — D782, D783, D2621, D2825, D3349.** Save is unavailable with nothing selected. Later and dismissal save no selections. Each live row disappears once answered. A surviving card opens the correct input. A deliberate squadron change closes inappropriate work, with the applicable discard question first.

**Disproof.** Old selections transfer to a new list, an answered row is overwritten, a closed window returns unexpectedly, or a card opens behind the wrong squadron’s bar.

### 17. The same question reached through another door still leaks

**Both · All signed-in roles · Browser required**

**Setup and action.** For the same unanswered input, exercise each applicable route.

| Surface | Visible sign and working gesture |
|---|---|
| Desktop Inputs List | OIL? button on single and shared rows. Press to answer. |
| Phone Inputs List | OIL? tag on the card. Open the card and use Answer. |
| Inputs Calendar | Open the date, inspect the card and open it. The month bar itself carries no OIL? tag. |
| Just-saved or pinned input | Change squadron and verify the former squadron’s row cannot remain pinned. |
| Input window | Not answered yet, Answer or Change when some dates already have answers. |
| Schedule and Board | Open the corresponding input through its chip or puck. |
| Leave War | Open the filed work or its clash explanation where offered. |
| OIL list | Open the card itself, separately from pressing Yes or No. |
| Bell | Direct question, changed-input notice and holiday notice, each separately. |
| Document viewer | Edit input where offered. A read-only document remains read-only. |

**Expected — D777, D762, D2621, D2622, D2310.** The same entitlement governs every route. A person who lost authority cannot reach another squadron’s duty through a less-used door. A legitimate personal question remains answerable.

**Disproof.** One door still shows or saves the restricted duty, a calendar reveals what the List hides, or the correct personal question is lost with the restricted one.

### 18. The two bells disagree on coverage, visibility or remaining work

**Both · Admin, master admin, Plan holder, member and admin in member view · Browser required**

**Setup and action.** Use the ordinary top bar’s bell and the Board’s own bell. Try one, two and three squadrons switched on under Show. Mark all read, switch one off and back on, shorten a holiday, remove it, remake it and answer its last question. Include a long list with over 30 newer ordinary notices.

**Expected — D769, D781, D783, D2195, D2198, D2202, D2624, D2638.**

- A live holiday line for the correct squadron and date leads to the consolidated list.
- An unrelated date or squadron cannot intercept a personal question.
- A live line counts only outstanding inputs and disappears when none remain.
- Read status is separate from answering OIL.
- The two bells agree. The actual Show buttons work, including the phone’s sideways row.
- Admin → Display’s preview agrees with the authorised notices but is only a preview.

**Disproof.** A hidden, obsolete or wrong-squadron holiday captures the tap, a live question becomes unreachable, or the bell remains lit with no actionable reason.

Also repeat with an access request and a bug report waiting. Clear those genuine competing alerts and prove the OIL question is still reachable.

### 19. Role changes remove too much or too little

**Both · All roles · Browser required**

**Setup and action.** Repeat the duty cases after Plan → View, Plan → None, admin → member, removal of master authority, switching temporarily to member view, and returning to admin view. Separately Undo and Redo a permitted access change. Regrant Plan as a new grant.

**Expected — D2310, D2253, D2381, D2621, D2622.** With View alone, only the other squadron’s View-only Sched and Help are available. A member can answer his own qualifying input. An admin in member view has member rights. Retained rights elsewhere remain usable. An old administrative notice must not become a permanent personal entitlement.

**Disproof.** A former filer can still open other people’s work, a member reaches the consolidated admin list, a personal answer is lost, or an unrelated squadron loses its rights.

For the precise wording of a regrant or an older outstanding question after a fresh grant, **RECORD exactly what it says**. Distinguish the restored right from an old notice returning.

### 20. A moved man’s genuine personal question is mistaken for lost Plan

**Unit check now · Browser required when Transfer is available**

**Setup and action.** Once the Transfer control exists, have another admin move Ranger from 142 to 149 after he has an unanswered personal 142 duty. Leave him unable to pick 142. Include a second case where he only filed for others, and a third where a duty spans the move.

**Expected — D2621, D2218, D2223, D2262.** His own old input remains visible and answerable where he now is. He receives no general access to his former squadron. An admin answering a day across a move acts only for that day’s squadron, without changing the rest of the input.

**Disproof.** The personal question disappears, opening it exposes the former squadron’s other business, or a single answer changes days belonging elsewhere.

**Current limitation.** D2659 deliberately leaves Transfer off the posting sheet. A genuine move cannot be made through this build’s visible controls. Exercise the move rule with newly created test people through the app’s move operation. Keep the end-to-end browser case outstanding. Archive and Restore are not substitutes for a transfer.

### 21. Another route to the consolidated list ignores its squadron

**Both · Admin, Plan holder and master admin · Browser required**

**Setup and action.** Leave distinct unanswered work in all three squadrons. Reach the list separately through:

1. Saving a holiday through either holiday form.
2. Filing work for several men.
3. Pressing a holiday notice.
4. Selecting each of the four sign-off names on both schedule surfaces.
5. Loading an issued version back onto the working copy.
6. Switching to a saved plan that brings unanswered work back.

**Expected — D782, D783, D865, D2294, D2800, D2195.** Each opens the applicable squadron’s list for the affected dates. A name waiting at sign-off stays visibly held. Later allows that name to sign without recording picked answers. Closing without signing asks again next time.

**Disproof.** One opener silently uses the reader’s home squadron, shows only part of the day’s questions, or writes a signature to the wrong day or plan.

If opening the last outstanding input from a held list empties that list, **RECORD exactly what it says** about the held name. That particular outcome is already separately filed for a decision.

### 22. OIL answers reach the wrong balance or alter an issued day silently

**Both · Scheduler admin, member as recipient · Browser required**

**Setup and action.** Use isolated qualifying work offering FO and HO, a No and an unanswered input. Include named ground crew and an ALL AVAIL input. Check before publication, publish, change an answer, amend, Undo publication where offered, Redo and reload. Repeat with a holiday declared after publication.

**Expected — D2, D25, D44, D45, D52, D142, D400, D2868, D2869, D2895.** Compare the input answer, OIL Earn, Who earns OIL, the publish note, Leave War grid, person window and OIL balance. The latest issued version determines earned time off. A No or unanswered input gives no automatic credit by itself. The other squadrons remain untouched.

A question open when someone signed preserves that name through its subsequent answers. Changing an answer already present when signed follows the separate signature rule.

**Disproof.** A credit appears before publication, moves in another squadron, changes without the required publication, is counted twice, or an unaffected issued day becomes pending.

### 23. A waiting action survives loss of its authority

**Both · Plan holder · Browser for reachable interruptions, unit check for simultaneous actors**

**Setup and action.** Start with two outstanding questions. Leave two changed boxes in an open form, or unsaved Tracker chart edits. Press a bell, holiday line or OIL card that would change page or squadron. Try Keep editing and Discard separately. Repeat with the first question answered or removed, or its authority withdrawn, while the decision is waiting.

**Expected — D2310, D2405, D2594, D3349, D4005, D4250.** The original question and authority are checked again. A disappeared target cannot be replaced by the other waiting question. Refused navigation cannot silently discard the person’s work. An unsaved change requiring Retry prevents the switch.

**Disproof.** A stale press opens the restricted duty, drops typing for a target that no longer exists, or answers the second duty instead.

The current demo cannot deliver another user’s rights change live to an already-open page. That interruption needs a controlled test. Do not claim it was walked using two independently stored browser worlds.

### 24. Plain-user round

**Both · Admin, member, Plan holder and master admin · Browser required**

Do these as everyday tasks without taking shortcuts through prepared app state.

1. Add a new pilot through Users, sign him in early, check Quals, plan his first eligible flight, sign and publish.
2. Have a member file a course, open it again, change its remarks, answer OIL and inspect the result after publication.
3. Have a scheduler declare a holiday, answer some questions, leave the rest, return through the bell and finish.
4. File work for several people on another squadron’s war, verify the Inputs List and schedule, Undo, Redo and reload.
5. Post someone out ahead, correct the date, take the posting back, then complete an overseas posting and restore him.
6. Switch between three squadrons and between admin and member view, returning through the menu, bell, Board and Inputs.

**Expected — D1557 and the paired surfaces above.** Each task can be completed from its ordinary starting point. The result appears everywhere that reads it. Close, Back, Cancel, Later, ×, Escape and pressing outside work according to the particular window.

**Disproof.** A task that needs an invisible shortcut, an unreachable button, a window left over another page, a lost entry, or two everyday views giving different answers.

## Orders that must have separate results

These are especially likely to expose a missing check.

| First order | Reverse or competing order |
|---|---|
| File work, then declare PH | Declare PH, then file work |
| 142 question, then 149 holiday | 149 holiday, then 142 question |
| Save several answers, then switch | Switch with answers picked but unsaved |
| Answer in list, then open input | Answer inside input while list remains open |
| Read notice, then lose Plan | Lose Plan while notice is unread |
| Remove Plan, then grant it again | Undo withdrawal, then Redo it |
| Pick day, then seat | Pick seat, change day or week, then release |
| Set future posting, then plan | Plan first, then set or change the posting |
| Publish before the eligibility change | Publish after the eligibility change |
| Answer before signing | Sign over an unanswered question, then answer |
| Undo then reload | Redo then reload |
| Leave page open through midnight | Reopen after midnight |

For every applicable saved change, inspect before Undo, after Undo, after Redo and after reload. Check the other two squadrons each time. Sign-out clears the personal Undo history. A posting uses its own reversal control.

## Negatives checked against the rulings

These are controls for the walk, not reported defects.

- **No migration cases.** Only newly created work, rights, people, postings and issued days count.
- No scheduler who is not an admin, under D785.
- Leave, medical, Personal, SANS availability, upchits, cancelled and information-only inputs must not acquire OIL questions. A Leave War Off day is not a public holiday.
- A shared duty has one answer. Mere membership in it does not give every named person an individual OIL question.
- A member’s permitted personal filing and answer remain available. View of another squadron gives no administrative access there.
- No demand for ordinary crew choices on a read-only schedule, issued preview or printed document.
- No demand to remove people from Quals simply because their account starts before posting in.
- No demand to exclude SANS aircrew from every list, or include Personnel in flying availability or ALL AVAIL.
- No demand to change the Leave War’s correct last-admin count.
- No demand to erase existing signatures, earlier issued names or historical crowds.
- No assumption that a genuine later change to a live day can never create pending work.
- No demand to remove a lawful notification about the person’s own change of access.

## Applicable walk lessons

I read the checklist’s complete closing list. I would assign them as follows.

| Lessons | Apply to |
|---|---|
| 1, 25, 32, 33 | Every state and reading, every kind of crew and input, the actual recipient of each instruction, and differences between ruled choices and observed wording. |
| 2, 13, 20, 21, 26 | Grid selection, drawer dragging, Board swipes and supported pinches. Use ordinary and awkward hand movements, including a second gesture before settling. |
| 3, 5, 22, 28, 30 | First visible response, whether the new window is actually in sight and usable, and immediate phone pictures within about 100 ms alongside settled pictures. |
| 4, 10, 12, 19, 23 | Non-blocking OIL and availability windows, underlying pages, hidden pages, nested questions, every opener and every way back. |
| 6, 14, 16, 24 | Date entry, keyboard operation, refused values, native name lists, scrolling to the foot and back, real-phone limitations. |
| 8, 9, 15, 17, 23b, 27, 31 | Approved drawings, list alignment, pinned bars, opaque cells, folded sections, changing neighbouring controls and real desktop window heights at 125%. |
| 11 | Where visibility depends on how much fits, especially the week’s leftmost day and year boundaries. Repeat zoomed out at 1536 and 2560. |
| 29 | Crossing midnight with the posting, arrival, SANS or access state still on screen. |

**Lesson 7** applies only if the fix introduces frame-by-frame control of phone motion. **Lesson 18** applies if the change reaches print or download. Neither is established by the promised change alone.

The longer standing order also contains lessons beyond the checklist’s closing list. Particularly relevant here are **42, 46, 48, 53 and 55–62** — change something and put it back, revisit a recreated page, cross a posting date, compare independently calculated counts, double-tap answers, try keyboard Undo while a question stands, repeat openers, remove authority during a wait and ensure the original target is still the target.

## Readings I relied on

1. **Several men on the Leave War** means the separate inputs made by the grid selection. An Inputs filing naming several people is a separate case with one shared answer.
2. **His own question** means work genuinely his to answer. Filing another squadron’s work solely by virtue of Plan does not give him a permanent right to it.
3. **A holiday covers a question** only when its live line covers the relevant date in the relevant squadron. Sharing a date or place is insufficient.
4. **Not offered** means absent from fresh choices and their counts, including specialised sections. A crossed-out name is still an offer visible in the list.
5. **By the day** means the date being planned, even months ahead. Today determines whether an automatic posting has run, not whether a future day may already be planned correctly.
6. **Published days unchanged and not pending** applies to unchanged historical days and eligibility being read correctly. D44 and D45 still require a genuine difference in the working copy to be acknowledged.
7. **The last admin** keeps only the specified sign-in and Quals protections while his posting waits. The existing Leave War count is the comparison to preserve.
8. **Archived and deleted** have distinct rules for fresh choices and retained history. D2858 supports earlier crew membership for an archived person. D297 preserves a deleted person’s historical puck without making him a current picker choice.

**Walk:** Not run, as requested. Scenario design only. The genuine transfer and simultaneous rights-change cases have explicit coverage limits above.

**Rulings:** None this session.