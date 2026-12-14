Round 2 (commit 4340e3cef), fresh blind Opus fix read: no findings. It answers F1, F2 and F3 from my round-1 read correctly and completely, and I found nothing it breaks. I read the code and git show only: no file changed, nothing run. The same verdict went to the asking chat (a6f5be81cf11b2b7f) by message.

Checked and cleared:
- **F1, the code (`ui/topstate.ts` `openNotice`).**
  - The `where === 'no'` branch (posting, Leave War and holiday lines) and the Plan line's `if (!page)` branch now call `read()`, which drops the slide.
  - The Plan line's `!page` is reached only with `where === 'no'`. A Plan line with no row is caught earlier by `lineOpensNothing`. Every wait (the Tracker question, the Discard card, a save going) returns, and the tap run again repeats the first check.
  - Every `read()` still runs only after the line's door let it through. Every refused, waiting or stopped path returns before it. Behaviour under "Not saved" is unchanged.
- **F1, the records.** The code comment over `read`, `docs/ui-contracts.md`, D3363's full row (the clash text and the "READING, OPEN" cell), the test file's header and the People & accounts page line all draw the same line now:
  - a line whose target is gone (input, man, Plan row) keeps the slide;
  - a line that opens nothing by design (his own account's line, a squadron his pages may never be) drops it.
  The page's words "input, man or Plan row is gone" match what `lineOpensNothing` tests (`inpById`, PEOPLE deleted or placeholder, `planRow`).
- **F2.**
  - The new man-gone test goes through the first check (`postLine` with no PEOPLE entry). It asserts the line read, Display still shown and the slide open.
  - It would have failed on the original build 11834c722, so the header's "kept since fix round 1" is accurate.
  - The helper says a line of a squadron his pages may never be cannot reach the bell from Display. That is plausible: a Plan of a squadron is full access to it, a move ends every View and Plan, and the master mark makes every squadron his pages.
  - The code there now follows D3363, so no keep-test is owed.
- **F3.** The new sentence on the page line is true to the code, is marked as the agent's reading and cites D3368, D90 and D201.
- **Round 1's note N2.** The two header-comment lines that had run together are separated again.

Two notes, neither a finding:
1. A line of an unknown kind also keeps the slide, through `lineOpensNothing`. The code comment lists it, but the page line, the full row and `docs/ui-contracts.md` do not. It cannot happen in the running app: the source roll-call fails any line kind with no entry in `LINE_KINDS`.
2. The man-gone test uses an id with no person at all, not a deleted man or a placeholder. The same check covers all three, so the test is still valid.

Still open, and his to answer: the clash between D3363 and D3368 (does a line whose target is gone keep the slide?). The commit says it goes to him in the night's report.