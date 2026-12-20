# Read only the fix round of a test harness (chat 464, 17 Dec 26)

Read only; run nothing; answer in your final message. Thinking: high.

A test harness for a local PC job scheduler (D:/raptor-work/464/s2/, design: raptor-port/docs/superpowers/briefs/
2026-12-15-pc-places-step4/fable-464-harness-rethink.md sections 2 and 4) was read blind and returned READY AFTER
FIXES: D:/raptor-work/464/read3-s2.md. Eight findings were fixed (1, 2, 3, 5, 7, 9, 10, 11); the builder's notes:
D:/raptor-work/464/fix3.md. The whole change is D:/raptor-work/464/fix3.diff (before: D:/raptor-work/464/s2-before-fix3/,
after: D:/raptor-work/464/s2/). Read only the diff and the lines it touches, with enough surrounding code to judge it.

For each of the eight findings: FIXED, STILL BROKEN, or FIXED BUT BROKE SOMETHING ELSE, with the line. Then any new
fault the diff itself brings, only in these classes: a gate that can pass before its event or on stale evidence;
something a case starts that can outlive it unlisted; touching real lock or record paths or opening files inside a
lock or record folder from the harness; lost or overwritten evidence; the harness causing the behaviour under test; a
script that cannot reach its CASE-END line. Each with file, line, what goes wrong, sure/likely/possible and the
smallest fix. Then one line: READY TO RUN or NOT READY (naming the cases affected).
