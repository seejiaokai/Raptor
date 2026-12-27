# G1-0 — a fresh Fable's read of the drawn card's look and words (D2441) — 5 Dec 26

Reader: a fresh, blind Fable helper. Read only; no file changed but this one. Nothing here was run in the app: every
finding is from the pictures, `measures.json`, the README, the rulings and the code named below.

## What was and was not looked at

| Thing | Looked at |
|---|---|
| README, `measures.json` | whole |
| `02-wordsA-desktop-crop`, `02-wordsA-desktop` (full), `03-wordsB-desktop-crop` | opened |
| `02-wordsA-phone-crop`, `03-wordsB-phone-crop` | opened |
| `04b-outofsight-wordsA-phone` (full), `04c-outofsight-wordsB-phone` (full), `04c-…-crop` | opened; `04b-…-crop` compared by file hash only (the same file as 04c's crop) |
| `01-today-phone` (full), `01b-today-after-press-phone` (full), `01b-today-after-press-desktop-crop` | opened |
| `05-keeptyping-phone` (full), `05-keeptyping-desktop-crop` | opened |
| `04x1-newleavewar-half-filled-phone-crop`, `04x2-newleavewar-after-press-phone`, `04y1-tracker-editdetails-half-filled-phone` | opened |
| NOT opened: `01-today-desktop` (both), `01-today-phone-crop`, `01b` desktop full and phone crop, `02`/`03` phone full, `03` desktop full, `04a`, `04x1` desktop (both) and phone full, `04x2` desktop, `04y2`, `05` desktop full and phone crop | nothing is claimed about them |
| The screen-design rulings page | whole |
| The design guide §1, §1b, §2, §4, §8; §9 searched for "card", "question", "popup" (lessons 77, 32, 47 read) | read |
| The plan §16 (16.1, 16.2, 16.3's G1-0) | read |
| D3349's full row | read |
| `Look only: [MSQ-PICK-GUARD]` rows | searched: none exist |
| Rows on question cards (D3225, D3286, D3287, D3288, D3292, D3314) | first 600 characters of each |
| `src/ui/AskCard.tsx`, the card's stylesheet (`ui/scheduler/27-ask-card.css`), the input window's own questions' words | read |
| The running app, his real iPhone, 125% scaling, the keyboard, a screen reader | not looked at |

## Findings

Weights: **1** it misleads or hides how to recover · **2** inconsistent or cluttered · **3** polish.

### Words

**W1 (weight 1) — Words B break as a sentence for most of the forms they would name.**
Seen: `03-wordsB-*` reads well only because "Add a person" happens to be a phrase that fits after "in". The other forms'
headings on screen are not: the Tracker's window is headed "ST-02 — details" (`04y1`), not "Edit details" as the brief
and README call it; the Input window's title is "New input" or the person and date ("Ranger · Mon 9 Mar" — read in
`InputWindow.tsx`); a Users row is headed by a callsign; the Leave War sheet prints "NEW LEAVE WAR" in capitals (`04x1`).
Dropped into B they give "Discard what you typed in ST-02 — details?" (a dash inside a question, guide §1b test 2),
"…in Bandit?" (reads as typing inside a person), "…in New input?", "…in Ranger · Mon 9 Mar?". None is a sentence a
person would say (§1b test 1).
Why it matters: a member reading in a hurry stumbles on exactly the card that asks him whether to throw work away.
Proposed change: do not put the form's name inside his sentence. Keep his question whole and put the name on the card's
own second line, which the app's card already has (the lighter grey line under a question — `.askcard-sub`). A label
line needs no grammar, so any heading fits:

> **Discard what you typed?**
> Add a person
> [ Discard ] [ Keep typing ]

Reason: his three ruled wordings stay exactly as ruled (B changes his question; this does not); the form is still named
where it may be out of sight (the plan's reason for B); and it reads the same for every form.

**W2 (weight 1) — "…in 2 forms?" gives a count where it could name the things.**
He has ruled twice against a count standing in for the things themselves (the bell line that must say every change "in
words, never a count"; the whole-app look for "every place that gives a count where it could say the things themselves").
"2 forms" also tells him nothing he can act on: which two? And "form" is a builder's word: no screen calls anything a
form (§1b test 5, test 10).
Proposed change: with two counted forms, the second line names both, joined by the app's middle dot (allowed between
facts that are not sentences, §1b test 2):

> **Discard what you typed?**
> Add a person · SANS settings

Three or more: the same, wrapping to a second line (the card grows downward; its buttons do not move sideways). No
count, no word "form".

**W3 (weight 2) — the name each form is given on that line, proposed.** One short name per form, in sentence case
whatever capitals the heading wears, a person or thing named after a colon where the form is one of many alike:

| Form (the plan's Q-A list) | Line proposed | Note |
|---|---|---|
| "Add a person" | Add a person | as its heading |
| "+ New squadron" | New squadron | no "+": that is the button, not the form |
| A Users row | Users: Bandit | the callsign alone would not say what it is |
| Give access | Give access: Bandit | |
| A place's row | Place: Home base | the place's own name |
| The Input window | New input — or, for one being changed, its own title as shown ("Ranger · Mon 9 Mar") | |
| The SANS calendar's settings | SANS settings | its heading (read in the code, not seen on screen) |
| The Inputs calendar's settings | the heading that window shows | **not checked by me: back to the builder** |
| A holiday form | the heading that form shows | **not checked: back to the builder** |
| The Tracker's details window | ST-02 details | its heading without the dash; the brief's "Edit details" is not what the screen says |
| A Leave War sheet | New leave war (each sheet by its own heading) | |

Each name must be read off the running app by the builder before it is built; where I could not see the heading I have
said so rather than guess.

**W4 (weight 2, a note for him — his words are left as ruled) — "typed" and "Keep typing" where nothing was typed.**
Under the plan's readings a box counts when it holds a pick or a tick, and a sheet read in counts by itself (Q-B, Q-B2).
A man who picked two dates in "New leave war", or read in the year's holiday sheet, is asked "Discard what you typed?"
and offered "Keep typing". He typed nothing. Also, the app's nearest relative already says this answer another way: the
input window's questions answer "Keep editing" (with "Discard and close", "Discard and open"). The guide asks one name
for one thing and a family worded alike (§1, §1b test 9). Not a change I make: if he wants one family, the smallest step
is "Keep editing" in place of "Keep typing"; "Discard what you typed?" still reads acceptably for picks. His to take or
leave.

**W5 (weight 3) — the name line repeats the screen when the form is in plain view.** On the desktop pictures "ADD A
PERSON" stands 400px to the right of the card; the line then says what the screen shows (§1's delete test 1). I still
propose it on every card: one card that reads the same everywhere, and on his phone the card itself covers the heading
(`03-wordsB-phone-crop`). The other way — the line only when the form's heading is out of view or under the card — is
named below for him.

**Delete candidates on the card:** none. The card carries one question and two buttons; no hint, no small print.

### Look

**L1 — the card matches the app's own question cards.** Checked against `AskCard.tsx` and its stylesheet, by the
measures: surface, edge, radius 12, shadow, 12 padding, question 12.5px bold, buttons 36 tall on a desktop and 44 on a
phone, right-aligned, the safe answer last, filled and holding the keys, the danger one before it; 9px gap; left edge on
the control's left edge; pointer at the control's middle. No finding. Discard on the left in the danger look and Keep
typing filled on the right is the same order as "Delete · Keep" and "Take me out · Stay in".

**L2 (weight 2) — the card's top sits exactly on the squadron menu's foot.** Seen: `02-wordsA-desktop-crop`,
`02-wordsA-phone-crop`. The 149 row is the menu's last row, its foot a few pixels above the menu's own rounded foot, so
a card 9px under the row lands astride the menu's bottom edge: the menu's corners show either side of the card's top and
the pointer cuts through the menu's border. It reads as two panels colliding, not one hanging from the other.
Proposed change: where the pressed row is the menu's last, measure the 9px from the menu panel's foot, the pointer still
at the row's middle; a middle row (three or more schedules) keeps today's rule and simply covers the rows under it.
Draw both before building: the mock-up only shows the last-row case.

**L3 (weight 3) — on the desktop the card is wider than the menu it hangs from and ends on the Admin column's edge.**
Seen: `02-wordsA-desktop-crop`: the menu is 258 wide, the card 300 (the app's one card width), so it juts 42px past the
menu and its right edge (325) meets the "Users" card's left edge (about 324). The README says "just short"; by the
measures it is touching or a pixel over. Considered and left: 300 is every question card's width and should not change
for one place; but it wants a look at his PC's real 125% (the README defers that to K12), where the neighbour may sit
elsewhere.

**L4 (weight 3) — on the phone the card is 300 of a 384-wide menu row, left-aligned, 93px of nothing to its right.**
Seen: `02-wordsA-phone-crop`. The guide's layout rule is "full width or a sensible fraction, never what is left over".
It is the built cards' own behaviour on a phone, so considered and left; named because it is the first card to hang from
a full-width row, where the leftover shows most.

**L5 (weight 1) — Keep typing in the out-of-sight case is not drawn, and "back where he was" may be off the screen.**
Seen: `04b`, `04c` show the card over a list with the form scrolled away; `05` shows Keep typing only with the form in
view. The README says the caret goes back to the box it was in. If that box is above the screen, a caret returned
without scrolling leaves him on a list with the menu closed and nothing to show his words survived; scrolling him back
is a jump he did not ask for; and on his iPhone the keyboard will rise (README), which may scroll the page anyway.
Proposed change: decide and draw it. My recommendation: Keep typing brings the form into view only when it is out of
view, as Undo does for its change (the top-bar ruling: leave the screen where it is when the thing is in view, move to
it only when it is not), the caret back in its box. One more picture on his phone, with the keyboard up.

**L6 (weight 2) — reach and cover on his phone.** The card stands in the top third (166–263 of 874). That is where his
thumb already is, having just tapped 149, so lesson 77 is met. It covers the form's heading and field labels; "Bandit"
and "BK" stay visible just under it (`02-wordsA-phone-crop`), which is the evidence he needs. No change proposed beyond
W1's name line, which answers the README's own worry that words B name a form the card hides.

**L7 — his rulings, checked:** no glow on the card (a dark shadow is depth); the cyan ring on Keep typing is the app's
focus ring; Escape and a press off the card are Keep typing, as every card; button sizes unchanged; a dangerous question
starts the keys on the safe answer. One build note, already in the README and worth keeping in front of the builder: the
card must live inside the menu's own wrapper and above its layer, or the menu shuts under it.

### What the pictures would make him believe that is not so

**P1 (weight 1) — the two out-of-sight crops are broken.** `04b-outofsight-wordsA-phone-crop.png` and
`04c-outofsight-wordsB-phone-crop.png` are the same file, byte for byte, and show four rows of the people list with no
card at all. Anyone shown the "-crop first" would see nothing of the question. Proposed change: re-cut both to the top
bar, the menu and the card (the full pictures are right), and check each crop by eye before the page is made.

**P2 (weight 1) — the magenta marks read as part of the design.** The card's magenta outline and "New" tag sit a few
pixels off its real edge and cover its top-right corner; the magenta is close to Discard's own pink-red. In `05` the
magenta box round Initials looks like a focus ring. He could take the card to have a pink border, or Initials to be
ringed pink after Keep typing. Proposed change: one line under every such picture, "The pink outline and 'New' are my
marks, not part of the app", or draw the mark as a callout beside the card, off its edge.

**P3 (weight 2) — on the phone the form looks greyed, as if already discarded.** In `02`/`03` phone the whole page under
the open menu is dimmed (the menu's own dimming, real: `01-today-phone` shows it before any card), so "Bandit" and "BK"
read as disabled just as the card asks about discarding them. Say so in the caption: the dimming is today's menu, not
the card's doing.

**P4 (weight 2) — `05` on the phone hides what Keep typing costs there.** It shows a calm page with an outline. On his
iPhone the caret going back into Initials raises the keyboard over the lower half of the screen (the README says so; the
picture does not). The caption must say it, or the picture be taken with the keyboard up.

**P5 (weight 2) — "today" is a refusal he may take for the live app, or for the thing being replaced.** `01b` shows
"Blocked: add or cancel the new person, then pick 149." The README explains this build sits before the step that makes
the pick close the form quietly, so the silent loss his ruling stops is on no build. On his page the before-picture needs
that in plain words, or he will compare the card with a refusal and ask why the refusal is going.

**P6 (weight 3) — what the pictures show that the README does not say.** (a) The Tracker window's heading is
"ST-02 — details"; the README, brief and plan call it "Edit details". (b) In `01b-…-phone` the squadron button in the
top bar has lost its raised plate compared with `01-today-phone` (menu closed against menu open, presumably; worth one
look by the builder). (c) In the card pictures 142 still wears its tick while 149 is raised: correct (nothing is picked
until Discard), and worth a caption so he does not read 149 as already chosen. (d) The README's table says the card ends
"just short" of the Admin column; by its own measures it meets it (L3).

**P7 (weight 2) — only one of the six ways of leaving is drawn.** The README lists what is not drawn (a bell line, the ☰
menu, a page change, Undo and Redo). For his page this matters more than a footnote: at Undo the card would hang from a
small arrow at the top right, at a page change from a page name, on a phone from a row inside ☰. He is ruling on the
card's place from the one case where it sits most comfortably. Say so at the top of the page, and draw at least the Undo
case on his phone before the build of that door.

## Recommended wording

**Neither A nor B as drawn: A's question, with the form named on the card's second line** (W1–W3).

- Question, his words unchanged: **Discard what you typed?**
- Second line, lighter grey, the form's name: **Add a person** — two forms: **Add a person · SANS settings**
- Buttons, his words unchanged: **Discard** · **Keep typing**

Why: it keeps every word he ruled; it names the form when it is out of sight or under the card, which is what B was
for; it never bends a heading into a sentence it does not fit; and it never counts where it can name. Cost: one more
line, about 18px of height, and on a desktop with the form in view the line repeats the screen (W5).
If he wants strictly one of the two drawn: **A**. B's sentence fails for most forms, and "…in 2 forms?" should not be
built in any case.

The proposed second line is new wording and has had no cold read; it is a label, which the guide lets pass on the
say-it-aloud test alone.

## For him to decide (not wording)

1. **The name line: always, or only when the form's heading is out of view or under the card?** Recommended: always —
   one card everywhere.
2. **Keep typing with the form scrolled out of sight: bring the form back into view, or leave the screen where it is?**
   Recommended: bring it into view, caret in its box (L5). Needs its picture.
3. **Where the card hangs when 149 is the menu's last row:** from the menu's foot (recommended, L2) or astride it as
   drawn.
4. **Menu kept open under the card, or closed with the card hanging from the squadron button?** The README names the
   second and does not draw it. As drawn is right by lesson 77 (the hand is on the row); he should see that it was a
   choice.
5. **A tap outside a sheet that closes it with two boxes filled** (`04x`, `04y`; the plan's Q-K): already put to him by
   the plan; the pictures support asking. Nothing to add.

## Considered and left

- The card's width on both sizes (L3, L4): the app's one card size.
- Discard and Keep typing standing 8px apart: every card's spacing; the keys start on the safe one and a press off the
  card is the safe one.
- No "Undo" in place of the question: typed words in a closed form cannot be brought back by Undo, so a question is
  right by the guide (§1, "ask only where it cannot be undone").
- Screen-reader words: no new ones, by his ruling.
