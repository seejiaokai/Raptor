# [AL-LOOK] plan, second revision (30 Nov 26, chat 222, a fresh Fable) — what became of each round-2 finding

The one file changed: `raptor-port/docs/superpowers/plans/2026-11-27-al-look-plan.md` in
`C:/Users/User/projects/Raptor-readings` (branch `claude/al-look-221`). Not committed, not pushed, nothing run.
It grew from 602 to about 990 lines: section 1.8 (the round-4 questions) is about 150 of them, step 3a and the new
tests most of the rest.

"Question" below means a card or a "say if wrong" line in the plan's new §1.8; nothing in it is decided in the plan.

## Astra's findings

| # | Finding | Outcome | Where |
|---|---|---|---|
| 1 | Emptied places need new drawing code, not only styles; Q5 contradicts D2975 | **Fixed**, with part a **question** | New step 3a (markup, its own Fable table before and check after); roll-call rows 4, 13, 13a, 26, 26d rewritten; Q5's card in §1.7 marked "answered by D2975, the old recommendation not built"; three-state tests per place per face; AM19 added to step 8. The pages with no "+ ADD" box → §1.8 card 1 |
| 2 | The key has no source-of-truth contract | **Fixed** | Step 5's contract: handed the version on screen; published entries up to that version; "waiting" from the app's one "has changes" answer, working-copy faces only; the marks-only alternative dropped (D2982). §1.3 says it in plain words. Four new test rows (OIL-only, request-only, no surviving mark, the board looking at AL3 on a day at AL6); rows 28–30; scenario 9 |
| 3 | The board's line under the words (D2977) not carried into the build | **Fixed** | §1.1; roll-call 11 and 14; step 3 ("the board's line is NOT the try-out's": probe first, named fallback, the pill's D2981 exception by name); a browser test of the line's two ends; the drawing check corrects the try-out before comparing |
| 4 | Scenarios 8 and 10 expect what the app rightly does not do | **Fixed** | Scenarios 8 and 10 rewritten (published mark back; only differences wait); a step-2 test for the typed-back case; a plain line in §1.1 and in "told with the build" |
| 5 | "Publish ALn" excluded from the colour change he approved | **Question**, with a fix around it | I checked the code: the button wears no amendment colour today, so the page's line ("takes the new colours") described something not there, and colouring it is a new thing he would see. Row 39 split (39 sentences, 39a the buttons); step 6 and a guard test keep words and disabled state; the colour → §1.8 card 8. Astra's fix (colour it now) is not built on |
| 6 | Last store removed loses its mark | **Question** | §1.8 card 6; roll-call 26e (a known gap until he answers); scenario 17; the CX / "!" / standalone tags keeping their colours is fixed now (step 3, a test) |
| 7 | Crowd and sim removals; a deleted whole row | **Two questions** | §1.8 card 2 (a row that keeps other people, a sim seat) and card 3 (a whole row); rows 26b, 26c, 26g; scenario 20 rewritten to wait on card 2; scenario 6 on card 3 |
| 8 | Traffic has no place in a board look | **Question** | §1.8 card 5 (merged with Opus's View-only point); rows 24, 24a, 24b; step 7 gates the mark to the editable pages until he answers |
| 9 | OIL mode hides more than the Unavailable mark | **Fixed**, one line a **question** | Row 15 widened to the mode's own drawers; an enter-and-leave test; scenario 19. That the key stays in the mode → "say if wrong" line 2 |
| 10 | A guaranteed test conflict and false "fails today" claims | **Fixed** | `html.test.ts` 718 moved to the rewrite list, narrowed to the day head; the palette test labelled a guard; a note that "guard" rows are not fail-first; the cleared-remark test replaced by step 3a's issued and older states |
| 11 | Hover puts a line under an older change | **Question** | §1.8 card 7; roll-call 18a; risk 4; scenario 21. Left exactly as today until he answers |
| 12 | The key cannot tell two older pink changes apart | **Fixed** | §1.6's row, risks 9 and 10 rewritten to say what can and cannot tell them; scenario 13 adds two older pink changes; told to him with the build. No new phone gesture invented |
| 13 | The FULL check lacks the rules sweep; staging uses direct writes | **Fixed** | §4: the sweep added to the order, its rulings and nine faces listed; the staging paragraph corrected and the real-control journeys named |

## Opus's findings

| # | Finding | Outcome | Where |
|---|---|---|---|
| 1 | D2975 / D2980 have no build step; roll-call 13 wrong | **Fixed**, parts **questions** | As Astra 1: step 3a, rows 4, 13, 13a, 26–26g. Its Q-A → card 1; stores to none → card 6 |
| 2 | D2977 not carried in; mechanism missing | **Fixed** | As Astra 3. The probe (does an underline reach a typing box's own words) is step 3's first task; the unmeasured claim is named as unmeasured in §1.7's history and §7 |
| 3 | Step 5 waits on an answered question under a reused number | **Fixed** | Every Q-number outside §1.7 replaced by its ruling; a line at the top warns of the one clash (the page's "Q3" is D2975); step 0 rewritten; the key's contract and both traps (the board's strip outside the swap; no signers) in step 5 |
| 4 | `html.test.ts` 718 will fail | **Fixed** | Rewrite list |
| 5 | Scenarios 8 and 10 | **Fixed** | As Astra 4 |
| 6 | "An emptied time is never out" is wrong | **Fixed**, the mark a **question** | I checked `timegaps.ts`: a blank row with nobody on it is left out, so its two times can go out empty. Q5's card says its line is wrong; row 26f and 27; scenario 18. Whether an emptied time (or callsign, label) gets D2975's mark is not in his words → "say if wrong" line 1, not decided |
| 7 | Step 7 still conditional; Traffic key | **Fixed**, the read-only pages a **question** | Step 7 firm, key `tr:<day>.<wave>`, `.airbtn` named in step 3. **One sub-claim rejected:** it says this closes the plan's open point about a key — that open point is the typed sim crew name's key, which is still not found (§7 says so) |
| 8 | OIL mode | **Fixed** | As Astra 9 |
| 9 | Scenarios 20, 14, 18 contradict D2975 | **Fixed** | All three rewritten; 20 waits on card 2 |
| 10 | No rules sweep | **Fixed** | As Astra 13 |
| 11 | The words read covers one sentence | **Fixed** | §4 Readers: every new or changed string goes to one fresh Fable helper together; "Changed in" and "waiting" left as he ruled them |
| 12 | No byte gate for the board | **Fixed** | New step 0b and its test row |
| 13 | Stale records and texts | **Fixed** | §1.5, §1.6, risk 13 cite D2982 / D2970 instead of "the agent's reading"; §7's dot line closed (D2974); step 8 firm on D1784, plus AM19 and D91's row; risk 9; `lift-css.test.ts` 470 in step 4 and the rewrite list; hover → card 7 |
| Q-A | Desk on pages with no "+ ADD" box | **Question** | Card 1 |
| Q-B | Whole row deleted | **Question** | Card 3 |
| Q-C | Late request once its amendment is out (D1784) | **Question** | Card 4; rows 5 and 14; the bug check's "saved data" answer notes it becomes YES if he picks A |
| Q-D | Crowd or sim seat | **Question** | Card 2 |
| Q-E | Traffic on read-only pages | **Question** | Card 5 |

## Round-1 leftovers both reports listed as still open

- Stores chips colouring the CX / "!" / standalone tags: fixed (step 3, a test, scenario 17).
- The note toggle reading the mark's text: a guard test added (step 2).
- A mark above the newest after an Unpublish: a test added (step 2).
- The "one value per day" memory trap inside a look: named in step 2, with a test.
- The key tied to the Signed line: step 5 makes it its own call (the no-signers case is old stored data only).
- Missing scenarios (the board look's key, a plan on a published day, only a request waiting, OIL-mode pucks,
  hover): added to scenarios 9, 11, 19, 21.

## What I confirmed in the code before acting (beyond the host's list)

- **How a crowd removal is filed — two different things.** (a) A named man taken off a row of several people: his
  place keeps its key, the others keep theirs, trailing blanks are trimmed, and the week draws nothing for an empty
  place, so the others close up. A mark could be read for him; nothing draws it. (b) The people an ALL AVAIL / ALL
  puck stands for: filed under no place at all — it is the one "what this day earns" change, worked out from the
  day's OIL evidence. That case is already ruled (D2429, D2430: crossed out in the window until it goes out) and is
  its own job, so I dropped it from the question and said so on card 2.
- The "Publish ALn" buttons carry no amendment colour today (no style rule gives them one).
- The week's "Traffic" button is drawn on View-only Sched too; the board hides it when read-only.
- The read-only week draws no marked element for an empty remark; `storesView` returns nothing with no store on.
- The week's cockpit seat is the only empty place that carries its mark today.
- A blank row with nobody on it is outside the missing-time rule.
- The study's staging scripts call the app's writers directly for some edits.

## The questions for him (§1.8), with the picture each needs

1. A desk emptied, on pages with no "+ ADD" box — recommend a small empty place with the corner mark. Picture:
   View-only Sched on a phone, Tuesday at AL1, the SXO desk; and the board looking back at AL1.
2. A man taken off a row that keeps others, or off a simulator seat (D2980's open reading) — recommend the same
   corner mark. Picture: Wednesday at AL1, "SAFETY BRIEF" with two left, and an AMT simulator seat, week and board.
3. A whole row deleted — recommend no mark. Picture: Wednesday's Ground Programme at AL2 with "GYM" gone.
4. A request filed after publishing, once its amendment is out (changes D1784) — recommend it reads as that
   amendment's change. Picture: Thursday, Kraken's "OL" under Unavailable, waiting then out.
5. Traffic on View-only Sched and in a board look back — recommend marked on both. Picture: Monday at AL1, wave 2's
   head on View-only Sched (phone) and the board looking back.
6. Stores taken off to none, the remark staying — recommend the emptied-place mark. Picture: Monday at AL1, the
   jet's remark cell, before and in three states.
7. The hover line on an older change — recommend leave it. Picture: Edit Schedule at 125%, three times at rest and
   under the mouse.
8. The "Publish AL7" button's colour — recommend it stays as today. Picture: the day head, the board's strip and
   the Amendments box.

Three "say if wrong" lines: any other emptied typed box gets the remark's mark; OIL mode keeps hiding marks and the
key stays; an emptied remark on the board keeps its grey hint with the mark under where the words began. Also to
show, nothing to decide: an emptied area in its three states (not yet drawn).

Dropped as already settled: which amendment the key underlines in a look back (D2970); listing an amendment with no
mark (D2982); the older state of an emptied place (D2975); the waiting request's box (D2981); the ALL AVAIL crowd
(D2429, D2430).

## For the host

- The people on the cards are the four the questions page already uses (Cinch, Basher, Kraken, Warden); check each
  role against the demo week before the page goes out.
- If he picks A on card 4, the bug check's "saved data" answer turns YES.
- The build estimate rose from about 32–36 hours to about 41–48: the emptied places need new drawing code on every
  page, and the rules sweep was missing.
- Not checked by running anything: whether an underline reaches the typed words of a board box in both browsers;
  whether a man taken off the last place of a row keeps a key; how an emptied area draws on read-only pages.
- The plan is a tier-3 document; I did not run the document check, since I was told to touch one file and run
  nothing else. Run it before the commit.
