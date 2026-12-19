# A blind read of fix round 1 on the SANS bell lines (chat 478)

**Reader:** a fresh Astra (GPT-6.3 Astra, reasoning effort high), a session that wrote none of these lines. **Read-only:
change no file, commit nothing, start no helpers.** No Node with an encoded or inline loader. Return your findings in
your final message, opening with one line naming your model and effort and confirming you read an exported copy and
opened none of the files left out below.

Your copy: `COPY_DIR` (pictures and the writer's files left out). The fix is `git diff HEAD~1 HEAD -- .claude
raptor-port/docs/notifications-register.md`: five lines of `.claude/rules/decisions/scheduler.md` (106-110) and one phrase
of row B13 of the register. Read only the fix.

**Do not open:** any `raptor-port/docs/superpowers/briefs/2026-12-19-spent-lines-step2-*` or `2026-12-19-sans-lines-*`
file, or anything under `D:/raptor-work/` outside your copy.

## What the fix had to do

- **K1** line 107: no "same stretch of SANS" condition - D2560 gives none; the app's own choice stays open in
  `OUTSTANDING.md` [SANS-WORDS-LEFTOVERS] (13).
- **K2** line 106: he is told only when the change hid something he filed or he had read the reminder (D2391).
- **K3** line 107: the demo-week gap as it is - the week on screen and the saved weeks only (D2394, Q8).
- **K4** line 108: SC MAIN, SC SPARE, BB and AVALON need no SANS availability at all (D2576, D2578).
- **K5** line 109: the crew list's note is already approved (D2584 Q4); only the bell line is still to be drawn.
- **K6** line 110: a scheduler's delete tells the other schedulers, without saying the SANS man is not told (D2751; B1).
- **K7** lines 106-108 use the name "the SANS reminder", which other lines and pages point to.
- **K8** line 109: the crew list's note, on all four kinds; its long dash.
- **K9** the "hidden" sentence moved from 107 to 106 (D2394 Q6).
- **K10** B13: an untimed seat counting is his ruling since D2568.

## What to check

Mark each K fixed, still broken, or fixed but broke something else. Then read each new line against the full rows it cites
(`grep -h '^| D2391 |' .claude/decisions-full/*.md` and so on), the source (`raptor-port/src/leavewar/sansunfiled.ts`,
`src/state/notices.ts`, `src/engine/avail.ts`) and their tests: nothing live lost, nothing new stated as his ruling,
"built" and "not built" true, the quoted words exact, the five lines and B13 and B1s agreeing.

A claim is a finding only with a concrete failure (which chat reads what, and does what wrong), its cause and its exact
fix (D489). Rank each medium or low. Say plainly if there are none.
