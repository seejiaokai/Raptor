# [AL-LOOK] step 3a — the emptied places table (a fresh Fable, before the code; D2964)

Written 1 Dec 26 by a fresh, blind Fable helper of chat 229 (read only; no file changed). Its reply, whole:

FABLE-STEP3A-TABLE

Read only; no file changed. Written from his rulings D2975, D2980, D3010, D3011, D3012, D3015, D3018, D3019, D3020 (all 30 Nov 26), D2974, D2970, D2971, D2618, D91, D98.

## The three states, as attributes (`publish.ts:alAttr`, already built)

- **W waiting:** `data-alp="1" data-aln="N"`. **N newest:** `data-alc="N"`, no `data-alo`. **O older:** `data-alc="N" data-alo="1"`.
- **Corner mark** (seats, desks, sim places): W hollow number, N number, O small dot (D2975, D2974).
- **Short mark** (typed boxes): W short dotted line, N short solid line, O small dot (D2975).

## Which states each face may show (the same for every place)

| Face | States | Ruling |
|---|---|---|
| Edit Schedule; working Scheduler Board | W, N, O | D2975, D2618 |
| View-only Sched, working draft | W, N, O | D2975 "every surface"; waiting marks there: D2982 |
| View-only Sched, issued face | N, O; never W | D2975; no W: plan roll-call 7 — READING |
| Look back, week and board | the looked-at version's own = N, earlier = O; never W, nothing of later amendments | D2970 |
| Saved plan; draft day | none | plan row 10 — READING; draft: owner, 25 Aug 26 |
| Board in OIL mode | typed boxes as today; seats, desks, sim places none | D3019; the seats half — READING |

## The table: the place, its mark, the element that carries it

| Emptied place | Mark | Edit Schedule | Read-only week (View-only issued, working draft, look back) | Working board | Board look back / read-only | OIL mode | Ruling |
|---|---|---|---|---|---|---|---|
| Cockpit seat (FCP / RCP) | corner | the `.seat.empty-slot` "+ FCP" box (`html.ts:slotCell`) | the empty `<span class="seat">` it already draws | the `.sb-slot.empty` "+ FCP" box (`board-html.ts:sbSlot`, emits nothing today) | the "— FCP empty —" place — READING (D2975 "every surface"; card 4.1's staging note; D3010's rule names a desk) | none — READING | D2975 over D91 |
| Man off a duty desk, desk left empty | corner, never a line | the desk's "+ add" strip (`ADDZ` in `lCell`), visible at rest | a small empty place where he was (`lSeat` draws nothing today) | the people cell's `ADDZ` strip | a small empty place where he was | none — READING | D2980; no-box pages D3010 |
| Man off a row that keeps others (desk with two, Common, Ground) | corner | a small empty place after the people still on the row | the same | the dashed "+" box where he stood; where the board draws none for that row (`sbMore` closes up), a small empty place after the others — READING | a small empty place — READING | none — READING | D3011. Clash on Edit Schedule: D2980 says the "+ ADD" box, D3011 (later) says after the people; D3011 wins for a row keeping others |
| Man off a sim seat or sim extra | corner | a small empty place after the people left (`lSeat`) | the same | the dashed `.sb-slot.empty` "+" (`seatCell`) or `.pax` "+" (`xSlot`) | a small empty place (nothing is drawn there today) — READING | none: the mode draws a plain list — READING | D3011 |
| Deleted remark | short | under the grey hint, on the remark's `ted` (`fr:` key) | a marked element inside `rmk rk-e` (none today, `html.ts` ~837) | the remark box, grey "Remarks" hint kept, mark under where the words began | the same box, read-only | shows — READING of D3019 | D2975; board hint D3020 |
| Cleared area; cleared area time | short | `.areacell` (`ar:`); `.timecell` (`at:`) | the same cells; the AREA strip is not drawn when both are empty and read-only, so it must be drawn when marked | `.areacell` / `.timecell` (`board.ts` ~378) | the same | shows — READING | area D2975; area time D3018 |
| Stores all off, remark stays | short, where the stores were | inside `.stores`, not on `.rmkcell` | a small place after the remark's words (`storesView` returns nothing) | the same place in the board's remark cell | the same | shows — READING | D3015; the remark's words stay plain |
| Other typed box (a time on a row with nobody, callsign, label) | short | its `ted` element | a marked element where the words were | its box, under where the words began | the same | a time: shows (D3019); others — READING | D3018 |
| Whole row deleted | none | — | — | — | — | — | D3012; the "Changed in" line lists it |

