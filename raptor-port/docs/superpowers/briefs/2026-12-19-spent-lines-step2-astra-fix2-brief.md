# Astra - write fix round 2 of [SPENT-LINES-CLEANUP] step 2 (chat 477)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rules - D4227). **Read-only. Change no file.** Four lines only, read
no more than you need. No Node with an encoded or inline loader. A fresh Astra read round 1's fixes
(`raptor-port/docs/superpowers/briefs/2026-12-19-spent-lines-step2-read-fix-astra.md`, its four findings); the host reproduced all
four in the source. Write each as a whole new line in the page's plain style; change nothing else in it. Its suggested
wording is a suggestion.

- **L1** `.claude/rules/decisions/tracker.md` 26 - D1942's condition still stands: no other area takes this (the "Built, held by
  tests" check, today on Tracker, Inputs, the scheduler and Leave War) until he says, one at a time.
- **L2** `.claude/rules/decisions/scheduler.md` 463 ("Also under the amendment look:") - the AL tag on the line under Signed is a
  plain label today (`raptor-port/src/ui/html.ts`, the key line's spans); a press that opens the version (D3124, D3130) is ruled
  and belongs to the open [SEL-JUMP] job. Keep both citations.
- **L3** `.claude/rules/decisions/scheduler.md` 142 - `flightAt` in `raptor-port/src/engine/validate.ts`: an item starting before
  take-off and reaching into the step shows the step and take-off, also when it runs on into the flight; one covering the whole
  of it, step to dekit, shows take-off and landing; one in the air time, take-off and landing; one after landing, landing
  and dekit; two overlapping flights, both flights' take-off and landing. Keep it as short as it can be and true; keep the
  Logic settings and the example.
- **L4** `.claude/rules/decisions/people-accounts.md` 71 - the Quals tests per column are what D200 and D149 require, not proven
  complete today: state the requirement, not a claim of coverage. Page limit 28,800 bytes.

**Return:** one fenced `text` block, exactly this form (the prefix is the start of the line as it stands now, found once
in the file), then one line of note per item:

```
@@@ .claude/rules/decisions/tracker.md | 1 | - This page keeps his standing rules,
- the new line, whole
@@@ END
```
