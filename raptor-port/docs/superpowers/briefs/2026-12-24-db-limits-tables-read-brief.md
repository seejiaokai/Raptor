# The four readers' brief: making and removing the practice tables, parts 1 to 6, as one change — [DB-LIMITS-TEST] (chat 580, 24 Dec 26)

Every reader gets this whole page and one of the four jobs at its end (D4126, D4310). Readers are fresh, blind to each other, and did not build it. High thinking.

## What it is
A throwaway test on the owner's own test account. A program opens a sealed browser window on his PC. He signs in there himself as the test admin. The program's safety stop lets through only the requests it was told to allow. Until now it could only read. **This change is the first that makes and deletes:** `tables make` sends a fixed list (a publisher, a solution, three small empty tables, their links and one running number), and `tables remove` deletes exactly what it made. It is also the first that can leave something behind at Microsoft.

**Nothing of it runs on his account until his mark is on file, and the host writes that only after all four of you have read this.**

## What to read
- **The change:** `git diff 42996a3d00..<the commit the host names> -- raptor-port/scripts/limits`, in your copy as `round/change.diff`. Parts 1 to 6, the rehearsal and its mend (H8), and the tables' set names.
- **What it must do:** `raptor-port/docs/superpowers/plans/2026-12-24-db-limits-tables-design.md` and `…-tables-build.md` (it wins over the design; its three "As built" sections at the end say what the builders settled). His yes: D4526, D4523; what he was told becomes looser: the design's section 6.
- **The program:** in `limits-shapes.mjs` everything from `practiceTables` down; in `limits-guard-live.mjs` `readPolicy`, `browserSource`, `states`, `proofHosts`, `keepProfile`; in `limits-guard.mjs` `mayLook`, `protect`, `route`, `settle`, `fail`; in `limits-local.mjs` the journal and his mark for the tables; in `limits-live.mjs` the two runs and `command`.
- **The tests:** `limits-tables*.test.mjs`, `limits-closing.test.mjs`.

## Look hardest here
1. **An instruction can leave.** Is there any way that one leaves which is not, word for word, the next step of the list in his mark, or a delete of an id the journal holds; twice for one step; to another address, account, solution or table; or while anything asked before it is still open?
2. **What is his and what is ours.** Can `tables remove` ever delete a thing this program did not make? "As built (parts 4 to 6)", parts 5 and 6, point 2, says when a stranger's thing could go: is that the whole of it, and is it acceptable?
3. **The journal against the truth.** Killed, cut off, slow, refused, answered twice, at every moment: can the journal say made, not sent or removed where Microsoft says otherwise, and does the next word then put it right without making or deleting wrongly?
4. **"Not known" is never "absent".** A thing is made again only when a whole list, read just before, does not hold it.
5. **What must not have changed:** a first look, `bind` and `signin`, byte for byte: lines, notes, questions, clocks. The mend H8 is in code they share.
6. **The entries of the approved list that changed:** the build order's table, and for H8 `fail`, `createGuard`'s end, `keepProfile` and the new `ending`. Anything else that differs is a finding.
7. **Two gaps left for you to judge:** a stop that trips while the window is still opening closes it without the command waiting (`openProfile`); and a run that waits its full 5 minutes if only the reads' own tab is closed. Serious, or may they stay?

## Settled: not a finding
- The two lists themselves and their order; the names; that the second list runs only after he is asked.
- What section 6 of the design tells him; "As built" where it says what was chosen, unless you can show harm. Say so if you can.
- That nothing blocks a third `tables make` after "busy twice", and that he sees nothing on screen during a long wait: the agent's part.
- F1, pressing sign-in twice, two consoles at once: known and left.
- Harm that lives only in data already stored (D56).

## The rules for you
- **Never** open or name: `.env.powerapps.local`, any `power.config.json`, or any folder under `D:/raptor-work/` but the one the host gives you. No sign-in, no network, no install, no encoded script passed to Node. Write no name, address or id of his anywhere. Change nothing in the project: work in the copy the host gives you.
- **Every claim comes as a failing test,** a plain `.mjs` file in your own folder: what is done, what happens, what must happen. A claim without one is a question. The host runs each before it counts.
- Tests run only through the host's lock command, some files at a time, never in a retry loop, and no passed file again unless something that could affect it changed. The whole folder is green on this commit: do not run it all again.
- Give each finding as serious or smaller. **Serious:** it could reach the wrong account, let something unapproved through, delete what is not ours, leave something behind without saying so, lose or wrongly save a result, mislead him, or leave his sitting stuck (D4310). Then say in one line each what you read and could not break. Put the report in your final message.

## The four jobs (one each)
1. **Astra, first session: are the results true?** Every end of `tables make` and `tables remove`: is what he sees, what the note says, what the journal holds and what stands at Microsoft the same truth, for every row of the design's section 4 and 5? Try to get `DONE` with something missing, wrong or left behind.
2. **Fable: safety.** Points 1 to 4 and 7 above, together, and anything that leaves him stuck with things half made and no way on.
3. **Opus: security only.** Who may open what: his mark for the tables (forged, stale, partial, for the other list, past its date, taken back in the run), the instruction's path from the list to the wire, what the page could change on the way, what is printed or kept on his PC, points 5 and 6, whether any test was weakened.
4. **Astra, second session: every caller, end to end.** From each typed word to the last line: follow every caller of each changed function, the old words in memory included. List every refusal and show that each still fires, on the real store too. Take each new check out and see a test go red.

After your open read, go through the past misses below (D4126), and say for each whether it can happen here.

## The past misses, for after your open read (D4126)

First go through each new run once this way: list every event that can still turn a `DONE` into a stop, from the window's opening to the printed line; name the last place in the code that looks for it; make it happen just after that place, in a test, and say what is printed, noted and saved. Do the same for every moment between "about to send" and "written down" of one instruction. A standing test that passes is no proof that a fault is gone: it holds one moment only.

Then mark each "cannot happen", "can happen" or "not looked at", for `tables make` and for `tables remove`:

1. An answer after the time is up still completes and prints `DONE`.
2. His approval given again, changed or taken back in mid-run or in the last check: missed, `DONE`.
3. A request whose answer the stop never handed over, which the browser then reports as answered or finished: `DONE`. **Back twice.**
4. Something in the window that the stop cannot hear or see: a sealed frame, a beacon, a tab whose first page never comes, a tab opened while the window comes up. **Back three times.**
5. The stop's own line to the browser lost while the tab stands: `DONE`.
6. A value of his private file changed after the last question: `DONE`.
7. An earlier confirmed value survives a stop.
8. The note gives another reason than the printed line; a failure printed twice, or above the reason the run ended for; one failed write tried twice and its line lost.
9. He closes the window, or it trips, just as it closes or as the note is written: the reason is lost, or nobody prints it.
10. A good run ended by something harmless: a small request the page itself cancels, a file the stop refused, a list with one more field than expected.
11. A second command typed beside a running one, or a folder left that no command can use.
12. **New, from the practice page, the same evening:** an answer nobody listed is taken for a refusal or a success, because the code names what not to trust instead of what to trust.

**The kinds behind them:** one fact settled in two places that can disagree; a reason lost because a closed window was checked first; a test that passes for the wrong reason, or a control that could not fail; a fix that mends only the door its own test stands at; a list of the bad ones, which is never whole.
