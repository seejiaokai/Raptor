# [PC-DOOR] The line a chat is told to paste: the cause and the redesign (D4430, D4340, 23 Dec 26)

By a fresh Fable designer (high), called because the fix 'final 2.5' failed once. It replaces what the plan
(`2026-12-23-pc-door-plan.md`) and its "As built" say of the printed line. Its words are below as given; its trials are in
`D:/raptor-work/555/fable/`. "As built" at the end says what the builder (chat 555, Opus) did otherwise.

Everything below was tried in `D:/raptor-work/555/fable/` on a disposable lock and record. The frozen copy is unchanged. His real lock was held by someone else throughout and never touched. Nothing of mine is still running.

## 1. The cause

**The line is a translation, and the translator is a reader built only to detect.** A typed command is rewritten three times before it runs:

1. The guard reads the Bash or PowerShell text into words. That is good enough to spot a heavy step, but it drops quotes, loops, variables, other steps and wrappers.
2. `runPart`, `settings` and `go` rebuild a new command from some of those words, re-quoted for the typed shell.
3. `exec` joins the words again with a third quoting rule and hands them to cmd.exe, a third language.

Every shape needs its own rule at each hop, and the set of shell shapes has no end. So each fix adds a rule and each read finds the next shape.

**Evidence:**
- **Five earlier rounds patched the same rewriter.** The guard's tests pin them: 'round 2, finding 3: the suggested command keeps its quotes', 'leftover 1', 'leftover 2 … never lets $ expand', 'fix read 5: a bash backslash-dollar', 'final 2.5'.
- **The frozen guard drops far more than seat 2 listed** (`today.mjs`). It also drops `npm run build &&`, `| tail -5`, `> out.txt; echo done` and `timeout 600`, without a word.
- **`exec`'s own join changes words** (`t-words.mjs`: 16 word sets to a node program, a `.cmd` file and a Git Bash program gave 20 quiet differences). `%PATH%` is expanded, `^` eaten, a trailing `\` and an empty word lost, a line end cuts the command. For Git Bash programs `*.mjs` is globbed, `{a,b}` and `~` expanded, `'` eaten.
- **`powershell -NoProfile -File x.ps1`, which the 2.5 fix prints, ends with 0 when the script's last program failed with 3.** Typed as `.\x.ps1`, the PowerShell tool shows "Exit code 3". So a failing check pasted as printed reads as a pass.
- **The walk guard already learned this.** Its comment in `lockVerdict` says: "Splice into the original text. Reconstructing selected settings loses shell variables, unset commands, wrappers and quoting." The heavy line never got that treatment.

## 2. Designs weighed

- **A. Keep rebuilding, add the missing shapes** (`$` counts as handed, carry `export` steps, keep `RAPTOR_*`, quote the one string). Rejected: this is what failed five times, and the shapes are open-ended.
- **B. Carry the whole typed text as data** (a here-document, or saved by the guard under an id) and have `exec` run it in a shell of the same kind. It is exact for every shape, but rejected:
  - the pasted line hides the command from every guard (the push guard skips here-document bodies, an id shows nothing), so a push to main could ride inside;
  - it puts the typed command, secrets included, in a file;
  - PowerShell 5.1 has no clean way to hand text to a program;
  - `exec` would have to imitate two shells.
- **C. Chosen: nobody ever writes a command back.**
  - The guard returns the chat's own text, byte for byte, with the launcher's words inserted in front of the heavy step.
  - Runners and `exec` print only the words to put in front.
  - `exec` starts the words it is handed as words, through no shell.
  - The same shell then reads the same text, so loops, `$(…)`, settings, `cd`, pipes, quotes and here-documents are carried by construction, and every guard still sees the real command.
- **D. No line at all, always "put it in a script file".** Simple, but costs every heavy command a file, PowerShell has no bash on its PATH here, and `-File` loses failures. Kept only as advice in the "no whole line" words.

## 3. The design, to the function

### 3.1 `pc-door.mjs`

- **`prepare(cmd, ps)` keeps every character's place.**
  - A here-document's body becomes spaces, line ends kept.
  - A here-string becomes `''` plus spaces.
  - A continued line end becomes spaces of the same length.
  - Offsets in the read text are then offsets in the typed text. Tried on 1,833 commands (seat 2's lists, every command string in the guard's test file in both shells, my multi-line ones): all read exactly as the frozen reader reads them (`t-reader.mjs`).
- **`parse`: each step also carries `starts`** (where each word begins) beside `ends`, always. One line at the loop top does it: `if (!st.length && word === '' && !has) at = i`, pushed in `endWord`.
- **`launchAt(w)`, new:** the first word that is neither `if|elseif|while|until|then|do|else|time|command|!|$?` nor `NAME=value`. The launcher goes there: after settings and the shell's joining words, before `timeout`, `env`, `nice`, `xargs`, `find`. `commandIndex` is unchanged.
- **`say.launch({ branch, why, launcher })` replaces `say.exec`:** `node "<launcher>" exec "<branch> — <what>" [--why <w>] --`. It never takes a command. A branch that fails `safe` (`/^[\w .:\/@+-]+$/`) prints as `<branch>`.
- **`say.needsLock` and `say.refused` end with one of these closings**, and the command, when there is one, is always the last thing in the message (the gap warning and "Held now by" move above it):
  - **whole line (guard):** `In the background, your command with the launcher in front of that step. Fill in <what>; change nothing else:` then the text. In `say.refused` it opens with `Only if it must run on this PC, with a true reason (…): … Put the reason in place of <private|windows|timing>`.
  - **by hand (guard):** `No whole line can be given: <because>. In the background, from the same folder, type your command again with this in front of that step:` then the bare `say.launch` words.
  - **runner** (vitest, Playwright, `breaks.mjs`, `requireExclusive`): `…type your command again with this in front of the step that started this run:` then the bare words.
  - **`exec`'s own refusal:** `…start the same command again with --why <private|windows|timing> before its "--".` No reprint, which removes finding 6.
  - **`run`:** `…start it again with --why <private|windows|timing> after "run".`
  - **inside a hold:** as now.
- **`needsLock`'s first line names the step:** the typed text of that step, cut at 80 characters. Only the chat that typed it sees it.
- **Unchanged:** `door`, `insideDoor`, `booksItself`, `wholeCheck`, the lock, the line, the record.

### 3.2 `push-guard.mjs`

- **`steps()` gives each step a `place`:**
  - top-level step: `{ at: starts[launchAt(w)], lead }`;
  - a step read out of `bash -c`, `powershell -Command`, `cmd /c`: the outer step's place, so the launcher goes in front of that shell, whole;
  - a step inside `$( … )` or backticks: `{ no: 'it stands inside $( … )' }`;
  - `eval`: `{ no }`.
- **`steps()` also marks `behind`** on steps read out of a shell that already stands behind `gatelock.mjs exec`. `verdict` skips the lock verdict for those; the push and typed-holder checks still run. Today the frozen guard refuses `exec "x" -- bash -c '…'` again, forever (`t-through.mjs`).
- **`ownLine(step, cmd, tool, cwd, facts, why)`, new**, returns `{ text }` or `{ front, because }`. No whole line when:
  - CI is typed for the step (`CI=` before the tool, or set by an earlier `export CI=` or `$env:CI=`): "CI is set in it; take CI out: with it set a run hides itself from the count";
  - the lead word is the shell's own (`source`, `.`, `eval`, `Start-Process`, `saps`): "the launcher starts programs: write that step as a program and its words";
  - `place.no` is set;
  - the launcher path or folder fails `safe`;
  - the text is over 3,000 characters;
  - anything throws. That must stay a refusal, never fall into the hook's let-through.
- **Otherwise `text = go + cmd.slice(0, at) + front + ' ' + cmd.slice(at)`.** `go` is `cd "<folder>" && ` in Bash and `Set-Location "<folder>"; ` in PowerShell, where the folder is the one the guard read the command in. It is needed because a background shell starts in the chat's starting folder, not where the foreground shell stood. It now stands in front of the whole untouched text, never a rebuilt step.
- **`lockVerdict` passes `line: why => ownLine(…)` in `facts`.** The record's `what` becomes the step's words from `commandIndex` on, through `shown()` as now.
- **One refusal per call stays.** Two heavy steps take two rounds; each printed line is correct.

### 3.3 `gatelock.mjs` `exec`

- **`howToStart(parts)`, new, runs before the door and the lock**, so a refusal costs no wait.
  - One string holding white space: a command line for Windows' own shell, as today. The guard never prints one.
  - Otherwise the words are started as words. On Windows the file is found by PATH and PATHEXT, as a shell finds it, then by its ending:
    - `.exe`, `.com`: started directly, each word quoted only when it is not plain;
    - `.cmd`, `.bat`: through `cmd /d /s /c`, words quoted. A word holding `%`, `"` or a line end is refused aloud, nothing run;
    - `.ps1`: `powershell -NoProfile -Command "& '<file>' <words>; exit $LASTEXITCODE"`. Plain words go unquoted so `-Name` still names a parameter; curly quotes are doubled too;
    - `.sh`, `.bash`: `bash <file>`, or refused aloud when the PATH has no bash;
    - anything else: `"x" is no program this PC can start…`, exit 2.
  - Off Windows: `spawn(words[0], rest)`.
