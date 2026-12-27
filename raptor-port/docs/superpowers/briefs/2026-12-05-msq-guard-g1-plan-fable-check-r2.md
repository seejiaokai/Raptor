# Fable's check, round 2, of the KR plan §16 (G1 — "Discard what you typed?") — 5 Dec 26

Read: §16 whole, §3, §5, §7, §11, §12's head; the round-1 report (F1–F20); the full rows of D3349, D3350, D2825, D2821,
D2838, D2594, D2627, D2611; the code named — `state/undo-wire.ts`, `undo/timeline.ts` (globalUndo / globalRedo),
`ui/topstate.ts`, `state/guard.ts`, `state/pick.ts`, `state/store.ts` (the page door, `stepPage`), `state/view.ts
setPage`, `ui/Shell.tsx`, `ui/logout.ts`, `ui/AdminPage.tsx`. Read only; nothing run, no file changed.

**Verdict: G1-0 (the card and the questions) can go to him after the wording changes in part 3. G1-2, G1-3 and G1-4
each need a change of words before their briefs are written — R2-1 (the pass cannot be "one-turn"), R2-2 and R2-3
(G1-4), R2-5 (the Leave War's kept words would raise a card that loses nothing).**

---

## 1. F1–F20

- F1 TAKEN (Q-A; the "only two forms" sentence is gone; the count table waits for his answer).
- F2 TAKEN (Q-C).
- F3 PARTLY — "a holiday sheet read in counts as one" means a sheet read in, alone, is one box and closes quietly: the very case F3 raised. The example does not show him that (R2-8).
- F4 TAKEN — but with two counted forms open, which is named is unsaid (R2-9).
- F5 PARTLY — listed under "Told, not asked", not marked as readings; and "one question per press" contradicts Q-I, which is two questions in one press (R2-10).
- F6 TAKEN.
- F7 TAKEN (Q-F, G1-5).
- F8 PARTLY — Q-H carries both cases, but G1-4 has no test list at all, and the hook cannot see "the record under the form" from a count alone (R2-3).
- F9 PARTLY — Q-E asks it; where G1's card stands among Log out's other questions is unsaid (R2-7).
- F10 TAKEN.
- F11 PARTLY — made unconditional, but a same-page line fits no counting rule in G1-3 (R2-6).
- F12 PARTLY — the named buttons are in; "everything else that unmounts a counted form" is not: the Undo's own page change (`stepPage`) goes round the store's `setPage`, so the roll-call of `setPage` callers never sees it (R2-4).
- F13 TAKEN.
- F14 TAKEN, with three faults in the wording (R2-1, R2-2, R2-3).
- F15 TAKEN (the head states it).
- F16 TAKEN — the step is named "2b" though it comes after step 3; and one overclaim (R2-11).
- F17 TAKEN.
- F18 PARTLY — the three hand-over paths are in; "the Users counts agreed with chat 205 before its file is touched" was dropped. If 205 is still open, put it back; if closed, say so.
- F19 PARTLY — the choke point guards the squadron doors only, and its pass cannot work as worded (R2-1, R2-4).
- F20 TAKEN.
- Sizes TAKEN.

---

## 2. What round 2 introduced that is wrong or cannot be built

**R2-1 — SHOULD-FIX. §16.2 "Discard hands a one-turn pass to `closeOpen`".**
*Wrong:* between Discard (step 2b) and `closeOpen` (step 6) the door can wait for a save (step 3 → "from 1"), ask the
Tracker's question (step 4) and re-run 1–3 (step 5) — each a later turn (`state/pick.ts pickFrom` → `ask.then` →
`afterAsk`). A one-turn pass is gone by then.
*Failure:* unsaved chart edits and a counted form; he picks 149; the card → Discard; the Tracker's question → "Discard
them"; step 5 re-runs: the pass is spent, so either the card comes a second time, or `closeOpen` runs with no pass (the
test set-ups throw; the app closes with nothing to say it was asked).
*Words:* "**Discard is carried with the press** — in its opts, as `skip` is (`GuardOpts` travel with one press the whole
way) — naming the forms it was answered for; it is good until that press ends (entered, Stay, a refusal, dropped by a
later press), never a module flag of one turn. Step 5's re-run does not ask 2b again unless a counted form is open that
the answer did not name. `closeOpen` requires it as before."

