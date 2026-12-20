# Check each failing test against the owner's rulings (chat 389, the Astra look-back)

You are a fresh reader, read-only, in `D:/raptor-work/389/repro` (a copy of commit d4cf3f72b). Another reader wrote the
tests `raptor-port/src/lookback/<READ>-*.test.ts` (`<READ>` below); each fails today. A failing test proves only that
the app does what the test says it does — not that the owner's rules require something else. Your job is that second
part.

For each test file:
1. Read the test: what it sets up, what it does, what it expects.
2. Find the ruling(s) it relies on — the rules pages `.claude/rules/decisions/*.md` and the full rows
   `.claude/decisions-full/*.md` (search: `grep -h '^| D2948 |' .claude/decisions-full/*.md`). Read the full row, and
   check whether a LATER ruling changed it (its row's first cell says REPLACED, NARROWED or ANSWERED; also search
   `DECISIONS-ARCHIVE.md` and `OUTSTANDING.md` for the subject).
3. Decide: **REAL** — the rules require what the test expects; **NOT A FINDING** — say which: the rules allow what the app
   does today, a later ruling changed it, the harm lives only in data already stored while the code is right going
   forward (D56), it needs a scheduler who is not an admin (D785), or the backlog already holds it as ruled to wait
   (name the item and ruling); **UNSURE** — what the owner would have to decide.

Change no file. **Your final message:** a table — test file, REAL / NOT A FINDING / UNSURE, the ruling(s) with their dates,
and one line of why; then, for each REAL one, how much harm it does a person (High / Medium / Low) in one line.
