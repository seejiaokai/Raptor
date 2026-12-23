<!-- Chat 486: a fresh blind Opus's challenge of the plan, 20 Dec 26, as handed back -->

**Challenge of the chat 486 plan (fresh Opus, blind)**

No file was changed and nothing committed. No handoff block was in my context. I ran all five look-back tests, one file at a time. No fix exists yet, so every failure under "Findings" is traced in the code, not run.

## Findings

### Must change before building

**M1. Task 4: the body as described can change who earns OIL in one order, and the characterisation table does not cover it.**
- **Cause.** In `leavewar/sync.ts availableFor`, the `sanPo` days count only through `flewAsSans`, which first needs `sansWithUs`. That means he is SANS that day and named. §2 says the stretch "still counts" and that "SANS only when planned" stays outside the body, so this gate has no stated home.
- **Case.**
  1. Hex is posted out as SANS from 10 Jul, and it runs.
  2. An admin unticks SANS on Quals on 20 Jul. `sansStop` ends his SANS days, but the posting record is untouched.
  3. He is archived on 30 Jul. `savedSansRun` still matches, so `archivePerson` stores `sanPo` [10 Jul, 30 Jul], and `stintClosed` leaves his window ending 9 Jul.
- **Wrong result.** On 25 Jul today's code answers "not ours", because he was not SANS that day. A body that tests only "iso inside `sanPo`" answers "ours". The crowd of 25 Jul then gains him, and a 25 Jul published after the archive would read pending (D44, D45).
- I found no existing crowd test with this order (titles searched; not every body read).
- **Change to the plan.**
  - Task 4 states that the `sanPo` stretch counts only where `sansOnP(p, iso)` or the posting-ahead test is true. The "named that day" half can be dropped safely, because `availableFor` has already skipped an unnamed SANS man.
  - Add this order to the characterisation table, archived and then restored.
  - File separately that today's answer already looks wrong by D327: before the archive he counted on 25 Jul as an ordinary man. Do not change it silently inside a task labelled "no behaviour change".

**M2. Task 2: `holds` checks the input but not the day, so R3-5 survives for a duty that crosses a move.**
- **Setup.**
  - Ranger is a 142 admin with Plan of 149, and his move to 149 is saved for Mon 20 Jul.
  - He files his own all-day duty for 17–20 Jul.
  - 149 makes 17–20 Jul a holiday, and 142 does not.
- **Action.** He taps the bell.
- **Wrong result.**
  - `oilPendingFor` returns Sat 18 Jul, which is 142's day. The 149 line covers 17–20.
  - `oilOpenOn(17, 20, 'u149')` contains the input, but only for Mon 20. `.some(o => o.iid === h.iid)` is therefore true and the tap goes to the bell's list.
  - The 149 list never offers Saturday. If he presses Later, every tap hides the Saturday question again.
- **Change to the plan.** Use `.some(o => o.iid === h.iid && o.days.includes(h.iso))`, and add this case as a test.

### Worth changing

**W1. Task 7: `availableFor` will still read the wrong squadron's posting when SANS is set ahead.**
- **Cause.** The plan moves membership to `storedPostings(unit)`, but `availableFor` also needs the posting for its own "SANS ahead" check. Today it takes that from `getState().postOuts`, the loaded war. §6 names only the SANS-ahead reader (`sansAheadOf`) as still reading the loaded war.
- **Case.** 142's war is held and 149's schedule is in view. Osprey is posted out as SANS from Fri 17 and is not planned on Sat 18. The body says "ours", since SANS closes no window. `availableFor` finds no posting and treats him as an ordinary man, so he is counted unplanned, against D2329. The crew list likewise keeps him among the WSOs or pilots.
- So host decision 2 ("the posting half closes here") and Task 7's "matches what 149's own admin sees" are false for this man.
- **Change.** `availableFor` takes the posting from the same per-unit source as the body. `sansAheadOf` either reads the schedule's squadron too, or the plan records that half as still open. Task 7's test includes a SANS posting ahead.

**W2. Task 4: say what happens with no world door.**
- `storedPostings` returns an empty record when `WORLD_DOOR` is null, and the code's own rule there is "one war, shared". A body that tests only `unit !== worldUnit()` would call every posted-out man ours in that set-up, where today he is dropped. Task 1a allows for the missing door; §2 does not.
- **Change.** Read the loaded war where `!WORLD_DOOR || unit === worldUnit()`.

