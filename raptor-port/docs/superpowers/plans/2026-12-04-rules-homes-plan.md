# A look-only design choice is homed in its job's item and plan — the plan (chat 258, 4 Dec 26)

The first part of [RULES-PAGES-TIGHTEN], on his D3241, D3243 and D3244. His scope for this chat: the change to the
document check, and the rewording of the recording steps — the head of `DECISIONS.md`, `.claude/rules/record-decisions.md`,
`.claude/rules/doc-structure.md`. **No line on a rulings page is moved or reworded here** — save one line of the general
page, on his "Q1 A" (§4): that part (the lines already
on the pages for unbuilt work, the chains restated) waits for the batch. Branch `claude/rules-homes-255`, cut from
`claude/docs-pictures-234`; live only on his "merge live", and only after pull request 882.
**LIVE 4 Dec 26:** pull request 887, merged by chat 259 on his "merge live", `main` brought in first; the batch part (§4) is still to do.

## 1. What changes for a chat that records a ruling

| His ruling | Before | After |
|---|---|---|
| D3241, D3243 | every live ruling is stated on a page that loads, or the check fails | how ONE screen looks — a size, a place, a word, a count — for one piece of work is written in that work's backlog item (and plan) with its number; its full row's last cell opens `Look only: [ITEM-ID]`; no page line |
| D3243 (1) | — | the sorting test is written into the steps: who may do what, what is saved or recorded, how every screen behaves → the page; one in doubt → the page |
| D3243 (2) | — | once the item has left the backlog, the check takes the choice only if a test names its ruling; so an item cannot be archived before that |
| D3243 (3) | — | any chat that changes or checks a screen opens that screen's job item and plan and searches the full rows for that screen first |
| D3244 | a ruling changed in part stays live with a `NARROWED` mark, and every line naming it cites its changer | the usual way: the new row states the whole rule as it now stands, the old one is marked `REPLACED BY` and leaves for the archive, a fresh reader checking the pair; the old one stays live only while a point it still requires is carried by no live ruling (D971's safeguard, kept), or when a later ruling only answers its open point |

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
- Tests, written first and seen to fail: `docsize-selftest.mjs` — eight gate cases, four mover cases, eight direct
  cases; then the two reads' cases, each reproduced on the commit they read before its fix: five gate, two mover, four
  direct (31 in all).
- The item NAMES the ruling only when the number is written out on one of its lines — outside a code span, a code block
  of either fence and an HTML comment; a range that only spans it names nothing (the reads' findings).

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
- Added on the fresh Opus reader's finding 1 — D3243's "any chat that changes or checks that screen" must reach the
  readers, who load no rule file: the brief line of `doc-structure.md`, step 4 of `AGENTS.md`, step 6 of
  `raptor-port/docs/bug-check-checklist.md` each name the screen's job item, its plan and its `Look only` rows.

## 3a. The two blind reads (4 Dec 26) — what each found and what was done

Reports whole: `raptor-port/docs/superpowers/briefs/2026-12-04-rules-homes-read-{astra,opus}.md`; the brief beside them.
Both read commit 2fac4f7d3. Neither found a way to leave a ruling written nowhere with the check green, apart from the
naming faults below; rows without the mark behave as before.
- **Fixed, each reproduced first:** a range spanning the number counted as naming it (Opus 4); a stray backtick lines
  earlier hid the number (Opus 5); a number in a tilde-fenced example or an HTML comment counted (Astra 1); the
  recorder's missing-item refusal named a repair that could not clear it (Astra 2); a merge still printed "state it on
  the page" for a look-only row (Opus 6, by reading — no merge case written).
- **Words fixed:** the readers and scenario designers are told to read the job item (Opus 1); step 3 and the rules-diet
  bullet no longer say every live ruling is on a page (Opus 3); the always-loaded short form keeps "what a fresh model
  would get wrong untold" and "its plan, if it has one" (Opus 7).
- **Where the two differed (Opus 2):** the builder's "(the agent's reading of 'the usual way')" exception — Astra found
  it sound, Opus found it wider than his words and undefined. Taken: the exception is tied to what step 2 already
  required (D971: a point carried by no live ruling keeps the old one live; first write it into the new row), the
  answered-ruling route is left as it was, and the builder's own phrase is gone.

## 4. Left for him, and for the batch part

- **One line of the general rulings page** opened "To change, filed with [RULES-PAGES-TIGHTEN]:" and ended "until
  then each ruling keeps its page line" [D3241, D3243, D1941]; once this is live both halves are out of date. Put to
  him as Q1 with his look; **his answer, 4 Dec 26: "Q1 A"** — reword that one line in this change. The wording
  proposed by chat 258: drop the opening "To change, filed with [RULES-PAGES-TIGHTEN]:", add "its row marked
  `Look only`" after "searched rows", and replace "until then each ruling keeps its page line" with "the lines already
  on the pages stay until [RULES-PAGES-TIGHTEN] moves them" — every other word and the three cites as they are.
- **Done by chat 259 (4 Dec 26), no other page line,** and read blind by Astra and a fresh Opus (a reworded rule,
  D1738) on commit 7c354034b — the brief and both reports:
  `raptor-port/docs/superpowers/briefs/2026-12-04-rules-homes-line-read-{brief,astra,opus}.md`. Astra: no finding.
  Opus: two. **Taken (Opus 1, reproduced):** the ending as proposed was wider than the recording steps, which say "the
  lines already on the pages for work not yet built" (the head of `DECISIONS.md`; D3241's row) — "every line stays"
  could be read into it; the five words "for work not yet built" added, so the line ends "the lines already on the
  pages for work not yet built stay until [RULES-PAGES-TIGHTEN] moves them". The reader's further clause, "each
  rewritten as any line is", not taken: the page's own D1941 line already says a new ruling rewrites the old line.
  **Not taken (Opus 2, minor):** the mark's exact form, `Look only: [ITEM-ID]`, stays in the recording steps — a row
  marked any other way is refused by the check, so nothing is lost. The five added words were not read a second time;
  they are shown to him at his look beside the wording first proposed.
- The batch part: move the page lines for unbuilt work to their items (each row then takes the mark), restate the
  chains, lower each page's limit.

## 5. Checks

The self-test of the check (`node scripts/docsize-selftest.mjs`), the check itself (`npm run docsize`), GitHub's run.
The bug check's tier: NONE — no app code, nothing a person sees in the app. A rules-diet step that rewords rules:
Astra and a fresh Opus each read the whole change blind (D1738) before his look.
