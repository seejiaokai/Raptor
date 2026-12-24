# The copy place guard and the copy steps: the reads (chat 586, 25 Dec 26, [COPY-CLEANUP-STEPS])

**Seats.** A fresh, blind Opus 5.6 (high) read the guard and the guide change: about 159,000 tokens. Astra was out of allowance until
27 Dec 26, 5:58 am, and read nothing; on his "Use Fable now" a fresh, blind Fable 5.2 (high, about 217,000 tokens) sat in and read the
version after Opus's fixes. Astra's later read is on [ASTRA-LATE-READS] (D3468).

## Opus

| Find | What was done |
|---|---|
| Must fix: after `cd /c/…` or `cd /tmp`, an ordinary relative copy was refused, naming a folder that would never exist | the guard refuses only a path it can place for certain; tests, seen failing first |
| `cmd`'s `cd /d <path>`; git's addresses, branches and option values, PowerShell's `-ItemType` and `-Exclude` values taken for folders | only what a command makes is asked about; tests, seen failing first |
| Let through: a copy into `D:/` itself, `D:/r600/$s` in a loop, `git worktree move`, `export C=…`, `$n='…'` | refused now; tests, seen failing first. The rest it named is in the header's "NOT SEEN" |
| The delete step could lose a worktree's commit or an ignored log | codex-guide step 6 checks both before anything goes |
| The note told a chat to move a folder he asked for, for 15 minutes; its printed form had no test | "and he did not ask for it there", 5 minutes, a test |
| A script merely told of a missing path is refused | a word with a space passes; the refusal says to leave a missing path out |
| The handoff skill named only the chat's own copies | its helpers' copies and app builds too |

## Fable, on the version after those fixes

| Find | What was done |
|---|---|
| Must fix: `cp -r x /d/r600 2>&1` let through, the redirect taken for the destination (opened by the fix of Opus's second find) | a redirect is no word of the command; tests, seen failing first |
| `popd` not followed: `pushd /d; ls; popd; mkdir build` refused | followed; tests, seen failing first |
| `D:/r600-$r` in a loop let through | refused when no name at the top of D starts so; tests, seen failing first |
| Step 6's first check cannot run on a build copy that is no repo; walk pictures and "once it is live" missing | written in |
| Five "passes" tests never reached the reading of the command | run again from the top of D, where they do |
| `mkdir ../../../../r600`, `D:/raptor-work/../r600`, `powershell -exec … -c`, a bare `D:` | followed; tests |
| Other ways in, and a `cd` that fails | named in the header's "NOT SEEN" |

**Checked by the host.** 18 tests, green. Real past commands of the chats' records put to the guard, none of them run: 233,494 after
Opus's fixes, 563 refused; the newest 159,946 again after Fable's, 261 refused. Every one is a loose folder or file at the top of D, but
for 4 readings of a record cut short in the log.
**Not checked:** the note in a live chat, which needs a real new folder there.
