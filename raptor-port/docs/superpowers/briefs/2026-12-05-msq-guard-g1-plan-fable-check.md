# Fable's check of the KR plan §16 (G1 — "Discard what you typed?") — 5 Dec 26

Read: §16 whole; §0–§3, §5, §8.1, §11–§14; both Fable views; the full rows of D3349, D3350, D2825, D2821, D2838, D2594, D2627, D1625, D2611, D2441; the People & accounts page's guard lines; the code named (read only, nothing run, no file changed).

**Verdict: not ready to build as written.** G1-0 (the card and the questions) can go ahead once the question list is widened (findings 1–9). G1-1 to G1-4 each need a change of words first. The four that matter most: F10 (the page-change door as written closes and refuses far more than he ruled), F11 (a same-page bell line is ruled but only built "if R2 is yes"), F13 (the Undo step will hit its own STOP; a way that needs no change to the timeline exists), F16 (the question's place in the door order can destroy Tracker work before "Keep typing").

---

## 1. Does §16 say what D3349 says — unmarked readings

**F1 — SHOULD-FIX. Which windows are "a form", and that the Input window will ask.** §16 head says "by [view 2's] reading only 'Add a person' and '+ New squadron' reach two boxes in everyday use". The code says otherwise: the Users row, Give access, a place's row (name and time zone), SANS calendar settings (three numbers), Inputs calendar settings, the Input window (type, dates, note, people), a holiday form, the Tracker's "Edit details", Leave War sheets all reach two. View 2's table called these "auto-close"; the two-box rule makes them ask. He chose G1 on an "Add a person" example. *Failure:* he gets the card at most picks made with an Input window open and says it is not what he approved. *Change:* strike that sentence; add **R6**: "Which windows count as a form. Example: Saber opens the Input window, picks Leave and two dates, then picks 149 — card, or closes quietly? Planner's reading: every window or row with boxes counts; a question sheet (the medical, OIL, cancel-reason questions), the OIL list's picks and Sort all never do." G1-1's count table is written only after his answer.

**F2 — SHOULD-FIX. "The count is the largest form open" is an unmarked reading** (§16 "Where it sits"). *Example to put:* one box changed in SANS settings and one name typed in Quals' new qualification, then a pick: two boxes lost in total — no card (largest form) or card (sum)? Add as **R7**.

**F3 — SHOULD-FIX. How a box is counted is wider than R1 states.** R1 covers "differs from how it opened". Not covered: a date range (one box or two), five people ticked in one picker (one or five), a file picked, a holiday sheet read in (no box typed at all, yet the most work lost), a box typed then cleared. *Change:* R1 gains "one control = one box, however many ticks or dates it holds; a file read in or picked counts as one" as the reading, with the holiday-sheet example.

**F4 — SHOULD-FIX. Whether the card names the form.** §16 says the card's words are his three, yet carries view 2's "the question names the form" and "Discard closing it even on a page out of sight". A form out of sight (a Leave War sheet while he stands on Inputs) gives "Discard what you typed?" with nothing typed in view. Any naming words are new words (D2441, D2611). *Change:* G1-0 draws both (bare, and with the form's name and page) and asks which, as its own question.

**F5 — NOTE. Readings stated as fact that should be marked "the planner's reading":** "One question per press"; "Keep typing → nothing said, the press not made"; what Keep typing does to a bell line (stays unread, list open, as D2627 A11 for a refusal?) and to the ☰ menu (closed, as A16, or left open?). Each needs one line in §16 and a place on the card's drawing.

**F6 — SHOULD-FIX. The form's own Cancel, ✕ and Escape.** D3349 is about leaving; §16 is silent. *Change:* add "a form's own Cancel, ✕ or Escape asks nothing new and keeps what it does today (the planner's reading)". Also name the two questions that already exist and say G1 never doubles them: the Input window's own "Close it and lose them?" and its swap question ("Discard and open") when another input is opened over a changed one. A bell line to another input, pressed on the Inputs page with a changed Input window open, today raises the swap question — G1 must not ask a second one.

## 2. R1–R5

- **R1** one decision, but incomplete (F3).
- **R2** names Admin → Users only. **SHOULD-FIX (F7):** the same loss happens on Admin → Squadrons — "+ New squadron", one of the two headline forms, is replaced when another squadron's row or a place's row is opened (one `open` state in the panel). *Change:* R2 reads "on Users and on Squadrons, opening another row or form in its place"; G1-5 covers both.
- **R3** follows from D2838; fine. Its example should use D2838's own (a plan's name, a calendar note).
- **R4 — SHOULD-FIX (F8): its premise is not always true.** "Where Undo or Redo would not leave the page or the squadron … the form stays open, as today." Two cases where it is lost in place: (a) the step removes or re-keys the record whose row is open (Undo of adding Bandit while Bandit's row is open with two boxes changed); (b) the landing's own follow-up on the same page switches the Inputs page to the SANS calendar or turns its month (`undo-wire.ts` landing rules), unmounting an open Inputs form. *Change:* R4 reads "nothing is asked where the Undo leaves the form open; where it would close or replace it on the same page, it asks", and G1-4's test list gains both cases.
- **R5** is one decision but its recommended order is unsafe — see F16.
- **Missing from the list:** R6 (F1), R7 (F2), the card's naming (F4), and **F9 — SHOULD-FIX: Log out.** With "Add a person" half typed, Log out drops it silently; D3349 does not list it and D2594 asks at Log out only for "Not saved". Put it as a question (recommended: ask, one rule), or state "not asked" as a marked reading. Also state, as told-not-asked: a refresh, the browser's Back and closing the tab cannot show the card (the app has no Back handling; the browser's own prompt appears only for an unsaved change); a change he did not press (midnight move, rights change, another admin's change) asks nothing, as §0.
- **Record:** D3349's row lists readings (1)–(3) only; R4, R5 and the new ones are not in it. Add them when they are put to him.

## 3. The doors

**F10 — SHOULD-FIX, the largest. G1-3 makes a page change run "§5 steps 1, 2, 4b, 6".** Step 2 would *refuse a tab change while "Not saved" shows* — D2594 stops a pick, the view switch and a bell line to another squadron, never a tab; D3349 says "nothing is refused". Step 6 (`closeOpen`) would close everything open at every tab change, where today much survives: the Calendar and the OIL list (drawn over any page), Leave War sheets and Tracker windows (both pages stay mounted, dozing — `Shell.tsx`), Logic's edit mode. *Concrete failure:* a holiday waiting for a leave period — its line says "kept only while this window stays open" (D2900) — and he presses its own "Add a leave period for …" button, which changes page to the Leave War (`openNewPeriod`). Under G1-3 as written the Calendar closes and the holiday is dropped (or the card asks him to discard what the button exists to keep). §12 already owes a test that this form stays open at that page change. *Change of words:* "G1-3: a page change asks only for the forms that page change itself would lose — those drawn inside the page being left (Inputs, Quals, Logic, Help, Admin mount only while shown) and the two settings windows a page change closes today. Steps: 1, count those forms, the question; Discard → the page changes exactly as today; nothing else is closed, nothing is refused, 'Not saved' does not stop it. A form that survives the page change is not counted." G1-1's table gains a column "lost at a page change: yes / no".

**F11 — SHOULD-FIX. The same-page, same-squadron bell line is ruled, not a reading.** D3349's narrowing of D2821 says a bell line about another man of the same squadron asks over two or more boxes. In §16 it falls between steps: G1-2's bell door is the squadron-changing one; G1-3 lists only "a bell line landing on another page"; G1-5 is "only if R2 is yes". *Failure:* Saber on Admin → Users with "Add a person" half typed taps a bell line about another man of 142 — the intent replaces the form silently, against D3349, if he answers R2 "no". *Change:* move it into G1-3's callers, unconditional. Note for the builder: every bell branch sets things before the page (the line marked read, the list closed, the Inputs tab and month, the row to open) — each must ask first and set only after Discard, by the existing "press run again" pattern (`ownPageRefused(…, again)`).

**F12 — SHOULD-FIX. Ways out not named anywhere in §16:** Log out (F9); a row or form swapped on Squadrons (F7); the within-page tabs of Inputs (list, calendar, Medical) and a month turn, which unmount a day's window on the Inputs calendar — are they "a page change"? (reading, with example); the buttons that change page with something set first: Quals' "+ Add person", "Edit on 142 →", the welcome card's "Check my quals", the Leave War's "Open the Inputs page" and its links into Inputs, the Scheduler Board's own bell; the three Undo presses (top bar, the board's pair, the Leave War's Events sheet). G1-3's "callers listed first" should say the census covers every caller of the store's `setPage` (about 15) *and* everything else that unmounts a counted form. The Tracker tab and the Leave War tab need no special case under F10's wording.

**F13 — NOTE.** The ☰ menu reads `pickWillAsk` to close itself before the Tracker's question so the card is not drawn under its panel (the walk fault of 23 Nov). G1-2 must fold the discard question into that test, and the same for the menu's page links and the bell's list. Add to G1-2.

## 4. Buildability and risk

**F14 — true, with a consequence (SHOULD-FIX). `globalUndo` is synchronous**, and the step it takes is chosen inside it by a private function that also has side effects; its refusals (someone else's change, a deleted man, a rule) run before the squadron hook and some mark steps as blocked. So "the question is asked before `globalUndo` runs, by the press" cannot work from outside: the press cannot know which step, whether it would be refused anyway, or where it lands. *Failure:* card → Discard → form gone → Undo then refuses "…changed by Viper"; the form was lost for nothing. G1-4's STOP would trigger on day one. Also the press lives in `ui/topstate.ts` (`globalUndoEngine`), not `undo-wire.ts`. *A way that leaves `timeline.ts` alone:* the existing hook in `undo-wire.ts` (`squadronRefusal`) is asked last of all refusals and just before anything moves. Let it, when a counted form would be lost, open the card and hand back the "already said" reason the top bar passes over silently (the mechanism K8 built); on Discard the press is run again with a one-turn pass and the form is closed inside that second run, at the hook — so it closes only if every other refusal passes again. The hook must also learn the two cases it returns nothing for today: a landing on another page of the same squadron, and F8's in-place losses. *Change:* rewrite G1-4 to this; keep the STOP for anything it cannot reach.

**F15 — true, in part.** A page change unmounts a form silently today for Inputs, Quals, Logic, Help and Admin (`Shell.tsx`: each drawn only while its page shows) and closes both settings windows, the waiting OIL question and the board (`view.ts setPage`, `pops.ts`). It is *not* true for the Leave War, the Tracker, the Calendar or the OIL list — the base of F10.

**F16 — SHOULD-FIX. Step 4b's place.** After step 3b (a Tracker prompt's job ended) and step 4 (the Tracker's question, whose "Save them" / "Discard them" act at once). *Failure:* unsaved chart edits and a counted Leave War sheet; he picks 149, answers "Discard them" (chart edits gone), then "Keep typing" — he has not left, yet the chart edits are lost; D3349 says Keep typing leaves him "where he was". *Change:* ask G1's question before 3b and 4 (after steps 1–3); its Discard is only a decision until step 6 closes anything, so a later Stay still leaves the form whole. R5's recommendation flips to "G1's first, then the Tracker's". State also: "a Discard followed by a Not-saved refusal at step 5 closes nothing".

**F17 — SHOULD-FIX. What answers the card when things change under it** is unstated: a second door pressed by the keys, his midnight move, a sign-out, the form closed or the target squadron removed by another admin while the card stands. *Change:* "any of these answers it Keep typing and drops it; a second press replaces the first (as §5 step 4's standing question)". Tests in G1-2.

**F18 — SHOULD-FIX. G1-1's hook.** `useGuardOpen` already has a fourth argument (`counts`, a yes/no that KR-5 removes), and about half the counted windows never call it: the Input window, the templates, the OIL list, the holiday and Every-Monday forms and both settings windows report through the older hook or module state; Leave War sheets through the war's list; Tracker windows across the bridge; all four Users rows through the older hook in chat 205's file. *Change:* G1-1 says how each family hands its count (the hook's fifth argument; a `count` on each war sheet; one number across the Tracker bridge), that the Users counts are agreed with chat 205 before its file is touched, and that KR-5's removal list is re-read after G1-1 so it does not take out a report G1 reads.

**F19 — SHOULD-FIX. No guard against a door that forgets to ask** (the twin of §14 risk 5). *Change:* the Discard answer is a one-turn pass that `closeOpen` itself requires — in the test set-ups it throws when a counted form of two or more is open and no pass was given — and the entry checker gains the same check; a roll-call test lists every caller of the store's `setPage`.

**F20 — NOTE. Merge boundary.** §11 has one (after KR-4). Add: nothing of G1-2 to G1-5 reaches the batch until all are in, so no build asks at a pick but not at a tab; and say plainly that between KR-4 and G1 the batch drops two-box forms silently, so it does not go to his look in that state.

## 5. Sizes

- **G1-0, 2 h — low.** Desktop and iPhone, the out-of-sight case, five-plus questions each with its own pictures and example, a Fable read: 3–4 h.
- **G1-1, 3 h — clearly low.** About 25 rows, three hand-over paths (F18), every Leave War sheet kind, the Tracker bridge, 205's file, tests at 0/1/2 per family: 6–8 h.
- **G1-2, 5 h — about right** if F19's single choke point is used; add 1 h for the ☰ menu, the bell list and F17.
- **G1-3, 4 h — low.** About 15 callers, each "set before the page" one restructured, plus the unmount census: 6–8 h.
- **G1-4, 3 h — right only with F14's hook way**; otherwise it stops.
- **G1-5, 1.5 h — about 2.5 h** with Squadrons (F7).
- Total nearer 24–28 h than 16.5 h.

## 6. What only a browser can show — for K12's list

- The card on his iPhone at each door: not under the ☰ panel or the bell's list, not behind the on-screen keyboard, both buttons reachable by thumb, the page behind not scrolling.
- **Keep typing puts the caret back**, in the same box at the same place: a desktop click on a tab moves focus to the tab before any card shows, and the Undo press deliberately leaves the box first on Safari (`topstate.ts offCaret`), so focus must be restored, not merely left. On iPhone: does the keyboard come back.
- A box that saves when left: the press itself leaves it on a desktop, so it saves before the card — check nothing is saved twice or into the next squadron after Discard.
- Escape and Enter on the card (Escape = Keep typing; Enter must not Discard by default); Tab stays inside it; a screen reader hears the question.
- Double-tap on the control, and a second door pressed while the card stands.
- "Not saved" up: the Retry note, never the card.
- The form out of sight (a Leave War sheet, he on Inputs): the card, then Discard — the sheet is gone when he returns; Keep typing — it is as typed.
- The Tracker's question and the card in one press, both orders of answer.
- The holiday's "Add a leave period for …" button: no card, the Calendar still open.
- The OIL list's card with picks made: the list stays, no card for the list itself.
- Undo and Redo at each of its three buttons, including one the app then refuses — the form must still be there.
- Display at 125% on his PC, and the card beside a movable window.

---
Not findings (D56): nothing here concerns stored demo data.
