# Word one question for the owner (chat 468, 18 Dec 26)

Thinking: medium. Read only; change no file; answer in your final message. You reword the question below before it
reaches him (his D2393, D4038). He is not technical: plain words, the app's and the PC's own names, every claim with its
consequence, short. Follow his rules for questions: it first says when it happens in real life — who is doing what, at
what point, how often (D2439); it shows its letter on the question (D2920); each choice is one line headed by its
letter; one decision only; the recommendation is named. Keep every fact below; add none.

His earlier answers on this job, for tone and context: `.claude/decisions-full/how-we-work.md`, rows `| D4184 |`,
`| D4187 |` and `| D4234 |` (search with grep; do not read the file whole). D4234 is his "A6 A" — the eighth very rare
problem, worded as "a heavy check's launcher stopped by force leaves its tests and browsers running up to about a minute
while the PC counts itself free".

## The facts (the host's, checked)

- The job: his PC is shared by several AI chats; a "heavy check" (a full test run with browsers) keeps the PC to itself
  under the checks lock. His PC check found that after an ordinary Ctrl-C of a browser test run, the lock was freed
  while the test runner and about 20 browsers kept running up to about 30 seconds, so another chat's work started
  beside them.
- The fix being finished: after Ctrl-C the lock now waits until the test runner has stopped (its test port goes
  quiet), up to 60 seconds, and the window says it is waiting. Playwright (the test runner) gives up on its own stop
  after about 33 seconds, so a normal Ctrl-C finishes well inside the minute.
- What is left: if the runner is still going after 60 seconds — it would have to be stuck past Playwright's own
  give-up — the launcher stops waiting, says so, and the PC counts itself free while the runner finishes. The same
  happens if Windows refuses to stop the check's own command within 2 seconds of the Ctrl-C. Then another chat's check
  or walk can start beside it: both run slower and a test may time out; no app data is touched; an interrupted run
  never counts as a pass. Not seen in the PC check; it needs a stuck runner or a refused stop.
- A (recommended): accept it as very rare — the ninth on the very-rare list. Nothing more is built.
- B: fix it — the lock itself would remember the test ports, so every chat keeps waiting until they go quiet even after
  the launcher has gone. That changes how every chat reads the lock: a high-risk job of its own, with its own reads and
  PC check.

## What to hand back

The question exactly as he should read it, ready to paste: a heading line "Question A9", the real-life moment, what
happens, then the two choices, each one line, A marked recommended. Under 170 words. Nothing else.
