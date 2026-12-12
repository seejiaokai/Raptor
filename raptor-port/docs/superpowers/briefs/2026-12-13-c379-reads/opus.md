# Blind code read — a fresh Opus 5.5, on the blind copy D:/raptor-work/379/rc (3260c6e86), chat 379, 13 Dec 26; saved word for word from its hand-back

Blind code read of [DRAFT-COUNT-HANDOVER] (export at 3260c6e86). I read only the brief and `.read/scope.patch`, plus the code, rulings, design doc and docs inside `D:/raptor-work/379/rc`. I did not open any walk, read or scenario file. Nothing was compacted and no handoff block was pasted into my context.

Proof tests, all inside the copy and all failing as described below:
- `D:/raptor-work/379/rc/raptor-port/src/zz-proof-opusreader-1.test.tsx`
- `D:/raptor-work/379/rc/raptor-port/src/zz-proof-opusreader-2.test.ts`
- `D:/raptor-work/379/rc/raptor-port/src/zz-proof-opusreader-3.test.tsx`
- `D:/raptor-work/379/rc/raptor-port/src/zz-proof-opusreader-4.test.tsx`
- `D:/raptor-work/379/rc/raptor-port/src/zz-proof-opusreader-5.test.tsx`

# Findings, most harmful first

## F1. A man replaced by another in a crowd counts 1 new; the same act counts 2 pending (D113, D736, D170/D3461 "counted as a published day's pending is")
- **Proof 3.** Saber puts Ranger on Friday's programme row. Hunter drops Saber's own puck onto Ranger's puck, which writes one line on `a:4.<rid>.0`, bane → stiff.
  - Saber's heading on a day not yet published: **1 new**.
  - The same act on a published day: `dayShownPendCount` = **2**.
- **Expected:** 2. D113 says "On a CROWD (a programme row's list, a desk's extras) each man taken off or added is still one".
- **Same shape:**
  - a desk's or ground row's extras (`.xN`) and a sim's pax (`.pax.N`): `fillSlot` refills the first empty index, so "take A off, add B" lands on one place;
  - any direct drop onto a crowd puck.
- **Cause:** `ui/changesmodel.ts` `unitsOf` does `if (x.from && x.to) n++ // a replacement in one seat (D113)` for every person-key place. It never asks whether the place is a crowd, as `engine/canonical.ts` `placeOf`/`isList` do for pending.
- **Fix:**
  1. In `engine/canonical.ts`, export a predicate `isCrowdKey(k)` built from `placeOf`'s own rule, applied to the rid key's parts after the prefix:
     - `a:` → always a crowd;
     - `d:` → a crowd when it has a 4th part (an extra);
     - `g:` → a crowd when it has a 3rd part;
     - `s:` → a crowd when its 4th part is not `p` or `w` (pax or extras).
  2. In `unitsOf`, change the person-key branch to: `if (x.from && x.to && !isCrowdKey(p.key)) n++; else { if (x.from) bump(offs, \`${dayOf(x)}|${x.from}\`); if (x.to) bump(ons, \`${dayOf(x)}|${x.to}\`) }`.
  3. Re-run proof 3. It should read 2 against 2.
- **Main (51c700ca5):** the same. The single line counted 1.

## F2. A plan switch (and any whole-day swap: template applied, version loaded) leaves every cell's old value standing. The OG tag sits on a man nobody moved, and the count includes places that are no longer on the day.
- **Proof 4.**
  1. Saber puts Ranger on a programme row.
  2. Hunter makes a copy plan, replaces Ranger there with Saber, then switches back to Plan A. The day again shows Ranger where Saber put him.
  3. Saber sees **"2 new"**, and `HOOKS.newToMe` is **true on Ranger's puck**.
