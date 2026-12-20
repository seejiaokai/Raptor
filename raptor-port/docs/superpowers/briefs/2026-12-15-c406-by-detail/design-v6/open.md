# What is still yours to decide — "pending" and "new", after round 14

> v6 of this file. v5's two questions (O1, O2), the two the corrected page added (O3, O4) and all fourteen smaller
> points (T1–T14) are answered by your round-14 answer — "all as recommended", 20 Dec 26 — and have left this page;
> the design's last section (§18) lists each with its answer, and the seven drawings are approved. Written 20 Dec 26
> by a fresh Fable helper for chat 495.

## Yours to decide

**One, put to him by chat 495 on 20 Dec 26 and not answered yet — Q1.** Monday 13 July went out; Hex then made three
changes that never went out as an amendment. In mid-August Saber opens that Monday. "New" has stopped (your two weeks).
Does the heading still say "3 pending"? **A (recommended): yes** — those changes never went out and the crew's copy still
shows the old version. **B:** the History button alone. (For the host: D4198 "changes neither what is waiting to go out";
the mark on D3501 and the scheduler page say "History alone"; designed as A, §8.)

Taking round 14 into the design turned up nothing else for you. Two readings and one gap the
design closes by your earlier rulings are in the host's table below (rows 14, 15 and 16); none changes an answer
you gave.

Still to come to you, as before: the database test's result for speed — the time to save a change and to open a
week, with and without. It now runs first in the database test's first round and has no date. If either gets
slower you are told first, and dropping "new" stays your call.

---

## For the host — contradictions and unchecked points still live, with their rulings

Not for his page (D2164). Each is designed one way in `design.md` and named here, never picked silently. Rows 4, 4h
and 5 are v5's, kept word for word for the blind readers (where they cite D4200 the rule now stands as D4292). v5's
rows 1–3, 6–11a and 13 are answered by D4290–D4293 and have left; row 12 is cut to what is still a reading.

