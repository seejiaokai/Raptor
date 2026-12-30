# Grouped and slow tests go to GitHub: the build plan, step 1 (31 Dec 26)

**His go, D4851:** *"start sending the grouped and slow tests to github"* (31 Dec 26; his words and what he was told:
`raptor-port/docs/superpowers/briefs/2026-12-31-tests-to-github-his-words.md`).
**Not in this plan:** the PC queue's order (step 2), dead slots, browser tests, more slots, the wider full check (D4700).
**Not tried:** a send. Only code, guides and saved records were read.

## What is wrong today

In 24 hours: 3,291 runs of one test file, 46.9 h; 1,097 recorded waits, 22.75 h.

1. **Slow files count as small.** 654 runs of 60 s or more (20%) took 70% of the time.
2. **A helper's copy cannot send:** no commit shared with `main`. It runs its files singly. 105 of 171 waits over 2½ minutes
   came from such copies.
3. **Bursts.** The largest was 11 asks in five seconds.
4. **Three sends at once for all chats**, set when GitHub gave 20 machines, not 40.

## 1. A known slow file goes at once

**The cut: 60 s of GitHub's own time** (`src/testing/unit-times.ts`), 76 of 1,628 files. A send costs about 1.3 minutes plus
the push, so below 60 s the overhead outlasts the test; at 90 s only 42 files go. The record names no files, so how much of
the 70% these 76 make up is **not known**. Part 5 comes first to show it; look at the cut again after three busy days.

**Stays on the PC:** a file not listed (new or renamed); a run with a test-name filter (`-t`), the quick loop of somebody
fixing one test; `vitest list`; a run inside a hold already given; a cloud machine; a folder that cannot send.
**A true reason** still runs it here: `gatelock.mjs exec … --why private|windows|timing -- npx vitest run <file>`. It then takes
the whole PC, as D4430 has it.

**Code:** `SLOW_MS` in `tests-form.mjs`; `'slow unit file': 'send'` in `ROUTES`; `pc-record.mjs` `setup` asks `door()` with that
kind before booking. Answered `copy`, `cloud` or `no-route`, it books a small place as today, never the whole PC. The guard
is unchanged: vitest's setup knows the real file.

**Two traps:** the longest file is 11.7 minutes, over the sender's limit of 10 ("split it in two"), so one file alone is let
through, inside the machine's 20. And `breaks.mjs` with one slow file would be told to send that file: it must ask the door
first, as it does for several, and be pointed to `breaks.yml`.

**Failing tests first:** 60 s is refused with its send line, exit 2; 59.9 s, an unlisted file, `-t` and `--why timing` run; a
copy that cannot send books a small place; the 11.7-minute file is sent alone; a break list with one slow file is refused
towards `breaks.yml`, every file untouched.

## 2. A helper's copy sends through its host's checkout

| | The copy sends | The helper hands its list to its host |
|---|---|---|
| Speed | One command, and it carries on | A round trip; the host may be busy |
| Right code | Read off the copy's disk | The host must bring the helper's edits across |
| Goes public | Code files only, by rule | Whatever the host's folder holds |
| Astra | Cannot push | Works |

**Recommended: the copy sends.** Astra names its files in its report, and the host runs the same command for it.

**How.** Making a copy gains three settings, kept in its `.git`, not in a file: `raptor.host` (the checkout), `raptor.commit`
(full number), `raptor.chat`. The door reads them and prints the host's sender with `--copy <copy>`. Without them: today's
answer, plus "ask your host to send it with `--copy`".

`tests-send.mjs --copy <folder> [--commit <number>]` uses the host's git store and an empty index of its own:
1. `read-tree <commit>`, which must exist there and share a commit with `origin/main`.
2. Under `raptor-port/src` and `raptor-port/scripts`, code files only (`CODE`): the copy's version of each, its new ones added,
   those it deleted dropped. So the copy's code is tested even if the commit was named wrongly.
3. **Everything else comes from the commit, never the copy:** `HANDOFF.md`, briefs, reports, notes, the top folder.
4. **Refuse, naming it,** if a file that is not code differs under `src`, `scripts` or `public`, or a settings file at the top
   of `raptor-port` does: the answer could be wrong. Pictures the export left out do not count. Other differences are listed
   as not sent.
5. The picture folders, neutral name, parent, lease and verdict are unchanged.

**Still public:** a reader's new test under `src/`, as from any checkout today; the project is public. The guide says: no
finding, ruling or name in a probe's comments. `--dry-run` lists every file.

**Failing tests first (real git, throwaway folders):** an edited, a new and a deleted file arrive exactly so; a changed
`HANDOFF.md`, a `brief.md`, a `report.md` under `src/` and an untracked `.json` never reach the remote; a changed
`package.json` or fixture is refused; a wrong commit still tests the copy's code; the host's index, branch, stash and files
are unchanged.

## 3. Ten sends at once, full checks first

- **`MAX_SENDS` 3 → 10.** A full check is about 27 machines, so one always fits beside the sends (37 of 40).
- **Two or more checks running or queued: 3.** One read of `deploy.yml`'s runs before the push. Quick checks count too, on the
  safe side. The read fails: 3.
