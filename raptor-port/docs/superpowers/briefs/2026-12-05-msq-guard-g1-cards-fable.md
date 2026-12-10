# Cards 116–121 ("Discard what you typed?", round one) — a fresh Fable's read of the questions and recommendations — 5 Dec 26

Reader: a fresh, blind Fable helper. Read only; no file changed but this one. Nothing was run in the app: every finding
is from the page, its pictures, the drawing's README, the rulings and the code named.

**Looked at:** the page `mock/2026-12-05-g1-discard-card/page/index.html` whole; the five pictures the cards use, each
opened (`02-wordsA-phone-crop`, `04b-…-wordsA-phone-crop`, `04d-…-wordsC-phone-crop`, `04x1-…-phone-crop`,
`04x2-…-phone-crop`); the README whole; the plan §3 and §16.1; D3349, D2825, D1645, D641, D1622, D2173, D2174, D2176 full
rows; the 4 Sep rule's full text (`guide-full.md`); the earlier read `2026-12-05-msq-guard-g1-0-fable-read.md` (its words
findings only); code: `ui/InputWindow.tsx` (its own close question), `ui/FloatWindow.tsx`, `ui/DaysWindow.tsx`,
`ui/HolidaysPanel.tsx`, `leavewar/ui/Sheet.tsx`, `BidPicker.tsx`, `WarSheet.tsx` / `warname.ts`, `storage/boot.ts`.
**Not looked at:** the other pictures in the folder; the running app; his iPhone.

## The five things that matter most

1. **Card 121's recommendation reverses a ruling of his that the card does not name (D2176, 17 Nov 26).** On the OIL
   award editor he first chose "an unsaved change keeps it open" (D2174) and then changed his mind the same day: *"if
   there is an unsaved change then just close the box. if clicked elsewhere. its known that the change is discarded."*
   121-A is the opposite answer to the same situation. The card names only the 4 Sep rule. He must be told, and told
   whether A covers the award editor too.
2. **Cards 118, 120 and 121 depend on 116's answer.** Under 116-B only "Add a person" and "+ New squadron" count, so a
   holiday sheet, a Leave War remark and "New leave war" are never asked about, and those three cards are moot. The
   approved shape says no card depends on another's answer. Cheapest cure: one line under the answer list, "If you
   answer 116 B, skip 118, 120 and 121."
3. **The fold's first line is wrong.** "The browser's own warning still comes" is not true of a half-filled form. The
   browser's warning comes only when a save has failed or not yet gone (`storage/boot.ts guardUnload`: status `failed`
   or `unsaved` only), and the code's own note says his iPhone's Safari never shows it at all. A refresh loses a
   half-filled form with no question from anyone.
4. **Card 120 is not a real choice.** B would ask "Discard what you typed?" about words that are saved and would not
   be discarded: the question would be false. It stays a card only because D3349's row says each reading is put to him;
   so it is reshaped below as a one-line confirm, honest about B.
5. **Card 117's example does not show the choice.** A and B differ only for a date range or several ticks in one box;
   the example (a callsign and a post-in date) gives the same answer under both.

Smaller points are under each card.

---

## Card 116 — Which windows count as a form?

