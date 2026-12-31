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
| "Keep editing" itself three times | nothing here, by the luck of where it stands: its second press was guarded, its third was not. Cured with the rest |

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

## What the walk found

## What the readers found

## Not checked