| # | What pulls apart | Where designed | To him as |
|---|---|---|---|
| 4 | **D4200 on branch H against D4073's "read history alone … never save extra details".** "The issue you last marked seen" cannot be read from history lines: in D4200's own example Hex edits and THEN issues AL1, so the line Saber marks is older than the publish line, and a publish line is never NEW and never marked (**checked:** `state/changes.ts markSeen` marks only lines that are new to the person). Branch H therefore saves, in the person's own row, the position each day's list was drawn from at the last press. One small field, written only by its owner through `changes.seen` — but it is saved data on a branch ruled to save none. | §9 item 14 | host's call; if judged outside D4073 or D4161, it is his |
| 4h | **The host's note on row 4 (chat 459, 17 Dec 26):** a technical choice, so the host's, not his (plain-language rule). Before adding a new field, the blind readers check the cheaper way: on a press, put that day's issue and withdrawal lines (never NEW, so never listed) into the person's existing seen set — the `extra` ids `markSeen` already keeps — so "the issue you last marked seen" is the newest issue line of that day in the seen set. That saves no new kind of detail, only more ids in the record branch H already writes. If a reader shows it fails (for example a press on a day whose issue line is older than the person's `upto`), keep the field as designed. | §9 item 14 | not put to him |
| 5 | **D4205 against a fresh Fable's suggested build** (separate stored entries per person, brief and warning). This design keeps today's ONE stored `warn:<day>` entry and opens it only when grouping, so what a signature binds to does not move (D4205: "keep the existing sign-off rules"). Side effect: an entry that exists while nothing can be named reads 1, worded "What this day shows · changed" (today's fallback line — **checked:** `ui/pendlist.ts faceWords`), though D4205 says rings and flags add nothing of their own. It should be unreachable. | §4.3 | not put to him — a build choice; a reader should challenge it |
| 12 | **D4204's four questions and the Scheduler tick.** T9 settled the rename, the roster addition and the deletion (D4293), and the qualification columns the checks read are now checked in the code: CAT, seat, the ground-crew flag, SANS, and the ticks DAAR, NAAR, SC DAY, SC NIGHT (`engine/validate.ts`, `engine/people.ts aarOK`, `aarInstrOK`, `scQualOK`). One tick is left to a reading: **Scheduler** decides who may sign SKED CK, PLANNED BY and APPROVED BY (`people.ts isScheduler`). D4204's fourth question is "does it change which version is out or signed?" — the tick changes who MAY sign, nothing that is signed. Designed: "Everything" only, with Management, NVG, IMC and TF. | `design.md` §15 | not put to him — a reading; a reader should challenge it |
| 14 | **D4291's "keeps its dot" against this pass's brief, "the whole line keeps its dot".** Designed per mark: a day that shows more about the person keeps its dot and its count, and its line then names only the marks she has not been shown (Thursday: "SXO no → yes", not "CAT C → B · SXO no → yes"). That is how every other line already reads (D4199 S8: "shows only his old and new take-off"), and it is how branch H behaves by itself (a marked history line is marked). All-or-nothing was tried against the brief's own break cases and fails two: after the CAT changes again it lists "CAT C → A" on Wednesday beside "CAT B → A" on Tuesday — a change she had marked, shown again; and a day showing two marks she has read on two other days keeps a dot for nothing she has not seen. The count is the same either way (one per person per day). Second half of the same reading: "shows nothing the marked line did not" is tested on the **new** value, per mark, as each day prints it — another day's line may start from a different old value ("CAT D → B") because its own bookmark is older, and the old side is by definition what she already knew there. | §4.3 "Marking across days" | not put to him — the page's words ("that day keeps its dot") hold either way; one test is named so, easy to flip (build step 3) |
| 15 | **A gap in v5's own formula, found while taking D4291 — against D4194 and D4210 P4.** v5 read a person's known marks at the day's bookmark alone. A day first published AFTER a CAT change, or a day of a week the person has never pressed on (base: the account's start), would then list every Quals change since as "1 new" each — on every newly published day — though that day never printed anything different. D4194: a Quals change counts "only where a published day prints something different"; D4210 P4: a draft shows today's CAT and nothing is new for it. Designed: a change saved while the day was not out with that person on its issue is never new on that day; one saved while it was out stays new through a return to draft and a reissue. Branch H gets the same test (its test 4). Needs the day's issue record to carry the ids its issue lists. **If the host reads D4194 differently, this is the question:** *Hex upgrades Ranger to CAT B on Monday while Thursday is still a draft. On Wednesday Hex publishes Thursday, which prints Ranger as CAT B. Saber takes over. Does Thursday show "1 new" for Ranger's CAT? Recommended: no — Thursday has only ever printed CAT B; the change is under Monday in "All changes".* | §4.3 (the known rule), §5.1 record 5, §5.5 | not put to him — taken as D4194's plain meaning; the host's call whether it is his |
| 16 | **T2 ("add the days") read against D4149 (one input across several days counts once for the week).** T2 is about a person's printed change: Ranger's CAT on three published days is 3 on Edit Schedule's clock (D4293, D4205 "each issued day stands alone"). An input — a leave, a meeting — that covers several days is still compared once as an item and counts once for the week (design §3.4 property 6, D4149). The two sit side by side: a person's printed marks are counted per day, an input per item. | §4.3, §3.4 property 6 | not asked — kept as the agent's reading, as D4293's own row records it |
| 17 | **D4291 on branch H against D4073's "read history alone … never save extra details".** Nothing new is saved for O2 on branch H. But its tests 3 and 4 read the issued version — who it lists, whether he is named or only in a crowd, and when it went out — to decide whether a Quals or posting line counts on a day. "Pending" reads the same things today (`publish.ts peopleAttrsNow`), and v5's rule already read "the issued version lists R". | §4.3 (branch H), §9 item 12 | host's call, with row 4 |
| 18 | **D4293 T7 against D4204 ("adds no record of … general Logic settings").** T7 saves who last changed the brief setting and when. Designed as "who last", for the brief setting and the values OIL reads only, inside the squadron's one `rules` record — not a history, and no line is written for a Logic change. D4293's own row says D4204 "still adds no general history of Logic settings". | §6, §4.3 | not put to him — as ruled |
| 19 | **v5 and the project guide say OIL keeps "three values"; the code reads four** (`engine/oil.ts oilRuleValsNow`: `reportLead`, `debrief`, `oilFullMin`, `fltLen`). The design's record holds whatever that function returns, so nothing turns on it here. | §5.1 record 3, §6 | not his — the host may want the guide's line checked |
| 20 | **D4290 gives one day two doors that open different lists.** Monday reads "12 pending" with nothing new: its own count opens "To go out"; History in the Scheduler Board's bar, for the same day, opens "All changes". Both are the ruling's words ("History in the Scheduler Board's bar does the same for the day" as the top clock). Named so a walker does not file it as a fault. | §14 | not put to him — as ruled; he was told the Board's button looks the same either way |
| 21 | **D4295's row names `design-v5/build-plan.md` as the home of the approved look; the plan is now `design-v6/build-plan.md`.** A records fix outside this folder — the host's. The scheduler page's "design v5 to take it" on D4290, D4291, D4292 and D4294 likewise. | — | — |
| 22 | **The door rule before the new count is live.** The build plan puts the door rule (step 5a part 1) before the speed trial's result, answering "is anything new to you here" from today's count. Until the new count is live a door can therefore open "New to you" for something the new count would not call new (a document, the LATE mark — D4195). No ruling is broken (D4207's joint switch is about the two numbers), but whether it goes live early is the host's call with him at "merge live". | `build-plan.md`, the order of work | host's call |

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

**Unchecked, carried from v3–v5 and still so:** N1 pushed to `origin`; whether every Leave War door links a re-filed
leave's old id; `inpDetailKey`'s fields; whether any screen re-derives an issued amendment's lines; whether an
in-time history line names its line; whether View-only Sched's working draft draws the same heading chip; the class
of every history-line writer (the table in design §15 is by kind); whether a week can start on a day other than
Monday. **New in v6:** `state/quals-write.ts` and Admin → Users' commands were not opened (step 4b's checker finds
every writer); whether the hand-ticked SANS line's own date is always the day the tick counts from (only the
comment on `sansOnP` was read); whose name the save carries when a posting runs on its date (`leavewar/sync.ts
runPoOutcomes`, not opened — the design needs it to be nobody's); whether an issued version keeps the time it went
out, and whether a withdrawn
issue's snapshot is still held (branch H's test 4 needs one of them); how a person's seen entries should behave for a
man printed on two squadrons' days (they are keyed by person, not squadron — the multi-squadron pages were not
opened); the drawings were matched to their cases by
the approved page's own markup and captions — the pictures were not opened one by one in this pass.
