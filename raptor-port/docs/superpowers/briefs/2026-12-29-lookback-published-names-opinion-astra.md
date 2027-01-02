> Not a walk: an opinion on a design, asked for by the owner himself.
>
> This is the last sentence of the brief: say what you think, not what you believe is wanted.

Your idea is right for changes that belong to a plan, and the app already does much of it.  
The trouble is that some things belong to the whole day, and some belong to a person wherever they appear.  
I found more cases where Saber (142’s master admin) gets credit for Hunter’s (142’s second admin) work, and the other way round.  
I would keep one history, separate changes by what they belong to, and follow the particular thing each person changed.  
I am **96% confident** that would cure the five reported faults and **78% confident** it would leave no other wrong name of this kind.

## 1. Would your idea solve it?

**Yes, in part. The latest redesign has already built the most important part of your idea.**

Suppose a flight goes out at 09:00.

- On Plan A, the master admin changes it to 10:00.
- On Plan B, the second admin changes it to 11:00.
- Somebody switches between those plans several times.

The app already follows the changes made on each plan separately. It remembers which earlier plan a copy came from. Renaming a plan, deleting another plan or reusing its name does not normally confuse it.

I would keep that work. All 72 ordinary schedule changes I tested survived a trip to another plan and back with the right name.

There are three holes in the idea if we stop there.

1. **Some changes follow every plan.** A warning hidden on Friday stays hidden on Friday. Someone's qualifications and a meeting's latest instructions also follow them.
2. **Some changes have two owners.** A plan can hold a seat, while a decision elsewhere removes the person sitting in it. A plan can hold a meeting's row, while the meeting itself has been changed elsewhere.
3. **Two things on the same plan can look identical.** I made this fail with day notes, Traffic and In-time. Separating Plan A from Plan B cannot distinguish two identical lines on Plan A.

I would use your idea inside the app. I would leave **All changes** as one chronological history. A visible Plan A or Plan B heading could help somebody reading it, but it would not cure these mistakes by itself.

## 2. What belongs where?

I traced the list from the last published version through to the name shown beside each waiting change.

**Right** means the present approach works for the cases examined. **Wrong** means I reproduced a wrong name. **Unnamed** includes both a blank name and the word “earlier”. The app actually uses both.