**R2-2 — SHOULD-FIX. G1-4 "the hook … runs last of all refusals and just before anything moves … so a form is never
lost to an Undo that is then refused".**
*Wrong on two counts.* (i) Two refusals come after the hook, after the view has moved: the second conflict check and the
apply's own refusal (`undo/timeline.ts globalUndo`: `squadronRefusal` → `snap` → `postConflict` → `applyRestore` →
`refusedFor`). (ii) The second run takes whatever step is then newest; the pass is not tied to the step answered for.
*Failure (i):* card → Discard → the form closed or its page left → the apply refuses (a Leave War day closed for
bidding, a stale revision): the form is gone and nothing was undone. K12's line "one the app then refuses — the form
still there" fails for these. *(ii):* a save landing or another device's sync between the card and Discard changes the
newest step; the pass lets a different step through unasked.
*Words:* "…only if every refusal asked **before the hook** passes again. The two asked after it (the second conflict
check, the apply's refusal) can still refuse once the form is gone — as an Undo moves the page before it is refused
today; named in §14 risk 7 and filed with group B's Undo. **The pass names the step and its direction** (the entry's
number, undo or redo); a second run that reaches the hook with another step asks afresh." K12's line: "…one the app
refuses before it moves (changed by Viper) — the form still there".

**R2-3 — SHOULD-FIX. G1-4 "the form is closed inside that second run at the hook", and the in-place losses.**
*(a) What closes it is unsaid.* The only closer the hook has is `closeShown` today, `closeOpen` after KR-4 — and
`closeOpen` closes everything open. For an Undo that stays in the squadron that is F10's fault again: the Calendar, the
OIL list, a Leave War sheet closed by an Undo that today closes none of them.
*Words:* "Row 21 (the squadron changes): `closeOpen`, as KR-4. **Every other case — a landing on another page of the
same squadron, an in-place loss — the hook closes nothing:** the pass only lets the step through, and the form goes as
it goes today (its page unmounts, its record goes). Nothing else is closed."
*(b) The hook cannot tell that "the record under the form" is removed* from G1-1's count. *Failure:* Bandit's row open
with two boxes changed, Undo of adding Bandit — the hook has a number, no record, so it asks at every Undo or at none.
*Words, G1-1:* "each family hands, beside its count, **the record its form edits** (collection and id) where it has
one, and the page it is drawn in". *G1-4:* "an Undo that changes, not removes, the man whose row is open: 205's own
judge and its 'row changed while it was open' note stand — read before the brief; if it drops typing, back to him."
*(c) G1-4 has no tests line.* Add: "Tests first: each of the three presses; row 21; a same-squadron page landing; both
in-place cases of Q-H; Keep typing → the step not taken, nothing marked blocked, the same step offered at the next
press; Discard then a refusal asked before the hook → the form whole; one box → no card; a step that leaves the form
open → no card."

