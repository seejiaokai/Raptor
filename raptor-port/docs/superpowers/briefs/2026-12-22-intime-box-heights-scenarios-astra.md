# The walk's scenarios for [INTIME-BOX-HEIGHTS], by Astra (GPT-6.3 Astra, high, read-only; 22 Dec 26; blind; an exported copy of 9a44dfef97), word for word

# [INTIME-BOX-HEIGHTS] — FULL walk design

**Reading basis.** I read the exported copy identified as `claude/intime-heights-521`. The precise revision and preparation time were not supplied. The job’s handoff blocks, separate earlier plan reads and skill log were excluded. The supplied design itself contains a short account of the earlier reads in §7, which I saw. I saw no other scenario designer’s list, and no handoff block was supplied after compaction.

**Verdict for the walker.** Start with scenarios 1–5. They cover places where the ordinary `500 FT` check could pass while a person still gets the wrong result. I found one apparent missing connection and several competing readings worth testing against newly entered data. These are walk targets. I have not observed the running app.

## 1. The roll-call

Each row answers three separate questions. **Shows** means the actual In-time text is present. **Usable** means the appropriate gesture or downstream operation is available. **Other paint** means another visible result depends on the line, including a result that can be wrong while the line itself looks right.

YES describes the route present in the reading copy. MISSING identifies an apparent absent connection that the walker must establish in the built app.

### A. Where a person sees the line

| Place and source | Shows | Usable | Other paint |
|---|---|---|---|
| View-only Sched, working draft, admin and member — `ViewWeek.tsx ViewWeek`, `html.ts viewDayHTML/dayHTMLBody/intimesInner` | YES | YES read. NO editing by design | YES header, amendments, warnings and changes count |
| View-only working draft, tap a change — `ChangesWindow.tsx EntryLine`, `changesjump.ts jumpOf`, `interactions.ts jumpToChange`, `histbubble.ts findHistCell/keyOf` | YES | **MISSING** apparent address for the jump to this visible block | YES the change is listed, but its destination may be lost |
| Issued day and earlier issued versions on the week — `html.ts dayIssuedHTML/withDaySnap/withVersionFlags/viewVerSelHTML` | YES | YES select and inspect. NO editing a frozen version | YES version, signatures, amendment marks and that version’s warnings |
| Saved plan preview — `html.ts dayPreviewHTML/viewDraftSelHTML`, `board.ts planMenu/switchDraft` | YES | YES inspect and return. NO editing the preview | YES plan identity and preview state. NO working-copy marks on a clean preview |
| Scheduler Board, frozen version and OIL Earn mode — `SchedBoard.tsx SchedBoard`, `board.ts boardHTML/boardHTMLBody` | YES | YES inspect. NO text, grip, add or delete while read-only | YES previous-day cue, version or earnings. **MISSING** same change-jump address if offered here |
| Edit Schedule week — `EditWeek.tsx EditWeek/editDayStrings`, `html.ts dayHTML/dayHTMLBody` | YES | YES type, add, clear, ✕ and keyboard travel. NO line grip by design | YES night and previous-day header, explanatory text, amendment marks |
| Editable Scheduler Board — `board.ts boardHTMLBody/boardSignHTML/boardWarnHTML` | YES | YES same edits plus six-dot grip | YES previous-day cue, reporting explanation, rally fault, warning and earnings |
| Shared drawing — `html.ts intimeLineHTML/intimesInner/itMarks` | YES | YES editable or read-only according to the caller | YES leading clock emphasis, individual amendment marks, ✕ and grip when allowed |
| Live refresh — `html.ts reportNote/refreshWaveReports/waveHeadTail/sbPrevDay/rlFaultAtt` | YES retained | YES change a related time without leaving the page | YES explanation, rally box and both header forms |
| Next-week peek — `peek.ts peekWeekHTML/peekDayHTML/peekDayBody/peekWave/peekFormation` | NO condensed view | YES open the week | YES formation clocks and the no-usable-time explanation can depend on the In-time |
| Schedule CSV — `export.ts publishedDays/schedRows/exportCSV`, `Shell.tsx Shell` | NO no In-time column | YES export | YES selected days and formation R/B/take-off/landing. NO inferred In-time column |
| Schedule print/PDF — `printpdf.ts schedPrintHTML/printSchedPDF`, `Shell.tsx Shell` | NO no In-time row | YES print | YES formation clocks and issued-day selection. NO inferred reporting clock |

The apparent missing connection matters because the read-only drawing has a warning destination but omits the editable In-time address. The change-history destination search looks for the latter. A working warning jump would therefore fail to prove the change jump works.

### B. Every writer and route that can replace the words

