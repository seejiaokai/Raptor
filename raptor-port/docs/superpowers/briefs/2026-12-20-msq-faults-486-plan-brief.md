# Design and build plan: four faults and the crew-list piece (chat 486, high risk)

You are a fresh Fable. Design the fix and write the build plan. GPT-6.3 Astra builds from it, chat 486 (Opus) hosts.
Change no file, run no browser, start no server; you may run one unit test file at a time from `raptor-port/` with
`npx vitest run <one file>`. Working folder: C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e
(branch claude/msq-faults-486, at 3a09f0d439 plus five uncommitted test files in `raptor-port/src/lookback/`).

## The five pieces
1. **R1-2** - filing CSE etc. for several men on one squadron's Leave War opens, and Save answers, ANOTHER squadron's OIL
   list. Cause as reported: `leavewar/sync.ts askFiledOil` gives the list no squadron; `ui/OilDayList.tsx listUnit` then
   guesses from a bell notice; `ui/oilday.ts saveOilDay` writes against the guess.
2. **R3-1** - an admin whose Plan of 149 was withdrawn (or cut to View) still has 149's duty light his bell and open on 142
   (`leavewar/sync.ts oilPendingFor` `filedByHim`; `ui/topstate.ts bellTap` / `oilTap`). A MOVED man keeps his own question.
3. **R3-5** - a 149 holiday line on a date hides a 142 OIL question of his own on that date (`state/notices.ts
   holidayLineOn` ignores the squadron; `ui/topstate.ts bellTap`).
4. **R6-4** - a man is offered for crew, "free all day" and CUR CK on days before his post-in date
   (`ui/palette-html.ts rosOn`, `engine/faceattrs.ts rosterIds`, `engine/avail.ts availByWave`, `engine/publish.ts
   signPeople`). ALL AVAIL (`leavewar/sync.ts availableFor`) already reads it right.
5. **D4247** - the crew lists of Edit Schedule and the Scheduler Board leave a man out from his posting-out date, a held
   last-admin posting's too, and one posted out ahead the same, by the day listed, as "Who's available" does. His sign-in and
   place on Quals stay. The Leave War's count stays as built. `src/lookback/R6-3.test.ts` holds the OLD expectation D4247
   overturned: plan its re-pointing to D4247, never a "fix" the old way.
Causes above are claims from an earlier read: check each in the code. All five tests fail today, confirmed by the host.

## Read first
The rules pages `.claude/rules/decisions/{how-we-work,scheduler,oil,people-accounts,leave-war}.md`, `.claude/rules/seams/leave-war.md`,
`raptor-port/CLAUDE.md`. Full rows (shell grep, `grep -h '^| D4247 |' .claude/decisions-full/*.md`): D4247, D306, D308, D2328,
D2313, D2329, D2338, D2340, D327, D321, D283, D2243, D2245, D2195, D782, D804, D769, D2197, D2201, D2310, D2621, D2622,
D44, D45, D4242. `OUTSTANDING.md`: [C389-MSQ-FAULTS], [UNDO-REFRESH-ANSWERS] item 1, [FABLE-READ-FAULTS] (n), (p), (r).
The reports: D:/raptor-work/486/raptor-port/docs/superpowers/briefs/2026-12-13-c389-look-back/reports/R1-read.md (2), R3-read.md
(1, 5), R6-read.md (3, 4).

## What must not happen
- Nothing on a published day changes or reads pending because of this fix (D44, D45). `rosterIds` also feeds `snap.ros`
  (frozen at publishing) and `validate.ts` about line 2131: say what each does before and after, the working copy included.
- A signature already given, and the Plan holders and master admins the boxes also offer, stay offered (D2245).
- From his post-in date a man stays offered however far ahead the day is. A SANS man posted out as SANS is not gone. A man
  archived, deleted, restored, or moved between squadrons is read on each day by his stints, as `availableFor` reads him.
- The engine never imports `leavewar/` or `state/`; an answer arrives by an installed hook, as `setSansAhead` does. Never a
  second answer to "is he with us on this day": one body, `availableFor` reading it too with its result unchanged.
- The war loaded may not be the schedule's squadron ((n)): say how your body answers then.
- Speed: the crew list asks about 60 men a paint. No walk of the roster inside a walk.
- Nothing new a person sees (a mark, a note, a word). If a piece needs one, stop that piece and say so: it is drawn first (D1625).
- Chat 485 is changing `postingOutWhy` and the restore refusals in `leavewar/sync.ts`, and the Leave War's windows and store.
  Touch none of those. Expected files here: `leavewar/sync.ts` (askFiledOil, oilPendingFor, availableFor, wireLeaveWarSync),
  `ui/topstate.ts`, `state/notices.ts`, `ui/palette-html.ts`, `engine/{avail,faceattrs,publish,roster,people}.ts`. Name any other.

## Roll-calls to make (no blank cells: has it / must not, because / MISSING)
A. Every opener of the OIL list (`setOilList`) and whether it names its squadron through list, Save, Undo and Redo.
B. Every reader of `oilPendingFor` and `holidayLineOn`, and every way the bell lights or opens a question, for: right kept,
   Plan withdrawn, Plan cut to View, moved man, master admin, admin in the member view.
C. Every place that answers "is he ours on this day": both crew lists (nothing picked, a seat picked, SANS section, Personnel),
   free-crew strip, day panel, CUR CK, the other three boxes, highlight chips, search, SANS availability panel and its
   counts, "+ Pucks", `slotBar`, drops and typed names. For each: today's rule, the ruling's words, and whether to change it
   here. Include a place outside the five pieces only if it asks the very same question; otherwise list it for the host.

## Give back, in your final message (it is your report; write no file)
1. Each cause, checked or corrected, with file and function. 2. The design, and one rejected alternative with its reason.
3. The build plan as tasks in order: files, functions, exact behaviour, the failing test for each first. 4. Roll-calls A-C.
5. Tests: where the five move to live for good (their names keep the rulings), each further case worth a test, and existing
tests whose expectation must change, each with the ruling that allows it. 6. Risks, what you did not check, and every reading
of his words you relied on, marked as a reading. 7. Anything only the owner can settle, as one question with a worked example.
