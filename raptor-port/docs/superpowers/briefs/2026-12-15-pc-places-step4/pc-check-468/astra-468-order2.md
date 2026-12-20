The host's answer to your stop (chat 468), after running your nine new tests outside your sandbox
(`node --test --test-name-pattern="^PCC467 " scripts/pc-fixes.test.mjs`, from `raptor-port/`):

1. **R (c), the detached checkout, passing today: allowed.** The order itself says "A detached HEAD gives 'unknown' as
   today" — it guards unchanged behaviour, so it is right that it passes before the fix. My order's "each must fail
   today" was wrong for that one case.

2. **Seven of the other eight fail for the reasons the design gives** outside the sandbox: R (a) and (b) give
   `'unknown'`; F1 (a), (b), (c) leave 11, 11 and 10 free; F2 detached "lock free while port 4300 still answers"; F2
   bound has no warning line. Good.

3. **F2 Windows fails for the wrong reason outside the sandbox** (0.6 s, not a timeout — the 15 s timeout was your
   sandbox): `the leaf did not survive to close its own port` — the leaf died, so the test never reproduces the fault
   and could not pass after the fix either. The likely cause (check it): on Windows, Node (libuv) puts each
   NON-detached direct child into a job object that kills it when its Node parent exits (with silent breakaway for
   grandchildren). Your middle is a Node process that spawns the leaf as a non-detached direct child, so the leaf dies
   when the middle exits. In the real K11 chain the runner is NOT the direct child of a Node process: npm (Node) →
   `cmd /c playwright test` (the direct child, killed by npm) → the runner (cmd's child, which broke away from npm's
   job), so it survives. Make the stand-in follow that chain: for example the middle starts the leaf through a shell
   (`spawn(..., { shell: true })`, so a `cmd` is the middle's direct child and the leaf its grandchild), or start the
   leaf detached — whichever truly leaves the leaf alive, with its parent link pointing at the dead middle, and
   unreachable from `taskkill /T` on the top. Before any fix, prove it outside a sandbox if you can, else say so: the
   Windows case must fail today with "lock free while port N still answers" (not "did not survive"). Keep the
   portable and bound cases as they are. Clean up every stand-in in `t.after`.

4. **Then build the three fixes** exactly as the order says, and run the order's checks. The stop rule stands for
   every EXISTING test. Your last message as the order asks: what you changed, what you checked (command, pass or
   fail, counts), what is owed, and whether the Windows case failed today for the right reason (outside the sandbox,
   or not proved).
