Fable 5.2, thinking high (set by the host), in the fresh Opus seat. Not opened: the four `2026-12-18-spent-lines-step1-astra*.md` files (their diffs were skipped; only their names appeared in the file list), anything under `D:/raptor-work/469/`, the other reader's report, and the body of commit 81b86e7968 (only its subject line, which my start-up context showed). Read-only: no file changed, nothing committed, no inline or encoded Node.

**Result: one medium finding, five low, no live rule lost outright.** The change does what D4232 asks: every changed line traces to one of the two searches, and each "finished" condition I checked is finished.

## Findings

**1. Medium — general page line 29 (D3244 / D3448): "another page's" has lost what it referred to.**
- Old: "a fresh-chat trial restates one small, low-risk page's old chains …; no job restates another page's until he has those figures, then says go".
- New: "No job restates another page's old chains without his go for that page [RULES-CHAINS-RESTATE]."
- Failure: a chat working on one rulings page (say the Leave War's, 203 chains) can read "another page's" as "pages other than mine" and restate its own page's chains without his go. D3448 and the backlog item ("each further page waits for his go") require that go, and a rewording-only diet step can otherwise go live without his "merge live" (D3603).
- Cause: the trial sentence that gave "another" its meaning was removed (rightly — the trial ran 9 Dec, pull request 931).
- Fix: "The old chains already on the pages are [RULES-CHAINS-RESTATE]'s. No job restates any page's old chains without his go for that page [D3448]." Keep the last sentence as it is.

**2. Low — when-needed guide line 29 and general page line 152: D3399's two readers for a ticked move are no longer stated.**
- Old when-needed: "Opus moves only the ticked lines, word for word, read blind by Astra and a fresh Opus". Old general page: "each step read blind by Astra and a fresh Opus".
- New: "Only the lines he ticks may leave that way, word for word, as an exception to D136." The two-reader sentence now covers only moves to the register.
- Failure: if he rules a new ticked round, the chat finds no reader rule for it and falls to the guide's own "text moved whole keeps the one fresh Opus reader", so Astra's read is dropped. D3399 is live, still cited, and its rule sentence requires both.
- Fix (when-needed line 29): "Only the lines he ticks may leave that way, word for word, Astra and a fresh Opus each reading the move blind, as an exception to D136."
- Dormant until he rules a new round, hence low.

**3. Low — general page line 58 (D3942): a standing rule no row states.**
- New: "Changing the loader changes Astra's working guide, so Astra and a fresh, blind Opus read the change before it goes live [D3942]."
- D3942's row and the old line are about the loader's first going live (done: pull request 956, 12 Dec). No row says every later change to the script takes those two readers.
- Failure: a chat making a small fix to the loader script takes this as his ruling and cites D3942 for it — a reading passing as his rule, the lapse [READINGS-LAPSE-FIX] exists to stop.
- Fix: delete the sentence (the search's own advice: "Remove the commission to build and review the loader"), or keep it marked "(the agent's reading)".

**4. Low — D3432 is archived while the scheduler page still cites it.**
- `.claude/rules/decisions/scheduler.md` line 292 ends "[D3432, D3434]".
- The brief holds D2024 back for exactly this reason; D3432 was not treated the same. `doc-structure.md` says every page line citing an archived ruling is rewritten first.
- Failure: a scheduler chat following line 292 with the prescribed search of the full rows finds no D3432 row.
- Fix: put D3432's row back live until step 2 rewrites line 292 (it keeps a home there), or change that citation in this step.
- The document check passes either way.

**5. Low — project guide line 127 (New modules short form): "and" became "or".**
- Old: "never its own store, storage seam and undo". New: "No separate store, storage seam or undo."
- The rule bans the three-part pattern; `docs/undo-contract.md` §5 item 4 requires a new module to implement and register its own store. The rewritten full text in `guide-full.md` still says "and".
- Failure: a chat designing a module from the short form puts its state into the scheduler's store.
- Fix: "Never its own store, storage seam and undo." (+3 characters; the line goes from 347 to exactly the 350 limit.)

**6. Low — project guide line 47 (Delegate frugally): a fragment with no subject.**
- New: "Only small, fully specified fixes (Opus reads, D588, D3472)." It can be read as "delegate only small fixes to anyone", against Astra and Fable building.
- Fix: "Sonnet 5.5 walks, checks, doc chores, no bug reads, small fully specified fixes only (Opus reads, D588, D3472)." This is one character shorter; the line is at exactly 350 now.

## Two smaller notes, not ranked
- General page line 96: "The order covers the running app, the readers the plan and the code." can be read as a list of three things the order covers. Clearer: "The order covers the running app. The readers cover the plan and the code." The old line had the same shape.
- Seven live full rows (D3380, D3393, D3394, D3397, D3399, D3434, D3441) give their home as "the [RULES-PAGES-TIGHTEN] line". That tag is now on neither rewritten line; a search by D-number still lands.

## Checked and found sound
- **Conditions met:**
  - Chains trial done (931).
  - Tracker page trial done.
  - Rules loader live (956; `scripts/astra-rules.mjs` on main).
  - [CHK-ROUTE-2A] archived, and the checklist does send walks to §2a whole.
  - Readings checking fix live (863, 866); the standing rule is `DECISIONS.md` "A reading", reached from `record-decisions.md`, `ui-design.md` and `raptor-executor.md`.
  - [OIL-SEATS-CAN-EARN] live (425).
  - Database-readiness phase 7 done.
  - Command layer step 2 built and live.
  - My Programme's tested build is in git history.
- **The D2611 removal protects nothing further:** its "until the fix is live" has passed, and the new line keeps the audit of old words.
- **Three archived rulings:**
  - The rows moved byte for byte, apart from the SPENT mark.
  - D3307: pull requests 901 and 902 merged; its report was answered by D3312.
  - D3392: 918 and 925 merged; the Astra round-2 read its row kept owed was done 8 Dec, no findings.
  - D3432: the seven lines are in `docs/archive/scheduler-page-lines-2026-12-08.md`.
- **Dropped citations:** D391, D832, D1556, D3475 and D4002 are archived as spent, and D121 as replaced by D1014. D390 (5) covers the guide's short forms. The Tracker line's new wording matches D1014.
- **Pointers land:**
  - both seams files' §Architecture and §The project guide's map row;
  - `bug-check-order.md` §With the Claudex loop;
  - `doc-budget.md` §5;
  - `guide-full.md` §Write his rulings down at the moment (it holds the examples);
  - §Settled before this list on both area pages.
  - No live pointer names the three renamed headings.
- **Rule files:** the `bug-check.md`, `record-decisions.md`, `doc-structure.md` and `plain-language.md` rewrites change no instruction.
- **Sizes:** `npm run docsize` passes. The general page is 54,236 of 54,525 bytes, down 288. Every file is smaller except `bug-check.md` (+4 bytes) and `guide-full.md` (+75).
- **Bulk added to always-loaded lines, all from cited rows:**
  - the D54 line's reason and its demo-data sentence (already loaded through `bug-check.md` and the D22 line);
  - the register-move sentence on line 152;
  - the D1014 exception on the Tracker line.
- **No damage:** no character or line-ending damage in the diff.
