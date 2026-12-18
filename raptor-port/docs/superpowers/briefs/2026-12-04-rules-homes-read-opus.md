I read an exported copy of commit 2fac4f7d3 of claude/rules-homes-255 (D:/rr/rh257), read only; my probes ran on a copy of its scripts under D:/rr/rh257-scratch.

# Blind read: look-only design choices (D3241, D3243) and restating rulings (D3244)

I found no sequence of edits that leaves a live ruling stated on no page, named in no backlog item and named by no test while the check passes. The one partial exception is finding 4: a range of numbers counts as naming a ruling. Rows without the new mark behave exactly as before. The findings are about wording and reach (1-3, 7) and two edge cases in how the check reads an item (4, 5). I ran cases 4 and 5 directly against `pageDebts` and `itemTexts`.

## Findings, most serious first

### 1. D3243's "any chat that changes or checks that screen" reaches only Claude chats, not the readers and walkers who check a screen (medium)

**Where:** The new words are only in files Claude loads by itself:
- `.claude/rules/doc-structure.md` ("Any chat that changes or checks a screen opens that screen's job item and plan and searches the full rows for the screen first")
- `.claude/rules/record-decisions.md` ("Before changing or checking a screen, open that screen's job item and plan…")
- the head of `DECISIONS.md`

Three places that tell checkers what to read are unchanged:
- `.claude/rules/doc-structure.md` line 23: "A brief for Astra names the area files the change touches and their full-text files — Codex loads none of this by itself".
- `AGENTS.md` "Read first": the area rulings file, its full row and `OUTSTANDING.md` only before saying something is undecided.
- `raptor-port/docs/bug-check-checklist.md`: no step routes scenario design to a screen's job item.

**What is wrong:** D3243 (3) names "any chat that changes or checks that screen". Astra (Codex) reviews code and designs every walk's scenarios. Codex loads none of the rule files (AGENTS.md says so). The rule for writing Astra's brief still names only the area files and their full-text files. A look-only choice is now, by design, on no area page and named only in its item.

**Failure:**
1. Record "the small arrows 44 wide" as `Look only: [LW-DOC-VIEWER]`, with no page line, as the new rule says.
2. A later job changes the Documents viewer. Astra's brief names `.claude/rules/decisions/leave-war.md` and `.claude/decisions-full/leave-war.md`, as line 23 requires.
3. Astra's scenarios and code read never meet the 44-wide choice. Nor does a fresh Fable's, briefed the same way.
4. While the item is still in the backlog, no test is owed either.

So a change that breaks the choice passes both reads and the walk built from their scenarios. Before this change the page line would have been in the brief's area file.

**Fix:**
- Line 23 of `doc-structure.md`, append: "— and, for a change to a screen, that screen's job item and plan, and the full rows whose last cell opens `Look only:` for that item (`grep -h 'Look only: \[<ITEM>\]' .claude/decisions-full/*.md`), since a look-only choice is on no page (D3243)."
- `AGENTS.md` "Read first" step 4: the same sentence.
- `bug-check-checklist.md`, at sizing the walk and writing the scenario designers' brief: "the screen's look-only choices — its job item, its plan, its `Look only` rows — are scenarios too (D3243)".

`AGENTS.md` and the checklist are working guides, so they need the same two blind reads as this change.

### 2. The builder's reading of "the usual way" goes past D3244's rule, and the two files that state it now disagree (medium-low)

**Where:**
- `DECISIONS.md` step 2: "Only where one row cannot restate the earlier ruling whole (the agent's reading of "the usual way") does the earlier one stay live … (`**— NARROWED …**`, or `**— ANSWERED <date> BY D<n>: …**` for an open point a later ruling answers)".
- `.claude/rules/record-decisions.md`, with no exception: "**A new ruling that changes an old one states the whole rule as it now stands, so the old one leaves for the archive …**".