| What can wait, or change what waits | What it belongs to | What happens today after switching |
|---|---|---|
| Flight callsign, mission, take-off, landing, brief, rally, area, area time and remarks | Plan | Right in the ordinary cases tested. |
| Wave name, night setting, formation, aircraft, duty, simulator, programme and ground rows added or removed | Plan | Right in the ordinary cases tested. |
| Programme and duty wording, start and end, labels, remarks and other boxes | Plan | Right in the ordinary cases tested. |
| Aircraft roles, spare aircraft, standby flying choice and individual stores | Plan | Right by the same rules. Tested a store and ordinary aircraft changes. |
| Seats, extra people, moves and replacements made by hand | Plan | Right ordinarily. **Wrong** when a deleted person is confused with a replacement brought in by another plan. |
| Named groups on ordinary rows | Plan | Follows the people added, removed or moved. Ordinary cases right. |
| ALL and ALL AVAIL | The choice belongs to the plan or input. Who actually qualifies also depends on the squadron and day. | The choice follows its owner. A separate change to who qualifies can be unnamed. |
| In-time and Traffic lines added, typed, cleared, removed or moved | Plan | Right ordinarily. **Wrong** when two lines briefly have identical words and one changes again. |
| Individual day notes | Plan | **Wrong** in the same circumstances, even though the app can distinguish the notes. |
| Programme, simulator, ground and duty notes, including whether they are public | Plan | Right in ordinary cases. An empty note's public choice waits until it has words. |
| Reordering rows, people, waves, notes and lines, including Sort all | Plan | Ordinary cases right. A changed time that automatically moves a ground row is treated separately from a deliberate reorder. |
| Red boxes, information only, cancellation and its reason on ordinary rows | Plan | Right in the ordinary cases tested. |
| A warning appearing, disappearing or changing its words | Calculated from the day, its people and the rules | Unnamed by design. The change responsible can have its own named line. |
| Hiding or showing a warning | Day, across all plans | **Wrong or unnamed.** The app follows the plan's history for this day-wide decision. |
| Filing a new input, changing its type, title, times, dates, destination, remarks, displayed end date or SANS availability | Input and the dates it covers | Ordinary filing, retiming, renaming and remarks tested right. Moving between days can be **wrong**. |
| Adding, removing or replacing people on an input, splitting someone's part off, handing it over, sick leave cutting another entry | Input and each affected person and date | Ordinary cases and the existing 11 separate-part checks passed. A whole row disappearing has the separate fault below. |
| Reject, delete, take off, move away, file under Unavailable | Input decision, combined with whether the plan carries its row | **Wrong** in the reported circumstances. Returning to the original plan can restore the right name. |
| Accept again, bring back to Ground, move back to Friday, put a previously rejected entry under Unavailable | Same combination | **Wrong. Newly reproduced in all four cases.** |
| Red box, cancellation, reason and information only on a row from an input | Input, even though shown on the schedule | Cancellation and information only passed ordinary checks. **Wrong** for a red box already present on the incoming plan. |
| A former input row deliberately kept as an ordinary row | Plan, once detached from the input | Follows the schedule row. Its former input must no longer take credit for later edits. |
| Person deleted from the app | Squadron, from the date the deletion applies | An actual removal can correctly name the deleter. **Wrong** when the incoming plan had somebody else there. |
| Posting out, automatic posting taking effect, archiving, returning | Person and applicable date | Ordinary posting and archive checks passed. Automatic posting uses the recorded person who arranged it where known. |
| Quals changes to CAT, seat, ground crew, SXO and SANS | Person, including the dates a qualification applies | CAT and SXO passed. **Wrong or unnamed** when a later SANS change concerns different dates. |
| Suggested brief setting | Squadron setting, affecting flights without their own typed brief | Right in my test. A typed brief remains the plan's own change. |
| Other settings, including the rules for earning OIL | Squadron | Only a consequence that affects the published comparison waits. A separate OIL rules change is unnamed. |
| Public holiday | Date, whichever plan is live | Its effect on earnings survives a switch. Unnamed in my test. |
| No OIL for the day, an individual event, or an individual person | Plan, despite the first switch saying “day” | The whole-day switch followed its plan correctly. Separate earnings changes have no name. |
| OIL requested or declined on an input, and changes to the crowd earning it | Input plus the work and people on that day | Can be included in the input's named change. A separate earnings change is unnamed. |
| Whole-day template | Neither on a published day | Applying one is refused. Saving a template does not change the published day. |
| Adding a wave or duty from a template | Plan | The resulting rows are ordinary plan changes. |
| Loading an older version | The live plan's restored content, plus the day-wide decisions the load actually restores | Ordinary load right. **Unnamed** after a meeting has been retimed. |
| Copying, renaming or deleting a plan | The arrangement of plans | Copying ordinarily preserves existing writers. Renaming creates no waiting schedule difference. |
| Selecting another plan | Plan differences actually brought in | Usually right for previously parked content. Wrong for the mixed cases above. |
| Original issue, amendment, withdrawal and reissue | Published day, across plans | Ordinary cases passed. **Unnamed** in the supplied amendment-withdrawal case. |
| Undo and Redo | Whatever the original act affected | Existing plan and separate-input checks passed. They must continue to restore the earlier names as well as the content. |
| Signatures, approval boxes, signing again, publication itself, ordinary display settings and live-only warnings | Neither as independent waiting changes | No separate pending change. |

Two distinctions matter particularly.

**A meeting's row and the meeting itself are different things.** A switch can genuinely bring a row onto the programme. It can also bring in an old copy of a row whose meeting somebody has already changed. The app currently lets those two explanations compete for the name.

**An OIL switch that says “day” actually travels with the plan.** The public holiday does not. The wording alone would have led me to classify that incorrectly.

### Additional faults I reproduced

I found four additional groups of wrong names. The third also has two straightforward cases that fail without switching plans.

#### Finding 1 — A meeting's red box changes hands

1. Flag a meeting on Plan A.
2. Copy it to Plan B, clear the flag and publish B.
3. The master admin flags it again.
4. The second admin chooses A.

The meeting stays flagged. The list changes the name from the master admin to the second admin.

**Cause.** The app correctly remembers the input's red-box change. It also sees that the old Plan A differs from the published version and lets the later switch take credit.

