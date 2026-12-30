# The sitting notes for the first look, one command — [DB-LIMITS-TEST] (chat 523, 22 Dec 26; brought up to the fourth design by chat 541, 23 Dec 26) — both reads are in, Astra's is skipped (D4384); one fault accepted, he watches the tabs (D4385)

For the first look as D4323, D4326, D4351, D4352, D4380, D4382, D4383, D4384, D4385 and D4386 made it. They replace `2026-12-20-db-limits-sitting-notes.md` for this step; that page still holds for the later commands, which are switched off.
Every line he can meet, with what was sent: `raptor-port/docs/superpowers/plans/2026-12-23-db-limits-first-look-redesign.md`, section 9, with what its section 12, part 6, adds for the alarm, and the alarms the last two designs change (`2026-12-23-db-limits-first-look-design-3.md`, section 3; `2026-12-23-db-limits-first-look-design-4.md`, section 6).

## What he does

1. The agent says it is ready. He has typed his values and has not signed in for the test before.
2. The agent gives him the one command, ready to paste. A window opens on his database's address. **He runs that one command once, and no other command of the test while it runs.**
3. He signs in there **as the test admin**, on Microsoft's own page. **He presses each button once and waits**, even if the page is slow. A second press can end the run, and then he starts again (D4382). If Microsoft refuses a try, he tries again there or chooses another way to sign in.
4. **He presses nothing in the command window.** It carries on by itself, and gives up after 15 minutes from the opening.
5. The command ends with one or more result lines, each beginning `DONE`, `STOPPED` or `FAILED`.

| What he sees | What he does |
|---|---|
| One line, `DONE`, and never any tab but the sign-in tab and one small tab after the sign-in | Tells the agent. The first look is done |
| **Any other tab, at any moment, even with `DONE`** | **Closes the window and tells the agent** (D4385): the stop cannot see every such tab |
| Anything else: any other line, or more than one | Tells the agent every line, in order, and runs nothing again until it says so |

- **He leaves the window open until the result lines are there.** Closing it stops the test (`STOPPED INTERRUPTED`), and nothing is lost by it.
- After the sign-in a small second tab may open by itself. **He leaves that tab alone.** Closing it ends the run with a line that says nothing useful.
- **He watches the row of tabs from the moment the window opens (D4385):** one tab during the sign-in, and at most one small one more after it.
- **He opens no tab or window there, and presses no link on Microsoft's page such as help, terms or privacy:** such a link can open a tab, and any further tab, pop-up or frame ends the run (D4383). Nothing is sent, and he starts again.
- Only Microsoft's sign-in works in that window. Pictures or help links on the page may stay empty: the window is closed off from the internet on purpose.
- **After the sign-in the window shows the browser's own error page, with a Reload button. That is right** (seen on 23 Dec): the stop refuses the database's front page on purpose. He presses nothing on it.
- No yellow warning bar about the window is expected. If one shows, he goes on, and tells the agent afterwards.

## For the agent

- **First step of the sitting:** `limits-approved.test.mjs` on the sitting's own files (112 of 112). Nothing else ties the files on disk to the approved table. Then
  `write-first-look.mjs check`; the records are made by `write` before he is told that the sitting is ready. Each approval carries the moment it was given.
