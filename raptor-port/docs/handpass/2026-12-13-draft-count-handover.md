# Evidence sheet — [DRAFT-COUNT-HANDOVER], the FULL bug check (chat 378, 13 Dec 26)

Branch `claude/draft-count-handover-360`, pull request 965. Built in chats 360–372 (the heading in fixed places, the
History button, "To sign" / "To publish", and the count rebuilt as "known state against now" by a fresh Fable, red
first). This sheet is written DURING the check; a blank cell is a row not yet walked.

## 1. The eight answers and the tier

| # | Question | Answer | Why |
|---|---|---|---|
| 1 | Money, or how many count as present | NO | Counts changes, not people; no OIL figure, no availability read or written (the count reads the history only). |
| 2 | The published record | YES | It reads a published day's state: "N pending" with its gold dot, an unseen publish counts "1 new" (D3957), the issued face's History button (D3959), "To sign" / "To publish" on the line of amendments (D3495). |
| 3 | Saved data | YES | Two new fields on every history line (`pl`, `pv`), kept by `elogLoad` across a reload. |
| 4 | A shared drawer | YES | One heading builder (`dayStatParts`) placed on Edit Schedule, View-only Sched and the Board, phone and desktop; one count read by the heading, the Day details panel, the window's dots, the top bar's clock and the OG tag. |
| 5 | A new gesture or mode | YES | The History button (the clock alone) opens the window on "All changes". |
| 6 | A new surface | NO | No new screen, window or panel; the heading's parts move into fixed places. |
| 7 | Roles | YES | Each person's own count; a member's door into the window where no count shows (D171, D3959). |
| 8 | The warning list | NO | No warning's words or rules change. |

**Tier: FULL** (YES to 2, 3 and 7). Security read: YES — a member's way into the full change history from View-only's
issued face (D1411; what one person can see of another is unchanged — D169 already lets members read all of it).

## 2. The rulings that apply (the sweep — each checked against the running build)

In the app's words; "Result" is filled by the walk (PASS / FAIL with its picture, or the test that carries it). Full
rows: `.claude/decisions-full/scheduler.md`. No clash between them found: D3501 replaced D3467, D3964 replaced D3963
(both archived); D3466 and D3954–D3957 narrow D170 / D338 and are stated beside them on the scheduler page.

| Ruling | What it says, in the app's words | Result |
|---|---|---|
| D3466 | A change you had seen, put back by someone else (Undo or by hand), shows "1 new"; a change and its put-back you never saw, nothing; your own put-back, nothing; a seen sign-off cleared by another; a Redo of a change you saw undone; members too, each their own | |
| D3954 | Your own change that someone else puts back shows "1 new" | |
| D3955 | A place someone else changed that you change yourself before seeing theirs is not new; the place their change left still counts | |
| D3956 | One changed input counts once, as "pending" does | |
| D3957 | A day someone else published that you have not looked at since shows "1 new" | |
| D170 / D118 / D3461 / D3462 | A move counts one; a change and its Undo, or a move put back, count nothing whoever made them — no "N new", no gold dot; the window still lists both lines; "Mark all as seen" clears your own "new" only | |
| D338 / D3501 | One count a day in one place: "N pending", else "N new", else the History button; never "N changes"; the history outlives a sign-out and a reload | |
| D3964 | The heading's "N new" in "N pending"'s look on all three pages; the window's NEW tags, the clock's number and the gold dot unchanged | |
| D3960 (look only) | The Day details panel: "N new" when something is new to you, otherwise no count | |
| D3958 (look only) | The window's "New to you" tab counts its lines, not matched to the heading | |
| D171 / D3959 / D3962 (look only) | A member opens the window from the day's count or its History button, on View-only's issued face too (iPhone: the clock at the left of the second row; PC: before the version tag; heading no taller, 73 / 42; opens on "All changes"); the admin's top-bar clock on Edit Schedule only | |
| D3961 (look only) | View-only's "Working draft" chip stays gone | |
| D3502 (look only) | The History button is the clock alone, in the quiet count's grey, no word | |
| D3494 / D3498 | One heading in fixed places on the three pages, phone and desktop; its height never changes with the day's state (only the line of amendments may wrap) | |
| D3495 / D3497 (look only) | "To sign" / "To publish" on the line of amendments after the waiting amendment, never on the issued face, the same spot on all three pages | |
| D3496 (look only) | The Board's day section in the week's order: what waits, selector, ⓘ; version tag and Unpublish left, Publish right; Signed; the line of amendments; the sign-off boxes last | |
| D3493 (look only) | On a phone a day not yet published does not grow a line after a change and its Undo | |
| D169 / D211 | Members see the full change history, read only | |
| D785 | A scheduler is always an admin — no scenario for a scheduler who is not | n/a |