- **`runPlain` and the held path both start through it.** `cmd`, the joined text, stays only as the label for the record, the line and `--kind`.
- **A last line on stderr whenever `exec` ends without having started its command:** `gatelock: NOT RUN — the command after "--" did not start.` A typed `2>&1 | tail -1` now filters the launcher's words too; today that shows only "Do not loop or poll".
- **`--in` stays as an option** (the guides name it); nothing prints it.

### 3.4 What is printed, by shape (`L` = `node "<launcher>" exec "<branch> — <what>" --`)

Each row was pasted for real in its shell (`t-paste.mjs`): 34 of 34 ran the same tests, folder, settings, output around it and exit code.

| Typed | Printed, after the folder step |
|---|---|
| `for f in a b; do node --test "$f" c; done` | `for f in a b; do L node --test "$f" c; done` (one hold per turn) |
| `node --test $(ls *.test.mjs)` | `L node --test $(ls *.test.mjs)` |
| `RAPTOR_GATE_LOCK=… PC_WAIT_MS=500 node --test a b` | `RAPTOR_GATE_LOCK=… PC_WAIT_MS=500 L node --test a b` (the typed lock is the one used) |
| `export SHOTS=pics; node --test a b` and `$env:SHOTS='pics'; …` | the same text, `L` in front of `node` |
| `echo before && node --test a b 2>&1 \| tail -3; echo after` | the same, `L` in front of `node` |
| `cd sub && A=1 node --test ../a ../b > out.txt; echo done` | `cd sub && A=1 L node … > out.txt; echo done` |
| `timeout 600 node --test a b`, `ls … \| xargs node --test`, `find … -exec node --test {} +` | `L timeout 600 …`, `ls … \| L xargs …`, `L find …` |
| `bash -c '…'`, `cmd /c .\two.cmd x` | `L bash -c '…'`, `L cmd /c .\two.cmd x` (as typed, whatever that did) |
| `./two.sh x`, `.\two.ps1 x`, `bash < two.sh`, `cat two.sh \| bash` | `L ./two.sh x`, `L .\two.ps1 x` (a failing one gives exit 3 both ways), `L bash < two.sh`, `cat two.sh \| L bash` |
| a here-document, a here-string or continued lines before or in the step | the whole text, lines kept, `L` in front of the step |
| `if …; then node --test a b; fi`, `run() { node --test a b; }; run`, `if ($?) { … }`, `& node …` | `L` in front of `node`, in place |
| `"b c.test.mjs" --test-name-pattern "50% ^x"`, either quote kind | unchanged words; `%` and `^` reach node whole |
| `CI=1 …`, `export CI=1; …`, `$env:CI='1'; …` | no whole line: CI named |
| `source two.sh`, `eval "…"`, `Start-Process node …`, inside `$( … )`, over 3,000 characters | no whole line: the reason, and the bare `L` |
| `exec "x" -- "cd raptor-port && node y"` refused | "start the same command again with --why … before its `--`" |
| `RAPTOR_GATE_HOLDER=…` typed | refused outright, as now |

