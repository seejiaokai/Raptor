# Cards 149, 151 and 152: do they make sense? (fresh Fable read, 8 Dec 26)

## Verdicts

| Card | Verdict | Why, in one line |
|---|---|---|
| 149 | **Withdraw** as a question; a line on card 154 with its pictures | Where the card hangs is already ruled; its choice B is not a real choice. |
| 151 | **Withdraw** as a question; a line on card 154 with its picture | It re-asks his round-two answers, as card 150 did; its own choice B says so. |
| 152 | **Keep, rewritten** | A real open choice, but B has no picture, one fact is loose and it carries insider words. |

Everything about today's app below is from reading the code and the pictures. I pressed nothing.

---

## Card 149: Redo, Undo on his iPhone, the board's Undo

**1. Is "Today" true?** Yes for the example, as read. An Undo or Redo that changes an open Users row closes the row, and the grey note "Bandit's row changed while it was open, so nothing was saved. Open it again." exists for exactly that (`ui/useraccess-model.ts`; the G1-4 brief says the same). It is true of the Users row only. The board's case on the same card is a different form (a holiday window), where "the row closes" does not describe it.

**2. Already settled?** Yes, all of it.
- That they ask: his round-two answer, "Discard what you typed?" also asks at an Undo or Redo that would close the form" (D3413, 137 A).
- Where the card stands: "the question is the app's card at the control pressed, on a phone as on a desktop" (D3364), and his 3 Nov rule, "A question raised by pressing a control appears right at that control, a small card hanging from it" (D1626).
- The builder's brief itself calls these "the three placements", to be "seen by him before the batch merges", with the recommendation "the same placement as the drawn Undo". That is a showing (his rule that anything new is drawn first), not a decision.
- Nothing is open. The only fact new to him is small: on his iPhone the card is nudged in from the screen's edge, because lined up with Undo it would run off the screen.

**3. The choices.** A is "build what you ruled". B is "one should stand somewhere else: say which", an invitation with no proposal behind it, and its bracket admits that not asking would undo his own answer. Not a real choice.

**4. Sense to an outsider.** Thin.
- "When" mixes "your" and "he" in one sentence and leans on "round two".
- The example is contrived: it does not say why Saber (admin) would press Redo after changing the row again.
- "The board's is rare: one case was found, taking back a new squadron while it is the one in view" is an insider's finding with no example.

**5. Pictures.** Picture 05 (Redo) and 06 (iPhone Undo) show what the words say: the card under the button pressed, "Bandit" on its second line, Keep editing lit. But the title and choice A name three placements and the card shows two. The board's Undo picture (07) exists and is clear, and is not on the card.

**Verdict: withdraw.** Line for card 154, under "Follows your rule, the card drawn the same way", with pictures 05, 06 and 07:

> Redo, Undo on your iPhone, and the Scheduler Board's own Undo: the same card as the desktop's Undo you saw in round two, hanging from the button pressed. On your iPhone it sits a little in from the screen's edge so it does not run off. The board's case is rare (taking back a new squadron while it is the one in view).

Tell him in chat: "Card 149 was not a question either. You already ruled that Undo and Redo ask, and that the card hangs from the button pressed, on a phone as on a desktop. The three pictures are on card 154 for your look."

For the builder: the hold "card 149's placements wait for his yes" becomes "shown on 154; built unless he objects".

---

## Card 151: the schedule's own Input pop-up