**W3. Roll-call C: "N SANS offering" is recorded only for the post-in half. The posting-out half is D4247's own subject.**
- **Cause.** `ui/html.ts availHTML` counts through `rosterOf`, so a posting date is never asked.
- **Case.** On Wed 15 Jul a SANS man with availability filed for Sat 18 is set to post out Overseas from Fri 17. After this build, Saturday's crew list leaves him out of SANS Avail while the day panel still says "1 SANS offering". The two disagree on one page.
- D4247 says "every screen that plans or counts people". Host decision 3 rests on D2341, which is about a day that stops being SANS, not a departure.
- **Change.** Either switch that one count to `crewOf` (a number, no new words), or have decision 3 name the posting-out half as a known departure from D4247. The SANS calendar's counts (`ui/SansCal.tsx`, `ui/SansDay.tsx`, through `unitPeople`) belong in the same filed item.

**W4. The question to the owner (§7) should not present the posting-out half as open.**
- D4247's row lists "the man accepted on a flight" among the evidence, and its rule covers screens that plan. The plan does name "refusal doors are left out" as a reading, which is right.
- **Change.** When put to him, say that D4247 already treats a posted-out man as gone. What is open is the refusal's words, plus the case before a post-in date.

**W5. Decision 5 (`SIGN_MORE`) is wider than "a held last admin".**
- **Cause.** `state/sign-more.ts` adds every master admin, whatever his dates.
- **Case.** Once `signPeople`'s own-people half is cut, any master admin with the Scheduler tick and an ordinary posting ahead, or a post-in still to come, is removed from the day's people. The second half then adds him back in SKED CK, PLANNED BY and APPROVED BY.
- **Change.** Put all three cases in the question, so one answer settles them.

### Notes

- **N1. Task 1b hides 1a from the behaviour test.** With 1b in, an unnamed list falls back to the page's own squadron. That is 149 in `R1-2.test.ts`, so the test would go green without 1a. Only the source-reading test (1d) then pins 1a. Build and prove 1a first, or assert `OILLIST.unit === 'u149'`.
- **N2. Roll-call B lacks one row: the filer keeps his right, but a man in his input moves.**
  - Hunter files for Ranger and a colleague for 17–20 Jul, and Ranger then moves on the 20th. Task 3 silences Hunter's bell.
  - That is consistent with the rule. The commit gate (`inputUnitViolation`) already refuses his answer, from the list as well.
  - The unanswered input then rings nobody who can act except a master admin or a Plan holder. Add the row and a test so it is a known outcome.
- **N3. The re-pointed R6-3 will have assertions that already pass today** (pilots one fewer, absent from ALL AVAIL). Its red must come from the crew list, CUR CK and "free all day". Prove those red first.

## First tests: do they fail for the stated reason?

| Test | Result today | Reason matches the plan |
|---|---|---|
| R1-2 | Red. Answers land as [1, 0], not [0, 2], on save and on Redo. | Yes. The plan had not run it. |
| R3-1 | Red, in 2 of 2 cases | Yes |
| R3-5 | Red. The list opens and the question does not. | Yes, but it would pass with M2 still present. |
| R6-4 | Red on 16 Jul, on all four screens | Yes. It covers post-in only. It does not test ground crew, an armed seat or a posting set ahead; §5 lists the first and third, so add the armed seat. |
| R6-3 | Red on the old expectation only (4 against 5, 3 against 4) | Yes |

## Checked and found sound

- **Published days.**
  - `snap.ros` is written in `freezeWarn` and drawn, and I found no reader that compares it. `signRoleOk` and the binding do not read `signPeople`.
  - An existing signature stays through `keep`. Insights uses the frozen list on published days.
- **Man cases in `withUsOn`, loaded war, read against `windowFor` and `inSquadron`.**
  - Covered: post-in ahead, restored gap, held Overseas or Delete, SANS run or ahead, Delete run, ground crew, no war row, moved between squadrons, and an empty war before it is loaded.
  - All are sound apart from M1.
- **Task 3 by role.**
  - Right kept, Plan withdrawn, Plan cut to View, a moved man's own input, master admin, member view, member filer, a placeholder input and no session are all sound.
  - `inputWhoProblemNow` is the same body the commit gate uses. `oilTap` re-reads the same list after a wait.
- **Openers of the OIL list.** The five in roll-call A are all there are outside tests.
- **Callers.** `rosterIds`, `signPeople` and `rosOn` have no others. The next-week preview keeps a cached drawing but draws no crew list or free-crew count, so its key needs no change.
- **The rejected alternative** (cutting inside `rosterOf`) is rightly rejected.

## Not checked

- No browser run. I did not check whether an open crew list repaints after a posting is saved or undone, and did not count end-to-end or DOM-ceiling changes.
- I did not read the look-back reports, the scenario reports, or anything under `D:/raptor-work/486/out`.
- I did not run the existing crowd tests or the full suite.
- I searched the rulings pages by number and did not read them whole.
- Speed was not measured.
