# [AL-LOOK] step 2 — the newest-amendment rule table (a fresh Fable, before the code; D2964)

Written 1 Dec 26 by a fresh, blind Fable helper of chat 229 (read only; no file changed). Its reply, whole:

FABLE-STEP2-TABLE

Read only; no file changed. One rule covers every face:

**faceSeq(day) = the sequence of the version ON SCREEN for that day.** Inside a snapshot swap it is `verSeq` of the swap's own version (`html.ts:withDaySnap`, its `ver` / `PVV`); outside a swap it is `verSeq(dayCurVer(di))` (`publish.ts:dayCurVer`). A published mark with number n (`SCHED.changes[key]`, read in `publish.ts:alAttr`) is NEWEST if n === faceSeq, OLDER if n < faceSeq. Never taken from the marks present (D2971).

## The table

| Face | How it is drawn today | Newest = | Older | Waiting | After Unpublish of the newest |
|---|---|---|---|---|---|
| Working copy (Edit Schedule, working board) | live, no swap (`html.ts:dayHTML`; `SchedBoard.tsx` → `boardHTML(di)`) | `verSeq(dayCurVer(di))` | every n below it; ALL marks when the newest left none (D2971) | `data-alp` + `data-aln=nextSeq(di)`, dotted (D2618) | `unpublishDay`: that AL's marks leave `changes` and become pending; `cur[di]` = prior version; its record is spliced out (`retireIssued`), so `nextSeq` gives the same number back. Prior AL is newest again; back at Original, nothing is lined; Original off → draft day |
| Issued face (View-only Sched) | `dayIssuedHTML` → `withDaySnap(di, dayCurVer(di))` | the swap's version (= the day's current) | n below it | none: the swap sets `pending={}` (plan row 7) | redrawn from the prior version's own snapshot: prior AL lined, the retired AL's marks absent |
| View-only Sched working draft | `viewDayHTML`: `VWORK` → live `dayHTML(di,false)`, no swap | as the working copy | as the working copy | shown, as Edit Schedule (D2982 line 4; the attributes are already emitted, the stylesheet hides them today) | as the working copy |
| Look at an older version, week | `dayPreviewHTML` → `withDaySnap(di,ver)`; marks are `snap.c`, frozen at issue (`daySnap`) | `verSeq(ver)` looked at (D2970) | n below it | none | the look is unchanged while its version exists; a look at the retired version no longer resolves (`daySnapIn` → null) and falls to the live draw |
| Look at a version, board | `SchedBoard.tsx:487` `withDaySnap` → `boardHTML(di,true)` — the same swap | `verSeq(ver)` (D2970) | n below it | none | same. The sign strip is built OUTSIDE the swap (`board.ts:boardSignBody`, from `DPREV.get(di)`) |
| Look at a saved plan (`d:<id>`) | `daySnapIn` returns `{d, c:{}}` | none | none | none | nothing; no mark of either kind (plan row 10) |
| Draft day | `alAttr` returns '' for a pending key when `!dayApproved` | none (`dayCurVer` null) | none | none (owner, 25 Aug 26; D172's OG tag untouched) | — |

## Where the plan and the rulings differ, or a face is missing

1. **Emptied places.** Plan Q5's old "nothing once older" is not his answer: an emptied place keeps the older dot (D2975, D2980, D3010, D3011, D3015, D3018 win, later). So the older flag must ride every key such a place is drawn from, not only words and pucks.
2. **A request filed after publishing, once out (D3013 over D1784).** Today its only mark is the waiting one, emitted outside `alAttr` (`html.ts` ~2429, from `pendingInputIds`). Its new published mark must use the same faceSeq rule; step 2's tests do not list it.
3. **Traffic on View-only Sched.** The plan's step-7 test still says "none … until card 5"; D3014 answered: marked on every page.
4. **Faces not in the plan's list** (reading): (a) a look at the CURRENT version with changes waiting (`board.ts:219` shows the case exists): newest = that version, no waiting marks; (b) a look at the Original on an amended day: nothing marked or lined (its snapshot's marks are empty — reading, not traced); (c) the ALL AVAIL window, replayed through `html.ts:withChipWorld`: inside the swap it follows the look or issued rule, with no version the live one.
5. "Live and issued use the day's current version" (plan) agrees with the rule above, but build the issued face from the SWAP's version, so one code path serves it and the looks.

## Traps

- `dayCurVer` reads live `SCHED.cur`/`als`, which the swap does not replace: inside a look it gives the live answer (plan's trap, confirmed in `withDaySnap`).
- `alAttr` is in `src/engine`; `PVV` is private to `ui/html.ts`. The swap must hand the version to the engine, set and restored in the same `try/finally` (reading: one engine-side value beside the `changes`/`pending` swap).
- `dayCurVer` is costly (`daySnapIn` → `als.find`; fallback filter + sort): once per day per paint, never per cell. `passMemo` is keyed by kind + day + day object; a look's object differs, yet the calculation would still read live — hence the swap's version first.
- `bookEmpty()` stays the first check after the OG tag; a newest mark's string must stay exactly today's (`data-alc`, `title`); only an older mark gains the attribute. `data-alp=` untouched (the note toggle parses it).
- `verSeq('d:…')` on a plan: guard, though `c:{}` means no mark asks.
- `alAttr` emits `data-alc` before any `dayApproved` check: a stray mark on a draft day (or n above faceSeq) would print. Emit no older flag when the version is null, and hold it with test 9 (reading).
- `title="Changed at ALn"` stays (D3016's hover; plan 1.1).

## Tests (input → expected)

1. Mon ORIG→AL1 (time)→AL2 (name), remark waiting, live: AL1 mark older; AL2 mark `data-alc="2"`, no older flag; remark `data-alp`/`data-aln="3"`, no older flag.
2. Same, issued face: AL1 older, AL2 not, no `data-alp` anywhere.
3. Same, View-only working draft: identical to 1.
4. AL3 changes only OIL (separately: only deletes a row): AL1 and AL2 both older; nothing newest (D2971).
5. Unpublish AL3: AL2 not older, AL1 older; AL3's former marks `data-alp`/`data-aln="3"`.
6. Unpublish down to Original: no `data-alc` on the day; then Original off: no mark at all.
7. Day at AL3, look at AL1 on the week: AL1 mark not older; no waiting mark though changes wait live (D2970).
8. Same look on the board (`withDaySnap` + `boardHTML(di,true)`): same. Then live again in the same paint pass: AL1 older (the memory trap).
9. After every step above, on every face: no mark carries n above faceSeq.
10. Look at AL2 on a day at AL6: AL2 newest, AL1 older, none of 3–6 present.
11. Look at a saved plan, on a draft and on a published day: no `data-alc`, `data-alp` or older flag.
12. Draft day with edits: no mark; OG tag output unchanged.
13. Tue at AL1 beside Mon at AL6: Tue's AL1 not older (each day its own track).
14. Value typed back to the published one: published mark returns, older or newest by faceSeq (D98).
15. Emptied seat, desk, remark at AL1, day now AL2: carries the older flag (D2975).
16. Pristine week: HTML byte-identical; `alAttr` returns '' with no version lookup.
17. One paint of a marked week: the version lookup runs at most once per day per face.
