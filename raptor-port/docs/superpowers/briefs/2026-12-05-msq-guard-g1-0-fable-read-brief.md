# G1-0 — a fresh Fable read of the drawn card's look and words (his D2441), brief — chat A294, 5 Dec 26

You are a fresh, blind reader. You did not draw this card and have seen no other reader's report. Read only; change no
file except your report. Write your WHOLE report to
`raptor-port/docs/superpowers/briefs/2026-12-05-msq-guard-g1-0-fable-read.md` (the host reads that file; nothing is
retyped) and end your reply with one line saying it is written.

## What is being read

A question card, not yet built, drawn on the real app (a mock-up, D1625) for his ruling D3349: when an open form with two
or more boxes filled or changed would be lost — a pick of another squadron, the switch to or from the member view, a page
change within one squadron, a bell line, an Undo or a Redo — one question comes first, **"Discard what you typed?"**, with
**Discard** and **Keep typing**. Those three are HIS words: leave them as he ruled them (D2441's reading: "a wording he
has ruled is left as he ruled it"); you may say plainly if you see a real problem with them, as a note for him.

The drawing's folder: `raptor-port/docs/mock/2026-12-05-g1-discard-card/` — read its `README.md` first, then open the
pictures yourself (the `-crop` ones first; the full ones where you need the page around it). `measures.json` holds the
measures. Pictures 02 and 03 are the two wordings at a pick, desktop and his iPhone (402 x 874); 04b and 04c the same with
the form scrolled out of sight on the phone; 05 the result of Keep typing; 01/01b today's app; 04x and 04y a silent loss
the drawing found (a tap outside "New leave war" or the Tracker's "Edit details" closes it, its typing gone).

The two wordings put to him (the plan's Q-D):
- **A** — his words alone: "Discard what you typed?"
- **B** — the form named: "Discard what you typed in Add a person?", and with two forms counted "…in 2 forms?" (new words,
  drafted by Opus — yours to adjust).

## What to read for

1. **The words (D2441 — you adjust them):** B's added words, and "…in 2 forms?". Clear to a squadron member reading it
   in a hurry on a phone? Does naming the form by its on-screen heading read well for every form it might name (the
   plan's Q-A list: the Input window, a Users row, Give access, "Add a person", "+ New squadron", a place's row, the SANS
   and Inputs calendar settings, a holiday form, the Tracker's "Edit details", a Leave War sheet)? Propose exact text
   where you would change it, each with its reason. Say which wording, A or B, you would recommend to him, and why.
2. **The look:** does the card match the app's own question cards (the input window's "Close it and lose them?" —
   `raptor-port/src/ui/AskCard.tsx` and its uses)? Its place (hanging from the pressed 149 row, the squadron menu kept
   open under it), size, buttons (Discard the danger look on the left, Keep typing filled on the right with the keys on
   it), on the desktop and on his iPhone. Anything that would look wrong, be hard to reach with a thumb, cover what the
   person needs to see (the README notes that on the phone, words B name a form the card itself hides), or break one of
   his design rulings.
3. **What the pictures would make him believe that is not so,** or anything a picture shows that the README does not say.

## Read first, by section (open them; never from memory)

- `.claude/rules/decisions/design.md` (the screen-design rulings — whole).
- `raptor-port/docs/design-practices.md` §1 Words on screen, §1b How the app speaks, §2 Keyboard and focus, §4 Colour and
  emphasis, §8 How a look is reported, §9 His design lessons (search it for "card", "question", "popup").
- The plan's section on this step: `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §16 (its
  16.1 readings and 16.3's G1-0) — for what the card is for; not for re-planning it.
- D3349's full row: `grep -h '^| D3349 |' .claude/decisions-full/*.md` (shell grep; the Grep tool hides long rows).
- Searched, for a ruling on a card's look: `grep -h 'Look only: \[MSQ-PICK-GUARD\]' .claude/decisions-full/*.md`, and
  `grep -h -i 'askcard\|question card' .claude/decisions-full/design.md | cut -c1-600`.

## The report's shape

For each finding: what you saw (picture name), why it matters to the person using it, the exact change you propose.
Then: your recommended wording (A or B, with any adjusted text), and a short list of anything for him to decide that is
not a wording. Plain words; no ruling numbers needed in your proposed on-screen text, of course.