The ALL AVAIL / ALL crowd is outside the table (D2429, D2430).

## Rules that hold across the table

1. **Refilled:** the place loses its emptied mark; the new puck or words wear the ordinary mark for that key (plan step 3a — READING).
2. **Typed or put back to what was published (D98):** the waiting mark goes and the place shows the published mark it had before, if any — an emptied place out at AL1, refilled and emptied again, shows AL1's number or dot again; a seat emptied while waiting and given the same man back shows nothing.
3. **Never occupied or typed in:** draws nothing new; a pristine week's drawn page is unchanged, byte for byte.
4. **Nothing gains room:** a row with a marked emptied place is exactly as tall as the same row unmarked. Tension to settle before the tests: on the read-only week an emptied AREA strip, remark or lone man is not drawn at all today, so "the same row unmarked" needs one meaning — READING: no taller than the row was before it was emptied.
5. **Two amendments on one emptied place:** the latest amendment's number (the book holds one number a key) — READING.
6. **Older state is the dot, never nothing** (D2975 over the plan's earlier Q5).
7. **View-only Sched never shows the missing-time outline** (D2853); a waiting emptied time there wears the short mark alone.

## Tests

Unit, against the drawn page:

1. Cockpit seat emptied, Edit Schedule: W → `.seat.empty-slot` has `data-alp` and `data-aln`; published → `data-alc`, no `data-alo`; a later amendment out → `data-alo="1"`.
2. The same on View-only issued: the empty `.seat` carries N, then O; never `data-alp`.
3. The same on the working board: `.sb-slot.empty` carries W, N, O (nothing today).
4. Board look back at AL1 while the day is at AL2: the "— FCP empty —" place carries `data-alc="1"`, no `data-alo`; no mark of AL2.
5. Desk emptied, Edit Schedule and working board: the `.addz` strip (or its cell) carries W, N, O; no line element.
6. Desk emptied, View-only issued, working draft, week look back, board look back: one small empty marked element in the people cell; working draft shows W, the others never.
7. Row keeping others, week: the marked element follows the remaining pucks; the others keep their own keys and marks.
8. Sim seat and sim extra, working board: the dashed "+" carries W, N, O; read-only board: one small marked place.
9. Deleted remark, read-only week and look back: `rmk rk-e` holds a marked element in N and O.
10. Deleted remark, board: the box keeps its "Remarks" hint and carries the mark; no outline attribute left.
11. Cleared area and area time, read-only week: the cells are drawn and marked though both are empty.
12. Stores to none: the mark sits on the stores place; the remark's words carry no mark attribute.
13. Blank row's time, callsign, label emptied: marked element on every face in its allowed states.
14. Row deleted: no element anywhere carries that row's mark.
15. Saved plan, on a draft and a published day; a draft day with edits: no `data-alc`, `data-alp`, `data-alo` on any emptied place.
16. OIL mode on the board: emptied seat, desk, sim place carry no mark; an emptied time does; leaving the mode, the marks return.
17. Refilled: the emptied mark is gone and the puck wears the ordinary mark.
18. D98: put back to the published value → no `data-alp`; the earlier published mark returns, N or O by the face's version.
19. Never occupied: a pristine week and a marked week's untouched empty seats, desks and remarks draw no new element or attribute.
20. Issued face with changes waiting: no emptied place carries `data-alp`.

Browser, at 402 and 1536, week, View-only (issued and working draft), board:

21. Each place in the table shows its mark in W, N, O; O is the dot; a desk shows no line.
22. Each marked row measures exactly the height of the same row before it was emptied; nothing wraps or is cut off; at least 2px clear under every line.
23. Look back with the eye on the week and on the board: N for the looked-at version, O for earlier, nothing waiting.
24. Board at 125% scaling: the "Remarks" hint stays grey with the short mark under where the words began.
