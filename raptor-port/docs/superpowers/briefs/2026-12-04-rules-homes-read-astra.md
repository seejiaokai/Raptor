I read an exported copy of commit 2fac4f7d3 of claude/rules-homes-255.

**Findings**

**1. P2 — Hidden comments and fenced examples can satisfy the new home check.**

Where: [docsize-rulings.mjs:207](/D:/rr/rh257/raptor-port/scripts/docsize-rulings.mjs:207), `if (cur) out.get(cur).push(l)`, and [line 472](/D:/rr/rh257/raptor-port/scripts/docsize-rulings.mjs:472), `citesIn(text).all.has(d)`.

The item reader retains comments and fenced examples. The citation reader removes backtick spans, but does not remove HTML comments or tilde fences. Consequently, a ruling number appearing only in `<!-- D7 -->` or a `~~~` example satisfies the new check.

A live choice can therefore have no page statement, no test and no actual instruction in its backlog item, yet pass. The comment variant is invisible when the document is rendered. This defeats D3243’s requirement that the check still reject a decision recorded nowhere a builder will read.

**Fix:** Remove fenced content and HTML comments from each item’s text before checking its citations, using the existing treatment of those constructs for page statements. Preserve the item boundaries and share the corrected reading between the document check and recorder.

Cases for the host, using the existing self-test fixtures:

| Case | Edits and command | Expected result and required message |
|---|---|---|
| `a tilde-fenced example is not a look-only home` | Start with `withLook(c, { cite: false })`. Immediately below CHARLIE’s heading, insert `~~~md\nD7\n~~~`. Run the document check. | **FAIL**; `D7 is a look-only choice homed in [CHARLIE], and that item never names D7` |
| `an HTML comment is not a look-only home` | Same setup, inserting only `<!-- D7 -->` below the heading. Run the document check. | **FAIL**; the same message |
| `the recorder refuses an example-only home` | Repeat each setup above in a `mover` case, commit the prepared fixture, then invoke `--rulings`. | **FAIL**; `D7: its row says "Look only: [CHARLIE]", but that item never names D7` |

By inspection, the present implementation accepts these cases. These are new edits to the fixture, not complaints about previously stored data.

**2. P3 — One recorder refusal gives a repair that cannot clear the refusal.**

Where: [backlog-archive.mjs:600](/D:/rr/rh257/raptor-port/scripts/backlog-archive.mjs:600):

> `or state the rule on ${DIR}/${x.area} (D3243)`

When the named item is absent and no test names the ruling, this tells the recorder to restore a page statement. But leaving `Look only` on the full row means the check continues down the item/test branch and ignores that restored statement. Following the offered repair therefore produces the same refusal again.

The neighbouring refusal and the document check already supply the missing instruction.

**Fix:** Change this alternative to:

> `or state the rule on ${DIR}/${x.area} and take "Look only" off its row (D3243)`

Cases for the host:

| Case | Edits and command | Expected result and required message |
|---|---|---|
| `the missing-item refusal gives the complete page repair` | Start with `withLook(c, { item: 'GONE', cite: false })`, commit the prepared fixture, then invoke `--rulings`. | **FAIL**; the output must include `and take "Look only" off its row`. Present wording lacks this instruction. |
| `the complete page repair clears the missing-item refusal` | From that setup, add `- The small arrows are drawn 44 wide on this window [D7].` under the other area’s ordinary topic section. Replace D7’s full-row home cell `Look only: [GONE]` with `this file`. Run the document check. | **OK**; `docsize OK - every record accounted for.` |

The fix is to complete the repair instructions, not to weaken the check.

**Checked and sound**

- The changed instructions preserve D3241/D3243’s distinction between one screen’s appearance and standing rules about permissions, saved information and behaviour across screens.
- They retain the duty to read the relevant choices when planning, building, using or reviewing the affected work, including unbuilt work.
- D3244’s restatement route retains surviving conditions, keeps the old record and requires a fresh reader to compare the pair.
- The labelled agent’s reading of “usual way” is sound: keeping the older rule when a complete restatement cannot be made preserves D971’s safeguard.
- The existing same-change recording, archive-preservation and no-trimming safeguards remain in the changed wording.
- The new mark must open the full row’s final cell; rows without that mark retain the previous page-statement requirement.
- Change-citation checks still apply when a look-only ruling changes a rule stated on a page.
- I found no additional weakening in the map, named-file homes, recorder merge/move paths or the item archiver’s rollback checks.

This was a read-only review. I changed no files and ran no tests; the proposed cases require host verification.

Rulings: none this session.