Reader: Fable 5.2 (claude-fable-5-2), a fresh helper, blind. Read only; nothing in Raptor-s238 changed.

# Round 3 read of the Admin → Users questions page (cards 84, 80, 78, 77, 82, 83)

Read: `page-cards.json`, `CARDS-fable-sense.md`, `c84.txt`, `c80a.txt`, `c83.txt`, `c80.txt`, `c78.txt`, `c82.txt`,
`k-count-probe.txt`, the layout part of `page-build.mjs`, the People & accounts page's Admin → Users lines, and the full
rows of D3081, D3100, D3101, D3128, D3163.
Pictures opened — all 14 the page names: `c84-asbuilt-p`, `c84-a-p`, `c84-a-d`, `c80-squadrons-d`, `c80-asbuilt-p`,
`c80-a-squadrons-d`, `c80-a-users-p`, `c78-undo-d`, `c78-refused-d`, `c82-asbuilt-d`, `c82-other-d`, `c83-pc`,
`c83-phone`, `c83-heron`. Every one shows what its caption says, bar the small caption points below.
Not checked: the app's code; the rendered `page.html` (dated before round 3); pictures in the folder the page does not
name.

## The short answer
The round did what the last read asked. No card states a wrong fact about a picture. One sentence is wrong against the
rulings and the build (card 80's closing line, for choice B). The rest are small wording fixes. Seven fixes in all, none
reopening a withdrawn choice.

## Heading, sub, top — FIX (two lines)
- `sub` says four questions "were not really yours to decide". Only three were (75, 79, 81); 76 was merged. The
  withdrawn list itself says so.
  **`sub`** → "Round 3, 3 Dec 26. A fresh read of the last round found three questions that were mine to decide, and
  one that belongs inside two others — all four are listed under the questions, with what I will do. **84** is your
  idea, drawn. **80** is asked again, more simply. **77, 78, 82, 83** are tidied. Tap a picture to see all of it.
  Reply with the numbers and your choice, e.g. “84 A, 80 A”, or “all as recommended”."
- `top` names only 142's numbers. 149 differs too: "149 · 9 people" on card 84, "149 · 10 people" in card 80's phone
  picture and on Squadrons in cards 80 and 82. On a page whose first card is about 149's count, he will see it.
  **`top`** → "The pictures come from three practice set-ups, so the numbers differ from card to card (142 reads 59,
  60 or 61; 149 reads 9 or 10). Within one picture, every number is from the same screen at the same moment."
- `heading`, `foot`: OK.

## Card 84 — OK
- Facts match `c84.txt` and the three pictures: "149 · 9 people" over ten names as built; with A, People · 8,
  Outgoing · 1 (Harrier, "posting out 16 Jul"), Incoming · 1 (Heron, "posting in 14 Dec"). 9 = the eight and Harrier,
  as D3100 and D3128 count.
- A changes what card 72 settled (one list, the arriving man tagged) — that is the question, and it is his idea.
- No contradiction with card 80 or with card 83's fourth item (Heron keeps his tag and its gap under A).
- One thing to know, no change asked: with A his phone shows "Outgoing 1" and "Incoming 1" twice on one page — the
  jump buttons (142's own) and the headings inside 149. The picture shows both honestly. If he asks, the answer is
  that the jump buttons stay 142's.

## Card 80 — FIX (two lines)
- Facts match `c80.txt`, `c80a.txt` and the four pictures (61 against 60 on one screen; with A, 60 and 60, Torch under
  Outgoing · 1 with his tag).
- **Wrong for choice B:** `after` says "Whatever you choose… the two numbers differ by the men still to leave". Under B
  (as built) People also counts the man who has left, so the difference is not that. Card 82's own picture shows it:
  Outgoing 1, yet "People 59" beside "142 · 59 people" (Torch is in that People too — `k-count-probe.txt`).
  **`after`** → "Even with A the two numbers will not always match: while a man is still to leave on a date to come,
  Squadrons counts him and People does not (he stands under Outgoing, as you chose on 1 Dec)."
- **"13 Jan" reads as next month.** He answers on 3 Dec; card 84 on the same page has dates to come (14 Dec, 16 Jul).
  **`example`** → "Torch (142’s pilot) was posted out of 142 on 13 Jan this year, with nothing else picked. Today,
  3 Dec, Hunter (142’s admin) opens Admin."
- Title, When, choices, the note on the order running backwards: OK. A does not clash with D3081 (it extends "under
  Outgoing until its date", which is the thing asked).

## Card 78 — FIX (one line)
- Facts match `c78.txt`, D3101's open reading, and both pictures.
- In A, "his own Undo" follows "the man’s access… his row", so "his" reads as Osprey's.
  **`a`** → "As built — one rule: any change to the man’s access while his row is open stops the Save, the admin’s own
  Undo included. The cost: he opens the row and picks again."

## Card 77 — OK
- Matches D3101's open reading (sign-in and its name, role, on or off, every squadron's line stop it; callsign, name,
  seat do not). The borrowed picture is said to be borrowed. Clear; one decision.

## Card 82 — FIX (one caption)
- Facts match `c82.txt` and the pictures (People, Incoming, From other squadrons grey; Outgoing live).
- C has no picture named, and it looks the same as A on this page.
  **`pics[1].cap`** → "A or C: all four can be pressed (ringed)."

## Card 83 — FIX (one caption)
- The three pictures show the four differences, each ringed on the as-built side; the stray ring is gone.
- The Heron ring is round the tag, not the gap.
  **`pics[2].cap`** → "Heron’s row in 149’s list — card 72’s picture (left) and the app as built (right; the tag
  ringed, the gap just before it)."
- For the builder, not the page: `c83.txt` still says the Heron pair was dropped as withdrawn; the page has it back
  (made by `k-heron.mjs`). The facts file is stale on that one line.

## The "withdrawn" list — FIX (one line)
- 75, 76, 79: OK, and as D3163 records.
- 81: "his name" has no man before it.
  **`withdrawn[3].ans`** → "My call: the row slides just enough to show the man’s name, on your PC and your phone. I
  will show you."

## Verdicts
| Part | Verdict |
|---|---|
| Heading / sub / top | FIX — sub: three were mine, one merged; top: name 149's numbers too |
| 84 | OK |
| 80 | FIX — the closing line is wrong for B; "13 Jan" needs "this year" |
| 78 | FIX — A: "the admin’s own Undo" |
| 77 | OK |
| 82 | FIX — second caption "A or C" |
| 83 | FIX — Heron caption: the tag is ringed, not the gap |
| Withdrawn list | FIX — 81: "the man’s name" |
