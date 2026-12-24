# Plan: a shared input's amendment mark goes on the row that changed ([CUT-INPUT-AL-MARK], chat 569, 24 Dec 26)

His word to do it: 24 Dec 26, "Fix it next". High risk (the published record). Written by the host (Opus); challenged once, blind, by a fresh Fable (Astra's seat, D3464, nothing owed) and a fresh Opus; both found the rule right, and their points are in. By reading, but for the tests and pictures named. Paths are under `raptor-port/`.

## The fault
Friday is published with one overseas duty for Drifter, Hex, Ranger and Tally. Hex's remark alone is changed, so Hex gets an input of Hex's own; AL1 goes out. The yellow "changed in AL1" mark stands on Drifter, Ranger and Tally, whose rows read as before, and not on Hex. D3013: a change, once out, is marked as any change of that amendment. Seen in the running app, desktop and phone.

**Cause.** `src/engine/publish.ts inpAlAttr` finds the amendment by the ids in its stored `diff`. A person cut out is folded into the shared input's one entry (D736), so the entry names the shared input alone. Its comment records this as a known limit; no record shows he was told.

**The same reason:** a person added to a shared input marks everyone in it; a person taken out marks everyone left; a leave filed again under a new id by the Leave War, then frozen by a later amendment, loses its mark.

## The rule
**A row is marked by the last amendment at which what that row shows changed.** Never by an id.
- **What a row shows** = `inpDetailKey` of the input read as that one person's. It reads the same fields as the count does, one person at a time.
- **Version n's rows** = those keys for every person of every input frozen in version n that stands under Unavailable (`listedUnavail`). Being in the list does the work of the place: no `placeOf` in the key.
- **Rows are counted, not only listed:** amendment n marks a row when version n holds MORE rows of its key than the version before. So a second row reading like one already there is marked (both are: nobody can tell them apart).
- **Up to the version on screen** (`faceSeq`): that version's own mark is the newest, an earlier one older (D2970, D2971). Nothing, unless the row's key is among the rows of the version on screen.

**The count also names changes that alter no row left on the list.** Four cases: a person taken out altogether; a person given an input of their own that reads the same that day (one of a group leave falls sick on the first day: the other days); a person moved between two inputs that read alike; an overseas duty rejected and put back with → Unavail. Those mark no row, as a deleted row marks none (D3012) and an amendment may mark nothing (D2971); "Changed in" still lists the amendment.

## The build
1. **`engine/inputs.ts`:** `unavRowKey(rec, person)` = `inpDetailKey({...rec, people:[{p: person}]})`. The explicit one-person list matters: a face keeps the record's whole `people`, which `whoKey` reads, and a cut-out record keeps the shared input's old `person`. `unavRowKeys(recs)` = a Map key → how many, over `listedUnavail` records and `peopleOf` (never `facesOf`: it mints an id on a stored copy).
2. **`engine/publish.ts inpAlAttr(di, face)`:** takes the drawn face. Returns '' before any key is made when the day has no amendment or the version on screen is the Original. The map, once per day and face per read pass (`passMemo`, the version number in its name): versions = `dayVersions(di)` without 'live', each through `daySnapOf`, oldest first, up to the one on screen, as `engine/trafficmarks.ts trafficRows` does. For amendment v with p the version before it: skip v when its `diff` names no `inp:` / `inv:` address (cost), or when v or p cannot be read or holds no `inp`; else every key v holds more of than p takes v's number. Answer only for a key among the rows of the version on screen. The `look` flag and the `same` bridge go: the key does their work.
3. **`ui/html.ts unavMarkAtt`** hands the face on; both callers (week, board) already hold one with `person`.
4. **The waiting mark, only on his yes (below).** `unavPendAtt`: dotted when the day's rows now hold more of the key than its current version's (`dayCurVer`, never the version looked at), the live rows read as `dayInputsFrozen` reads them; one body with step 2, so the two cannot drift. The guards stay (a look, the issued face, a draft day); an early way out when nothing waits. A version with no `inp`: as today. `pendingInputIds` stays: three tests of the count's list read it.
5. **The words that say the old rule:** `docs/ui-contracts.md` ("named limit", about lines 1134 to 1143; about 12928), `docs/file-map.md`, the comments at `publish.ts` (over `pendingInputIds` and `inpAlAttr`), `html.ts` (over `unavPendAtt`, `unavMarkAtt`), `board-html.ts sbInpRow`, `pendlist.ts`, `04-pucks-sections.css`, the head of `unavmark.test.tsx`: each only as far as it becomes untrue. On a yes also `.claude/rules/decisions/scheduler.md`'s D1784 line, by the host.

Nothing stored changes: the amendment's `diff`, count, signatures and snapshot stay. No word on screen changes.

**Speed:** measure a week with ten amendments on each of five days, before and after, by `docs/performance.md` Part 1.

## The question for him
While a change waits, everyone in the shared input wears the dotted mark today. Should it, too, go only on the people whose own row changed? Recommended: yes. **The cost:** in the four cases above the day reads "1 pending" with no row dotted; the change is in the list behind it.

**A yes changes two pinned tests** in `ui/unavmark.test.tsx`, named in the closing report with his answer (D4503): "a man split out of a shared input…" (every row of both records marked) and "a man moved between two inputs…" (the input he left marked).

## What must stay true
One person's input filed, edited, re-dated, → Unavail from the Ground Programme; the shared remark changed for all (every row); put back in a later amendment (that one marks it); View-only Sched, a member's sign-in, a look back, a reload, Undo, Redo; hidden medical words (no mark today, none after); OIL Earn, Personal Inputs, the Ground Programme.

## The tests
`src/ui/sharedinputmark.test.tsx` (written first). Add: each of the four cases, the count and the marks together; two rows reading alike, the second filed after publishing; AL2 withdrawn (AL1 the newest again) and AL2 issued again with another change; the re-file frozen by a later amendment; changed in AL1 and put back in AL2; rejected at AL1, back at AL2; a CX, the till tick, a kind changed; Undo and Redo across the issue; the board's older mark (D3060); a version that cannot be read is never the "before". An invariant over all of them: a row marked ALn means ALn's stored `diff` names an input.

## Beside it
- [COMBINED-INPUT-ROWS] (D2777) will draw a shared input as one row, its marks a puck. The rule serves a puck added or changed; a puck taken out will need its mirror for D2975's emptied place, built there.
- **To file, older:** an overseas duty rejected and put back reads 1 pending for good though the day is as published (D98): `dayFilingFingerprint` reads '' before and 'u' after. By reading.
- Neither chat 570's branch nor chat 573's changes `inpAlAttr` or `unavMarkAtt` (compared 24 Dec 26).
