<!-- Chat 488: Astra's own walk (part R), 20 Dec 26, as handed back; its pictures and scripts in D:/raptor-work/488/w/r/ -->

BRIEF START - chat 488, Astra's own walk of the four multi-squadron faults, the crew lists and the sign-off boxes. GPT-6.3 Astra, reasoning effort high. You walk the running app; you change no project file, commit nothing, start no server.

BRIEF END - quote this line.

# Chat 488 — Astra's saved-record walk

**One reproducible failure against the walk's expected result.** An Overseas posting that runs on Friday removes the pilot from Thursday's working crew list and CUR choices. The crew-list problem is already in the backlog. The approved plan deliberately retains the exclusion that causes it. The host needs to reconcile that difference before treating it as a new fault.

I found **no unintended gain or loss of earned leave**, no wrong-squadron answer saved, and no published record that changed by itself in the cases walked.

All my browsers and scripts are closed. I changed no project file, started no server, committed nothing and pushed nothing.

## Evidence

All picture paths below are relative to [the walk folder](D:/raptor-work/488/w/r/). Each named picture has a `.png` extension and a matching `.json` copy of the app's saved records at that moment. Each run has its own `.txt` log.

I checked the requested build, `index-CgVoaMxr.js`, in a real desktop browser. The clock began on Wednesday 15 July 2026, Singapore time.

I established the meaning of the stored records by making changes through the app and observing what appeared, disappeared and returned.

| Record | Proof from a change made in this walk |
|---|---|
| `raptor:settings/grant:*` | Giving Plan created the grant. Undo removed it. Redo restored it. |
| `raptor:inputs/*` | Answering a question added its dated answer. Undo removed the answer while keeping the filing. |
| `raptor:notices/*` | Declaring the two holidays created separate notices carrying the respective squadron and date. |
| `raptor:leavewar/*@profile:*` | Setting a posting saved its last day and outcome. The posting's own Undo removed the restriction. |
| `raptor:people/*` | Running an Overseas posting added the archive date. Running Delete recorded removal. |
| `raptor:weeks/*` | Publishing added the issued version. An amendment added another version. Undo removed the amendment and Redo restored it. |
| Leave War automatic credits | Publishing created the corresponding full-day and half-day records. Undo and Redo reversed and reinstated them. |

In the tables, `?` means unanswered, `0` means No, `0.5` means half a day and `1` means one day. An answer and earned leave are separate records.

## 1. Roll-call

