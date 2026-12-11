# The fresh, blind Opus read of chat 341's merge (6d2791842) and of the D3384 -> D3464 pair (chat 345, 11 Dec 26)

Reader: a fresh Opus 5.5 helper of chat 345, read only, in the checkout at eb6360188; it had seen no other reader's report. Its report, saved from its transcript unchanged:

## Read 1: the hand-settled merge 6d2791842

Base 5ddb8e04, branch side a4c10e8b, main side 63d74ccf. For each file I checked four things. Every line either side added is in the merge result. No line either side removed came back. Every line that is in neither parent was diffed word by word against both parents. Row and line counts match the expected total for every file except the file map, whose +12 is the new hand-written Power Apps section. No duplicate rows were introduced.

**Verdict: no rule line, ruling citation, full-row mark, row, map number or file-map row was lost.** Three small things were dropped or left stale; none changes a rule. They are listed below as L1–L3.

**`.claude/decisions-full/how-we-work.md`.** Both sides changed two rows; everything else is a clean union.
- D3076: the branch's mark `**— NARROWED 5 Dec 26 BY D3364: reading (1) — his work environment may now be looked at, read only, by his own clicks and screenshots, to learn its real limits; the trial's app still goes only to his own test account.**` and main's `Since 10 Dec 26 (D3475) its line is in … §Order of work, moved whole; the page keeps a pointer line that cites it.` are both kept.
- D1770: both marks are kept: `NARROWED 7 Dec 26 BY D3384` (branch) and `NARROWED 10 Dec 26 BY D3471` (main).
- Rows that left: D3450 was archived by main and D3190 by the branch. Neither row was edited by the other side, so the archived copies are whole.
- Counts: 351 rows, which is 336 + 6 + 9; no duplicates.

**`.claude/rules/decisions/how-we-work.md`.** Every place both sides touched:
- Of the diet, Scenarios, Two readers, Where two readers: main's D3471 and the branch's D3384 are both cited.
- Astra standing reviewer: main split out the `[NO-ASTRA-LIST]` clause into its own line and added "— alone on the ordinary, low-risk change below —". The result keeps main's text and adds D3384 to both the reviewer line and the new split line.
- Reads-owed list: both citations are kept.
- The branch's line `- Astra's usage full: … [D3384]` is kept (now line 51).
- Main moved the "Not started… M365 hosting trial" and "Guides and the tools…" lines to `how-we-work-when-needed.md`. The branch's edits to both lines were carried onto the moved copies (checked below). Main's two pointer lines gained D3364 and D3384.
- The branch's database lines (citing D3402, D3365, D3366, D3387; "Beside the hosting trial…" citing D3402, D3455) are kept. Main had not touched them.
- No stale D3190 or D3450 citation is left.
- **L1, lost from the branch side:** the 8 Dec wording trim on the reads-owed line. The branch had `who read it and which read it went without`; the result has main's and the base's `who did read it…`. The meaning is the same. This trim had been read by two blind readers (`raptor-port/docs/superpowers/briefs/2026-12-08-how-we-work-trim-read-*.md`) and would save 4 bytes, and the page has 1 byte spare under 42180.

**`.claude/rules/bug-check.md`.** Both lines both sides touched keep main's text plus D3471 and the branch's D3384. Main's added clause "— save as the stand-in that page names, once Astra's allowance is used up on an ordinary, low-risk change" is kept. Nothing lost.

**`.claude/rules/decisions/scheduler.md` and `.claude/settings.json`.** No clashes. The result equals the plain automatic three-way merge byte for byte.

**`DECISIONS.md`.** I compared the map's number sets:
- How we work: the result is the base, minus D3190 (branch) and D3450 (main), plus the branch's D3455, D3402, D3387, D3384, D3366, D3365, D3364, plus main's D3470–D3474, D3477, D3478, D3483–D3485. Nothing is missing or extra.
- Archive: the result is the base plus the branch's D3385, D3190, D3389, D3390, D3460 plus main's D3450, D3475, D3476, D3479–D3482, D3486, D3487. Exact.
- Other cells are unchanged. The branch's Scheduler, Inputs and Design map additions and main's step-text edit are kept.

**`DECISIONS-ARCHIVE.md`.** All 5 branch rows and all 10 main rows are kept: 432 rows, no duplicates.

**`raptor-port/docs/how-we-work-when-needed.md`.** The branch's 4 additions are kept: the "beside the hosting trial — as soon as his own test account is ready" text, the D3364 line, the D3365/D3366/D3387 line, and D3190 → D3402. On the moved lines, the branch's "his work environment only looked at, read only, by his own clicks [D3076, D3364, D1532]" (with "run" dropped) is on main's moved copy, and D3384 is added to main's moved "Guides…" line. Nothing lost.

**`raptor-port/docs/file-map.md`.**
- Both sides' dated notes are kept.
- The `docs.ts` row has the branch's long wording with main's `../` paths, including on the branch's new `../storage/boot.ts` and `../storage/savewait.ts`.
- The new `src/powerapps/` section (heading plus 8 rows) is hand-written and in neither parent, as the commit message says. Nothing lost.

**`raptor-port/scripts/docsize.mjs`.**
- The ceiling is 42180, which is main's 41950 plus the branch's 230 (D2148 +90, D3385 +140). The tripwire is `42180, 42180, 'D1932, D3385'`. Main had swapped D3452 for D1932, and the branch's D3385 is kept beside it.
- All of main's history comments are kept.
- **L2, lost from the branch side:** the branch's history comment `// 44473 -> 44703 (9 Dec 26, chat 329, bringing main into claude/m365-hosting-trial-264): …` is gone. The new 41950 → 42180 comment restates the same +230, so only the record of that step went.
- **L3, minor:** the new comment says the page is "42,078 bytes"; the merged page is 42,085 bytes (the commit message says 42,085).