| Route and source | Shows | Usable | Other paint |
|---|---|---|---|
| Type, paste, focus, Enter, Escape, click away — `textedit.ts routeFocusIn/routeReportingInput/routeFocusOut/routeKeyDown/commitText/txtCommit` | YES | YES on both editing surfaces | YES provisional diagnostic, committed spelling and restored spelling |
| Tab, Shift+Tab, arrival in another box — `schedule-tab.ts routeScheduleTab`, `textedit.ts refreshTextDestination/enteredOnAnother` | YES | YES keyboard | YES destination, caret and refreshed reporting explanation |
| Add and ✕ — `interactions.ts routeClick` handling `data-itadd/data-itdel` | YES | YES ordinary wave. NO add on standalone | YES generated line, focus, renumbering, pending change |
| Clear an entire line — `textedit.ts routeFocusOut` | YES until removed | YES | YES surviving lines’ addresses and controls |
| Move line, move wave, land a drag — `rowdrag.ts wireRowDrag/landSel`, `reorder.ts applyMove/moveInTime/moveWave` | YES | YES board grip | YES insertion position and retained marks |
| Auto sort and Sort all — `board.ts boardMbtn/askSortAll/sortAllCommit`, `reorder.ts sortInTimes/sortWave/sortWaves/sortDay` | YES | YES board | YES line order, wave order and confirmation |
| Add wave, add formation, change title or kind, rename, cancel, remove — `board.ts addWave/addWaveFromTpl/addLine/boardChange`, `waves.ts makeStandalone` | YES if carried | YES admin | YES meaning can change without touching the words |
| New wave template — `wavetpl.ts waveFromTpl` | NO inherited text on a fresh template | YES create | YES starting formations. NO reason to inherit another wave’s reporting instruction |
| Save/apply day template — `board.ts dayTplMenu/pickDayTpl`, `daytpl.ts mintBlob/tplFromDay/addDayTpl/applyDayTpl` | YES carried with wave | YES where a day may be applied | YES new day and stripped crew/cancellation state |
| Duplicate and select alternative plan — `drafts.ts draftDup/draftSelect`, `board.ts planMenu/switchDraft` | YES | YES | YES active plan, separate words, pending state |
| Load issued version onto working copy — `drafts.ts loadVersionToWorkingCopy/rebaseDayPending/reconcileIssuedMarks` | YES | YES following confirmation | YES replacement, marks and changed count |
| Change default words or minutes — `LogicPage.tsx LogicPage/ruleApply`, `logic-html.ts lgSettings/lgChecks` | NO existing line in this editor | YES change settings | YES future fills and recalculated fallbacks |
| Undo and Redo — `undo/timeline.ts globalUndo/globalRedo/endUndoSession`, `undo/describe.ts textLabel` | YES when restored | YES within permitted history | YES action words, restored calculation and pending count |
| Save, reopen, change week, unit or account — `state/sched-commit.ts schedWrite/schedPostRestore`, `state/persist.ts wireRows/scheduleRows/hydrate`, `state/store.ts loadWeek/switchUnit/switchRoleView/resetSession` | YES on destination day | YES navigate and reload | YES retained identity, draft, version and undo boundary |

Moving or deleting a preceding wave is a writer worth including even though it does not change the sentence. `keys.ts shiftWave/permuteKeys` and `rowids.ts ridKey/posKey` determine which wave a later change, mark or jump belongs to.

### C. What reads a clock

| Reader and source | Shows | Usable | Other paint |
|---|---|---|---|
| Height exclusion and clock reading — `reporting.ts withoutHeights/firstClock/intimeTime/intimeFold` | NO separate screen | YES through entering and leaving a line | YES preserved height, rewritten genuine times |
| Scope, earliest report, previous day and sort — `reporting.ts parseReportingLines/resolveReporting/reportingSortKeys/stated` | NO independent list | YES through wave and formation controls | YES all consumers below |
| Flight, standby, brief and rally — `reporting.ts flightBrief/scIntime/scReport`, `events.ts seatIntime/buildDay/collectEvents` | NO independent text | YES place crew and set clocks | YES actual report, brief, step, dekit and work events |
| Week header and wave windows — `events.ts waveInTime/waveWindows`, `html.ts waveHeadTail/sbPrevDay` | NO routine header clock | YES change a time or formation | YES previous-day cue, wave order and boundaries |
| Available crew — `avail.ts availByWave/personBusy`, `html.ts availHTML/dayInfoHTML`, `AvailWindow.tsx AvailWindow` | NO raw line | YES open, expand and narrow | YES names free in each band and all day |
| Crew list, candidate and placement — `palette-html.ts paletteHTML/rosterPuck/whyOf/sansAvailHTML`, `drag.ts hoverWhy/applyDrop`, `state/view.ts placeArmed`, `state/dropflag.ts flagDrop` | NO raw line | YES hover, tap, arm and drop | YES eligibility, reason and placement warning |
| SANS — `avail.ts slotRules/sansGate/slotBar/slotBarNow` | NO raw line | YES inspect before and after placing | YES flight availability, crossed-out candidate or warning |
| Rest and long day — `validate.ts validate/validateCore/workSpan/restIfPlaced/crossDayIfPlaced/lgFired` | NO raw line | YES inspect actual and proposed placement | YES threshold, explanatory times and affected person |
| Joining weeks and official readings — `weekctx.ts prevSundaySeed/datedRestSeed/nextMondaySeed/officialDaysOf`, `validate.ts issuedWorld/officialWarn/versionFaceWarn` | NO raw line | YES adjacent week and version selectors | YES previous and following duty, official warnings |
| Reporting explanations — `reporting.ts reportingIssuesForWave/reportingIssuesForDay`, `html.ts dayWarnHTML/dayTraceHTML/personWarnMsgs/puckMarks`, `Modals.tsx DayPop` | YES where the target is drawn | YES open explanation and follow warning | YES malformed clock, ordering, person and affected line |
| Warning navigation and hiding — `interactions.ts jumpToWarn/jumpToWarnLine`, `highlights.ts paintSelRings/refreshHighlights/scrollToWarnFocus`, `state/view.ts focusWarn/toggleWarnOff`, `warnhide.ts hideKey/shownWarns` | YES on landing | YES | YES selected target, hidden or restored warning |
| Insights — `insights.ts computeInsights`, `insights-html.ts insightsHTML`, `ScheduleInsightsMenu.tsx` | NO raw line | YES inspect relevant person and period | YES work hours from the applicable issued schedule |
| OIL calculation — `oil.ts fltOilWin/dayOilWork/envMin/uniformOil/fltMeasuresNothing/dayOilBlind` | NO raw line | YES through eligible work | YES start, finish, total, half/full day and no-usable-time result |
| OIL evidence — `oilev.ts oilEvidence/oilEarnedWork/oilAmount/oilWorkSpans/oilWouldEarn/oilRuleShift` | NO raw line | YES inspect/change inclusion | YES actual worked periods, default and changed credit |
| OIL Earn board — `oilmode.ts dayBarHTML/oilFigureFor/oilBarOf/oilSeatHTML/oilSentinelSummary/oilEligible/oilUndoBoundary`, `html.ts oilSeatDeco/slotCell` | YES unchanged wave text | YES earnings controls. NO text editing in this mode | YES person and event figures, inclusion, excluded or unavailable work |
| Board’s other crew-bearing rows — `board-html.ts sbSlot/sbName/sbSeat/sbProgPanel/sbDutyPanel/sbSimRowsPanel/sbGroundPanel/sbInpRow` | NO duplicate line | YES compare the same person elsewhere | YES day-wide warnings and earnings on another event |
| Signature and actual Leave War credit — `oilsign.ts writeSign`, `leavewar/sync.ts creditFrom/desiredOilCells/runOilPass/publishFlagsBids/oilCreditBidAgainst` | NO raw line | YES sign, issue and inspect the recipient | YES earned credit, period occupied and any bid clash |