- **Expected:** the plan switch line, 1 at most, and no tag. Ranger stands where Saber himself put him.
- **Cause:** `newPlaces` reads "now" for a cell from the last history line on it. A whole-day swap writes one placeless line and no line per cell, so the replaced cell's last line ("bane → stiff") still says Saber. The OG map (`freshOf` → `og`) then tags whoever is in that cell now. Plan copies keep the rows' ids, so the same cell is found.
- **Fix:**
  1. **The tag (technical, do it):**
     - In `freshOf`, store the place's `to` with the date in `og`.
     - In `HOOKS.newToMe(key)`, also require the man in the live cell (`slotVal(key)` → his callsign) to equal that stored `to`.
     - Proof 4 then goes green for the tag.
  2. **The count:** read a key place's "now" from the live day, as sign-off boxes already are (`boxNow`). In the final loop of `newPlaces`, for `kind === 'key'` places dated in the loaded week:
     - resolve `posKey(p.key, DAYS)`;
     - a missing row reads `''`;
     - a person key reads `slotVal` → callsign;
     - a text key reads the text getter;
     - use that as `to`.

     This departs from the design's "now is read from the history", so name it to him as the fix of this hole.
- **Main:** the same. `ogSet` built from the unseen lines' net and had the same tag.

## F3. A day note's typed words outlive the note: a note added, typed and removed by someone else, never seen, reads "1 new" (D3462)
- **Proof 1.** Hunter adds a note, types "BRING THE KEYS" and removes it. Saber sees **1 new**; expected 0.
- **Variant:** Hunter types into an existing note, unseen, then removes it. This reads 2 instead of 1, because the gone row does not take its changes with it.
- **Cause:**
  - A day note's text key `dn:di.i` stays positional (`engine/rowids.ts` NONROW).
  - The removal's `shiftKeys` → `elogRemap` blanks the key of the removed note's lines to `''`.
  - In `newPlaces` such a line has no key and no `pl`, so it falls to the placeless branch `l|seq`. It counts 1 while unseen, and `dropped()` can never link it to the note's `row:<rid>` place.
- **Fix:**
  1. Add to `engine/editlog.ts` an `elogKeyToPlace(key, pl)` that sets `r.pl = pl` on every row whose `r.key === key`, then calls `writeRow(r)`. Wrap it in the same DEFER as `elogRemap`.
  2. In `ui/board.ts`, in `ds.ndel`, before the splice and `shiftKeys`: `if (note && note.rid) elogKeyToPlace(\`dn:${di}.${ni}\`, \`txt:${note.rid}\`)`.
  3. In `ui/changesmodel.ts`:
     - extend `DATED_PL` to `/^(row|cx|hide|txt):/`;
     - in `dropped()` for `kind === 'pl'`, add `if (p.key.startsWith('txt:')) return goneRid.has(p.key.slice(4))`.
     - Leave `pv` unset: the `pl` branch already falls back to `from`/`to`, which are the text.
  4. Re-run proof 1.
- **Main:** worse. Add, the blanked text line and the removal counted 3.