| Row | What showed and worked | Step | Picture |
|---|---|---|---|
| 1 | **FAIL.** Pilots and WSOs were listed on both working screens. An archived pilot disappeared from an earlier day's list. | R3 | `repeat/beforeboard`, `repeat/ranboard` |
| 2 | **PASS.** The SANS posting moved the person into SANS Avail. | R3 | `clock/midnightlive` |
| 3 | **PASS.** Personnel remained at three free in the midnight case. | R3 | `clock/dayafterlive` |
| 4 | **PASS, sampled.** Available crew followed the posted dates on the working day. | R3 | `plain/moved` |
| 5 | **NOT WALKED.** Separate SANS offering count before joining. Filed work. | — | — |
| 6 | **RECORD.** Checked working crew membership. Did not independently reconcile every Free all day figure. | R3 | `clock/aheadfri` |
| 7 | **PASS, sampled.** The published face retained its original people after later changes. | R4 | `plain/view` |
| 8 | **FAIL against F24.** CUR lost the same earlier-day pilot after archiving. | R3 | `repeat/beforepage`, `repeat/reloadboard` |
| 9 | **PASS.** The held last admin was absent from the three scheduler choices on the away day. | R3 | `clock/reopen149` |
| 10 | **PASS, sampled.** Eligible outside schedulers appeared with their home number. | R3 | `clock/midnight149` |
| 11 | **PASS.** Issued names survived later roster changes. | R4 | `changes/away`, `plain/view` |
| 12 | **PASS.** Later kept the held signature. Answering through the next box kept the appropriate signatures. | X4 | `sign/held`, `sign/later`, `sign/yes` |
| 13 | **PASS.** The original crowd and credits stayed together until amendment. | R4 | `crowd/orig`, `crowd/amend` |
| 14 | **RECORD.** Checked the Leave War's dated rows and presence. Did not reconcile every custom count or open every Who's available list. | R3 | `dates/overseasrange` |
| 15 | **PASS, sampled.** The earlier assignment's warnings survived archiving. | R3 | `repeat/ranboard` |
| 16 | **RECORD.** Users, Inputs, Leave War and the schedule were exercised. Tracker and all other pickers were outside my completed coverage. | R2–R4 | `shared/cutsave`, `triple/reload` |
| 17 | **NOT WALKED.** Drag, swap and template routes belong to the separate screen walk. | — | — |
| 21 | **PASS.** Multiple filings produced the right number of unanswered entries and saved answers. | R1 | `mixed/filed`, `mixed/saved` |
| 22 | **PASS.** One shared filing produced one question. | R2 | `verify/returned` |
| 23 | **PASS.** Each holiday created its own list. | R5 | `duty/home`, `duty/both` |
| 24 | **PASS.** The remaining home holiday opened the home questions. | R2, R5 | `lost/savetap`, `balances/ask142` |
| 25 | **PASS.** Signing opened the outstanding question and retained the held name correctly. | X4 | `sign/held`, `sign/plan` |
| 26 | **NOT WALKED.** Saved-plan and load routes. | — | — |
| 27 | **PASS.** Partial, all-Yes and all-No saves agreed with storage. | R1 | `three/mixsave`, `three/yesreload`, `three/noreload` |
| 28 | **PASS, page bar.** Withdrawal and restoration changed what the bell opened. Board bell press not separately walked. | R2 | `shared/losttap`, `verify/returned` |
| 29 | **PASS.** The two holiday lines each concerned two questions. | R2, R5 | `lost/undotap`, `duty/both` |
| 30 | **PASS, sampled.** Single and shared work filings and revised answers. Joining, swapping and reassignment not separately walked. | R2, R5 | `fresh/file`, `shared/file`, `revise/window` |
| 31 | **NOT WALKED.** Calendar dragging and programme removal. | — | — |
| 32 | **PASS, sampled.** Reopened the saved answer through Inputs and through the bell. Other doors not separately walked. | R2, R5 | `verify/breload`, `revise/window` |

## 2. R1 — Answers kept in the correct squadron

**PASS**, with the cross-squadron Undo behaviour recorded separately.

### Fresh world

The first grant and filing were made in a world that had never previously been saved.

| State | Stored record | Screen | Picture |
|---|---|---|---|
| Before | 363 records, no new Plan grant | Users ready for the change | `first/start` |
| Save | 367 records, Plan of 149 added | Access changed | `first/save` |
| Undo | 365 records, grant absent | Access removed | `first/undo` |
| Redo | 369 records, grant restored | Access restored | `first/redo` |
| Reopen and file | Two 149 duties, `?,?` | Two questions | `first/filed` |
| Save answers | `1,1`, no automatic credit | Both answered | `first/yes` |

### Three courses in 149

The order below is Kestrel (149 admin), Merlin (149 pilot), Osprey (149 pilot).

| State | Stored answers | Screen | Picture |
|---|---|---|---|
| Before answers | `?,?,?` | Three questions | `three/mixfile` |
| Choices made | `?,?,?` | Yes, No, one left open | `three/mixchosen` |
| Save | `1,0,?` | Two answered | `three/mixsave` |
| Undo | `?,?,?` | Answers undone | `three/mixundo` |
| Redo | `1,0,?` | Answers redone | `three/mixredo` |
| Reload and reopen Inputs | `1,0,?` | OIL, No, OIL? | `three/mixreload` |
| Yes to all, Undo, Redo, reload | `111 → ??? → 111 → 111` | All three answered Yes | `three/yeschosen`, `three/yesreload` |
| No to all, Undo, Redo, reload | `000 → ??? → 000 → 000` | All three answered No | `three/nochosen`, `three/noreload` |

