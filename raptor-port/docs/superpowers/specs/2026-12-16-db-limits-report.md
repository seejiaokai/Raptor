# [DB-LIMITS-TEST] — the report (started by chat 427, 16 Dec 26, before the sitting)

The report the plan's §7 names (`../plans/2026-12-14-db-limits-test-plan.md`). Round 1's results go above this section
once the tries have run; questions for the IT side are listed at the end, **none sent**. Made-up values only: no word,
name, id or file name of the IT side's kit, no host or account value.

## Known limits of this practice test (D4145)

His D4145 ended the code reads with a narrow final check after Order 6a.15 and said that what it did not find is listed
here, as a known limit of a practice test. Every result below this report's tries is read with these in mind.

### A. What the checks did not cover

1. **Order 6a.16 was read by no one.** It fixed the 11 faults the final check proved (eight fixes, fifteen files, about
   180 lines). It rests on its own 20 failing-first proofs and the full suites on his PC at `7dc0046859` — limits
   1400/1400, harness 51/51, hosting 72/72 — not on a blind read (D4145 made the final check the last read).
2. **The final check hunted no new faults.** The two Astra seats checked only that each of 6a.14's 21 fixes was right
   and broke nothing; the security Opus checked only that no fix weakened a safety stop; Fable stood down. A fault
   outside those fixes that the earlier rounds (6a.1 to 6a.14) missed may still be there.
3. **The kind of fault most likely to remain: a later step hiding the real result.** From the read of 6a.12 on, almost
   every fault found was of one kind — a step after the main one (a private note, an inventory, a closing receipt, a
   local clean-up) failing and replacing or dropping the first outcome, so a result line read STOPPED where FAILED was
   right, lost a second failure, or lost a count. 6a.15 and 6a.16 went through every command for this kind, yet the
   final check still found 11 inside the fixes themselves. **What it can do:** misreport what happened. **What it has
   not done in any read:** let a refused action go ahead — from the read of 6a.14 on, the safety seats found nothing of
   their own kind, and in the final check the security Opus found nothing at any level.
4. **One hosting test behaves differently on the builder's machine.** The publishing tool's timeout test failed there
   (71/72, the same as at 6a.15) and passes on his PC (72/72). That the builder's sandbox is the cause is not proved.

### B. Filed, not built — each stops the run rather than letting anything through

- The user-list read in try E1 is made as account C — a new read, to be a row in Order 6b that the security reader
  reads.
- Removal's late check for connections runs only while a removal run still reads the hosting app: a connection that
  appears after the whole removal has finished would be missed. The final inventory is the backstop.
- The page steps Order 6b adds belong in the browser guard's own files.
- Two cases of the data sign-in check not yet tested; the paths of his own clicks matched with one slot; a sign-in page
  file served from a static-files host is refused while signing in; the silent renewal waits a fixed 5 seconds.
- Tidiness only: try K1's refusal flag is always true; M1 takes no fresh clock reading at its start; the stand-in loads
  the harness from the working folder; a local stage name.

### C. Limits of what the test can measure

- **`Talon basic` is an approximation** of the IT side's basic role, from their answer of 19 Nov 26, which does not
  give each right. Every result under it says so; the exact rights stay a question for the IT side.
- **A delay is "unmeasured", never guessed,** when the database's time stamp is finer than a millisecond or the clocks
  do not line up. A verdict that depends on it reads "unknown".
- **Some answers exist only on the real pages** (the plan v3.1 §12 and §13.4): whether Microsoft's maker page asks for
  the environment's record in the published form; whether the real answers have the documented form; whether the
  database takes a change from the admin's page; whether the callers' own connections can run an app-started flow;
  whether Microsoft adds a user to the environment by itself on a first visit. Each is recorded as found; an unsafe
  answer stops that step.
- **His trial account, not the IT side's:** one tenant, three accounts, a Trial environment (ends about 7 Jan 27,
  extendable once to about 6 Feb 27). A try out of time is *not tested*, never dropped (D1745).