I found no separate production list whose job is solely to print all wave reporting clocks. The wave bands, formation decisions, header and proposed-placement checks are distinct ways of observing that calculation.

### D. What records, compares or announces it

| Record and source | Shows | Usable | Other paint |
|---|---|---|---|
| Day comparison — `restore.ts dayKeys`, `canonical.ts canonicalContent/canonicalDiff/canonicalUnits/entryJump` | NO separate screen | YES through pending changes | YES ordered list as one wave change |
| Pending, approval and publication — `publish.ts markEdit/dayDelta/dayPendingItems/dayShownPendCount/currentBind/daySnap/setDayApproved/alIssue/publishALDay/unpublishDay` | YES through resulting schedule | YES admin | YES signatures, version, pending count and restored issue |
| Amendment markings — `publish.ts alAttr/alcAttr`, `html.ts itMarks/changedInHTML/dayStatHTML`, `ALPanel.tsx ALPanel` | YES | YES inspect and issue | YES individual underline, older/newer amendment, remaining count |
| Save approval, amendment, withdrawal — `state/sched-commit.ts commitSetDayApproved/commitPublishALDay/commitUnpublish` | YES on saved day | YES admin | YES official result and recalculated downstream records |
| Pending words — `pendlist.ts reportingLineWords/pendItemWords/pendListHTML/pendKeysFor` | YES where a before/after value is available | YES choose change | YES add, edit, removal and destination |
| Edit record — `editlog.ts logEdit/keyLabel/elogVal/elogAllFor`, `state/changelines.ts changeLinesFor/logReversed` | YES recorded values | YES inspect | YES actor, order, reversal and structural actions |
| Changes window — `changesmodel.ts itemOf/linesFor/byItem/byWho/netRows/dayCounts/weekNew`, `ChangesWindow.tsx ChangesWindow/EntryLine` | YES according to tab | YES select, filter and jump | YES To go out, New to you, All changes, counts and names |
| History bubble and landing — `histbubble.ts wireHistBubble/refreshHistDots/storyOf/findHistCell`, `boardland.ts bringBoardChangeOnScreen` | YES where history exists | YES on addressed editing cells | YES dot, pinned explanation and scroll position |
| Bell — `topbits.tsx BellButton/BellList`, `topstate.ts bellTap`, `state/notices.ts noticePass` | NO independent raw In-time entry found | YES follow applicable notification | YES consequential notices where warranted. NO requirement for a bell item per keystroke |

## 2. Ranked walk

### Common setup and evidence

Use newly created days, waves and lines throughout. Use an **admin** for scheduling and a **member** for the restricted view. Use a second admin for the ownership check. D785 allows no third kind of scheduler.

**Both** means 402 and 1536. **Phone** and **Desktop** identify additional device-specific work. At 402 use touch and the software keyboard, including a real phone/WebKit pass where available.

Unless a scenario says otherwise, make an ordinary flying wave with VL and RU, separate crew, take-off 14:00, landing 15:00, blank R and B. Set or verify Logic through its own controls before using these numerical expectations.

| Setting | Minutes |
|---|---:|
| In-time lead | 180 |
| Brief lead | 140 |
| Step before take-off | 60 |
| Dekit after landing | 30 |
| Debrief after landing | 120 |
| Minimum rest and long-day limit | 720 each |
| Full OIL threshold | 361 |

Use a quiet weekday for change counts and a qualifying weekend or holiday within an open Leave War period for earnings. Complete the other required flight details and signatures through the app. Keep the tested person clear of other work unless the case calls for it.

The central comparison is deliberately one where **the absence of a stated clock has several different consequences**.

| Observation | `500 FT` alone | `500 FT IN TIME 0900` |
|---|---|---|
| Saved sentence | `500 FT` | `500 FT IN TIME 09:00` |
| Actual stated in-time | None | 09:00 |
| Rest start with blank brief | 11:40 suggested brief | 09:00 |
| SANS flight window | 13:00–15:30 | 09:00–15:30 |
| OIL work | 11:00–17:00 | 09:00–17:00 |
| OIL amount at these settings | Half | Full |
| Earliest wave boundary if no other input | 14:00 | 09:00 |
| Next generated In-time | 11:00 | 09:00 |

Sources are D4315, D506, D510, D592, D600, D1032 and the existing rest, flight-window and availability contracts. Do not use agreement between two screens as proof when they could both be reading the same wrong clock.

For every scenario involving a save, **leave the day, reload, reopen the exact week, day, plan and version, and compare the saved words and the applicable downstream result**. Perform session Undo/Redo checks before that reload. Retain first-frame and settled pictures of disagreements.

