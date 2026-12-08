# Fresh Fable read — cards 145, 146, 147, 148 (round three, "Discard what you typed?")

Read, not pressed: the page's four sections, all seven pictures they use, the full rows D3413, D3364, D3349, D3365, D1626, D2592, D2821, round two's page as put to him, both drawing READMEs, the G1-3 brief, and the code (`src/ui/logout.ts`, `src/ui/DiscardCard.tsx`, `src/state/guard.ts`, `src/state/pick.ts`, `src/state/store.ts`, `src/ui/Drawer.tsx`, `src/ui/guard.ts`). Nothing in the repo was changed.

## Summary

| Card | Verdict |
|---|---|
| 145 | **Withdraw as a question.** Already ruled twice over; it is a showing. Move to 154, with its pictures. |
| 146 | **Withdraw as a question, move to 154** (my call; a short rewrite is given if you would rather keep it). Not squarely ruled, but choice A is not one he would want. |
| 147 | **Withdraw as a question.** Same as 145. Move to 154, with its pictures. |
| 148 | **Keep, with a rewrite.** A real open question, but framed the wrong way round: it hides that the recommended answer changes his 24 Nov Logout ruling, and it leaves out the common case. |

So of my four, one real decision is left for him (148).

---

## Card 145 — the other ways to change squadron or view

1. **"Today" line: true, from the code.** The ☰ menu's squadron row, its "Switch to the member view" line, the name badge and "Edit on 142 →" are each marked as a press whose card is not drawn yet and close a form quietly (`state/pick.ts` l.96–98, `state/store.ts` l.954, `state/guard.ts` l.24–27); only the top bar's squadron menu (`from: 'bar'`) asks. One gap: it gives no "how often".
2. **Already settled — it re-asks.**
   - Whether these presses ask: D3349, "by a pick of another squadron, the switch to or from the member view, a page change within one squadron, a bell line, an Undo or a Redo — one question comes first".
   - Where the card stands: D3364, "the question is the app's card at the control pressed, on a phone as on a desktop"; D1626, "a small card hanging from it, because the hand is already there".
   - The menu open under it: round one's drawing, approved; D3413, "where 149 is the menu's last row the card hangs from the menu's foot".
   - All that is owed is D1626's "Each place … is drawn for him before it changes". That is a showing, not a question.
3. **Choices.** B is not a choice: "say which should stand somewhere else" is only an invitation to object, and the card's own bracket admits that not asking would break his rule.
4. **Sense.** "(built, not live)", "the lit bell", "the name badge", "Edit on 142 →" all need a few plain words. Worse: the same four presses (name badge, member-view line, lit bell, "Edit on 142 →") are asked about here in choice A **and** listed on 154 as "no answer needed". One thing is in two places with two statuses.
5. **Pictures.** Both match their captions. But the card names six presses and shows two; the other four are drawn (the placements folder: `02-menu-switch-line-phone`, `03-name-badge-desktop`, `04b-lit-bell-*`, `06-edit-on-142-*`) and are on neither 145 nor 154. He is asked to pass "as drawn" what he is not shown. The second picture (a bell line) is not the example's press, and its line names Hunter and Kestrel with no roles.

**Verdict: withdraw.** Tell him: *"145 is not a question. Your 5 Dec rule already makes these presses ask, and your round-one answer puts the card at what you pressed. These are only the pictures, shown before anything is built: say if one looks wrong."* It belongs on 154, under "Follows your rule, the card drawn the same way", merged with the bullet already there, **with all six pictures**.

---

## Card 147 — changing page

1. **"Today" line: true, from the code.** A page change passes the closing quietly under the "not drawn yet" mark (`state/store.ts` l.306). "Most days" for how often is a guess; nothing I read supports it.
2. **Already settled — it re-asks.** D3349 names it in words: "a page change within one squadron". Place: D3364 and D1626, as above.
3. **Choices.** B is again only "say where else", with the same admission in brackets.
4. **Sense.** Clear enough. "When" says a scheduler, the example an admin: harmless.
5. **Pictures.** Both match. The phone picture does show the card over Quals, Logic, Leave War and Tracker, as the words say. That covering is already a line on 154's small points.

**Verdict: withdraw.** Tell him: *"147 is not a question either. Your 5 Dec rule names a page change. Here is the card as it will stand, under the page name pressed; on your iPhone it covers the four page names below until you answer. Say if it looks wrong."* It belongs on 154, same heading, with both pictures.

---

## Card 146 — Keep editing when the form is on a part of Admin he has left

1. **"Today" line: half true, and mislabelled.** What it describes is the unreleased build, not today. In the live app today no question comes at all: 149 opens and the half-typed person is gone. For the build it is right: Keep editing brings a form back "by scrolling only … a form scrolling cannot reach is left where it is" (`ui/DiscardCard.tsx`, its head note and `bringIntoView`). I did not read Admin's own code to confirm the form is kept across its sections; the drawing README says it was read off the screen on both sizes.
2. **Not squarely settled.** D3413, 142 A: "Keep editing scrolls the form back into view only when it is out of view, the cursor in its box, on his iPhone the keyboard up". He was shown one case, a form scrolled off a phone screen. A form on another part of Admin was not shown. But the People & accounts page already states his rule as "Keep editing brings an unseen form back into view", and that is plainly its purpose. What is open is only whether the app may change what Admin shows to do it.
3. **Choices.** A is not one he would want: he presses "Keep editing" and is left where he cannot edit, the form out of sight. B is sound.
4. **Sense.** "Section", "the build so far", "widens your round-two answer", "scrolling cannot reach it" are the builder's words. The picture for A is headed "as ruled (A)", which tells him A is his ruling; it is the builder's narrow reading of it.
5. **Pictures.** They match the words. Only the desktop is shown, though B's words describe the phone too (phone pictures exist: `08B-keep-editing-users-shown-phone`).

