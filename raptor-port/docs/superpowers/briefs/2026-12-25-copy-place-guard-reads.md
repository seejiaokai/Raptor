# The copy place guard and the copy steps: the reads (chat 586, 25 Dec 26, [COPY-CLEANUP-STEPS])

**Seats.** A fresh, blind Opus 5.6 (high) read the guard and the guide change: about 159,000 tokens. Astra was out of allowance until
27 Dec 26, 5:58 am, and read nothing. Its seat is still open: a fresh Fable, or Astra once it is back (D3468).

| Opus's find | What was done |
|---|---|
| Must fix: after `cd /c/…` or `cd /tmp`, an ordinary relative copy was refused, naming a folder that would never exist | the guard refuses only a path it can place for certain; tests, seen failing first |
| `cmd`'s `cd /d <path>`; git's addresses, branches and option values, PowerShell's `-ItemType` and `-Exclude` values taken for folders | only what a command makes is asked about; tests, seen failing first |
| Let through: a copy into `D:/` itself, `D:/r600/$s` in a loop, `git worktree move`, `export C=…`, `$n='…'` | refused now; tests, seen failing first. The rest it named is in the header's "NOT SEEN" |
| The delete step could lose a worktree's commit or an ignored log | codex-guide step 6 checks both before anything goes |
| The note told a chat to move a folder he asked for, for 15 minutes; its printed form had no test | "and he did not ask for it there", 5 minutes, a test |
| A script merely told of a missing path is refused | a word with a space passes; the refusal says to leave a missing path out |
| The handoff skill named only the chat's own copies | its helpers' copies and app builds too |

**Checked by the host.** 14 tests, green. 233,494 real past commands of 1,121 chats' records put to the guard, none of them run: 563
refused, every one a loose folder or file at the top of D, but for 4 readings of a record cut short in the log.
