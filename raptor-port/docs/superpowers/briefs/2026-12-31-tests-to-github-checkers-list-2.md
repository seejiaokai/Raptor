# How a cure of the sender's fault could fail: a fresh Opus's list, written before it saw a design ([SMALL-TESTS-TO-GITHUB], D4871, step 3; 31 Dec 26)

The design it was then shown: `../plans/2026-12-31-tests-to-github-sender-2.md`. Its judgement of that design stands at the foot.

First part only; no design seen. "Run" means proved today by my probes (`D:/raptor-work/682/checker8/p1.mjs`, `p2.mjs`). The rest is from reading.

## How a cure could fail, likeliest first

1. **It asks the copy's settings again after the wait (case 2).** Two copies of the same chat and commit carry identical settings. Run: B swapped into A's place goes out, and `whose` asked again finds nothing wrong. Round 7's test swaps in another chat's copy, so it would pass.
2. **It compares only the folder itself.** A copy re-made inside the same folder (emptied, exported, `git init`) keeps the folder's identity but has new code and a new `.git`. If it compares the folder's time instead, any file saved there refuses an honest send (run: the time moves).
3. **It checks right after GitHub answers, not after the last read.** The gap only moves, as in rounds 4 to 6.
4. **The chat's own send gets the copy's "nobody has judged it" rule as it stands (case 4).** Run: a staged `.json` and an edited `package.json` go today, and "git add one to send it" is the printed advice. The copied rule would refuse both.
5. **"Any failure is silence" (case 8).** Run: git gives 128 for "origin/main never fetched", for "commit not here" and for "repository unreadable"; only silence has no number. Treating 128 as silence turns "fetch first" and "push that commit" into an endless "send again".
6. **Only the three named questions are mended.** Run: silence on this PC's own ignore list (`core.excludesFile`) still sends, because `null > 1` is false.
7. **`unitTarget` moves to `folderOf` (case 5).** `folderOf` throws on silence, so the test program could crash at start. Caught as null, the group runs here. Run: with git silent, `unitTarget` gives null, and the door, even told the folder, answers "copy, run here".
8. **Only `--copy` is cleaned in the printed lines (case 3).** Run: a copy's own sender still prints `node "…/w$x/…"` from `raptor.host`. That name may also be a shortcut, and the test looks only at `--copy`. The door's line also prints the host as written.
9. **The way back uses the real place, but the folder there was swapped.** Cures 2 and 3 each pass alone; together they print a line that runs another's code. The line can come many minutes after the folder was settled.
10. **The climb starts from the real place only (case 1).** Run: standing in a copy's `probe`, a shortcut leading outwards, is refused today; it would pass. A place that cannot be resolved (null) must not mean "nothing to ask".
11. **The clean-up test still makes nothing fail (case 6).** Run on Windows: removing an open file and a full folder both succeed; only the folder stood in fails, and Linux may allow that.
12. **It grows too far:** disk locks, watchers, a staging copy of the project, retry loops, hashes of everything, a second judge beside `whose`. The harm is a well-meaning helper's rare mishap.

**Only a run can prove:** 1 to 4 on real folders; 5 and 6 with real git; 7 under a real `git rebase --exec` or `git bisect run`; 11; and case 9, by taking each safeguard out.

## Conditions I would hold the design to

