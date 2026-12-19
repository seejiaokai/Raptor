# Card L10 and two L9 updates — Opus's draft words (chat 251, 4 Dec 26)

For a fresh Fable to read and adjust (D2441). Pictures: `img/l10-p-A.png`, `img/l10-p-B.png` (desktop `l10-d-*` drawn too),
today's Legend `img/cnt-p-legend.png`. Drawn by `draw-l10.mjs` (its WORDS hold the app words below).

His ask (4 Dec 26): "Is there a place where the member can know what the app counts? Like e.g which one excludes holiday
and weekends which one doesnt" — answered: nowhere today; then "ok could u also design a how days are counted".

How the app counts (checked in `raptor-port/src/leavewar/engine/charge.ts`, with his L3 answer D3207): every leave with a
counter (LL, OL, OIL, CCL, FCL, PL, EL, CL) charges working days only — a weekend or public holiday costs nothing —
except a PILOT's run of LL or OL of 15 days or more in a row, which charges every day; a half day breaks a run; any
other kind in the run breaks it. D3207: CCL, FCL, PL, CL, MRL, SPL count working days; EL, MAT, NPM, ADL every day.
Other leave (card L9, still open; D3210 says it may stand by) — its counting not yet ruled, so it is drawn nowhere.

## App words (the Legend)

A — a section of its own after "The figure beside each name":
- heading `How days are counted` (the Legend's section-heading style, capitals by the stylesheet)
- under the boxes LL OL OIL CCL FCL PL CL MRL SPL: `Working days only: a weekend or public holiday costs nothing`
- under EL MAT NPM ADL: `Every day, weekends and public holidays too`
- under LL OL: `A pilot's run of LL or OL, 15 days or more in a row: every day`

B — each line of the Legend's "Leave" list gains ` · working days` or ` · every day` (dim); the five new kinds added to
that list; one more line at its foot, beside an LL box: `A pilot's run of LL or OL, 15 days or more in a row: every day`.

## Card L10 (new)

**Look at now:** `L10` How should the Leave War's Legend show how each leave counts its days? Recommend **A**: a short
section of its own, the kinds grouped.

**Title:** How should the Leave War's Legend show how each leave counts its days?

**When:** Ranger (pilot) books EL from Fri 11 to Mon 14 Dec. All four days come off, the weekend included, though his LL
over a weekend costs only the weekdays. He opens the Leave War's Legend to find out why.

**Today:** no screen says how a leave counts its days; a member sees only the days left. The Legend lists each kind and
its colour (1), nothing more. (picture cnt-p-legend.png: "Today: the Legend names each kind (1), not how it counts.")

**A (recommended):** A section of its own, "How days are counted" (1), under the figure beside each name: the kinds
grouped by how they count, each group its coloured boxes and one line, the pilots' 15-day rule last.
Cost: one more section in a long Legend, kept true whenever a kind's counting changes (Other leave's, still to rule,
joins it).
Picture: l10-p-A — "A on an iPhone (1). The same on a desktop."

**B:** Each kind's own line in the Legend's Leave list says "working days" or "every day" (1), and the pilots' rule is
a line at its foot.
Cost: the words repeat thirteen times, and the four every-day kinds are spread through the list, so finding them means
reading every line.
Picture: l10-p-B — "B on an iPhone (1). The same on a desktop."

**Not asked now:** the "?" card on the Inputs page could say the same; put to you with the build.

## L9 — two updates (the card is otherwise as published)

1. His question "This goes to remarks?" on picture 2: the name box is a box of its own, apart from Remarks. A's text,
   old: `He picks it and types what it is, "Study leave" (2).` → new: `He picks it and types what it is, "Study leave",
   in a box of its own (2); Remarks stays free.`
2. His D3210 ("L8 A with the OTL"): Other leave may still stand by. A's text, old: `Its code, how it counts and whether
   he can still stand by are yours to rule next round, each with its picture.` → new: `Its code and how it counts are
   yours to rule next round. You've said it may still stand by.`
   The "Look at now" line stays.