### 1. A visible change that cannot be reached — Both

**Set up and act.** Publish a complete day with `500 FT` well below the first screen. Change only that line to `FL 240`. Open View-only Sched, select the working draft, open **1 pending → To go out**, and tap its In-time entry. Repeat through New to you and All changes where offered, as both roles. Compare Edit Schedule, Board and the OIL Earn board where the entry is available.

**EXPECTED — D99, D107.** Land on the correct visible wave without changing page or editing it. On the phone the window must leave the destination visible. An issued face must not claim to show the unpublished edit.

**Disproof.** “That detail is not shown”, a jump to another page or another wave, a target under the window, or a dead tap when the sentence is in plain sight.

### 2. A formation name suppresses a height it never named — Both

**Set up and act.** Enter `FL100-250 IN TIME 0900` with VL and RU. Rename RU to FL, without editing the sentence. Repeat with RU called FT and `500-1000FT IN TIME 0900`. Then use `FL 530 IN TIME` and `1200 FT IN TIME` as genuinely bounded name controls. Rename back, cancel and reinstate the named formation, and put the same name in another wave.

**EXPECTED — D500, D4315, design §3.** A bounded name wins. Joined `FL100` and `1000FT` do not name those formations under the whole-name rule. The joined examples should still give 09:00, pending clarification of that boundary. A genuine `FL 530` refers to FL at 05:30. The known colon exception for `1200 FT` is allowed.

**Disproof.** Merely naming a formation changes the joined example to 02:50 or 05:00, creates a spurious diagnostic, affects another wave, or changes the source of the next generated clock.

### 3. Two protected things share a number — Both

**Set up and act.** Enter separately:

- `121.500/1000 FT IN TIME 0900`
- `121.500 / 1000 FT IN TIME 0900`
- `FL 240.500 IN TIME 0900`
- `FL 240:0900`
- `FL 240: 0900`
- `FL 20:30`

Compare the drawing, saved spelling, earliest-clock fill and work start.

**EXPECTED — design §§2–4, RECORD the overlapping readings.** A complete radio frequency or marked height should not leave a fragment to become 01:21, 05:00 or 02:40. The spaced examples give a comparison. `FL 20:30` is a genuine clock. Record the intended division of the ambiguous joined examples before accepting either interpretation.

**Disproof.** An intact frequency or height on reopening produces a fragmentary time in the crew or earnings calculation, or adding a harmless space changes which number is protected.

### 4. The second press copies a different clock, or loses one — Both

**Set up and act.** Start with `500 FT`, press + In-time and remove the generated line. Replace it with `VL FL 240 IN TIME 0900` and repeat. Give VL an R of 08:00 and repeat. Then enter `1030 IN TIME` followed by `VL 500 FT IN TIME 0830`, reverse their order, and repeat. Finally clear both take-offs while preserving the single `0900 IN TIME` line.

**EXPECTED — D510, D600, D1031.** Height alone gives 11:00. The single 09:00 instruction gives 09:00 even with an earlier R. **RECORD** whether multiple existing lines mean first visible or earliest applicable, and whether an existing clock is copied without a take-off. The current reading appears to require a usable take-off and choose the earliest resolved instruction.

**Disproof.** A height or R supplies the fill, a single applicable clock is lost, or one editing surface generates a different answer from the other.

### 5. Change a flying wave into standby with its sentence still attached — Both

**Set up and act.** On the Board create `500 FT IN TIME 0900` on a staffed flying wave. Change its title to SC and then, in a separate run, AVALON or BB wherever offered. Compare a freshly created standalone of the same type. Test blank B/R, B 12:00, R 11:30, both cleared, and a row marked as flying. Change back to a normal wave.

**EXPECTED — D1041, D1044, D1045, D2064 and the standby contract.** The written shift and its own B/R govern standby. No height starts work. **RECORD** whether retained flying instructions should be editable or visible in this converted state. Compare actual crew rest with actual OIL.

**Disproof.** A hidden or retained old line starts standby at 05:00 or 09:00 contrary to the shift’s rules, the written shift earns one period while rest sees an unrelated report, or returning to flying silently damages the sentence.

### 6. A next-week peek gives the wrong OIL explanation — Desktop, plus Phone if offered

**Set up and act.** Set debrief to zero. In next week make an eligible flight with take-off and landing both 12:00. Enter `500 FT IN TIME 1200`. Check the full day and peek from the preceding week. Replace with `500 FT`, repeat, and issue the two states in turn. Restore Logic afterwards.

**EXPECTED — D49, D1010, `fltMeasuresNothing` contract.** The first state measures zero work. The second has the 09:00 nominal start and three hours of work. Peek and full day must agree on the no-usable-time explanation for the same version, even though peek omits the sentence.

**Disproof.** Peek retains the opposite answer, 05:00 supplies work, or clicking through changes the result without an edit.

### 7. Two different lists make the same history sentence — Both

**Set up and act.** Publish one line `500 FT, FL 240 IN TIME 0900`. Replace it with two lines `500 FT` and `FL 240 IN TIME 0900`. Inspect pending, changes by item and person, edit history and Undo. Restore one line. Repeat in reverse.

**EXPECTED — D99, D109 and ordered-list comparison.** One changed wave entry while the lists differ, none when put back. History must allow the real change to be understood. **RECORD** exact wording where a comma makes the flat before/after descriptions identical.

**Disproof.** A genuine split is missing from To go out, history says nothing changed, a blank description cannot be followed, or restoring the original leaves a pending change.

### 8. Actual credit crosses the half/full boundary by one minute — Both