Words through the new start (`t-words.mjs`): 0 quiet differences; 4 refused aloud (a `.cmd` file given `%`, `"` or a line end).

## 4. What is deleted

- **Guard:** `runPart`, `settings`, `quoteWord`, the computed `go`, `leftOut`, the "script file holding this command" advice, the script-to-shell mapping, `handed` and `script` in `needAt`.
- **Door:** `asTyped`, `say.exec`'s `command`, `go` and `dir`, the "CI is left out" line.
- **`exec`:** the join as a way to start, the reprint in its refusal, the regexp rewrite of `run`'s refusal.
- **Runners:** three `asTyped` calls and `requireExclusive`'s printed command.
- **Rules gone:** two shell quotings, `exec`'s quoting, tool-word search, redirect cut, five script forms, which settings to keep. **Rules added:** where the launcher goes, five "no whole line" cases, four file endings.

## 5. Tests to write, each failing first

1. **Reader keeps places** (`pc-door.test`): here-document, here-string, continued lines in both shells. `prepare` keeps the length, and every `starts[j]` points at its word in the typed text.
2. **The identity** (`push-guard.test`): for the shapes of 3.4 and for every command string in the guard's own test file, in both shells: whenever a whole line is printed, it is the last thing in the refusal, and removing `go` and `front + ' '` gives the typed command byte for byte. Today's guard gives `-- node --test '$f'`.
3. **No whole line, and why:** the CI forms, `source`, `eval`, `Start-Process`, `$( … )`, over the limit. The refusal ends with the bare words ending in `--`, no printed line ever holds `CI=`, and a typed `RAPTOR_GATE_LOCK` or `RAPTOR_PC_RECORD` is always kept.
4. **Pasted for real, Bash and PowerShell, through the real `exec` on a disposable lock** (Windows only; this replaces 'final 2.5').
   - Probe test files log their file, folder and settings.
   - Run as typed, then as printed, from another folder.
   - The log, the lines around it and the exit code must match, and the record must show `got` once per heavy step.
   - With a lock typed in the command, the `got` is on that lock, not the environment's.
   - Shapes: the five findings, a pipe, a here-document, `timeout`, `.sh`, `.cmd`, and a `.ps1` that fails with 3.
   - Write PowerShell text with a byte-order mark: without one, 5.1 reads the "—" as a quote.
