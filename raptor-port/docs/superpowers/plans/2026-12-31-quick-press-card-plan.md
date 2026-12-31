# A quick second press beside a question card: the plan ([FIRST-ADMIN-WALK-LEADS] (45), chat 690, 31 Dec 26)

Files it changes: raptor-port/src/ui/stoodthere.ts, raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/DiscardCard.tsx, raptor-port/src/ui/askcard-off-press-moves.test.tsx, raptor-port/e2e/users-fit.spec.ts, raptor-port/scripts/handpass/cardjump.mjs

## The fault
Saber (142's master admin), Admin → Users: Ranger's (142's member's) row open with two boxes changed, up to the top of the list, another name pressed, "Discard what you typed?" up, two
quick presses beside it. The first is Keep editing (D3225) and brings the page back to Ranger's row (D3349). The second falls on "Suspend" or "Archive", whichever stands there now, and a
third on "Delete" deletes him. In the live app; repeated on GitHub before the mend.

## What changes
1. Keep editing, given by a press beside the card, first notes what stands round the press, before anything moves. For half a second after the let-go, or from when he can see the page moved if that is
   later, a press at that spot (within 24 pixels, the same kind of pointer, the same button) presses nothing that came there or that the card covered. A third press is held as a second is.
2. What stands there unmoved, and says the same, is pressed by the second press as ever, the thing pressed first too (D3286: "a second press on it is an ordinary press").
3. It sits in the one function every card that brings a form back goes through: "Discard what you typed?", the Input window's "Close it and lose them?" and its "Open the other input and
   lose them?". The other question cards move nothing and are not touched (D3286).
4. The card's own "Keep editing" is left as it is: its second press is eaten, a third is his own, as the tests in the app hold (tried otherwise on 31 Dec 26, taken out).
5. A key pressed between ends it; a press elsewhere, by another button or another kind of pointer, or half a second on, is his own. A key's Keep editing has no second half.

No word, size, colour or place changes, and nothing new is seen, so nothing is drawn first (D1625).

## What it costs
A control within 8 pixels of the card's edge, or one the page draws afresh as the card goes, may need one more press inside that half second. A press eaten costs one more; a press let through
can delete a man.

## The check
WALK, medium risk (the question cards' shared code): walk first, then the reads (D4692). Two fresh Opus in Claude's cloud, phone and desktop, on scenarios by Astra and a fresh Opus, each
blind to the other. Then one Astra and one fresh Opus read the code, blind (D4341). No test or walk on his PC (his wish, 31 Dec 26). The evidence sheet:
`raptor-port/docs/handpass/2026-12-31-quick-press-card.md`.
