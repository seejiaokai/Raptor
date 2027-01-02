# Walk a — the event window, parts 1 and 2 (EVENT-WINDOW-ASKS)

**1. What ran.** Commit `477beffa4528239f0705d3fadf80a7198d2160c0`, bundle `index-rArUpsVu.js`. The app's date: Wed 15 Jul 2026, 10:00. Phone P: WebKit 26.5, touch (installed, no fallback). D, L, F: Chrome 159.0.8154.112. `thinking=high`. 2 Jan 2027, 10:15 to 11:00 UTC. No handoff block was pasted in. I had read the order whole, its list of controls too, before the plain round, and used some of its names there.

## 2. Results

| Scenario | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| a10 | P, D | PASS | `a10-P-55-holidays-after`, `a10-D-52-holidays-after` | Grid, Events list, Holidays list, Inputs and SANS told one story, after the reload too. Two boxes asked, one went quietly, Cancel never asked. |
| a1 (a)–(e) | P, L | PASS | `a1a-P-02-asked`, `a1d-P-06-discarded` | One question, before the holiday changed. One Undo took back the holiday alone. No old window on the first picture. |
| a2 (a)–(c) | P | PASS | `a2c-P-04-discarded` | (a), (b) no question; (c) asked once only. |
| a3 (a)–(d) | P, L | PASS | `a3a-P-09-discarded`, `a3d-P-08-discarded` | The form or the Calendar stayed in front. |
| a3 (e) | L | PASS, one step NOT DONE | `a3e-L-03-event-in-front` | The event window never came in front of the Calendar (section 3). |
| a4 (a) | P, L | PASS | `a4a-P-06-kept`, `a4a-P-12-war-2028` | Nothing saved itself, not after 3 s, not at Redo. |
| a4 (b)–(d) | P | PASS | `a4c-P-07-asked` | (c) one question, at Create; the holiday then saved itself. |
| a5 (a)–(f) | P; (c) L | PASS | `a5e-P-05-stop`, `a5bc-P-02-asked` | All three in as one Undo step. |
| a6 (a)–(g) | P | PASS | `a6b-into2-P-02-asked`, `a6d2-P-02-rows-full` | Refusals asked nothing and lost nothing. |
| a7 (a) | P, D | PASS | `a7r-day-P-01-gridday-asked`, `a7r-desk-D-04-topbar-asked` | Every way asked. D: 25 Tabs stayed inside; Enter saved nothing. |
| a7 (b), (d) | P | PASS | `a7b-P-01-asked`, `a7d-P-04-undo` | (d) the leave went, "camp" stayed, no question. |
| a7 (c) | P, L | PASS | `a7c-logout-P-01-logout-asked` | Logout, 149 and member view waited for the answer. |
| a8 | P, D | PASS | table below | |
| a9 (a)–(d), (f) | P, D | PASS | `a9b-P-02-both-names`, `a9f-away-P-02-asked` | |
| a9 (e) | P | PASS | `a9e-P-05-back` | No question; "Range" and "RG" still there. |

**a8, the same at P and D**

| Case | Asked? |
|---|---|
| (a) all eleven put back: ✕ and Escape, and Undo on P | no; the arrow as it was; each Undo took one step |
| (b) all fourteen, one change each | yes, each |
| (c) a range picked, then "This day" | no |

Pictures: `a8b1-P-01-asked-b-capitals-x`, `a8b1-P-02-asked-b-A-range-alone-x`, `a8b2-P-01-asked-b-Name-emptied-x`, `a8a1-P-01-quiet-3-Camp-A-Camp-x`, `a8a2-P-01-quiet-7-dates-of-a-bar-and-back-x`.

SIGNED OFF: parts 1 and 2, a1 to a10.

## 3. Recorded

- **a1** keys after Keep editing on Inputs: the button pressed (Save, or Delete).
- **a2 (c)** Undo: "Saved: Visit, Wed 22 Jul." goes and the page behind turns to the Leave War. Redo: the words return.
- **a3** once the Calendar is shut, the Events list stands there (`a3a-P-14-calendar-shut`). On P it lies behind the form at once and covers the top bar, Undo and ☰ included.
- **a3 (e)** a press on the event window works, but it stays under the Calendar (`o10-raise-L-02-work-pressed`).
- **a4 (a)** after Keep editing the amber words simply go; nothing says the holiday no longer waits. **(c)** the question says "Event 1". **(d)** with the name changed the offer goes; after Cancel and "Create it" nothing was saved unasked.
- **a5** "3 to add · 0 already here · 0 not read"; (e) "3 to add · 1 already here · 2 not read", "Row 5: the same holiday as row 2.", "Row 6: the date “2026-13-40” cannot be read. Write it as year-month-day, like 2026-11-08.", then "The holidays changed since this sheet was read — check the lines, then press Add again."; (f) "0 to add · 2 already here · 0 not read". (c) "Also added: 1 holiday in 2027."; the OIL list opened for 22 Jul.
- **a6 (d)** "Pick its day — or its first and last day — on the calendar."; "The short form is one to three letters or digits, with no space."; "Those dates run past 31 Dec 26, the end of the leave period "JAN - DEC 26" — add each part to its own period."; "Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again." **(f)** it asks; the three days become one bar. **(g)** no question, nothing added, "Row 3: Every Event row is already used…" (`a6g2-P-03-add`).
- **a7** after Discard at VIEW, a month, the gear, Approvals, ☰ or the bell, that control does not act; it needs a second press (`a7a2-P-03-gear-discarded`). Keys after Keep editing from another page: ☰ on P, the button pressed on L.
- **a8 (d)** it asks; the name box shows a grey "PH" (`a8cd-P-04-d-x`).
- **a9 (f)** July 2026.