**Set up and act.** On the eligible day give a crew member only this flight. Use `500 FT`, `500 FT IN TIME 1101`, `500 FT IN TIME 1100`, `500 FT IN TIME 1059`, then `FL 240 IN TIME 0900`. Inspect OIL Earn, sign, publish, and amend. Inspect that person’s Leave War cell and worked periods after each issue.

**EXPECTED — D506, D592.** Respectively 360, 359, 360, 361 and 480 minutes. Half, half, half, full and full. Changing 11:01 to 11:00 must still move the actual start even though the amount stays half.

**Disproof.** A 05:00 or 02:40 start, an incorrect threshold, a correct board figure with a different saved credit, duplicate credit, or an old occupied period surviving the amendment.

### 9. Rest crosses the week boundary, including a proposed placement — Both

**Set up and act.** Give the person a real Sunday duty ending 21:00. On Monday use `VL 500 FT IN TIME 0900`, then `VL 500 FT IN TIME 0859`, then `VL 500 FT`. Try placing the person before editing and after editing. Repeat by adding Sunday’s duty after Monday is staffed. Inspect both weeks and the warning explanation.

**EXPECTED — D4315, existing 720-minute rest rule.** 09:00 is exactly clear. 08:59 is one minute short. With only the height, the blank-brief fallback is 11:40. Candidate, placement, existing seat and adjacent-week check must agree.

**Disproof.** A phantom 05:00 breach, a missed one-minute breach, a stale warning after reversal or a discrepancy between proposed and actual placement.

### 10. SANS changes its answer at the reporting minute — Both

**Set up and act.** Give the person a custom Fly availability of 09:00–15:30 through Inputs. Try the front and rear seats with `A100-250 IN TIME 0900`, `A100-250 IN TIME 0859`, then `A100-250`. Repeat changing the sentence with the person already seated. Check all-day available and no applicable filing controls.

**EXPECTED — existing SANS flight-window contract.** The first fits, the second is early and the third uses 13:00–15:30. An entered late instruction must not erase a required earlier step where the existing rule retains it. Compare the candidate reason with the seated warning.

**Disproof.** A hidden 02:50 excludes the person, a one-minute failure is missed, only the front seat refreshes, or availability changes when the exact sentence is simply reopened.

### 11. The long day and Insights disagree about the person’s hours — Both

**Set up and act.** Use a person with only the flight and the 17:00 finish. Enter `500 FT IN TIME 0500`, `500 FT IN TIME 0459`, `500 FT`, and `500 FT IN TIME 0900`. Compare the long-day explanation and Insights before publication, after publication, during a pending amendment and after issue.

**EXPECTED — D4315, D478 and existing 720-minute long-day rule.** At 05:00 the span is exactly twelve hours, at 04:59 it exceeds twelve. The height-only state has no 05:00 instruction. The 09:00 state has eight hours of flight-related work on the stated work basis. Insights follows the applicable issued data.

**Disproof.** Twelve hours trips an exceeding-only check, the height itself starts the day, or a pending draft silently rewrites the issued hours.

### 12. A formation’s own instruction replaces the whole wave — Both

**Set up and act.** Enter four separate lines:

`0600 IN TIME`  
`VL FL 240`  
`vl RALLY 0700 A100-250`  
`VL 500 FT 0800 BRIEF 0500`

Reverse them. Delete the 07:00 instruction, then the 08:00 instruction. Try `VL/RU 500 FT IN TIME 0830`, `XVL 500 FT IN TIME 0830` and a crew name that is not a callsign.

**EXPECTED — D500, D501, D505, D1995, D2017.** VL initially reports at 07:00, RU at 06:00. VL goes to 08:00, then 06:00. The first genuine clock in the 08:00 line counts. `RALLY` in prose is an in-time. Only bounded formation names restrict scope. A height-only named line cannot displace a real whole-wave instruction.

**Disproof.** Changing visual order changes the earliest answer, the second clock wins, VL loses its fallback, or a partial name changes RU’s day.

### 13. Previous evening, mixed take-offs and instantly refreshed headers — Both

**Set up and act.** Give VL take-off 01:00 and RU 23:00. Enter `FL 240 IN TIME 2230`. Compare both crews. Change VL’s take-off to 22:30 using Tab, then back, cancel and reinstate VL, and try `VL A100-250 IN TIME 2230`. Inspect the issued version too.

**EXPECTED — D503, D947, D949.** 22:30 is the preceding evening for 01:00 and the same day for 23:00. Equality is same-day. The week indicates the applicable previous-day clock. The Board shows only `(prev day)` in its header, with the actual time in the sentence. No second previous day is invented.

**Disproof.** Both formations acquire the same date incorrectly, a height becomes the earlier instruction, the header waits for a reload, a routine reporting clock appears on the Board header, or prior-evening work is credited twice.

### 14. Free crew changes bands when a sentence loses its clock — Both

**Set up and act.** Create an earlier wave and the 14:00 wave. Give an otherwise unassigned person a duty 08:00–08:30. On the second wave alternate `500 FT IN TIME 0900`, `500 FT IN TIME 0800` and `500 FT`. Open the strip and expanded list. Try a preceding-evening wave, two equal boundaries and a cancelled formation.

**EXPECTED — `waveInTime`, `waveWindows` and the current availability contract.** The second boundary moves between 09:00, 08:00 and 14:00. The person’s overlap moves with it. The first band starts at the beginning of the day. No negative or fictitious prior-day band is presented as free time.

**Disproof.** The strip uses 05:00, the expanded list disagrees, an empty prior band claims free crew, or the unchanged person is still coloured for the previous boundary.

### 15. The ordinary add, edit, remove, publish, amend and put-back round — Both

**Set up and act.** On the week press + In-time and replace the generated words with `500 FT`. Enter, revisit twice and leave. Add `FL 240`, edit to `A100-250`, remove by ✕, then add and clear another line. Publish `500 FT`. On the Board replace it with `VL 500 FT IN TIME 0900`, put it back, redo the edit, issue the amendment, then amend back to `500 FT`.

