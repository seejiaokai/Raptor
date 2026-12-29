“Scenario design brief: the FULL check of a squadron's first admin of its own (chat 637, 28 Dec 26)” · “At most 3,000 words.”

# Chat 637 — Independent scenario design

**High effort. Blind, read-only, before the build.** The greatest risk is a correct decision about who can plan, followed by the wrong message because another change happens during the same press.

## 1. What the walk must cover

The following is the roll-call. **★** marks a surface or route easily missed from the promise alone.

| Part | Where the sign belongs and what works there |
|---|---|
| 1 | Admin → Users, whole person row. Save role, sign-in and squadron access together. Suspend, Enable, Archive, Delete. Archived → Restore, Restore as, Delete. Every refusal names the affected squadron and leaves the person unchanged. |
| 1 | ★ Users' short rows under From other squadrons, View only, another squadron's fold and search results. Save None, View or Plan. Edit on 142 → opens the whole row elsewhere. |
| 1 | ★ Give sign-in, + Add a person, Quals → + Add person, waiting request → Give access → New person or On the roster. Each can supply the first admin or a replacement. |
| 1 | Leave War → Post out, saved posting, automatic posting on its date, later retry of a waiting posting, Undo post out. Check the loaded squadron and other squadrons' saved wars. |
| 1 | ★ The final permission check on each save and reversal. New squadron, existing squadron, suspended account, archived person, master admin at home, outsider with Plan, outsider with View. |
| 2 | Every successful Users action above that actually loses the last usable planner. One amber passing note, receipt first. Include receipt-bearing reversals from the top bar, scheduler board and keyboard. Refusals and unchanged saves give no loss warning. |
| 3 | ★ Three separate places. An ordinary day's ⋯ → Post out, one person's dragged days → ⋯ → Post out, and a saved PO day's own sheet. Check the date box, outcome chips, Delete question and Undo post out. |
| 4 | Squadrons → individual row, below place and headcount. Separate working button beside the row's place-edit button. Master admin with admin view in force only. |
| 4 | Users → first line above the pinned search and Filter row, with 16px below. Read the squadron whose people are listed. Check direct opening, squadron pick, reminder button, ★ bell landing, Edit on … and Quals' add button. |
| 5 | + New squadron → number, Place, + New place…, time zone, Give Plan to, explanatory sentence, Save and Cancel. Check eligibility and missing-pick refusal. |

**Other readers.** Users' role, sign-in and roster dots, “also plans”, access buttons and reasons, Filter → Admin / Master admin / Plans 150, folded lists and counts, Incoming, Outgoing, Archived, pending and held posting lines. Open “What each role allows”, particularly note 5. Check Schedules, name badge, member-view switch, sign-in and access-request screens, Admin's request badge, Squadron config, Display, bell list and squadron choices, Quals, Leave War roster and manning, the week's and board's four sign-off lists, issued names, and All changes. Check which page a link actually opens.

### Expected states

| 150's own admins | Usable Plan holders | Master admin's row | Last-admin protection |
|---|---:|---|---|
| None | 0 | No admin of its own. Only a master admin can plan it. | No |
| None | 1 or 2 | No admin of its own. | No |
| None | 1 plus one suspended | Short reminder | No |
| None | Only suspended | Long reminder | No |
| Sole own admin suspended | Any | No reminder | No |
| One able, another suspended | Any | No reminder | Yes |
| Two able, including a master admin at home | Any | No reminder | Yes |

The Users reminder follows the same presence test. Plan restored alone never clears it.

## 2. Ranked scenarios

**Every ID runs at both sizes**, 402 WebKit touch and 1536 Chrome, in separate clean demonstrations. Use one tab, signing out between people.