- **At most 4 a chat**, by the number in the branch name. One ask still splits into at most three sends, now by its own limit.
- **A full line waits on GitHub's side:** a look every 15 s for 5 minutes, then NO RESULT. Today it points straight back to
  the PC.
- **Two starting together** can both read nine and make eleven. Accepted: one or two machines for a few minutes, inside the
  three spare.
- **D4700's wider check** will take 36 to 42 machines. A comment beside these figures says that job sets them again.

**Failing tests first:** the eleventh waits; with two checks running the fourth waits; an unreadable answer means 3; a chat's
fifth waits while another chat's goes; a place freed during the wait is taken; nothing is pushed when the wait ends.

## 4. A burst is told to go as one send

Each unfiltered single test leaves a note while it asks (`asks/<id>.json` in the PC's record: folder, file, chat, time,
process). **If it gets a place at once, nothing changes.** If none is free:
1. After 3 seconds the earliest ask counts those still waiting from **the same folder**, so the same code. Different copies
   are never joined.
2. With three or more, it writes one list by an exclusive create, and those asks end with exit 2, `NOT RUN HERE`.
3. The earliest prints the one send line. The others say which command has it, and not to send again.

One decider, so two asks cannot disagree. A started test is never stopped. A folder that cannot send is left alone. An
unreadable note counts as nobody. **Not caught:** a loop running files one after another; it holds one place at a time, and
part 5 will show how common it is.

**Failing tests first:** four waiting asks from one folder give one list, one send line, four exits of 2; two wait as today;
three folders with one each wait; three with places free all run; a dead process's note is ignored.

## 5. Names on the record

`waited`, `dropped`, `inside` and refused lines and `light-history.jsonl` gain `file`, `branch`, `session` and `filtered`. `chat`
comes from `raptor.chat` in a copy, so helpers stop showing as "master". The report gains the ten files that held places
longest, single runs by chat, tests refused as slow or as a burst, and sends (the sender writes a line: files, chat, wait,
verdict, seconds). New fields are optional, so old lines still read.

**Failing tests first:** a finished run's line names its file and chat; the report reads old and new lines mixed; a file outside
`src/` is written by its name alone.

## 6. The guide

- `shipping-steps.md` §The checks: "send again, or run the files one at a time on the PC" becomes "send again; only if GitHub
  cannot be reached, one at a time on the PC". The sandbox sentence keeps that for short files; the rest go in the report. The
  paragraph on several unit files gains the cut, `--copy`, the ten and the burst.
- `codex-guide.md`: the three settings in the copy recipe, and "Astra cannot push…" as above.
- The same words in the code: `say.refused`, `say.gaveUp`, the sender's NO RESULT line.
- Two skills say "one at a time" (`dispatching-parallel-agents`, `subagent-driven-development`): several files go as one send.
- `file-map.md`, and how-we-work-when-needed §Sharing his PC, with the ruling.

## 7. Older branches meanwhile

Each branch runs its own copy of these scripts, so it keeps today's behaviour until it brings `main` in. Its sender counts
branches of the old name and stops at three, so ten new sends would lock it out: new ones are named `tests/c<chat>-…`, which
the old pattern passes over and the workflow still starts. The new sender counts both. Worst case 13, for the changeover.
The commit message keeps its form. Once live, one line goes to every running chat (D4401).

## What can go wrong

| Danger | Guard |
|---|---|
| A pass for other code than the helper's | Code read off its disk; other differences refused; every asked file must be in the report |
| "Not run" read as "failed", a false proof | Exit 2 with NOT RUN; a real failure is the sender's FAILED, exit 3 |
| A Windows fault missed: GitHub runs Linux | `--why windows`; answers name the machine; `private-files.test.ts` stays here |
| Private work made public | Code only from a copy; the list printed; a chat starts each send, never the door |
| Full checks slowed | Part 3's caps; times compared |
| Booking broken for every chat | A fault in the notes means today's behaviour; tests use a disposable record |

## Before and after

Three busy days each side: single runs a day (3,291), small-test waits over 1 minute, five-minute give-ups (46), all four
places full (24%), send-to-answer time (middle and slowest tenth), full checks alone (to be measured first), GitHub at 36 or
more machines (2%). **It worked if** single runs and waits over a minute at least halve and full checks are no slower. If
they slow, the cap goes back first.

## Build order

(1) Part 5. (2) Part 3. (3) Part 2, then real sends from a copy: one passing, one failing on purpose, one refused. (4) Part 1
with `breaks.mjs`. (5) Part 4, last: the only part that changes who gets a place. (6) The guides, then the readers. One pull
request; parts 1 to 4 can each be taken out alone.

## Risk and readers

**High:** the door and booking code every chat runs through, and what goes public. No app file changes, so no walk; the real
sends stand in its place.
- **This plan:** Astra, then a fresh Opus, blind; the Opus clears the exact version (D4643).
- **The code:** two Astra sessions and a fresh Opus, whose security read is what a send can publish.
- **The guides:** Astra and a fresh Opus. **The ruling's line:** a fresh Opus.

## For the owner to decide

None. The ruling narrows what D3994, D4000 and D4430 say of one unit test file, so their lines are restated. He is told the
60-second cut, the limit of ten, and that a slow test comes back about a minute later when the PC would have been free.
