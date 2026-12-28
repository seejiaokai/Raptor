# The choices on the checks, as they go to him (chat 631, 28 Dec 26) — cleared

From the two plans written apart: `../plans/2026-12-28-checks-each-merge-fable-plan.md` and `…-astra-plan.md`. His words and the measured facts: `2026-12-28-checks-each-merge-his-words.md`. Read twice by a fresh Opus: eight changes, then three, all taken here.

## What goes to him

Every time below that says "about" is an estimate, except today's 17 minutes, which was measured.

**1. While a job is still being built, should every save run the full check?**
*When:* a chat has built a job, tests it, and fixes three things, saving after each. Today that is three more full checks.
- **A (recommended): a quick check at each save, about 5 minutes. The full check runs once the job is built and the faults found in it are fixed.** It runs again only if it fails, if you ask for a change, or if another chat's app change comes in. That is about 2 or 3 full checks a job; half of today's jobs take 4 or more. Nothing goes live without it.
  *What we lose:* a fault elsewhere in the app shows up late, not at the save that caused it. The testers may be pressing an app whose tests are failing. The full check no longer runs while they test, so that wait moves to the end.
- **B: as now.**

**2. After your "merge live", should the full check run again on the same files?**
*When:* a job passed at 14:00 and goes live at 14:20, nothing changed. Since 1 November, 191 of 193 of these repeats tested exactly the same files. 13 failed: 8 passed when run again, 5 were never settled.
- **A (recommended): no, when the files are proven identical and passed less than a day ago.** It still runs again when the job changed the checks themselves, the publishing or the test tools: five of the six merges on the busy day measured. The live app gets one full check each night it has changed. If that finds a real fault, you are told at once and nothing else goes live until it is mended or the old version is back. If only one job went live that day, your rule of today holds: the old version goes back if you do not answer. If several did, nothing goes back without your word.
  *What we gain:* the chat finishes about 10 minutes sooner and the machines are freed. Your link is no faster; it already updates within minutes.
  *What we lose:* a fault that shows only now and then gets one chance fewer to be caught, and could go unnoticed for a day or longer.
- **B: as now.**

**3. When a finished job only adds its written notes, should the full check run again?**
*When:* a chat adds its report on what it tested after the job has passed. One such save took 70 minutes on a busy day.
- **A (recommended): no, the small checks only,** for a short, tested list of files that count as notes. The nightly full check comes with this one too.
  *What we lose:* if a file the app does use were ever put on that list by mistake, a change to it could go live untested and be found only by the next full check. A trial first shows which notes the tests read. If the everyday ones are among them, the saving shrinks and I will tell you.
- **B: as now.**

**4. Should we divide the slowest tests and spread the check over more of your 40 machines?**
*When:* at every full check. The slowest test file takes nearly 12 minutes by itself, so no check can finish sooner than that. This would change your "leave it" of 27 December.
- **A (recommended): yes.** A check running alone falls from about 17 minutes to about 8 to 12. With two at once, the second takes about 14 to 18. A trial decides how far to divide. It helps only while the project is public.
  *What we lose:* a test could be dropped in the cutting; the list of every test, compared before and after, is there to catch that.
- **B: no.** With Pro alone, about 14 to 17 minutes for a check running alone.

**Where Fable and Astra differ:** both propose all four. Astra would do 1 first. Fable would do it last, because with Pro and 4 it is not needed until the project is private. I put it first because you asked for skipping first.

**The order I would build them:** 1 first, with three unsteady tests mended beside it: they failed 20 of the 351 checks of the last five days, with no fault found in the app. For at least a week, 2 and 3 run as a trial that only notes what it would have skipped, and 4 is built in that week. Then the two safety rules you settled today. Only then are 2 and 3 switched on. Each goes live on your "merge live" and can be switched off again. Building time, by the two plans' estimates: 1, half a day to two days; 4, one to four days; 2 and 3 together, two and a half to nine days.

## For the agents, not for him

- 1 A changes D1086 (the check overlapping the walk among it), D1089 and D4638 ("every test still runs on every run" becomes every FULL run). The form is Fable's: a draft pull request runs the quick part, and GitHub itself refuses to merge a draft. "checks passed" (D4270) must never appear on a quick run. The quick part should hold the code check and the tests that only read the project's files: of the 24 failed runs of 26 to 28 Dec, 8 were those (chat 631's own sorting, in the words file). D4691 (chat 628's branch) may put the code read before the walk: settle with that chat what "built and mended" means in the rule.
- 2 A replaces D4638's repeat where the files are proven the same. As Astra: the full repeat stays when the checks, the publishing or the test tools themselves changed. D4680 and D4681 are built first, D4680 read for the night's check as told to him above.
- 3 A narrows D1086, D1089 and D4638. First find which notes the tests really read (one trial run). It also re-uses a pass when `main` brings in only notes (both plans). `.claude` hooks never count as notes (Fable's FIND 4). D3903 already covers pull requests of pictures alone. The nightly check comes with 3 A even if he picks 2 B.
- 4 A changes the second half of D4631 and D4638's "long parts first". Fable: about 42 parts, 9 files cut, 8 minutes. Astra: 36 parts, 5 files cut, 10 to 12.
- One of the three unsteady tests is already mended on `claude/msq-older-599`, not live.
- The private day is planned in both and waits for the handover (D3904). 1, 2 and 3 are what make his PC enough then.