Neither set of answers changed 142's pending holiday work.

### Three squadrons on the same date

I deliberately gave the three squadrons distinguishable answers. That would expose a save going to the wrong place.

| State | 142 | 149 | 150 | Screen and picture |
|---|---:|---|---:|---|
| Before | 0 | `?,?,?` | 0.5 | Three unanswered in 149, `triple/file` |
| Save | 0 | `1,1,1` | 0.5 | Three answered, `triple/yes` |
| Undo | 0 | `?,?,?` | 0.5 | Three undone, `triple/undo` |
| Redo | 0 | `1,1,1` | 0.5 | Three restored, `triple/redo` |
| Plan reduced to View | 0 | `1,1,1` | 0.5 | Rights changed, `triple/pview` |
| Undo and Redo access | 0 | `1,1,1` | 0.5 | Plan, then View, `triple/pundo`, `triple/predo` |
| Plan given back and reload | 0 | `1,1,1` | 0.5 | Three saved answers in 149, `triple/pplan`, `triple/reload` |

### F38 — Undo in order

**PASS** for the ordered reversals. **RECORD** for pressing Undo with 142 in view.

| State | Stored in 149 | Screen | Picture |
|---|---|---|---|
| Save | Six filings, two answered | Two answered | `mixed/saved` |
| First Undo | Six filings, none answered | Answers undone | `mixed/undo0` |
| Second Undo | No filings | Filing undone | `mixed/undo1` |
| First Redo | Six unanswered filings | Filing restored | `mixed/redo2` |
| Second Redo | Six filings, two answered | Answers restored | `mixed/redo3` |
| Pick 142 and press Undo | Only 149's two answers removed | “Undo — 2 inputs”, then “Undid: 2 inputs”. The bar stayed on 142. | `mixed/other` |
| Reload | Six unanswered filings in 149 | Inputs agreed | `mixed/reload` |

142's inputs did not change. The combined brief asks for this behaviour to be recorded. It should be considered alongside D2593 and D4248.

## 3. R2 — Plan withdrawn and restored

**PASS** for withdrawal, Undo and Redo. **RECORD** for a fresh grant.

I used a new world and a shared 149 Duty on Friday 17 July, 08:00–11:00, for Merlin (149 pilot) and Osprey (149 pilot). Hunter (142 admin with Plan of 149) filed it.

| State | Stored record | Screen | Picture |
|---|---|---|---|
| Before withdrawal | Plan, one unanswered shared input | Duty saved | `shared/file` |
| Other admin removes Plan | Grant absent, Duty still unanswered | Access removed | `shared/cutsave` |
| Undo | Plan restored | Access restored | `shared/cutundo` |
| Redo | Grant absent | Access removed | `shared/cutredo` |
| 149 declares holiday | Duty still unanswered | 149's holiday question appeared to its admin | `shared/holiday` |
| Former Plan holder reopens | No Plan | Personal access lines remained. After reading them, no 149 question opened. | `shared/losttap` |
| New grant | Plan restored | New access granted | `shared/gavesave` |
| Undo and Redo | None, then Plan | Both changes confirmed | `shared/gaveundo`, `shared/gaveredo` |
| Reopen bell | One unanswered shared Duty | Switched to 149 and asked about the two-person Duty | `verify/returned` |
| Answer Yes | `0.5` on that shared Duty | Calendar returned | `verify/bsave` |
| Undo | `?` | “Undid: an OIL answer” | `verify/bundo` |
| Redo | `0.5` | “Redid: an OIL answer” | `verify/bredo` |
| Reload and reopen | `0.5` | The same Duty showed OIL | `verify/breload` |

### Two holiday notices waiting together

| State | Stored record | What the bell offered | Picture |
|---|---|---|---|
| Plan removed | Both dated holiday notices retained, no 149 grant | 142's two questions only | `lost/savetap` |
| Undo | Plan restored | Both sets of two questions | `lost/undotap` |
| Redo | Plan absent | 142 only | `lost/redotap` |
| New grant | New Plan grant, old notices still stored | 142 only. The old 149 holiday line did not return as a new unanswered notice. | `lost/granttap` |

