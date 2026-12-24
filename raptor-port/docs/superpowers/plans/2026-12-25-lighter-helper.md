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

## Draft rule (not recorded; number taken when it is, D4552 free on 25 Dec 26 on every branch)

> A helper whose job needs only the shell, files and web pages is started as `raptor-helper`. It loads every project rule
> but not the lists of skills, connected apps and rarely used tools, so it starts at about half the size. The agent's
> readings: chores, documents, records and rule checks use it now; walks by script, code reads and security reads only
> after one run of the same brief beside `general-purpose` finds as much. Design, mock-up and wording jobs, a browser pane or
> connected app, and a helper that starts helpers stay on `general-purpose`. No rule or needed read is left out to save tokens.

Home: How we work, §Who does what. With it: a file-map row, a backlog item for the staged jobs and the pile-up, and one
line to the running chats once live (D4401).
