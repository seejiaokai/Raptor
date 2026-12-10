# Sort — group G3, lines 537, 539, 541, 542, 543 (helper report, chat A279)

Page: `.claude/rules/decisions/scheduler.md`, "## Built, stated here: their tests hold only part" › "### Insights".
Scratch copy `D:/raptor-work/a279/s3/raptor-port`; break log `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/breaks-G3.md`.
Test files are under `raptor-port/`. "IF" = `src/ui/mission-role-interim-fixes.test.tsx`; "OF" = `src/ui/mission-role-offer.test.tsx`.

## Line 537: "An open blue/red question stays until Blue, Red or Later is pressed…" [D535, D598, D599]

Rulings opened: D535 (the rule; its row adds: the answer is still checked afresh when pressed; tracking turned Off,
Undo/Redo and a structural move, delete or replacement still remove the question); D598 (a second formation's question
shows beside the first, newer never removes older; one gesture leaving several formations still asks none; the agent's
readings: no cap, each ends by its own rules); D599 (on Edit Schedule's week, swiping or stepping to another day does
not end it; on the Board it does; D535's other endings hold on the week too). No later ruling cites any of the three.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 537.1 | Pressing Blue ends the question | HELD | IF · "D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own" · `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` (172) | Yes — 537.1 |
| 537.2 | Pressing Red ends the question | HELD | IF · "F2 (D535) — an open question stays through an unrelated edit on the same day, then answers the same formation" · `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` (80). Also browser: `e2e/insights.spec.ts` "D512/D515/D524/D532 …" line 116 (Board) | Yes — 537.2 |
| 537.3 | Pressing Later ends the question | HELD | IF · "D598 — Later on one question, or its own wording changing, removes that one only" · `expect(labels(),'Later took its own question only').toHaveLength(2)` (184) | Yes — 537.3 |
| 537.4 | The formation's own MISSION wording changing ends it | NOT HELD | No test changes the Mission while a question is open by an ordinary edit. (OF "MIX6 R1 an open question saves dirty exact-DS Mission…" line 179 ends it only through pressing Red, which saves and re-resolves — the question goes by the click path whatever the re-check does.) Missing case, unit, IF harness: `type('fr:0.0.0.0','DS FOR EAGLE')`; expect 1 question; `type('ff:0.0.0.msn','BFM')` (another conditional context: the remarks still ask) → expect the open question for the OLD wording gone (`labels()` is either empty or a fresh question whose context differs — assert the old node `isConnected===false`); and `type('ff:0.0.0.msn','DS')` → expect `.mission-role-question` null | — |
| 537.5 | The formation's own cue (remarks) wording changing ends it | HELD | IF · "F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off" · `expect(document.querySelector('.mission-role-question'),'no cue left, nothing to ask').toBeNull()` (87); also "D598 — Later on one question…" line 187 | Yes — 537.5 |
| 537.6 | The formation going (deleted) ends it | NOT HELD | OF "MIX7 queued own-edit question cannot survive target removed" removes the formation BEFORE the question opens (same `act`), so it tests a queued question, not an open one. Missing case, unit, IF harness: open a question on `fr:0.0.0.0`; delete that formation through the Board's line delete (`#sbBoard [data-ldel="0.0.0.0"]` on a one-aircraft formation) or `DAYS[0].waves[0].formations.splice(0,1);notify()`; settle → `.mission-role-question` null | — |
| 537.7 | Moving to another week ends it | NOT HELD | No test opens a question then loads another week. Missing case, unit, IF harness: open a question; `act(()=>loadWeek('20/07/2026'))`, settle → no `[data-role-ui]`; `loadWeek` back → still none | — |
| 537.8 | Moving to another version (a look at a published version / plan) ends it | NOT HELD | Missing case, unit, IF harness: publish day 0 (as F1), open a question on the working copy, `act(()=>setDayPreview(0,dayCurVer(0)))` → question gone; and the reverse (question on the issued face, back to working) | — |
| 537.9 | A change of sign-in ends it | NOT HELD | Missing case, unit, IF harness: open a question; `act(()=>{setSession({user:'ad',role:'admin'})})` through the real sign-out/sign-in path (`resetSession`) → question gone | — |
| 537.10 | On the Scheduler Board, moving to another day ends it | NOT HELD | Missing case, unit (OF's Board route): open the Board on day 0 (`#eWeek .sb-open`), type a cue in `#sbBoard [data-bfld="fr:0.0.0.0"]` + `change`; question open; press the Board's next-day arrow → question gone; back to day 0 → still gone. Could need a browser test if the arrow glide is not driven in jsdom | — |
| 537.11 | On Edit Schedule's week, moving to another day does NOT end it — it waits on its day | NOT HELD | IF "D598 — Later…" (180–182) shows a Tuesday question standing while Monday's are edited, but nothing moves the week's day. Missing case: open a question on Monday; press the desktop day arrow (and, on a phone, swipe) to Tuesday and back → the question is still under Monday's formation. Browser test (the week's day step is a scroll / glide) | — |
| 537.12 | An unrelated edit (another formation's time) never removes it | HELD | IF · "F2 (D535) — an open question stays through an unrelated edit…" · `expect(…'.mission-role-question'),'the question is still on screen, once').toHaveLength(1)` (74) | Yes — 537.12 (second break; see log) |
| 537.12b | A crew or timing edit on the same formation never removes it | HELD | same test · `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` (77) | Yes — 537.12b |
| 537.13 | Another formation's question never removes it | HELD | IF · "D598 — a cue typed on a second formation…" · `expect(labels(),'the second formation asks, and the first is still asking').toEqual([…].sort())` (160) | Yes — 537.13 |

In the rows, not on the line: the answer is re-checked when pressed (same formation, wording, view, sign-in, nobody
else's answer — D535); tracking turned Off removes every open question (D535; held by IF line 91 and line 189 — not
broken, not a claim of the line); Undo/Redo and a structural move, delete or replacement remove it (D535; not tested as
"removes an open question"); D598's "one gesture that leaves several formations asks none" and "no cap" (agent's reading).

Disagreements (page / rows / app / tests):
- PAGE vs ROW and APP: the line's list of endings is closed ("stays until …"), but the row D535 and the app also end it
  when tracking is turned Off, on Undo/Redo, and on a structural move, delete or replacement of the formation; the app
  (`mission-role-offer.ts` — the target's view stamp holds the page) also ends it on ANY page change (Edit Schedule →
  Logic and back; OF "MIX7 … page away then back"), and opening the Board from the week changes the Board day (SBDAY),
  which the stamp also holds. Read literally, the line says the question survives these.
- PAGE vs ROW: D535's own words were "another day" generally; D599 narrows it to the Board — the line states the
  narrowed form; consistent.
- APP note (not a disagreement): the re-check's "continue on a fresh target" branch (D535's mechanism for an edit that
  makes the day's revision move) was not exercised by the F2 test — a break removing it left the test green (log 537.12,
  first attempt).

Line verdict: NEEDS 7 CASES (537.4, 537.6, 537.7, 537.8, 537.9, 537.10 unit — 537.10 may need a browser; 537.11 browser).

## Line 539: "Remarks are saved even while the blue/red question is unanswered…" [D526, D523, D530, D598]

Rulings opened: D526 (the rule; its row adds: save on leaving the editor; a stale role is invalidated with the edit, no
guessed Blue, no stale colour kept; a later answer is its own saved, undoable step; unresolved roles are legitimate saved
data — no role required before a creation commits, no publication block); D523 (ordinary total bar; reuse valid answers
and automatic classifications; no third category); D530 (narrows D526/D523: an answer on an issued day no longer waits);
D598 (narrows D523's "not many questions at once"). Later rulings: none beyond these.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 539.1 | Remarks are saved even while the question is unanswered | HELD | OF · "a real week Remarks commit saves first, asks once, and answers only the formation annotation" · `expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')` (40). Also browser `e2e/insights.spec.ts` line 112 (Board) | Yes — 539.1 |
| 539.2 | While a role is unanswered, the person keeps an ordinary total bar | HELD | `src/ui/insights-mix.test.tsx` · "MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; …" · `expect(html().querySelector('.mix-segments')).toBeNull()` (36); also line 44 of "MIX15 D512/D523 unsupported labels…" | Yes — 539.2 |
| 539.3 | …until the role is chosen: once chosen, his bar is no longer the ordinary total | NOT HELD | No test asserts the bar after an answer on a day not yet published (MIX4 answers Blue at line 36 but asserts only member = admin). The engine side on a published face is held by 541.2. Missing case, unit, `insights-mix.test.tsx` harness: `flyers(1)`; remarks `DS FOR VL`; `.mix-segments` null; `setMissionRole(roleTarget(0,rid)!,'blue')`; expect `.mix-segments` present and `.mix-blue` width 100% | — |

In the rows, not on the line: a stale role is invalidated by the edit that changes its context, never kept (D526); a
later answer is its own saved, undoable step (D526); no role is required before a creation commits and nothing blocks
publishing (D526).

Disagreements: the line's second half ("keeps an ordinary total bar until the role is chosen") repeats line 538's
claim word for word in substance — two page lines, one claim.

Line verdict: NEEDS 1 CASE (539.3, unit).

## Line 541: "A blue/red answer counts in Insights at once, on a published day too…" [D530]

Rulings opened: D530 (the rule; its row adds: kept — the answer is saved, shows in the change history with who made it,
and can be undone; nothing of it shows on the schedule's lines, D519; the reason: a statistics label, not part of the
programme). It narrows D478, D523, D526 (opened above / below). No later ruling changes it.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 541.1 | An answer counts in Insights at once (on a day not yet published) | NOT HELD | No test asserts Insights before and after an answer on a draft day (`mission-role-seedweek.test.ts` "W8 … Insights still counts it" compares after-answer with after-a-week-visit only). Missing case, unit, `mission-roles.test.ts` harness: `crewMix().unresolved>0`; `setMissionRole(roleTarget(0,'role-test')!,'red')`; expect `crewMix().red===1 && crewMix().unresolved===0` with no publish step | — |
| 541.2 | …on a published day too, at once | HELD | `src/state/mission-roles.test.ts` · "published A and pending B have independent immediate answers, preserved through AL and withdrawal" · `expect(crewMix().red).toBeGreaterThan(0)` (95) | Yes — 541.2 |
| 541.3 | It needs no amendment (nothing waits on the day) | HELD | same test · `expect(JSON.stringify(SCHED)).toBe(book)` (94) | Yes — 541.3 (second break) |
| 541.4 | The day's sign-offs are untouched | HELD | same test · same assertion (94) — one assertion holds 541.3 and 541.4 | Yes — 541.4 (second break) |
| 541.5a | A Remarks wording change on a published day does not move Insights until its amendment goes out | HELD | same test · `expect(crewMix().unresolved).toBeGreaterThan(0)` (89) | Yes — 541.5 |
| 541.5b | …nor does a MISSION wording change | NOT HELD | Missing case, unit, same harness: publish day 0; change `msn` to `DS-2` on the working copy (via `writeText('ff:0.0.0.msn','DS-2')`); answer the working copy's question Blue; expect `crewMix()` unchanged from before the change (published face still counts) | — |
| 541.6a | A Remarks wording change on a published day still waits for its amendment (reads as waiting) | HELD | `src/ui/insights-leftovers.test.tsx` · "(a) control — the same typing left by an ordinary blur counts on the chip the same way" · `expect(chip(0)?.textContent).toMatch(/^1\s*pending/)` (88) | Yes — 541.6 (second break) |
| 541.6b | …and so does a Mission wording change | NOT HELD (here) | No test among those naming these rulings; a general amendment test may hold a Mission change reading pending — not searched beyond these rulings' tests. Missing case, unit, leftovers harness: publish with a cue; `writeText('ff:0.0.0.msn','DS-2')`; expect the chip `1 pending` | — |

In the rows, not on the line: the answer is saved, shows in the change history with who made it, and can be undone
(D530 — held elsewhere: `mission-roles.test.ts` "D525/D530 answer/correction history…", not broken here); nothing of it
shows on the schedule's lines (D519).

Disagreements: none found.

Line verdict: NEEDS 3 CASES (541.1, 541.5b, 541.6b — unit).

## Line 542: "Insights counts each day's latest published version…" [D478, D530]

Rulings opened: D478 (the rule; its row adds: every figure of the window follows it — sorties, formations, hours,
issues by day and by type; a hidden warning is not counted, by the hides that version went out with; the agent's reading
told to him: it holds on Edit Schedule and the Board too, and on pages with no schedule); D530 (the answer exception);
D1010 (cites D478: View-only Sched's next-week preview shows the published version — a different surface, not this line);
D482 (a Logic rule change moves Insights' hours at once, published days too — "a rule is not a change to a day").

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 542.1 | A published day is counted as its published version: changes waiting on it are not counted | HELD | `src/ui/insights-published.test.tsx` · "IN1 (D478) — … › a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment" · `expect(figures(), \`on ${page}: nothing in the window has moved\`).toEqual(before)` (113) | Yes — 542.1 |
| 542.2 | …the latest amendment once it goes out (not the original) | HELD | same test · `expect(after.dayStats[TUE].forms, 'the cancelled formation is gone from the count').toBe(before.dayStats[TUE].forms - 1)` (125) | Yes — 542.2 |
| 542.3 | A day not yet published is counted as its working copy | HELD | "… › a day NOT yet published moves at once — beside a published one that does not" · `expect(now.dayStats[WED].forms, 'draft Wednesday: counted as it stands').toBe(before.dayStats[WED].forms - 1)` (157) | Yes — 542.3 |
| 542.4a | The same on Edit Schedule as on View-only Sched | HELD | the first IN1 test · line 113 (its `editsched` pass) | Yes — 542.4a |
| 542.4b | The same on the Scheduler Board and on the pages with no schedule (Inputs, Logic…) | NOT HELD | The test sets only `viewsched` and `editsched`. Missing case, unit, same harness: repeat the loop with the Board open (`SBDAY` set) and with `setPage('inputs')` / `setPage('logic')` → `figures()` equals `before` | — |
| 542.5 | Except a blue/red answer, which counts at once | HELD | = 541.2 (same claim, same assertion, same break) | Yes — 541.2 |

In the rows, not on the line: every figure follows the rule — sorties, formations, hours, issues by day and by type, who
is not flying (D478; the IN1 tests hold several of these, not broken one by one here); a hidden warning counts by the hides
that version went out with (D472, D477 — IN1 "a hide alone (D477)…"); a Logic rule change moves hours at once (D482).

Disagreements: PAGE vs ROW D482 — the line says changes waiting on a published day count "only once they go out, except
a blue/red answer"; D482 (settled, on this page) makes a second exception, a Logic rule change moving the hours at once;
the line does not mention it (`daystart-default-rally.test.ts` line 223 asserts hours move at once on a published day).

Line verdict: NEEDS 1 CASE (542.4b, unit).

## Line 543: "SC, AVALON and BB standby duties are not flying load unless the line actually flies, and SC main counts towards work hours" [D516, D1042, D1043, D1044, D1060, D1061, D1064, D1066]

Rulings opened: D516 (the rule; its row adds: a duty is not a blue sortie merely because it lacks Red/DS; it does not
decide other duties' hours, change OIL, or approve a Blue/Red control); D1042 (a standby line that actually flies counts
as a real flight — flying count, Insights' flying load, OIL by default, full warnings); D1043 (the "Flies" tick: typing B
or R ticks it; an activated row ticked by hand); D1044 (with B or R typed every row flies, SPARE included, on START/END);
D1060, D1061, D1064, D1066 (the chip's look and where it shows; a hand tick lights one row only) — the chip's look is not
a claim of this line. "Unless the line actually flies" is written out from D1043/D1044.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 543.1 | SC standing by is not flying load | HELD | `src/engine/rulesfirst-2-standby.test.ts` · "W20 — SC, AVALON and BB are not flying load unless the line flies; SC main counts towards work hours (D516, D1042) › SC AM standing by: no sortie, the MAIN's hours count, the SPARE's none; R typed: both sorties and both on shift from the R" · `expect([a.sorties, a.forms], 'not flying load').toEqual([0, 0])` (230) | Yes — 543.1 |
| 543.2 | AVALON standing by is not flying load | HELD | same · line 230 | Yes — 543.2 |
| 543.3 | BB standing by is not flying load | NOT HELD | Break run: counting seated BB rows left all six Insights / standby files green (log 543.3). Missing case, unit, W20's harness: `makeStandalone('bb')` with `aircraft[0].p='split'`, nothing typed → `computeInsights()` sorties/forms 0 and `split` not among `flyers` | — (break not caught) |
| 543.4 | A standby line with R typed flies: its seated rows count as flying load | HELD | W20 · `expect([b.sorties, b.forms]).toEqual([2, 1])` (236) | Yes — 543.4 |
| 543.4b | …and so does one with B typed | NOT HELD | Break not caught (log 543.4b). Missing case, unit, W20 harness: SC AM with `br='06:15'` only → sorties 2 | — |
| 543.4c | A standby row ticked "Flies" by hand counts (that row only) | NOT HELD | Break not caught (log 543.4c). Missing case, unit, W20 harness: SC PM nothing typed, `aircraft[2].p='stiff'`, `aircraft[2].fly=true` → sorties +1, forms +1, the PM's other seated row not counted | — |
| 543.4d | With B or R typed every row flies, SPARE rows included | HELD | W20 · line 236 (stiff is on a SPARE row) | Yes — 543.4d |
| 543.5 | SC MAIN counts towards work hours | HELD | W20 · `expect(hrs(a, 'bane'), 'SC main counts towards work hours').toBe(h(6))` (231) | Yes — 543.5 |

In the rows, not on the line: a flying standby line also earns OIL by default and gets every ordinary warning (D1042 —
another page line); the chip's look (D1060, D1064, D1066 — another page line); a duty is never a blue sortie for lacking
Red/DS (D516 — W20 / insights-mission-mix "a standby row that flew… counts as standby" hold a related point; not broken).

Disagreements: TEST vs ROW — W20 asserts an SC SPARE standing by has no hours (line 232) and an AVALON MAIN standing by has
none (line 233); D516's row says the ruling "does not decide other duties' hours" — the test pins what the ruling leaves
open (its own message says so). Not a conflict with the line, which says nothing of them.

Line verdict: NEEDS 3 CASES (543.3, 543.4b, 543.4c — unit).

## Re-proved numbers

### D598 (with D599, which narrowed D535 the same day) — on the "Built, held by tests" line (563)

Claims of D598's rule: a second formation's question shows while another's is open; each under its own formation; a
newer never removes an older; each ends by its own rules (an answer, Later, its own wording); unchanged from D529: one
gesture leaving SEVERAL formations needing answers asks none by itself. D599's claims: on Edit Schedule's week moving to
another day does not end a question; on the Board it does.

| id | Claim | Sort | Test file · title · assertion (line) | Proved? |
|---|---|---|---|---|
| 598.1 | A cue typed on a second formation opens its question while the first's is open | HELD | IF · "D598 — a cue typed on a second formation opens its question BESIDE the first one’s; …" · `expect(labels(),'the second formation asks, and the first is still asking').toEqual([…].sort())` (160) | Yes — 598.1 |
| 598.2 | Each question sits under its own formation | HELD | same · `expect(question(String(f.cs)).previousElementSibling?.getAttribute('data-role-formation'),…).toBe(String(f.rid))` (162) | Yes — 598.2 |
| 598.3 | A newer question never removes an older one | HELD | same · line 160 | Yes — 537.13 (same claim) |
| 598.4 | Answering one leaves the other open | HELD | same · `expect(labels(),'the other question is untouched').toEqual([…a])` (169) | Yes — 598.4 |
| 598.5 | Later on one removes that one only | HELD | IF · "D598 — Later on one question, or its own wording changing, removes that one only" · line 184 | Yes — 598.5 |
| 598.6 | One formation's own wording change removes that one only | HELD | same · `expect(labels(),'the first formation’s wording no longer asks; Tuesday’s question still does').toEqual([…c])` (187) | Yes — 598.6 |
| 598.7 | One gesture that leaves SEVERAL formations needing answers asks none by itself | NOT HELD | Break (ask every changed formation) left both role-question files green, 37 tests (log 598.7). Missing case, unit, OF harness: a formation-level gesture that changes two formations' context at once (a wave template whose two lines are `DS2`, applied through `#sbBoard [data-wvadd]` / `[data-wmtpl]` is NOT routed through the structural check — use a Board line delete or a wave kind change `[data-wmkind]` that changes two formations) → `.mission-role-question` count 0 | — (break not caught) |
| 598.8 | Pressing another formation's Choose opens a second question beside the first | HELD | IF · "W9 — … pressing it opens a SECOND question beside the first (D598)" · `expect(labels(),'both questions, each for its own formation').toEqual([…].sort())` (138) | Yes — 598.8 |
| 598.9 | (D599) On Edit Schedule's week, moving to another day does not end it | NOT HELD | = 537.11 (browser) | — |
| 598.10 | (D599) On the Board, moving to another day ends it | NOT HELD | = 537.10 | — |

Verdict on D598: NOT held whole — 598.7 (its "unchanged" clause) has no test, proved by a break that went uncaught.
D599's two claims are not held either. D598 sits on the "Built, held by tests" line, so that placement is not supported.

### D1786 — on the "Built, held by tests" line (563), no line of its own

Claims (the row's bold rule): a flyer's line with no in-time or rally entered starts his day at take-off less the default
rally (1) for his long day, (2) for his Insights hours, (3) as it already does for his OIL; (4) one start, not the step;
(5) the Logic page says so. No later ruling changes it (none cites it).

| id | Claim | Sort | Test file · title · assertion (line) | Proved? |
|---|---|---|---|---|
| 1786.1 | The long-day note's day starts at take-off less the default rally | HELD | `src/engine/daystart-default-rally.test.ts` · "D1786 on the week: the long-day note and Insights move together › a day that is long only from the default rally now gets its note, worded from that start" · `expect(n, 'Saint gets the long-day note').toBeTruthy()` (173) | Yes — 1786.1 |
| 1786.2 | Insights hours start there | HELD | same describe › "Insights counts Saint 18h30 and Echo 27h25 — the drawn A — …" · `expect(hrs('salsa') - s0).toBe(13 * 60 + VCONF.debrief - (12 * 60 - VCONF.reportLead))` (161) | Yes — 1786.2 |
| 1786.3 | As OIL's does — the same start as OIL | HELD | "D1786 a sortie with nothing entered … › the work span starts and ends exactly where OIL's window does, in every case" · `expect([w.s, w.e], …).toEqual(oil)` (74) | Yes — 1786.3 |
| 1786.4 | One start, not the step | HELD | "… › nothing entered: the long day and hours start at T/O − reportLead (09:00), not the step (11:00)" · `expect(w.s).toBe(720 - VCONF.reportLead)` (40) | Yes — 1786.4 |
| 1786.5 | The Logic page says so | HELD | `src/ui/logic.test.tsx` · "the thresholds are editable, and only by an admin (tfin B52) › the default rally row says, in the drawn words, that a day with nothing entered starts at it (D1786)" · `expect(t).toContain('When no in-time or rally is entered, a flyer\'s day starts at that time: his long day, OIL and Insights hours count from it.')` (351) | Yes — 1786.5a (wrong word), 1786.5b (no sentence) |

Verdict on D1786: held whole — all five claims proved. Note: 1786.1 and 1786.2 each needed its own break (the long-day
note and Insights each call the shared span separately), and each was caught by its own assertion.

## Summary

| | |
|---|---|
| Page lines | 5 (537, 539, 541, 542, 543) |
| Claims on the lines | 39 (537: 14 · 539: 3 · 541: 8 · 542: 6 · 543: 8) |
| HELD and proved by a break | 24 (537: 7 · 539: 2 · 541: 5 · 542: 5, one of them = 541.2 · 543: 5) |
| HELD, but the first break did not fail the named assertion (re-broken, then proved) | 4 — 537.12, 537.12b (first breaks not caught: the re-check path is not exercised), 541.3, 541.4 (first breaks hidden by the test's earlier answer); 541.6's first break failed at the set-up (line 65), the second at the named line 88 |
| HELD (browser — not proved here) | 0 sorted on a browser test alone (537.2 and 539.1 also have a browser assertion) |
| NOT HELD | 15 (537.4, .6, .7, .8, .9, .10, .11 · 539.3 · 541.1, .5b, .6b · 542.4b · 543.3, .4b, .4c) — 543.3, 543.4b, 543.4c proved not held by a break no test caught |
| CANNOT · NOT BUILT | 0 · 0 |
| Missing cases | 15: unit 14 (537.10 may need a browser), browser 1 (537.11); plus 598.7 for D598 |
| Re-proved numbers | D598: 10 claims, 7 held and proved, 3 NOT HELD (598.7 its "one gesture asks none" — break not caught; 598.9, 598.10 = D599's two) → D598 not held whole. D1786: 5 claims, all held and proved (6 breaks) → held whole |
| Breaks run | 47 runs that changed the app: 44 breaks, first attempts included (each with its restore run) + 3 probe / debug runs (logged); plus 1 run whose title filter matched nothing (discarded) |
| Minutes | Part A ≈ 30; Part B ≈ 55 (each break ≈ 10–50 s broken plus the same restored) |
| Line verdicts | 537 NEEDS 7 CASES · 539 NEEDS 1 · 541 NEEDS 3 · 542 NEEDS 1 · 543 NEEDS 3 — no line held whole |

Restore check: `tar -df ../base.tar | grep -v node_modules` showed only file-attribute and modified-time lines, no content,
size or missing-file difference (detail at the foot of the break log).

Order of work, said plainly: Part A for line 537 was written first, then its breaks were run; Parts A for the other lines
were drafted beside their breaks rather than all before Part B.
