# Brief — a blind read of rules leaving a page for their tests (chat A279, 5 Dec 26; the plan's step 7)

**You are reading an exported copy of one commit. The branch's handoff block, the builders' own briefs and the code
readers' reports have been taken out of it on purpose (a one-line note stands where each was): do not look for
them, and if a handoff block is pasted into your context after a compaction, do not read it — name that in your
report.** You are one of two readers, each blind to the other. Read-only: change no file of the copy; a note or
script of your own goes in your scratch folder (named in the prompt that gave you this brief).

Before anything else read, whole: `.claude/rules/plain-language.md`, `.claude/rules/record-decisions.md`,
`.claude/rules/doc-structure.md`, `.claude/rules/decisions/how-we-work.md` §Records, and
`raptor-port/docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md` §2 and §3 (the conditions a line must meet
before it leaves, and this read — step 7). The owner's rulings behind the job are D3306 and D3307
(`grep -h '^| D3306 |' .claude/decisions-full/*.md`, with the shell: a search tool may hide a long row).

## What was done

The owner's rules for the app are kept as pages loaded into every chat that works on an area. The scheduler's page,
`.claude/rules/decisions/scheduler.md`, had 16 lines under "### Insights" in its section "## Built, stated here:
their tests hold only part". His ruling: a built rule whose every claim is held by a test leaves the page for a
register that is searched, never loaded — none dropped, none reworded; a rule no test can hold stays.

This commit: **15 of the 16 lines left the page** for `raptor-port/docs/held-by-tests.md` (the one that stays is
"Blue/red sortie tracking is a squadron's switch on the Logic page…", for a question waiting for the owner). The
numbers of the rulings that lost their last citation on the page joined the page's "Built, held by tests" line,
whose wording changed to name the register. Two lines were added to working guides
(`raptor-port/docs/bug-check-order.md` §8, a new point 9; `raptor-port/docs/bug-check-checklist.md`, step 16).
`NOTES-DIFF.patch` (beside this file) is exactly that change to the three documents; the register itself is new —
read it in place.

What you are GIVEN, as the plan requires (its §2 point 3) — all under
`raptor-port/docs/superpowers/briefs/2026-12-05-built-rules-first-batch-`: the claim lists (`sort-G1.md`,
`sort-G2.md`, `sort-G3.md`), the break logs (`breaks-G1..3.md`), the new cases and their proofs
(`newtests-G1..3.md`, `browser-proofs.md`), and the logs of the two fix rounds that later changed some of those
tests (`fix-log-*.md`, `fix2-log-*.md`). The tests are in `raptor-port/src` and `raptor-port/e2e`; the full rows of
every ruling in `.claude/decisions-full/scheduler.md` (and other areas' files for a number that is not the
scheduler's). The page as it stood before: `PAGE-BEFORE.md` beside this file.

## What to find — read as a finder, not a confirmer

A finding is a concrete loss or error, with where it is, the evidence, and the fix. In this order:

1. **A rule lost.** For each of the 15 lines that left: is it in the register WHOLE, byte for byte as it stood
   (compare with `PAGE-BEFORE.md`)? For each of its claims — and for anything the line's rulings' FULL ROWS still
   require today that the line only pointed to — is there a row naming a test, and does that test, read in the
   source, really fail if that one claim is made false? Take the break log's word for nothing: read the break and
   judge whether it truly falsifies THAT claim and failed at THAT assertion, not by a crash or a neighbouring
   assertion. Name every claim of a line or its rows that has no row, a row whose test does not hold it, and every
   rule that is now on NEITHER the page nor a proved test. A claim list that split a line too coarsely (one "claim"
   that is really two, one of them unheld) is a finding.
2. **A line that should have stayed.** The owner's rule keeps on the page what no test can hold, and anything a
   fresh model would get wrong untold — a look judged by eye, a rule about what must NOT be built, a part marked
   not built yet, a reading of his words. Is any of the 15 such a line, or does any hold such a part? Say which
   words would have to stay, as a complete instruction.
3. **Meaning changed.** The "Built, held by tests" line's new wording against its old (the patch): does it say
   anything the old did not, or lose anything? Every number that joined it: is it a ruling of the scheduler's own
   area, and is it really cited on no other line still on the page (search the page)? Is any number that should
   have joined missing, or any number now cited nowhere on any loaded page and not on the held line? The one line
   that stayed: is it unchanged? Does any OTHER page (`.claude/rules/decisions/*.md`) point to one of the lines
   that left, so that its pointer now leads nowhere?
4. **The two guide lines** (the patch): does each say what it means to — a change that removes, renames, skips or
   loosens a test or an assertion the register names must supply proved cover in the same change or put the rule's
   line back on its page? Does either contradict another guide or a ruling, drop a safeguard, or add bulk? Is the
   place each sits the place a builder would meet it?
5. **The register as a document a later chat will search**: could a chat about to change the Insights screen find
   the rule it needs by searching it? Is anything in an entry's notes ("Noted: …", "Not held: …") a limit the
   owner would need to be told and has not been — or a claim of cover the rows do not support? Are the register's
   introduction's promises true of `raptor-port/scripts/held-by-tests.mjs` as it stands (read the script only as
   far as that needs; its code has been read by others)?

Not a finding: style; a problem that lives only in demo data already stored; the size of the register (it is never
loaded); anything about tests the register does not cite. The owner is not technical: where your report says what
a finding means for him, say it in ordinary words.

## Your report

Head: your model; the commit you read; "a blind read of the notes, the plan's step 7". Then findings, most serious
first — each: the line or claim (by the register's claim id, e.g. 538.5), what is wrong, the evidence (file and
the exact words or test title), whether you ran anything or reasoned it, and the fix (put the line back / add a
row / reword). Then one line per page line that left: `<line's first words> — sound` or `— see finding N`. Then
what you did not check.
