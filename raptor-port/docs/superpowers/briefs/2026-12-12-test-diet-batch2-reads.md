# [TEST-DIET] batch 2 — the reads (his D3908, chat 350, 12 Dec 26)

The change: `src/ui/logout.test.ts` only (and `src/ui/logout.test.ts` back on break 25's list,
`scripts/handpass/breaks/draft-count-doc-words.json`). A test-only change, ranked low risk: Astra (GPT-6.3 Astra) alone
reads it (D3471, D3907). Its brief and report: `D:/raptor-work/350-test-diet/astra-copy/REVIEW-BRIEF.md`,
`D:/raptor-work/350-test-diet/astra-report.md` (work files, not kept in the project).

## Astra, round 1 — an exported copy of f2e3e047a, its builder notes taken out
Confirmed the fix: 64 green; the hush broken, 8 failed in about a second, nothing stalled; the cleanup runs after the
test's result is recorded and cannot turn a failure into a pass; no fixed wait. Two findings, both reproduced by the
host before fixing (a check made to fail on purpose; each held the block's cleanup to its 10 s limit and then stalled
the tests after it at 20 s — u3: cut off at 200 s; v3: 86 s, 4 failed):

1. **U3, two sign-outs overlapping:** a check failing before the first group of saves lands left both groups unlanded;
   the cleanup waited for ever. **Fixed:** each group's send is held for the cleanup like the slow saver's, and the
   cleanup lands each new one as it comes (landing the first starts the second) until every sign-out has ended.
   Astra's "always disconnect the saver" is not taken: the outer cleanup already unhooks the saver from sign-out
   (`watchSaves(null)`), and that saver writes only the test's own board; disconnecting it before the cleanup lands
   its sends could leave the sign-out waiting.
2. **V3, Stay then a fresh Logout:** a check failing before the second question is answered left it open; removing the
   handler does not answer it. **Fixed:** its `finally` answers Stay first, as the other V3 test's already did.

After the fixes: each made-to-fail check fails alone in 5 s (1 failed, 63 passed); the hush broken, 5 s, 8 failed;
break 25's whole entry 7 s, 47 failed; green three times, 5–6 s.

## The fix round's own narrow read — a fresh Opus, given only the fix diff and the two findings (06a3b4069)
No findings. It walked the cleanup loop's order step by step (the first group's send is held before any check can
fail; landing it starts the sign-out's second group, whose hold wakes the loop before the sign-out can end; no spin —
the loop wakes only on a new hold, and every land removes itself), and proved it in a scratch copy with the loop
counted: a check made to fail before the first group lands — 2 rounds, fake timers on, nothing left held, 1 failed and
63 passed in 4.35 s; the V3 check made to fail — 4.34 s, only that test failing, and with the old `finally` put back the
stall came back (cleanup at its 10 s limit, then 20 s each after). Vitest 4.1.10 runs this block's cleanup before its
parent's (`vi.useRealTimers()`), and no test started with fake timers on. No fixed wait. In the passing path the loop
goes round once, nothing held. Two edge cases checked, neither a finding: a send held after every sign-out had ended
(no test starts one), and a sign-out ending on nothing the loop can land (it times out at 10 s as before, the sign-out
stuck anyway).