This distinction matters. A historical notice remaining in storage does not establish that someone can still see or answer it.

I also checked the following.

- **PASS.** View alone left only the permitted pages for 149 and 150. `rights/view`, `rights/third`.
- **PASS.** Member view suppressed the admin question. Returning to admin view reopened it. Actually becoming a member removed it. `roles/membertap`, `roles/admintap`, `roles/demotedtap`.
- **PASS.** Losing master-admin status removed the other squadron's shared question. `master/plaintap`.

## 4. R3 — Posting dates, midnight and leave

**FAIL for the earlier working day after Overseas runs. PASS for the other posting outcomes and the leave distinction tested.**

### Posting outcomes

The page stayed open across midnight into Friday 17 July and again into Saturday 18 July. I then reopened the app.

| State | Stored record | Screen | Picture |
|---|---|---|---|
| Before Friday | Overseas, Delete and SANS each ended the ordinary stint on Thursday 16 July. No completed posting yet. | Friday already excluded the two leaving people and put the SANS person in the right section. | `clock/aheadfri` |
| Friday 00:02 | All three completed on 17 July. Last admin still waiting. | 21 pilots free, 17 WSOs free, zero SANS free, three personnel free. The newcomer appeared. | `clock/midnightlive` |
| Friday, 149 | Held posting still had no completion date | Held admin absent from choices. Eligible outside schedulers carried their home number. | `clock/midnight149` |
| Saturday, page still open | Same three completed postings | Friday's exclusions stood | `clock/dayafterlive` |
| Reopen Saturday | Same saved outcomes | Held 149 admin still excluded from the affected boxes | `clock/reopen149` |
| Earlier Thursday revisited | Overseas posting still says Thursday was the last day | Earlier pilot missing from the working list and CUR | `repeat/reloadboard` |

### Moving a posting

I tested a signed-in person's Overseas posting and a person without sign-in on Delete.

| Change | Stored last day | Thursday / Friday / Saturday offered in CUR | Pictures |
|---|---|---|---|
| Bring departure forward to Thursday | Wednesday 15 July | No / No / No | `move/bane0`, `move/dj0` |
| Move departure to Saturday | Friday 17 July | Yes / Yes / No | `move/bane1`, `move/dj1` |
| Undo post out | Restriction removed | Yes / Yes / Yes | `move/bane2list`, `move/dj2list` |

The posting's own Undo worked. The ordinary Undo button did not pretend to reverse a posting.

I also moved Delete to today. Cancel retained the future posting. Confirming recorded removal from 15 July. Pictures `dates/askcancel`, `dates/cancel`, `dates/confirm`.

### Delete and leave approval

| State | Stored record | Screen | Picture |
|---|---|---|---|
| Delete still ahead, save Saturday–Sunday leave | One approved leave input | Leave approved | `j/aheadsave` |
| Undo | Approved input gone | Leave removed | `j/aheadundo` |
| Redo | One approved input | Leave restored | `j/aheadredo` |
| Delete already run, save | Two pending days, no approved leave | Approval refused with an explanation | `j/ransave` |
| Undo and Redo | Zero, then two pending days | Pending entries removed and restored | `j/ranundo`, `j/ranredo` |
| Last admin's Delete waiting | One approved leave input | Approval allowed while removal was waiting | `held/heldsave` |
| Undo and Redo | Zero, then one approved input | Approval restored | `held/heldredo` |

**PASS against D4242, D4275 and D4280.** A future or waiting Delete did not refuse leave merely because the posting had been entered.

## 5. R4 — The published record

**PASS.** I compared the complete stored issued versions, including the names signing, roster and people behind ALL AVAIL.

### Published days without an ALL AVAIL crowd