**Shape:** good. One decision; the example is real and reachable (the Input window does not block the page behind it,
`FloatWindow.tsx`, so the squadron button can be pressed with it open). B is a fair alternative and its cost is said.
**True:** yes, as far as checked. "The Tracker's Edit details" is the name of the button that opens it ("✎ Edit
details"), so he will know it. **Recommendation:** A is right: his own words on the coordinator's card were "ask
whenever you'd lose a real form, wherever you go", and B would make the question a special case of two forms.

**Wrong:**
- A's list is eight items long; on a phone in a hurry it is the hardest line on the page. Shortened below.
- The picture shows "Add a person" while the example is the Input window. The caption says so, but late. Reworded.
- "the card" is used for the question itself while the page is also made of "cards 116–121". Say "the question".
- **Missing consequence (one he would be surprised by):** under A the Input window asks two different questions. Its
  own ✕ and Escape already ask, at ONE change, "This input has unsaved changes. Close it and lose them?" with "Discard
  and close · Keep editing" (`InputWindow.tsx`, his D1622). A pick of 149 from the same window would ask at TWO changes,
  "Discard what you typed?" with "Discard · Keep typing". Not a reason against A; it belongs in round two as its own
  question (the earlier read's W4 raised the words half of it; the one-change against two-change half is new).

**Rewritten:**

> **116 — Which windows does the question cover?**
> **Example:** Saber (admin) opens the Input window, picks Leave and two dates, then picks 149 in the squadron menu.
> *Picture (02-wordsA-phone-crop), caption:* The question as drawn. Shown over "Add a person"; the Input window's is not drawn yet.
> **A (recommended)** — every window you fill in: the Input window, a Users row, "Add a person", "+ New squadron", calendar settings, a holiday, a Leave War window, the Tracker's Edit details. You will see the question far more often than for "Add a person" alone.
> **B** — only "Add a person" and "+ New squadron". In the example the Input window closes and its leave is lost without a word.

---

## Card 117 — What counts as "two boxes filled"?

**True:** yes. "Add a person" has a Callsign/Name box and a Post in box that opens on today's date (seen in the
picture), so a picked post-in date is a change. **Recommendation:** A is right: "a box is a box" is the rule he can
predict; B makes one date range ask and one typed name not.

**Wrong:**
- The example gives the same result under A and B, so it does not show what he is choosing. It needs a case with one
  box holding two picks.
- "one box is one control": "control" is a builder's word. In the answer list too ("A, one box is one control").
- A carries three rules in one line (one box however many picks; counts only if changed; put back does not count).
  Only the first is the choice. The other two are plain sense and can be one short sentence.
- **Not on the card, found in the code:** "New leave war" fills its Name by itself from the dates picked (his D2158,
  `warname.ts`). So one pick of dates changes two boxes. Under "it differs from how the form opened" that is already
  two and the question comes for a single pick. My reading, the builder's to settle and tell him: a box the app filled
  by itself is not counted. It is a reading of his words, so it goes to him (the fold, marked as a reading, or round
  two).

**Rewritten:**

> **117 — Is a date range one box or two?**
> **Example:** In the Input window Saber (admin) picks 15–19 Dec and nothing else, then picks 149.
> **A (recommended)** — one box, however many dates or ticks it holds. The example closes quietly; with a second box filled, the question comes. A box put back as it was does not count.
> **B** — every date and tick counts on its own. The example already asks.

Answer list line: "117 Is a date range one box or two? — **A, one box**".

---

## Card 118 — A holiday sheet read in, but not yet added

**True:** yes. Import sheet lists what the file holds and adds nothing until "Add N holidays" is pressed
(`HolidaysPanel.tsx`); the Calendar window does not block the page, so 149 can be picked with it open.
**Recommendation:** A is right, and B is a fair alternative: it is what his "two or more boxes" says read strictly.

**Wrong:**
- The title is not a question.
- "reads in" is not the app's word; the button says "Import sheet", and the finishing button "Add 12 holidays".
- "On the Calendar" could be read as the Inputs calendar. It is the window called Calendar, its Holidays list.

**Rewritten:**

> **118 — Ask before losing a holiday sheet you imported?**
> **Example:** In the Calendar window's Holidays list, Saber (admin) presses Import sheet and picks next year's file. The holidays are listed. Before pressing "Add 12 holidays" he picks 149.
> **A (recommended)** — always ask. A whole sheet is the most work a form can hold.
> **B** — it counts as one box: it closes quietly and he imports the sheet again.

---

## Card 119 — What should the card say?

**True:** yes (README 04a: the form scrolled off his phone's screen, still holding its typing). Both pictures opened:
A shows the question alone, B the same with "Add a person" on a lighter line. **Recommendation:** B is right. His
question stays word for word; the name costs one quiet line and answers "discard what?" when the form is out of
sight. A is a fair alternative.

**Wrong:**
- "With two forms, both names: 'Add a person · SANS settings'" brings a second decision into the card (two forms at
  once is round two's Q-C), and the pair named sits on two different pages. I could not find a way both are open at
  once after this rule is built, since a page change is itself one of the ways of leaving. Take the sentence off this
  card; settle it with Q-C, with a pair that can really be open together.
- The example should say he is on his phone: that is where the form scrolls out of sight.
- "the card" in the title: "the question".

**Rewritten:**

> **119 — Should the question name the form?**
> **Example:** On his phone Saber (admin) has "Add a person" half typed, scrolls down the list so the form is off the screen, then picks 149.
> *Pictures, captions:* A — your words alone. · B — your words, the form's name under them.
> **A** — "Discard what you typed?" and nothing else.
> **B (recommended)** — your question unchanged, the form's name on a lighter line under it. The form may be out of sight, as here.

---

## Card 120 — A box that saves itself is never asked about

**True, with one word to change:** the remarks are not "already saved" when he picks 149. The Leave War window saves
them as it closes (`BidPicker.tsx`, its `heldSave` on close). The result for him is the same, nothing lost, but
"already" is not what happens.

**Wrong:**
- The title is a statement, and B is not a real alternative: it would ask him whether to discard words that are
  saved. This is a confirm, not a choice. Shortest honest form below. If the host judges that a reading may be told
  with "say if you disagree", it can go to the fold instead; D3349's row says its readings are "put to him", so I
  have kept it as a card.
- Reaching the example takes two taps today: the first tap outside closes the Leave War window (card 121), the second
  opens the menu. The example is still true; no change needed.

**Rewritten:**

> **120 — Should a box that saves itself count?**
> **Example:** On the Leave War, Saber (admin) types remarks on a bid he has placed, then picks 149. The app saves the remarks on 142 as the window closes.
> **A (recommended)** — no. Nothing is lost, so nothing is asked.
> **B** — yes, count it. The question would then come though there is nothing to discard.

---

## Card 121 — Today a tap outside a sheet loses what you typed

**True:** yes. Both pictures opened: the sheet with "Winter block" and 1–28 Jan 28, then the Leave War grid with the
sheet gone and no menu open. The README records the same on a desktop, and the Tracker's window on a phone only (not
tried on a desktop), so "on a phone" is the right limit.

**The recommendation — is narrowing the 4 Sep rule right?** Yes, A is right, for three reasons.
- The 4 Sep rule is about a menu, a palette or a picker: things with nothing in them to lose. A window with a name and
  dates typed is not that. He has already set the rule aside once for windows that hold work (D641, 7 Oct: the Inputs
  and SANS calendars' windows stay open on a click outside).
- A stray tap is the most accidental way of all to lose a form. If a deliberate pick of 149 asks, a slip of the thumb
  that asks nothing would be the odd one out; D3349's own choice was "wherever you go".
- It leaves fewer special cases: one rule, "two boxes about to be lost → one question".

**But the card does not say plainly what it changes. Three things are missing:**
- **D2176 (17 Nov 26).** For the OIL award editor he ruled the opposite, after first choosing "stays open": a click
  outside closes it and "its known that the change is discarded". A is the later, wider question and may well win, but
  by his own rule every clash is named: the card must say so and say whether the award editor is included. I could not
  check whether the build would count the award editor as a form; the host must settle that before the card goes.
  My recommendation: include it, so the app has one rule, and say so on the card.
- **What Discard does.** D3349 says "the press goes through". Here the press is on nothing: today the tap only closes
  the sheet and the menu does not open. Say that Discard closes the sheet as the tap does today, nothing more.
- **✕ and Escape.** The fold says a form's own ✕ and Escape "work as today", which is silently. After A, a stray tap
  outside asks and a stray tap on ✕ does not, while the Input window's ✕ does ask (D1622). That is three behaviours for
  one slip. Not for this card (one decision a card), but it is a real question for round two: should ✕ and Escape on
  any form with two boxes filled ask the same? My recommendation there: yes, Cancel alone never asking.

**Also:**
- The title is a statement of today, not the question.
- "sheet" is the code's word; the app and the other cards say "window".
- Where the question appears after a tap on empty space is not drawn (the other questions hang from the thing
  pressed). Say it is drawn for him before it is built (D1625).
- A third way exists and is already filed ([LW-WINDOWS-NONBLOCKING]): make these windows like the Inputs ones, so a tap
  outside does not close them at all. It is a larger job; A does not block it. Not for the card; for the host to know.
- B is a fair alternative: it is today's behaviour and his own 17 Nov answer.

**Rewritten:**

> **121 — Should a tap outside a half-filled window ask too?**
> **Example:** On his phone Saber (admin) fills "New leave war" (name Winter block, 1–28 Jan), then taps the squadron button. Today the window closes, its name and dates gone, nothing asked; the menu does not even open. The Tracker's Edit details does the same on a phone.
> *Pictures, captions:* Before the tap: name and dates filled. · After one tap on the squadron button: the window and its typing are gone.
> **A (recommended)** — with two boxes filled, the tap asks "Discard what you typed?" first. Keep typing leaves the window open; Discard closes it as today. This changes two rules of yours for half-filled windows only: 4 Sep (a popup closes on a tap outside) and 17 Nov (a click outside the OIL award editor drops its change). Menus and pickers still close on a tap outside. Drawn for you before it is built.
> **B** — leave it: a tap outside closes the window quietly, as today.

---

## The top of the page

- Add under the answer list: **"If you answer 116 B, skip 118, 120 and 121."**
- Answer-list lines to match the new titles: "117 … — A, one box"; "118 … — A, always ask"; "119 … — B, name the
  form"; "120 … — A, no"; "121 … — A, ask there too".
- The lede and the note about the pink marks are plain and true. "Six details" is fine.

## The "No answer needed" fold, line by line

1. **Wrong, rewrite.** "…the browser's own warning still comes." It does not come for a half-filled form (see the
   third point at the top). Proposed: *"A refresh or closing the tab cannot show the question: a half-filled form is
   lost there, as today."* ("The browser's Back" I could not check: leave it out unless the host has checked what Back
   does in the app.)
2. **Incomplete.** "Something you did not press — midnight, another admin's change — asks nothing." It does not say
   what happens to the form: kept open, or closed and lost. That is the part he would care about. I could not check
   it; the host should add the half that is true ("…asks nothing, and the form stays open" or "…and the form closes").
3. True (the Input window's own "Close it and lose them?" and "Discard and open" are in the code). After card 121 the
   ✕ and Escape half of this line becomes a real question for him: see card 121, round two.
4. True and plain.
5. True by the README (the app's rule for every question card); plain. "the card" → "the question".
6. True and plain; it is history he does not need, and could go to save a line. His call is not needed either way.
7. **To add, as a reading:** *"A box the app fills by itself (a new leave war's name, from its dates) is not counted."*
   The agent's reading, marked so, unless the host puts it in round two.

Nothing else in the fold is a question for him.

## Missing from the round

- Nothing that must be added to round one. Round two should gain two questions from this read: ✕ and Escape on a
  half-filled form (card 121), and the Input window's two different questions (card 116), beside the plan's own list.
- The cost of the whole rule is said once, on 116-A ("far more often"). That is enough.
- Cards 117, 118 and 120 have no picture. The approved shape allows none, and their examples are easy to see in the
  mind. A picture of the imported holiday list for 118 would help if one is cheap; not required.

## What I could not check

- Whether the OIL award editor, and each other window that closes on a tap outside, would be counted as a form by the
  build (card 121's reach).
- Whether two forms can be open at once after the rule is built, and which pairs (card 119's dropped sentence).
- What the browser's Back does in the app (fold line 1).
- What happens to an open form at midnight or at another admin's change (fold line 2).
- The Tracker's Edit details closing on a tap outside on a desktop (the README tried a phone only).
- Anything on his real iPhone; nothing was run.