**People and preparation.** M = Saber (142's master admin), H = Hunter (142's second admin), R = Ranger (142's member, promoted through Users → Role → Admin → Save before holding Plan), K = Kestrel (149's admin), O = Osprey (149's member). A and B are newly added 150 members with distinct sign-ins. M makes 150 through + New squadron → number → Place → Give Plan to R → Save unless specified otherwise. Repeat for 151 when needed. Give other rights through the named person's Users row → squadron → Plan → Save.

**Evidence for every ID.** Capture before, immediately after every press and settled. Reopen the row and affected pages. Repeat the successful and refused endings through reload and fresh sign-in, checking actual permissions, roster, grants, dates and outcomes. Finish any Undo sequence before reloading. Check untouched squadrons too.

**Sources.** V2 = approved Version 2, D4720. P1–P7 = corresponding plan sections. U = Undo contract. An expected **loss note** means V2's exact receipt and two sentences, once in amber, with M's “Make an admin…” ending or everyone else's “Ask one…” ending. For any other unruled wording, **RECORD exactly what it says**.

| Rank · part | Setup and presses | EXPECTED and disproof |
|---|---|---|
| **01 · 3** | M, 142 Leave War. Give R a future Delete posting, confirming it. Tap bare PO → date → today → Cancel. Repeat → Delete. | P4, D1102. Pending date warns “From today” before confirmation. Cancel preserves future date. Capture whether confirmation removes the sheet and its warning. Missing warning, premature deletion or lost confirmation is decisive. |
| **02 · 2** | M makes K sole Plan holder of 150. In 149 post K Overseas today while K is its only admin. Users → O → Admin → Save. | P3. Posting waits, then runs. O becomes admin, K leaves, 150 loses Plan. One loss note including Saved. A correct save with a plain receipt fails. |
| **03 · 2** | As 02, but first make O admin and suspend O. Give R Plan of 149. R opens 149 Users → O → Enable. Repeat with H holding Plan of 149 and with M. | P3, D2903. Each may enable O. Posting runs. Correct reader's ending follows the enable receipt once. A refusal or wrong instruction fails. |
| **04 · 2** | As 03, archive O instead. Open Archived → O → Restore. Repeat with a new callsign → Restore as. Also try Save name alone. | P3, D2903. Both restorations release K and warn. Renaming alone does neither. Check the restored name, check-quals prompt and rights. |
| **05 · 2** | M, 149, K waiting as in 02. Separate runs with a roster person lacking sign-in and a completely new person. Give sign-in → mail → Admin → Give sign-in, then + Add a person → details → mail → Admin → Add person. | P3. Each releases K with one joined receipt. Member or blank-sign-in controls leave K waiting. |
| **06 · 2** | Fresh sign-in → request access to 149 → sign out. M opens bell/request → Give access → choose New person or On the roster → Admin → final give button. K waiting. Repeat Refuse. | P3. Both approvals release K and warn once. Refusal cannot release K. Check request count, identity and subsequent login. |
| **07 · 2** | M promotes O, then demotes O. Set K's waiting Overseas posting today. Switch 149 → 142 → 149. Undo the demotion. Repeat using Undo of O's suspension. | P3, U. Successful reversal restores O and releases K. One amber Undo receipt includes the loss. A refusal must explain itself and lose nothing. |
| **08 · 3** | M gives R and K Plan of 150, O admin of 149. Save K Overseas on 4 Jan in 149. Switch to 142, set R Overseas on 1 Jan. Reverse entry order and dates. | P4. Last usable planner ends on 4 Jan. Reopen both saved sheets. A 1 Jan warning or one ignoring the stored war fails. |
| **09 · 3** | K and O administer 149. K alone plans 150. Post O first, then K later. Reverse entry order. Then reverse which man leaves first. | P4. Later departure waits if it would remove 149's last admin. Warn only when K actually leaves. Naming K's impossible departure fails. |
| **10 · 3** | As 08, also give R sole Plan of 151. Set R's earlier departure. Repeat with both squadrons losing their last planner together. | P4, V2. Different dates get separate dated sentences and one ending. Same date names both together. Missing, duplicated or swapped numbers fail. |
| **11 · 3** | M and H separately, 142. Tap R's ordinary day → ⋯ → Post out → Overseas → change date. Repeat by dragging R's days and by Pick a range. Try Delete and SANS. | P4. Warning above Post out follows picked date and reader. SANS has none. Delete asks first. A warning must not disable an otherwise valid posting. |
| **12 · 3** | M, R's saved future PO → move later → earlier → change to SANS → Overseas → Undo post out. Repeat moving Overseas to today and changing already-run SANS to Overseas. | P4. Recalculate from current choice. Immediate run retains its warning while the sheet remains. Undo clears posting. Stale date, phantom grant or extra loss toast fails. |
| **13 · 3** | R, 142 Leave War, own row → Post out → Delete, then Overseas ahead. Repeat as member view. Drag two people's days. | P4, D328. No forecast for impossible self-delete. Own Overseas can warn. Member and many-person selection cannot post someone out. |
| **14 · 1,3,4** | M sets R Overseas ahead. Leave 150 Users open through the due date. Repeat from 142 with 149's posting stored. Reopen after midnight and after reload. | P1–5. On the permitted clock advance, usable Plan ends, row lengthens, old rights disappear. No unattended loss toast. Stale access, counts or duplicate run fails. |
| **15 · 1,4** | M promotes A, leaving R's Plan. Try demotion, Suspend, Archive, Delete twice, Undo of promotion after switching away and back, and Overseas/Delete posting. | D4720, P1. Each actual removal refused or posting held. Even mistaken promotion is protected. No loss toast. Any usable outsider substituting for A fails. |
| **16 · 1** | M adds B as second admin. Remove A before B, then B before A. Repeat with B suspended and with a master admin at home. | P1. First removal allowed only with usable replacement. Second blocked. Check own-admin and Plan-holder refusal wording separately. |
| **17 · 1,4** | M suspends member A, then makes A admin. Undo, Redo, demote, archive or delete in separate runs. Repeat enabling A before removing R's Plan, then reverse order. | P2, P5. Suspended A hides reminder, provides no usable cover. Enabling starts protection. A reminder that never returns or an unjustified refusal fails. |
| **18 · 2** | M, R's whole 142 row → 150 None → Save. Repeat View instead, and 150 Users → From other squadrons → R → None → Save, including search. | V2, P3. Identical M warning at every door. View keeps read access only. Verify short row disappears or moves to View only. |
| **19 · 2** | H and M separately, R's 142 row → Member → Save. Repeat with sign-in renamed in same Save, then Undo and Redo. R tries own row. | P3, U. Loss once. Reversal respects authority to restore Plan. R cannot edit himself. A second receipt, hidden restored grant or editable self fails. |
| **20 · 2** | H and M separately → R → Suspend → reopen → Enable → Suspend. Repeat with another usable Plan holder, then suspend that person first. | V2, D2311. Only transition to zero warns. Enable restores usable Plan without an own-admin claim. Check both orders and login. |
| **21 · 2** | H and M separately → R → Archive → Archived → Restore. Repeat Delete twice on active, suspended and archived rows, cancelling the first question once. | P3, D2311. Only actual loss warns. Archive ends grants permanently. Restore leaves them ended. No duplicate warning on subsequent deletion. |
| **22 · 2** | M makes R sole planner of 150 and 151. H demotes R. Repeat both numbers in one M Save and by suspension. Give a second planner of just 151 and repeat. | V2. One note names both in squadron order, “each” ending. With cover for 151 name only 150. |
| **23 · 2** | M gives R Plan after previously removing it. Switch to 149, inspect Undo, return to 142 → Undo. Switch away/back → Redo. Repeat reversing suspension. Try board arrows and keyboard. | P3, U. Only the correct squadron's step moves. Loss-bearing Undo or Redo warns once. Grey arrow must not change another squadron. |
| **24 · 1,2** | M grants Plan, reopens R, half-types a new sign-in → Undo. Repeat without typing and in member view. Return as admin. Repeat after an intervening access change on 149. | D4636, U. Lost typing joins the one note only when lost. Member-view reversal refused. Ended reversal stays ended. No stale warning on next success. |
| **25 · 1,2** | M removes Plan, then archives, suspends or posts R overseas before Undo. Repeat giving Plan first. Restore or Enable and sign in. Separately promote R to master admin, then remove that role. | D2311, P3, U. No unintended grant returns. Master promotion warns nobody. Removing master status does not resurrect old Plan. |
| **26 · 4** | M filters 150 Users, searches, folds groups and scrolls. Squadrons → Make an admin on 150 →. Repeat from 142, with two unfinished New squadron fields → Keep editing, then Discard. | P5, D3315. Whole list at true top once. Same-squadron unfinished form survives. Cross-squadron discard works. Wrong list, lost typing or repeated jump fails. |
| **27 · 4** | R opens 150 Users, tries each route to make A admin and give Plan. H with View selects 150. M switches to member view. Compare real member, waiting person and suspended login. | D2806, D2817, D2998, P5. R gets Ask wording and appropriate disabled choices. Nobody else inherits M's reminder, button or rights. |
| **28 · 5** | M opens New squadron, types number, changes Place, adds new place and zone, saves without admin, reopens picker, selects R, saves, Undo, Redo. Repeat after undoing R's eligibility while form stands. | V2, P6. “Give Plan to”, live sentence, “Pick an admin to give Plan to.” No orphan squadron, stale choice or partial place. Creation Undo gives no loss note. |

## 3. Plain-user round — 30 minutes

**0–10 minutes.** M signs in, explores Schedules, opens and closes Admin's sections, promotes R, makes 150, checks the row, follows the new button and signs out.

**10–20 minutes.** R signs in, picks 150, reads the reminder, opens the role guide, adds A and B, tries to promote A, checks Quals and Leave War, signs out. M returns, opens A, sets Admin and saves. Check both reminders disappear.

**20–30 minutes.** R returns to 150. Edit Schedule → date → + Wave → ordinary flying wave → fill formation, times and seats → + Note → Done. Reopen and verify the day. Inspect Schedules, bell, All changes under both filters, Quals, Leave War, Inputs, Logic, Tracker, Admin and View-only Sched. Compare 142 and 149. Reload and have A sign in independently.

Throughout, press every encountered opener, fold, menu, picker, date wheel, close cross, Cancel, outside dismissal and Escape where offered. Repeat both answers to questions. Check back navigation and the location underneath. Do this round without the route guide.

## 4. Checklist coverage

Apply these checks to the indicated IDs, including the plain-user round **P**.

| Lessons | Carrier |
|---|---|
| 1–5 | State table, 01–28, 11, 26. Photograph feedback, off-screen results, working background and final landing. |
| 6–10 | 11, 14, 26–28. Visible scrollbars, first frames after idle, V2 comparison after fixes, heading alignment. No new frame-steered motion. |
| 11–15 | 08–14, 26–28. Year ends, supplementary 2560 zoom, drifting pinch, every field, opaque pinned bars. |
| 16–19 | 01, 15, 26–28. Retype refused values, resize and reopen twice, layered exits. No changed print/download. |
| 20–24, 23b | 01, 11–14, 26. Fast, slow, curling and interrupted gestures. Compare occupied and bare PO days with ordinary days. Measure paired controls and first-frame pixels. |
| 25–31 | All, especially 11, 14, 26. Check neighbouring boxes, visibility before pressing, midnight, lift within 100ms and settled, real 125% desktop windows at adjacent heights. |
| 32–33 | 02–10, 17, 26–28. Compare each reading and instruction with its reader's actual controls. |
| 34–41 | 26–27. Mouse focus, Tab both ways, Space, Enter, wheel, pinned search, shrinking/regrowing lists, width changes, true top and focus edges. |
| 42–47 | 23–26, 28. Changed then restored values, identity and rights, reversed old expectations, moving and stationary scroll gestures, immediate re-entry, visible keyboard area. |
| 48–54 | 08–14, 23, 26. Counts before/after dates, late arrivals, first writes, repeated landings, no-room cases, bounded waits. Forced timing faults belong to host tests. |
| 55–62 | 01, 23–28. Double presses, covered keyboard shortcuts, repeated openers, disappearing subjects, stale questions, every losing-work exit. Concurrent changes unavailable today. |
| 63–69 | 01–06, 14, 24–28, P. Nested refusal, unchanged save, changed choice, shrinking selections, armed buttons across switches, revoked grants, duplicate place names and counts across pages. |

Real iPhone keyboard, toolbar, bounce and touch delivery, and physical mouse-wheel behaviour need separate observation.

## 5. Judgments and possible omissions

**Supported readings:** settled-press warning (P3), returning reminder and suspended-own-admin distinction (V2), clearing same-squadron search (P5), separate dates (P4). The first, fourth and fifth are implementation readings. D3315 expressly covers changing squadron. V2 expressly covers the middle two. No contradiction found.

**Suspected missing treatment.** `leavewar/ui/Matrix.tsx` around 4811 removes the saved posting sheet for a deleted person. `leavewar/ui/BidPicker.tsx` around 1717 carries the intended retained warning. ID 01 tests whether P4's required retention is possible after immediate Delete. The plan itself requires stopping if the sheet disappears.

**Sibling wording worth recording.** `ui/useraccess-model.ts:65` and `ui/UsersPanel.tsx:1079`. Add a no-sign-in person to 150, remove its only Plan, then find that person from 142. Read “Ask 150's admin…” beside the master-only reminder. Check whether the instruction identifies someone the reader can actually approach.

I checked moves, borrowed people, simultaneous users, shared entries, old stored mistakes, and a separate posting editor on Users. There is no applicable production gesture for those. Tracker has its own Undo. No new bell line is owed. Same-date competing departures and the sole master admin's posting remain excluded.

Rulings: No new ruling. D4720 and approved Version 2 govern.

Not checked: No running app, screenshots, tests, clock changes or saved outcomes. Both suspected omissions require the built walk. No file changed.

FINDS: none