| State | Stored issued record | Screen | Picture |
|---|---|---|---|
| Publish Thursday, Friday, Saturday | Rosters of 57, 58, 58. Saturday had one full-day credit. | Published days and four names | `pub/out3`, `pub/out4`, `pub/out5` |
| Reopen | Same original versions | Issued record available | `changes/issued` |
| Add newcomer | All three originals identical | No unexpected pending change | `changes/added` |
| Post another pilot out | All three originals identical | Original names retained | `changes/away` |
| Move a joining date later | All three originals identical | Working list reflected the dates | `plain/set`, `plain/moved` |
| Reload and open View-only | All three originals identical, same Saturday credit | Issued face still intact | `plain/view` |

### Saturday with an ALL AVAIL Duty

| State | Stored roster / crowd | Stored earned leave | Screen and picture |
|---|---|---|---|
| Before publication | Draft, half-day answer | None from the draft | `crowd/ask` |
| Publish original | 58 / 46 | 46 half-days and one full day | `crowd/orig` |
| Add newcomer | Original 58 / 46 | Unchanged | `crowd/join` |
| Working copy | Original still 58 / 46 | Unchanged | One genuine crowd change pending, `crowd/draft` |
| Publish AL1 | 59 / 47 | 47 half-days and one full day | `crowd/amend` |
| Undo amendment | 58 / 46 | 46 half-days and one full day | `crowd/undoamend` |
| Redo amendment | 59 / 47 | 47 half-days and one full day | `crowd/redoamend` |
| Reopen as member | Same AL1 | Same credits | `crowd/readamend` |

In a separate copy of the original day, I posted one pilot out and moved another person's first day to Monday.

| State | Stored roster / crowd | Stored earned leave | Picture |
|---|---|---|---|
| Posting saved | 58 / 46 | Original credits retained | `later/posted` |
| Joining date moved | 58 / 46 | Both affected half-days retained | `later/moved` |
| Amendment published | 56 / 44 | 44 half-days and one full day | `later/out5` |

Both affected half-days left only when the amendment went out. Its original version remained intact.

### Archive, restore and reuse a name

I also archived one pilot, deleted another and then restored the first and added a new person with the deleted pilot's callsign.

The original published Saturday retained the original people and their earned leave. The replacement had a different stored identity and appeared from Tuesday only. The returning pilot's working dates showed present, absent, absent, present across Saturday to Tuesday.

Pictures `history/overseas`, `history/delete`, `history/restore`, `history/reused`, `history/sat`, `history/sun`, `history/mon`, `history/tue`.

This supports the published-record protection under D44 and D45. It does not clear the earlier-day working-list failure below.

## 6. R5 — Two squadrons earn leave on the same holiday

**PASS.**

142 had a Friday Duty for Ranger (142 member) and another qualifying input. 149 had Friday courses for Kestrel (149 admin) and Osprey (149 pilot).

| State | Stored record | Screen | Picture |
|---|---|---|---|
| Before holidays | Work saved, unanswered | Work visible | `duty/cse` |
| Declare 142 holiday | Two home questions | Home list waiting | `duty/home` |
| Declare 149 holiday | Two more questions, separately owned | Separate 149 list | `duty/both` |
| Save 149 Yes to all | 149 `1,1`, 142 still unanswered | Two answered | `duty/yes` |
| Undo | 149 `?,?` | Answers undone | `duty/undo` |
| Redo | 149 `1,1` | Answers restored | `duty/redo` |
| Reload | Same answers, no premature earned leave | Inputs agreed | `duty/reload`, `balances/pre149` |
| Publish 149 | Six full-day credits in 149 | Both course recipients had one day each | `balances/after149` |
| Open 142 and answer | Two home answers saved | Home Duty still reached through the bell | `balances/ask142`, `bothpub/answer` |
| Publish 142 | Four full-day and three half-day credits in 142. Six full days still in 149. | Home credits appeared | `bothpub/out4` |
| Undo 142 publication | No 142 credits for that issue. Six full days remain in 149. | Home publication reversed | `bothpub/undo` |
| Redo and reload | Seven home credits and six 149 credits | Both issues restored | `bothpub/redo`, `bothpub/reload` |

### Recipients checked separately

