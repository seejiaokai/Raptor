**Model: Fable 5.2 (claude-fable-5-2).** Read-only; nothing run, nothing written. Every number below is reasoned from the two documents and the code in the copy.

## A. The design (v3)

**1. Hidden standing change: an input moved twice counts on the wrong days (rule 8, plan Pass 4).**
- Sequence: Saber files Ranger's meeting on Monday. Hex moves it Mon→Tue, then Tue→Wed. Saber saw neither.
- v3: the `inp:<iid>:dates` cell has no day and counts "on each day its carrying line is stored on". The carrier is the tail's last line only (date Wed, wdate Tue). Result: Mon 0, Tue 1, Wed 1.
- Should be: Mon 1, Tue 0, Wed 1. Monday lost the meeting Saber put there (D4048: "still leave the day different from how you last saw it"). Tuesday is as she knew it.
- The built test `draft-count-fresh.test.tsx` "A22 — Monday to Tuesday to Wednesday leaves Tuesday unchanged" expects `[1,0,1]`. The plan lists that file as staying green.
- Same flaw with remarks: Hex's remark for Tuesday (E3: "Tue 1") drops to Tue 0 as soon as Hex writes a second remark stored on another day, with the first never seen.
- Sure: proved from `changelines.ts` `base()` (date/end = span after, wdate/wend = span before) and A22's expectation.
- Smallest fix: a no-day cell counts on every day any line of its tail is stored on; for `:dates`, only days in the first "before" span or the last "after" span. "Mark all as seen" still clears it: marking a day's lines leaves a tail that no longer touches that day.

**2. Hidden standing change: a day's saved plans share one set of row ids, and the cell id has no plan in it.**
- `engine/drafts.ts` ("DRAFTS KEEP THEIR IDS … ONE rid-space"). A plan switch writes one line of its own and no cell lines (`board.ts switchDraft`).
- Sequence (Friday): Saber makes plan B, a copy. On plan B she removes ground row R (her own `row:R` '1'→''). She switches back to plan A, where R stands. Hex puts Ranger on R (unseen).
- v3: R's row cell "ends not there", so Hex's seat is folded (rule 6): "0 new". Today's build reads the live day and gives 1.
- Second form, by the tail rule: Hex puts X on seat S on plan A (unseen). On plan B, Hex puts X on S and takes him off. Back on plan A, S's tail reads ''→''. Nothing, yet X stands.
- Over-count form: `draft-count-fresh.test.tsx` A11 expects 1 ("only the plan action remains"). v3 gives 3: the switch line plus Hunter's replacement on the other plan (ranger off, saber on). The plan names A11 "especially" as staying green.
- v3 §2's list of changes that write no line omits a plan switch, a day template applied, a put-back to the issued version and "sort all".
- Sure: reasoned (code read, not run); A11 going red is near certain.
- Smallest fix: needs the host. Either the switch line carries the plan ids and every line its plan, the count netting per plan; or it is named a known limit and A11's number is ruled. It is not a builder's call.

