# A look-only design choice is homed in its job's item and plan — the plan (chat 257, 4 Dec 26)

The first part of [RULES-PAGES-TIGHTEN], on his D3241, D3243 and D3244. His scope for this chat: the change to the
document check, and the rewording of the recording steps — the head of `DECISIONS.md`, `.claude/rules/record-decisions.md`,
`.claude/rules/doc-structure.md`. **No line on a rulings page is moved or reworded here:** that part (the lines already
on the pages for unbuilt work, the chains restated) waits for the batch. Branch `claude/rules-homes-255`, cut from
`claude/docs-pictures-234`; live only on his "merge live", and only after pull request 882.

## 1. What changes for a chat that records a ruling

| His ruling | Before | After |
|---|---|---|
| D3241, D3243 | every live ruling is stated on a page that loads, or the check fails | how ONE screen looks — a size, a place, a word, a count — for one piece of work is written in that work's backlog item (and plan) with its number; its full row's last cell opens `Look only: [ITEM-ID]`; no page line |
| D3243 (1) | — | the sorting test is written into the steps: who may do what, what is saved or recorded, how every screen behaves → the page; one in doubt → the page |
| D3243 (2) | — | once the item has left the backlog, the check takes the choice only if a test names its ruling; so an item cannot be archived before that |
| D3243 (3) | — | any chat that changes or checks a screen opens that screen's job item and plan and searches the full rows for that screen first |
| D3244 | a ruling changed in part stays live with a `NARROWED` mark, and every line naming it cites its changer | the usual way: the new row states the whole rule as it now stands, the old one is marked `REPLACED BY` and leaves for the archive, a fresh reader checking the pair; the mark route stays only where one row cannot restate the old ruling whole |

## 2. The document check — what is built

- `docsize-rulings.mjs`: `LOOK_ONLY` (the mark, the opening words of a full row's last cell), `lookItemOf`, `itemTexts`
  (the backlog's items, each to its next heading, code blocks skipped), and `pageDebts` takes the backlog's items. A
  live ruling of a page with the mark owes: its item naming its number, while the item is in `OUTSTANDING.md` (a test is
  not enough then — the work is unbuilt); a test naming it, once the item has left. Without the mark nothing changes.
- `docsize.mjs` and `backlog-archive.mjs --rulings` read that one way, each with its own words for the two new failures;
  `docsize.mjs` also prints a note naming every look-only choice a change adds, for whoever reads the change.
- A plan the row names in backticks is already held by the homes check (a new row's Markdown home must mention its
  number) — unchanged.
- Archiving an item: `backlog-archive.mjs <ID> --homes …` already runs the check afterwards and puts everything back if
  it fails, so an item holding a look-only choice no test names cannot leave. Tested, no new code.
- Tests, written first and seen to fail: `docsize-selftest.mjs` — eight gate cases, four mover cases, eight direct cases.

**Decided here (technical, the agent's):** the mark sits in the last cell, where a row already names its homes, and must
open it — a deliberate, greppable declaration (`grep -h 'Look only: \[' .claude/decisions-full/*.md`). The item is
required; a plan only where the row names one, since small jobs have none. The check cannot tell a look from a rule —
it never could read meaning — so the sorting is the recorder's, and the note puts each one in front of the reader.

**Looked at, left as it is (D3243's last sentence):** the check's rule that a line stating a ruling cites every live
ruling marked as changing it. It stays, and it still applies when the changer is a look-only choice: exempting it would
let a page line go stale silently. What cuts its cost is D3244 — a new ruling restates the old whole, the old leaves,
and the lines cite one number; the chains already on the pages are the batch part's.

## 3. The recording steps — what is reworded

- `DECISIONS.md`, the head: the "how the rulings are kept" paragraph (the look-only exception to D136, and restating as
  the usual way), step 2 (D3244), and one new paragraph, "A look-only design choice", the full statement of the route.
- `.claude/rules/record-decisions.md`: the home rule and "never the backlog alone" take the exception; the D201 section
  opens with D3244; the check before asking him gains the screen's job notes.
- `.claude/rules/doc-structure.md`: what a chat reads, the homes table's ruling row, and "when it leaves".
- Pointed, not reworded beyond the fact: `raptor-port/docs/how-we-work-when-needed.md` §The rules diet (what is done),
  `raptor-port/docs/doc-budget.md` (the check's description), the [RULES-PAGES-TIGHTEN] item.

## 4. Left for him, and for the batch part

- **One line of the general rulings page** still ends "until then each ruling keeps its page line" [D3241, D3243].
  After this goes live that half-sentence is out of date. Not touched, on his word; put to him with the look.
- The batch part: move the page lines for unbuilt work to their items (each row then takes the mark), restate the
  chains, lower each page's limit.

## 5. Checks

The self-test of the check (`node scripts/docsize-selftest.mjs`), the check itself (`npm run docsize`), GitHub's run.
The bug check's tier: NONE — no app code, nothing a person sees in the app. A rules-diet step that rewords rules:
Astra and a fresh Opus each read the whole change blind (D1738) before his look.