**One further stale pointer.** The D3364 row's "where it lives" still says "The general rulings page, §Order of work (the hosting trial line)". That line now sits in `how-we-work-when-needed.md` §Order of work, with a pointer on the page that cites D3364. Main added a "moved whole" note to the D3076 row for the same move; D3364 did not get one.

## Read 2: D3384 → D3464

**(a) Each requirement of D3384, and where it stands now**
1. Rule: in every chat, where Astra cannot read because its usage is full, a fresh, blind Opus or Fable takes its seat, chosen by the job; the read goes ahead and does not wait. **Kept** in D3464's rule sentence, word for word in substance.
2. Reading (1): "by the job" means D2258's risk rule, Fable where high risk and Opus otherwise. **Kept** in D3464. D3384 added "never the same model as the other reader's seat **where that keeps two readers apart**". D3464 states it without the qualifier: "never the same model as the other seat's reader". That is the same or stricter, so not a loss.
3. Reading (2): a job whose Astra seat a stand-in filled is not owed Astra's read (his "Yes, all three", D761). **Kept**: "the read goes ahead with nothing owed".
4. Reading (3): the stand-in is fresh, blind and given Astra's unchanged brief. **Kept**.
5. Reading (4): reversed by D3464 ("any other reason … on the reads-owed list"). That is the intended change.
6. "Narrows D1770, D2444 and the reads-owed lines (D761, D1734)." **LOST from D3464.** D3464 names no ruling it narrows. The live marks still point at D3384:
   - D2444: `**— NARROWED 7 Dec 26 BY D3384: where Astra's usage is full, its seat in a walk's scenario design is taken by a fresh, blind Opus or Fable, by the job, and the walk is not listed as owed Astra's design.**`
   - D1770: `**— NARROWED 7 Dec 26 BY D3384: …**`
   - D761: `**— NARROWED 7 Dec 26 BY D3384: a job whose Astra seat a fresh, blind Opus or Fable filled, Astra's usage being full, is not owed Astra's read.**`
   - D1734 never got a mark.
   Notably, the explicit statement that the rule covers walk scenario design exists only in D2444's mark and D3384's "Narrows" sentence.
7. "Where it lives", the second half: "the bug-check order §4's lines on who stands in for Astra are a working guide, brought in line at its next change with that change's two reads — until then this page wins". **LOST.** D3464's cell names only the general page. The work is still undone: `raptor-port/docs/bug-check-order.md` §4 still says "a fresh Opus reader if Astra cannot run" (about line 215) and "where Astra cannot run, a fresh Opus reader takes Astra's seat" (about lines 223 and 241). There is no Fable option and no "nothing owed". [MODEL-RULES-RIPPLE] in `OUTSTANDING.md` covers §4 only for D3471–D3474, not D3384 or D3464. The "this page wins" half is still carried generally by D2460 and D3471.

**(b) Lines citing D3384: can each cite D3464 alone without changing what it says?** Every listed line already cites both rulings, so the change is just dropping D3384. **Yes for every line, since no line states reading (4).** The lines are: `how-we-work.md` lines 34, 43, 44, 50, 51, 52, 53, 54 and 118; `how-we-work-when-needed.md` line 116; `bug-check.md` lines 51 and 55; and the How we work map in `DECISIONS.md` (D3384 moves to the Archive map). Line 51 already states D3464's rule exactly.

Three of those lines contradict the rule they cite. That was already true under D3384 and the swap does not fix it:
- `how-we-work.md` line 52: "a fresh, blind Opus in the seat of either one that cannot run, a walk that went without either one's design listed among the reads owed". This lists the walk as owed even when Astra's usage was full; D3464 says nothing is owed.
- `how-we-work.md` line 54: "if Astra cannot run, he is told first and the change waits (the agent's reading)" for a working-guide change. D3464 says the stand-in reads and the read goes ahead. It is unclear whether the guide-change rule is meant as an exception; that needs his call or a rewrite.
- `bug-check.md` line 55: "where Fable reads code, it is a fresh, blind helper beside Astra's and the fresh Opus read, never in their place — save as the stand-in that page names, once Astra's allowance is used up on an ordinary, low-risk change". D3464 makes Fable the stand-in on high-risk work on any job.

Historical mentions need no change: the superpowers briefs, the `OUTSTANDING.md` T2 note (about line 1042), the archived D3385 row, and `HANDOFF.md`.

**(c) Anything else that must change when D3384 is archived**
- D3384's current mark `**— NARROWED 11 Dec 26 BY D3464: …**` must be replaced by the leaving mark that `DECISIONS.md` step 2 sets: `**REPLACED BY D3464 (11 Dec 26).**`, or the RESTATED IN FULL form.
- Before D3384 can leave, D3464 must carry points 6 and 7:
  - the "Narrows D1770, D2444 and the reads-owed lines (D761, D1734)" statement;
  - the open point about bringing §4 of the bug-check order in line. This can go in D3464's "where it lives", or be folded into [MODEL-RULES-RIPPLE] with D3464 named.
- The NARROWED marks on D761, D1770 and D2444 must be re-pointed from D3384 to D3464.
- D3464's own "Owed: a fresh reader's check…" note and the `HANDOFF.md` "Owed — the D3384 → D3464 pair" line need clearing once this is done.
- The docsize tripwire's D3385 raise was made "for D3384's line". That line still exists, now stating D3464, so the raise stays valid. A comment could say so.