**3. Ruling misread marked SAME: rule 6a hides a whole new input.**
- Sequence: Hex files a meeting for Ranger on Thursday (one line, `inp:<iid>` ''→'1', carrying people, times and title). Saber types a remark on it without marking anything.
- v3: her remark is a "sighting", so the arrival is known: Thursday "0 new".
- D4049 says only the detail you set stops being new, and he rejected answer C ("her save counts as seeing everything"). E2 keeps Hex's move new after Saber's remark; a filing should not fare worse than a move.
- The row case is harmless (a row's details are separate cells and unfold). The input case is not: the details ride the filing line.
- Sure: reasoned. Today's build does the same (`observed`), but v3 marks D3954/D4049 "SAME".
- Smallest fix: a sighting only makes a later removal new (T22); it never cancels an unseen arrival. Or put it to him with E4.

**4. E4 is sharper than the design says.**
- Built test C1 test 2: Saber signs CUR CK herself; Hex's edit empties it; Hex puts Saber's own name back. v3: "2 new".
- The design's reason ("a signature Saber has not seen") does not fit: the box reads exactly what she signed. D4048's own words ("still leave the day different") point to 1.
- Sure: reasoned. Fix: show him this case in the E4 question, not only "Hex signs again".

**5. The publish unit.**
- (a) Neither document says which change gives a cell its `unit`. If it is taken from any change in the tail and not the last, a box signed again after a publish (unseen) merges into the publish and counts nothing extra. Fix: the unit is the tail's last change's, and only where that change is the publish's emptying.
- (b) Asymmetry: a publish and four boxes count 1, but the "Sign-offs cleared" button (one press, one line) counts up to 4 after step 5b. A doubt; today's build also counts 4.
- (c) `unpublishDay` clears the boxes too (`retireIssued … clearSigns`) with no line. v3 gives a withdrawal no effect on boxes. Result is an over-count only (a seen signature, withdrawn, signed again reads new, as E4). Should be listed in §7.

**6. E5 is as ruled, but the limit is worse than stated.**
- This week the meeting stands on Thursday with Hex's remark. Thursday reads 0, Thursday's window does not list the remark, and the clock reads 0.
- Saber learns of it only if she loads the week the remark was made in, which may be any week ahead. §2 says "shows in that week" and does not say that nothing in this week points to it.

**7. Rule 9, the "OG" tag: a crowd man's tag is lost after a shuffle.**
- Plan `ogOf`: `og.set(to, …)` where `to` is the key stored on the line (`a:<d>.<rid>.<index>`).
- Sequence: Hex adds X at place 2, then takes the man at place 1 off. X slides to place 1 with no line; the map still holds place 2; X wears no tag.
- Today's build sets the tag from the live cell. Sure: reasoned. Fix: in `changesmodel.ts` (allowed to read `DAYS` for placing), find the man's live place in that crowd.

**8. Stranded count: none found.** With the carrier's days as placed, marking a day's fresh lines always makes the carrier known. A new placing rule for finding 1 must keep that; the one proposed does.

## B. The plan

**9. The new file cannot be written as specified, and guard T27 fails for right code.**
- §2 lets `newcount.ts` import five modules only. Pass 1 needs `publishVer`, `withdrawVer`, `isPubSwitch`, `verPush`, `verPop` and the sign-label parse, all unexported in `changesmodel.ts` and listed "stays, untouched" there.
- The builder must duplicate them (two copies of the "Published — " and " withdrawn" parsing) or break the import rule. Fix: say which; best is to move them to `newcount.ts` and have `changesmodel.ts` import them.
- T27 forbids the word `boxes` anywhere in the file. The plan's own `NewCell` type comment says "the boxes it emptied". Fix: match `\.boxes\b`.

**10. `membership` cannot stay "same signature".**
- `changesmodel.ts:872` is typed `Pick<NewPlace, …>`, and §1 deletes `NewPlace`. It also loses both callers (`unitsOf` moves, `ogOf` reads member cells). Proved. Fix: delete it with `NewPlace`, or say how it is retyped.

**11. Built tests the plan says stay green, that go red for code that follows it** (`changes-fresh.test.ts`, "all but C01's two"):
- "a wave deleted takes its lines with it" writes `Wave removed` with `row:rW1` only. The plan gives row cells no parent, so `row:rW1.rF1` stays "arrived": 1, not 0. The plan's remedy changes the board's writer, which does not help a synthetic line. Today `owners()` returns the path's earlier parts for a `row:` place. Fix: add "a row cell's owners are the earlier parts of its own path".
- The same gap in the app: `board.ts:1208` removes a duty block naming only the block; a duty row added unseen under it stays counted. The plan checks waves only.
- "one person taken out is 1, two are 2 … one more" and "a man out of one input and into another the same day is one move" use the old place `inp:i1:p:<man>`. The plan's table files that as a detail: 1/1/1 and 2, where 1/2/3 and 1 are expected. Fix: add `inp:<iid>:p:<man>` as a member cell.
- Also red: A22 (finding 1) and A11 (finding 2). Sure: reasoned from the test text and the plan's table.

**12. Note words lose their owner.**
- Today `owners()` gives `note:<rid>` → `[rid]`. The plan's owner list (6a, Pass 3) has no `note` kind, and `rowIdsOfKey('dn:…')` is empty.
- A note added, typed and removed unseen reads 1 (D3462 says nothing); added and typed reads 2. Fix: a note cell's owner is its rid.

**13. `readHidePlace` returns nothing for a plain `hide:<key>`.**
- `warnhide.ts:75` answers only for `hide-row:`. The plan's row "`r.pl` starts `hide` → `readHidePlace(pl)`" has no fallback. The "flagged again" line is written as plain `hide:` once the warning has gone and must meet its `hide-row:` pair.
- Fix: id = `hide:<key>` either way, as today's `write()` does.

**14. Design and plan disagree on a hidden warning whose row has gone.**
- v3 §2: "whose man or row has gone: counts 1". Plan Pass 3 folds a hide with an owner whose row is gone (0, which C4 needs). Fix: correct the design's row to "man has gone".

**15. Tests that pass on wrong code, or pin nothing.**
- T28 reads `elogLoad()`. Once step 5c removes the reader it passes even if `push` still writes `boxes` to the store. Fix: assert on the stored row or on `ELOG.rows` before a reload.
- T3 passes only if the source row held that one man; with others, the return is "another order" and reads 1. Say so.
- T15: "cleared by hand" must say which: the box's own blank, or the clear-all button (the only one step 5b affects).
- T19–T21 cite Astra findings 3–5, but only `zz-proof-astra-1` exists in `proofs/`. The builder rebuilds them from prose.
- Missing tests: finding 1 (two moves), finding 3 (filed, then your own detail), a box signed after a publish (5a), a row or duty row added under a parent that is then removed, a member moved between inputs on two days.

**16. Places a builder must guess.**
- A member cell's group date for move pairing (§2.2): members have `date: null`. A man out of Monday's meeting and into Friday's pairs to one move on the clock, while the days read 1 and 1. D109: another day is one change on each.
- Steps 4 to 6: the count reads stored dates from step 4, the window lists by them only from step 6. T10, T13, T18 stay red between; the plan does not say so, and step 4 says not to go on with an unexplained red.
- Step 5b imports `signNow` from `ui/oilsign.ts` into `interactions.ts`. Not checked for an import cycle; `signShown` from `engine/publish` (already imported there) is safer.
- `people` lines: one save adding two men writes two lines with the same `pv`, so each man gets his change twice. Harmless by my working; say it is expected.

**Claims checked and found true:** `isPersonKey` is exported; `placeOf`, `isList`, `rowIdsOfKey`, `readHidePlace` read only their argument; `ChangesWindow.tsx` is the one caller of `markSeen` and marks only on the button; `histbubble.ts` filters by `rowTouches`; `writeSign` stores the box as shown; an Undo's lines cover its step's days; a wave removal names only the wave; every file and script the plan names exists.

**Does the design hold?** Not as written: findings 1 and 2 are standing changes counted 0, and finding 3 reads D4049 differently from its words. The tail rule and "Mark all as seen always clears" do hold.

**Is the plan buildable as written?** No: findings 9 and 10 stop the build, and 11 to 13 turn tests it calls green red, which it forbids the builder to edit. With those fixed, and 1 to 3 settled first, yes.