**What is wrong:**
- **The exception is wider than his words.** D3244's bold rule has no exception: "A new ruling that changes an old one is written to state the whole rule as it now stands". "The usual way" comes from the agent's own explanation in the row ("made the usual way where a ruling was narrowed before"), not from his words. "Cannot restate whole" is never defined, and one row can almost always restate anything. So any recorder can keep the NARROWED chains D3244 meant to end, saying only "cannot". The safeguard actually needed is narrower. It is D971's reading (1): a point the new row leaves out keeps the old one live. Step 2 already says that ("every 'if', 'until' or 'still' … must be carried by a live ruling, or it stays live").
- **The two files disagree.** `record-decisions.md` (loaded every chat) gives no exception. `DECISIONS.md` gives one.
- **The answered-ruling case lost its old meaning without a word.** The old step 2 said a ruling "whose open point a later ruling ANSWERS — stays live", always. Now ANSWERED sits under "only where one row cannot restate", so an answer to a reading would ordinarily restate and archive the earlier ruling. D3244 is about a ruling that *changes* an old one. Whether answering an open reading is a change is not in his words.

**Fix:**
- Replace "Only where one row cannot restate the earlier ruling whole (the agent's reading of "the usual way") does the earlier one stay live" with: "If the fresh reader finds a point the old ruling still requires that the new row does not carry, the new row is rewritten to carry it. The old one stays live with a NARROWED mark only where that point cannot be carried without changing what he ruled — say which point, in the mark."
- Keep ANSWERED as before: "a ruling whose open point a later ruling answers stays live, marked ANSWERED" — or put to him whether D3244 covers answers.
- Add "(the exception: `DECISIONS.md` step 2)" to the bold sentence in `record-decisions.md`.

### 3. Two passages still say every live ruling must be stated on a page (low)

**Where:**
- `DECISIONS.md` step 3 for a converted area (about line 60), unchanged: "until the page states every live ruling with the rulings that change it — and cites no replaced ruling and no number that is no ruling — it writes nothing and prints each edit owed".
- `raptor-port/docs/how-we-work-when-needed.md` §The rules diet, the second bullet, unchanged: "every live ruling cited on a statement of a file that loads".

**What is wrong:** Both are now false for a look-only choice. The recorder writes even though no page states it, and the first passage sits on the very page that introduces the exception.

**Failure:** A recorder reading step 3 as written adds a page line for the look-only choice. That is the bloat D3241 forbids, and the check is silent either way.

**Fix:**
- Step 3: after "every live ruling", insert "(a look-only choice aside: its item must name it, its paragraph below)".
- Rules diet bullet: after "file that loads", add "— a look-only design choice aside, held by its job's item and then a test [D3241, D3243]".

### 4. The item counts as "naming" the ruling when it only cites a range that spans it (low)

**Where:** `docsize-rulings.mjs`, `pageDebts`: `if (!citesIn(text).all.has(d))`. `citesIn().all` spreads every range of up to 60 numbers into each number inside it.

**Failure:** An item reads "The Leave War rulings D1145-D1156 were read for this job." and never writes D1150 or its choice. A look-only D1150 marked `Look only: [ARROWS]` passes. Such ranges are real: `OUTSTANDING.md` holds D1141-D1144, D1145-D1156 and D1157-D1160. The choice is then written nowhere a builder reads, and the gate is green.

**Case:**
- Name: "…an item naming only a range that spans the ruling does not name it"
- Edits: withLook(c, { cite: false }), then into [CHARLIE] insert `Rulings D5–D9 were read for this job.`
- Expected: FAIL, mustSay "that item never names D7"
- Ran directly (`pageDebts`, item text "…D1145-D1156…", ruling D1150): printed `(nothing owed)`, so today it passes.

**Fix:** Test the number written out: `if (!citesIn(text).named.has(d))`. `named` holds only numbers written out, a range's two ends included.

### 5. One stray backtick in an item hides its number and wrongly refuses a correct recording (low)

