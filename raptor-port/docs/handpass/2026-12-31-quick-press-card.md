# A quick second press beside a question card — the evidence sheet (31 Dec 26, chat 690)

[FIRST-ADMIN-WALK-LEADS] (45), branch `claude/elastic-noether-204974`. No word, size, colour or place changed. **WALK, medium risk:** the question cards' shared code; a miss
suspends, archives or deletes a man nobody meant. Walk first, then the reads (D4692). His wish of 31 Dec 26: no test or walk on his PC.

## The eight questions
Money NO, published record NO, saved data NO, roles NO, the warning list NO: nothing the app works out, saves or allows changes. A shared drawer YES (every question card's
second-press guard). A new gesture NO, a new surface NO.

## The fault, repeated before the mend (GitHub, a Windows machine, `scripts/handpass/cardjump.mjs`, run 52885914241)
Saber (142's master admin), Admin → Users, Ranger's (142's member's) row open with two boxes changed, another name pressed from the top of the list:

| Pressed beside the card, 90 ms apart | Before |
|---|---|
| twice, where "Suspend" comes | "Ranger suspended" |
| twice, where "Archive" comes | "Ranger archived — his sign-in is suspended" |
| three times, where "Delete" comes | "Ranger deleted" |
| twice, 900 ms apart (a press of its own, to stay so) | "Ranger suspended" |
| "Keep editing" itself three times | nothing here, by where it stands: its second press is guarded, its third is his own. Left as it is: below |

## Roll-call: every question card, and whether its safe answer moves the page
| Card | Moves the page | Guarded |
|---|---|---|
| "Discard what you typed?" (`DiscardCard.tsx`) | yes, `backToHisBox` | has it |
| the Input window's "Close it and lose them?" (✕, Escape) | yes, `backToHisBox` | has it |
| its "Open the other input and lose them?" | yes, `backToHisBox` | has it |
| its "Delete this input for all?", "Take yourself out?", "Take people off?" | no | must not: D3286, a second press is an ordinary one |
| the opened day's "Delete this input?" (`InputsCal.tsx`) | no | must not, the same |
| the Leave War's posting deletes (`BidPicker.tsx`, `SelectSheet.tsx`) | no | must not, the same |

## Tests
`ui/askcard-off-press-moves.test.tsx`: before the mend 8 cases failed as they should (run 52886057523); a ninth failed by a slip in its own set-up, since put right.
`e2e/users-fit.spec.ts`: the same presses on a desktop and a phone's size, new. After the mend: see below.

## After the mend
The same script on GitHub (run 52886739553), on the first form of the mend: two presses where "Suspend" or "Archive" comes, three where "Delete" comes, and "Keep editing" three times: each time his row
open, his two changes kept, "Delete" not armed. Two presses 900 ms apart suspend him, as a press of its own should. The picture of the three presses opened by the host. Pictures:
`D:/raptor-work/690/cj-after/`, before: `cj-before/`. The new test and its eight nearest files: 250 passed (run 52886301701).

**Tried and taken out:** holding a third press after "Keep editing" itself too. The full check (run 52886724300) failed 5 tests: four in `msq-guard-answer-twin` and `msq-input-answers-double-tap`,
which hold that a third tap after an answer is his own, and one in the Leave War's `dragoildeleted`. The app's tests stand; the addition went. Left: three quick presses ON "Keep editing", with "Suspend"
come under that very spot, would press it. Filed at (45).

**The final form** (commit `44b975f658`): 408 tests in 16 files passed, the five among them (runs 52888727933, 52888727796); the browser script again, the same results as above (run 52888846428,
`D:/raptor-work/690/cj-final/`). The browser parts of the full check had passed on the first form, `users-fit.spec.ts` at both sizes among them; the full check on the final form is still to run.

## The plan's check, and the mend it asked for (chat 693, 31 Dec 26)
A fresh Opus held the plan: the very control pressed beside the card was pressed again only if it had not moved by half a pixel, where D3286 says "a second press on it is an ordinary press", an input
window's text box named. True, and shown first: 5 new cases failed as they should (run 52891639767: the same control moved 14 pixels, by mouse, finger and pen; a text box of the Input window
moved 15, beside both its cards). **The mend:** one condition in `eatWhatComes`: the same control, wherever it still lies under his finger. Its dangerous neighbours, each a test, passed
before and after: another man's "Suspend" come to the spot, bare ground of a panel whose button comes up. After it: 416 tests in 16 files passed (runs
52891791212, 52891792497). **The check's second look** held it once more: "saying the same" was asked too, and "Filter · 1" turns "Filter" as Keep editing clears the tick that hid his row (D3492), so the
second press on it was lost. Dropped for that one control, kept for its neighbours. Two of this branch's own tests, never live, had expected the opposite (its words changed; greyed as pressed): turned by
D3286, and failing before (run 52893762544); after it, all 16 files again (runs 52893959329, 52893959720). Not a failed fix (D4871): the fault, a press on what came, was not there again; the guard held back one press too many.

**Is any control drawn afresh as the card goes,** and so not known again? A throwaway look, not committed (`D:/raptor-work/693/probe.mjs`): every control on the page noted as Keep editing was given, and
looked for right after, in 26 test files that raise the card at each of its doors (runs 52891878865, 52892239377). 238 tests: none. 11: only lines and squadron buttons of the bell's list, which Keep
editing closes (D3442).

## What the walk found

## What the readers found

## Not checked
