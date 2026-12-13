| Test file | Verdict | Rulings and dates | Why |
|---|---|---|---|
| `R5-4.test.ts` | **REAL** | D3349, D3613 (5 Dec 2026), D3413 (7 Dec 2026) | A place’s name and time zone must be compared with what the row opened with. Undo or another admin’s save changes that comparison, causing a missed or unnecessary discard question. |
| `R5-5.test.ts` | **UNSURE** | D1693, D1699 (5 Nov 2026), D2437 (24 Nov 2026), D3349 (5 Dec 2026), D3368 (6 Dec 2026), D3602 (11 Dec 2026) | Undo must remove an unread notification. The owner must decide whether that also cancels a tap already awaiting confirmation when the input itself still exists. D3368 and D3602 cover a missing destination. |

**Harm**

- **R5-4 — Medium.** An admin can lose an unsaved time-zone change without warning when switching squadrons, or be asked to discard work they never changed.

I recommend cancelling the waiting tap in R5-5 and keeping the work untouched. That would extend the existing protection to withdrawn notifications.

Neither case falls under D56 or D785. I found no ruling deferring either exact case.

Read-only review completed. No files changed or tests rerun.

Rulings: none this session.