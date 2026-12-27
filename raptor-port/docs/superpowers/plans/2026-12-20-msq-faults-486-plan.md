<!-- Chat 486: the plan as it stands — Fable's Revision 2 (20 Dec 26) after two blind reads, with the parts of revision 1 it did
not replace. Revision 1 whole: 2026-12-20-msq-faults-486-plan-r1.md -->

# The plan: R1-2, R3-1, R3-5, R6-4, the crew lists (D4247), and two faults found by the plan's reads

Read in this order: the causes, Revision 2 (the design, the build order, the tests), revision 1's roll-calls as Revision 2 changes
them, the risks, the host's decisions. Where two parts differ, the later revision wins, and the host's decisions win over both.

# Part 1 — from revision 1

## 1. Causes

| Piece | Verdict | Where |
|---|---|---|
| R1-2 | As reported (read, not run) | `leavewar/sync.ts askFiledOil` calls `setOilList` with no `unit`. `ui/OilDayList.tsx listUnit` then takes the reader's first live holiday line with exactly those dates, so `NOTICES` order decides. `ui/oilday.ts saveOilDay` writes to that squadron. |
| R3-1 | Corrected in one point | `oilPendingFor`'s `filedByHim` already asks `mayEditInput(row)`, but `state/perms.ts mayChangeInput` passes any admin in force whatever the squadron. `bellOn`, the shell's bell and `bellTap` all read that list. `oilTap` then gets "cannot enter 149" and opens the window where he is, the road meant for a moved man's own input (D2621). `oilTap` needs no change once the list is right. |
| R3-5 | As reported | `state/notices.ts holidayLineOn(pid, iso)` matches any live holiday line of his by date alone, and `bellTap` drops every question on that date. |
| R6-4 | As reported, one correction | `engine/avail.ts availByWave` is not itself at fault: it reads `rosterShown`, which reads `engine/faceattrs.ts rosterIds`. `rosterIds`, `ui/palette-html.ts rosOn` and the own-people half of `engine/publish.ts signPeople` all read home on the day plus today's archived flag, never a post-in date. |
| D4247 | Checked | The same three readers never read a posting date. A posting set ahead, or held, changes nothing in them until it runs. |

What the runs showed:
- **R3-1:** lit, pending, question and window are all true on 142 in both cases. The moved-man half passes.
- **R3-5:** only the last assertion fails; the second tap, with a 142 line, already opens the list.
- **R6-4:** 12 failures, all on 16 Jul (three men × CUR CK, Available all day, both crew lists). 17 Jul and ALL AVAIL pass.
- **R6-3:** fails only on the held-state assertions D4247 overturned (pilots 4 not 5; 3 not 4). After the posting runs, the count is the same as while held.

# Part 2 — Revision 2, as handed back

# Revision 2 (chat 486 plan, after the two blind reads)

