# Grouped and slow tests go to GitHub: the build plan, step 1 (31 Dec 26, third version)

**His go, D4851:** *"start sending the grouped and slow tests to github"* (his words and what he was told:
`raptor-port/docs/superpowers/briefs/2026-12-31-tests-to-github-his-words.md`).
**Not in this plan:** the PC queue's order (D4852, [PC-SHORTEST-FIRST]), dead slots, browser tests, more slots, the wider full
check (D4700), break lists.
**Second version:** Astra read the first (seven findings, all taken; its part that joined a burst by itself is cut). What each
finding changed is marked (A1) to (A7). **Third version:** a fresh Opus read the second; its six findings are taken, marked (O1) to (O6).

Files it changes: `raptor-port/scripts/pc-door.mjs`, `raptor-port/scripts/pc-record.mjs`, `raptor-port/scripts/pc-places.mjs`,
`raptor-port/scripts/pc-report.mjs`, `raptor-port/scripts/ci/tests-send.mjs`, `raptor-port/scripts/ci/tests-form.mjs`,
`raptor-port/scripts/handpass/breaks.mjs`, `raptor-port/scripts/pc-door.test.mjs`, `raptor-port/scripts/pc-report.test.mjs`,
`raptor-port/src/testing/pc-record.test.ts`,
`raptor-port/scripts/ci/tests-send.test.mjs`.

## What is wrong today

In 24 hours: 3,291 runs of one unit test file, 46.9 h; 1,097 recorded waits, 22.75 h. Runs of 60 s or more were 20% of the runs
and 70% of the time. 105 of the 171 waits over 2½ minutes came from helpers' copies, which cannot send. All chats together may
have three sends out, a figure set when GitHub gave 20 machines, not 40.

## Part 1. Names on the record (first: it shows what the rest is worth)

`waited`, `dropped`, `inside` and `refused` lines and `light-history.jsonl` gain `file` (the test's path from `src/`, else its
name alone), `session` and `filtered`. The report gains: the ten files that held places longest, single runs by chat (a
helper's copy is matched to its chat by the session, which it shares), tests refused as slow, and sends (the sender writes one
line: files, chat, verdict, seconds). Every field is optional, so old lines still read; a line that cannot be written stops
nothing.

**Failing tests first:** a finished run's line names its file and session; old and new lines read together; a helper's run is
counted under its chat, not "master".

## Part 2. A known slow file goes at once

**The cut: 60 s of GitHub's own time** (`src/testing/unit-times.ts`): 76 of 1,628 files. A send costs about 1.3 minutes and the
push, so under 60 s it costs more than the test. How much of the 70% these 76 make up is not known until part 1 has run; the cut
is looked at again after three busy days.

**Code:** `SLOW_MS` in `scripts/ci/tests-form.mjs`; `'slow unit file': 'send'` in `ROUTES`; `scripts/pc-record.mjs` `setup` asks the
door with that kind before it books. **Inside a hold (A6)** it asks through `insideDoor`, as several files do: only a hold given
to a command nobody could read asks again; one with a true reason runs.

**A helper's copy (O1)** is sent away too, for a slow file and for several: the copy's own git settings say its host's folder and
its commit (`raptor.host`, `raptor.commit`, written by the copy recipe, part 5), and the door prints the whole part 3 line from
them. Only a copy that says neither runs as today.

**Stays a small job on his PC:** a file with no listed time; a run with a test-name filter; `vitest list`; a copy that names no
host; a cloud machine; GitHub itself (CI set); `src/powerapps/private-files.test.ts`, by name; and a test run by
`scripts/handpass/breaks.mjs`, which marks its own runs **(A4: break lists stay exactly as they are)**.

