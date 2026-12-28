# Evidence sheet: shared inputs, who may delete them, the warning and the bell (28 Dec 26, chat 624, branch `claude/lookback-accounts`)

[ASTRA-LOOK-BACK-FAULTS] R7-1 to R7-5, with [QCARD-BIG-BUTTONS] and the red Delete (D4660). The plan: `../superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md`.

| Piece | What he met | Now |
|---|---|---|
| R7-1, the right | Ranger files a brief, Saber adds Outlaw: Ranger can no longer change or delete it, nor once he takes himself out | He can, always; so can a scheduler; everyone else only takes himself out (D4239, D4492) |
| R7-1, the warning | "Delete this input for all 5 people?", no names | Everyone named, and "Take only me out" (D4347) |
| R7-1, the bell | Only those in it and its filer hear of a delete | Every scheduler of the squadron does (D4490, D4495); the scheduler whose person was taken off does (D4493) |
| R7-2, LATE | thought a fault | none: a take-off is never a late change (D4494), held by a test |
| R7-3, R7-4 | the sign-in card's | accepted (D4182): they go at the database move |
| R7-5, SXO | Quals named things SXO does not decide | true words (D4662) |
| The question card | two looks, small buttons at the right | one dark card, big buttons (D4346); the posting's Delete red (D4660) |

**Tier: FULL, risk high.** 1 money: yes, who answers an input's OIL question changes with who filed it. 2 published record: an input on a published day is deleted by more people; the record's own rules are not touched. 3 saved data: yes, who filed an input, and a new kind of bell line. 4 shared drawer: yes, the question card, the bell's list. 5 new control: yes, "Take only me out". 6 new surface: no. 7 roles: yes. 8 warnings: no.
**Data model §11 rows touched:** `Input`, and the bell's.

## The sizing step (D607)
1. **Type:** H (who may), C (a new button), D (the card in many places), F (words), G (a new saved line, Undo and Redo).
2. **What only a walk could find:** that every door asks the same question of the same people; what each person's bell really reads after each order of file, add, take off and delete; what stands on screen after Undo, Redo and a reload; the card in each window it hangs in.
3. **The ledger:** walks of these types by two or three fresh Opus in the cloud ran 20 to 60 minutes each and found mostly older faults; the rarer orders were the readers' finds.
4. **The walk chosen:** 54 scenarios from two blind lists (Astra, a fresh Opus), in three cloud walks by fresh Opus: walker 1 the rights, the warning and the bell (A0 to A18, phone and desktop); walker 2 the cards, the Leave War, a published day, Quals, LATE (B1 to B16); walker 3 the breaker (C1 to C20), which never signs off. Exact looks on his PC by the host. Expected 45 to 60 minutes each, side by side.
5. **Lessons of §7.11:** both designers laid all of them against their lists; what each carries is in their reports. Not touched by this change: gestures (2, 7, 13, 20, 26), scroll bars and pinned rows (6, 15, 24, 34, 35, 38, 49, 52), print (18). His iPhone's own keyboard and bounce (21) are his look.

## The roll-call
| Place | Has it | Shown by |
|---|---|---|
| **The right:** the window from a List row, a calendar bar, the opened day, a bell line, the document viewer, the Leave War's clash note, the label on Edit Schedule and the Board | yes; the clash note leads to the same window | A0, A5, A9, B12, C12, C13 |
| a drag of its bar; Delete and Backspace in the opened day; the OIL question; Undo and Redo; the save check | yes | A5, A6, A8, A16, B14, A2, C8; the save check: `shareddelete-perms.test.ts` |
| **The warning:** the window's Delete; the Delete key; a SANS commitment for several | yes | A1, A4, A8, A10, A11, B11, B16 |
| one person's own, ALL AVAIL alone from the window, an upchit | must not change (D792, D1022): each still goes as it did | A12, B15 |
| **The bell:** the list, the light, the count, Mark all read, Show buttons, the member view, a tap, the Board's bell, the phone's bar, Display's preview | yes; the light carries no number | A1 to A4, A12 to A15, A18, B13, C1 to C8 |
| **The card:** the Input window's four, the Delete key's, "Discard what you typed?" on each page, the posting's four | yes | B1 to B5, B11 |
| the Leave War's leave and bid sheets' Delete | must not change: dashed grey (D332) | B4; `e2e/posting-delete-red-leavewar.spec.ts` |
| **LATE:** the List, the schedule, the Board, hidden and shown | must not change (D4494) | B8; `late-takeoff.test.ts` |
| **Quals:** the SXO heading, its ✕'s note | yes | B9, B10 |

