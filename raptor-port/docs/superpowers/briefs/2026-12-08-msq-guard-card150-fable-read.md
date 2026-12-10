# Card 150: does it make sense? (fresh Fable read, 8 Dec 26)

## Verdict

Withdraw card 150 as a question. It re-asks something he has already ruled, and its choice B invites him to undo his own rule for no stated reason. Tell him the outcome in one line on card 154 instead.

All facts about the app below are from reading the code. I did not press anything in the running app.

## The four questions

### 1. Is the "Today" line true?

Yes, with two small gaps.

- **Undo is pressable.** The picked-days panel does not grey out the page, so the top bar's Undo and Redo work with it open (`SelectSheet.tsx`, the panel is `modal={false}`).
- **Any applied Undo or Redo closes it.** Every Undo or Redo that goes through drops the Leave War's open selection, whatever the step was about (`undo-wire.ts` `postRestore` calls `bumpLwHistEpoch()`; `Matrix.tsx` line 655 then clears the selection). The step need not touch the picked days.
- **What he typed is gone.** That close does not run the panel's own "keep the words" step, which only its ✕, Escape and buttons run. In the example the days are empty, so there is nowhere to keep the words anyway. The AM pick is always lost.
- **Gap 1:** "any" is slightly too wide. An Undo that is refused, and an Undo of only a blue/red answer on Insights, do not close it.
- **Gap 2:** the card does not say why an Undo of something else closes the panel. This is the first thing a non-coder will wonder, and probably why he asked. The reason is a safety measure: an Undo can change the very days the panel is open on, so the app closes the panel on every Undo.

### 2. Is it already answered?

Yes. There is no open point of substance.

- His 5 Dec answer (D3364) lists "a Leave War window that would lose its words" as a form the question covers. The app already counts this panel that way: Remarks on empty days is one box and the Duration is a second (`SelectSheet.tsx` lines 440–455).
- His 7 Dec answer to card 137 (D3413, 137 A) says the question "also asks at an Undo or Redo that would close the form", and "where the form stays open nothing is asked". This panel closes at an Undo, so it asks.
- The builder's own brief says the same: "Recommended: it asks, as his rule's words cover it", and "Not on card 137, so said to him with a picture". That is something to tell him, not a choice. A later revision of the brief turned it into a question only because the card had been drawn with a B.
- Choice B is not a real alternative. It offers "make this one panel an exception to your rule" and gives no reason he would want that.

Two things are left, and neither needs a card:

- **The card's second line, "Selected days".** This is a reading. Those words appear nowhere on the panel, whose heading reads "Cinch 14–16 Dec · 3 days". It is a wording detail, buried inside choice A where he cannot answer it separately. Tell it as a small point he can object to.
- **Whether an unrelated Undo should close the panel at all.** This is a different and bigger design question, with a past fault behind today's behaviour. Card 150 does not ask it, and I would not raise it now. The case is rare, and his 137 A already says what happens while the panel does close.

### 3. Does the example make sense to someone who has never seen the code?

Mostly, but it is thin.

- The roles are in brackets and the steps are concrete. Good.
- It does not say why Saber (admin) presses Undo halfway through. It needs one clause, for example "he notices the leave he placed on 10 Dec was wrong".
- "When" does not say how often. The honest answer is rarely: he has to type a remark, pick AM, then press Undo before pressing a leave type.
- Insider words:
  - "as every other form does under your rule"
  - "your 5 Dec rule"
  - "The card's second line reads 'Selected days'; the panel's own heading is the names and dates, which can be too long for the card". This is a second decision hidden in choice A.
  - "(From reading the app's code; not pressed.)". Honest, but better as "not yet checked by pressing it".
- "The names table" is in the builder's brief only, not on the card.

### 4. Does the picture show what the words say?

Partly.

- It does show the card hanging from Undo, "Keep editing" lit, and the panel below with "Family trip" and AM.
- It does not show the 10 Dec leave the Undo would take back. The piece of grid in view runs 12 Nov to 7 Dec and shows only the count rows.
- "Selected days" on the card matches nothing visible on the panel.
- It shows the proposed behaviour only. There is no picture of today's.

## Recommendation: (a) withdraw

Take card 150 off the page and add one line to card 154 under "Follows your rule", keeping the same picture.

**Line for card 154:**

> The Leave War's panel for picked days: with a remark typed and AM or PM picked, pressing Undo or Redo asks first, the card from the Undo button. Today any Undo closes that panel, because an Undo can change the days it is open on, and what he typed goes with it. Keep editing means the Undo is not made. The card's second line reads "Selected days". Say if you would rather it named the person and dates.

**What to tell him in chat:**

> Card 150 should not have been a question. It follows your answer to card 137: Undo asks before it closes a form you have typed in, and this panel is one of those forms. So it will ask, and there is nothing to decide. I have moved it to card 154 as a line you can object to.

For the builder: the brief's hold on this case ("held until he answers 150") lifts once the line is on 154 and he has not objected. The coordinator's word on the two off-limits lines is still owed. That is the brief's own condition, not his to answer.

## Only if the coordinator insists on keeping it as a card

> **150. Leave War: Undo while the picked-days panel is half filled**
> **When:** rarely. An admin has dragged across some days, typed a remark and picked AM or PM, then presses Undo before choosing a leave type.
> **Example:** Saber (admin) drags across Cinch's (pilot) 14–16 Dec, types "Family trip" and picks AM. He then notices the leave he placed on 10 Dec was wrong and presses Undo.
> **Today:** the Undo is made, the panel closes and "Family trip" and AM are gone. Nothing is asked. (Not yet checked by pressing it.)
> **Decide:** should it ask "Discard what you typed?" first?
> **A (recommended):** yes, as on every other window since your answer to card 137.
> **B:** no, it closes without asking, as today.