| Person | Before publication | After publication | Evidence |
|---|---:|---:|---|
| Ranger (142 member) | 0 | 1 day | `bothpub/rangerdetail` |
| Kestrel (149 admin) | 0 | 1 day | `bothpub/kestreldetail` |
| Osprey (149 pilot) | 0 | 1 day | `bothpub/ospreydetail` |

The recipients' bells showed the relevant work notice. Neither 149 recipient was asked about the 142 Duty.

### Change Yes to No after publication

| State | Answer stored | Earned for the affected course | Picture |
|---|---:|---:|---|
| Original published | 1 | 1 | `revise/window` |
| Change and save | 0 | 1 | `revise/pending` |
| Undo | 1 | 1 | `revise/undo` |
| Redo | 0 | 1 | `revise/redo` |
| Publish AL1 and reload | 0 | 0 | `revise/out4`, `revise/reload` |

149's total fell from six to five full-day credits at amendment. 142's four full-day and three half-day credits stayed unchanged.

I repeated the holiday declaration **after** publication. The half-day answer survived Save, Undo and Redo as `0.5 → ? → 0.5`. The original earned nothing from the newly declared holiday until AL1 went out. The affected recipient then received half a day.

Pictures `lateph/weekday`, `lateph/holiday`, `lateph/earn`, `lateph/out4`, `lateph/recipient`.

## 7. Failure in full

### R3-F1 — Friday's Overseas posting removes Thursday's pilot

**FAIL against F24. Already filed for the crew list. BLOCKED on whether the current build is meant to close it, including CUR.**

**What a person did**

1. Opened a fresh world as Saber (142 master admin).
2. On Leave War, posted Ace (142 pilot without sign-in) Overseas from Friday 17 July.
3. Opened Thursday 16 July in Edit Schedule and on the Scheduler Board.
4. Checked the crew list and CUR choices.
5. Kept the app open, advanced the clock past the posting date and returned to Thursday.
6. Reloaded and checked both screens again.

**What he saw**

Before the posting ran, the pilot appeared in Thursday's crew list and CUR choices. Afterwards, the pilot was missing from both. Reloading did not restore him.

His Thursday HQ Engagement assignment and the warnings about it remained visible. The earlier scheduled work was still there.

**What was stored**

| Fact | Before it ran | After it ran |
|---|---|---|
| Last ordinary day | 16 July | 16 July |
| Outcome | Overseas | Overseas |
| Completion date | Empty | 17 July |
| Archived from | Empty | 17 July |
| Thursday's working crew and CUR choices | Present | Absent |

I first encountered the discrepancy with another pilot, then reproduced it in a fresh world with the person above.

[Thursday before the posting ran](D:/raptor-work/488/w/r/repeat/beforeboard.png)

[The same Thursday after the posting ran](D:/raptor-work/488/w/r/repeat/ranboard.png)

[The same Thursday after reload](D:/raptor-work/488/w/r/repeat/reloadboard.png)

**Expected and source**

F24 expressly requires the earlier lists to remain as they were before midnight. A14 and D2858 point 11 support reading the earlier crew list by date.

The backlog already records point 11 under `[ROUND3-SMALL-BUILDS]`. The revised plan for this job nevertheless retains the current archive exclusion on all dates. D327's historical ALL AVAIL protection is a separate case. Delete also has a separate rule.

**Suspected cause**

From the approved plan's description, the likely cause is the current archive exclusion retained after the dated crew calculation.

- `ui/palette-html.ts` — `rosOn`
- `engine/faceattrs.ts` — `rosterIds`
- `engine/publish.ts` — `signPeople`
- The dated calculation is in `engine/roster.ts` — `crewOf`

I did not read the implementation to diagnose bugs, as the walk brief forbids that. These are the places identified by the plan for the host to check.

**Suggested resolution**

Confirm whether this batch includes D2858 point 11 and whether the earlier CUR choices follow the same rule. If included, check the person's membership on the day in view while keeping the agreed Delete exception and the published record intact.

**Reproduction script**

`D:/raptor-work/488/w/r/repeat.mjs`, launched through `run.mjs`. From this checkout's `raptor-port` folder, with the host's existing server running, use a new output folder and the normal booking.

