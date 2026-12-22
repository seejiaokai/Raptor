# The sitting notes for the first look, one command — [DB-LIMITS-TEST] (chat 523, 22 Dec 26) — DRAFT until its four reads are in

For the first look as D4323, D4326 and D4351 made it. They replace `2026-12-20-db-limits-sitting-notes.md` for this step; that page still holds for the later commands, which are switched off.
Every line he can meet, with what was sent: `raptor-port/docs/superpowers/plans/2026-12-21-db-limits-first-look-design.md`, part 4.

## What he does

1. The agent says it is ready. He has typed his values and has not signed in for the test before.
2. The agent gives him the one command, ready to paste. A window opens on his database's address.
3. He signs in there **as the test admin**, on Microsoft's own page. He presses each button once and waits: a second quick press can, rarely, end the run. If Microsoft refuses a try, he tries again there or chooses another way to sign in.
4. **He presses nothing in the command window.** It carries on by itself, and gives up after 15 minutes from the opening.
5. The command ends with one or more result lines, each beginning `DONE`, `STOPPED` or `FAILED`.

| What he sees | What he does |
|---|---|
| One line, `DONE` | Tells the agent. The first look is done |
| Anything else: any other line, or more than one | Tells the agent every line, in order, and runs nothing again until it says so |

- **He leaves the window open until the result lines are there.** Closing it stops the test (`STOPPED INTERRUPTED`), and nothing is lost by it.
- Only Microsoft's sign-in works in that window. Pictures or help links on the page may stay empty: the window is closed off from the internet on purpose.
- After the sign-in the window may show an empty page. That is right.
- No yellow warning bar about the window is expected. If one shows, he goes on, and tells the agent afterwards.

## For the agent

- **First step of the sitting:** `limits-approved.test.mjs` on the sitting's own files (112 of 112). Nothing else ties the files on disk to the approved table. Then
  `write-first-look.mjs check`; the records are made by `write` before he is told that the sitting is ready.
- **After every try, `DONE` or not:** read every line and the note, then clear the sign-in with `abandon-local` (D4326). No new try before that has succeeded: a try he left can still have changed a cookie.
- **The note holds why the step ended**, with the code that is printed first. A failure while the window closes afterwards is a printed line only.
- `STOPPED SIGNIN_NEEDED`: the 15 minutes ran out. It is final, even if the sign-in was a second from done. Clear, and run it again.
- `STOPPED SIGNIN_NEEDED` with a page that never finished loading can also mean that Microsoft's page needs something the closed-off window does not give it. Twice in a row: a design stop, not a third try.
- `STOPPED FIRST_LOOK_CHANGED`: an approval was renewed while it ran, even with the same list. Renew nothing during a sitting.
- `FAILED REQUEST_UNCERTAIN`: a request to the database or the extra server lost its answer, or one was never judged. One that went to Microsoft's sign-in servers no longer causes it.
- `FAILED UNROUTED` right after he closed the window during a page load is a correct stop, not a fault.
- If the extra server's name has changed, `STOPPED HOST`: he is asked again (D4326).

## The smaller faults left, for him to see before the sitting (D4310)

To be filled from the four reads.