**The way back (A3, O2; D4851, D4430's reading 5: after no result, one file at a time here).** Setting `PC_ONE_FILE` to `no-result`,
`private`, `windows` or `timing` runs ONE slow unit test file as a **small job**, never the whole PC, and the word goes on the
record and in the report. `no-result` is good for that alone: it is not one of D4430's three reasons, never enters
`REASONS`, and `exec`, `run`, a hold and several files refuse it. The refusal and the sender's NO RESULT line print the line
in both shells' forms (O4). A folder is judged able to send by local history alone, so this is also the way when GitHub cannot be reached.

**The refusal has its own words (O5):** for work that must stay private it names `private`; where the chat cannot push, "list it
for your host"; never "one at a time", which would be refused again. `private-files.test.ts` is left out of a group's
send line and named as one to run here.

**A file over the sender's 10 minutes** (two today, 11.7 and 10.6) is let through when it is alone, inside the machine's 20.

**Failing tests first:** 60.0 s is refused with its send line, exit 2; 59.9 s, an unlisted file, a filter, `private-files`, a break
run, a copy that names no host and each of the four words all run as one small job; a copy that names its host is refused with the whole `--copy` line; `no-result` given to `exec`, to `run` or for several files is refused; inside a `no-route` hold a slow file is refused, inside
a `timing` hold it runs; the 11.7-minute file is sent alone, two such are refused.

## Part 3. A helper's copy can send, from what is already public

A command run from the host's checkout, by the helper or by the host for Astra, which cannot push:
`node <host's raptor-port>/scripts/ci/tests-send.mjs --chat <n> --copy <folder> --commit <full number> --files "…"`.

1. **The commit must already be on GitHub (A1):** an ancestor of a branch `origin` holds, by a fresh `ls-remote` and local
   ancestry, never by local history alone. Else WRONG COMMAND: "push that commit first, or run it on the PC". So nothing
   unpublished can come from the commit.
2. An empty index of its own, `read-tree <commit>`. Then **code only from the copy's disk**: files matching `CODE` under
   `raptor-port/src` and `raptor-port/scripts`, changed, new and deleted. The commit's ignore rules hold for new files.
3. **Any other tracked file that differs, or is missing, is refused by name (A2, O3)**: a guide a test reads, a workflow, a hook, a
   fixture, a setting. What may differ, and is not sent, is what GitHub's checks already count as a note, by the list they
   use (`notesOnly` in `scripts/ci/checks-passed.mjs`: notes, less those a test reads, which a test of its own keeps
   true); what lies under `raptor-port/docs/superpowers/`, `archive/`, `handpass/`, `mock/` and `img/`; and pictures. New files
   that are not code are named as left out, as today: a reader's patch file stops nothing.
4. **The whole difference against the public commit is printed** before the push, and by `--dry-run`: a record, not a guard, since
   nobody reads it in time. The guards are 1 to 3 and the ignore rules.
5. `private-files.test.ts` is refused in every send, alone or in a group (A2): the sender would test GitHub's list of files.
6. The rest is as today: picture folders as the shared commit has them, neutral name, lease, verdict. The host's index, files,
   branch and stash are not touched.

What a reader writes in a new test under `src/` becomes public, as from any checkout today: the guide says no finding, ruling
or name goes in one.

**Failing tests first (real git, throwaway folders with a stand-in `origin`):** an edited, a new and a deleted code file arrive
exactly so; a commit not on `origin` is refused; a changed vocabulary guide, workflow, hook, fixture or `package.json` is
refused and named; a missing one too; changed `HANDOFF.md` and `OUTSTANDING.md` and a patch file at the top are not sent and do not stop the send, tried on a copy made by the real recipe; an ignored new file is
not sent and is named; the host's folder is byte for byte as it was.

## Part 4. Ten sends at once, a target

- `MAX_SENDS` 3 → 10; at most 4 a chat; 3 while two or more runs of `deploy.yml` are going or queued, or when that cannot be
  read. One ask still splits into at most three sends, by a figure of its own.
- **It is a target, not a ceiling (A7):** two chats starting together can pass it by one or two, and one full check (up to 25
  machines), ten sends and a break run (8) can ask for more than 40. GitHub then queues the last ones; nothing is lost. The
  guard is the measure below, with overlapping full checks measured too. No reservation is built. The drop to three
  held for 28% of the minutes of the last 400 runs; quick checks count. D4700's wider check sets these figures again.
- When the line is full the sender looks every 30 s for 5 minutes, then says NO RESULT.
- **GitHub's allowance (O6):** 5,000 requests an hour for all chats. Today a send asks every 5 to 10 s, so ten would spend it. It
  asks every 10 s until a machine starts (seconds, as a rule), then first near the expected end, then every 30 s.
- New branches are named `tests/c<chat>-…`, so older senders, which count the old name and stop at three, are not locked out.
  The new sender counts both.

**Failing tests first:** the eleventh waits; with two checks going the fourth waits; an unreadable answer means 3; a chat's fifth
waits while another's goes; a place freed in the wait is taken; nothing is pushed when the wait ends; a ten-minute send makes under 40 requests.

## Part 5. The words

- **A file that did not load (A5):** the verdict stays FAILED, exit 3, and its line says "did not load: no test ran, so this proves
  nothing about a fix". The guide already asks a before-and-after proof to name the failed test.
- **The copy recipe** (`codex-guide.md`, step 3) writes the two settings, and says no finding, ruling or name goes in a new test.
- `shipping-steps.md` §The checks and the places the ruling's checker listed ([SMALL-TESTS-TO-GITHUB]): several
  files on one version as one send; a slow one the same; helpers and Astra by `--copy`; one file at a time on the PC after no
  result. An Astra gets every answer back and reads it before it signs (A3).
- **Helpers are told in their orders to group before they start.** Joining a burst by itself was cut: the record cannot show that
  the asks were of one version, and a place can open between the count and the answer. Part 1 shows what is left.
- Once live, one line goes to every running chat (D4401).
- The refusal's opening words do not change: the break runner knows them.

## What can go wrong

| Danger | Guard |
|---|---|
| A pass for other code than the helper's | Code off its disk; every other difference refused; every asked file must be in the report |
| Withheld or private work made public | Only a commit already on GitHub, code only, the ignore rules; a chat starts each send |
| "Not run" read as a failure | Exit 2 and NOT RUN; FAILED is exit 3 |
| A required test with nowhere to run | `PC_ONE_FILE=no-result` runs it here as a small job |
| A Windows fault missed: GitHub runs Linux | the `windows` reason; the pull request's own run is Linux too, as today |
| Full checks slowed | The caps; times compared; the cap goes back first |
| Booking broken for every chat | A fault in the record means today's behaviour; tests use a disposable record |

## Before and after

Three busy days each side: single runs a day (3,291), small-test waits over 1 minute (17.6 h), five-minute give-ups (46), all four
places full (24%), send-to-answer time, one full check alone and two overlapping, GitHub at 36 or more machines (2%). **It
worked if** single runs of 60 s or more (654) and waits over a minute at least halve, helpers' long waits (105) most of all, and
full checks are no slower. All single runs are watched, not promised: the cut touches a fifth of them.

## Build order, and who reads

(1) Part 1. (2) Part 4. (3) Part 3, then real sends from a copy: one passing, one failing on purpose, one refused. (4) Part 2, with a
real slow file. (5) Part 5. One pull request; each part can be taken out alone.

**High risk:** the booking code every chat runs through, and what goes public. No app file changes, so no walk; the real sends
stand in its place. This version: a fresh Opus, blind, clears it. The code: two Astra sessions and a fresh Opus, whose security
read is what a send can publish. The guides: Astra and a fresh Opus.

## For the owner to decide

None. He is told: the 60 seconds; about ten sends, fewer while full checks run; that a slow test comes back about a minute later
when the PC would have been free; that a helper's changed code is public for good once sent, as any chat's is today; that the sends drop to three
while two checks run, more than a quarter of the time.
