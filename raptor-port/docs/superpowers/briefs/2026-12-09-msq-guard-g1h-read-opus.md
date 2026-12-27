# G1 fix round 7 — fresh, blind Opus code read

I read an exported copy of `88560268d` (D:/raptor-work/325/rc8), blind. No handoff block or other reader's report was in my context; I opened nothing outside rc8 and my scratch folder. My proof test is in `D:/raptor-work/325/reads8/opus-scratch/`. I copied it in, ran it and deleted it, so the copy is clean.

## Verdict
**No high or medium finding.** The structural change does what it claims on every road I traced:
- **The press's opts are built once.** `tapStands` is built into openNotice's `o`; the access request builds `waiting` into its own opts; openInputOnPage adds `goes`.
- **The page door re-judges the press.** It does so by `goneSince` after its own card, after the kept door's card, after a save wait and before a landing after a wait.
- **The war-switch question now does the same.** It judges the same `still` after its card and runs `gone`.
- **The landing's Stay now runs `gone`.**

There are two low findings and two observations, below.

## Tests run (one file each, `--maxWorkers=2`)
- `ui/msq-guard-tap-stands.test.tsx`: 18/18 pass.
- `ui/msq-guard-rollcall.test.ts` and `ui/pops.test.ts`: 83/83 pass.
- **My proof, `opus8-warswitch.test.tsx`: 2/2 pass.** A Leave War line about another war of his own squadron is pressed with Help's "Report a problem" typed. The premise was asserted: a war other than the current one exists, so the war switch's own card (`askWarSwitch`, `alsoPage`) is the card that stands, not the page door's.
  - The line leaves his bell under that card. Discard keeps Help and both fields.
  - Control: the line is still his. Discard opens the Leave War.
  - This is the one road the builder's tests may not reach. Their war line's day may be in the current war, in which case it goes straight to the page door's card. On that road the page door asks no card of its own after `askWarSwitch` (his answer is carried), so only the new `still: pass.still, refused: pass.gone` in `leavewar/sync.ts:1850` protects it. The proof shows it does.

## Findings

### L1 (low): the roll-call row for Calendar's "Add a leave period for …" says `must not`, but its own reason says the target can go under the card
- **Where:** `ui/msq-guard-rollcall.test.ts`, STANDS_ROLL rows for `ui/HolidaysPanel.tsx` `openNewPeriod(g.from` and `openNewPeriod(gap.from` (patch lines 323–324). The calls themselves are `ui/HolidaysPanel.tsx:221` and `:445`.
- **The roll's own definition:** `'must not'` means "nothing the press opens can go while a card stands, or no card can stand".
- **What the rows say instead:** "A run of dates covered while the card stands still costs him the page's form — named in the G1-fix7 report, not built."
- **What a person would see:** an admin presses "Add a leave period for 1–5 Aug…" with two boxes of another form typed, and "Discard what you typed?" stands. Another admin makes a period over those dates meanwhile. Discard closes his form and opens the Leave War's New-period window for dates already covered; its Create then refuses (createWarProblem). He lost his typing for a step that cannot finish.
- **Why it matters:** this is a non-bell press with the same shape as the bell faults this round closed. The roll-call hides it under a category that means it cannot happen, so the gate stays green.
- **Status:** read, not run. The host's input: Calendar window open with a holiday half-typed (two boxes), press "Add a leave period for …", make a covering period while the card stands, press Discard.
- **Fix:**
  1. In `HolidaysPanel.tsx`, at both buttons, hand a `still` in `pass`. For example: `openNewPeriod(g.from, g.to, { still: () => !rawState().wars.some(w => overlaps(w.period, g.from, g.to)) })` — whichever gap test the panel already uses to draw the button.
  2. openNewPeriod already hands `pass` to `setPage`, so `goneSince` then keeps the form on both roads.
  3. Change both rows to `stands: 'hands'`, with `via: 'still:'` and `holds` the text of that `still`.
  4. Add a test written first: the period is made while the card stands, Discard keeps the form, nothing opens.
- If he prefers it left as is, the rows need a third category such as `'named gap'`, so `'must not'` keeps its meaning.

### L2 (low, tidiness-grade): the bell's bug-report tap is a bell press the runtime check cannot see
- **Where:** `ui/topstate.ts:100`, `setPage('help', { still: () => bugAlert() }, …)`. It carries no `door`, so `checkPress(undefined, …)` returns at once (`testing/entry-checker.ts:106`).
- **Effect:** the claim "in every test the page door fails a bell press that arrives without it" does not hold for this press. Only the roll-call's text match on `still: () => bugAlert()` holds it. A later edit that moves the `still` into a variable, or drops it, while keeping a matching string elsewhere, would pass the runtime check silently.
- **Today's behaviour is correct.** Help is offered on every squadron, so only the same-squadron road is used.
- **Fix:**
  1. Give it `door: 'bell'`: `setPage('help', { door: 'bell', still: () => bugAlert() }, …)`. Help is always offered, so the door name is never used for a refusal note on this road.
  2. Re-point the DOOR_CENSUS, PAGE_ROLL and STANDS_ROLL rows' `at` text.
  3. The runtime check then covers it like every other bell press.