5. **Words whole** (`gatelock`): the 16 word sets to a node program, a `.cmd` file, and a bash script where bash exists. A `.cmd` given `%` gives exit 2, "Nothing ran", no `ask` in the record. `source x` gives exit 2 before any wait. One string with a space still runs as a line.
6. **Nobody prints a command back** (`pc-door.test`): vitest's refusal of two files with `-t "a b"`, `requireExclusive`, `exec … -- npm run perf`, the one-string self-test (finding 6), and `run`. Each has its closing words and no `-- <command>`.
7. **Behind the launcher:** `L bash -c 'node --test a b'` passes; `L bash -c 'git push origin main'` is still refused.
8. **A give-up shows through a filter:** beside a held disposable lock with a short `PC_WAIT_MS`, the last stderr line says NOT RUN and the exit is 75.

**Existing tests whose expected answer changes (D4303), all pinning a rebuilt command:**
- `push-guard.test`: 'the lock: a full run needs explicit membership…', 'D4370 a refusal while another chat holds the PC…', 'round 2, finding 3', 'leftover 1', 'leftover 2', 'fix read 5', 'R2 M7…', 'D4430 node --test needs the PC…', 'D4430 a script file is read one level deep…', 'D4430 the send line comes with the PC free…', 'final 2.5'.
- `pc-door.test`: 'a script that needs the PC to itself never runs outside a hold…', 'read 6', 'final 2.10'.

## 6. Left uncovered, and why acceptable