```powershell
$env:SC_ORIGIN = 'http://localhost:4600'
$env:SC_DIST = 'D:/raptor-work/488/dist2'
$env:SC_OUT = 'D:/raptor-work/488/w/r/repeat-host-check'
$env:SC_RUN = 'r-repeat-host-check'
$env:M_WORLDS = 'D:/raptor-work/488/w/r/worlds'
$env:WALK_PORT = '4600'
$env:WALK_BROWSERS = '1'
$env:HP_URL = $null
node --import ./scripts/pc-browser.mjs D:/raptor-work/488/w/r/run.mjs repeat
```

The reproduced run ended with no browser errors.

## 8. Additional adversarial cases

| ID | Why I tried it | Verdict and result | Pictures |
|---|---|---|---|
| X1 | A single-person Duty might return to the wrong person's bell when Plan is restored. | **RECORD.** The shared Duty returned to its filer. The sole-person Duty did not return to that filer, consistent with the sole person's question. | `fresh/returnedtap`, `shared/returnedtap`, `verify/returned` |
| X2 | Switching one person out of a crowd might accidentally remove already earned leave. | **PASS.** Who earns changed from 46 of 46 to 45, back to 46 and again to 45. The issued 46 half-days and one full day stayed unchanged. | `extra/earn`, `extra/cut`, `extra/restored`, `extra/again` |
| X3 | A person can be the last admin of two squadrons. Replacing him in only one might let a posting run too soon. | **PASS.** The posting waited after one replacement. It ran after both squadrons had cover. Completion recorded 17 July, removal effective 18 July when released. | `roles/cover`, `third/admin`, `third/released` |
| X4 | An unanswered question at signing might invalidate a valid name later, or an already answered question might leave an invalid name usable. | **PASS.** The first signer's name survived subsequent answers to the question left open. Names dependent on an answer already given ceased to count when it changed. Undo restored the eligible name, Redo removed it, and reload still showed the invalid names as blank. | `sign/held`, `sign/later`, `sign/yes`, `sign/Osprey`, `sign/Kestrel`, `verify/undo`, `verify/redo`, `verify/reload` |
| X5 | Ground crew can be overlooked when automatic leave is calculated. | **PASS.** Cotter (142 ground crew) received the half-day associated with the qualifying named Duty. | `extra/ground`, `pending/groundcredit` |
| X6 | Publishing with a mixture of Yes, No and unanswered work might award everyone or nobody. | **PASS.** The Yes recipient earned one day. The No and unanswered entries earned nothing from those filings. Signing still identified the unanswered course. | `extra/signed5cur`, `extra/out5`, `pending/yes`, `pending/no` |
| X7 | Reusing a deleted callsign might transfer the previous person's earned leave. | **PASS.** The replacement had a new identity. The previous published entitlement stayed with its original owner. | `history/delete`, `history/reused`, `history/tue` |

For X4, the saved working record retained historical signer names even after the boxes ceased to count them. Undo, Redo and reload confirmed that the visible validity followed the answers. I found no evidence that those invalid names allowed publication.

## 9. Limits and handoff

**Not walked by me**

- Physical iPhone, WebKit and touch gestures. The separate phone walker owns those.
- Every alternate way into the OIL question, including saved plans, document viewing, search and calendar dragging.
- Every crew-list seat selection, drag, template, custom manning count and numeric Free all day comparison.
- Transfer, which has no control in this build.
- Simultaneous edits from two live computers. The other-admin cases used real sign-ins and reopened saved worlds.
- A complete sign-off of the S, O and P walks. Those remain the other walkers' responsibility.

**Host reproduction needed:** R3-F1, with the scope conflict above resolved before counting it as a new finding. The restored-Plan and 142-in-view Undo observations are RECORD cases.

The completed verification runs reported no page errors, failed requests or console errors. Preliminary script problems were corrected and rerun. No booking was bypassed.

**Rulings:** None made during this walk. D4280 and D4281 applied as supplied.

**Chat 488. Context usage:** exact percentage unavailable.
