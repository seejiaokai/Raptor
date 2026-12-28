**How checked:** read the code named below; ran nothing (your two files already show A to F). † = read in code, not run.

## 1. The cause

**The wrong assumption:** that "order changed" is always a list of rows with hidden ids, named by the unit itself, so one writer (`ordersOf`, `order:<kind>`) and one reader (`rowOrderEdit`, on `mov:` items) must meet. In fact three places each keep their own list of lists, their own address and their own idea of what an entry is, and nothing compares them:
- the count (`units.ts`) makes order units in four shapes;
- the writer (`rowlines.ordersOf`) writes ten kinds under one scheme;
- the reader (`pendlist.listEdit`) looks that scheme up for one shape only and keeps an older reader for another.

F and G come from the same habit: evidence is matched by something a later, unrelated act changes (the whole list as it then stood, or display text in the Stores list's order and names then), not by the identity the count uses.

| Unit the count makes | Written | Read | Match |
|---|---|---|---|
| `mov:` rows: wave, formation, aircraft, dutyblock, duty, sim, programme, ground | `logOrders`, `order:<kind>[.ids]`, ids | `rowOrderEdit` from `h.turns` | yes † |
| Day notes (item `dn:<di>`, box holds words) | `order:note`, ids | nothing: `listEdit` falls to its `it\|tr` test and returns null | **no (A)** |
| In-time lines, sorted | `order:intimes.<wave>`, words | nobody reads that place | **no (B)** |
| In-time lines, dragged | keyed `it:` line, lists joined | `facts 'order'`: the whole list must equal today's | only until any line of that wave is retimed, added or removed, then "earlier" † **(G, new)** |
| Traffic lines (window save) | keyed `tr:` line | the same whole-list fact | as G †; a save that reorders and changes a line: no † |
| A word list reordered by typing (delete and retype, type over) | per-line lines only | none | no † |
| People of a list (`.L`, `.P`) | each seat's line | `peopleOrderEdit` from `h.order` | seats yes †; an input's row no †: its people are written as `inp:<id>:people`, never as seats |
| Box parts (name, CX, red box, info only, role, Flies, the wave's five, note public, sim who, times) | their own lines (`cell`, `cx:`, `mark:`, `role`, `fly`, `wave`, view-only) | `boxEdit` | yes † |
| Stores (`st:`) | display text, in the list's order and names then | compared with today's text | **no after a reorder or rename (F)** |
| One jet's own area (`aa`, `au`) | the flight's `ar:`/`at:` line | `boxEdit` returns null | never named †; no door found that changes one jet alone |
| `ff` shift, `dl` desk wave and no-conflict, `gr` src | no line | not read | no door changes them alone (grep) |

## 2. The redesign

**2a. One table: new `src/engine/orderplaces.ts`**
```ts
export const ROW_LISTS = ['wave','programme','ground','dutyblock','sim','formation','aircraft','duty'] as const
export const ORDER_KINDS = [...ROW_LISTS, 'note', 'intimes', 'traffic', 'people'] as const
export type OrderKind = typeof ORDER_KINDS[number]
export const orderPlace = (kind: string, ...parents: string[]) => ['order:' + kind, ...parents].join('.')
export type OrderEvidence = { kind: OrderKind, read: 'ids' | 'words' | 'people', place: string }
export function orderEvidence(u: Unit, days: Day[]): OrderEvidence | null
```
`orderEvidence` rules, anything else null:
- item `mov:<di>.<k>[.<ids>]` with k in `ROW_LISTS`: `ids`, `orderPlace(k, ids)`.
- item `dn:<di>`: `ids`, `order:note`.
- box address `it:` or `tr:`: `words`, `orderPlace('intimes' | 'traffic', ridKey(addr, days).split('.')[1])`.
- item ending `.L` or `.P`: `people`, the item.

Callers of the table:
- `units.ts aspectOf`: its `mov` list becomes `ROW_LISTS` (same values; nothing counts differently).
- `rowlines.ordersOf`: every `at` is built by `orderPlace` (same strings as today, so today's lines still read).

**2b. The reader, `ui/pendlist.ts`**
- `type Turn = { row: ELogRow, plan: number, was: string[], now: string[] }`. Arrays, not maps: words repeat.
- `historyFor.board`: the `order:` branch stores the arrays. `list(r, k)` keeps its per-line facts and also files a turn `{ was: a, now: b }` under `orderPlace(k.startsWith('it:') ? 'intimes' : 'traffic', k.split('.')[1])`. The `order` fact goes.
- `listEdit(h, it)`: aspect `line` keeps today's body. Aspect `order` asks `orderEvidence(u, box.was ? h.issued : DAYS)`:
  - null gives null.
  - `people`: `peopleOrderEdit(h, ev.place, box)`.
  - `ids`: `rowOrderEdit(h, ev.place, a, b)`. a and b are the box's id lists for `mov:`; for notes, the `rid`s of `h.issued[di].notes` and `DAYS[di].notes`.
  - `words`: `lineOrderEdit(h, ev.place, a, b)` with the box's two word lists.
- `rowOrderEdit(h, place, a: string[], b: string[])`: today's body with place and lists handed in. Ground's `turnedByHand` stays for `order:ground`.
- New `lineOrderEdit(h, place, issued: string[], live: string[]): ELogRow | null`, pair by pair, by position:
  1. **The chain.** Walk `h.turns.get(place)` newest first, keeping a turn while its `now` equals the list in hand (start: `live`), then take its `was`. `base` is the list where the walk stops.
  2. **Where each issued line stands in `base`:** the nth copy of its words to the nth copy, else −1.
  3. **Through each chain turn, oldest first,** `step(was, now)` maps each was-index to a now-index:
     - same words overall: nth copy to nth copy (exact for the stable sorts);
     - else same length: i to i (a line typed over is still that line);
     - else the common head keeps its indices, the common tail its indices from the end, the rest −1.
     For every pair alive before and after whose order differs, remember this turn as that pair's last.
  4. **For every pair i < j alive at the end and standing the other way round:** `h.resolve(last && { row: last.row, plan: last.plan, value: '1' }, '1', true, '')`. Return `newest` of those.
  
  It names a hand only for a pair a recorded turn provably turned; otherwise `resolve`'s plan rule or "earlier".

**How it covers what you listed**
- **Equal lines:** the nth-copy rule. Copies are interchangeable to the count too, so any turned pair is credited to a hand that did turn such a pair.
- **Pair by pair:** steps 3 and 4; G goes, since a retime keeps the line's identity.
- **Undo and Redo:** turns are filed only for `active` rows, so an undone step leaves the chain whole.
- **Plan switch, older loaded version:** the chain breaks there. Pairs already turned at `base` go to `resolve` with no evidence, exactly as rows do today; a later drag is still the dragger's.
- **Reload:** `order:` lines keep `pl` and `pv`; keyed lines keep from and to.
- **Lines written today:** same formats, so sorts written today now read. A line holding " / " breaks the chain and reads "earlier", as today.
- **Stays "earlier", on purpose:** an order made by deleting and retyping, or typing over. No turn shows it, and guessing from per-line facts can name the wrong hand.

**2c. So a miss cannot be silent**
- New `ui/orderplaces.test.tsx` holds `DOORS: Record<OrderKind, Door[]>`: each door is a real press that reorders that list on a published day (arrow, drag, section Auto sort, Sort all, Traffic window save, a seat drag). For every door it asserts:
  - exactly one unit of aspect `order`;
  - `orderEvidence(unit)` is not null;
  - "To go out" names Hunter, after `elogLoad` too;
  - Undo empties it and Redo restores it.
- The same test asserts `Object.keys(DOORS)` equals `ORDER_KINDS`, and `aspectOf('mov:0.' + k).unknown` is falsy exactly for `ROW_LISTS`. A new list kind without a reader and a door fails.
- For boxes: `boxEdit`'s `cxParts` and `markParts` become one exported `BOX_PARTS: Record<prefix, (part | null)[]>`, with `null` for a part nothing can change alone (shift, sa, noconf, src). A test walks `dayKeys` of a day holding every row kind and fails if a composite has more parts than its entry.

## 3. C, D, E and F

**C.** `logOrders` returns whether a drawn list moved; no list moved means no line, words or not. `sortAllCommit` still calls `afterSchedMutate` when `sortDay` returned true (stored order and flag did change; one Undo). The section sort's own Ground test becomes this same rule. The toast still says "Every section … sorted" there; I left the words alone.

**D.** In `changesmodel.ts`:
```ts
export const inputMarkWord = (r: ELogRow) => { const m = r.iid ? /^inp:.*:(flag|info)$/.exec(r.pl || '')?.[1] : ''; return m ? MARKS[m as Mark][0] : '' }
```
`histbubble.chgHTML` uses `markWord(r) || inputMarkWord(r)`. Do not fold it into `markWord`: `itemOf` and `nameOf` slice the label by it. The LATE mark's line has the same bare "shown → hidden" †; I left it, since its words are not ruled.

**E.** `histbubble.nameOf`: for a mark or cancel line whose row still stands (`posKey(r.key, DAYS)` not null), the head is `rowName(posKey).trim().replace(/ ·$/, '')`; the frozen label only when the row is gone. This is the same source the window's `itemOf` uses.

**F.** Match by store key, never by text.
- `engine/restore.ts`: hoist `O` out of `dayKeys` as `export const storesValue`.
- `engine/editlog.ts`: `EditField` gains `{ pl: string, pv: [string, string] }` and `logEdit` stores both. `elogLoad` drops a `pv` that has no `pl` (line 350), so `pl` is required.
- The three stores writers (`interactions.ts` 623 and 2353, `textedit.ts` 573) pass `{ pl: 'stores', pv: [storesValue(before), storesValue(after)] }`.
- `historyFor.board`: `pl === 'stores'` gives `put(r, placeKey('stores', k), a, b)`.
- `boxEdit`, `st`: if that fact exists, `h.cell(placeKey('stores', k), a, b)` with the box's own values (already `storesValue` text). A rename, reorder or delete changes no key, and a deleted store stays on the jet.
- Lines already written hold text only. Compare as an unordered set: split both on ", ", sort, and `resolve` on that. This survives a reorder (your test, which writes old-format lines). A rename since reads "earlier", for stored lines only.

## 4. Risks, and the tests that would tell

- **`list()` no longer writes the `order` fact:** `unitswitch-lines`, `unitswitch-words`, `unitswitch-doors`, `changes-kept`.
- **"No move, no line":** `marklines` (Sort all one line; an Auto sort that moves nothing), `changes-kept`.
- **`rowOrderEdit`'s new arguments:** `marklines`, `pendpart`.
- **Live bubble head:** `histbubble.test`, `marklines`, the D4572 cancel tests.
- **`EditField`, the `stores` place:** editlog tests, `storesback`, `engine/restore` tests. A keyed line with `pl: 'stores'` must still sit under its jet in the window (`itemOf` reads `pl` only for mark, cancel and note).
- **`step` on a save that edits and adds at once** (Traffic window) keeps fewer identities: more "earlier", never a wrong name.
- **`ROW_LISTS` import:** the `units*.test` files; the count must not move.

## 5. Tests to add

1. The `DOORS` table and the `BOX_PARTS` check (2c).
2. G: Hunter drags, then retimes a line: Hunter. Saber drags, Hunter retimes another: Saber.
3. The contract's case on In-time lines: Saber swaps two, Hunter drags his own new line to the top: Saber; and after Hunter's Undo.
4. Equal lines: `[A, A, B]` sorted and dragged names the hand; two equal lines swapped make no unit.
5. Sort all moving lines and formations: each list Hunter; Saber then drags one list: that one Saber.
6. A plan switch after a sort: the switcher; then a drag: the dragger. The issued version loaded back: nothing pending.
7. A line holding " / ": "earlier", never a wrong name.
8. Traffic: one save that only reorders names the hand; delete and retype pinned as "earlier".
9. Stores through the real doors; then rename, delete and reorder the list: still Hunter. An old-format line with a rename: "earlier".
10. C: Sort all moving only In-time lines writes the line; Ground's frozen flag alone writes none; one Undo either way.
11. E: a cancelled jet moved: live head; the row deleted: frozen head. D: the CX line unchanged.
12. Notes: one retyped then moved; a new note moved above two issued ones names nobody for them.

FIND 1 | TODAY | an admin ; Scheduler Board, published day with three day notes ; ▼ on the second note, then "N pending": "order changed" says "earlier" | D4585: breaks it
FIND 2 | TODAY | an admin ; Board, published day, a wave with two In-time lines out of time order ; the wave's Auto sort (or Sort all, confirm), then "N pending": "earlier" | D4585: breaks it
FIND 3 | TODAY | an admin ; Board ; add a Ground row, type 04:00 and 04:30, Sort all, confirm: "All changes" says "Every section on Monday sorted" though nothing seen moved | D4078: breaks it
FIND 4 | TODAY | an admin ; Board, History on ; file a Meeting, press its row's red box, open the bubble on the input's own row: bare "off → on"
FIND 5 | TODAY | an admin ; Board, History on ; red box on jet #2, ▲ it above #1, bubble on its remarks box: headed "#2"
FIND 6 | TODAY | Hunter ticks two stores on a published day's jet ; an admin moves a store up the squadron's Stores list ; "N pending": "earlier" | D4585: breaks it
FIND 7 | TODAY | an admin ; Board, published day, a wave with three In-time lines ; drag one line, then change another line's time ; "N pending": the order line says "earlier" (read, not run) | D4585: breaks it
FIND 8 | TODAY | an admin ; Board, published day ; ✕ an In-time line, "+ In-time", type the same words ; "N pending": "order changed", "earlier" (read, not run; stays so under this design)
FIND 9 | NO PRESSES KNOWN | candidate, not run: on a published day take one person out of a shared meeting and put them back: "order changed", "earlier"
FIND 10 | NO PRESSES KNOWN | read only: a LATE mark dropped on an input reads bare "shown → hidden" in the bubble on its row
FIND 11 | NO PRESSES KNOWN | read only: a typed remark's bubble head keeps the old jet number after the jet is moved (frozen label)
FIND 12 | NO PRESSES KNOWN | `boxEdit` returns null for one jet's own area (`aa`, `au`); no door found that changes it alone