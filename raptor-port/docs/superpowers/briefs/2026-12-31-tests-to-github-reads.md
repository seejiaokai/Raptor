# Grouped and slow tests to GitHub: the code reads, round 1, and what is done with each finding (31 Dec 26, chat 682)

Commit read: `5c155b4c24`. Orders and reports: `D:/raptor-work/682/read1/<reader>.brief.md`, `.report.md`. Readers: Astra 1 (the booking
path), Astra 2 (the sender), a fresh Opus (security, then the whole), Astra and a fresh Opus (the guides). Each finding is shown in
a failing test before its fix. High risk: the next round's readers get only the fixes: two Astras, and the Opus, since a
refusal and what goes public are touched.

## Taken, to fix
1. **(Astra 1 C, Astra 2 C)** A copy that names its host is sent away for break lists and full checks too, by its own `master`. In `door`: a copy's settings count for chosen unit test files alone (route `send`); any other kind keeps `{ run: true, why: 'copy' }`.
2. **(Astra 1 B)** After NO RESULT for a copy, the way back does not say which folder: run in the chat's own, it tests other code. `say.oneHere` takes the folder and both forms open with it; the sender gives the copy's `raptor-port`, the door its own folder's.
3. **(Astra 1 E)** A wait given up offers a public send even with `PC_ONE_FILE=private`. The word goes to `say.gaveUp`; with any word, and for a part of a file, no send is offered.
4. **(Astra 1 A)** `vitest run --root <another checkout>`: the send line is made for the folder typed in, not the one tested. `setup` gives the door vitest's own root. The two tests that start the real vitest with `--root` then need a small checkout of their own with a settings file.
5. **(Astra 1 D)** Other break runners (`breaks-standby-week-b.mjs` B3, `stk-breaks.py` C2) run a slow test file with no mark: refused, and the send would test the unbroken file. Count them first; mark each that starts vitest itself.
6. **(Astra 1 F)** The summary gives a chat's number to every line on `master`: `chatOf` leaves out `master`, `main` and `unknown`.
7. **(Astra 2 A)** `docs-guard.yml` may differ in a copy, yet `unitswitch.test.ts` reads every workflow: any difference under `.github/` is refused (stricter than the plan's gap (c)). An ignored `.env*` in the copy's `raptor-port` that vitest would load is refused by name.
8. **(Astra 2 B)** On Windows a file renamed only in its capitals goes under its old name: the copy's real names under `src` and `scripts` are compared, a difference refused.
9. **(Astra 2 F)** The summary counts a refused command and a given-up wait as sends, and their time too: the line says whether it was pushed; only those are sends, the rest are counted apart.
10. **(Astra 2 G)** `--chat 09` escapes the four of chat 9: the number is made plain.
11. **(Astra 2 E)** Only the 30 newest runs are looked at for full checks going: 100.

## The guides (Astra), all taken, to write
A. Before a send, check every changed and new code file for private matter; the real send publishes without waiting; a long difference is shown by the command it names. B. A file listed as left out or ignored that a test needs: run it from the copy on the PC. C. The three skills say "unit test files"; browser and Node tests keep their own routes. D. "One short file at a time" (AGENTS, codex-guide, shipping-steps): run one here only when it is the only one needed for this version; the whole group goes to the host. E. "One send" unless the sender says to split. F. The send example without `cd … &&`: the sender's whole path. G. Old words left: `shipping.md` §The loop and `shipping-steps.md` ("green locally", "one alone on the PC"), `bug-check-order.md` ("the touched tests on his PC"), `SUPERPOWERS-VENDORED.md`. H. "Two full checks" is any two unfinished runs of `deploy.yml`, quick and queued ones too.

The first full check's one red test, the Holidays form's scroll bar at five widths (`e2e/leavewar.spec.ts`), is not this change's: chat 675 split it on `main` the same night.

## Not taken
- **(Astra 2 D)** A place found free by the look that ends the five minutes is used, a second or so late. No harm: the place is free, and the wait is bounded.

## Still to come in
The Opus's security read; the Opus's guide read, with the tidy of §Walks and his PC.
