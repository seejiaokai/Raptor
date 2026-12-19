# Astra - write fix round 1 of [SPENT-LINES-CLEANUP] step 2 (chat 477)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rules - D4227). **Read-only. Change no file.** Return the
texts in your final message. No Node with an encoded or inline loader. Worktree:
`C:/Users/User/projects/Raptor/.claude/worktrees/lw-leave-types-246-7dcc8b-2dad77`, branch `claude/spent-lines-471`.

Step 2 (`git diff 762c4bfd3f a5dfdd7fc8 -- .claude`) was read blind by a fresh Astra
(`raptor-port/docs/superpowers/briefs/2026-12-19-spent-lines-step2-read-astra.md`) and a fresh Fable (`...-read-fable.md`). The
host reproduced every point below against the full rows and the app; all are taken. Write each fix in the page's own plain
style. The readers' wording is a suggestion: better it where you can, keep its meaning. Change nothing else in a line, and
no other line. The keep-every-live-rule terms of the first brief (`...-step2-astra-brief.md`) still hold, and the page
limits: OIL 18,200 bytes (now 18,174), the rest have room.

All paths `.claude/rules/decisions/`; line numbers are today's.

- **K1** `scheduler.md` 141 - his "short and concise" (D2048, kept by D2070) was lost. State that every warning is kept
  short and concise.
- **K2** `scheduler.md` 142 - an item starting in the step and running into the flight shows the step and take-off
  (`src/engine/warnwords.test.ts`, "an item spanning the step and the flight", settled at the build); "an overlap in
  flight" now reads as covering it. Say it.
- **K3** `scheduler.md` 138 - the line stands where engine changes are ordered, so alone it reads as "never edit the
  engine", and "strict checks off" does not match the build (`tsconfig.app.json` is strict for the engine too, which keeps its
  existing `any` exceptions). The general page states D1537 whole. Say only that the move to strict checking leaves the
  engine copied from the original word for word, protected by the original app's 728 tests [D1537], and keep the pointer to
  the review's open findings - or, if the general page's line is enough, the pointer alone, and say why.
- **K4** `scheduler.md` 104 - "His bell's words follow" can read as "his bell says the same words". Point to the next line.
- **K5** `scheduler.md` 461 "Its last questions:" and 463 "Also under it:" - they leaned on the removed "Under the
  amendment look"; name the amendment look in both openings, the rest of each line unchanged.
- **K6** `people-accounts.md` 71 - two checks became one. D200: (3) a test fails when the app and the permissions table
  disagree; (1) D149's own-row gate on Quals, a test per column.
- **K7** `leave-war.md` 312 - "in the same half" now covers 06:00-10:00 beside 10:00-14:00. D3045: two such leaves wholly
  in one half cost 0.5 in all. D3031's open reading, built so: two whose hours together cross noon and run over six hours
  are a whole day (`src/leavewar/hours-by-length.test.ts` at 219 and 255).
- **K8** `leave-war.md` 205 - the desktop sentence reads backwards. The contract: the whole year while the Leave War is on
  screen; while it is off screen only a few months, drawn only while idle.
- **K9** `leave-war.md` 70 - "His own highlighted row" is the signed-in person's own highlighted row (D2177).
- **K10** `oil.md` 99 - "Republish once for their OIL" reads as an order to the agent: he republishes such a day once, so
  they get the OIL they earned (D54).
- **K11** `oil.md` 94 - "that Saturday" has nothing before it: the walked Saturday.
- **K12** `inputs.md` 64 and `tracker.md` 26 - the last sentences' "this check" and "this change" have nothing before them.
  Inputs: the documents check is eased for this page only, on his go for Inputs (D1943). Tracker: no other area changes
  until he says, one at a time (D1942) - say whether that is spent now that the area pages are converted, and if it
  is, drop it.

## Return

**Part 1:** one fenced `text` block the host applies by script, whole new lines, exactly this form (the prefix is the start
of the line as it stands now, found once in the file):

```
@@@ .claude/rules/decisions/oil.md | 1 | - OIL Earn (`[OIL-AUTO-REMOVE]`
- the new line, whole
@@@ END
```

**Part 2:** one or two lines per K: what changed, the row or source checked, anything you disagree with.
