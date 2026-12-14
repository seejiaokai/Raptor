# U5 read — GPT-6 Astra (codex, gpt-6-astra, high, read-only; exported copy D:/cx/u5r-astra of 3b90152d3; its -o file, saved by the host, 2 Dec 26)

Model: GPT-6 (Codex; exact runtime variant not exposed).

**No confirmed findings.** I did not establish a concrete U5 failure warranting a failing proof test. This is a static code review, not a runtime pass or release approval.

I read the supplied change, the touched files, the named tests, and the relevant callers against the review brief, contract and rulings. I did not consult another reader’s report or walk.

The review covered these objects and their production paths:

| Surface | Visible sign and working gesture | Writers, readers and consequences checked |
|---|---|---|
| “View only” inside “From other squadrons” | Counted fold; short person row; page’s access choices, Save and Cancel | Access changes, suspension, role changes and removal; membership, both nested folds, unseen-change checks and bell landing |
| Named foreign rows and their home-squadron copies | Callsign, squadron, seat, CAT, permitted role/access words; row opens in the pressed place | Plan grants, master status, archive/delete and home changes; search deduplication, editor placement, counts and privacy |
| Outgoing and Incoming | Whole counts, date order, posting tags and full People controls | Posting set/change/undo, future Add/Restore, all four outgoing outcomes and midnight; group membership and existing dated roster readers |
| People and Archived | People count and Showing line; full editor; archived restore/delete controls | Account and person changes, archive/restore/delete, Undo/Redo; exclusion of movers and retained archived-row behaviour |
| Waiting and Add a person | Requests and their access controls; Add form under the top row | Approval and creation paths; search leaves Waiting intact and does not disturb the page’s group order |
| Search, Filter and headings | Matching rows, lit tick count, empty messages and fold buttons | Display state only; remembered fold choices, held unsaved work and the two separators |
| Bell and navigation | Current destination ringed and brought into view | Notification landing, “Edit on” route, squadron changes and hidden Admin panels; current membership and hiding filters |
| Other consumers | Posting tags and dated availability | Leave War approvals, schedule, ALL AVAIL and roster readers; no dependency introduced on Users’ display grouping |

The roles considered were home admins, foreign Plan holders, master admins, View-only members, people without sign-ins, suspended accounts and the signed-in person’s own row, across 142, 149 and 150. I also traced changed viewer rights, live/archived/deleted people, and placeholders excluded from the lists.

The following scenarios were ranked from the most specialised surface. Their outcomes were assessed from code; **none was executed**.

| Priority | Setup and action | Required result; observation that would disprove it |
|---|---|---|
| 1 | Open a foreign row in either copy; change its named/View/none standing without redrawing; press Save or an access choice | Refusal note and no write. Any granted or retained right from that stale press would disprove correctness. |
| 2 | Open View only, make an unsaved choice, then fold its parent; separately hide the row before another admin changes its standing | Folding cancels silently; the changed hidden row returns closed. Surviving stale choices, a write or an inappropriate note would disprove correctness. |
| 3 | Open a home-fold copy, change its access choice, search for it, then clear | One matching copy; editor follows into the block and returns with its choice. Duplication, lost choice or a second editor would disprove correctness. |
| 4 | Close both nested folds and apply hiding filters; tap the person’s bell line | Current destination opens and rings; hiding search/ticks clear. A hidden ring or landing in an obsolete group would disprove correctness. |
| 5 | Set future incoming/outgoing dates; edit, undo and cross midnight with the page open | Exclusive moving-group membership before the date; correct next-draw destination afterwards. Duplicate/missing rows, wrong counts or premature availability changes would disprove correctness. |
| 6 | Reach the posting date for the last admin who can sign in | Posting remains held; person leaves Outgoing for People with the held explanation. Losing the protected admin or retaining a future-posting group would disprove correctness. |
| 7 | Empty each new group using Filter; search and clear; combine Waiting, Archived and Add | Whole counts, required empty wording, restored fold choices and correct order. Duplicate empty-message identifiers or missing headings would disprove correctness. |
| 8 | Use Escape with Filter open, an armed Delete, or an editor whose person changes place; navigate away and back | Correct dismissal order, sensible focus destination and existing unsaved-work rules. A write, wrong-copy focus or revived stale editor would disprove correctness. |

Explicit negatives: I found no foreign sign-in disclosure through the new rows or their search matching; no missing stale-standing check for the home-fold copy; no duplicate People/mover membership; no replacement of the full mover editor with reduced controls; and no changed test assertion that I could demonstrate masks a U5 defect.

**Tests: NOT RUN**, as instructed for this read-only review. No proof test or test output is supplied because no concrete failure was established. No files were changed.

I could not verify rendered spacing, phone hit areas, scrolling, actual browser focus, or runtime event timing. Transfer, U6’s jumps and KR’s future behaviour were excluded as the brief requires.

Rulings: none this session.