**EXPECTED — D4315, D99, D2977.** Generated text initially has the correct 11:00 lead. Each real edit saves once. A visit alone creates no change. Put-back clears the pending count before issue. Restoring a previously amended line through another issue retains both issued versions.

**Disproof.** An altitude acquires a colon, a visit creates a pending change, the wrong line disappears, an amendment changes its predecessor, or reload shows different text from the last committed operation.

### 16. Bad input, provisional red note and corrected line number — Both

**Set up and act.** In a wave with several formations try:

`500 FT` · `500FT` · `VL 500 FT IN TIME` · `FL240 WEST IN TIME` · `IN-TIME A100-250` · `500 FT 25:90` · `500 FT 0800IN` · `FL 240 8.00` · `8h00` · `2590 A200`

Correct with `VL 500 FT IN TIME 0900`. Repeat with Escape, no take-off, no formation left, and all formations cancelled. Drag the malformed line from second to first and hide/restore its warning.

**EXPECTED — design §2(4), D1648, D469–D472.** Heights alone are quiet. An explicit IN TIME with only a height formerly read as a clock gets the numbered explanation. `FL240` alone supplied no old clock. Real malformed attempts still get the warning. Identical inline sentences appear once. Escape restores the earlier diagnostic. Empty and cancelled states follow their respective existing rules.

**Disproof.** A quiet height acquires a warning, a lost attempted clock goes silent, a stale note survives correction, a warning lands on the former line number, or the hidden warning suppresses a different new fault.

### 17. A reporting fault must still allow issue — Both

**Set up and act.** Type `VL 500 FT IN TIME 1000`, give VL an R of 09:00 and B of 11:00. Then try R 12:00, B 11:00. Test equality and a blank B. Follow each warning. Complete all other requirements and publish with a genuine reporting-order fault. Separately omit required take-off or landing and retry.

**EXPECTED — D506, D509, D1032, D2852, D2862.** The earlier R governs work. A late typed instruction against R identifies both relevant places. R later than B points to the rally box. Equality is not a reversal. Reporting trouble alone permits issue. Independent missing required flight information still prevents it.

**Disproof.** A height masks the ordering fault, the wrong box is blamed, the only fault blocks publication, or removing a required flight time is wrongly accepted.

### 18. Sort, manual drag and movement of the whole wave — Both

**Set up and act.** In this initial order enter:

`500 FT`  
`VL 500 FT IN TIME 0900`  
`FL 240 IN TIME 2230`  
`0800 A100-250`  
`0800 121.500`  
`A100-250`

Run Auto sort, undo, then Sort all. Repeat with no take-off, a cancelled target and a second wave. Manually move a line, try an invalid cross-wave drop, move the whole wave, then delete a preceding wave.

**EXPECTED — D594, D503.** With 14:00 take-offs, order is 22:30 preceding evening, both 08:00 lines in their existing order, 09:00, then the two height-only lines in their existing order. A second sort changes nothing. Whole-wave order follows its own flight rules. Marks and history remain attached to the right wave.

**Disproof.** 05:00, 02:40 or 02:50 becomes a sort key, equal lines swap unexpectedly, an invalid drop duplicates text, or a later jump targets the neighbouring wave.

### 19. Last keystroke, adjacent delete and a drag before the screen settles — Both

**Set up and act.** Create `500 FT`, `FL 240`, `A100-250`. Clear the first and immediately tap the second line’s ✕. Repeat by immediately grabbing the third line’s grip. Change `500 FT` to `500 FT IN TIME 0900` and immediately press + In-time, tap the next editable box, Tab forward/back or start a drag. Try a short drag, curl, fast flick and release outside the permitted target.

**EXPECTED — editing and move contracts.** Commit the intended old box once, then obey the selected operation on its intended surviving line. The new fill uses the committed time. The grip, ✕ and text remain separately usable after reflow.

**Disproof.** A shifted numeric position deletes or moves a neighbour, the final digits vanish, an uncommitted value supplies the generated line, or a touch lands in the wrong control.

### 20. Amendment marks on duplicate lines, deletion and two issued amendments — Both

**Set up and act.** Publish `500 FT`, `500 FT`, `A100-250`. Change one duplicate to `FL 240` and issue AL1. Change the other to `VL 500 FT IN TIME 0900` and issue AL2. Inspect original, AL1 and AL2 on week and Board. Separately try only a reorder, only a deletion and removal of the last line.

**EXPECTED — D2977, D2618, D3062 and `itMarks` comparison.** Only the genuinely changed occurrence gets the new underline. Earlier marks retain their amendment where applicable. Underlines stop under words, excluding grip, ✕ and warning. Pure reorder/deletion uses the existing surviving-line treatment. There is nothing to underline after the final removal, but its pending removal remains intelligible.

**Disproof.** Both duplicates acquire one edit’s mark, AL1 disappears merely because AL2 touched its neighbour, an unchanged sibling is newly marked on an ordinary edit, or a removed line still appears after reload.

### 21. Alternative plan, template, preview and issued-version replacement — Both

**Set up and act.** Create a staffed wave with `VL 500 FT IN TIME 0900`. Duplicate into an alternative plan and change that copy to `FL 240`. Preview each from View-only and Board, switch active plan and reopen. Save a day template and apply to another eligible day. Create a fresh wave from its own template. Publish, amend, then use **Load onto working copy** and **Keep editing** in separate passes.

**EXPECTED — D96 and the plan/version contracts.** Each plan retains its own words. A day copy preserves its intended reporting sentences without carrying crew and cancellation state that should be stripped. No cross-plan mutation, no stale marks, no silent overwrite of an issued day. A fresh wave has no unrelated inherited line.