- **A. Same folder.** What is settled is compared once, after the last read, by the identity of the folder and of its `.git`, never by times or settings alone. Tests: same-chat copy swapped in; copy re-made in place; a note saved in the copy meanwhile still goes.
- **B. After a mismatch:** NO RESULT, no way back, no line.
- **C. Every printed command** (`node`, `--copy`, the way back, the door's) uses settled real places and passes `safe()`; otherwise words that still name the folder. Tests: `$` in the copy's name and in the host's; the host as a shortcut.
- **D. The climb** catches case 1. For a shortcut leading out of a copy it still refuses, or the design names that as a gap. The standing "goes through" tests stay unchanged.
- **E. The chat's own send** refuses case 4, and still sends staged non-code, edited tracked non-code, deletions and a file replaced by a folder before the send.
- **F. Silence** (no exit number) is NO RESULT for every question whose answer decides, the ignore list too. "Never fetched" and "commit not here" stay WRONG COMMAND with today's words.
- **G. `unitTarget`** uses the one environment. The design says what silence does there and in the door, with a test, and neither crashes the test program.
- **H. Case 9:** a table of each safeguard taken out and the test that fails. The clean-up test asserts that a clean-up really failed ("Tidying up:" is printed).
- **I. No standing test changed or loosened** ("asks once" included) without his ruling (D4503).
- **J. Small:** one judge (`whose`), one look (`ownNow`), no new file, lock or retry. Each new part names its case. What stays open is listed plainly.
- **K. After the build:** both test files whole, on Windows and Linux; a dry run and then a real send, by the host, from a checkout and from a recipe copy.

I would refuse the design on A, B, C, E, F or G unmet. D, H, I, J and K I would send back to be completed.

FIND 1 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs, copySnapshot: another copy of the same chat and commit put in the named one's place during the wait is sent (case 2, wider than its test)
FIND 2 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs, whose step 1: prints a `node "…$…"` line from raptor.host as written (case 3's neighbour)
FIND 3 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs, hiddenPaths: git silent on core.excludesFile is taken as "no list" and the send goes on (case 8's neighbour)
FIND 4 | NOT THE APP | raptor-port/scripts/pc-door.mjs, unitTarget and sendFrom: git silent is taken as "a copy", so a group of tests runs on the PC (case 5's neighbour)

# Its judgement of the design, after trying it in a throwaway copy

ACCEPT WITH CONDITIONS

The core of the design holds. As written it has one real fault. It watches the settings file that all worktrees share, and it asks about it again before every later call of the send. If another chat makes a branch from `origin/main`, pushes with `-u` or adds a worktree while GitHub is testing:
- the result is lost (NO RESULT);
- **the public branch is not deleted**;
- the clean-up calls, the machine's stop among them, are blocked too (the stop: read, not run).

This was run on real folders with a faked GitHub. The same file turns a **standing test red**, every time: "a copy: a tracked file that is not code…". There git's own large-file filter writes to that file; today's code passes. Mendings 1 and 2 cure both.

The design's code went in word for word. "Round 7" and N1 to N8: all green. The sender's tests whole: 113 of 114 (that one red). Door tests: 45 of 47; the other two need the real vitest ("read 1: the real vitest…", "D4854 the real launcher…").

| | Met? | By which run |
|---|---|---|
| A same folder | Yes | Refused: the same chat's other copy, a copy made again in place, only its `.git` made again. A note saved, or a commit in the copy, still goes |
| B no way back | Yes | N12 (mine). The design's own N2 test proves nothing here: it is a dry run, which never prints a way back |
| C printed lines | Nearly | `$` in either name gives no command; a host shortcut prints the real folder. The own sender's words name neither folder: mending 4 |
| D climb | Case 1 yes | A shortcut leading out of a copy is now let through (refused today), and the page does not say so |
| E own send | Yes | Nine ordinary states give the same tree as today's sender, staged `.json` and edited `package.json` among them |
| F silence | Yes | Ten questions silenced one at a time: NO RESULT. "Never fetched", "not here" and "not pushed" stay WRONG COMMAND |
| G `unitTarget` | Yes, untold | Right under a real `git rebase --exec` (today: null). Silent git: null, no crash, the group runs here. Neither told nor tested: N10 |
| H safeguards | Partly | Below |
| I standing tests | **No, as written; yes once mended** | The red test above |
| J small | Acceptable | One judge, one look, no lock. Sender 486 to 715 lines, partly wider layout |
| K after the build | Still to do | Linux not run; no real send |

**Ordinary work during a snapshot.** A commit, `git add`, `git fetch`, `gc` or another worktree's commit: goes. A new tracking branch, `push -u`, a new worktree or `git config`: refused as written, goes once mended. A snapshot takes about 18 s here, with or without the design. One check takes 1.2 ms.

**Safeguards taken out (25).** 16 are noticed by a test.
- Two needed a test: the check at the snapshot's end (N11) and the one before the way back (N12). Both now fail when it is taken out.
- Six are doubled by another safeguard, or guard a state no test reaches: the check after GitHub's list, the watched `.git`, the own look at added files, the two silence checks, the missing decision.
- One, the later calls bound to the checkout's folder, no test holds. I accept it.

## The mendings
Exact text: `D:/raptor-work/682/checker8/mend.mjs`.

1. In `send`, take out `place.own.check()`; keep the folder binding: `run = (cmd, args, opts = {}) => original(cmd, args, { ...opts, cwd: place.own.top })`.
2. `watchFolder(top, home, gitDir, config = true)`, its list ending `...config ? [join(home, 'config')] : []`; in `whose`, `const own = folderOf(null, run, env, (...at) => watchFolder(...at, false))`. A copy's own settings stay watched.
3. `checkoutSnapshot`'s failure message: put back `args.find(a => !/^-c$|=/.test(a))`; `args[0]` can say "git -c failed".
4. The own sender's "Ask your chat for the line" names both folders.
5. Add tests N9 to N13 (`D:/raptor-work/682/checker8/tests-to-add.js`; they also import `door` and `unitTarget`). N9 fails on the design as written.
6. Write D's and G's gaps in the page's section 4.

With 1 to 4 in: 111 of 116 green in a small folder, and the other five, which need the whole project, green in the trial build. N11 to N13 are green too. None of these changes an idea: section 2 asks for the check "after the network wait and before accepting the snapshot", not after it.

## Still open, to tell the owner
- A helper standing in a shortcut that leads out of its copy is not caught.
- If git does not answer, a group of tests runs on his PC, with the PC to itself, instead of being sent.
- Replacing or re-making a copy, or changing its settings, during the first seconds ends in "send again".
- If the copy is gone or replaced by the end, no "run it here" line is given.
- The older limits in section 4 stand.

**Not checked:** Linux, a real send, the two vitest tests, the rest of the door's tests.

The trial build stands with the design as written. The mended files are in `D:/raptor-work/682/checker8/mended`, a small second folder I made beside it. No checkout file was changed by me.

FIND 1 | NOT THE APP | the design page, §2.4: the check before every later call leaves the public branch up (mending 1)
FIND 2 | NOT THE APP | the design page, §2.2: the shared settings file is watched for the sender's own folder; a standing test turns red (mending 2)
FIND 3 | NOT THE APP | the design page, test N2 "suppresses the way back": a dry run, so it proves nothing (N12)
FIND 4 | NOT THE APP | the design page, §4: two gaps not told, the outward shortcut and the door with silent git

# What came of it (the host, 31 Dec 26)

The host had wrongly told the Opus it might accept with exact mendings of its own. The plan check held the page: the Opus may accept or refuse, never put its own in the design's place (D4871). So the judgement above counts as a REFUSAL, its runs as the evidence: they went to the same Astra once, without the Opus's code, and Astra amends its own text.

# Its judgement of Astra's own amended text, on runs (31 Dec 26)

ACCEPT

Nothing I ran breaks A, B, C, E, F or G, turns a standing test red, or refuses or loses ordinary work. All runs used the trial build as remade from the page. GitHub was faked, except that two dry runs read its real list of branches.

**The points I refused on, run again**
- **Another worktree makes a branch from `origin/main`, runs `push -u`, `worktree add` or `git config`**, during the snapshot and during the tests: every send PASSED and its public branch was deleted. This was run from a main folder and from a worktree. With `push -u` and a machine that never ends, the machine is stopped, the branch deleted and the way back given.
- **The red standing test** is green. The sender's tests whole: 123 of 123. Door tests: 45 of 47; the same two need the real vitest, which the build lacks.
- **The words** name both folders, with no command.
- **The way back** is held by a real (not dry) run, N12, which fails when the safeguard is taken out.

**Can an ordinary act now stop the delete?** I found none. Also tried: `gc`, `worktree prune`, `repair` and `remove`; and, in the sender's own checkout, a commit, a branch switch, a merge, a stash, an editor saving, an install, `raptor-port` renamed, `src` remade. All PASSED, all branches deleted. With `raptor-port` renamed, today's sender leaves the branch public; this design does not. Removing the sender's own worktree during a send leaves the branch in both. The page says so.

**The new climb: ordinary sends**
- From 314 real folders (157 worktrees on this PC, each also from its `raptor-port`): all let go, as today. None is reached through a link.
- On throwaway folders these are the same as today: a linked temp folder, a `node_modules` junction, a subst drive, the short 8.3 name, a `\\?\` path, capitals, a shortcut to a shortcut, no project at all. A network spelling is refused by both. A mapped network drive was not tried.
- A Bash path never reaches it: node is handed `D:\…`.

**What it newly refuses that today lets go; none is ordinary:**
1. The chat's checkout opened through a shortcut standing inside a helper's copy.
2. A shortcut from copy A into copy B, with B named.
3. A folder deleted under the shell, or a shortcut to nothing: NO RESULT. My own condition asked for this.

**Real folders, dry run:** from the chat's checkout and from a real recipe copy, today's sender and the design build the same tree. Times: 18.6 s and 20.0 s; 17.8 s and 10.4 s. One check costs about 1 ms.

| | Met | Run |
|---|---|---|
| A same folder | Yes | Another copy of the same chat, a copy remade in place, a new `.git`: refused. A note or a commit in the copy: goes |
| B no way back | Yes | N12, and its safeguard taken out |
| C printed lines | Yes | `$` in either name gives words naming both folders; a host shortcut prints the real folder, in the sender and at the door |
| D climb | Yes | Caught in both directions; the table of folders above |
| E own send | Yes | Nine ordinary states give the same tree as today; the "round 7" folder case is refused |
| F silence | Yes | Ten questions silenced: NO RESULT. "Never fetched", "not here" and "not pushed" stay WRONG COMMAND |
| G `unitTarget` | Yes | Right under a real `git rebase --exec` (today: null). Silent git: null, no crash; now told in section 4 |
| H safeguards | Yes, but three | 17 taken out, 14 noticed, among them all but one of those I had found unheld |
| I standing tests | Yes | 123 of 123, none changed |
| J small | Yes | One judge, one look, no lock, no new file |
| K after the build | To do | Linux, a real send, the two vitest tests, the rest of the door's tests |

**For the builder and the readers to know (none stops this)**
- Three safeguards no test notices alone:
  - the folder itself being watched (its `raptor-port` and `.git` are watched beside it);
  - the ignore list's own status check (`gitAnswer` catches it first; N13's title says "independently", which is not so);
  - the look at the repository before each later call (with it gone, all else still holds).
- No test holds the door with silent git; my probe showed it.
- For newly refused case 1 the words say "typed in a helper's copy… Add --copy A". Followed blindly, that tests the copy, not the checkout; the last line would name the copy.
- After the snapshot, a vanished repository is still told as "changed while it was read. Send again", though the push has happened.
- Section 4 says the cost of the checks is not measured. It is now: about 1 ms a check, 0.2 to 0.3 s for the whole question.

**Still open, to tell the owner**
- If git does not answer while tests are booked, a group runs on his PC, with the PC to itself, instead of being sent.
- Replacing a copy, or changing its settings, while the snapshot is made (10 to 20 seconds) ends in "send again".
- If the sender's own checkout is removed before the send ends, its public branch may stay, as today; a later send clears one over an hour old.
- A helper whose shell starts in its chat's folder, or whose copy is a worktree of the same git, is still not caught. He was told this before.
- It is a check against mistakes, not a lock.

**Not checked:** Linux; a real push; the two vitest tests; door tests outside the names you gave; a mapped network drive.

My probes and results are in `D:/raptor-work/682/checker8` (`p3.mjs` to `p6.mjs`, `mut3.txt`, `whole-send2.txt`, `door2.txt`). I changed no checkout file.

FIND 1 | NOT THE APP | raptor-port/scripts/ci/tests-send.test.mjs (as designed): three safeguards that no test notices alone
FIND 2 | NOT THE APP | raptor-port/scripts/pc-door.test.mjs: no test holds the door with silent git
