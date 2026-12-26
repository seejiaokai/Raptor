<!-- GPT-6.3 Astra, chat 397, 14 Dec 26: its round-4 report, word for word (codex exec -o). Order: D:/raptor-work/397/fix4/order.md. Tokens: 15,893,368 input (15,508,096 cached), 26,583 output. -->

## Chat 397 — READY FOR INDEPENDENT REVIEW

Round 4 is complete on `claude/draft-count-handover-360`. **518 tests passed across 30 files. No failures.** Nothing committed or pushed. The handoff remains untouched.

### The rule for each kind of place

What you last knew is the result of your latest change there, or the latest change you marked seen. If neither exists, it is the value before the first recorded change.

| Place | Compared with now |
|---|---|
| A cell, note or switch | Its current value on the schedule. |
| A row or formation | Whether it still stands. A new or removed row accounts for its contents. |
| A seat or group of people | Who stands there now. A move counts once, as does replacing one person in a seat. |
| An input | Whether it stands on each day you knew it on. Its details count together, with membership changes counted separately. |
| A sign-off box | The person or empty box actually shown. An edit that invalidates a signature adds no separate change. |
| A hidden warning | Whether the same warning still exists and its hidden state differs. |
| A published version | The issued versions still standing after publication, withdrawal and reversals. |
| An action without a place | Its own history line, until seen or undone. |

Undo and Redo use their own seen state throughout.

### Before and after

All 14 supplied failures reproduced before the fixes. All three supplied controls passed throughout.

| Item | Before the fix | After |
|---|---|---|
| D1 | Thursday remained 1 after marking seen. Tuesday could show 1 with no new line listed. | Pass |
| D2 | All three cases returned 2 instead of 1. | Pass |
| D3 | Thursday dropped to 0 instead of staying 1. The additional title, time and people cases failed too. | Pass |
| D4 | Tuesday returned 1 instead of 0. | Pass |
| D5 | Thursday and the clock returned 0 instead of 1. | Pass |
| D6 | Removing the first row returned 1 instead of 2. | Pass |
| D7 | The vanished warning left 1 instead of 0. | Pass |
| D8 | Tuesday 0, Thursday 1 on the first run. The Leave War filed the moved leave under a new identity. | Pass, test only |

I also caught and fixed a case during this round where an unseen signature disappeared from the count after an unseen edit and its Undo. That test initially returned 0 instead of 1.

### What changed

| File | Change |
|---|---|
| `src/ui/changesmodel.ts` | Corrected the comparisons, input presence, filing, warning ownership and sign-off history. |
| `src/engine/editlog.ts` | The day and week include moved details and their reversals. Saved sign-off results survive reload. |
| `src/engine/validate.ts` | Retains the distinct rows behind merged warnings. |
| `src/engine/warnhide.ts` | Shares the warning ownership and saved-place rules between writer and reader. |
| `src/state/changelines.ts` | Records whether a hidden warning belongs to one row or several. |
| `src/ui/draft-count-fix4.test.tsx` | 30 permanent tests, including the supplied proofs and controls. Removed the twelve temporary proof files after they passed. |
| `docs/data-schema.md` | Restored the missing explanations, corrected the count reference and documented the saved boxes. |
| `docs/data-model.md` | Added the saved boxes to the history field list. |

**D2 implementation choice.** I saved the four boxes as shown after an action. The preceding values come from reading the history in order. This avoids storing the same starting values twice. Blue/Red answers, templates and sorts follow the same rule because the recording reads the actual boxes regardless of the kind of action. Undo and Redo record their results too.

**Tidiness.** Completed the requested cleanup in the changed lines. The older one-person input format still has tests that exercise it, so I retained compatibility in one shared reader. Older warning lines without recorded ownership retain their previous fallback. No window wording or layout changed.

### Checks

- **PASS** — the requested combined Vitest run from `raptor-port`, with adjacent history, warning, sign-off and count tests added. **518 passed, 0 failed.**
- **PASS** — focused TypeScript check with no output emitted.
- **PASS** — document check. It reported 35 excess lines deferred under D29.
- **PASS** — Git whitespace check.
- **NOT RUN** — app build, browser tests and full suite, reserved for the host as instructed.

The existing backlog and browser-test changes were left untouched. The fresh independent reads remain with the host.

**Open items:** D7's interpretation still goes to him as requested. No implementation blocker remains.

**Rulings:** None this session.
---

<!-- Its follow-up in the same session (order D:/raptor-work/397/fix4/order-b.md: the two inputs guards the chat's unit run found red). Tokens: 18,155,869 input (17,748,352 cached), 29,220 output — the session's running total. -->

**Chat 397 — ready for independent review.**

Both reported failures reproduced and fixed.

- History now checks the squadron in view separately for each day. No allowance added.
- Registered the history reader under RECORDS. Extended the guard to recognise the day-specific lookup and registered its existing SANS reader too.
- Added a regression test proving that a 149 input’s details stay out of 142’s history lookup. It failed before the fix and passes now.

**Checks — 285 passed, 0 failed across 18 files**, including both guards and all the count tests from the previous run.

Nothing committed or pushed. No build or browser tests run.

**Rulings:** None this session.