**Disproof.** An edit leaks into the other plan, a preview changes the live day, a template introduces a clock or loses a height, or the loaded version’s crew and calculation belong to different versions.

### 22. OIL inclusion, another event and frozen Logic settings — Both

**Set up and act.** On the qualifying day use `500 FT`. Give the same person an additional qualifying 07:00–07:30 event. Inspect each event and the whole-day figure. Toggle individual, event and blanket eligibility where available, including a qualifying ALL AVAIL event in a separate run. Sign and issue. Change report lead from 180 to 210. Compare that issue, the draft and a genuine `500 FT IN TIME 0900` control. Reissue and inspect Leave War, including a conflicting bid if offered.

**EXPECTED — D592, D1991, D2005, D2013, D2044.** The issued result uses its retained rules where required. The flight-only nominal start moves from 11:00 to 10:30 under the new setting. A genuine 09:00 stays 09:00. Multiple events count by the existing day-work rules, with the appropriate periods preserved. Eligibility changes never alter the sentence.

**Disproof.** A changed setting silently rewrites a frozen issue, another event displays a different person-day amount, an excluded event creates credit, a placeholder acquires a personal credit, or a corrected issue leaves an obsolete bid conflict.

### 23. Grammar edges, exact spelling and generated words — Both

**Set up and act.** Enter the paired cases in §3 below individually. For ambiguous cases append ` IN TIME 0900`, then put `0900 ` first. Include `Vl  500 fT / FL 240 — A100-250 <WX> & 121.500 IN TIME 0900`. Paste as well as type. Set Logic’s In-time words to `FL 240 / A100-250 / 121.500`, create a wave without a take-off, press + In-time, add a take-off and press again. Restore the setting.

**EXPECTED — D4315 and design §§2–4.** Preserve case, internal spacing and punctuation of the protected text, draw markup-like text literally, rewrite genuine clocks only and never invent a clock from the default words. A line generated without a take-off should not retroactively rewrite itself when a take-off is added.

**Disproof.** A second visit changes the first visit’s result, the drawing and saved sentence differ, a later clock consumes part of the height, or generated words supply a spurious reporting time.

### 24. Last press after changing page, week, plan or person — Both

**Set up and act.** On week A enter `VL 500 FT IN TIME 0900` and immediately change page or week. On week B use `RU FL 240 IN TIME 1030` at the same visible position. Repeat with another active plan. Arm a Sort all or issued-version replacement confirmation, change context, then try the remaining Enter or confirmation. Sign out, enter as a member, then a different admin. Try Undo and Redo after each permitted switch.

**EXPECTED — D148, D785 and the save/confirmation contracts.** The committed A edit belongs only to A. A stale confirmation cannot apply to B, another plan or another person. A member cannot write. A different admin cannot undo the former admin’s work. Reopen both days and verify their saved sentences, report times and change authors.

**Disproof.** The final press writes to the newly selected day, an old confirmation remains effective against a different target, the member sees a live editing gesture, or Undo reaches through the account boundary.

### 25. The actual audience, physical layout and outputs — Both

**Set up and act.** Use the long line from scenario 23 and a second `VL 500 FT IN TIME` producing a warning. Add several waves before it. Publish, make a pending amendment, inspect as member and admin, open and close changes/history/warnings from every offered entrance, then print through the actual print dialogue and export CSV.

**EXPECTED — D947, D949, D2977 and the existing output layouts.** The protected words remain readable at both widths. Read-only faces have no live editing affordance. The Board’s grip and ✕ remain usable on the editable face. The PDF and CSV retain their current formation columns and correct version selection. Neither should manufacture an In-time column or substitute a height into a formation clock.

**Disproof.** A clipped height, underline through the controls, inaccessible last line, target hidden by pinned furniture, a write from a preview, a stale print face, or 05:00 appearing in an unrelated exported clock.

### Walk discipline from the past misses

Apply these across the ranked cases, particularly 1, 15 and 18–25.

| §7.11 lessons | What the walker must capture |
|---|---|
| 1, 14, 25, 32, 33 | The actual object, name, state, audience and competing reading. Create all examples with real controls. Include keyboard and touch routes. |
| 2, 20, 26 | Slow drag, fast flick, curl back, release under the finger and second action before settling. |
| 3, 5, 9, 10, 22, 23, 23b, 27, 28, 30 | First visible frame without preparatory scrolling, first response within roughly 100 ms where capture permits, and settled frame. Check letters, adjacent boxes, actual tap target, alignment, opaque pinned areas and hidden changes after idle WebKit. |
| 4, 12, 19 | Every opener and closer, a second overlay, and a tap behind each. Confirm what may remain interactive and where focus returns. |
| 6, 7, 13, 15, 21, 24, 31 | Native phone scrolling, keyboard up/down, bounce, toolbar movement, pinch at top and halfway, desktop 125% zoom, inner wheel and page wheel, neighbouring heights and access to the final row. |
| 16, 17 | Retype a warning-producing line, reverse each toggle and verify that the explanation disappears for the right reason. |
| 18 | The actual Chromium and WebKit print paths where available, including the last page. |
| 8, 11, 29 | No new approved drawing is proposed. Where the walk enters Leave War, also verify the relevant year edge and wide view. Exercise reopening across Today’s date change if that date or unit selector remains live during the walk. |

## 3. Readings to question

D4315 settles that an altitude carrying FT, FL or A stays an altitude. It also rules out treating a bare number as an altitude. It does not individually settle all the boundaries below.

The following are exact inputs for scenario 23. **RECORD** means obtain the observed result and retain the competing reading. A result matching the host’s grammar is not, by itself, proof that the owner chose that grammar.

