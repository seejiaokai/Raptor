# Design brief: [DRAFT-COUNT-HANDOVER] step 1, the last fix before the matching is frozen (chat 573, 24 Dec 26; a fresh Fable, effort high)

You design ONE SMALL FIX for two faults, and prove it. You change nothing in the project, commit nothing, start no agents. **The owner has ruled "finish and freeze" (D4532):** these two faults are mended, only
that fix is read, and the matching of in-time and traffic lines is then frozen. So the smallest change that ends both faults at their cause, no new rule, no other improvement. If a fault cannot be ended without a new rule or
without moving another number, say so and leave it: that is a good answer too.

Folder: `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3` (read only; never `cd` above it). Yours: `D:/raptor-work/573/last/`. Do not open `D:/raptor-work/566/`, `D:/raptor-work/554/` or `D:/raptor-work/573/host/`.

## Read first
1. The rulings, full rows, by the shell: `grep -h '^| D4531 |' .claude/decisions-full/scheduler.md`, then D4532, D3336, D3283, D4471, D4314.
2. The code: `raptor-port/src/engine/listmatch.ts`, `units.ts` (`waveLines`, `formationsNamed`), `reporting.ts` (`lineWords`), `count.ts` (the count written apart, for the tests), and their tests `listmatch`, `units-match`, `units-count`, `units-wordings`.
3. The design it stands on: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-mend-2-design.md` §1, §4 and its foot.
4. The three readers who found them, with fixes they tried: `…/2026-12-24-draft-count-step1-read-4-seat1.md` (finding 2), `-seat2.md` (1 and 2), `-rulings.md` (1 to 3). Take their fixes as evidence, not as the answer: they differ from each other.

## Fault 1: a number typed after a line's times is read as part of the number before them (all reproduced; right before the last mend)
`1 X C130 0900H - 1000H`, `TANKER 1000H` made `1 X C130 0900H - 1000H 20 PAX`, `TANKER 1000H`, `1 X C130 1400H - 1500H` gives 3 with a new order; asked 2: 20 PAX added to the C130 line, one line typed. The same with `KC135 … 4 PAX`, `JET FL240 0900H - 1000H 2 SHIPS`, the in-time `VIPER 1 0900H-1000H 500 FT`,
`0900 TO 1000`, and `2 X F16 0900H - 2 CHICKS`. The clock times are taken out and their dash is left, so two figures that never stood side by side are joined as a range. What must stay: `1,500 FT`, `5.5`, `FL240-260`, `FL240 - 260`, `FL240/260`, `FL240 TO 260` are each one word. `count.ts` makes the same mistake and must be mended in its own way.

## Fault 2: the number is right, the lines are named wrongly (right before the last mend)
`HELO 0900H`, `TANKER 1000H` made `BUS 0930H`, `TANKER 1000H`, `TANKER 1000H` says "HELO became TANKER 1000H, BUS added"; asked "HELO became BUS 0930H", which stands in its place, and "TANKER 1000H added", at the foot where the app adds a line (D3336). The same in the app's own wording. The number and the new order may not move by it.
One reader's fix hands such a list to the two tests, one leaves the pairing to the lineup, one lowers the worth of landing on a copy; say which holds in every case, 2A and lists with another line given words included, and what D4531's reading "the one whose changed lines are most alike is taken" must then say.

## Also
Three gaps in the tests: a range joined by a slash, by TO and by a long dash; the made-up days of `units-count.test.ts` hold no callsign with a letter after it, none as the In-time box saves it (`VIPER 01:01`), no number with a comma and no range, and no number typed after a line's times. Say what to add; no bar, floor or tally may go down.
**Not to be mended (filed, D4532):** `TANKER 0900 WX | TANKER 0900 | TANKER 0900 WX HOLD` made `TANKER 0900 WX | TANKER 0900 WX | TANKER 0900 WX HOLD | TANKER 1000` is 3 for 2; `VIPER 101L` typed tight; `FL240-FL260`; the limits of the design's §4.

## Prove it
- A prototype in your folder (copy `raptor-port/src/engine` and what it imports; the shape is `D:/raptor-work/573/mend/proto/`; the checks in `D:/raptor-work/573/mend/run/` may be copied and used). Plain Node files written with the Write tool, bundled with the project's rolldown (`node node_modules/rolldown/bin/cli.mjs <in.ts> --platform node --format esm --file <out.mjs>` from
  `raptor-port/`). No encoded or inline loaders, no installs, no project test run, build or browser on this PC.
- Days written as people and the app write them, full of passengers, fuel and ship numbers before, between and after the times; both ways round. Beside the code as built: every day that differs is one of the two faults, counted by kind; none unexplained. No number goes up. Every example in D4531's row and every case of the design's §3 unchanged but where a fault above asks it.
- Break each part of the fix on purpose and show which test catches it. Speed no worse.
- About a minute a check, at most three side by side, never fewer days to save time. Keep `D:/raptor-work/573/last/design.md` up to date as you go.

## Give back (the whole in `design.md`; in your final message at most about 700 words)
1. The cause of each and the fix, in words. 2. The changed code text and where the final files are. 3. What it changes: the cases before and after. 4. Any reading of D4531's row to restate. 5. Anything that is the owner's to decide (hope for none). 6. The tests: values that change with their ruling, and the new ones. 7. What you ran, with counts and seconds, and what you did not check.