## F4. A Blue/Red answer on a line that is then removed still counts (a row that is gone should take its changes with it)
- **Proof 2,** on the exact line shape `changelines.ts` writes (`sub` = the formation's rid, `fld: 'mission-role'`):
  - add a line, answer its mission role, remove the line, all unseen → **1 new**, expected 0;
  - answer the role on an existing line, then remove the line → **2**, expected 1.
- **Cause:** `dropped()` never drops `kind === 'role'` places. Removing a line does not delete its role record, so no line nets it either.
- **Fix:** in `dropped()`, add `if (p.kind === 'role') return goneRid.has(p.key)`. The role place's key is the formation rid, which is the last part of `row:<w>.<f>`.
- **Main:** worse. All three lines counted.

## F5. Placeless writers missing from the designed list (low)
Each counts 1 per line on a day heading while unseen and never nets:
- **Planning-calendar notes** (`state/changelines.ts` `noteLines`, dated on the note's day, `sect: 'day'`). Hunter adds and removes one → "2 new".
- **"Cleared N items of old clutter"** (`ui/inputedit.tsx`). It is dated today, though it never touches the loaded week, so it shows "1 new" on today's heading.

Either list them with the designed placeless writers for his call, or give the note lines `pl: \`pnote:${id}\`` with `pv` `['', '1']` / `['1', '']` for added / taken away. Main: the same.

# The readings, ruled
- **(a) "not looked at since" = until "Mark all as seen":** supported by D170 ("new to you until you mark it seen"). The code marks nothing on opening the day or the window.
- **(b) the input counting:** supported by D736 and D3956 (filed = 1 with its people; then 1 for each man in or out, plus 1 for the input's other changes).
- **(c) off a seat and into an input pairs as one move:** consistent with pending, whose `peopleOf` includes input rows. Not proven by a test; his to confirm.
- **(d) a new row and the cells typed on it count separately: CONTRADICTED** by D170/D3461 ("counted as a published day's pending is").
  - Proof 5: Hunter adds a ground item and types its name, start and end → **4 new** on a day not yet published, against **1 pending** for the same act on a published day.
  - Fix if he wants parity, in `unitsOf`: collect the rids of new `row:` places with from `''` and to `'1'`, and skip any key place (person or text) whose key holds one of them. It rides in that row's single unit, as pending does.
- **(e) the ⓘ panel shows pending with no gold dot:** his to decide. D3960's "as on the heading" leans toward the dot.
- **(f) sign-offs compared by callsign:** a technical gap, not his to rule. It only bites when an unseen put-back meets a rename. Fix: `writeSign` passes `pv: ['', <pid>]`, and the sign branch compares by id, resolving to callsign only for `boxNow`.
- **Flagged rows:**
  - D3957: changes before a publish still count across it — implemented (no cut).
  - D3960: the panel's hidden room is gone — implemented.
  - D3964: the gold dot is unchanged and "N new" takes the pending colours (`20-changes-quals.css`) — implemented.
  - D3494/D3498: "the heading" = the rows from the day's name to Publish, matching the markup.
- **Unlisted consequence:** a plan switch, template apply or version load leaves stale cell places counting and tagged (F2).

# Explicit negatives (checked, found nothing)
- **Undo/Redo playback** (`rv` lines, `byStep`, the undone set, reverse order) against D3466, D3462, D3954 and D3955, including D3955's tag rule.
- **Every structural add and remove in `ui/board.ts`.** All route through `logRow`, which runs `ensureRowIds` before reading new rids. Children are dropped under a removed wave, line or duty block (`dropped()`'s parent-rid test). The `cx:` place is rid-anchored and dropped with its row.
- **Every `inputLines` line carries a place.** A deleted input drops its detail and person places. The "filed" rule matches D736.
- **Sign-off boxes:** read as shown. A publish empties them quietly. Publish then unpublish nets; publish then Undo nets.
- **`pl`/`pv` survive the save** through `logAction` → `push` → `writeRow` (whole row) → `elogLoad`. No other mapper copies history fields by name.
- **One memo feeds every reader:** the heading, the ⓘ panel (`dayNewToYou`), the window's gold dots (`dayFresh`), the clock (`weekNew`) and the OG tag. The OG check has its own key without the boxes, which is fine because the tag does not read them.
- **The issued face (PVQ):** shows the History button only, no count, no "To sign" tag. A look at a version on the edit surfaces shows neither.
- **"To sign" / "To publish"** is drawn only inside `changedInHTML` on working faces. It is shown exactly when an amendment waits (`notYetSigned` ⇔ `dayHasChanges`).
- **The Board's markup order** matches D3496. The layout was not checked visually.

# Tidiness note (filed, not fixed)
- **Repeated:**
  - `chgDayCounts` and its `MEMO` no longer have any production caller (`dayCounts` is tests only), yet they still compute `netAll`.
  - `undoneSteps()` and `newPlaces`' own undone set walk the same history twice.
  - The `inp:` regexes appear in both `dropped()` and `unitsOf`.
  - `signedName` re-parses the label `signLine` already parsed.
- **Named unclearly:**
  - `Place.key` holds three different things: a cell key, a `pl`, or a role's formation rid.
  - `NOCUT`, `rep`, `of`, and the dayCounts variable `nw`.
  - html.ts's vestigial `cc={fresh:...}` object.
- **Comments out of step:**
  - The `changesmodel.ts` header still says the counts are "in LINES … the admin's icon counts the week, a line once".
  - The [DRAFT-COUNT-AFTER-UNDO] block above `EMPTY` still says "NEW TO YOU is the same net change worked out over the lines new to you alone".
  - The `chgDayHasLines` comment says it "keeps the count's room", which D3498 removed.
  - The memo comment above `MEMO` describes a chip memo no heading reads.
  - `board.ts` `boardSignBody` still says Publish is "Placed … right after the sign-off names" and that "The 'Not yet signed' marker rides beside the tag".