## Observations (not counted as findings)
- **O1: a page tab whose page stops being offered while the card stands.** He is on Help with two boxes typed and presses the Edit Schedule tab. His admin right on 142 is lowered while the card stands. Discard runs the re-run `setPage('editsched', …)`, which takes the other road (`ownFirst`). The landing then puts him on View-only Sched, and Help's form is gone. The roll's reason ("the page door's own road") is accurate about where he lands. Whether losing Help's form there breaks D3349 ("and the press goes through") is a reading for him, not a code fault. Not run.
- **O2: a test premise.** In `msq-guard-tap-stands.test.tsx` (items 1 and 2: Plan, posting and 150 roads), `isUnread(n)` is asserted false after Discard but never asserted true before the press. `tapLine` does not read the line, so the result is right today, but the claim "the line read" has no premise. Add `expect(isUnread(n), 'the premise: unread').toBe(true)` after `tapLine`.

## Explicit negatives (checked, nothing found)
- **Every caller of the page door and its helpers** (`setPage`, `ownSquadronFirst`, `enterForLine`, `openAdminUsers`, `openWarAt`, `openNewPeriod`, `openInputOnPage`, `ownPageRefused`, `ownSquadronRefused`, `openInputWindow`, `openInputsPage`, `stepPage`), found by grep across `src`, outside tests.
  - Every call naming door `'line'`, `'bell'` or `'card'` reaches the page door with a `still`: openNotice's `o` (holiday, posting, Plan, SANS, Leave War, input lines), openBellRequest's `o`, and openInputOnPage's `goes` (the bell's OIL tap, the OIL list's card).
  - No production caller hands `still: () => true`. Only the two re-pointed tests do, and they test page-door marks, not `still`.
- **No `still` refuses a press that still stands.**
  - `tapStands` equals the old per-branch tests: `stillHis` plus `lineOpensNothing`. For a war, SANS or holiday line, `lineOpensNothing` is false unless the kind is unknown, so `stands` is `stillHis`.
  - `waiting` adds only `me() === who`.
  - `bugAlert()` does not depend on the page or the card.
  - `trackerStayStanding` always resolves true, so the new `goneSince` on the landing's Stay branch is reached only from the Tracker's own question.
- **No double "That input is gone".** The entry's `sayGone` road (another squadron) and the landing's Stay road are separate. openInputOnPage's `then` never runs after a Stay. The input-ask test asserts "said once".
- **Opts are not misread elsewhere.** The added `still` and `gone` are not read by `refuse`, `askDiscardAt`, `passOf`, `ringAsks` or ui/guard's ask. They change nothing at the entry: `enterForLine` reads `valid`, not `opts.still`.
- **`pressDoor(undefined)` does not drop a `still`.** The PRESSED fallback could ignore an opts' `still`, but the one door-less call with a `still` (the bug tap) never takes the other road.
- **No new card appears anywhere.** The round adds no ask: one box, Cancel, Save, self-saving boxes, search and "Done" are untouched.
- **Nothing in this diff writes OIL or another squadron's record.**
- **Item 5 (Calendar's count of asks reset at sign-out) is safe.** DaysBody unmounts whenever `DAYSWIN` is null and remounts with fresh state, so going back to 0 cannot collide with a remembered count.
- **Older tests.** Two were changed only to hand `still: () => true` to a direct `doorSetPage({door:'line'})`, which the new check needs. The roll-call rows were re-pointed with their reasons, and the `leavewar/sync.ts` STILL_ROLL row's change from `must not` to `hands on` is explained in the row. Nothing was loosened.

## Tidiness note (filed, not fixed)
1. **Could the changed lines be shorter?** STANDS_ROLL repeats the page-door call list that DOOR_CENSUS and PAGE_ROLL already hold. A fourth column on PAGE_ROLL would do instead of a third parallel table that must stay the same length (the test checks the lengths match).
2. **Is anything named twice?** Yes:
   - `stands` and `tapStands` are two names for one test.
   - openInputOnPage builds `goes` over a `still` that, for a line, already is `stands`, and its `then` keeps a third belt check.
3. **Does a reader see the rule where it acts?** Partly. The runtime check keys on the door's name, while the roll-call keys on call text. A bell press with no door (the bug tap, L2) falls between the two.
