# The lighter helper: what a Claude helper carries at its start ([LIGHT-HELPER], chat 587, 25 Dec 26)

## His words

- 25 Dec 26, to chat 587, after its report recommended a lighter kind of helper, to be set up after the reset of 28 Dec,
  and asked "Should a lighter kind of helper be set up after Monday's reset?": *"fable what do u think of what we can
  leave out. anyway im going to reset my usage soon u can continue work"*.
- The agent's readings: a fresh Fable gives its own view of what can be left out; the work goes on now, not after
  Monday; it still goes live only on his "merge live".

## Measured (25 Dec 26; scripts and output in `D:/raptor-work/587/helper-start/`)

| Type, same small read-only task | First step, tokens | Rule files loaded |
|---|---|---|
| general-purpose, the usual one | 95,860 | all |
| a narrow type: Read, Write, Edit, Bash, Glob, Grep | 44,284 | all, the same |
| Explore | 52,481 | none, so ruled out |

- Of the 95,860: rules and memory index 35,106, skills list 9,181 (both the app's meter); names of tools not loaded
  about 23,000 and tool descriptions about 20,000 (both worked out from the differences between the three).
- 777 of 837 helpers of the last 3 days used only the shell, read, write, edit, search, stop, monitor and message tools.
- Estimated saving 12.5% to 14% of helpers' input cost, about 7% to 8% of helpers and chats together.

## Fable's view (a fresh Fable, high, given the figures without the host's recommendation, 25 Dec 26)

- Leave out lists and tools only: the skills list, the names of unloaded tools, connected apps, browser pane tools and the
  tool that starts helpers. Keep every rule file and the memory index. The one switch, `omitClaudeMd`, drops all of
  them; about 9,000 tokens of them a helper seldom needs, but shortening those pages is the rules diet's job.
- Add the two web tools (42 helpers used them, about 1,000 tokens). Keep design, mock-up and wording jobs off it, and
  helpers that start helpers. Move jobs over in stages: chores, documents and rule checks first.
- Its corrections to the figures: the real start is nearer 48,000 to 50,000, since the measured type lacked six of the
  tools; so the lower saving, 12.5% of helpers' input cost, less the design jobs. The usual start was 107,849 at the
  middle over the 3 days against 95,860 in the trial; not traced.

**Two larger things it named, both re-run by the host:**
- **What piles up during a job costs more than the start:** of all that helpers carried, step by step, 66% piled up and
  34% was the start. 6,075 of 56,697 tool results were over 20,000 characters, and held 74% of all result text.
- **Area rules reach few helpers by themselves:** they load only when a file is opened with the Read tool. Of 533
  helpers whose shell commands named the app's code, 432 loaded none. The host's own, wider count: 438 of 543, but 402 of
  those named a rules file in a shell command. How much of it they read was not checked.

## Built on this branch, not live

`.claude/agents/raptor-helper.md`. Its instructions cover the second point (open the first file of each area with Read)
and touch the first (long output to a file).

**Not tested yet, and why.** Neither chat 587 nor the fresh chat 588 was offered it. A desktop chat in a copy reads helper
types, skills, hooks and settings from the main folder on C, not from its copy; only `CLAUDE.md` and `.claude/rules/` come
from the copy (https://code.claude.com/docs/en/worktrees, "What worktrees share with the main checkout"; read by chat 588
and by a second helper). So a new type on a branch cannot be tried from that branch, and after the merge it reaches chats
only once the main folder is brought up to date: 23 commits behind `main` on 25 Dec 26, none of them touching
`.claude/settings.json`, hooks, agents or skills. A Claude run from the command line, its tools approved beforehand, was
refused by auto mode ("Undermining Oversight") and not tried another way.

**Put to him 25 Dec 26:** may the file sit in his personal Claude folder, `C:/Users/User/.claude/agents/`, for the test only? Every
new chat in all his projects is offered it until it is taken out. Report: `D:/raptor-work/587/helper-start/test-report.md`.
From the docs, not tested: the thinking level given in the call beats the one in the file.

## The test, once chats are offered the type

1. **Tools.** One `raptor-helper` (Opus, high): its first-step size, by `D:/raptor-work/587/helper-start/trial.mjs <id>`; the
   rule files it sees; whether PowerShell, a background command stopped by TaskStop, Monitor, SendMessage, WebFetch and
   WebSearch each work. These five or so load through ToolSearch in the usual type, which this one lacks. If one is
   missing, add ToolSearch and measure whether the lists come back.
2. **A real low-risk job, side by side.** The draft rule below, checked by one `raptor-helper` and one `general-purpose`, same
   brief, blind to each other: anything dropped, added or open to misreading, against his words above and the rulings it
   touches (D4550, D4486, D4341, D4365, D1735). Compare what each found and what each cost.
3. **Pass:** every tool works, the same rules load, the start is under 55,000, and it finds what the usual one finds.

## First draft rule (set aside 25 Dec 26 by the test below; never recorded)

> A helper whose job needs only the shell, files and web pages is started as `raptor-helper`. It loads every project rule
> but not the lists of skills, connected apps and rarely used tools, so it starts at about half the size. The agent's
> readings: chores, documents, records and rule checks use it now; walks by script, code reads and security reads only
> after one run of the same brief beside `general-purpose` finds as much. Design, mock-up and wording jobs, a browser pane or
> connected app, and a helper that starts helpers stay on `general-purpose`. No rule or needed read is left out to save tokens.

Home: How we work, §Who does what. With it: a file-map row, a backlog item for the staged jobs and the pile-up, and one
line to the running chats once live (D4401).

## The test, and what it changed (25 Dec 26)

His yes, in chat 588: *"Yes, for the test"*, to the file sitting in his personal Claude folder for the test only. Chat 589 ran it
and took the file out; chat 587 checked that it is gone. Full report: `D:/raptor-work/587/helper-start/test-report-2.md`.

- **Met:** every tool tried works (Write and Edit not tried); the same seven rule files and memory index load; the start is
  52,951 and 52,821, against 96,295 for the usual type on the same brief.
- **Met in part:** on the same check of the draft rule it found the eight main faults but missed two real ones that the
  usual type found (D1410, and "finds as much" passing on a change with no fault). Input cost 26% less, time 4 min 52 s
  against 2 min 29 s. One run each, so it may be chance.
- **Opening one engine file with Read loaded about 75,000 to 80,000 tokens of area rules,** more than the 43,000 saved.

**So checking a rule line stays on the usual type** (the host's call, against chat 589's "good enough"): it is a needed read (D4349),
and the lighter type found less on just that job (D68).

**Where the saving is** (`kinds.txt`: 819 helpers of 3 days, sorted roughly by the short description each was given; share of
all their input cost, at most):

| Kind of job | Helpers | Saved at most |
|---|---|---|
| Reads, reviews and checks | 553 | 7.0% |
| Builds, fixes and redesigns | 146 | 4.9% |
| Look-ups, records and chores | 27 | 0.4% |
| Walks and their lists | 41 | 0.6% |
| Not sorted | 52 | 0.8% |

**What piles up is mostly needed** (`pileup.txt`, estimated from each step's growth): opening code and other files 52%, the
helper's own words and commands 30%, rulings and documents by shell 8%, git 4%, test and build output 4%, the same long
answer fetched twice near nothing. No cut is proposed there: it would trade needed reads for tokens (D68, D1735).

**Recommended to him:** no release for chores alone, since a rule every chat loads is not worth 0.4%. One more trial, after his
usage resets: one small real build, the same order to both types, both read by the same reader. If the lighter one is as
good, builds move to it. Code, security, plan and rule reads stay on the usual type; to move a code reader, D1410's test
set would first have to be built. If he would rather not, the type and this branch are dropped.

**His answer, 25 Dec 26, to chat 587:** *"Yes, one build"*, to "Try the lighter helper on one small real build after your reset?",
told that both kinds build the same thing, one reader compares them, and the helper file goes back into his personal Claude
folder for the trial and comes out afterwards. One trial only; what goes live stays on his "merge live".

## The build trial (ready, waits for his usage to reset)

**The job:** [BOARD-COUNT-HELD], from the backlog: on the board, an ALL AVAIL item moved from 10:00 to 20:00 keeps its old
count while the caret stays in that section. Small, older, nothing new on screen, no answer of his needed. On 25 Dec 26 the
open branches `claude/msq-guard-496`, `claude/undo-row-stuck-570` and `claude/draft-count-handover-360` change the same files
elsewhere, not `SchedBoard.tsx` lines 432 to 492; look again before starting.

**How it runs, in one fresh chat** (chats open before the file is there may not be offered the type):
1. The host copies `.claude/agents/raptor-helper.md` to `C:/Users/User/.claude/agents/` before that chat opens, and takes it out when
   the last helper has ended, pass or fail.
2. Two copies of the project in `D:/raptor-work/<chat>/`, cut from the same commit of `main`, each with its own packages.
3. One `raptor-helper` and one `general-purpose`, Opus 5.6, high, the order below word for word but for the folder. Neither is told of
   the other or of a trial.
4. The host runs each one's tests on both builds, and once on the code before the fix, where they must fail.
5. One fresh Opus on `general-purpose` reads both changes as X and Y, in an order drawn by chance, not told which helper made
   which: does it fix the fault, what does it break, which rulings does it miss, which is better and why. The host
   reproduces each fault it names.
6. `trial.mjs` gives each builder's start; the host adds steps, input cost, time and the area rules each loaded.

**The lighter type passes** if its build has no reproduced fault that the other lacks, it followed the area's rules as well, and its
input cost is lower. One run cannot prove more than that; he is told so. **Neither build goes live from the trial:** the better one
stays on its own branch and takes the ordinary checks and his "merge live".

**The order:**

> Fix [BOARD-COUNT-HELD] in the copy of the project at `<folder>`; work only there. On the board, while the caret is in a
> section, the count on that section's ALL AVAIL item stays old after its time changes: on a Saturday, an item moved from
> 10:00 to 20:00 keeps 45, through Tab, until a press elsewhere makes it 46. Cause, as filed: `raptor-port/src/ui/SchedBoard.tsx`
> holds back the section that holds the caret. Wanted: the count is corrected in place at once, as the wave header's clock
> already is (search "W16" in `raptor-port/src/ui/html.ts` and `SchedBoard.tsx`), while the caret, what is being typed, its undo and
> the scroll stay as they are. Check whether the filed cause is right before you build. ALL behaves as ALL AVAIL does.
> Read the project guide, and the scheduler's and the screen-design rules, before you change anything. Write the failing test
> first and see it fail, then fix it and see it pass. Look for the same fault elsewhere on the board and in the week view, and
> name what you find without fixing it. Run only the test files your change touches, one at a time; no full suite, no
> browser suite, no push. Make at most one wait in a step, 4 minutes at most, then look (D4550). Commit in that copy. Report:
> the cause, what you changed and why, the tests with their results before and after, the rulings you followed, what you did
> not check.

**Started 25 Dec 26, before the reset, on his word:** *"just start ill reset halfway"*, told the week stood at 98% and that the
trial could be cut off partway. It runs in its own chat; its report goes to `D:/raptor-work/587/helper-start/build-trial-report.md`.

## The build trial's result: dropped (25 Dec 26)

Full report: `D:/raptor-work/587/helper-start/build-trial-report.md` (chat 591). Chat 587 recounted both costs and read the saved runs.

| | Lighter | Usual |
|---|---|---|
| Start, tokens | 52,636 | 96,108 |
| Steps | 40 | 33 |
| Input cost, plain-token units | 1,496,890 | 1,451,240 |
| Fixes the fault, for ALL AVAIL and ALL | yes | yes |
| Fault a person can meet that the other lacks | one, small | none found |

- **It fails the plan's measure on two of three marks:** one reproduced fault, and 3% dearer. It followed the area's rules as well.
- **Why the smaller start did not pay:** it took seven more steps, and late in a build one step costs about 30,000 to 38,000. So the number of
  steps decides a build's cost, not the start. One run each, so chance is not ruled out; but the most it could have saved was 4.9%.
- **Dropped,** as he was told it would be if it failed. The type's file is taken off this branch; it never went live. Its text
  stands in this branch's history (commit 46b92ea376).
- **For a next trial of two helpers side by side:** give each its own scratch folder in its order. These two shared one, and the lighter one
  emptied a file of the other's and read a few lines of its output, ten minutes after its own fix was written.
- **A new helper type cannot be tried from a branch:** desktop chats read types from the main folder on C or his personal folder.