- `STOPPED NOT_APPROVED` before any window: an approval is missing, or carries no moment. `write-first-look.mjs renew` gives the same approvals again; never while a run is on.
- **After every try, `DONE` or not:** read every line and the note, then clear the sign-in with `abandon-local` (D4326). No new try before that has succeeded: a try he left can still have changed a cookie.
- **The note holds why the step ended**, and the first line printed is that same reason. A failure while the window closes follows it, one line for each, and is in no note.
- `STOPPED SIGNIN_NEEDED`: the 15 minutes ran out. It is final, even if the sign-in was a second from done. Clear, and run it again.
- `STOPPED SIGNIN_NEEDED` with a page that never finished loading can also mean that Microsoft's page needs something the closed-off window does not give it. Twice in a row: a design stop, not a third try.
- **`STOPPED FORM` after the sign-in (`stage` "done" in the note):** one of the database's answers had not its form. The note names the answer (`read`) and what was wrong (`detail`), in fixed words or as the number of its status (D4386). Met on 23 Dec, before the note could say it.
- `STOPPED FIRST_LOOK_CHANGED`: an approval was renewed while it ran, even with the same list. Renew nothing during a sitting.
- `FAILED REQUEST_UNCERTAIN`: a request to the database or the extra server lost its answer, the browser did not take a refusal, or it reported a request as answered or finished that the stop had never answered. An answer the browser is slow to take, or a request to Microsoft's sign-in servers, no longer causes it.
- `FAILED UNROUTED`: a request ended that the stop never judged, the browser said that it sent one itself, or the stop lost its line to the browser. The line and the note do not say which. Right after he closed the window during a page load it is a correct stop, not a fault. A small request the page itself cancels no longer causes it (D4382). **Any frame, pop-up or second tab does, on purpose (D4383);** so does a page that asks the browser to load pages ahead. Nothing was sent. His real page of 21 Dec held no frame, not even an empty one, and no second tab. The agent reads the note before any repeat; twice in a row is a design stop.
- **After a `DONE` the agent asks him what tabs he saw.** Another tab was there: that `DONE` is not trusted; clear the sign-in and he is told before another try (D4385). The fix is one condition in `attach` (the reads' S1), built after this sign-in and read by Astra before any later step.
- **`DONE` with a `FAILED` line after it is not a `DONE`:** something went wrong after the last look. Treat it as the `FAILED` line says.
- If the extra server's name has changed, `STOPPED HOST`: he is asked again (D4326).

## The smaller faults left, for him to see before the sitting (D4310)

None of these lets anything reach a server he has not approved. Only the first two can stand beside a `DONE`; he accepted the first (D4385), and the second sends nothing. Each costs him another try at most.

| What could happen | What he would see | What he does |
|---|---|---|
| Microsoft's page opens a tab whose own page never loads, or he opens a tab while the window comes up | `DONE`, with one tab too many | Closes the window and tells the agent |
| The page asks for something out of its own memory. The stop does not hear that; nothing leaves the window (the reads' F1) | Nothing different | Nothing |
| The PC stalls for two minutes between two questions | `STOPPED FORM`; the note can name the wrong answer | Tells the agent; runs it again on its word |
| The database lists more than 5,000 users | `STOPPED FORM`; the note says `next` | Nothing: a test database holds few |
| He presses sign-in twice, or again after the next page has begun to load | `STOPPED FORM` | Tells the agent. He signs in again, one press each time. The fuller fix waits until after his first sign-in, and he is asked first (D4382) |
| Microsoft's page holds a frame, opens a tab or asks the browser to load pages ahead; or a link he pressed opened a tab | `FAILED UNROUTED`, nothing sent | Tells the agent, and whether he pressed a link. If the page did it by itself, he is asked before the design changes |
| An alarm rings just as the note is written | `FAILED` and its word, while the note on his PC says `OK` | Tells the agent the line. The line counts, not the note |
| Microsoft sends him to an address that happens to hold the browser's own word for "cancelled", and that page hangs | Nothing for up to 15 minutes, then `STOPPED SIGNIN_NEEDED` | Waits, or closes the window; tells the agent |
| The note cannot be written to his PC and the window is gone as well | `FAILED INTERNAL` above the real reason | Tells the agent every line |
| One of his approvals carries no date, or another list is approved in the middle of one check | A stop with a less exact word (`FIRST_LOOK_CHANGED` or `HOST`) | Tells the agent. Only the agent's own script writes approvals |
| An alarm rings while the window is still opening | `STOPPED INTERNAL`, and no note | Tells the agent |
| The stop closes the window by itself, and that closing fails | A `FAILED` line, and the window still open with no line about it | Tells the agent, and runs nothing until that window is closed |
