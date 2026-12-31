# A quick second press beside a question card: the plan ([FIRST-ADMIN-WALK-LEADS] (45), chat 690, 31 Dec 26)

Files it changes: raptor-port/src/ui/stoodthere.ts, raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/DiscardCard.tsx, raptor-port/src/ui/askcard-off-press-moves.test.tsx, raptor-port/e2e/users-fit.spec.ts, raptor-port/scripts/handpass/cardjump.mjs, raptor-port/scripts/handpass/menuback.mjs

**HIS ANSWER, 31 Dec 26 (D4920, his "1A"): points 1, 2 and 5 below give way, for "Discard what you typed?", to a plain wait.** After a press beside it nothing but the very thing that press landed on can be
pressed until the presses have stopped for half a second. This plan is to be rewritten to it and cleared again before anything is built; the Input window's two questions and a press on "Keep editing" itself stay as in the live app (D4921).

## The fault
Saber (142's master admin), Admin → Users: Ranger's (142's member's) row open with two boxes changed, up to the top of the list, another name pressed, "Discard what you typed?" up, two
quick presses beside it. The first is Keep editing (D3225) and brings the page back to Ranger's row (D3413, card 142 A). The second falls on "Suspend" or "Archive", whichever stands there now, and a
third on "Delete" deletes him. In the live app; repeated on GitHub before the mend.

## What changes
1. Keep editing, given by a press beside the card, first notes what stands round the press, 48 pixels each way, before anything moves. **From then on his quick presses are one run:** a press within 24 pixels of the
   press before it (the same kind of pointer, the same button) and within half a second of that press's let-go (for the second press, or of when he can see the page moved, if that is later) presses nothing
   that came there or that the card covered, however many presses there are and however far the run has drifted from the first. Further than the 48 pixels looked at, only the very control he pressed first is pressed.
2. The very control he pressed first is pressed by the second press as ever, wherever it still lies under his finger, moved or not, whatever it now says (D3286: "a second press on it
   is an ordinary press", in an input's window too): "Filter · 1" reads "Filter" once Keep editing has cleared the tick that hid his row (D3492). It is known by being the same one, never by its like. Anything else there is pressed only if it stands there unmoved and says the same.
3. It sits in the one function every card that brings a form back goes through: "Discard what you typed?", the Input window's "Close it and lose them?" and its "Open the other input and
   lose them?". The other question cards move nothing and are not touched (D3286).
4. The card's own "Keep editing" is left as it is: its second press is eaten, a third is his own, as the tests in the app hold (tried otherwise on 31 Dec 26, taken out).
5. The run ends at a press 24 pixels or more from the one before it, at half a second without a press, at a key, or at a press by another button or another kind of pointer: that press is his own. A second
   finger put down ends nothing. A guard set meanwhile by a press the run let through stands beside this one, not in its place. A key's Keep editing has no second half.

**Why points 1 and 5 changed (31 Dec 26, after the walk):** each press was measured from the FIRST, so a third one 32 pixels from it (a finger drifting 16 pixels a press), or one 0.3 seconds after the second, still
suspended a man. The fix having failed once, a fresh Fable redesigned it (D4871): the cause is how one burst of presses is told, not a number. Thirteen tests failed first and hold it now.

No word, size, colour or place changes, and nothing new is seen, so nothing is drawn first (D1625).

## What it costs
Another control than the one he pressed first, within 8 pixels of the card's edge, may need one more press inside that half second. Pressing faster than twice a second on what came does nothing until he stops
for half a second, and a press further than 48 pixels from the first may need one more. A press eaten costs one more; a press let through
can delete a man. No control he can press beside a card is drawn afresh as the card goes: every control on the page was looked at right after each Keep editing in 26 test files, which raise the
card at each of its doors: 238 tests with none; in 11 only lines of the bell's list, which Keep editing closes (D3442).

## The check
WALK, medium risk (the question cards' shared code): walk first, then the reads (D4692). Two fresh Opus in Claude's cloud, phone and desktop, on scenarios by Astra and a fresh Opus, each
blind to the other. Then one Astra and one fresh Opus read the code, blind (D4341). No test or walk on his PC (his wish, 31 Dec 26). The evidence sheet:
`raptor-port/docs/handpass/2026-12-31-quick-press-card.md`.
