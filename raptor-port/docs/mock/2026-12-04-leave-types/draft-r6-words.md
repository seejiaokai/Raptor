# Round 6 — cards L11 and L12, Opus's draft (chat 254, 4 Dec 26)

For a fresh Fable to read and adjust before he sees them (D2441). The page: `questions.html` (same folder). Pictures:
`img/r6-p-L11-A.png`, `img/r6-p-L11-B.png` (the Leave War grid on an iPhone, Mon 7 – Fri 11 Dec, as an admin);
`img/r6-p-L12-A.png`, `img/r6-p-L12-B.png` (the Legend's "How days are counted", his L10 A / D3214); last round's
`img/r5-p-L9-named.png` (the bid window with Other leave picked, its name typed, drawn with OTL) as today's picture of L11.

Facts checked on the code, 4 Dec 26:
- Every leave code in the app is 2 or 3 letters: LL, OL, OIL, CCL, PL, FCL, EL, CL (`INPUT_META`, `engine/inputs.ts`);
  the new kinds MRL, MAT, NPM, SPL, ADL are 3 too (D3200s).
- The grid already shows four-letter codes a step smaller: ATCH (an attachment, D1375), PERS, APPT
  (`COMMIT_CODE`, `leavewar/absences.ts`; `MatrixRows.tsx` gives 4 letters the class `wide w4`). The B picture draws
  OTHL that way.
- OTH is already the grid's code for an "Other" commitment (`COMMIT_CODE.Other`), drawn outlined in white (D1370).
- OIL is green, OL orange; Other leave takes the one other-leave colour, blue-violet (his L6 A, D3212), as CCL does.
- The typed name ("Study leave") is the leave's title wherever its name stands (D3227); the code is what the grid's
  small box and the Legend show.
- Counting: working days leave out weekends and public holidays, an Off day counted (D3214's line; `charge.ts`,
  `eventdefs.ts isNonWorkingDay`); "every day" counts them all. Fri 11 – Mon 14 Dec 2026: Fri, Sat, Sun, Mon — no
  public holiday in the demo list on those dates (assumed; not checked against his holiday list).

---

## Look at now (top of page)

- **L11** Other leave's short code on the grid: OTL or OTHL? Recommended: **A, OTL**. [pictures]
- **L12** How Other leave counts its days: working days or every day? Recommended: **A, working days**. [pictures]

## Card L11 — Other leave's short code

**When:** every time Other leave is filed — rarely, for a leave the app has no kind for (study leave, say). The code
is what the grid's small box shows for every day of it; the typed name shows when the box is opened, on the day's
card, in the approval line and on the Unavailable list.

**Today:** nothing; last round's drawing used OTL. [picture r5-p-L9-named, caption: "Last round's drawing: the
leave button lit OTL, the name typed below."]

**A — OTL (recommended).** Three letters, like every other leave code. In the grid's small box it reads as easily
as CCL or MRL (1).
Cost: it is one letter from OIL and OL. On the grid, colour tells them apart: OIL is green, OL orange, Other leave
blue. Where a code is printed without its colour, a word list or an export, OTL and OIL are easier to mix up.
[picture r6-p-L11-A, caption: "A on an iPhone: OTL (1) beside OIL, OL and an Other commitment (OTH)."]

**B — OTHL.** Four letters: "OTH" as the app already writes "Other", then L for leave. Hard to mix up with OIL.
Cost: four letters print a step smaller in the grid's box, as ATCH does, so it is harder to read on a phone (1). It
is also one letter from OTH, the code of an Other commitment, which means something different: OTH does not count as
leave.
[picture r6-p-L11-B, caption: "B on an iPhone: OTHL (1), a step smaller."]

## Card L12 — how Other leave counts its days

**When:** once Other leave is filed, the app counts its days for the person's days taken. Example: Ranger takes
study leave from Fri 11 to Mon 14 Dec.

**Today:** nothing; it joins one group in the Legend's "How days are counted", which you approved last round (L10).

**A — working days (recommended).** Weekends and public holidays are not counted, as for LL and most leave. Ranger's
study leave counts 2 days: Friday and Monday. OTL goes in the Legend's first group (1).
Cost: if a leave of this kind really counts every day, its weekends are not counted.
[picture r6-p-L12-A, caption: "A on an iPhone: OTL in the working-days group (1)."]

**B — every day.** Weekends and public holidays are counted too, as for EL and MAT. Ranger's study leave counts 4
days. OTL goes in the second group (1).
Cost: most leave counts working days, so a leave that does would be over-counted.
[picture r6-p-L12-B, caption: "B on an iPhone: OTL in the every-day group (1)."]

Note under the card: drawn with OTL; whichever code L11 picks goes in its place.

## The "Answered" line

Answered: L1 A … L8 A …; L9 A, an "Other leave" row with its name typed; L10 A, a "How days are counted" section in
the Legend. (L9 and L10 lose the highlight; L11 and L12 are the new cards, highlighted.)

## Page heading

"New leave kinds: round 6".
