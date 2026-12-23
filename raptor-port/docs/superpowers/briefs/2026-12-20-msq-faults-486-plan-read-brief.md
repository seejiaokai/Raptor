# Challenge a plan before it is built (chat 486, high risk)

You are one of two fresh readers, blind to each other. Change no file, commit nothing, start no server or browser. Repo root:
C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e (the app in `raptor-port/`). Read:

- The plan, whole, with the host's decisions at its end: `raptor-port/docs/superpowers/plans/2026-12-20-msq-faults-486-plan.md`
- What it answers: `raptor-port/docs/superpowers/briefs/2026-12-20-msq-faults-486-plan-brief.md`
- The full rows of each ruling it names, by the shell: `grep -h '^| D4247 |' .claude/decisions-full/*.md`
- The code it changes, and the callers of that code.

Do not read anything under D:/raptor-work/486/out, or the scenario reports. Do not repeat what the plan already lists as a risk
unless you can show it is worse than stated.

Try to break it. In particular:
1. Can moving the membership part out of `availableFor` change who earns OIL on any day, or make a published day read pending
   (D44, D45, D327)? Give the person, the dates and the order of actions.
2. Is there a man the new `withUsOn` wrongly drops or keeps: posted in, out, held, restored, archived, deleted, SANS run or ahead,
   moved between squadrons, ground crew, no Leave War row, a squadron whose war is not the loaded one, before the war is wired?
3. Does Task 3 silence a question that is still rightly his, or leave one he has lost? Every role, every order.
4. Does Task 2 send a question past the list it belongs to, or leave one hidden? Two-day inputs; inputs of two squadrons.
5. Is a reader, opener or writer missing from roll-calls A to C? Assume the fault is a missing call site.
6. Does any statement in the plan contradict a ruling's own words, or rest on a reading it does not name?
7. Would each first test fail today for the stated reason, and could it pass while the fault remains?

The app's stored world is demo data that will be cleared before the database step: do not report harm that exists only in data
already stored when the code is right going forward.

A finding needs a concrete failure (setup, action, wrong result), its cause by file and function, and the exact change to the
plan. Rank them: must change before building / worth changing / note. Then list what you checked and found sound, and what you
did not check. Return the whole report in your final message.
