# Round 2 of the blind read of [RULES-PAGES-TIGHTEN] Part B — the fixes (chat 318, 8 Dec 26)

**You are reading an exported copy of commit 1e2df0eef** (branch `claude/rules-tighten-b-312`, pull request 925).
Read-only. The readers' reports and this branch's handoff block are taken out of your copy. Your final message is your
whole report, headed "Fix read of an exported copy of commit 1e2df0eef".

Round 1's brief, for what Part B is and what is not a finding:
`raptor-port/docs/superpowers/briefs/2026-12-08-partb-read-brief.md` — read it first. Round 1's two readers found
faults; the builder fixed them. Read ONLY what the fixes changed:

- `raptor-port/scripts/held-by-tests.mjs` — `carries` (only a RUNNING copy of a cited title counts, and EVERY running
  copy must carry the number and "ask him before changing"; a comment that crosses a line break counts as "just above"
  only if it starts its own line; the title's number and words are looked for in its DECODED value — `\xHH`, `\uHHHH`,
  `\u{…}`, one-character escapes, a line continuation — a `${…}` never evaluated); the escape decoder, moved here from
  `held-by-runners.mjs` (which now imports and re-exports it; a backslash before a line break now reads as nothing);
  `heldMarks` (a mark in any other shape — numbered, `2)`, heading, quote, bullet, bold — fails loud by line; only the
  bare line is a mark).
- `raptor-port/scripts/backlog-archive.mjs` — `--rulings` names a malformed mark as the gate does.
- Their tests: `raptor-port/scripts/held-by-tests.test.mjs`, `raptor-port/scripts/held-by-runners.test.mjs`,
  `raptor-port/scripts/docsize-selftest.mjs` (the cases added for each fix).
- Words: `.claude/rules/shipping.md` (D3430's and D3431's readings marked; the notes-merge line reworded),
  `raptor-port/docs/shipping-steps.md` (D3430's trial, its end-of-week report), `raptor-port/docs/how-we-work-when-needed.md`
  §The rules diet (D3397, D3399), `DECISIONS.md` step 3 (the held ruling beside the look-only one).

**Ask only:** does any fix leave its fault open, break something that worked (the runner guard's reading of real titles
included — the moved decoder), or open a new way for a ruling to count as held while a running cited test lacks the number
or the words? Is a correct entry now refused? Do the words say what the full rows of D3397, D3399, D3430, D3431 say,
nothing lost or added? Each finding: the concrete failure, its cause (file and line), the exact fix. None: say so. Under
about 500 words.

**Not findings:** as round 1's brief; also the How we work page's two lines left short for want of room (put to him as a
question).