| Question | One side | Other side | Host’s current reading |
|---|---|---|---|
| Can four digits with an initial zero be feet? | `900 FT` | `0900 FT` | Height versus 09:00 |
| Can a plausible four-digit clock be feet? | `1200 FT` | `1200H FT` | Height versus time |
| How many digits make a level? | `FL 60`, `FL 600` | `FL 6`, `FL 601`, `FL 0900` | Two or three figures, up to 600 |
| Must A touch the digits? | `A200` | `A 200` | Height versus 02:00 |
| Does the trailing letter override a level? | `FL 240` | `FL 240H`, `FL 240 L` | Height versus 02:40 |
| Must the range climb? | `500-1000 FT` | `1000-500 FT` | Whole range versus first number being a time |
| Does rounding decide whether a range begins with a time? | `900-1500 FT`, `950-1500 FT` | `930-1500 FT`, `1030-1500 FT` | Rounded start protected, other starts read as times |
| Does spacing change the meaning of a four-digit start? | `1000-1500 FT` | `1000 - 1500 FT` | Whole range versus 10:00 |
| Is the three-digit version treated the same? | `900 - 1500 FT` | `0900-1500 FT` | Height versus 09:00 |
| Which joiners count? | `500/1000 FT`, `500 TO 1000 FT`, `500 – 1000 FT`, `500—1000 FT` | `500 / 1000 FT`, `BETWEEN 500 AND 1000 FT` | Tight slash, TO and dashes accepted. Other forms retain earlier reading |
| How precise may the second level be? | `FL100-255`, `A22/250` | `FL100-254`, `A330 - 1745`, `FL240-930` | Rounded level end versus a possible separate time |
| Are feet with commas and mixed case exact text? | `1,500 FT`, `1,500–2,000 ft` | `1,500 FEET`, `500 FEET` | FT spelling alone gets protection |
| Do frequencies come under this ruling at all? | `100.0`, `121.500`, `399.999` | `99.500`, `400.500`, `121.5000`, `900.2 SHIPS` | Only 100–399 with one to three decimal figures protected. **RECORD** owner intent |
| What happens after punctuation? | `IN TIME:500 FT` | `0900:500 FT`, `FL 240:0900` | The digit-colon exception and level boundary need the paired walk |
| Does any occurrence of a callsign win? | `FL 530 IN TIME`, `1200 FT IN TIME` | `FL100-250 IN TIME 0900`, `500-1000FT IN TIME 0900` | Bounded names should win. **RECORD** what glued letters mean |
| Do two protections overlap? | `121.500 / 1000 FT IN TIME 0900` | `121.500/1000 FT IN TIME 0900` | **RECORD** which complete words survive and whether a number fragment escapes |
| What earns a missing-clock explanation? | `500 FT IN TIME`, `IN-TIME A100-250` | `500 FT`, `500FT IN TIME`, `FL240 IN TIME` | Explicit in-time plus a formerly recognised clock, rather than every height |
| What is exact preservation? | `500 fT`, `FL  240`, `A100–250` | Leading/trailing spaces, pasted non-breaking spaces and a pasted line break | Internal spelling should survive. Existing editor trims outer whitespace. **RECORD** treatment of pasted formatting |
| What happens to an unmarked number? | `500`, `100 rounds`, `BLOCK 150-200` | `500 FT`, `FL 240`, `A100-250` | Earlier clock reading for the unmarked examples. D4315 does not make them heights |
| Which clock does another added line copy? | One actual line `0900 IN TIME` | `1030 IN TIME` followed by `VL 0830 IN TIME`, or no remaining take-off | D600 settles the single-line example. **RECORD** the other two cases |

The most consequential unresolved interpretation is the callsign boundary. The next is protecting a whole height or frequency when another protected expression overlaps it. Both can affect a newly assigned person’s working day without an obvious mistake in the displayed sentence.

## 4. Explicit negatives

I checked the following in the reading copy and found the indicated provision in place.

- **The ordinary saving path and the independent leading-number drawing both consult the height exclusion.** A fix confined to saving would have left the second-visit failure exposed.
- **The formation reader, report ordering and line sort share the reporting interpretation.** I found no separate ordinary bare-number scan in the flight OIL path that needs to recognise heights independently.
- **A height-only formation instruction does not qualify as a real timed override.** Genuine named instructions retain priority over whole-wave instructions.
- **The Board has its own previous-day indicator.** It does not need a restored routine reporting clock in its header.
- **An actual rally remains a separate box.** The added-line fill deliberately excludes that box.
- **The editable week and Board use the same sentence drawing.** The grip is deliberately Board-only. Frozen drawings omit editing controls.
- **The amendment comparison accounts for repeated identical sentences one occurrence at a time.** It also has a route back through earlier issued marks.
- **The day comparison retains an ordered list.** The flattened edit-history wording is the separate concern in scenario 7.
- **The peek, schedule print and CSV do not directly reproduce this sentence.** The peek still has a calculation worth checking.
- **There is no requirement for a separate bell entry for every In-time edit.** Relevant consequential notifications and the changes record remain in scope.
- **The known retained cases are not findings.** That includes leaving `500` before adding FT, `500 FEET`, the compact `1000-1500 FT` ambiguity, the recognised FT name’s missing drawn colon, and the already filed Logic-words issue.
- **No legacy-only harm is included.** Every proposed failure can be pursued using newly entered schedules, people’s placements or newly issued versions.

**Rulings:** None made in this session. The questions above distinguish the host’s readings from the owner’s existing decisions.

**Not checked:** No build, application run, automated test, live persistence, physical-phone gesture, print output or actual credit was performed. No file changed, no test expectation reversed, and no test-change flag was introduced. The live guard trial count and precise export revision were unavailable in this reading copy.
