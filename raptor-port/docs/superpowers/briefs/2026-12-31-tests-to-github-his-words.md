# Grouped and slow tests to GitHub, and the PC's queue — his words (31 Dec 26)

Saved as he said them. The rule lines are written from these and checked by a fresh Opus before they are recorded (D4349).

1. *"I find my computer constantly overloaded and chats are like still waiting for one another. Is there anyway we can optimise the workload to bring more off this computer so that work progresses faster?"*
2. *"And now i have github pro version which has 40 computers to use. I would like to optimise the use of that more"*
3. *"fable and astra what do u think"* (of the first proposal: a small test goes to GitHub once it would wait over about 2½ minutes; single browser tests; browser break tests)
4. *"Honestly claude cloud or github the app looks pretty similar to our app right? So do u agree that most of it can be offloaded ?"*
5. *"start sending the grouped and slow tests to github"*: his go for step 1.
6. *"For the queue it isn't fair because sometimes it's better to progress the shorter tests first then the longer test if they are being held up right? And it's for up to the chats to decide. Thoughts?"*: a question about step 2, not a ruling until he answers what is put to him.
7. *"Yes, shorter first"* (31 Dec 26), to "Shall the PC run shorter tests first, with a limit so long ones still get a turn?". Told: any test that has waited about 2 minutes goes next, whatever its length; the PC decides the order by itself from the times the project already lists, not the chats, who still decide what to run and when; both figures are tested against the saved records before building; it belongs to step 2, after step 1. The other choice was "Let chats decide".
8. *"If u can tell all chats currently on how to work so we can save time now u can do so."* (31 Dec 26): done the same night, to the seven Raptor chats then working, by way of today's tools: `D:/raptor-work/pc-load-31dec/HOW-TO-NOW.md`.

9. *"yes build the old way with the extra check"* (31 Dec 26), to "Shall I build D with these three parts, or do you want A instead?", after *"If we revert to the old design on this aspect what's the old way of doing things"*, *"Astra what do u think"* and *"Fable what do u think"*. The three parts as put to him: (1) the old refusal comes back: two or more test files named in full are always refused, wherever typed, and the part of the guard that guesses the folder comes out; (2) a check in the sending tool: a helper that sends from inside its own copy without naming that copy is refused, and the result also says whose code was tested; (3) the chat writes the exact send line into each helper's order. Told: nothing hands the chat a ready-made line, so a wrong one is still possible; part-typed names in the wrong folder stay as they are today, uncounted (Astra would refuse them, Fable not; under 5 a day, none seen in a wrong folder); the rest of the job stays as built; the smaller faults go in the same build; fresh readers then check it.
10. *"C"* (31 Dec 26, 11:57), to "Question 1: should rare ways of typing several test names stay as known gaps in the guard?", after *"Astra what do u think"*. The choices as put to him: A. Known gaps (the chat's recommendation): I list them all and add nothing more to the guard. **C. Astra's way: I close the three simple ones, list the rest, and stop there.** B. Close them all: I teach the guard every one, with more rounds of checks. Told: such a run starts without booking a place and can slow his PC, only from an older copy of the app or the wrong folder (in the app's own folder the test program still catches it); of about 1,800 test commands in three days none used one; all of them get past the live guard too; any gap left is an exception to his "refused wherever typed", and the guides should say so plainly; C costs a small build and one more check. Astra's three: two other ways of starting the test program (`npx -c "…"`, `yarn`), and for the launcher a test command inside another command.

## What he had been told when he gave his go (5)

- **Step 1:** groups of tests and known slow ones go straight to GitHub, from helpers too; the limit of 3 sends at once rises to about 10. One short test while fixing something still runs on his PC. The risk: more sends could slow the full checks that merges wait for; full-check times are compared before and after. The PC starts recording which test files ran.
- **Step 2:** the PC serves small tests in order, and frees a dead test's slot sooner. Riskier: it changes the booking code every chat uses. **Step 3:** browser tests, then browser break tests, get a route to GitHub. **Step 4:** a trial of more than four small slots.
- Nothing goes live without his "merge live". How much time each step saves was not known.

## The figures, 24 hours to 31 Dec 26, 01:12 (from the PC's own record; the scripts and the saved records: `D:/raptor-work/pc-load-31dec/`)

- Single unit test files: about 3,300 runs, 46.9 hours added up; 660 of them over 1 minute took 32.7 hours, 216 over 2½ minutes took 21.6.
- Waits for those: 1,097, 22.75 hours added up over all chats and their helpers; 17.3 hours overlapped another wait of the same chat; 3.85 hours came after the first 2½ minutes. 46 gave up at 5 minutes, 16 of them overtaken by later asks.
- 105 of the 171 waits over 2½ minutes came from helpers' spare copies, which cannot send (no commit shared with `origin/main`).
- GitHub: 5.4 of 40 machines busy on average, none in use 47% of the day, 36 or more 2%. One file sent: 1.3 minutes (median) on GitHub, the push not counted.
- `raptor-port/src/testing/unit-times.ts`: 76 of 1,628 files take over a minute on GitHub.