**1. Is "Today" true?** Yes, all three, as read in `ui/InputWindow.tsx`.
- Its ✕ closes at once (the pop-up's ✕ calls the plain close).
- A press on the grey round it closes at once.
- Escape asks only in the Inputs page's window; in the pop-up it closes at once. A code comment says so: "the schedule's pop-up closes on a tap outside it as well, and keeps that way". That comment is a builder's choice, not his rule.
- The Inputs page's window does ask "This input has unsaved changes. Close it and lose them?" at ✕ and Escape. True.

**2. Already settled?** Yes. This is the card-150 mistake again.
- "✕ and Escape ask on every window as a tap outside does, … Cancel never" (D3413, 140 A).
- "in the Input window one change is enough, at ✕ and at a pick alike (D1622's own question unchanged)" (D3413, 141 A). The pop-up is the Input window, opened from the schedule.
- "a tap outside a sheet that closes on it asks too" (D3364), and the Input window is first in that ruling's list of forms covered.
- His 3 Nov answer: "An input's window with anything typed and not saved asks before ✕ closes it, the same question Escape asks" (D1622). It names no page.
- The card's own B reads "This takes this window out of your round-two answer that ✕ and Escape ask on every window."

What is left is not his to decide, but two things he should be told:
- **A small reading:** a tap on the grey asks after one change too (141 A names "✕ and a pick"; 140 A treats a tap outside the same as ✕), and its card stands under the ✕. Say it as a line he can object to.
- **When it is built.** The card says "a job of its own, after this batch: until then the pop-up still closes without a word". The plan says the opposite: every part of this work reaches him together "so no build asks at a pick but not at a tab or a ✕", and the G1-6 brief files the pop-up "inside the merge boundary". This is the form used most days. If it ships later, the app will ask at "Add a person" and stay silent at the window he uses most. That order is the coordinator's call, not his, but the page must not tell him one thing while the plan says another. My recommendation: build it with the batch.

**3. The choices.** A is his own answer applied. B is "undo your rule for the commonest window", with no reason offered. Not a real choice. A also hides three separate things in one line: the scope, the timing, and the look.

**4. Sense to an outsider.** The When and the Example are good: most days, roles in brackets, concrete. The insider words are in A: "your round-two answer applied to this window", "a job of its own, after this batch", "today's look … the new dark look with the others".

**5. Pictures.** 09a and 09b show what the words say: the Inputs page's own question under the ✕, the same place after a press on the grey (ringed). There is no picture of today (it simply closes), which is fine in words.

**Verdict: withdraw.** Line for card 154, under "Follows your rule", with picture 09a:

> The Input window opened from Edit Schedule or the Scheduler Board: after one change, its ✕, Escape and a tap on the grey round it ask the same question the Inputs page's window asks, "This input has unsaved changes. Close it and lose them?", the card under the ✕. Today that pop-up closes without asking and the change is gone. Say if a tap on the grey should not ask.

Tell him in chat: "Card 151 was not a question. You already ruled that ✕ and Escape ask on every window, and that the Input window asks after one change. Today the pop-up on the schedule does not, so that is a gap to close, not a choice. It is on card 154 with its picture." Add one honest sentence on when it will be built, once the coordinator has settled it.

---

## Card 152: a form with no ✕

**1. Is "Today" true?** Mostly, as read.
- The Tracker's "Edit details" and "Edit poke-ball": no ✕. Escape closes each, and a press on the dark round each closes it, nothing asked (`tracker/components/Modals.jsx`, `tracker/app/core.js`). True.
- The OIL tracker's award editor: no ✕, and a click outside closes it with the change dropped (`leavewar/ui/OilTracker.tsx`, his rule of 17 Nov). True.
- **Loose:** the card says all three "close by Escape or a press outside". I found no Escape of the award editor's own. Escape there appears to close the whole OIL tracker, which has its own ✕ for the card to hang from. The G1-6 brief lists only "a press on no control" for the award editor. So for the award editor say "a press outside" only, unless someone presses Escape there and sees otherwise.

**2. Already settled?** No. This one is genuinely open.
- That these forms ask is settled (140 A; "Edit details" is named in D3364's list; the award editor in its Q-K).
- Where the card stands with no ✕ and no control pressed is not. His rule is "at the control pressed". The line "one raised by a key with no control hangs from the control that does the same thing" is the agent's reading of his 3 Nov rule, never his words, and it assumed a ✕ exists. Here the only button that does the same thing is Cancel.
- Exactly what is open: for Escape, or a press on empty page, at a form with no ✕, does the card stand at the form's top right corner or hang from Cancel?

**3. The choices.** Both are real.
- A is consistent with every other window. Its cost is real and visible: in picture 10 the card hides the Hours box he changed, and in 12b it hides most of the small award editor, while asking "Discard what you typed?". He can still press Keep editing to see it again.
- B covers nothing he changed, but the card would point at Cancel, the one button that never asks.
- The recommendation (A) is sound. But B is "Not drawn: drawn for you first if you choose it". His card shape is each choice with its own picture, and he cannot weigh "covers what you changed" against "points at Cancel" with one side missing. Draw B before he answers.

**4. Sense to an outsider.** Needs work.
- "Form" is used loosely for three different things.
- "your 3 Nov rule's reading (a question raised by a key hangs from the button that does the same thing)" is insider wording, and it reads as his rule when it is the agent's reading.
- The When does not say who does this or how often per form.
- The Example covers Escape in the Tracker only. The second picture is a different case (a click on empty page in the OIL tracker) that the words never set up.

**5. Pictures.** 10 matches the words: Escape at "ST-02 — details", the card at the top right, Hours hidden, Crew showing "UP/UW". 12b matches its caption: the ringed click on empty page, the card across the award editor. Two faults:
- B has no picture.
- In the page's source the first picture's description is written with quote marks inside quote marks (`alt="A at "Edit details"."`), which breaks that tag. The caption still shows; the fix is to drop the inner quotes.
- 12b carries "OIL tracker" as the card's second line, a name the award editor does not show on screen. That is already told on card 154's names list; fine.

**Verdict: keep, rewritten.** Draw B first, then:

> **152. A window with no ✕: where should the question stand?**
>
> **When:** now and then. An admin is changing an event's details in the Tracker, or an OIL award in the OIL tracker, and leaves without saving. These three small windows have no ✕: the Tracker's "Edit details" and "Edit poke-ball", and the OIL tracker's award editor.
>
> **Example:** In the Tracker Saber (admin) opens "Edit details" for ST-02, changes Hours and Crew, then presses Escape instead of Save.
>
> **Today:** the window closes and both changes are gone. Nothing is asked. (Read from the code, not pressed.)
>
> **What you already ruled:** it will ask "Discard what you typed?". On every other window the card hangs from the ✕. These have none.
>
> **Decide:** where the card stands.
>
> **A (recommended):** at the window's top right corner, where a ✕ would be, the same place as on every other window. It covers some of the boxes he changed until he answers. [picture: A at "Edit details"; picture: A at the award editor]
>
> **B:** hanging from the window's Cancel button. It covers nothing he changed, but it points at the one button that never asks. [picture: B at "Edit details"]

Sayable back: "Three small windows have no ✕. When they ask Discard, does the card go top right like everywhere else, or hang from Cancel? Recommended top right."

---

## Two things for the coordinator, not for him

1. **Card 151's timing line contradicts the plan** (above). Settle it before the page is republished, and tell him plainly which it is.
2. **Card 154 grows by two lines and three pictures** (149's and 151's). Its "Follows your rule" list is already long; keep each new line to what he sees, as worded above.
