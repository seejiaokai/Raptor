# The four readers' brief: the accounts' check, parts 0 to 4, as one change — [DB-LIMITS-TEST] (chat 576, 24 Dec 26)

Every reader gets this whole page and one of the four jobs at its end (D4126, D4310). Readers are fresh, blind to each other, and did not build it. High thinking.

## What it is
A throwaway test on the owner's own test account. A program opens a sealed browser window on his PC. He signs in there himself. The program's safety stop lets through only the requests it was told to allow. Until now one look was open (`first-look`, done on 23 Dec). This change opens three more on the real store: `bind` (the test admin; three questions) and `signin B`, `signin C` (the member, the third account; one question each). They only read. `bind` saves on his PC which account is which. Nothing at Microsoft is made, changed or deleted.

**Nothing opens until his mark is on file, and the host writes it only after all four of you have read this.**

## What to read
- **The change:** `git diff 8234902d87^..<the commit the host names> -- raptor-port/scripts/limits`. Part 0 is the second-tab fix (`8234902d87`), part 1 `f4f9c58a9a`, part 2 `aec5750b4e`, part 3 `46627ea7be`, part 4 `44f4af763d`, and the records commit after it, which adds one test file.
- **What it must do:** `raptor-port/docs/superpowers/plans/2026-12-24-db-limits-parked-commands-design.md` (the 22 points at its head win over its text) and `…-parked-commands-build.md` (it wins over the design; its end, "As built", says what the builder settled). His yes, whole: section 11 of the design, D4522.
- **The program:** in `limits-live.mjs` `command`, `visit`, `proveFirst`, `proveLook`, `lookVerdict`, `cellOf`, `againCounts`, the printer; in `limits-guard-live.mjs` `proofHosts`, `readPolicy`, `browserSource`; in `limits-guard.mjs` `mayLook`, `attach`, `leave`; in `limits-lib.mjs` `holdBase`, `firstSettings`; in `limits-local.mjs` `lookMark`, `madeKinds`, `privateStore`, `tellOwner`.
- **The tests:** `limits-looks*.test.mjs`. The first look's list lends them its made-up run.

## What became looser: look hardest here
1. **The base values are kept for the length of a look (the design's point 18).** `firstSettings`, a check every step shares, compares his file with the kept values instead of the pin on file, for that store and that run only. Can it outlive the run, reach another store, or let a changed file through?
2. **The pin of the base values can be replaced** (`base` left the write-once list). Only a look's last act may, only when he asked again, and just before the binding.
3. **A look may be left with a binding on file** (`leave`); a first look may not.
4. **A proving window asks no record from before the third account** (`beforeRequired`, two places). His mark, `mayLook` and the binding stand in its place. Every other window of B or C still asks.
5. **The binding is saved with no second chat's approval,** in `command`'s `finish`, after the window has closed.
6. **The extra Microsoft server he approved** now also passes on B's and C's sign-ins.

## Settled: not a finding
- What section 11 of the design tells him, and points 1 to 22.
- "As built" 1 to 10, unless you can show harm. Say so if you can.
- F1 (over 5,000 people is refused) and pressing sign-in twice: he was told, left as they are.
- Two consoles at once: the build order says what protects there and what is not tested.
- Harm that lives only in data already stored (D56).

## The rules for you
- **Never** open or name: `.env.powerapps.local`, any `power.config.json`, or any folder under `D:/raptor-work/` but the one the host gives you. No sign-in, no network, no install, no encoded script passed to Node. Write no name, address or id of his anywhere. Change nothing in the project: work in the copy the host gives you.
- **Every claim comes as a failing test,** a plain `.mjs` file in your own folder: what is done, what happens, what must happen. A claim without one is a question. The host runs each before it counts.
- Tests run only through the host's lock command, some files at a time, never in a retry loop, and no passed file again unless something that could affect it changed.
- Give each finding as serious or smaller. **Serious:** it could reach the wrong account, let something unapproved through, lose or wrongly save a result, mislead him, or leave his sitting stuck (D4310). Then say in one line each what you read and could not break. Put the report in your final message.

## The four jobs (one each)
1. **Astra, first session: are the results true?** Every end of `bind` and `signin`: is what he sees, what the note says and what is on file the truth, in every cell of section 7's tables and every row of section 6's? A value typed wrong, then put right. A binding replaced. Try to get `DONE` with a wrong binding, or a saved binding without `DONE`.
2. **Fable: safety.** The six looser points above, together. Any way a request leaves that he did not approve; any way an account other than the one named is taken as right; anything that leaves him stuck in the sitting with no way on.
3. **Opus: security only.** Who may open what: his mark (forged, stale, partial, taken back in the run), the sealed window, the sign-in's servers, what is printed or kept on his PC, whether any test was weakened.
4. **Astra, second session: every caller, end to end.** From each typed word to the last line: follow every caller of each changed function, the old words in memory included. List every refusal and show that each still fires, on the real store too. Take each new check out and see a test go red.

After your open read, go through the past misses below (D4126), and say for each whether it can happen again.

## The past misses, for after your open read (D4126; added by the host, chat 578)

First go through each new run once this way: list every event that can still turn a `DONE` into a stop, from the window's opening to the printed line; name the last place in the code that looks for it; make it happen just after that place, in a test, and say what is printed, noted and saved. A standing test that passes is no proof that a fault is gone: it holds one moment only.

Then mark each "cannot happen", "can happen" or "not looked at", for `bind` and for `signin`:

1. An answer after the 15 minutes still completes and prints `DONE`.
2. His approval given again, or changed, in mid-run or in the last check: missed, `DONE`.
3. A request whose answer the stop never handed over, which the browser then reports as answered or finished: `DONE`. **Back twice.**
4. Something in the window that the stop cannot hear or see: a sealed frame, a beacon, a tab whose first page never comes, a tab opened while the window comes up. **Back three times;** part 0 is its last fix. Make your own list of the kind, from the browser's side, before you read the fix.
5. The stop's own line to the browser lost while the tab stands: `DONE`.
6. A value of his private file changed after the last question: `DONE`.
7. An earlier confirmed value survives a stop.
8. The note gives another reason than the printed line; a failure printed twice, or above the reason the run ended for; one failed write tried twice and its line lost.
9. He closes the window, or it trips, just as it closes or as the note is written: the reason is lost, or nobody prints it.
10. A good sign-in ended by something harmless: a small request the page itself cancels, a file the stop refused, a try he replaced by pressing again, a blank name in the user list, a list with one more field than expected.
11. A second command typed beside a running one, or a folder left that no command can use.

**The kinds behind them:** one fact settled in two places that can disagree; a reason lost because a closed window was checked first; a test that passes for the wrong reason, or a control that could not fail; a fix that mends only the door its own test stands at.

**Known and left on purpose, not findings unless worse than said here:** a frame, a pop-up or a second tab ends a good sign-in (strict side); a `blob:` request the page answers from its own memory is on the stop's line and rings nothing, and nothing leaves; a late answer can still change a cookie, and the folder is cleared after every try; the commands still parked end `AWAITS_DESIGN`.