**Where:** `itemTexts` joins the whole item into one string. `citesIn` then strips code spans with ``/(`+)[\s\S]*?\1/g``, which crosses lines. A single unpaired backtick pairs with the next one, many lines away, and everything between them is dropped.

**Failure:** Item text:
```
Where: the `Arrows.tsx file.
His D7: the small arrows are 44 wide.
See `docs/plan.md`.
```
Both the gate and the recorder print "D7 is a look-only choice homed in [ARROWS], and that item never names D7", though the item plainly does. The recorder refuses to write anything. The reverse also happens: a number inside a real code span can count once the pairing shifts. All 222 items today have an even backtick count, so no current item is hit. This is a trap for the next one.

**Case:**
- Name: "…a stray backtick earlier in the item does not hide the number"
- Edits: withLook(c), then replace `His D7:` in [CHARLIE] with "Where: the \`Arrows.tsx file.\nHis D7:"
- Expected: OK
- Ran directly: printed `look:D7:item`, so today it fails.

**Fix:** Read the item line by line, as statements already are: `if (!text.split('\n').some(l => citesIn(l).named.has(d)))` (also covers finding 4).

### 6. `--merge` still tells the merging chat to state a look-only row on the page (low, rare)

**Where:** `backlog-archive.mjs`, unchanged:
- about line 228: `… — new on ${newName}: state it on the page (its full row is in ${fullT})`
- about line 418: `… — new on the other side: state it on the page …`

Both print under PLACE ON THE PAGE for every new row of the side still in short lines, the look-only ones included.

**Failure:** Merging a branch still in short lines that recorded `Look only: [X]` prints "state it on the page". The merging chat follows the print and adds the very page line D3241 keeps off. The check accepts it either way. Rare now, since every area on this commit is a page.

**Fix:** In both places, when `RL.lookItemOf(RL.cellsOf(line))` is set, print instead: `${d} — a look-only choice of [${item}]: no page line; check the item names it`.

### 7. The always-loaded short form drops one of D3241's tests for what stays on the page (low)

**Where:** `.claude/rules/record-decisions.md`: "who may do what, what is saved or recorded, how every screen behaves, and one in doubt, go on the page".

**What is wrong:** D3241's row also keeps on the page "anything a fresh model would get wrong untold". `DECISIONS.md` keeps it; the file every chat loads does not. `record-decisions.md` also says the choice goes in the item "and plan", with no "if it has one", unlike `DECISIONS.md`.

**Fix:** Add ", anything a fresh model would get wrong untold" before "and one in doubt", and write "and its plan, if it has one".

## Checked and sound

- **Rows without the mark:** no row in `.claude/decisions-full/` or `DECISIONS-ARCHIVE.md` has `Look only: [`. The new loop in `pageDebts` gives the same 'unstated' result as before for any row without the mark, and every other debt (built, mark, stale, none) is untouched.
- **The mark** counts only as the opening words of the last cell, case-sensitive. "filed as [X]; Look only: [X]" is no mark and still owes a page line, which the self-test case covers.
- **Gate and recorder agree:** both pass the same item reader to `pageDebts` and refuse the same way. The recorder writes nothing while a look debt is owed.
- **The item archiver:** `backlog-archive.mjs <ID> --homes` runs `docsize.mjs --inventory`, which still runs `rulings()`. An item holding a look-only choice that no test names is put back. Moving it by hand fails the gate too.
- **Item gone, typo'd or deleted** with `Docs-guard-allow`: the 'gone' path requires a test naming the number, so it fails without one.
- **The item reader agrees with the inventory:** both treat `### [ID]` up to the next heading of level 1–3, outside code blocks, as one item, with the same id pattern. All 222 items read the same whole as line by line.
- **The change marks:** a page line stating a ruling that a look-only choice narrows must still cite it (a self-test case). A look-only ruling that replaces a page-stated one makes the 'stale' check force the line's rewrite.
- **The homes check** for a plan named in backticks on a new row (touched, mentions the number) is unchanged, and the item in plain words is not treated as a file.
- **The "kept off the pages" note** prints for rows newly marked, including an existing row given the mark. It never fails the run, which matches the plan's statement that sorting is a person's.
- **The head of `DECISIONS.md`, step 2:** everything the old step required is kept — reading the old row sentence by sentence, every "if"/"until"/"still" carried or it stays live, one fresh reader for each pair, SPENT for permissions, and fixing what the old ruling left behind (D201). Apart from finding 2, nothing is lost.
- **doc-structure "When it leaves":** "a test holds each look-only choice it carries, naming its ruling" matches D3243 (2) and what the gate enforces.
- **The plan's claim** that the gate takes a test only once the item has left, never while it is in the backlog, is stricter than D3243 and consistent with it.
- **Self-test counts** match the plan (eight gate, four mover, eight direct cases), and the mustSay strings match the messages in `docsize.mjs` and `backlog-archive.mjs`.
- **The [RULES-PAGES-TIGHTEN] item, the rules-diet bullet and `doc-budget.md`** say what was built and what is left, with no rule added beyond D3241, D3243 and D3244, apart from findings 2 and 3.