**Exact fix.** For a row still belonging to an input, read the red-box decision from that input's own history. Exclude the apparent change produced by comparing the parked row with the published row. Keep ordinary and deliberately detached rows under their plan.

This follows the owner's existing decision that the red box travels with the input, D760.

**Test result — [Meeting already flagged on the incoming plan](D:/raptor-work/628/pub/o4-astra/raptor-port/src/zz-reader/shared.test.tsx#L78).** Failed. Expected the master admin, got the second admin. Ten neighbouring checks passed.

#### Finding 2 — A weekend Quals change takes credit for Friday

1. Publish Friday with a person on the programme.
2. On Wednesday the master admin ticks SANS for that person.
3. The second admin switches plans. Friday still correctly names the master admin.
4. On Saturday the second admin unticks SANS. On Sunday the second admin ticks it again.

Friday's change remains **no → yes** throughout. Its name first goes blank, then becomes the second admin.

**Cause.** The app looks for the latest SANS change for that person, without establishing whether it changed Friday.

**Exact fix.** Record which dates actually changed when a SANS period starts, ends or is corrected. For Friday, use the last surviving act that changed Friday's answer. Apply the same rule to dated postings and their reversals.

This is a separate fault in the same naming machinery. A plan switch is unnecessary to cause it.

**Test result — [Later SANS changes on different dates](D:/raptor-work/628/pub/o4-astra/raptor-port/src/zz-reader/dates.test.tsx#L63).** Failed at both weekend steps. Seven neighbouring checks passed.

#### Finding 3 — Two identical notes, Traffic lines or In-time lines

This is the strongest evidence against stopping at a division by plan.

1. Plan A contains “BRING MAPS”. Publish Plan B without that note.
2. The second admin selects A and adds another “BRING MAPS”.
3. The second admin changes the first note to “BRING GLOVES”.
4. Both notes correctly name the second admin.
5. The master admin switches away and back.

The list now reads:

| Note | Correct writer | Writer shown |
|---|---|---|
| BRING GLOVES | Second admin | Second admin |
| BRING MAPS | Second admin | **Master admin** |

I checked that the remaining “BRING MAPS” was the very note the second admin added.

I repeated it with TANKER and HELO in Traffic, and two different In-time instructions. Both failed the same way.

**Cause.** The history used for naming counts how many copies of particular words existed after each step. When two copies become one, it can follow the wrong copy backwards. The day notes already have separate identities, which this part of the app throws away.

**Exact fix.** Keep the existing identity of each day note when recording its changes. For In-time and Traffic, keep which individual line was inserted, edited, moved or removed by the control that performed the act. Carry that connection through a copy and a switch. Use it only to decide the name and time. Leave the owner's frozen counting and wording rules alone, D4532.

Where an imported or replaced list genuinely gives no way to tell two identical lines apart, say “earlier”.

**Test results**

- [Day notes](D:/raptor-work/628/pub/o4-astra/raptor-port/src/zz-reader/two-notes.test.tsx#L18) — **3 failed out of 3**, including changing or deleting the first of two identical notes without any switch.
- [Traffic and In-time](D:/raptor-work/628/pub/o4-astra/raptor-port/src/zz-reader/two-lines.test.tsx#L32) — **2 failed out of 4**. Both controls with different words from the beginning passed.

#### Finding 4 — Putting a meeting back also loses its maker

The supplied cases involve taking a meeting away. I tried the other direction.

Park Plan A with the meeting on it. Publish Plan B in each of the following states. The master admin makes the change shown, and the second admin selects A.

| As published | Master admin's subsequent change | Name after selecting A |
|---|---|---|
| Taken off | Put back on Ground | **Second admin** |
| Under Unavailable | Put back on Ground | **Second admin** |
| Taken off | Put under Unavailable | **Second admin** |
| On Thursday | Moved back to Friday | **Second admin** |

All four returned to the correct name on returning to B. I also reproduced the supplied Unavailable case using the actual Reject and Unavailable controls.

**Cause.** For a whole meeting arriving or leaving, the app compares the input's actual change with what the incoming plan appears to bring. The later plan selection wins, even where it changed nothing about that decision.

**Exact fix.** Establish whether the switch itself changed the meeting's filing or the day it covers. If it did, credit that actual change. Otherwise follow the input's filing and date history. Never let the parked row's mere presence or absence overrule that evidence.

**Test result — [Putting a meeting back](D:/raptor-work/628/pub/o4-astra/raptor-port/src/zz-reader/refile.test.tsx#L62).** All five checks failed, four additional cases and one confirmation of the supplied fault.

## 3. My pick

**Keep one history. Give each individual change an owner according to what was changed.**

I would keep the new work that follows a plan through switches and copies. I would replace the part that decides among competing explanations for a name.

There would be four places to look.

| What changed | Where to find its maker |
|---|---|
| Something written on a plan | That plan's own history, including what it inherited from the plan it copied |
| Something common to the day | The day's history, regardless of the plan |
| An input or a person's dated circumstances | That input or person's history, for the dates affected |
| Something calculated from several changes | The proven contributing change, if there is one. Otherwise leave it unnamed. |

A single press can change things in more than one of these places. The division must therefore be made for each detail of that press.

I would keep the current convention that whoever selects a plan is credited for differences already sitting on it when the day went out. Someone who subsequently edited that plan keeps credit for their own work. Merely copying a plan earns no credit.

### How that cures the five

| Reported fault | Required change |
|---|---|
| Hidden warning | Read every surviving hide and show for that warning on that date, including a version load that restores it. Never filter those acts by plan. |
| Meeting taken away | Use the meeting's actual decision and dates. Only credit a switch where the switch genuinely changed its filing. |
| Deleted person apparently puts somebody else in a seat | Check who occupied that particular seat on the incoming plan before deleted people were removed. Credit the deletion only for a seat it actually emptied. Follow the replacement's own arrival separately. |
| Older version loaded after a meeting changed | Tie the restored schedule changes to the successful load while the app still knows exactly what it restored. Currently the newer meeting details are reapplied and the app discards the record of unrelated restored changes because the whole day no longer matches. |
| Amendment withdrawn | Remember which published issue each inherited plan difference was measured against. When an amendment is withdrawn, use the comparison against the restored issue, preserving genuine edits made since that issue. |

For the last one, I would keep a small record of the differences each parked plan had when an issue went out, under that particular publication's identity. A later selection can then follow the plan back to that point. Withdrawing AL1 brings back the Original's comparison. Issuing another AL1 gives it a fresh identity.

Only the information needed for attribution should be retained there. It must remain outside the signed programme and respect the existing access rules.

I would also make the two corrections demonstrated by the additional tests, for dated qualifications and identical lines.

### Cost

My estimate, before implementation:

| Work | Estimated change |
|---|---:|
| Separate day, input, person and plan attribution | 120–190 lines |
| Preserve the identity of notes and individual lines | 90–160 lines |
| Retain the correct published comparison and record version loads reliably | 100–170 lines |
| **App total** | **310–520 lines across approximately 6–9 files** |
| Additional checks | 300–500 lines across 4–7 test files |

This is a medium-sized change to a sensitive part of the app.

- **Undo and Redo** must restore the names and times that belonged to the restored state. An undone action must supply no name.
- **Publishing** needs the correct comparison for each issue. The signed content, signatures, count and wording should remain unchanged.
- **Who may save what** should remain unchanged. A member editing an input must never need permission to rewrite the scheduler's plans. The history can supply that evidence independently.
- **Saved history** needs some extra information. It must survive signing out, reopening the week and reloading the app.
- **All changes** should keep every original entry and its maker.
- **To go out** should use the same answer for the name, time and position in the list, as required by D119.

### What would still go wrong or remain unknown?

Even with my pick, I would expect these limits.

1. If the relevant history has fallen beyond the existing 2,000-entry limit, the app may genuinely have to say “earlier”.
2. Two identical lines replaced together without evidence of which was changed may have no defensible individual maker.
3. A warning calculated from several changes still has no single maker.
4. A separate OIL or crowd calculation still has no name unless the app can prove which particular decision caused it. Giving every OIL decision a name is already a separate piece of work.
5. A single waiting item combining several people's surviving changes still has room for only one name. I would retain the newest genuine contribution.
6. Complicated sequences of splitting inputs, deleting people, restoring versions and withdrawing several amendments remain the highest risk of another mistake. I have not proved every combination.

I would deliberately show “earlier” whenever the evidence is insufficient. That is preferable to accusing the wrong person.

## 4. How sure am I?

| Question | Confidence |
|---|---:|
| Would this cure the five reported faults? | **96%** |
| Would no other wrong name of this kind remain? | **78%** |

These are engineering judgements, not measured probabilities.

The first figure is high because each supplied failure has a specific explanation and correction. The second is lower because the existing broad success with ordinary plan changes missed several different ways of getting the name wrong. My own additional tests found mistakes both across plans and entirely within one plan.

**The one check that would raise my second figure most** is an independent test that keeps its own record of who changed each particular thing.

It should make thousands of mixed changes through the real controls, signing people out and in sequentially. It should mix identical lines, meeting decisions, deleted people, Quals dates, copies, switches, version loads, amendments, withdrawals, Undo, Redo and reopening the week.

After **every press**, compare the displayed name **and time** against that independent record. The independent check must not use the app's own method of deciding who did it.

That would tell us much more than another large run concentrating on ordinary plan edits.

## 5. What you lose under each choice

| Choice | What you lose |
|---|---|
| **A. Mend the five** | The quickest immediate repair. It leaves the newly demonstrated cases unless they are added, and leaves the same underlying choice between competing names. I would expect another return visit. |
| **B. Name whoever switched or copied last** | Somebody can spend an hour correcting twenty flights and lose credit for all twenty when another person simply looks at a different plan. A member's meeting change could also be attributed to a scheduler. |
| **C. Say “earlier” after switching** | You lose names, times and the useful newest-first order even for straightforward changes the app knows perfectly well. The scheduler has to search All changes again. |
| **Your idea on its own** | It preserves genuine plan work, which is valuable. It still loses the trail when a change belongs to every plan, belongs to a person, or concerns two identical things on one plan. |
| **My pick — your idea extended to the thing changed** | More work now, slightly more saved history, and an occasional honest “earlier” where the evidence cannot distinguish two possibilities. You retain the useful names the app already knows. |

**I would choose the last one.** The existing plan work has earned its place. The mistake is asking it to explain changes that a plan does not own, and asking identical words to identify which thing somebody changed.

## Checks completed

| Checks | Passed | Failed |
|---|---:|---:|
| Four supplied test files | 7 | 10 |
| Ordinary changes followed away and back | 72 | 0 |
| Shared meeting details | 10 | 1 |
| Quals, postings, settings, holiday, OIL and template checks | 7 | 1 |
| Identical day notes | 0 | 3 |
| Traffic and In-time | 2 | 2 |
| Meeting filing and return | 0 | 5 |
| Existing plan history checks | 29 | 0 |
| Existing shared-input separation checks | 11 | 0 |
| **Total** | **138** | **22** |

All 12 files were run individually. The 22 failures include repeated demonstrations of the same fault and one supplied check for a missing history record.

I changed no app file. I added six test files only in the permitted reader folder. I made no commit or push.

### Finding records

FIND 1 | TODAY | Saber (142’s master admin), then Hunter (142’s second admin) ; Edit Schedule ; Flag meeting on A, copy, clear flag on B, publish B, flag again, select A | D99, D760 breaks it

FIND 2 | TODAY | Saber (142’s master admin), then Hunter (142’s second admin) ; Quals and Edit Schedule ; Publish Friday, tick SANS Wednesday, switch plans, untick Saturday, tick Sunday, inspect Friday | D99 breaks it

FIND 3 | TODAY | Hunter (142’s second admin), then Saber (142’s master admin) ; Edit Schedule ; Select plan with a note, add identical note, change first note, switch away and back, repeat with Traffic and In-time | D99 breaks it

FIND 4 | TODAY | Saber (142’s master admin), then Hunter (142’s second admin) ; Edit Schedule ; Park plan with meeting, publish other plan without its Ground placement, restore meeting, select parked plan | D99 breaks it

**Rulings:** None made in this review. The recommendation retains the existing rule for crediting differences already on a plan when the day went out.

**Walk: NOT DONE —** Independent design opinion only, as requested.

**Not checked:** No browser, phone, build, whole suite or implemented repair. I did not press every possible input type, template, OIL choice or combination of amendments. The table distinguishes tested behaviour from conclusions drawn from the code. I excluded old demo-data-only problems, deliberately cleared history and simultaneous users as requested.