**Readings to show him (lesson 32), each with a case on each side:** the build's (a)–(f) (the item's "Chat 372" line),
and `npm run readings`' flag that D3964, D3960, D3957 and D3494 name an "agent's reading" not marked open — §7.

## 3. The roll-call

The thing: the day's one count ("N pending" / "N new" / the History button) and the "new to you" behind it.

| # | Where the app draws it | SHOWS (count / History button as ruled) | USABLE (press opens the window on the right tab) | PAINTED beside / over it | Walked |
|---|---|---|---|---|---|
| R1 | Edit Schedule's day heading, desktop (admin) | | | | |
| R2 | Edit Schedule's day heading, phone (admin) | | | | |
| R3 | View-only Sched, working copy of a day not yet published (member; admin) | | | | |
| R4 | View-only Sched, a published day's working draft (member; admin) | | | | |
| R5 | View-only Sched, a published day's issued face — the History button only (D3959, D3962), phone and desktop | | | | |
| R6 | The Scheduler Board's day section, desktop | | | | |
| R7 | The Scheduler Board's day section, phone | | | | |
| R8 | The Day details panel (ⓘ) on each of the three pages — "N new" or no count (D3960) | | | | |
| R9 | The changes window: day picker's gold dots, "New to you" / "All changes" tabs, NEW tags, "Mark all as seen" | | | | |
| R10 | Edit Schedule's top-bar clock number (admin only, Edit Schedule only) | | | | |
| R11 | The OG corner tag on a puck (a day not yet published; week and board) | | | | |
| R12 | History mode's gold dots on changed details | | | | |
| R13 | A look at an older version or a saved plan (edit surfaces' eye look) — no count, no History button | | | | |
| R14 | The next-week peek | | | | |
| R15 | "To sign" / "To publish" on the line of amendments (D3495, D3497), three pages | | | | |
| R16 | After a reload, a sign-out and back, a week change and back | | | | |

## 4. The five sizing lines (§7.0)

1. **Type:** A (one count, "known state against now", read by every surface), D (that count and the History button
   drawn by the heading on three pages, the Day details panel, the window's dots, the top bar's clock and the OG tag),
   E (the heading's parts moved into fixed places — an approved drawing), G (two new saved fields on every history line;
   orders around publish, Unpublish, Undo, Redo, a reload, a sign-out), H (each person's own count; a member's door
   from View-only's issued face), C (the History button).
2. **What only a walk can find here:** a surface that places the parts on its own (Edit Schedule's week, the Board's
   day section, View-only's two faces, at each size) drawing a different count or no button; the button pressed on
   each face and the window opening on the right tab; the heading's height across the day's states on a phone (D3493,
   D3498); counts across two real people signed in one after the other, with real drags, Undo and a hand put-back (the
   tests call the writers straight); a reload and a sign-out reading the saved `pl` / `pv` back; WebKit's own drawing
   of the selector beside the clock. Carried already: the count's arithmetic in `changes-fresh.test.ts` (42) and the
   heading's in `draft-count-fresh.test.tsx` (20), `draft-heading-places.test.tsx`, `draft-heading-count.test.tsx` —
   each to be checked and named in §6, never in place of a surface.
3. **The ledger:** the closest row is 11 Dec 26's FULL check of the count's first form ([DRAFT-COUNT-AFTER-UNDO], pull
   request 922): Astra 30 and Fable 39 scenarios, combined 43; five Sonnet walkers on one frozen build, both sizes; it
   found 4 faults in the change (a publish taken back by Undo still cut the netting; a sign-off's and a publish's Undo
   left sign-off lines counted; a move out and in counted 4 not 3) and readings for his look; a walker cost 0.36–0.61
   million tokens. Order faults (publish / Undo / sign-off) are where that walk found its faults.

4. **The walk chosen:** chat B's (chat 379), after combining the two lists below.
5. **After the walk:** its row in `docs/walk-ledger.md`.

## 5. The scenarios (Astra and a fresh, blind Fable, combined) and the orders walked

Designed blind, each on an exported copy of b13ce9734 with this branch's handoff block taken out (chat 378, 13 Dec 26),
from one brief (`docs/superpowers/briefs/2026-12-13-draft-count-full-scenario-brief.md`): a fresh Fable 5.2, 33
scenarios (`…-scenarios-fable.md`); GPT-6.3 Astra, 35 (`…-scenarios-astra.md`). Both put first, independently, an Undo
whose one step touches two days that are not neighbours. Combined: chat B.

## 6. The cases carried by a test (each with its test and what it proves)

## 7. The open readings — a case on each side, shown to him

## 8. Pictures

## 9. Break tests

## 10. Errors seen

## 11. What was NOT walked, and why

## 12. The code reads

## 13. Findings and dispositions

## 14. Gates
