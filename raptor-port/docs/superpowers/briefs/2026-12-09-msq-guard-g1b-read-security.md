# G1 (last steps) — the fresh, blind SECURITY read (his D1411)

I read an exported copy of `93d221c4b` (D:/raptor-work/325/rc2), blind: no other reader's report, no handoff block, nothing
outside rc2 and my scratch folder opened. No handoff block was pasted into my context.

**My one question:** can this change let anyone do, see or keep something their rights do not allow?

**Answer: no security finding.** I found no road in tonight's code by which a person writes into a squadron or onto a man
he may not edit, sees another squadron's people he may not see, reaches an editor his role does not offer, or keeps
anything signed in or readable after Logout. Details, the negatives I checked, two proof runs, and one note outside my
question follow.

## What I ran
- `state/msq-guard-pick-rights.test.tsx` (the builder's own test of the pick's new rights check): 2/2 pass. Its premise is
  asserted before the press (the card stands, still 142, 149 no longer readable). By reading, it would fail on the old
  code: the spy records the entry of 149 before the set-ups' own checker runs. Not run against the old code — I did not
  edit the copy.
- `ui/msq-guard-discard-defwin.test.tsx`: 32/32 pass (the Default window and the two clear forms at the pick, the view
  switch, a bell line, Logout).
- My own proof, `D:/raptor-work/325/reads2/security-scratch/sec-bell-rights.test.tsx` (copied into the copy, run, deleted
  again; the copy left clean): a 149 bell line asks "Discard what you typed?" over "Add a person"; while the card stands his
  Plan of 149 is taken; Discard → **149 is never entered, still 142** (2/2 pass, with a control where the right is kept and
  Discard enters 149). So the bell's door, like the pick, re-judges his right after the card's wait.

## Explicit negatives — each checked and found sound
1. **The squadron pick's re-check after the card's wait** (`state/pick.ts` closeThenPick): the right to read the squadron is
   asked again at the very last step, after the card, after a save's wait and after the Tracker's question, on every road
   (pickFrom → closeThenPick, afterAsk → closeThenPick). "Edit on 142 →" goes through the same door and judges the man's
   row again once it has landed. A right lowered from Plan to View still enters, as a View holder may read it; Admin and
   the editors are then not offered (the landing's own checks). Note: the check runs after the closing, so a pick stopped
   by it has still closed what he answered Discard for — consistent with his answer, nothing written.
2. **The other doors after a wait** — each re-runs from its own first check: the bell (re-run → his pages may be that
   squadron's — proved above), the view switch (may he switch, re-asked in its last step), a page change (the page still
   offered), the lit bell's access request (still an admin, the request still his), Users' "another row opened"
   (`openWork` asks the page's admin right again; the man still listed), Give access (still waiting, admin right again),
   Squadrons (a squadron's row only for one who may move it; "+ New squadron" only a master admin's — re-asked at Discard),
   Undo/Redo (Discard runs the engine again, whose gates judge the step as he stands now; an answer is held for one step
   and one direction only, so it cannot carry to another step).
3. **Wrong-squadron drafts at a door**: the Default window and both clear forms now hand their closer to the guard, so
   every door's closing closes them; a clear form is also rebuilt for each squadron, and its closer only disarms. Every
   write behind them is judged again by the store as an admin of that squadron (the Default window's write, the clear
   forms' edit-rights check).
4. **The OIL tracker's award editor and credit bar**: the card, Keep editing and Discard only close; nothing writes the
   OIL record. After Discard the held click is pressed again on the very element he pressed (rows keyed by their id, so
   it is never another man's row), and the tracker's controls are drawn from the role in force on every draw.
5. **Leave War windows held read only under a band**: letting the card stay pressable there unlocks nothing else (the
   card is drawn straight into the window, so no locked part around it is freed); Keep editing cannot put the keys into a
   locked box (the browser refuses focus there).
6. **The Tracker's Ctrl+Z and Delete** now stand aside under any card — no chart step is taken behind a question.
7. **Names on the card**: every name comes from a form the signed-in person has open on his own screen (a callsign of a row
   he may see, "OIL credits · <names>" of people in the war he is looking at, the window's own heading). A card no longer
   standing for the same person or squadron is answered Keep editing and dropped; a sign-out drops it too.
8. **Logout**: Keep editing leaves him signed in, nothing changed; Discard closes the named forms quietly (the box left
   first, in the doors' closing mode), then the Tracker's question, then the session ends; with no session the whole app
   unmounts (only the sign-in screen is drawn), so no form, card or draft is left on screen for the next person, and the
   reload follows (or is owed until a waiting save lands, as before). There is no automatic sign-out that could be held up
   by the card.
9. **A member or View-only holder reaching an editor through Keep editing or a bell line**: Keep editing only brings back a
   form already open (its Admin section, its window in front, the Inputs dates pop-up, a Users row hidden by search or a
   filter tick); it opens nothing new, and each of those only exists while its page is mounted for an admin. A bell line's
   ring over Admin → Users asks only on the Admin page, and Discard then re-runs the line through the page door.
10. **"Not saved"** (D2594) still refuses before any card at the pick, the view switch, a bell line and an Undo, and again
    on every re-run after Discard.

## One note OUTSIDE my question (not a rights hole — for the host to weigh)
- `ui/InputsPage.tsx` around lines 404–412 (the Default window's comment says "the editor never stands over another
  squadron's setting with this one's draft"). That holds at every door, but not at **his own move at midnight**, which by
  his rule closes nothing (D2627 A14, A15). A person whose home moves at midnight while the Default window is open with a
  draft keeps that draft over his new squadron, and its Save writes it there. The store still judges the write (he must be
  an admin there), so no right is exceeded — it is a wrong-squadron value, on a very rare road. Not run. If the host wants
  it shut without touching the midnight rule: key the editor's open state to the page's squadron (close it when
  `inputsPageUnit()` differs from the squadron it was opened on), and name it for him as a reading.

## Tidiness note (filed, not fixed)
- *Is each piece needed where it sits?* The pick's new rights check lives inside the `stop` callback of `closeThenPick`,
  so a reader of `pickFrom` sees no rights check at all; one line of comment in `pickFrom` pointing to it would help.
- *Is it where a reader would look?* The "corner" mark (`ASK_CORNER`, `Corner`) is defined twice, in `ui/UsersPanel.tsx`
  and `ui/SquadronsPanel.tsx`.
- *Is any of it repeated?* The "hold the click, ask, Discard, then press it again with a `passing` flag" shape is written
  twice, in `leavewar/ui/OilTracker.tsx` and the grid listener in `leavewar/ui/Sheet.tsx`.