- **Git Bash rewrites a word starting with `/` into a Windows path** when the program it starts is the launcher. For node, npm and npx it already did. For a step led by a Git Bash program (`bash x.sh /pattern/`), `/pattern/` now arrives as `C:/Program Files/Git/pattern/` (measured). Paths still reach the same file. Worth one sentence in the refusal when the lead is not node, npm or npx and a word starts with `/`.
- **A filter or redirect typed after the step also takes the launcher's own lines**, and a pipe hides exit 75. Test 8 covers `tail`; `grep` can still hide it. That is the chat's own filter.
- **In PowerShell, `npm` typed runs `npm.ps1`; the launcher runs `npm.cmd`.** Same program behind both. Words with `"` inside can differ, as they already do in 5.1.
- **A `.cmd` file that reads `%1` itself** (not `%*`) splits on `,` and `=`, as it does from cmd.
- **Two heavy steps take two rounds, and each step has its own hold.** For one hold across several, the chat wraps them: `L bash -c '…'`.
- **A function or alias as the lead word** is refused aloud by `exec`, before any wait.
- **`CI` typed by hand in front of `exec`** still reaches the command, as today; many `exec` tests run with CI set, so I left it.
- **Three assumptions, not measured:** the 3,000-character limit (I did not find Claude Code's cap on hook output); the folder a background call's hook reports; the off-Windows start.
- **Seen on the way, outside this job:** the guard lets through a heavy step inside PowerShell `foreach (…) { }`, `ForEach-Object { }`, `if ($true) { }`, and Git Bash's `cmd //c`.

## 7. Tried, and only read

**Tried** (scripts and outputs in `D:/raptor-work/555/fable/`):
- `today.mjs`: the frozen guard's lines for 11 shapes.
- `t-words.mjs` → `out-words.txt`: today's join against the prototype start.
- `t-paste.mjs` → `out-paste.txt`: 34 lines pasted in both shells through a prototype launcher, 5 no-line cases.
- `t-real.mjs` → `out-real.txt`: 8 shapes pasted through the frozen `exec`, unchanged. Findings 2, 4 and 5 are fixed by the guard's change alone, and the typed disposable lock was the one used.
- `t-reader.mjs`: the reader's two changes on 1,833 commands.
- `t-small.mjs`: `-File` exit 0 against 3, and the path rewriting.
- `t-through.mjs`: the spliced shapes pass the frozen guard, except a shell behind the launcher.
- `t-uni.mjs`: accented and non-Latin words through a `.cmd` file.
- By hand: the PowerShell tool shows exit 3 for `.\fail.ps1`; it has no `bash` on its PATH; `npm` there is `npm.ps1`.
- Prototypes to build from: `line.mjs`, `start-words.mjs`, `make-reader.mjs`.

**Only read:**
- the lock, line and record code (unchanged by this design);
- the three runners' setups;
- `bg-cwd-guard`'s note on background folders;
- the door's plan;
- seat 2's report.

**Not run:**
- a real five-minute wait;
- Playwright or vitest through the new lines;
- Codex in a sandbox;
- anything on GitHub or Linux;
- the caret-escaping that would let a `.cmd` file take `%`.

## After the read of those edges (chat 568): only what every shell reads alike, only a folder written out (D4340)

Three seats read 5bb5e137d3, blind (`D:/raptor-work/568/edge-1.md` to `edge-3.md`), and found it short in the same two places again. A fresh
Fable was asked for the cause, not the list (`568/fable3/design.md`), and Opus built it. **Where this differs from the sections after it, this
one stands.**

- **Cause A: the quoted command is read by a third language.** `exec … -- "A && B"` goes to the system's own shell. On Windows a `'` is a letter
  there and a line end stops it: a failing test, or a second check that never ran, ended as 0, and the guard's own advice taught the form.
  A list of the differences has no end. **The rule:** the launcher takes a quoted command only when it holds nothing but what every
  shell reads alike (plain words, `"…"` words, `&&`, output to a file); all else is refused before anything waits or runs, the sign named,
  with the way out (a script file). The same on Linux. Where PowerShell took the inner double quotes out, the answer says so.
- **Found by the builder:** a `cd` to another drive in a quoted command. Windows' shell keeps a folder for each drive, so `cd C:/x && …` typed on D:
  goes nowhere, says nothing, and the check runs in the wrong folder. Refused, naming `--in`.
- **Cause B: the guard kept a belief where its reading ended:** a name's old value, a move that failed, `$(…)/..` folded away. **The rule:** a folder is
  followed for a push only where it is written out in plain letters. From any other folder step on, a push that does not name its branch is
  told to name it. A folder that cannot be seen from here (not there, made by the same command, a `*`, Git Bash's `/tmp`) is not known either.
  A guess from names still decides only which script the lock side reads. The folder `--in` gives the launcher is read the same way.
- **What stands behind the guard:** GitHub's own rule on `main` (nobody can bypass it) refuses a push of any commit whose checks are not green, a
  forced push and a deletion. A stray push can only publish work that is already green, without his word.
- **Cause C:** a PowerShell block is a loop's by the words at its own bracket depth, so a loop inside `( … )` is one. The loop's answer no longer
  says two opposite things.
- **Measured** (the designer's runs): 19,619 typed commands, no answer moved; the launcher typed 521 times, twice with a quoted command, neither
  refused; of 121 plain pushes 112 follow a folder written out, none a name.
- **Tests, over the families:** 'cause A', 'cause A 2', 'sixth 1' (504 lines: every way a name comes to hold a folder by every way a push leans on it),
  'sixth 2' in two files, 'fifth 2', 'third 4', 'fifth 5' (real runs in both shells). Seven failed on the code before. 23 parts taken out one at a time, 22
  noticed; the last (`cd -` forgetting what was lost) does change an answer, as a reader showed, and has its row now. **Expected answer that
  changed (D4303), under D4430:** 'sixth 1' (new with 5bb5e137d3, never live) followed `W=…; cd "$W" && git push` and now has it refused once.
- **Read by three seats** (29a7d3f5e6; `568/two-1.md` to `two-3.md`): both rules held. Fixed since, by the builder, each with a test that failed first
  ('cause A 3', 'sixth 3', more in 'cause A', 'cause A 2', 'sixth 1', 'sixth 2'): a `.sh` or `.ps1` named as a program inside a quoted command, which Windows
  opens and calls a success; "not there, so the shell stayed", which let a push from `cd ../job-*` through and sent an install in a scratch
  folder to the app's own packages (now the plain rule above); `--in` unread for a quoted command; a program Git Bash names without its ending
  (`/usr/bin/bash`) refused; how a check ends a `.ps1`, said in both refusals. 19,619 typed commands again: no answer moved.
- **Those fixes read by three seats** (725418f274; `568/last-1.md` to `last-3.md`): nothing new shown as passed, no new way to main. One fault, found by all
  three: `cd raptor-port` typed again inside `raptor-port` fails and the shell stays, but a heavy script after it was looked for only in the folder
  that is not there, and let through. **Now** the folder the shell would still stand in goes along with the unseen one (`stood` in `steps`): a push
  asks neither, a script or a walk file is looked for in both, an install is not ('sixth 4'). Three small ones with it: a script with a
  space in its name, a setting in front called a file, a script joined to a `>`.
- **Those read by three seats** (60a69a629c; `568/final-1.md` to `final-3.md`): the fault is fixed, the push side unmoved over 3,388 lines. Three rare ones,
  fixed: the answer to a loop looked only in the unseen folder, so one that leaves its checks running was sent to a script file as it was (one
  helper, `needOf`, asks for every rule now); a redirect typed first hid a script; a setting in front of a program inside a quoted command
  (`PATH=x node …`, run by a reader: exit 0, the check never ran) is refused in true words ('cause A 4').
- **And those by three more** (14d24b18fb; `568/end-1.md` to `end-3.md`): nothing of the four kinds. The full tests caught one slip the readers did not:
  `CI=1 …` in a quoted command had lost the launcher's own, better answer (efe0032d35).
- **Left:** [PC-DOOR-GUARD-GAPS].

## After the read of that build (chat 568): a folder in a name is followed, and the exit code is the truth (D4340)

Three seats read the build of the section after this one, blind (`D:/raptor-work/568/build-1.md` to `build-3.md`). The redesign held. Its edges
did not, the advice for the fourth time, so a fresh Fable took only those (`568/fable2/design.md`) and Opus built it (5bb5e137d3).
**Where this differs from the sections after it, this one stands.**

- **A folder held in a name** (`W=…; cd "$W" && git push`, `git -C "$W" push`, PowerShell too): the guard held the value but did not fill it into
  the folder, so git was asked in the hook's own folder and a push to main passed. **Now** names are filled in for `cd`, `pushd`, `Set-Location` and
  `-C`; `-ErrorAction Stop` is stepped over. A folder still unknown, or not there yet: a plain or `HEAD` push is refused, saying so and
  naming the way out; a push that names its branch passes.
- **The folder, the one before and the kept ones** go back together where a `( … )` ends. `popd` counts as a move. `cd -` goes back only in Bash:
  Windows PowerShell has none, and following it was a new way to main opened by e609ede914.
- **The advice:** several checks go behind ONE launcher as one quoted command joined with `&&`, so the exit code is right without reading a
  line; the same words hold in both shells and agree with `shipping-steps.md`. A server goes in a call of its own. Only files written for
  `node --test` are sent there. A loop's script file is told to keep each turn's result.
- **`if ($i % 2) {`** is no loop: a quoted word and a word inside `( … )` do not count, and `%` only as the first word.
- **The just-freed mark** counts as now when it reads up to 20 ms ahead of the clock.
- **Tests:** 'sixth 1' in two files; 'third 4', 'fifth 1', 'fifth 2', 'fifth 5' ask more. Six failed on the code before. 20 parts taken out one at a
  time, each noticed; random folder steps against the real shells, 1,356 in Bash (18 wrong before, 0 now) and 1,400 in PowerShell (0);
  19,619 typed commands, no answer changed (the designer's runs). **Expected answer that changed (D4303), under D4430:** 'fifth 5' accepted a 0
  after a failing check, each behind its own launcher; it follows the new words, where a failing check ends the call as failed.
- **Left:** [PC-DOOR-GUARD-GAPS].

## After the narrow read (chat 568): what a step stands in is read once, for both shells, and the advice holds no code (D4340)

Three seats read the fixes at the end of the section after this one, blind (`D:/raptor-work/568/narrow-1.md` to `narrow-3.md`). They fell short again,
so a fresh Fable found the cause and redesigned (`568/fable/design.md`), and Opus built it (e609ede914). **Where this differs from the
sections after it, this one stands.**

- **The faults, of the four kinds:** the guard's own words for several checks at once (`P="$P $!"` and a loop of waits) lost a failing check
  in PowerShell and gave the PC back too early; a PowerShell loop was given a line with the launcher inside it, so a turn that never ran
  was lost; `time` in front of a group hid its `&`; after a step into another worktree and back, a bare push was judged in the wrong
  folder; a brace joined to its word (`try{`, `%{`) hid what stood in it; a `.ps1` naming a program that is not there, after one that
  passed, ended with 0.
- **Cause 1:** only `parse` sees what a step stands in, but it handed on one number. Three places worked the rest out again from words, each with
  a list of its own, each for one shell. **Now** every step carries `in`: the groups it stands in, each with what opened it and whether it is a
  loop, for both shells. `steps` reads the loop and the end of a `( … )` from that; its own count and `LOOP` are gone. It follows `popd`,
  `Pop-Location` and `cd -`. In PowerShell a `{` is a block unless it follows `@` or `$`, which is PowerShell's own rule.
- **Cause 2:** advice written as shell code has to be right in two shells, two kinds of quotes and every script; three wordings each failed
  somewhere. **Now** `LEFT` holds no code: checks one after another, each behind a launcher of its own, or several files to one `node --test`.
- **A chat's own `&` with a wait is still let through:** 43 of 19,619 typed commands lean on one, 28 of them on a bare `wait`, which holds.
- **Measured:** over those 19,619 commands, the PC free and held, no answer changed (the designer's run).
- **Tests** 'fifth 1' to 'fifth 6'; 'third 4', 'fourth 1', 'fourth 2' and 'line 4' ask more. Eight failed on the code before. 17 parts taken out one at
  a time, 16 noticed; the 17th (`leaves` never handed on behind a launcher) changes no answer. **Expected answers that changed (D4303),
  under D4430:** 'third 4' the advice's words; 'fourth 2' names the answer each place calls for.
- **Found by GitHub's runs on the way:** a script typed as `.\x.ps1` is read on Linux too; the mark of a check that has just given the PC back counts
  from its first millisecond ('fifth 1' of `pc-line.test.mjs`).
- **Left:** [PC-DOOR-GUARD-GAPS].

## After its third read (chat 562): every step is asked first, and keys are hidden as words (D4340)

Three seats read the section after this one, as built, blind (`D:/raptor-work/562/read-1.md` to `read-3.md`). The one picture held. Two parts
fell short again, so a fresh Fable found the cause and redesigned them (`D:/raptor-work/562/fable/design.md`), and Opus built it. **Where
this differs from the sections after it, this one stands.**

- **What the guard promises** now stands at the top of `steps` in the guard: what it reads, what it does with a shape it cannot read, and
  what is therefore no fault. A new shape it cannot read gets the "script file" answer, not a rule of its own.
- **The cause (the guard):** the answer was wider than what was judged. `verdict` stopped at the first refusing step, and "put your whole
  command in a script file" then moved the rest, a push to main among it, to where the guard does not look. **Now** every step is asked
  for a push and the PC's key first, and `ownLine` asks the other steps for CI and for what they leave running before it answers.
- `do`, `then`, `else`, `if`, `while`, `until` and `!` are dropped by `parse` (kept in `joins`): five places had answered "what is this step's
  first word" from three lists. "A shell was given this" is a fact of its own (`given`), not guessed from `place`.
- **Left running** is the step with the `&`, what is joined to it, and the group it closes; not every step before it. So a check may build,
  start its own server, run and stop it. The advice "end with: wait" is gone (a failing check then ended with 0): it names `p=$!` and
  `wait $p`.
- **The cause (keys):** where a value ends is a fact the words hold; a pattern over a written line has to guess it. **Now** a text is split
  into words by `parse`, and `hideWords` hides the rest of a word or the next word. `VALUE` and the chain of patterns are gone.
- **A `.ps1` given to the launcher:** one that never parsed, or whose program is not found, ended with 0; now with 1. One with no mark and
  a character past plain ones is given to PowerShell as the text it is.
- **One vitest file** is one file by its full address, or where that very file is there.
- **By the builder, past the design:** the `.ps1` rule counts only a program not found or a file not read (the design counted every error,
  also one the script let pass), and a file that asks where it stands (`$PSScriptRoot`) is started as a file still; a here-document's body
  is read line by line; what cannot be read at all is hidden whole.
- **Tests:** 'third …', each seen failing first; 'line 4' also gives the guard every line it gave. 72 breaks of the second design and 48 of
  this one: each caught, but for six that change nothing a chat could meet. **Expected answer that changed (D4303), under D4430:**
  'again 3.5' let `./store.test.ts` through as one file; vitest runs fourteen for it, so it is refused.
- **After the read of this design (chat 562; `last-1.md` to `last-3.md`, the design `562/fable2/design.md`, d380193d97):** four faults, each of the
  kinds he chose to have fixed. `parse` now counts the groups open where a step ends (`d`, `leftAt`), in place of `group` and "the & stands on
  the group's end", so a loop or a group piped or joined and then sent to the background is left running as a whole. A brace no longer
  stops the joining words, and in PowerShell a block's braces part steps (`try`, `foreach` and `ForEach-Object` are read now). `leaves` is
  handed into a nested shell, `$( … )` and `eval`. The advice says to leave the `&` out, and for several at once `P="$P $!"` and a loop of
  waits: `-Wait` and one `p=$!` for a whole loop each lost a failing result. A `.ps1` that never ran ends with 1 with a dash in it too.
  Tests 'fourth …'; 21 breaks, each caught. 'third 4' expects the new words (D4303, D4430).
- **Left:** [PC-DOOR-GUARD-GAPS]. How much more is fixed after the next read: the backlog item's "How much more to check".

## After its second read (chat 559): one picture of what stands around a step (D4340)

Three seats read the fixes below blind (`D:/raptor-work/559/read-1.md` to `read-3.md`). The whole line held again: 27 of 28 pastes ran the
same. Two fixes fell short, so a fresh Fable found the cause and redesigned them, and Opus built it. **Where this differs from the
section after it, this one stands.**

- **The cause (the guard):** each rule looked for its fact in the one typed shape it was written for: `behind` only where a shell with
  `-c` followed the launcher, settings in front of a shell dropped, the lock, CI and the key each reading a different part. **Now**
  `steps()` builds one picture for each step (`set`, `launcher`, `left`, `place`, `typedKey`) and every rule reads only that. The words
  after the launcher's `--` are read as a step of their own, one quoted string among them (so a push to main in one is stopped too).
- **Behind the launcher** there is one answer, `say.behind`: what goes on in the background, a lock or record set in front of it (every
  name given), or CI with no reason typed. The door is not asked there: `exec` asks it.
- **No "type it this way" any more.** Pieces of a command (`bash -c '<the whole loop>'`, `env NAME=<yours> <that step>`) dropped what was
  typed before them. `ownLine` gives one of three: the whole line; what to change first (CI, left running); or "put the command in a
  script file", with its first line and the line that starts it. In PowerShell the launcher is given the `.ps1` itself, not
  `powershell -File`, which loses a failure's code (the builder's change to the design).
- **The cause (keys):** a second, partial reader for words beside the one for text. **Now** the words are written as one line and one
  reader hides the keys of both; the "branch" a chat types is hidden the same way (`whose`).
- By the host, not part of the redesign: a port ask gives up after five seconds in all ('again 1.5'); a test file named without its
  folder is not "one file" ('again 3.5').
- **Tests:** 'again …' in the three files, each seen failing first; 'line 4' now follows the script-file answers for real too (five
  shapes). **Expected answers that changed (D4303), words only, under D4430:** 'line 2' (the reason, then what to change or the script
  file, no longer the bare words), 'read 2.1', 'read 3.1', 'read 3.2' and 'read 3.5' (its title too).
- **Left:** CI written inside a script file given to the launcher; a browser or unit file left running by a script file; a chat with no
  guard (Codex) typing `exec … -- env CI=1 bash -c …`; one small job with a record of its own and no launcher, on purpose.

## After its first read (chat 558): "no whole line, and why" has three more entries

Three seats read it blind; the design held (seat 3). Each finding has a test, "read <seat>.<finding>", failing on the code before.

- **No whole line** where the launcher in front would not cover the step: a lock or record set in front of it (behind the launcher instead:
  `L env RAPTOR_GATE_LOCK=… <step>`), a step still running when its shell ends (a single `&` with no `wait` after it, `start` without wait, a
  script file that does it), a step in a Bash loop (the whole loop to one `bash -c`).
- **Behind the launcher** a step is asked about after all where it would outlive the hold, the hold is on another lock, or CI is typed for a
  check GitHub can run and no `--why` was given. `exec` does not pass CI on to a command given the PC with no reason, and refuses one that types it.
- The folder step is `cd "…" || exit 1; ` and `Set-Location -ErrorAction:Stop "…"; ` (that order: the background-folder guard reads it).
- A command goes into the record as its words, each hidden whole before they are joined (`masked`, `shown` in `pc-door.mjs`); the lock's owner
  file and its history hold no key either.
- Left: `-r` stays "settings of its own" (vitest's short `--root`); `-p KEY` is not hidden (`mkdir -p x` would be).
- **Tests whose expected answer changed (D4303), each under D4430:** the folder step's words in 'finding 6…', 'D4430 the way through is written
  for the shell that asked', 'line 1'; 'last 3.8' (`xargs -L1` was let through as one file: it is one LINE, so it is refused; `-0n1` stands in its
  place); 'line 1' and 'line 4' (a lock set in front, and a loop, came back whole: no whole line now; `env RAPTOR_GATE_LOCK=…`, a first step sent
  to the background and `$r = node …` stand in their place); 'exec with CI set still takes the lock…' (CI typed in the command went on to ask for
  the lock: refused before that now).

## As built, where it differs

- `say.launch` is `say.front`: a call written `.launch(` makes the door's own file read as a script that opens a browser.
- A word for a `.ps1` file is left out of quotes only when it is a parameter's name (`-Name`): unquoted, `a,b` would become a list.
- `--in` is printed by nothing; the frozen copy's commands in the handoffs still use it.
- The words the launcher stands behind (3.2, `behind`) are read as `exec` only from node running a `scripts/gatelock.mjs`.
- The tests are 'line 1' to 'line 8'; 'line 4' pastes 19 commands for real (12 of them on GitHub's Linux machine too) and compares the tests run, their folder, their settings, the lines around them and the exit code. Each was shown to fail on the old code, and ten breaks of the new code are each caught (`D:/raptor-work/555/mutants.mjs`).
- **Tests whose expected answer changed (D4303), each by this design under D4430; each expected the chat's own words back, rewritten, and now expects them as typed:** in `push-guard.test.mjs` 'finding 6: in the PowerShell tool…', 'round 2, finding 3…', 'leftover 1…', 'fix read 5…' (its title too: "comes back as typed"), 'D4430 node --test needs the PC…', 'D4430 a script file is read one level deep…'; in `pc-door.test.mjs` 'a script that needs the PC to itself…', 'read 6…' and 'final 2.10…' (titles too: the words to put in front, never the command) and 'final 2.12…' (the refusal of `run` says where the reason goes, no longer the whole command). 'final 2.5' is replaced by 'line 1', 'line 2' and 'line 4', which hold all it held but the shell named for a script file: the script is now started as typed.
