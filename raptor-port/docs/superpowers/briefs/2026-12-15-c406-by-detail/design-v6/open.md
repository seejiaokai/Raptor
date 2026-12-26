# What is still yours to decide — "pending" and "new", after round 14

> v6 of this file. v5's two questions (O1, O2), the two the corrected page added (O3, O4) and all fourteen smaller
> points (T1–T14) are answered by your round-14 answer — "all as recommended", 20 Dec 26 — and have left this page;
> the design's last section (§18) lists each with its answer, and the seven drawings are approved. Written 20 Dec 26
> by a fresh Fable helper for chat 495.
>
> **Mended the same day, after the two blind reads of design v6** (a fresh Opus, O1–O12; GPT-6.3 Astra, A1–A10), by
> a second fresh Fable helper. Changed lines are marked **[v6 fix]**. Q1 and Q2 were answered while it was mended
> and have left this page as questions; `design.md` §19 lists every finding and where it went.
>
> **The mend was then checked by a fresh Astra** (seven findings, all accepted by the host). The comparison was not
> patched again: four known faults wait for one fresh rethink after the speed trial (the host's row 27), and the
> plan was made smaller and split at the trial. Changed lines are marked **[v6 recheck]**. Nothing new is asked of
> him by it.

## Yours to decide

**Q3 (the host's row 23) is answered: A, as designed (D4307, 20 Dec 26).** The question was: Hex moves Ranger's Tuesday meeting to Thursday and
changes nothing else. Before you look, you move it on to Friday yourself. Tuesday shows "1 new": the meeting left it. Does
Friday show "1 new" too? **A (his answer, and as designed): no** — you put it on Friday yourself, and Tuesday already tells you
Hex moved it. **B: yes** — as D4147 says today. Either way, if Hex also added a remark, Friday shows "1 new" for it. Nothing
waits on it until build step 3.

**[v6 fix — replaces "One, put to him … and not answered yet — Q1"] Q1 and Q2 are answered.** Your answer of 20
Dec 26 to chat 495 — "Yes as recommended" — settled both questions (your words:
`raptor-port/docs/superpowers/briefs/2026-12-20-draft-count-q1-q2-answers.md`):

- **Q1 — A (D4299).** Monday 13 July went out; Hex then made three changes that never went out. In mid-August
  Saber opens that Monday: it still says "3 pending" — the crew's copy is the old version — with no gold dot, and
  tapping it opens "To go out". Only "new" stops two weeks after the week ends. (Design §8, §14.)
- **Q2 — A (D4306).** Monday is out showing Ranger as CAT C and you marked it seen. Hex takes Monday back,
  upgrades Ranger to CAT B and puts Monday out again: Monday shows "1 new" for Ranger's CAT. While Monday is a draft
  nothing is new for the CAT. A day that had never gone out with him on it shows nothing for a change made
  beforehand. (Design §4.3. This was row 15 of the host's table, which the two readers split on.)

**One thing would come to you only if the speed test fails.** The fallback way of counting "new" — from the change
history — cannot be made right from the history lines alone; both readers found that. To work, it would have to
look at the published version (who is on it, and when it went out) and keep one small record each time you press
"Mark N as seen". You ruled earlier that this way should read the history alone and save nothing extra (for the
host: D4073, as restated in D4297). So
before the fallback is built you would be asked: *the speed test failed; may the fallback read the published
version and keep a record of each press? Example: Ranger is not on amendment 1 when Hex changes his CAT; Hex
withdraws amendment 1, and the Original — which does list Ranger — is out again. Without reading the published
versions the app cannot tell that Ranger's CAT is not a change on that day, and would show "1 new" wrongly.*
Recommended then: yes. Nothing to answer now.

Still to come to you, as before: the database test's result for speed — the time to save a change and to open a
week, with and without. It now runs first in the database test's first round and has no date. If either gets
slower you are told first, and dropping "new" stays your call.

---

## For the host — contradictions and unchecked points still live, with their rulings

Not for his page (D2164). Each is designed one way in `design.md` and named here, never picked silently. Row 4 is
v5's, kept word for word (where it cites D4200 the rule now stands as D4292); rows 4h and 5 stood beside it for the
blind readers and are now answered. v5's
rows 1–3, 6–11a and 13 are answered by D4290–D4293 and have left; row 12 is cut to what is still a reading.

**[v6 fix] After the blind reads:** rows 4h, 5, 14 and 15 are answered and have left the table — what each came to
is under "Answered by the blind reads", below it. Rows 4 and 17 are decided (his yes, if Branch H is ever built).
Rows 23–26 are new, from the mend.

| # | What pulls apart | Where designed | To him as |
|---|---|---|---|
| 4 | **D4200 on branch H against D4073's "read history alone … never save extra details".** "The issue you last marked seen" cannot be read from history lines: in D4200's own example Hex edits and THEN issues AL1, so the line Saber marks is older than the publish line, and a publish line is never NEW and never marked (**checked:** `state/changes.ts markSeen` marks only lines that are new to the person). Branch H therefore saves, in the person's own row, the position each day's list was drawn from at the last press. One small field, written only by its owner through `changes.seen` — but it is saved data on a branch ruled to save none. | §9 item 14 | **[v6 fix — decided by the host, 20 Dec 26]** his: Branch H as it stands reads more than D4073's "history alone", so his yes is needed before it is built — asked only if the speed trial fails (the question is under "Yours to decide"; the faults in design §9, "Known faults") |
| 12 | **D4204's four questions and the Scheduler tick.** T9 settled the rename, the roster addition and the deletion (D4293), and the qualification columns the checks read are now checked in the code: CAT, seat, the ground-crew flag, SANS, and the ticks DAAR, NAAR, SC DAY, SC NIGHT (`engine/validate.ts`, `engine/people.ts aarOK`, `aarInstrOK`, `scQualOK`). One tick is left to a reading: **Scheduler** decides who may sign SKED CK, PLANNED BY and APPROVED BY (`people.ts isScheduler`). D4204's fourth question is "does it change which version is out or signed?" — the tick changes who MAY sign, nothing that is signed. Designed: "Everything" only, with Management, NVG, IMC and TF. | `design.md` §15 | not put to him — a reading; a reader should challenge it |
| 16 | **T2 ("add the days") read against D4149 (one input across several days counts once for the week).** T2 is about a person's printed change: Ranger's CAT on three published days is 3 on Edit Schedule's clock (D4293, D4205 "each issued day stands alone"). An input — a leave, a meeting — that covers several days is still compared once as an item and counts once for the week (design §3.4 property 6, D4149). The two sit side by side: a person's printed marks are counted per day, an input per item. | §4.3, §3.4 property 6 | not asked — kept as the agent's reading, as D4293's own row records it. **[v6 fix]** Both blind readers found the two compatible |
| 17 | **D4291 on branch H against D4073's "read history alone … never save extra details".** Nothing new is saved for O2 on branch H. But its tests 3 and 4 read the issued version — who it lists, whether he is named or only in a crowd, and when it went out — to decide whether a Quals or posting line counts on a day. "Pending" reads the same things today (`publish.ts peopleAttrsNow`), and v5's rule already read "the issued version lists R". | §4.3 (branch H), §9 item 12 | **[v6 fix]** his, with row 4 — one yes covers both. Astra's finding 1: even reading the issued version, the lines cannot say who was printed when a change was made |
| 18 | **D4293 T7 against D4204 ("adds no record of … general Logic settings").** T7 saves who last changed the brief setting and when. Designed as "who last", for the brief setting and the values OIL reads only, inside the squadron's one `rules` record — not a history, and no line is written for a Logic change. D4293's own row says D4204 "still adds no general history of Logic settings". **[v6 fix: O4]** "No line is written for a Logic change" no longer holds for an OIL value: each change of one now leaves an entry on each day whose earnings or boxes it moves, and the `rules` record keeps the changes still owed to weeks nobody had open — because D4191 and D4298 R31 require "both edits" and "two entries", which one "who last" cannot give. Still OIL values only, each as a day's own OIL entry; the brief setting and every other Logic value keep "who last" or nothing. **[v6 recheck: 2, 6]** Only "who last" is built before the speed trial's result; the entries and the list of owed changes are built after the switch (step 6a part 2), each worked out against the day as it stood when the setting changed. | §6, §4.3 | not put to him — as ruled (D4191, D4298 R29–R32 against D4204); the host may want to confirm it reads D4204 the same way |
| 19 | **v5 and the project guide say OIL keeps "three values"; the code reads four** (`engine/oil.ts oilRuleValsNow`: `reportLead`, `debrief`, `oilFullMin`, `fltLen`). The design's record holds whatever that function returns, so nothing turns on it here. | §5.1 record 3, §6 | not his — the host may want the guide's line checked |
| 20 | **D4290 gives one day two doors that open different lists.** Monday reads "12 pending" with nothing new: its own count opens "To go out"; History in the Scheduler Board's bar, for the same day, opens "All changes". Both are the ruling's words ("History in the Scheduler Board's bar does the same for the day" as the top clock). Named so a walker does not file it as a fault. | §14 | not put to him — as ruled; he was told the Board's button looks the same either way |
| 21 | **D4295's row names `design-v5/build-plan.md` as the home of the approved look; the plan is now `design-v6/build-plan.md`.** A records fix outside this folder — the host's. The scheduler page's "design v5 to take it" on D4290, D4291, D4292 and D4294 likewise. | — | — |
| 22 | **The door rule before the new count is live.** The build plan puts the door rule (step 5a part 1) before the speed trial's result, answering "is anything new to you here" from today's count. Until the new count is live a door can therefore open "New to you" for something the new count would not call new (a document, the LATE mark — D4195). No ruling is broken (D4207's joint switch is about the two numbers), but whether it goes live early is the host's call with him at "merge live". **[v6 recheck: 6 — replaces the mend's "no NUMBER moves early: the three places … are closed"]** The mend's three exemptions did not hold and are gone. The rule is now: no "N pending" and no "N new" a person can see changes before the switch — and what leaked was moved after the result (the OIL entries and notice; the calendar notes' history). **One number does change early, by his own ruling:** from step 7 the "All changes" tab's total counts the view shown (D4293 T8, on the approved drawing DR2), so on Edit Schedule and the Board it reads fewer than today. He should be told that when the early steps are put to him for "merge live". | `build-plan.md`, the rules for every step and the order of work | host's call |
| 23 | **[v6 fix: A8] D4147 and D4298 R34 beside D4163 ("your own edit settles the box") — one variant does not fit, and one reading of R17.** Built: the days an input is on are boxes of their own. *With a remark* — Hex adds "Room 2" and moves Ranger's meeting Tuesday → Thursday, Saber moves it on to Friday before looking — Tuesday "1 new" and Friday "1 new", as R34 says. *With no remark,* Friday reads nothing: she put the meeting on Friday herself and nothing on it differs from what she knows (D4163); Tuesday still reads 1. D4147's words are "leaves Hex's move counting on Tuesday and Friday". To make Friday count, her own move would have to be treated as unknown to her — and then, if Hex took the meeting off Friday again, Friday would show her nothing, against D4297 ("the day differs from how she left it"). The two cannot both hold under comparison. *R17:* Hex moves a Tuesday meeting she had marked seen to Thursday and deletes it, and she missed both — built as Thursday 1 (the deletion, "the last day it covered") AND Tuesday 1 (gone from the day she knew it on); R17's words name only the last day. One test each, named so, easy to flip. | `design.md` §3.1, §3.2, §3.3 | **answered: A, D4307 (20 Dec 26).** The question was: *Hex moves Ranger's Tuesday meeting to Thursday and changes nothing else. Before you look, you move it on to Friday yourself. Tuesday shows "1 new" — the meeting left it. Does Friday show "1 new" too? Recommended: no — you put it on Friday yourself; Tuesday already tells you Hex moved it.* |
| 24 | **[v6 recheck: 2 — replaces the mend's row "who 'someone' is", whose visitor exception is gone] The late OIL entry is written whoever opens the week — and how the app does that on the new platform is not known yet (D1551).** D4298 R29 and R30 say "when someone next opens it": the app now writes the entry when the week is next opened by anyone, whatever that person's rights, a visitor from another squadron with View only included. In today's build the app writes it itself, as it writes a posting's run. Once the database holds the history, a person with View only can write nothing, so the app needs a way to write that does not use the opener's rights (a flow on the server, or a table any signed-in person may add to and the gate checks). Whether a Power Apps code app on Dataverse can do it, and at what cost, was not looked up. | `design.md` §6, §12; `build-plan.md` step 6a part 2 | not put to him now — a platform point to find out before 6a part 2 is built; if it cannot be done, he is told and the choice is his (the notice waits for one of the squadron's own, or the IT side adds the flow) |
| 25 | **[v6 fix] Records the host owes for the two answers.** Q1 A and Q2 A are written in this folder as his rules "D4299" and "D4306"; their rows, their lines on the scheduler page (the "History alone" on D3501's mark and on the page's old-week line, which Q1 changes) and the restatement of D4198 and D4210 P4 where they are narrowed are the host's, outside this folder. | — | — |
| 26 | **[v6 fix: A2] A platform point to find out, not yet known (D1551).** Comparison now needs the database to number every save in the order it lands, for the whole store. Whether Dataverse gives that cheaply was not looked up in this pass; try N1 must show it. If it cannot, comparison is not safe and the gate fails. | `design.md` §3.2, `build-plan.md` step 0 | told to him with N1's result |
| 27 | **[v6 recheck: 1, 3, 4, 5] Four known faults in the comparison, left unmended on purpose.** The fresh Astra's check of the mend found four cases steps 3, 4 and 4b would still get wrong: a CAT change lost after an issue Saber put out herself (against D4306); a deletion that shows on its day and is missing from its week; a quiet week opened without reading someone else's change; the first save refused by the rule on who may write, and a SANS run said both to write and not to write a version. Two rounds of faults in the same machinery: the host's decision is not to patch a third time. **Once the trial passes, a fresh Fable looks at the comparison whole, these faults and the five additions of §19 included, for a simpler shape first; two blind reads follow; only then step 3.** Nothing built before the trial's result rests on any of it. | `design.md` §3, "Known faults — rethink before step 3"; `build-plan.md`, the line in front of step 3 and the gate's item 5 | not his — a build decision; he is told with the trial's result that a rethink and two reads come before the comparison is built |

### Answered by the blind reads — no longer open **[v6 fix]**

- **Row 4h** (the cheaper way to know "the issue you last marked seen" on Branch H — put the day's issue and
  withdrawal lines into the seen set): **it fails — both readers.** `markSeen` folds marked lines into `upto`; a
  publish line is never NEW, so never marked; stopping the fold at such lines fills every row with ids to the
  2,000-line limit, and passing them gives a false "1 new" for an amendment the person never pressed on. Keep a
  saved record of each press with the version that was out. Listed, unmended, in design §9, "Known faults", 7.
- **Row 5** (one stored `warn:<day>` entry, opened only when grouping): **stands — both readers.** Safe for
  signatures while the stored comparison is untouched. Neither found a live way to reach the fallback line "What
  this day shows · changed", and neither would call it unreachable; it stays as a defence. Their one finding
  beside it — warnings worded alike hiding one another — is fixed (design §4.3; O11, A6).
- **Row 14** (a day that shows more about a person keeps its dot, and its line names only the marks she has not
  been shown): **stands — both readers.** D4291 clears "the same listed change"; D4199 S8 shows only what is new;
  the count is the same either way. Its one test keeps its name.
- **Row 15** (a change made while the day was not out with that person): **his, as Q2 — answered A,
  D4306.** The fresh Opus found v6's rule too wide (a day she had marked, taken back, changed and put out again
  read nothing); Astra asked that the revival be put to him. Built as he answered (design §4.3).

**Between the rulings of round 14 themselves** this pass found nothing that pulls apart. The three places where one
changes an earlier answer are each said in the ruling's own row and were told to him: D4292 changes one line of
D4200 ("undoing a publish adds nothing") for a publish left withdrawn; D4293 T3 narrows D4210 P2's "once for the
wave" to once per list; D4291 leaves D4205's "each issued day stands alone" for the count and carries only the
marking across days.

**Checked in v6 and no longer open** (file and function in `design.md` at the section named):
- how SANS on a date is worked out — `engine/people.ts sansOnP`: by date, from the tick's first day, the ended
  stretches and a SANS posting saved ahead in the Leave War's store. The printed-marks record holds date runs, not a
  flag; two days can print different things about one man with no edit between them (§4.3);
- which qualification columns the schedule's checks read — row 12 above (§15);
- whether one save can reword and move a calendar note — no door does today (`ui/InputsCal.tsx` 1099, `ui/caldrag.ts`
  92: two saves); the line writer would date both lines the day reached, so T11 needs one small change (§16);
- who writes the brief setting and the OIL values — one `rules` record per squadron, values only, by the one command
  `settings.rules`, an admin of that squadron; no name, no time, no history line (§6);
- the three doors' code (`ui/interactions.ts` 1113, `ui/SchedBoard.tsx` 789, `ui/Shell.tsx` 457) and
  `ui/changesopen.ts` (§14);
- that a posting writes its own history line (`changelines.ts postoutLines`, `fld: 'posting'`) and no Quals line —
  v5's branch H rule would have missed every posting (§4.3);
- that "To go out" already lists a row per person under the day's one OIL entry (`ui/pendlist.ts` 562) (§6).

**[v6 fix] Checked in the mend, or by the two readers and confirmed by the host:**
- whose name the save carries when a posting runs on its date — the app's own (`leavewar/sync.ts runPoOutcomes` →
  `runLoadedPostings`, command `lw.postoutRun`); `archived` is set only there. The design no longer needs it to be
  nobody's: an archiving run is written in the posting's setter's name (§4.3);
- whether any screen re-derives an issued amendment's lines — none does; only its total and its split by kind are
  drawn (`ui/ALPanel.tsx` 72–74, `ui/html.ts` 2952) (§7);
- whether an issued version keeps the time it went out — it does not (`publish.ts alIssue`); whether a withdrawn
  issue's snapshot is held — whole, with the time withdrawn (`publish.ts retiredEntry`). Comparison needs neither;
- who may write a `seen:` row today — an admin may write a same-squadron man's (`state/perms.ts ownershipChecks`);
  the one writer in the app is `changes.seen`, which writes the whole row (`state/changes.ts` 126) (§5.2);
- how positions are ordered today — by the saving client's clock, then the line's id (`engine/editlog.ts posCmp`)
  (§3.2);
- how the list pairs warnings — as sets keyed by code and words (`ui/pendlist.ts faceWords`), where the stored
  entry compares each whole warning (`publish.ts warnSliceKey`) (§4.3);
- that "pending" counts a changed worked time under a Logic change even where the credit is unchanged
  (`engine/oilev.ts oilRuleShift`) (§6);
- that saving another squadron's cut-off rewrites its whole `rules` record and "Reset to standard" stores nothing
  (`state/cutoff.ts saveCutOf`, `engine/rules.ts rulesReset`) (§6).

**Unchecked, carried from v3–v5 and still so:** N1 pushed to `origin`; whether every Leave War door links a re-filed
leave's old id; `inpDetailKey`'s fields; whether an
in-time history line names its line; whether View-only Sched's working draft draws the same heading chip; the class
of every history-line writer (the table in design §15 is by kind); whether a week can start on a day other than
Monday. **New in v6:** `state/quals-write.ts` and Admin → Users' commands were not opened (step 4b's checker finds
every writer); whether the hand-ticked SANS line's own date is always the day the tick counts from (only the
comment on `sansOnP` was read); how a person's seen entries should behave for a
man printed on two squadrons' days (they are keyed by person, not squadron — **[v6 fix: O9]** his VERSIONS are now
readable wherever an issue lists him and cleared only when no squadron needs them; the multi-squadron pages were
still not opened); the drawings were matched to their cases by
the approved page's own markup and captions — the pictures were not opened one by one in this pass.
**[v6 fix] New in the mend, unchecked:** whether the database can number saves in the order they land (row 26);
`runForeignPostings`' body (only `runLoadedPostings` was read for the archiving run); the last branch of
`ui/changesmodel.ts newPlaces` (the fresh Opus's finding 7 was taken as read); whether the approved OIL pictures
show the put-back's own line word for word (`oil-line-mockup-spec.md`, picture 11, was read, not the picture);
how the week's clock should count R34 (designed as 2); nothing was built or run.
**[v6 recheck] After the fresh check of the mend, unchecked:** the recheck's seven findings were taken as the
host accepted them — none was reproduced in the code in this pass; that today's window counts unseen history
lines apart from the heading (its finding 6) was not re-read, and `newPlaces`' last branch no longer matters,
since no exemption rests on it; whether step 7 alone moves today's "New to you" list or what today's press marks
(the plan holds it with a safeguard test, not a reading of `ui/changesmodel.ts`); which of the two ways keeps
OIL evidence true for a closed week (design §6 — chosen at 6a part 2); how the app writes the late OIL entry
without the opener's rights on the new platform (row 24); the mechanism text of design §3–§5 and build steps 3,
4 and 4b was left as written and was not re-read for new faults.