**(a) as asked — can the top bar's press be run again?** Yes, with R2-2's and R2-3's words. All three presses are the
one engine (`ui/topstate.ts globalUndoEngine`: the top bar, the board's pair, the Events sheet), `UNSAID` is passed over
silently (`saidByGuard`), and nothing is marked or written before the hook on a run that reaches it. Two things the
brief must say: the hook is in `state/` and the card and the engine in `ui/`, so the card is raised and the press run
again through a seam, as the guard's `say` is; and the second run starts from the Discard button, so `offCaret` runs it
at once (no box holds the caret) — but the first run on Safari already blurred the box, so Keep typing must put the
caret back (§16.2 says so; G1-4 should repeat it).

**R2-4 — SHOULD-FIX. The Undo's own page change goes round G1-3's door, and the choke point does not cover it.**
`state/store.ts stepPage` calls the view's `setPage` directly for a same-squadron page (`'went'`, no ask). That is right
— a card raised there would stop the page but not the step (`snapView` returns nothing; `globalUndo` goes on to write).
But §16 nowhere says so, and "a door that forgets to ask fails its test" is true only of doors that reach `closeOpen` or
an entry: a page change, an Inputs tab, a row swap and Log out reach neither.
*Words, G1-3:* "`stepPage` is never given the question (a card there would stop the page and not the step); the hook
(G1-4) asks for it. The door asks nothing where the page asked for is the page shown." *§16.2:* "The choke point holds
the squadron doors. The page door, Q-J's tabs and G1-5 are held by roll-call tests — every caller of the store's
`setPage`, every caller of the Inputs page's tab and month setters, the row openers of Users and Squadrons — said
plainly as the weaker guard."

**(b) as asked — step 2b against §5.** The order is sound: after "Not saved" and the wait, before 3b and 4, so Keep
typing never follows a Tracker prompt's job ended or chart edits discarded. Three wording faults: R2-1 (the pass);
R2-11; and the name — a step "2b" that sits after step 3 will be built between 2 and 3 by a reader of §5. *Words:* call
it **step 3a**, and add to §5 step 5's echo in §16.2 "1–3 again, 3a only as R2-1 says".

**(c) as asked — "Not saved does not stop a page change".** No contradiction: D2594 refuses a pick, the switch and a
bell line to another squadron only; a page change that brings his own squadron back is a squadron door and keeps its
refusal. One exception to write in: Log out (R2-7).

**R2-5 — SHOULD-FIX. The card would ask where the form's own close keeps the words.** §3's `lwsheet` and `inputsday`
rows: the held bid's words, the closed note's and Selected days' words, the bid remarks, the leave-remarks box and a new
calendar note are **kept** by the close, saved into 142. Q-B counts any box whose value differs; Q-G excepts only "a box
that saves itself when left".
*Failure:* he types two lines on a held bid and its remarks, picks 149: "Discard what you typed?" → Discard → the words
are saved all the same. The card asked for nothing and its button did not do what it says. G1-0's own out-of-sight
example ("a Leave War sheet half filled") may be such a sheet.
*Words, Q-G:* "A box that saves itself when left, **or whose window keeps its words when it closes** (a plan's name, a
calendar note; on the Leave War a held bid's words and the remarks boxes): never counted — it is saved, not lost.
*Example:* Saber types remarks on a held bid, then picks 149 — the remarks are saved on 142 and nothing is asked."
*G1-1:* "a box counts only if §3's 'Lost' column loses it". *G1-0:* the out-of-sight drawing uses a sheet that loses
(Rename, New leave war).

**R2-6 — SHOULD-FIX. G1-3: a bell line "on the same page" has no counting rule.** G1-3 "asks only for the forms that
page change itself would lose" — on the same page that is none. And some lines open nothing (a plan line with no row, a
line only marked read — `topstate.ts openNotice`).
*Failure:* either the ruled case is not asked ("Add a person" half typed, a line about Viper on the same page), or every
line asks, one that only marks itself read included.
*Words:* "A bell line of the same squadron is asked for **what its own opening would close or replace** — the open row
or form on Users, plus, where it changes page, what that page change loses. A line that opens nothing asks nothing. A
line that opens another input over a changed Input window is the window's own 'Discard and open' (F6)."