## The walks
Three fresh Opus walkers in Claude's cloud, on high thinking, blind to each other, on `9a722d88e6` (the five pieces joined), 28 Dec 26, 06:16 to about 07:20. Phone (WebKit, 402) and desktop. The host opened the deciding pictures. Pictures: `D:/raptor-work/624/walks/`, the few that decide in `kept/2026-12-28-lookback-accounts/`.

| Walker | Rows | Result | Pictures |
|---|---|---|---|
| One: the rights, the warning, the bell | A0 to A18, 19 | 19 pass; the words for a bar that may not be moved were never seen, for it does not lift | 508 |
| Two: the cards, the Leave War, a published day, Quals, LATE | B1 to B16, 16 | 15 pass; B1 fails in one window (a SANS commitment's: its card hangs below the short window) | 713 |
| Three: the breaker | C1 to C20, 20 | 17 pass, 2 only recorded (C14, C15), and the hunt (C20): three small finds | 889 |

**After each round of fixes,** a fresh Opus walker on his PC, only what the round touched:

| Walk | Build | Rows | Result | Pictures |
|---|---|---|---|---|
| Re-walk 1 | `29e03323d4` | R1 to R8 | 7 pass; R4 fails: the question scrolls off with the button it hangs from (a Leave War sheet 240 high; an opened day of 13 inputs) | 391 |
| Re-walk 2 | `e9127a71cb` | S1 to S8, R4's cases among them | all pass, but a third quick press off the card closes the question (safe, nothing deleted; filed) | 424 |
| Re-walk 3 | `cb0f7dc46f` | T1 to T7: an approved leave made a Meeting, Undo, Redo, a reload; Enter held on the ✕; the names by the keys | all pass, no finds | 173 |

## Carried by tests
| Case | Test | What it proves |
|---|---|---|
| Each door against each person, before and after a scheduler's add, the switch, the kind | `src/state/shareddelete-perms.test.ts` | the one rule and the save check, by the app's own writers |
| The card's words, order and focus by both doors; typing kept; the people changing behind it | `src/ui/shareddelete.test.tsx` | the real window and calendar, without layout |
| Its size, wrapping and focus in a real browser, 320, 402, desktop | `e2e/inputs-shared-delete.spec.ts` | the drawn card |
| Every question card in one style, none taller than before, Tab kept inside | `e2e/inputs-leavewar-question-cards.spec.ts`, `src/ui/qcard-one-style.test.tsx` | the drawn card at each size |
| A take-off after the cut-off never touches LATE | `src/ui/late-takeoff.test.ts` | the stored mark |
| SXO's words, the ✕'s second press, Undo | `src/ui/quals-sxo-words.test.ts` | the words and the column |
| Who is owed which bell line, made up, altered or left out; Undo and Redo of each; a tap on it | `src/state/shareddelete-bell.test.ts`, `shareddelete-bell-undo.test.ts`, `src/ui/shareddelete-belltap.test.tsx` | the writer and the save check agree |
| One line for a scheduler put in by the save that takes his man off | `src/state/shareddelete-bell-joined.test.ts` | "You were added, Outlaw taken off" |
| Who files an input after its only person is replaced, and after its filer is deleted | `src/state/shareddelete-handover.test.ts`, `shareddelete-filergone.test.ts` | the right passes on; the delete is never refused; no OIL answer or switch lost |
| The card on a screen too short for it | `src/ui/askcard-short-screen.test.tsx`, `e2e/inputs-shared-delete.spec.ts` | the answers stay on the screen, the names scroll |
| The posting's Delete red, the leave and bid sheets' as they were | `e2e/posting-delete-red-leavewar.spec.ts` | the drawn colours |

## Tests that now expect the opposite (D4503)
| Test | It expected | It expects now | Allowed by |
|---|---|---|---|
| `onerecord-perms` OR22 (both), `groupwrite` OR22 | the filer refused after a scheduler's add | allowed | D4239 |
| `audit-e-commit-relink`, a member's edit after a scheduler's add | refused | saved | D4239 |
| `inputslist` A8 | no "OIL?" sign for the filer | the sign | D4239 |
| `onerecord-perms` OR18, first case | the filing passes to Saber when Ranger takes himself out | it stays Ranger's | D4492 |
| `batch2`, `groupeditor` | "all 2 people" | "both people" | D4347, words reviewed (D4345) |
| `placeholderdoors`, `placeholderlist` | "You are out of this input" with ALL AVAIL left | "Your name is off this input. ALL AVAIL still counts you when you are free." | words reviewed (D4345), D757 |
| `qcard-one-style` | Tab over two answers | over three | D4347 |
| `onerecord-perms`, a member who filed a duty for two others | nobody but those in it told of the delete | the squadron's schedulers too | D4347, D4490 |
| `msq-s4-posting` PT5, `postout-date-delete`, `e2e/msq-s4-posting-leavewar`, `e2e/inputs-leavewar-question-cards` | the posting's Delete dashed grey | red | D4660 |
| `shareddelete-bell` (written tonight), a man given an input of his own by a hand-made save | nothing owed | the scheduler's line owed | D4493 |
| `msq-input-member-who-for`, Hex's duty turned to himself in the pop-up | refused | saved | D763, D4239 |
| `askcard-fixread`, a second press at once ON the card | it answers | it answers nothing | D4347, D287 (3) |
| `shareddelete-filergone`, a posting that deletes a man on its date | his filings pass to a scheduler | they keep his name | D759 (7), D4492 |
| the words where ALL AVAIL stays on a SANS man's input | "counts you only when you are on the programme" | "only when you are free and on the programme that day" | D2329, D4345 |

## Found on the way
Fixed in this job, each shown by a failing test first (`D:/raptor-work/624/fix1/`):

| What a person met | Found by |
|---|---|
| Saber replaces Ranger, an input's only person, by Outlaw: Ranger stayed its filer and could still delete it | both Astras |
| Ranger takes Outlaw off and puts Saber in, one save: Saber never heard of Outlaw | Astra |
| "Take only me out", then Save of one other man picked: refused as a scheduler's act; on a Saturday, after the OIL question had been asked and answered | Astra, walker two |
| On a phone held sideways the warning's answers stood under the screen's edge | both Astras |
| A SANS man out of an input was told ALL AVAIL still counts him when he is free | Astra |
| A filer who had taken himself out, then deleted: the input stayed his, its OIL question on nobody's bell | the host, the Opus reader |
| A hand-made save could leave a scheduler's bell line out | the Opus reader |
| The window carried to the schedule said its people are changed on the Inputs page, over a people picker that worked | walker three |
| Two of the project's source scans were red: a role compared, and the inputs read, in the wrong file | GitHub |

Then, by the reads and re-walks of the fixes themselves:

| What a person met | Found by | Cured |
|---|---|---|
| A double tap on Delete, on a screen so short that the card covers its button, deleted for everyone | both Astras | a fresh Fable's redesign: the press that raised a question never answers it |
| The question left the screen with the button it hung from | both Astras, re-walk 1 | the same redesign: the card stays whole inside what shows |
| A filing passed to a deleted man, back to the man taken out, or to the wrong scheduler | all three readers | a fresh Fable's redesign: one rule, `perms.ts filerAfter` |
| An approved leave made a Meeting kept its approval, unseen: Hunter could change Outlaw's Meeting, and nobody could be added to it | all three readers | two fresh designs, the same answer: the approval ends with the leave (D4597) |

| Under two lines of names in sight, some line went by without ever being whole | Astra | by whole lines: on the way down all are seen; on the way back up one may still be missed under about 60 px (filed, left after two designs, D4597) |
| A mouse on the words of the Input window's own question took the keys off its answers | Astra | the guard is every question card's |

**Older, and live today: one long press of Enter asks and answers itself.** Pressed in a real browser: Admin → Users, a person deleted; Admin → Data, the edit history cleared; "Keep editing" held, the draft saved. Two blind designs chose one rule for the whole app; not built here, for it needs a walk of its own over every page: [HELD-KEY-MOVES].

Filed, not fixed: the list in `OUTSTANDING.md` [SHARED-INPUT-SMALL].

## The reads
**The joined work (`9a722d88e6`):** two Astra sessions and one Opus with the security read, blind to each other and to the walks. Astra 1: three finds; Astra 2: four, two of them the same; Opus: two small ones, the rights sound, no test weakened, nobody newly sees what he should not. All reproduced and fixed, above.
**Each round of fixes** was read alone, by two fresh Astra sessions and a fresh Opus, blind: round 1 (`29e03323d4`), round 2 (`e9127a71cb`), round 3 (`cb0f7dc46f`). Their finds are above or filed. After round 3 no reader found a right gained or lost. The last small card fix (`737440c192`) was read by the same three seats: the mouse guard sound; the names' way back up, above.

## What was not walked, and why
- The last small card fix (the names by whole lines; the mouse on the ✕ question): its own browser tests, red before and green after, no walker.
- His iPhone, a real finger and Safari's own keyboard: his look. The phone was WebKit at 402, some touches in Chromium.
- An input holding people of two squadrons: nobody can make one today (`shared-entry`, D4568).
- A shared input on a published day: walked for a Meeting (B7, before the fixes), not for each kind, nor again after them; the fixes do not touch the published record.
- How often a filer's name moves on inputs stored before this job: demo data (D56).
