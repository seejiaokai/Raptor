# Tests brought in line with D3164 (no posting out with nothing picked)

Worktree: chat-227-handoff-b398e2, branch claude/msq-s2-u6c-242. Only test files changed (18). Nothing committed or pushed.

Classes: A = the no-choice posting was set-up only, so it now uses a real outcome. B = the case was about the no-choice
posting itself. Where it is about how the app still READS one, the posting is written with the store's
`setPostOut(id, date, 'none')` and labelled practice data (D56). Where it is about MAKING or CHANGING one, it is rewritten
to pin the refusal. C = a UI tap on the lit chip expected it to un-choose.

No assertion was loosened and no case was deleted. Every rewritten case names D3164 in its title or in a comment.

## Per file

**src/leavewar/allavail-sans-posted.test.ts** (2 cases, B-read)
- "posted out with no outcome … out from the date": `postOut(…, 'none')` → `setPostOut(…, 'none')`, renamed "a posting stored with no choice (practice data …)". Same availability expectations.
- "a SANS man posted out with no chip chosen …": same change and rename. Same expectations.

**src/leavewar/d2328-read.test.ts** (1, B-read)
- "no chip posting (Fri): in Thu, out Sat": now written with the store, renamed "stored with no choice". Same expectations.

**src/leavewar/msq-war-pb1-pb2.test.ts** (2, B-read: the bell's worked-out line for a Plan holder)
- Both PB2 cases: `postOut(osprey, 16 Jul, 'none')` → `setPostOut(…)`. The header comment notes D3164. Same expectations (the line survives `unitsLoad`).

**src/leavewar/multi-sqn-fixread2-war.test.ts** (1, A)
- "control: Hunter in his own war posts out a 142 man": 'none' → 'overseas' (still to come, so nothing runs). The expectation is unchanged: true, and a posting saved.

**src/leavewar/multi-sqn-fixread3-retract-moved.test.ts** (4, B-read)
- Added a local `post()` helper: it writes 'none' with the store (practice data) and sends every other outcome through the door.
- "outcome none: …one 'taken back' line" (inside the loop): renamed "a posting stored with no choice (practice data)". Same expectations.
- "not reloaded …" and "reloaded …" (another tab): the posting is now stored. Same expectations (0, then 1).
- "the 'off the manpower' line … away and back": stored via `setupBack(…, 'none')`, renamed. Same expectations.

**src/leavewar/multi-sqn-job2-warbell.test.ts** (3, A, one shared setup)
- Setup `postOut(osp9, 1 Sep, false)` → 'overseas'. The test never reaches 1 Sep, so nothing runs. The comment is updated. All three expectations are unchanged.

**src/leavewar/onedoor.test.ts** (1, B-read)
- "D326 … 'posted out 10 Jul' on his row": rocky's posting is now stored (`setPostOut`), renamed with a comment. The tag expectation is unchanged; the SANS half still goes through the door.

**src/leavewar/postout-notice.test.ts** (2, B-read)
- Added a `storedNone()` helper. The describe block is renamed "a posting stored with no choice (practice data)". The header comment is corrected: no door makes one since D3164.
- "before its date nothing; … fourteen days later, gone": stored. Same expectations.
- "an admin posted off the manpower is not told …": stored and renamed. Same expectations.

**src/leavewar/postout-takeback.test.ts** (6 cases)
- Added a `storedNone()` helper. The header comment is corrected.
- "off the manpower: … read, it is taken back" (B-read): stored. Same expectations.
- "12: off the manpower undone, then set again" (B-make): old was set again with none → true, and the line comes back unread. New: set again with none → **false**, nothing written, no line back. Then set again with Overseas Sqn: its line comes back unread (that expectation is kept).
- "code read 2: … sees it UNREAD when set again" (B-make): Hex sets it again with none → **false**, nothing written. Then with Overseas Sqn: Saber's line is back, unread (kept).
- "another outcome on the same date (SANS → none)" (B-change): old was true, with the SANS line gone and an "off the manpower" line unread. New: **false**. The posting stays SANS, he stays SANS, the unread "now SANS" line stays, no "taken back" line, no "off the manpower" line.
- "off the manpower, read, its date moved" (B-change of a stored posting): moved with none → **false**, its line stands, nothing taken back. Moved with Overseas Sqn picked: no line until the new date, and the worked-out line is taken back (the original expectation is kept).
- "the admin who changed it … the 'off the manpower' line comes to him unread" (B-change): old was SANS → none true, with a new unread line. New: **false**. Only his read "now SANS" line remains, still read.

**src/leavewar/sans-unfiled.test.ts** (1, B-change)
- "read, then the posting given another outcome after it ran": old was 'none' → true, his SANS line gone and one plain unread line. New: 'none' → **false**. He is still SANS, his SANS line stays, there is no plain line, unread is 0, and Saber gets nothing.
- Why not use a real outcome: I tried Overseas Sqn. Because the posting has already run, it archives him at once and he then has no bell lines at all, so the case's subject would change. That is recorded in a comment.

**src/leavewar/sans-words-156.test.tsx** (1, A)
- "E, another outcome": 'none' → 'overseas'. The date is still to come (today is 15 Jul, the posting 17 Jul), so only the SANS posting goes. The expected words are unchanged ("You're no longer posted out as SANS." plus the hidden-availability line). Renamed "E, another outcome (Overseas Sqn)".

**src/leavewar/ui/msq-s4-posting.test.tsx** (1, C)
- The `it.each` row `['none', 'po-overseas']` (tap the lit Overseas, expect none) is removed from the table.
- In its place is a new case, "the lit Overseas Sqn tapped again stays lit (D3164)". The chip is still pressed after the tap, and the posting is 'overseas'.

**src/leavewar/ui/po.test.tsx** (3)
- "an admin taps a day … the struck day manages it" (C): the lit `postout-overseas` tapped again. Old: poArchive false, outcome 'none'. New: still lit, poArchive true, outcome 'overseas'.
- "a custom date typed into the picker" (C): lit `po-overseas` tapped. Old: poArchive false. New: still lit, poArchive true, outcome 'overseas'.
- "Post out sheet: Delete arms a second tap; tapping it again backs out" (C): the armed Delete tapped again now keeps the question up, with nothing written. The card's **Cancel** backs out, and the posting is still 'overseas'. Renamed.
- A store-level comment ("the custom case: switch off") is corrected to say the store still writes it as practice data and no door makes one (D3164).

**src/leavewar/ui/postout-date-delete.test.tsx** (2)
- "backing out — a chip tapped instead" (C): the lit Delete chip tapped now keeps the question up, with nothing saved. Another chip (Overseas Sqn) tapped is the back-out. The original expectations follow: date back on 20 Jul, to 19 Jul, still 'delete', not deleted.
- "a posting that is not a Delete still saves a past date at once" (A): 'none' → 'sans'. SANS keeps him on the roster. The expectation is unchanged (to = 14 Jul, no question).

**src/state/msq-s2-u2fix4-moveday.test.ts** (6, A)
- Mako's postings (25th and 20th, used as "a door about another man") go from 'none' to 'overseas'. They are dated ahead, so nothing runs. Road names say "Overseas Sqn", with a comment. All expectations are unchanged.

**src/ui/msq-s2-u5-model.test.ts** (≈20 failing cases; most came through the shared `fivePostings` set-up)
- `fivePostings`: Harrier 'none' → 'overseas' on 20 Jul (A). Nothing here reaches 20 Jul, and the comment is updated.
- The tag test (kept, B-read): Harrier's row now expects `outcome: 'overseas'` and 'posting out 20 Jul · Overseas Sqn'. The no-choice reading is kept on **Gannet**, a posting stored with the store: `outcome: null`, 'posting out 20 Jul'.
- "two on one date": Condor 'none' → 'overseas' (A).
- "only the squadron's own men": Hunter 'none' → 'overseas' (A).
- "the day passing": Harrier 'none' past midnight. Stored with the store (B-read), because the case pins that a no-choice man stays on People past his date. Same expectations.

**src/ui/msq-s2-u5-page.test.tsx** (10)
- The `ospreyOut` default goes from 'none' to 'sans' (A). The type no longer offers 'none'. SANS keeps him on People past the date, as none did; names say "SANS (no outcome until D3164)".
- `out` (Fix B) 'none' → 'sans'. The Undo twin's posting 'none' → 'sans'. Mako's self-posting 'none' → 'sans'.
- "Harrier (none), Raven, Merlin, Shrike … past midnight" (B-read): Harrier is stored with the store, renamed "none, stored — practice data". Same expectations.

**src/ui/msq-s2-u6-model.test.ts** (1, B-read)
- "Fix round 3 — a posting out with no outcome stops counting on its date": Harrier is stored with the store, and the comment and name note practice data and D3164. Same expectations (9, 9, "9 people").

## Final counts (run from raptor-port/)
- The 18 files: **18 passed; 634 passed, 1 expected fail (635)**. Before: 70 failed, 564 passed.
- `src/leavewar/ui/po-need-outcome.test.tsx` and `src/leavewar/postout-outcomes.test.ts`: **2 files passed, 34 tests passed**.
- Typecheck (`npm run build`): **NOT RUN**. It builds, and so needs the checks lock. Vitest does not check types; the type changes are small (one helper's union narrowed, two imports added).

## Left failing
None.

## Observation (not acted on)
- In the sans-unfiled probe: a SANS posting that has run, changed to Overseas Sqn, archives the man at once. After that his bell holds no lines at all, so no "no longer SANS" line reaches him.
- That may be intended for an archived man. I did not investigate it. It is outside this job.