**For the owner**
1. Keys after Keep editing, the Calendar over the event window: at a holiday's Save, that button. At the top bar's Undo, and at Create of a period, the event window's Name box, which on a phone is out of sight (`a3d-P-06-kept`, `a4c-P-09-kept`).
2. Delete with something not saved asks nothing: the event goes at once, the change with it. One Undo brings the event back (`o2-delete-P-02-delete`).
3. One day given its neighbours' name: "Save and move" shows; that day alone moved (`o3-samename-P-02-move`).
4. Readings, all held: every way out counts (a7); a move between periods counts for both (`a6b-into2-P-02-asked`, `a6b-out-P-02-asked`); another year, a refusal, an unchanged save and a sheet only looked at close nothing (`a5d-P-02-added`, `a6a-P-07-war`, `a5a-P-03-read`).
5. Promises, all held: the event's names (`a1a-P-02-asked`, `a3a-P-05-save`, `a9f-away-day-P-02-asked`); "Save and add another" stays in front (`a2c-P-04-discarded`); nothing comes over the form (`a3a-P-09-discarded`); a waiting holiday never saves itself after Keep editing (`a4a-P-08-after-redo`), and does after Discard at Create (`a4c-P-13-war-end`); hidden dates are quiet (`a8cd-P-01-quiet-c-range-picked-then-This-day-x`); presets changed are no change of the event (`a9d-P-03-event-after`), and their boxes stay (`a9e-P-05-back`).

## 4. Faults

None lies in what this job promised; whether they are older I did not check.

1. **The holiday form shows one set of letters and saves another.** Saber, Inputs, gear, Calendar…, Holidays, an Off day "Fair" (FAI), name to "Fair B": On grid still reads FAI; Save; the grid and the form opened again read FB. The event window updates as he types. Cost: the grid prints letters he was not shown. Twice on P, twice on L (`o13-letters-P-01-form-before-save`, `o13-letters-P-02-form-again`; `own3.mjs`, `a1.mjs`).
2. **A sheet's lines carry no year.** 6 Jan 26 and 6 Jan 27 read "Tue 6 Jan" and "Wed 6 Jan" under the head 2026. Cost: he cannot tell which is next year's. Twice (`o14-year-P-01-read`, `a5a-P-03-read`).
3. **A sheet calls two names one holiday.** "Fair" stands on 21 Jul; Off days "Visit" and "Fest" of that day read "already here" and "the same holiday as row 2". Cost: a renamed holiday is passed over. Twice (`a6g-P-01-read`, `o15-names-P-01-read`).
4. **"Reset to standard" in Edit presets is a pale grey box with white words,** hard to read. P and D (`a9b-P-02-both-names`, `a9b-D-02-both-names`).

**Leads.** After Keep editing at the top bar's Undo, "zz" typed went unseen into the event's Name, "campzz", on P and L (`o8-hidden-typing-P-04-event-after`).

**My own roads, nothing wrong:** double presses on Save, Keep editing and Discard; Escape with the mouse held; a holiday on the cell of an unsaved new event; a half-filled holiday form kept through an Undo.

## 5. Hard to find, and not looked at

The list was found at once: the gear's line says "and holidays". Only the list itself says a holiday was saved; an import rings its new lines. Export says nothing.

NOT DONE: fit and wrapping; the Calendar's Month half with the event window open (my press missed its button). Only a real iPhone can show the keys rising for the hidden Name box, and the VIEW list opening.

## 6. Files

774 pictures; the twenty named STOPPED are my scripts' own slips, walked again. Page errors: none. Branch `claude/cloud-walk-735-event-a`.

## 7. Finds

FIND 1 | TODAY | Saber ; Inputs, Calendar, Holidays ; open an Off day "Fair", change the name to "Fair B", look at On grid, Save, open it again
FIND 2 | TODAY | Saber ; Inputs, Calendar, Holidays ; Import sheet, a sheet with a day of 2026 and one of 2027
FIND 3 | TODAY | Saber ; Inputs, Calendar, Holidays ; with an Off day "Fair" on 21 Jul, Import sheet with Off days "Visit" and "Fest" on 21 Jul
FIND 4 | TODAY | Saber ; Leave War ; open an event, Edit presets, look at "Reset to standard"

END: 10 of 10