**Verdict: withdraw as a question; put it on 154** under a new heading beside the existing "Narrower than your round-two answer": *"Wider than your round-two answer: if the form you kept is on another part of Admin (you typed 'Add a person' on Users, then opened Squadrons), Keep editing shows Users again with the cursor back in your box, instead of leaving the form out of sight. Rare. Say if you would rather it stayed where you are."* With picture 08B, re-captioned without "caret" or "(B)".

If you would rather keep it as a card, this is the rewrite:

> **146 — Keep editing, when the form is on another part of Admin**
> **When:** rare. An admin starts a form on one part of Admin, opens another part, then picks the other squadron.
> **Example:** Saber (admin) half types "Add a person" on Admin → Users, opens Squadrons, then picks 149. The question names "Add a person". He presses Keep editing.
> **Today:** no question comes; 149 opens and the half-typed person is gone. As built so far (not live), Keep editing leaves him on Squadrons, the form kept but out of sight.
> **Decide:** should Keep editing take him back to the form?
> **A** — no. He stays on Squadrons and goes back to Users himself.
> **B (recommended)** — yes. Users is shown again, the cursor in the box he was typing in. Keep editing then always puts him back in the form he kept.
> *Say back:* "Keep editing with the form on another part of Admin. A: stay put. B: take me back to it."

---

## Card 148 — Logout with an input changed and another form half typed

1. **"Today" line: true, from the code**, with one thing unsaid. Live today Logout asks nothing about either. In the build, Logout's card leaves the Input window out on purpose (`logout.ts`, `skip: ['inputedit', 'inputdlg']`), so the card names only "Add a holiday" and the input's changes go unasked. Unsaid: his 24 Nov answer already ruled that Logout asks about an open window, and that is still not built.
2. **Not settled — a real question. But two of his rulings pull apart and the card names only one side.**
   - D2592 (24 Nov, his): Logout "asks the open window's own question first ('Close it and lose them?', D1622), then the Tracker's unsaved-edits question, one at a time and never one over the other".
   - D3413 narrowed that only for "a form with no question of its own".
   - Read literally, those two give choice **B** (two questions, one after the other).
   - Against B the card cites "one press asks once, which round two told you". That was a line under round two's "No answer needed", not an answer of his. Round two's card 141 even told him "your Logout rule of 24 Nov already asks its question there".
   - So the recommended A **changes his 24 Nov ruling**, and the card does not say so. By his own rule on clashes, both rulings are to be named.
3. **Choices: both real. A is sound, but the card decides too little.**
   - It asks only about the rare pair of forms. The everyday case is the Input window alone, changed, at Logout, and the card never says which question that gets.
   - At a squadron pick the build already names a changed Input window on the one card, at one change (`ui/guard.ts`, the Input window's row, `form: { at: 1 }`).
   - The G1-3 brief's recommendation was the window's own question when it is the only form and the one card when another form is open too. That gives the same window two different questions at the same button, depending on what else is open.
   - My view: A should be "always the one card at Logout, the input named on it", alone or not. Its own question stays at its ✕. That differs from the brief; your call.
4. **Sense.**
   - "On your iPhone … Logout cannot be pressed with it open" is true of today, but his 24 Nov ruling says "on a phone Logout can be reached with a window open". Unqualified, the card reads as if that were dropped. It needs "not built yet".
   - "An input changed", "another form", "In the build so far", "Add a holiday · New input, Dec 15" need plain words.
5. **Picture.** It shows A as worded: one card from Logout, second line "Add a holiday · New input, Dec 15". The crop cuts the Input window almost out (only its ✕ shows), so he cannot see the second form the card names. B has no picture; round two's picture of "Close it and lose them?" (`2026-12-07-g1-round2/07a-real-closeit-desktop-crop.png`) would serve.

**Verdict: keep, rewritten:**

> **148 — Logout with a new input half filled: which question?**
> **When:** now and then. Someone presses Logout with the Input window still open and changed. On a desktop for now: on your iPhone the window covers the menu, and reaching Logout there (your 24 Nov answer) is not built yet.
> **Example:** On the Inputs page Saber (admin) has a new input open for 15 Dec with a remark typed. He presses Logout. Rarer: "Add a holiday" is half typed beside it as well.
> **Today:** he is signed out at once. What he typed is gone and nothing is said.
> **Decide:** which question Logout asks about the open input.
> **A (recommended)** — the one question "Discard what you typed?", the input named under it ("New input, Dec 15") with any other half-typed form beside it. One press, one question, as when he picks another squadron. This changes your 24 Nov answer, which put the Input window's own question first.
> **B** — as you answered on 24 Nov: the Input window's own "Close it and lose them?" first, then "Discard what you typed?" for any other form. Two questions at one press when both are open.
> Either way Keep editing keeps him signed in, and the Tracker's question about unsaved chart changes comes last.
> *Say back:* "Logout with an input open. A: one Discard question naming it. B: its own question first, as on 24 Nov."

Pictures: the present one for A, cut wider so the Input window shows; round two's "Close it and lose them?" picture for B.

---

## Three things outside my four, seen on the way

- **154 misses three readings the D3413 and D3364 rows mark "open, not asked":** Keep editing closes the menu the card was asked from; where the row pressed has gone, the card hangs from the nearest control still on screen; at Logout an unchanged Input window is closed without a question. Also: a search or filter box never counts as a form. If 154 is where unasked readings go, these belong there.
- **Card 149 has the same shape as 145 and 147** ("is the card right where drawn?", with the same bracket). The other reader will likely say the same.
- **The page's top list** needs 145, 146 and 147 taken off "To answer now" if they move, as was done for 150.