Read only: no file changed, nothing committed, no test run this round (the host's repro file was read, not run). The revise brief and both reads were read whole, then the code each find touches. Chat 485's boundary is kept: nothing in `sync.ts` 550–710, none of their files edited.

**Three places I differ from the host, with the code**
1. **Astra 5:** `oilOpenOn` must stay the squadron's fact. `holidayTodo` (who is told of a holiday) and `oilUnansweredLine` (the publish note) read it. The reader's cut goes in a new `oilMineOn`. The host's repro line `oilOpenOn(FRI, FRI, 'u142')` is re-pointed to it; same expectation.
2. **Item 7:** neither moves (reasons under Task 6).
3. **Item 2:** I state the posting as "his home squadron's on the day judged". For every man a schedule list walks that is the schedule's squadron (`rosterOf(UNIT, iso)`), and the hook can answer without knowing what is in view.

## 2. The design

**One posting.** `postingsOf(unit)` in `leavewar/sync.ts`: the loaded war's `postOuts` where `!WORLD_DOOR || unit === worldUnit()`, else `storedPostings(unit)`. It feeds both answers.

**One body, `withUsOn(unit, iso)`** in `sync.ts`, returning per man `{ ours, sans }`. Where each condition of `availableFor` now lives:

| Condition | Home |
|---|---|
| Deleted by date; archived with no war row by archive date | body |
| `sansAhead` (SANS posting not yet run, day past its date), from the one posting | body |
| `sansDay = sansOnP(p, iso) \|\| sansAhead` | body, handed back as `sans` |
| Window laid by `windowFor(posting, true)`; opened (`to: null`) on `sansAhead` | body |
| A `sanPo` day counts only where `sansDay`, and not for `p.archived && !p.archivedOn` | body, exact |
| "Named that day" (`engaged.has(id)`) | `availableFor` only, its early skip |
| Ground crew, placeholders, `keptOut`, busy hours | `availableFor` |

Dropping "named" from the body changes nothing for `availableFor`: a man reaching the `sanPo` line with `sansDay` true has already passed the named skip. The crew lists need it dropped, since a SANS man is offered before he is named.

**War row.** Loaded war: `getState().people`, as today (exact move, `home` stints included). Another squadron: no rows exist, so "archived with no row" is `p.archived && !(posting && posting.to)`, which is `setPeople`'s keep rule; the window is the posting alone, home coming from the roster walk. A test proves the two rules agree on every loaded world in the table.

**The SANS-ahead hook.** `SANS_AHEAD(p, iso?)`. `sansAheadOf` keeps one list of waiting SANS postings across all squadrons, `[id, unit, firstDay]`: the loaded war's for `worldUnit()`, `storedPostings(u)` for the others. A posting counts only where his home on the day asked (`homeOn(id, iso ?? firstDay)`) is that posting's squadron; with no world door there is no home check. That matches the runner, which skips a posting whose man is at home elsewhere (`awayFrom`).

Callers with no day are judged on the posting's own first day:
- `sansFiler`, `sansOpenFrom`, `sansAheadDate`, the `sansSig` walk (line 303): unchanged for a man of the loaded squadron. Newly true for another squadron's man whose own squadron saved one. Newly false for a moved man's stale old-squadron posting.
- `sansOnP` and `sansAheadFrom` (so `engine/avail.ts` 375) pass their day. Engine diff: two call tokens and the hook's type.

**Cost.** Per call: today's identity check plus one counter compare, then the same short walk of waiting postings; `homeOn` runs only on a body match. The list is rebuilt once per change of the loaded postings or of any stored posting (a counter bumped where `FX_POSTS` is cleared, lines 3588 and 3686); the rebuild reads each other squadron's cached postings, about 60 small rows parsed on first read. No roster walk.

**Left out, as today:** a SANS posting set ahead in the old squadron with his move dated after it reads ordinary in the new squadron until the posting runs. A squadron whose war was never opened on that browser has no stored postings.

**Crew lists.** `engine/roster.ts` gets `setWithUs` and `crewOf(unit, iso)` (`rosterOf` cut by `ours`; placeholders kept; nothing installed = `rosterOf`). `rosOn`, `rosterIds` and `signPeople`'s own-people line switch.

**One "may he answer" test.** `mayAnswerOil(row)` in `state/perms.ts`: `inputWhoProblemNow(row, row with one unanswered day set to 0) === null`, with a factory that derives the actor and rows once per list. The who-rule judges every squadron the input touches on any of its days, so one input has one answer. An `own` result is not a pass: his own input reaches him by his own bell and window.
- Bell: `oilPendingFor` keeps `ownOf(row)` unasked (D2621) and adds the test to `filedByHim`, asked last.
- List, save, openers: `oilMineOn(from, to, unit)` = `oilOpenOn` filtered by the test. Read by `OilDayList`, `saveOilDay`, `signAsks`, `oilputback`'s `openNow`.
- Notice: `HOL_LEFT` is handed the line's addressee. His own line counts `oilMineOn`; a line asked about by someone else (`holidayLineAny`) counts the squadron's, as today. The cache key gains the reader.

**What the count does:** "N inputs need an OIL answer" counts what that reader may answer. At 0 his line hides (`noticeLive`). No right is widened.
**Who still answers a shared duty no one-squadron admin may:** an admin of every squadron it touches, which is a master admin or an admin holding Plan of the other squadron. If the filer is neither, only those. It stands on their list and bell line; the publish note still names it.

**Rejected alternative:** cutting inside `rosterOf` (unchanged reasons). Also rejected: making `oilOpenOn` itself reader-aware, since two of its readers need the fact.

## 3. Build plan, in build order (task numbers kept)

**Task 1, R1-2.** Review: no; small, own tests, nothing depends on it.
- 1a first, proved alone: `askFiledOil` takes `unit = WORLD_DOOR ? worldUnit() : pageUnit('own')` before the deferred effect. The test asserts `OILLIST.unit === 'u149'` straight after the filing, then changes the page before the list opens.
- 1b only after 1a is green: `listUnit` drops the notice loop.
- 1c: `openNotice`'s fallback span carries `u: hol.u || n.u`; the list already reads `span.u`.
- 1d: source test over production files only; `test-support/` and tests left out.

**Task 3, the shared test (R3-1 and Astra 5).** Review: yes; permissions, and Task 2 and the list's save rest on it.
- 3a: `mayAnswerOil` and the bell. Fix the stale note in `state/inputsqn.ts` (N9).
- 3b: `oilMineOn`, its four readers, the notice count. Builder checks an access change invalidates the count's cache (test: Plan withdrawn, nothing else touched).

**Task 2, R3-5.** Review: no; rides on Task 3's reader.
- `holidayLineOn(pid, iso, holds?)` keeps looking past a line that fails.
- `bellTap` passes `s => oilMineOn(s.a, s.b, s.u).some(o => o.iid === h.iid && o.days.includes(h.iso))`.
- `oilTap(iid, iso, …)`: `oilStill` also needs `oilPendingFor` to return that same day for the input, and no holiday line to hold it now. After a wait, a changed day or a new cover opens nothing; the next tap decides afresh.

**Task 9, Astra 4 (new).** Review: no; one line in one body, a caller table in the tests.
- In `oilGate`, where `prevRow && holds(prevRow, draft.person)`, the plan is asked of `{ ...prevRow, date, endDate, yr, allday, s, e }` from the draft, so people, stamp and filer are the saved input's. Otherwise as today.
- Callers that keep today's answer: every caller for a one-person input, a new input, or a changed person (`inputedit` 1967, `reqdoor` 280 swap). Callers that get the bell's answer for a saved input of several people or a placeholder: `InputWindow` 413 (bell hand-off), 817, 883, 1331, 1347; `InputsPage reviseOil`; `askOilIfPending`; `inputedit` 1934; `caldrag` 182; `interactions` 1301; `reqdoor` 383, 417.
- Known limit: the several-people save judges the saved people, not ones being added in the window; the bell picks up any new day after the save.

**Task 7, one posting (moved up).** Review: yes; changes who earns OIL in the other-squadron case, and Task 4 moves this code.
- Red first: Astra's examples A and B, each with and without a named commitment, comparing crowd, `sansOn`, the published record and the pending count.
- `availableFor` reads `postingsOf(UNIT)` and the row rule above; the hook takes the day.
- Loaded war equal to the schedule's, and no world door: answers unchanged (table test, written green before this task).

**Task 4, the body, pure move.** Review: yes; OIL-bearing, Tasks 5 and 6 depend on it.
- `withUsOn` as in section 2; `availableFor` calls it.
- (m) is not fixed; its `it.fails` stays. Recorded in [FABLE-READ-FAULTS] (m): a restored man's ordinary days between a hand untick and his archive are now also missing from the crew lists, free all day and CUR CK.

**Task 5, the hook.** Review: no; fallback tested both ways, trivially undone.
- Prove `crewOf === rosterOf` with nothing installed first; then the installed cut fails behaviourally before `wireLeaveWarSync` installs it.

**Task 6, the three readers (R6-4, D4247).** Review: no; three one-token switches; the final reads and the walk cover them.
- "N SANS offering" and the SANS cards: **neither moves.** The count is the cards' pointer (`availHTML`'s own comment), and the cards are filings filtered by `sansFaceShown`, which asks no posting date. Moving the count alone leaves a card under "0 SANS offering". Moving the cards hides a filing for a cause D2341 does not name (he is still SANS that day), and an issued face keeps its frozen cards (`sansFaceShown`'s note, D44), so it needs its own exemption and tests. File both halves (before post-in, after posting-out) with the SANS calendar's counts as one job. Cost meanwhile: on such a day the panel counts him and shows his card while the crew list leaves him out; a card opens the input and is not a drag source.

**Task 6b, only if he says 2A.** Review: no; one filter, own tests.
- In `signPeople`'s `SIGN_MORE` filter, keep a candidate only where he is with his own squadron that day (`withUsOn(homeUnitOf(id, iso), iso)`). The `keep` line is untouched, so a name already signed stays.

**Task 10, the held sign-off (Astra 6).** Review: no. Decided as the host leans:
- `holdStands` also needs the held name to be among `signPeople(sch, undefined, hold.di)`, never passed as `keep`. A hold that fails writes no name on Save or Later; the answers still save; the foot already hides. No new words.

**Task 8, records.** Review: no; Astra's rule lines have their own readers. As before, plus (m)'s note, the filed SANS-cards job, and the "OIL?" sign (below).

## 5. Tests

**Permanent homes**
- R1-2 → `src/ui/msq-oil-list-filed-sqn.test.tsx`
- R3-1, R3-5, Astra 4, Astra 5 → `src/ui/msq-bell-oil-own-sqn.test.ts` (Astra 4's mounted-window case in a `.tsx` beside it)
- R6-4, re-pointed R6-3, held sign-off, 6b → `src/ui/crew-with-us.test.ts`
- Task 7 and the table → `src/leavewar/with-us-one-posting.test.ts`

**By task**
- **1:** squadron asserted at the filing; page changed before opening; answers through Undo and Redo; a member's single filing; one shared war.
- **3:** Plan lost before and after the holiday; Plan cut to View; Plan given back (question and count return); master admin mark taken off; member view; an allowed and a refused duty in one list, "Yes to all" saves the allowed one. Positive cases so silence cannot pass: a shared duty he may answer still rings; N2 (filer keeps his right, a man in it moves: his bell silent, a master admin's list holds it). Astra 8: Ranger's unanswered 142 duty on 15 Jul, moved from 16 Jul, answered from 149 with no right in 142; the answer saves and the question goes. The existing later-duty case stays.
- **2:** Opus M2 and Astra 3, both orders of the notices, each day answered first; a day answered during the "Discard what you typed?" card opens nothing.
- **9:** the host's two orders; an ALL AVAIL filing; a mounted window: press the bell, see the date, answer, read the saved answer; a two-day duty with one answer kept.
- **7:** as listed; no world door (a posted-out man still dropped).
- **4, the table** (loaded war): demo world; each day of two weeks; "+ SANS" on and off; archive, delete, restore, SANS posting run and ahead, move; **SANS posting run, tick off by hand, archived** (today's answer, marked (m)); **the same, then restored**; the row-rule agreement.
- **6:** R6-4 plus an armed seat, Personnel, a day in the following week, ground crew, a posting set ahead (Overseas, Delete, no outcome), "Undo post out", the date moved. R6-3 re-pointed: the crew list, CUR CK and "free all day" assertions are proved red on their own first (pilots −1 and ALL AVAIL already pass today); it keeps "the posting still waits, also after signing in again" and repeats the crew checks after release.
- **Published days, three separate cases:** (a) only the live crew list corrected: issued list frozen, no pending; (b) a man archived who was only behind ALL AVAIL earlier: crowd kept, no pending; (c) a real change behind a placeholder, or archiving a man named on the programme: pending stays. Plus a signature already given on a day with no other reason to go pending.
- **10:** departure moved to Friday behind the open list, then Save, then Later; a completed signature stays.
- **6b:** held last admin who is a master admin; master admin with a posting ahead; one with post-in to come; a Plan holder likewise; a signed name stays.

**Existing tests that change:** `src/lookback/R6-3.test.ts` (D4247); `msq-holidays-own-sqn.test.tsx` "the list the bell's tap opens" (re-pointed through `openNotice`); `astra-plan-4-5.test.ts`'s one line to `oilMineOn`; demo-world counts not listed one by one.

## Roll-call rows changed or added

| Roll-call | Row | Now |
|---|---|---|
| A | `openNotice` fallback | MISSING `u` → 1c |
| A | The single question, from the bell | MISSING for a shared or placeholder input (asks nothing) → Task 9 |
| B | Filer keeps his right, a man in his input moves | Bell silent (Task 3); a master admin or Plan-of-both holder answers |
| B | Holiday list rows, "Yes to all", Save | MISSING the who-rule → Task 3b |
| B | Holiday line's count | Squadron's total → the reader's own (3b) |
| B | Sign-off press, put-back opener | Ask `oilMineOn`, so no empty list opens |
| B | Inputs List "OIL?" sign (`oilSignDay`, `mayEditInput`) | Weaker test; not changed; filed (a press can still end in the save's refusal) |
| B | Publish note, who is told of a holiday | Must not: the squadron's fact |
| C | Held sign-off (`holdStands`) | MISSING → Task 10 |
| C | `SIGN_MORE` half | Open; Task 6b on his 2A |
| C | "N SANS offering" and SANS cards, both halves | MISSING; not changed; filed as one job |
| C | SANS-ahead reader (`sansAheadOf`) | Read the loaded war → home squadron's posting (Task 7) |
| C | Archived then restored, hand untick inside the SANS stretch | Shares (m); not fixed |

## New readings of his words (each a reading)

- D783 (6) "how many inputs are left to answer": left for that reader to answer.
- D782 "every input of that day that needs an answer" on one list: every one its reader may answer.
- D4247 "every screen that plans or counts people" is not applied in this build to the SANS cards and their count.
- D2329 "whenever that day is looked at": by whichever squadron's schedule, the same answer.

## Files changed (complete)

- `src/leavewar/sync.ts`: `askFiledOil`; `oilPendingFor`; new `oilMineOn`; `holidayLeft`; `availableFor` and new `withUsOn`; new `postingsOf` and the counter beside `storedPostings`; `sansAheadOf`; `wireLeaveWarSync`
- `src/state/perms.ts` (`mayAnswerOil` beside `inputWhoProblemNow`), `src/state/notices.ts`, `src/state/inputsqn.ts` (note only)
- `src/ui/topstate.ts`, `OilDayList.tsx`, `oilday.ts`, `oilsign.ts`, `oilputback.ts`, `inputedit.tsx`, `palette-html.ts`
- `src/engine/people.ts`, `roster.ts`, `faceattrs.ts`, `publish.ts`; comments only in `avail.ts`, `validate.ts`
- Tests: the four new homes; `msq-holidays-own-sqn.test.tsx`; the six `src/lookback/` files moved out
- Records: `docs/engine-rules.md`, `ui-contracts.md`, `feature-impact.md`, `file-map.md`, `OUTSTANDING.md`; the People & accounts line is Astra's

## Questions only he can settle

1. Already with him: the three scheduler boxes (Task 6b). All three of Opus W5's cases ride on the one answer.
2. Already waiting: (m), which changes what the Leave War draws.
3. New, for later, not blocking: on a day a SANS man is not with us (before his post-in, or after a posting-out date), should his filed availability card and the "SANS offering" count leave the schedule, and is he told?
4. Standing from revision 1: a drop or typed name on a day he is not with us.

Not checked this round: no browser; `oilputback` and `OilDayList`'s empty-list behaviour read only in part; whether an access change bumps one of the four versions the count's cache reads.

Rulings: none made.

# Part 3 — from revision 1, as changed by Revision 2

## 4. Roll-calls

### A. Openers of the OIL list

| Opener | Names its squadron | List and Save | Undo and Redo |
|---|---|---|---|
| `askFiledOil` (Leave War filing, several inputs) | MISSING | Follow the guess — the fault | Follow whatever was saved; right once named (the test presses both) |
| `tellHoliday` (holiday saved) | Has it (`first.unit`) | Has it, one prop to `saveOilDay` | Has it: the records are that squadron's inputs |
| `openNotice` holiday line | Has it (`span.u`). MISSING in its fallback, believed unreachable because a dead line stops the tap. | Has it | Has it |
| `ui/oilsign.ts` (first sign-off press) | Has it (`UNIT`, checked by `adminOfList`) | Has it (`holdSave`) | Has it |
| `ui/oilputback.ts` (version loaded back, put-back, switch plan) | Has it (`UNIT`) | Has it | Has it |
| The single question (`setOilAsk`) | Must not, because it is the input's own window and its squadron is the input's | Not the list | Not the list |

### B. The bell's OIL readers, by who is looking

The readers are `Shell.tsx` (lights), `bellOn` (lights), `bellTap` (opens), and `oilTap`'s re-check after a wait (resumes). All four read `oilPendingFor`, so they move together.

| Who | His own one-man input | An input he filed for others | Holiday divert (`holidayLineOn`) |
|---|---|---|---|
| Right kept (Plan held) | Has it | Has it: asked, its squadron entered first | MISSING: any line on the date diverts → Task 2 |
| Plan withdrawn | Has it | MISSING: lights and opens on 142 → Task 3 | Has it: 149's lines already left his bell |
| Plan cut to View | Has it | MISSING → Task 3 | Has it |
| Moved man | Must stay asked (D2621); has it, untouched | MISSING for his old squadron's shared filing → Task 3 | Has it: old lines left |
| Master admin | Has it | Has it: admin everywhere | MISSING, same as right kept → Task 2 |
| Admin in the member view | Has it | MISSING for another squadron's (asked whenever the members' switch is on); after Task 3 only his own squadron's | Must not divert: no holiday line is live in that view; has it |

Other ways the bell lights or a question opens:
- Unread lines and holiday lines: has it (`noticeLive` and its right check).
- An input's line told to him as filer: has it.
- Access requests and bug reports: must not change, a different matter.
- The Inputs List's "OIL?" button: has it, the page's own list.
- The OIL list's card: has it, the list's gate.
- A sign-off press: has it.

### C. Places that answer "is he ours on this day"

| Place | Today | The rulings' words | Here |
|---|---|---|---|
| Crew list, nothing picked (Pilots, WSOs) | Home that day, not archived today | D2328 "before his post-in date he is not ours"; D4247 "the crew lists" | MISSING → change |
| Crew list, a seat picked | Same list, then `slotBar` reasons | Same | MISSING → same change; `slotBar` untouched |
| SANS Avail section | Home that day, SANS that day | D2328 names a SANS man; D283 | MISSING → same change; a man posted out as SANS stays |
| Personnel band | Home that day | D2328 "a man" | MISSING → same change |
| Placeholders row | Always | — | Must not, because a placeholder is nobody's |
| Free-crew strip and day panel "free all day" | `rosterIds` | R6-4; D4247 "counts people" | MISSING → change; a published face keeps `snap.ros` |
| Day panel "Aircrew tasked", "Leave / downchit" | Men named on rows; away inputs | — | Must not, because they count who is named or away, not who is ours |
| CUR CK | Home that day, not archived | D2245 "the squadron's own people of that day" | MISSING → change |
| The other three boxes | Own people, then Plan holders and master admins | D2245 | Own-people half MISSING → change. The rest and a given signature must not change. |
| Highlight chips, search | Light pucks already drawn | D2327: the SANS chip goes by today | Must not, because they answer nothing about a day |
| ALL AVAIL and "Who's available" | `availableFor`, frozen once published | D327, D2328, D2329 | Has it; it is the body |
| Leave War counts | The war's own rows | D4247 "stays as built" | Has it by its own reader, in chat 485's files; held to the body by the re-pointed test |
| SANS availability panel and "N SANS offering" | Filed, SANS that day, home | D2328 | MISSING for a SANS man before post-in; not changed here. Hiding a filing needs its telling (D2341). Yours to file. |
| "+ Pucks" and "+ Note" on the Inputs calendar | Today's roster | — | Not the same question; (g), yours |
| `slotBar` | Never asks | D1625 | Must not, because any reason is new words |
| Drops (`ui/drag.ts`) | Refuses only another squadron's man, in generic words | D2243 Q2 | MISSING; not changed → section 7 |
| Typed names | Callsign index; no day asked | — | MISSING; not changed → section 7 |
| Save check (`perms.ts` 7a) | Another squadron's man only | — | Not changed; goes with section 7 |
| Quals, Admin → Users | Home today | D4247 "his sign-in and place on Quals stay"; D308 | Must not |
| Filing pickers, Medical tab, SANS calendar, SANS reminder, Tracker | Home on their own day | — | Different questions; listed for you, none changed |

## 6. Risks, what I did not check, readings

**Risks**
- The demo's Torch is posted out from mid-January with no outcome. He will leave the crew lists, free all day and fresh CUR CK choices on the demo weeks while still standing on programme lines. Correct by the rule, but the owner will see it on the preview, and puck counts in browser tests and the DOM ceilings may move by one.
- Task 4 moves OIL-bearing code. Equivalence rests on the characterisation test and the existing crowd tests.
- In the other-squadron case, "has a war row" is emulated from the stored posting, and the SANS-ahead reader still reads the loaded war. A squadron whose war was never opened on that browser has no stored postings, so the demo's Torch would read as ours there.
- A master admin who is a squadron's held last admin stays offered in the three scheduler boxes (via `SIGN_MORE`).
- Chat 485: if they change `windowFor`, `inSquadron` or the shape of `postOuts`, the body follows them.
- Task 3 runs the who-rule on the bell's draw for each unanswered input he filed for others; if the speed check objects, build the actor and rows once per call.

**Not checked**
- No browser: whether an open crew list repaints when a posting or post-in date is saved or undone; whether a puck can be dragged from one day's list onto another day's line.
- R1-2 not run. Whether `lit` in R3-1 turns false on Task 3 alone.
- `scheduler.md` and `leave-war.md` were read by section and by ruling number, not whole. The other pages, the seams file, all 25 full rows, the three backlog items and the three reports were read.
- `feature-impact.md`, `engine-rules.md` and `ui-contracts.md` not opened.
- The Leave War's count body and `enterSquadron`'s held-war road not read.

**Readings of his words I relied on (each a reading)**
- D4247's "crew lists" covers all four parts of the list on both pages. "Plans or counts people" is built here as R6-4's places only; refusal doors are left out (section 7).
- A posting with no outcome is a departure from its date for the crew lists, as it already is for ALL AVAIL.
- An archived man stays off the crew list on every day, as built.
- "His right to that input" (D2310, D2622, which speak of bell lines) is the save check's own rule.
- If Plan is given back, the question for an input he filed lights again; it is worked out, not a stored line.
- "A holiday notice covering the actual duty" (D2195, D769) means the line's own list holds that input.
- The filing's squadron is the war it was filed on.
- CUR CK does not offer a man before his post-in date, though his sign-in already works (D308).

## 7. One question only the owner can settle

Today is Wed 15 Jul. Lark joins on Fri 17 Jul. After this build, Thursday's crew list no longer shows Lark. The scheduler has Friday's list open and drags Lark's puck onto a Thursday flight, or types "Lark" into a Thursday ground row. What should happen?

- **A.** He lands on Thursday, as today. Nothing says he has not joined.
- **B.** The app refuses, as it already refuses a man who is another squadron's that day. It needs its own words, drawn first (D1625), and the save check must follow.

I recommend B as a follow-up job; this build leaves A. The same answer would cover a man dragged onto a day after his posting-out date.

Rulings: none made.

# The host's decisions (chat 486, 20 Dec 26) — they win over anything above

1. **Revision 2 is accepted**, its three differences from the host included: `oilOpenOn` stays the squadron's fact (the host checked
   its readers `holidayTodo` and `oilUnansweredLine`); the SANS cards and their count do not move here; the posting is his home
   squadron's on the day judged.
2. **Filed, not built:** the SANS cards with "N SANS offering" and the SANS calendar's counts on a day he is not with us, both
   halves; the "OIL?" sign on the Inputs List, whose press can still end in the save's refusal; drops and typed names (§7); (m).
3. **Task 6b waits for the owner's answer (2A or 2B).** Without it, build everything else and leave `SIGN_MORE` untouched.
4. **A last admin's handover** (his words: `raptor-port/docs/superpowers/briefs/2026-12-20-last-admin-posting-answers.md`) is a job of
   its own. Nothing here depends on it: he keeps his sign-in until another admin can sign in.
5. **The six files in `raptor-port/src/lookback/`** are the host's copies. They are moved to their permanent homes in the build and
   the folder goes.

## After the fresh read of Revision 2 (Astra, `raptor-port/docs/superpowers/briefs/2026-12-20-msq-faults-486-plan-read2-astra.md`)

Each was checked in the code by the host. No further read of the plan: the finished code is read blind by four.

6. **Task 3, his own one-man input on his list: accepted.** `mayAnswerOil` also passes a sole-person input of the reader's own whose
   who-rule result is `own`, since the save lets that answer-only change through (`inputBreach`). The list keeps its own admin check.
   Test: Hunter, 142's admin moving to 149 on the 16th, a duty naming only him 15-17 Jul filed by someone else, the 15th a 142
   holiday: his 142 list offers Wednesday, the save takes it, Friday is untouched. In the member view `mayEditInput` stays asked.
7. **Task 3b, which list opens by itself: accepted.** `tellHoliday` writes every notice as today, then opens the first run with
   something its maker may answer, and none where there is none. Record: where nobody in one squadron may answer a shared duty, the
   publish note can be the only reminder.
8. **Task 3b, the count:** the kept number has separate keys for a reader's own count and the squadron's. Giving Plan back restores
   the question, not an old notice that left his bell; test the two apart.
9. **Task 9, who the question is priced for: accepted.** `oilGate` prices the people the save will leave, in their saved order. The
   default, for a saved input whose people are not being changed, is the saved people. `InputWindow` 817 hands it the window's people;
   `reqdoor` 280 hands it the joined or swapped list; `reassignInput` the replaced one. A new sole person is asked afresh, as today.
   Tests: Ranger removed from a duty shared with Rocky, a 149 holiday: nothing asked; someone added; two different thresholds.
10. **Task 7, questions with no day: they keep today's answer exactly** (the loaded war's waiting posting, no home check). Only a
    question about a day changes. This replaces Revision 2's "judged on the posting's own first day". A man who leaves and comes back
    around a SANS posting, and filing for another squadron's man, stay as today and are filed.
11. **Task 5 is reviewed with Task 4** (Task 6 rests on both).
12. **Files added to the list:** `src/ui/InputWindow.tsx` (the people handed to `oilGate`, nothing else), `src/ui/reqdoor.ts`
    (the same), `src/ui/msq-guard-rollcall.test.ts` (its two written copies of `oilTap`'s retry call follow the new call; no
    assertion loosened).
13. **Filed, not built:** a second tap on the bell for a duty whose window is still open may ask nothing (claimed, not reproduced);
    the list's foot naming other schedulers' bells where none of them may answer; a held sign-off lost when the list empties behind it.