**R2-7 — SHOULD-FIX. Log out's order.** G1-3 lists Log out as a caller and says "Not saved does not stop a page change";
but D2594 gives Log out its own question for "Not saved", and Log out already asks the Tracker's (`ui/logout.ts
trackerMayLogOut`, whose Discard acts at once).
*Failure:* the Tracker's "Discard them", then the card, then Keep typing — chart edits lost though he stayed (F16 again,
at Log out).
*Words, Q-E:* "At Log out the card comes before the Tracker's question; D2594's own question for 'Not saved', where
built, comes first of all." And in G1-3: "(Log out apart — Q-E)" after "Not saved does not stop a page change".

**R2-11 — NOTE. §16.2 "a later Stay or 'Not saved' still leaves the form whole"** is true at step 5 only. At step 7 (a
save the closing itself started fails) the form is already closed and he has not left — §5 step 7 says so. *Words:* "a
later Stay, or 'Not saved' at step 5, leaves the form whole; a save the closing starts that then fails (step 7) leaves
him on 142 with the form gone — he had answered Discard."

**R2-12 — NOTE. G1-3 counts "the waiting OIL question"** among the windows whose forms it asks for; Q-A's recommendation
says an OIL question never counts. *Words:* "…asks only for the forms (as Q-A is answered) among them".

---

## 3. Q-A … Q-J — one decision, independent, a worked example he can answer

- **Q-A** — one decision, example good. Add the two choices in a line each ("every window with boxes" / "only the big
  forms: Add a person, + New squadron") and say what the second would mean for the Input window.
- **Q-B — SHOULD-FIX (R2-8): three decisions in one, and one hidden consequence.** The example does not say what the
  count leads to. *Words:* "…two dates in one range and three quals ticked: two boxes → the card. A name alone: one →
  quiet." Split off: "**A sheet read in or a file picked, nothing else typed** — *Example:* he reads in the year's
  holiday sheet, then picks 149. *Choices:* counts as one box, so it closes quietly; or always asks. *Recommended:* …"
  As written the recommendation silently drops the most work a form can hold.
- **Q-C** — fine. Add what happens with a two-box form and a one-box form open together (the card names the first;
  Discard drops both).
- **Q-D — SHOULD-FIX (R2-9):** add the case of two counted forms: does the card name each, or say "in 2 forms"? Drawn.
- **Q-E** — fine with R2-7.
- **Q-F** — fine, independent (G1-3 already says the bell line holds whatever its answer).
- **Q-G — no worked example** (D2439, D2611). Use R2-5's, and one for a plan's name.
- **Q-H** — fine.
- **Q-I — no worked example.** *Words:* "*Example:* Saber has moved two events on the Tracker's chart, not saved, and
  has its 'Edit details' window half filled; he picks 149. Which question comes first?" (The example must use a form
  that can be open with unsaved chart edits — a Tracker window, a Leave War sheet, the Calendar — never "Add a
  person", which a visit to the Tracker has already asked about.)
- **Q-J — no worked example.** *Words:* "*Example:* on the Inputs calendar he opens 14 March, ticks four people for a
  new note, then presses the Medical tab." Under Q-B's recommendation that picker is one box, so nothing would ask —
  say so, or find a real two-box case; if none exists, Q-J is told, not asked.
- **Order (NOTE):** Q-C and Q-J fall away if Q-A is answered "only the big forms". G1-0's two rounds should be Q-A, Q-B,
  Q-D, Q-G first; the rest after.

**Readings still stated as fact:**
- **R2-10 — SHOULD-FIX. "Told, not asked": "one question per press (F5)".** Q-I is two questions in one press; Log out
  may be three. *Words:* "G1 asks once per press, however many forms would be lost; the Tracker's question may follow
  it (Q-I)."
- **NOTE — "Told, not asked": Keep typing leaves a bell line unread and closes the ☰ menu.** Each is the planner's
  reading of D2627 A11 and A16 (rulings about a refusal, not this card). Mark "(the planner's reading)" and show both on
  the card's drawing, as F5 asked.
- **NOTE — not told anywhere:** opening one form over another outside Users and Squadrons (the Tracker's "Edit details"
  on another event, the Calendar's holiday form to its Every-Monday form) keeps what it does today; and the Tracker
  page's own Undo and Redo (the top bar's pair there is the Tracker's, `trackerUndoEngine`) are not G1-4's. D3349 says
  "an Undo or a Redo" with no exception — put one line on the card's page, or check whether the Tracker's Undo closes an
  open "Edit details" and ask him.

---

## 4. Anything else

Covered above: a form lost silently — R2-2 (ii), R2-3 (b), R2-4, R2-6; asked where nothing is lost — R2-3 (a), R2-5,
R2-6. Checked and no finding: Admin's sections (Users, Squadrons) stay mounted when another section shows
(`AdminPage.tsx`, the panels' `shown`), so a section change loses nothing and needs no question — worth one line in
G1-3 so nobody adds one. Every page change by a press does come through the store's `setPage` (nine files, as listed)
bar `stepPage`.

Not findings (D56): nothing here concerns stored demo data.
