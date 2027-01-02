import { HOOKS } from '../engine/hooks'
import { elogAllFor, elogWhen, elogWho, elogVal, elogKeySet, ELOG, keyLabel, rowTouches, dateOfDi, unlisted } from '../engine/editlog'
import { lineIds, lineIsOneMans, lineNames } from '../engine/lineinput'
import { posKey, ridKey } from '../engine/rowids'
import { seatRow, iuParts } from '../engine/keys'
import { rowPlaces, rowRef, slotVal } from '../engine/slots'
import { rowItemKey } from '../engine/oil'
import { DAYS } from '../engine/data'
import { PEOPLE, whoId } from '../engine/people'
import { inpById, inpLabel, idsOf, listedUnavail } from '../engine/inputs'
import type { ELogRow } from '../engine/editlog'
import { HISTMODE, SBDAY, esc } from '../state/view'
import { screenBox } from './kbscroll'
import { cxWords, inputMarkWord, isCx, markWord } from './changesmodel'
import { rowName } from './rowlines'

/* THE HISTORY BUBBLE (owner, 11 Aug 26) — with History on, one detail tells
   you what it was, who changed it and when.

   Two gestures, deliberately different, because the two devices are:
     DESKTOP  hover. A pointer can rest on a thing without committing to it,
              so the bubble costs nothing and the click still belongs to
              editing.
     PHONE    tap — AND THE EDIT STILL HAPPENS. A finger has only one
              gesture, so making the bubble take the tap would mean History
              turned the board read-only, which is the opposite of a view
              mode. The bubble is `pointer-events:none` and this listener
              never calls preventDefault or stopPropagation: the same tap
              arms the seat or focuses the field exactly as it would with
              History off, and the bubble simply appears alongside.

   ONE element, at body level, reused. Not one per cell: the board's DOM
   ceiling (probes/perf-port.cjs) counts every node under #sbBoard, and a
   bubble per cell would be a hundred-odd nodes to say something that can
   only ever be true of the one detail under the pointer. Body level also
   keeps it clear of the panels' string-diff repaints, which would otherwise
   throw the bubble away mid-hover. */

let bub: HTMLDivElement | null = null
let anchor: HTMLElement | null = null
let hideT: any = null
/* the SHORT GRACE a long story gets once the pointer leaves its cell (D105 — so a mouse can reach the scrolling list):
   running while `grace` is set; anything the pointer crosses on the way does not restart or cut it (walker B3,
   25 Sep 26: the gap between the cell and the bubble is itself an element, and hiding on it took the bubble down on
   the first step of every hand-like path) */
let grace = false
function startGrace() { if (grace) return; grace = true; clearTimeout(hideT); hideT = setTimeout(() => { grace = false; hideHistBub() }, 350) }
function stopGrace() { if (grace) { grace = false; clearTimeout(hideT) } }
/* EXPANDED — every change to this detail, not just the newest (owner, 11 Aug
   26). PINNED — it stays until something puts it down, rather than following
   the pointer out or timing out. The two are separate because they arrive
   separately: a phone taps the bubble's own "more" control to expand, while a
   row clicked in the changes list arrives already expanded AND pinned. */
let expanded = false
let pinned = false
export function histBubExpanded() { return expanded }
export function histBubPinned() { return pinned }

/* the native tooltip of the cell we are currently covering, parked while the
   bubble is up. alAttr() puts a title="Edited — not published yet" on exactly
   the cells that carry history, and the browser would pop it a second later,
   over the top of ours, saying less. Parked rather than removed for good: it
   is the only thing that tells a keyboard or screen-reader user the same
   fact, and History is a mode you switch off. */
function parkTitle(el: HTMLElement) {
  if (el.title) { el.dataset.histT = el.title; el.title = '' }
}
function restoreTitle(el: HTMLElement) {
  if (el.dataset.histT != null) { el.title = el.dataset.histT; delete el.dataset.histT }
}

function box() {
  if (bub && bub.isConnected) return bub
  bub = document.createElement('div')
  bub.className = 'histbub'
  bub.setAttribute('role', 'status')
  /* A LONG BUBBLE SCROLLS INSIDE ITSELF (owner, D105, 25 Sep 26 — "that bubble once past a certain size the user
     can scroll within that bubble to see the list"). Its list takes the pointer only once it overflows (paint,
     below), so the desktop pointer may travel from the cell INTO the bubble to scroll it: leaving the bubble is
     what puts it down then, unless the pointer went back onto the cell it belongs to. */
  /* the scrolling list is the only part that takes the pointer (the bubble stays pointer-events:none, the History
     contract): entering it cancels the grace the cell's mouseout started; leaving it for anything but the list or
     its own cell puts the bubble down */
  bub.addEventListener('mouseover', () => { if (!HOOKS.isPhone()) stopGrace() })
  bub.addEventListener('mouseout', (e: any) => {
    if (pinned || HOOKS.isPhone()) return
    const to = e.relatedTarget as HTMLElement | null
    if (to && to.closest && to.closest('.histbub')) return
    if (cellOf(to) === anchor) return
    hideHistBub()
  })
  document.body.appendChild(bub)
  return bub
}

/* RE-CHECK A BUBBLE THAT IS ALREADY UP: re-anchor it where its cell still
   exists, take it down where the cell has gone. Called on every scroll and
   resize (the board moves under a fixed bubble) and — since the audit,
   12 Aug 26 — by SchedBoard.tsx after a panel repaint, because a repaint is
   the other way an anchor can vanish: the panel's innerHTML is replaced
   wholesale, so a row deleted from another surface left a pinned bubble
   telling a deleted row's story from stale coordinates until the next
   scroll happened to notice. Cheap enough to call unconditionally: it is a
   boolean on a variable that is null unless a bubble is actually up. */
export function histBubRecheck() {
  if (!bub || !bub.isConnected) return
  if (anchor && anchor.isConnected) place(bub, anchor)
  else hideHistBub()
}

export function hideHistBub() {
  clearTimeout(hideT); grace = false
  if (anchor) { restoreTitle(anchor); anchor = null }
  if (bub && bub.isConnected) bub.remove()
  bub = null
  expanded = false; pinned = false
}

/* Every addressable cell on the board, and the slot key each one stands for.
   Most carry their key outright (data-bfld for a typed field, data-slot for a
   seat); five older ones predate that grammar and carry only the address, so
   the prefix is put back here. Nothing new is added to the builders for this
   — a data-histkey on every cell would be several hundred extra attributes on
   a surface with a measured DOM ceiling, to repeat an address already there. */
/* `data-inprow` ([DRAFT-PENDING], Astra DP-08): a row under Unavailable — an input's own address, `iu:<iid>` */
/* `data-wsel` ([HIST-PHONE-HIDE], Astra's plan read 02): the board's wave-title box — its `wl:` line was listed in the window
   but the box itself answered nothing */
const CELL_SEL = '[data-bfld],[data-slot],[data-store],[data-bombs],[data-area],[data-atime],[data-intimes],[data-txt],[data-inprow],[data-wsel]'
/* a LOOK — a saved plan or an issued version, on the week (`.preview`) or the board (`.pv-frozen`) — is a document, not
   your history: no bubble, no dot, no jump into it (Astra's plan read 01) */
const LOOK = '.preview,.pv-frozen'
/* the gold dots (below) and their tests ask the same question of the same cells */
export const HIST_CELLS = CELL_SEL
function cellOf(t: EventTarget | null) {
  const el = (t as HTMLElement | null)
  if (!el || !el.closest) return null
  const c = el.closest(CELL_SEL) as HTMLElement | null
  return c && !c.closest(LOOK) ? c : null
}
/* THE REVERSE OF keyOf — which cell on screen stands for this key. Used by the
   changes list to jump to the detail a row names (interactions.ts's
   jumpToChange). A linear scan of the addressable cells rather than a
   `[data-…="…"]` selector per family, deliberately: it runs keyOf itself, so
   the two directions cannot drift apart, and the five older attributes whose
   prefixes are put back by hand have exactly one implementation. ~250 cells on
   the widest board, once per click on a list row. */
export function findHistCell(root: ParentNode, key: string): HTMLElement | null {
  const k = String(key)
  const cells = [...root.querySelectorAll(CELL_SEL)] as HTMLElement[]
  return cells.find(e => keyOf(e) === k && !e.closest(LOOK)) || null
}

/* AN INPUT'S LINE, BY ITS INPUT — whoever of its people the key names. Under Personal Inputs an input of several is ONE
   line, addressed by the first of its people as they are DRAWN (A to Z — `iu:<iid>~<person>`), while a change-history
   line names whoever the change was about, or the first to JOIN, or nobody (`iu:<iid>`). The exact cell is tried first
   (findHistCell — under Unavailable each man has a row of his own); this is the fallback, so a tap on a change of the
   input never answers "not shown on this day" with its line in plain sight (found by the re-expressed tests, step 6 of
   the one-rule build: an input whose first to join was not its first A to Z). */
/* IS A ROW OF THIS INPUT ONE MAN'S OWN ROW - the Unavailable list, a row a man (D737) - or the input's ONE line under
   Personal Inputs, which is everyone's? Both are addressed `iu:<iid>~<person>` (the line by its first person as drawn),
   so a line of the history about ONE person put in or taken out is kept to his own row only where each man HAS a row;
   the one line tells them all. (The mark that a line is one man's is stored since the one-rule job's check, 12 Oct 26 -
   engine/editlog.ts logAction - so this question is first asked now.) */
const oneMansRow = (iid: string): boolean => { const inp: any = inpById(iid); return !!inp && listedUnavail(inp) }   // a rejected overseas duty is one line under Personal Inputs (D1393)
export function findInputCell(root: ParentNode, key: string): HTMLElement | null {
  const p = iuParts(String(key))
  if (!p || !p.iid) return null
  const cells = [...root.querySelectorAll(CELL_SEL)] as HTMLElement[]
  return cells.find(e => { const q = iuParts(keyOf(e)); return !!q && q.iid === p.iid && !e.closest(LOOK) }) || null
}

/* CAN THE BOARD SHOW THIS DETAIL AT ALL? Four key families are edited
   somewhere the board does not draw: `ar:`/`at:` (the area and area-time
   strip) render on the WEEK only — measured, 0 of each inside
   `.sb-boardwrap` against 16/16 in the document (`it:`, the in-times, was a
   third until the board drew them — [BOARD-INTIME-JUMP]) — and `tr:`
   (traffic) is typed into a modal and has no cell anywhere.

   This is not the same question as findHistCell returning null, and keeping
   them apart is the whole point. A key that is MISSING can be missing for two
   reasons: the row was deleted since the edit (worth saying so), or it was
   never drawable here (saying "no longer on this day" is then simply untrue —
   the detail is fine, it is on the other surface). The changes list asks this
   first so a row that could never work is not a button at all, which is the
   same answer it already gives a structural entry.

   Found on 11 Aug 26 by the handoff's own doc check, after the two changes
   that combined to create it shipped separately: one made these four log a
   value at all, the next made list rows clickable. Neither was wrong alone.
   `wl` joined on 12 Aug 26 for a subtler reason than the four: the wave
   label IS on the board — but as the title of a [data-wsel] <select>, which
   is none of the cell attributes findHistCell can answer for, so a wl: jump
   could only ever toast an untruth about a wave sitting in plain sight. */
/* `wl` left this list with [HIST-PHONE-HIDE] (Astra 02): the wave title's box is a cell now (`data-wsel`) */
/* `it` left it with [BOARD-INTIME-JUMP] (reader AB's second pass, 6 Oct 26): the board draws the In-time / Rally block
   now, editable (`data-intimes`, board.ts) — the line in the changes window was not a button for a cell in plain sight */
const NO_BOARD_CELL = ['ar', 'at', 'tr']
export function histJumpable(key: any) {
  const k = String(key || '')
  if (!k) return false
  const c = k.indexOf(':')
  return c < 0 ? true : !NO_BOARD_CELL.includes(k.slice(0, c))
}
/* …and the WEEK's answer, since the jump lands on the page you are on (owner, D107, 25 Sep 26): the week draws the
   area strip and the in-times the board does not, and the wave label as a typed field; only the traffic is typed
   into a modal with no cell anywhere. Anything else the week turns out not to draw is said on screen by the jump
   itself (interactions.ts jumpToChange), never silently dropped. */
export function weekJumpable(key: any) {
  const k = String(key || '')
  if (!k) return false
  const c = k.indexOf(':')
  return c < 0 ? true : k.slice(0, c) !== 'tr'
}
/* WHICH PAGE ALONE DRAWS THIS BOX ([HIST-JUMP-EMPTY-SEAT], the owner's find, 10 Oct 26). The jump's two sentences —
   "shown on the week, not on the board" and "shown on the scheduler board" — were said of anything it did not find
   whose row still stood, so an emptied seat (drawn on neither page) was sent from each page to the other. They are
   said now only of a box that IS on the other page and not on this one, and that is decided here, from the KIND of
   box, never from "not found":
     · the week alone draws a Common Programme row's second line (`ap:…​.sub` — board-html.ts keeps the field, not the box);
     (until D1083, 20 Oct 26, the board alone drew a standby line's B box — SC, AVALON, BB; the week draws it now.)
   null — both pages draw it, or it is a seat (findSeatRow below), or nothing is known of it: the jump then says only
   that it is not shown here. `key` is positional. The list is PROVED, not vouched for: histjump.test.tsx sets every
   box either page draws, on every day of the demo week and on a day flying all three standby kinds, against what the
   other draws, and fails on a box this function gets wrong. */
export function onlyOn(key: any): 'week' | 'board' | null {
  const k = String(key || '')
  if (/^ap:.*\.sub$/.test(k)) return 'week'
  return null
}

/* THE ROW AN EMPTIED SEAT IS ON ([HIST-JUMP-EMPTY-SEAT]). A row that lists its people — a Common Programme row, a duty
   desk and its extra people, a sim's passengers, a ground row — draws a seat only while someone is in it, so a change
   line about a man who has since left names a place nothing draws. The line still has somewhere true to go: the row.
   In order: the row's own people box (`data-fill`, drawn wherever the schedule is edited — the week and the board
   alike); else the people cell another man of that row still stands in (View-only Sched draws no box to add to);
   else the row's name. null: the key is not a seat, or this page draws nothing of its row. `key` is positional — the
   jump has already resolved the row by its id. */
const ROW_NAME: Record<string, [string, string]> = { a: ['ap', 'prog'], d: ['dr', 'role'], s: ['sr', 'label'], g: ['gr', 'prog'] }
export function isSeatKey(key: any) {
  const k = String(key || ''), c = k.indexOf(':')
  return c < 0 ? /\.[pw]$/.test(k) : !!ROW_NAME[k.slice(0, c)]
}
export function findSeatRow(root: ParentNode, key: string, who?: string): HTMLElement | null {
  const k = String(key)
  if (!isSeatKey(k)) return null
  const c = k.indexOf(':'), live = (e: Element | null | undefined) => (e && !e.closest(LOOK) ? e as HTMLElement : null)
  /* OIL EARN MODE draws a row read-only — its name an OIL switch, its people plain pucks or a crowd's switches — so
     nothing on it is a history cell. But the name switch carries its row's own item (`r:<row id>`, oilmode.ts), so
     the row can still be found: the man himself (`who`) where he stands on it — his switch in a crowd, else his puck —
     else the row's name. The jump only MARKS what it lands on; it presses nothing, so nobody's OIL moves (Astra's
     scenario read, 10 Oct 26 — a man in plain sight was "not shown on this page"). */
  const oilRow = (rid: any): HTMLElement | null => {
    if (!rid) return null
    const sw = ([...root.querySelectorAll('[data-oilitem]')] as HTMLElement[]).filter(e => e.dataset.oilitem === rowItemKey(rid) && !e.closest(LOOK))
    const name = sw.find(e => !e.dataset.oilp); if (!name) return null
    if (!who) return name
    const mine = sw.find(e => e.dataset.oilp === who); if (mine) return mine
    const on = name.closest('.sb-arow,.sb-line,.pl-row,.ah-row,.form')
    const pk = on ? ([...on.querySelectorAll('[data-person]')] as HTMLElement[]).find(e => e.dataset.person === who) : null
    return pk ? (pk.closest('.seat') as HTMLElement | null) || pk : name
  }
  /* a flying seat is drawn empty wherever the schedule is edited; the read-only page draws only the other seat of the jet */
  if (c < 0) {
    const mate = findHistCell(root, k.replace(/[pw]$/, m => (m === 'p' ? 'w' : 'p')))
    if (mate) return live(mate.parentElement)
    const a = k.split('.'), d: any = (DAYS as any)[+a[0]!], f = d && ((d.waves || [])[+a[1]!] || {}).formations
    /* …and with nobody in the jet at all, its remark cell: the read-only page draws no seat to land on */
    return oilRow(f && f[+a[2]!] && f[+a[2]!].rid) || findHistCell(root, 'fr:' + k.replace(/\.[pw]$/, ''))
  }
  const row = seatRow(k), r: any = rowRef(k.slice(0, c), row.slice(c + 1).split('.'))
  const box = ([...root.querySelectorAll('[data-fill]')] as HTMLElement[]).find(e => e.dataset.fill === row + '.+')
  if (live(box)) return box!
  for (const p of rowPlaces(row)) { const at = findHistCell(root, p.key); if (at) return live(at.closest('.ppl')) || live(at.parentElement) }
  const [np, nf] = ROW_NAME[k.slice(0, c)]!
  return findHistCell(root, `${np}:${row.slice(c + 1)}.${nf}`) || oilRow(r && r.rid)
}
export function histKeyOf(el: HTMLElement) { return keyOf(el) }
function keyOf(el: HTMLElement) {
  const d = el.dataset
  if (d.bfld) return d.bfld
  if (d.slot) return d.slot
  if (d.txt) return d.txt
  /* a store chip's address ends in the store's own key (`…ai.tpod`); the
     amendment mark, and so the log, is on the AIRCRAFT (`st:di.gi.li.ai`) —
     every store on one jet is one edit, which is how the chips render */
  if (d.store) return 'st:' + d.store.split('.').slice(0, 4).join('.')
  if (d.bombs) return 'st:' + d.bombs
  if (d.area) return 'ar:' + d.area
  if (d.atime) return 'at:' + d.atime
  if (d.intimes) return 'it:' + d.intimes.replace('|', '.')
  if (d.inprow) return 'iu:' + d.inprow
  if (d.wsel) return 'wl:' + d.wsel
  return ''
}

/* THE STORY OF A CELL, oldest first — the ONE answer the bubble, the dots and their tests share ([HIST-PHONE-HIDE]). A
   schedule detail: its key's lines on the loaded day (`elogAllFor`). An input's own row (`iu:<iid>` — Astra's plan read
   03): its lines have no key; they are the input's (`iid`, or among `iids` when a move re-filed it) that touch the row's
   OWN day — the day section it sits in on the week, the board's day on the board. */
function dayOfCell(el: HTMLElement): string | null {
  const d = el.closest('.day[data-day]') as HTMLElement | null
  const di = d ? +d.dataset.day! : SBDAY
  return di == null || !Number.isFinite(+di) ? null : dateOfDi(+di)
}
/* is the line on THIS row of the input: a line about one man's part (engine/lineinput.ts lineIsOneMans) is on his row alone,
   where each man has a row of his own; every other line is on everybody's */
const onHisRow = (r: ELogRow, iid: string, person: string | null | undefined): boolean =>
  !person || !lineIsOneMans(r) || !oneMansRow(iid) || String(r.sub || '') === person
export function storyOf(el: HTMLElement): ELogRow[] {
  const key = keyOf(el)
  if (!key) return []
  if (key.startsWith('iu:')) {
    /* ONE MAN'S ROW of an input that holds several (`iu:<iid>~<person>`) tells the input's story and HIS — a line about
       one person put in or taken out (`one`) is on that person's row alone; a line written before the build, which
       says `iu:<iid>` with its man in `sub`, lands on his row the same way (Fable's read of the one-rule plan, F16) */
    const at = iuParts(key)!, iid = at.iid, day = dayOfCell(el)
    return ELOG.rows.filter(r => !unlisted(r) && lineNames(r, iid) && (!day || rowTouches(r, day)) && onHisRow(r, iid, at.person))
  }
  /* …and a seat of a row that CAME from an input tells the input's lines about the man standing on it too, in the
     order they were written (seatInputLines, below) */
  const own = elogAllFor(key), his = seatInputLines(key, el)
  if (!his.length) return own
  const told = new Set([...own, ...his])   // one look-up a line of the whole history, in its own order (React Doctor, 3 Nov 26)
  return ELOG.rows.filter(r => told.has(r))
}
/* A SEAT OF A PROGRAMME ROW THAT CAME FROM AN INPUT ALSO ANSWERS FOR THE INPUT'S LINES ABOUT THE PERSON STANDING ON IT
   (`[HIST-DOT-INPUT-ROW]` — the one-rule job's walk, share L, L13). A man put in by a drop on the row is a line of the
   INPUT (filed by its id, with his id in `sub` and the mark `one` — state/changelines.ts), not of the seat's key, so
   his puck wore no gold dot and its bubble said nothing, while the changes window listed the act and a tap landed on
   him. Only the lines that are HIS (`one`): what happened to the input as a whole is told on the input's own row and
   in the changes window, and would otherwise dot every puck on the row for one change. The ONE answer the bubble and
   the dots share — `rows`: the input's lines where the caller has them looked up already (the dots' pass). */
function seatInputLines(key: string, el: HTMLElement, rows?: (iid: string) => ELogRow[]): ELogRow[] {
  const m = /^g:(\d+)\.(\d+)(?:\.x\d+)?$/.exec(key)
  if (!m) return []
  const row: any = ((((DAYS as any)[+m[1]!] || {}).ground) || [])[+m[2]!]
  const iid = row && row.src ? String(row.src) : ''
  if (!iid) return []
  const v = slotVal(key), who = String(whoId(v) || v || '')
  if (!who) return []
  const day = dayOfCell(el)
  const of = rows ? rows(iid) : ELOG.rows.filter(r => !unlisted(r) && lineNames(r, iid))
  /* (`one` — put in or taken out; `whose` — the hand-over line of a man dropped on the input's ONLY person, who
     replaces him: the other way onto the row, and it carries the new man in `sub` — the Opus read, F3) */
  return of.filter(r => (!!(r as any).one || r.fld === 'whose') && String(r.sub || '') === who && (!day || rowTouches(r, day)))
}

/* "from → to" with the arrow only when there is a before worth naming; a
   detail typed into an empty box reads "set to X", not "— → X" */
/* a line that is a SENTENCE (an input added, deleted, approved on the Leave War — no before and after of its own), in its
   own words, its man's name taken off the front when the bubble is already about him ([HIST-PHONE-HIDE], Fable's final
   read F1 — until an input's row answered, the bubble only ever drew lines with both values, and these read " → ") */
const csOf = (pid: any) => ((PEOPLE as any)[pid] && (PEOPLE as any)[pid].cs) || String(pid || '')
function sentenceOf(r: ELogRow): string {
  const lbl = r.lbl || ''
  /* a Blue/Red answer's `sub` is its formation's row id, not a man (W7) */
  if (r.sub && r.fld !== 'mission-role') for (const lead of [`Leave War · ${csOf(r.sub)} · `, `${csOf(r.sub)} · `]) if (lbl.startsWith(lead)) return lbl.slice(lead.length)
  return lbl
}
/* A ROW CANCELLED OR RESTORED (D4572): its line carries the row's name and what happened. The bubble's head names the row, so
   the line under it says what happened alone, "CX DUE WX". The name is the row's TODAY, as the changes window has it (changesmodel.ts
   itemOf): a marked jet dragged above its neighbour is #1 now, whatever it was when marked. So is a value typed in a jet's own
   boxes or seats, whose name holds that number. A row that is gone keeps the name written. */
const JET_KEY = /^(fr:|st:|[^:]+$)/
const nameOf = (r: ELogRow): string => {
  const marked = isCx(r) || markWord(r), at = marked || (r.from || r.to) && JET_KEY.test(r.key) ? posKey(r.key, DAYS) : null
  return !at ? nameThen(r) : marked ? rowName(at).trim().replace(/ ·$/, '') : keyLabel(at)
}
const nameThen = (r: ELogRow): string => isCx(r) ? r.lbl.slice(0, -cxWords(r).length).replace(/ · $/, '').trim() : r.lbl.slice(0, r.lbl.length - (markWord(r) && ` · ${markWord(r)}`).length)
function chgHTML(r: ELogRow) {
  if (isCx(r)) return esc(cxWords(r))
  if (!r.from && !r.to) return esc(sentenceOf(r))
  /* a person is said by his live callsign (the log keeps his id — Fable F4, 28 Sep 26) */
  const from = elogVal(r, 'from'), to = elogVal(r, 'to')
  /* (a mark says which it is, since the row's box tells all its marks: "red box off → on") */
  const mark = markWord(r) || inputMarkWord(r)
  if (mark) return `${esc(mark)} <b>${esc(from)}</b> <i class="hbar">→</i> <b>${esc(to)}</b>`
  return from === '—'
    ? `set to <b>${esc(to)}</b>`
    : `<b>${esc(from)}</b> <i class="hbar">→</i> <b>${esc(to)}</b>`
}

function show(el: HTMLElement) {
  stopGrace()                    // a grace left running by the last cell's mouseout (below) must not take this one down
  const all = storyOf(el)
  if (!all.length) return hideHistBub()          // never edited here — nothing to say
  if (anchor && anchor !== el) restoreTitle(anchor)
  anchor = el
  parkTitle(el)
  paint(all)
}

/* The body, either state. Split out of show() because three callers repaint
   the SAME anchor without re-deciding it: expanding, collapsing, and the
   re-anchor on scroll. */
function paint(all: ELogRow[]) {
  const b = box()
  // a cancel or a mark is the whole row's: where the story holds one the row's name heads it, whatever was typed in this box since
  const row = all.filter(r => isCx(r) || markWord(r)).at(-1) ?? all[all.length - 1]!
  const phone = HOOKS.isPhone()
  const showAll = expanded || !phone      // a desktop pointer is already resting on the cell — give it the whole story
  /* oldest first, always — even truncated. The collapsed slice is the TAIL of
     the same story elogAllFor tells (its own comment), not a re-sorted
     newest-first feed: the last line is what the detail says now, and
     expanding PREPENDS older lines above it rather than reordering under a
     reader's thumb. */
  const rows = showAll ? all : all.slice(-3)
  b.className = 'histbub' + (rows.length > 1 ? ' open' : '')
  /* an input's own row is headed by the input — "Ranger · LL" — its lines the story under it (Fable F1) */
  const at = anchor ? iuParts(keyOf(anchor)) : null, iid = at ? at.iid : ''
  const inp: any = iid ? inpById(iid) : null
  const whose = inp ? (at && at.person ? csOf(at.person) : idsOf(inp).map(csOf).join(', ')) : ''
  b.innerHTML = `<div class="hb-what">${esc(inp ? `${whose} · ${inpLabel(inp)}` : nameOf(row))}</div>`
    + `<ol class="hb-all">` + rows.map(r =>
      `<li><span class="hb-chg">${chgHTML(r)}</span>`
      + `<span class="hb-who">${esc([elogWho(r), elogWhen(r.t)].filter(Boolean).join(' · '))}</span></li>`).join('') + `</ol>`
  /* THE ONE TAPPABLE THING ON A PHONE (owner, 11 Aug 26 — "I change the
     option to click on the bubble to expand the history"). It is a child
     with pointer-events:auto inside a bubble that keeps pointer-events:none,
     and that is the whole design: the bubble must never take the tap that
     raised it, or History turns the board read-only (the contract in
     docs/ui-contracts.md, pinned by the geometry gate). A 24px control the
     finger has to aim at is a different thing from a 290px sheet lying over
     the board. Only where there IS more than the three already showing, and
     only on a phone — a desktop pointer can rest on the cell, so the chevron
     would be a control asking to be clicked for something hovering already
     gives. */
  if (!showAll && all.length > 3)
    b.innerHTML += `<button class="hb-more" data-histmore aria-label="Show every change to this detail">`
      + `⌄ all ${all.length} changes</button>`
  if (anchor) place(b, anchor)
  /* past its height the list scrolls (D105): only then does it take the pointer — a wheel or a finger on it
     scrolls it, and everywhere else the bubble stays pointer-events:none, never taking the tap that raised it.
     It opens on its LAST line, what the detail says now, as the collapsed tail does. */
  const ol = b.querySelector('.hb-all') as HTMLElement | null
  if (ol && ol.scrollHeight > ol.clientHeight + 1) { ol.classList.add('scroll'); ol.scrollTop = ol.scrollHeight }
}

/* expand/collapse in place, keeping the anchor. Pins on the way open: a phone
   has no pointer to leave, and a list that timed out mid-read would be worse
   than not offering it. */
export function toggleHistBubExpand() {
  if (!anchor || !bub) return false
  const all = storyOf(anchor); if (!all.length) return false
  expanded = !expanded
  if (expanded) { pinned = true; clearTimeout(hideT) }
  paint(all)
  return true
}

/* Raised from the changes list rather than from a gesture on the cell — it
   arrives expanded and pinned, and it is the caller that has already put the
   right day on screen and scrolled the cell into view. Returns false when the
   cell is not on this board (a key whose row has since been deleted), so the
   caller can say so instead of silently doing nothing. */
export function pinHistBubAt(el: HTMLElement) {
  const all = storyOf(el); if (!all.length) return false
  clearTimeout(hideT)
  if (anchor && anchor !== el) restoreTitle(anchor)
  anchor = el
  parkTitle(el)
  expanded = true; pinned = true
  paint(all)
  return true
}

/* Anchored above the cell where there is room, below where there is not —
   on a phone a tap also opens the keyboard, and a bubble drawn below a field
   near the bottom of the screen would be behind it. Clamped into the VISIBLE
   viewport on both edges of both axes so a cell at the far right of a wide
   board, or scrolled above the top, still reads. */
function place(b: HTMLDivElement, el: HTMLElement) {
  b.style.left = '0px'; b.style.top = '0px'      // measure unclamped first
  const r = el.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight
  /* the VISUAL viewport where there is one — a phone keyboard shrinks and pans
     it while position:fixed keeps meaning LAYOUT coordinates, which is how a
     bubble ends up above the part of the page the user can actually see */
  const vv = window.visualViewport
  /* the visible slice in the measure the cell's box is given in, and the layout's corner in it (kbscroll.ts screenBox —
     his iPhone, the keys up and the screen panned, gives every box from the visible top): worked out in that measure,
     written back in the layout's, as `left` and `top` are */
  const sb = vv ? screenBox(vv) : null
  const vx = sb ? sb.left : 0, vy = sb ? sb.top : 0, lx = sb ? sb.layLeft : 0, ly = sb ? sb.layTop : 0
  const vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight
  /* an anchor entirely outside the viewport has nowhere truthful to point from —
     HIDDEN, not torn down: a pinned jump scrolls its cell in AFTER pinning, and
     every scroll re-runs this, so the bubble must come back on its own */
  b.style.visibility = (r.bottom < vy || r.top > vy + vh) ? 'hidden' : ''
  const above = r.top - h - 8
  const want = above >= vy + 6 ? above : r.bottom + 8
  b.style.left = Math.round(Math.max(vx + 6, Math.min(vx + vw - w - 6, r.left)) - lx) + 'px'
  b.style.top = Math.round(Math.max(vy + 6, Math.min(vy + vh - h - 6, want)) - ly) + 'px'
}

/* THE GOLD DOTS ([HIST-PHONE-HIDE], 28 Sep 26 — D339, D345: "a small gold dot on every detail with a history while
   History is on", desktop too, so a person can SEE where to tap). A pass after each repaint of a surface the bubble is
   wired on (the edit week, the board — EditWeek.tsx, SchedBoard.tsx, beside refreshHighlights, the same precedent): it
   marks `data-histdot` on exactly the cells this bubble would answer — `keyOf` over `CELL_SEL`, then the history on the
   loaded day (`elogKeySet`, `elogFor`'s own test) — so a dot and a bubble can never disagree. An attribute set after the
   string is written, never in the string: the dense surfaces are string-diffed and parity-gated, and a per-cell marker
   in the builders would be one more place a new builder could forget (the roll-call's lesson). Only where it differs
   (no style churn); History off takes every dot down. A version or saved-plan LOOK wears none (`.pv-frozen` on the
   board, `.preview` on the week — a document, not your history). The paint is scheduler.css
   `[data-histdot]`. */
let DOTS_UP = false, WAS_ON = false
export function refreshHistDots(root: ParentNode | null | undefined) {
  if (!root) return
  /* History off takes EVERY dot down at once, on every surface — the board, shut, does not repaint, and its cells kept
     theirs until it opened again (the walk, H18) */
  if (!HISTMODE) {
    /* …and the bubble as History is turned off: it stayed up, on a phone till its own time ran out (walk W1, 23 Dec 26). One pinned from the list
       of changes while History is off is not this one's to take down */
    if (WAS_ON) { WAS_ON = false; hideHistBub() }
    if (!DOTS_UP) return
    document.querySelectorAll('[data-histdot]').forEach(el => el.removeAttribute('data-histdot'))
    DOTS_UP = false
    return
  }
  WAS_ON = true
  const set = elogKeySet()
  /* an input's lines, by the input (a row's `iu:` key finds them — storyOf's rule, as a lookup) */
  const byInp = new Map<string, ELogRow[]>()
  for (const r of ELOG.rows) if (!unlisted(r)) for (const id of lineIds(r)) byInp.set(id, [...(byInp.get(id) || []), r])
  /* ONE dot per detail in a day: a jet's store chips and its bombs box all answer for its one `st:` line (Fable F8) —
     the first of them wears it */
  const seen = new Set<string>()
  for (const el of root.querySelectorAll(CELL_SEL) as NodeListOf<HTMLElement>) {
    const k = el.closest(LOOK) ? '' : keyOf(el)
    const inp = k.startsWith('iu:')
    const rk = !k ? '' : inp ? k : String(ridKey(k, DAYS))
    const sec = rk ? (el.closest('.day[data-day]') as HTMLElement | null)?.dataset.day ?? '' : ''
    const has = !rk ? false : inp
      /* (by the INPUT's id, whoever's row it is: one man's row of an input that holds several is `iu:<iid>~<person>`
         — engine/keys.ts iuParts — and looked up whole it found no line, so no row of an absence filed for several ever
         wore a dot; the one parse site Fable's F16 list missed, found by the one-rule job's walk, share J, J2 — 12 Oct
         26. A line about ONE man put in or taken out is on HIS row alone, as his bubble tells it — storyOf, above.) */
      ? (() => { const at = iuParts(k), day = dayOfCell(el); return (byInp.get(at ? at.iid : k.slice(3)) || []).some(r => (!day || rowTouches(r, day)) && (!at || onHisRow(r, at.iid, at.person))) })()
      : set.has(rk) || seatInputLines(k, el, id => byInp.get(id) || []).length > 0
    const want = has && !seen.has(`${sec}|${rk}`)
    if (want) seen.add(`${sec}|${rk}`)
    if (want !== el.hasAttribute('data-histdot')) { if (want) el.setAttribute('data-histdot', ''); else el.removeAttribute('data-histdot') }
  }
  DOTS_UP = true
}

/* Wired on the board WRAP, not on #sbBoard: the personal-inputs panel is its
   sibling, and both are re-hung by their own string diffs — a listener on
   either child would be thrown away with it. Same reason rowdrag.ts
   delegates here. */
let DOC_WIRED = 0
/* ON THE DOCUMENT, not the wrap — the bubble is a body-level element and is not inside a wired surface, so a surface's
   own listeners can never see a tap on it. Capture, so it runs BEFORE a surface's `tap`: putting a pinned bubble down
   and raising the next one are then one gesture in the right order. */
function docClickOnce(e: any) {
  if (!bub || !bub.isConnected) return
  const t = e.target as HTMLElement | null
  if (!t || !t.closest) return
  if (t.closest('[data-histmore]')) {
    /* the tap belongs to the control, and only to it — the board underneath
       must not also act on it, which is the one place this feature takes an
       event at all */
    e.stopPropagation()
    toggleHistBubExpand()
    return
  }
  /* a pinned bubble is put down by the next click anywhere that is not it */
  if (pinned && !t.closest('.histbub')) hideHistBub()
}
/* THE PAGE-WIDE HALF IS WIRED ONCE, however many surfaces call this ([DRAFT-PENDING], 28 Sep 26 — the edit week is
   wired too now, D116): two document listeners would each toggle the phone's "every change" control, so one tap
   expanded it and the other folded it straight back (the test that pins that control caught it). The element's own
   listeners stay per surface. */

export function wireHistBubble(el: HTMLElement) {
  /* PINNED beats every one of these. A bubble raised from the changes list, or
     expanded by hand, is there because someone asked for it and stays until
     something puts it down — routeClick's click-away, History off, or the
     board closing. Without this the desktop mouseout would bin it the moment
     the pointer left the cell it had just jumped to. */
  const over = (e: any) => {
    if (!HISTMODE || HOOKS.isPhone() || pinned) return
    const c = cellOf(e.target)
    if (!c) { if (grace) return; return hideHistBub() }   // on its way to a long story's list, the grace decides
    if (c !== anchor) show(c)
  }
  const out = (e: any) => {
    if (!HISTMODE || HOOKS.isPhone() || pinned) return
    /* moving between two children of the SAME cell is not leaving it — the
       naive version flickered once per character crossing an input's text */
    const to = cellOf(e.relatedTarget)
    if (to && to === anchor) return
    /* into the bubble's own scrolling list — to scroll a long one (D105); its mouseout puts it down */
    const into = e.relatedTarget as HTMLElement | null
    if (into && into.closest && into.closest('.histbub')) return
    /* a LONG story gets a short grace, so the pointer can cross the gap between the cell and the bubble and reach
       its list (the list is the only part that takes the pointer); a short one goes at once, as it always did */
    if (bub && bub.querySelector('.hb-all.scroll')) { startGrace(); return }
    hideHistBub()
  }
  const tap = (e: any) => {
    if (!HISTMODE || !HOOKS.isPhone()) return
    const c = cellOf(e.target)
    if (!c) return hideHistBub()
    show(c)
    /* a phone bubble has no pointer to leave, so it times itself out. Long
       enough to read three short lines, short enough that it is gone before
       it is in the way of the next thing. Unless it has been pinned — see
       above — in which case the timer is the wrong tool entirely. */
    clearTimeout(hideT)
    if (!pinned) hideT = setTimeout(hideHistBub, 6000)   // three lines to read now, not one
  }
  /* CAPTURE, not bubble — and this is the whole reason the phone path works.
     boardArmClick calls stopPropagation() the moment it arms a slot
     (board.ts), so a bubbling listener up here never sees the one tap the
     owner most wants explained: the tap on a seat. A capture listener runs on
     the way DOWN, before the board's own handlers, and nothing they do to the
     event can cancel it. It still touches neither preventDefault nor
     stopPropagation itself, so the arm goes through exactly as before —
     capture buys the bubble a hearing, it does not take the tap.
     Found by the test that pins it; the bubbling version passed every other
     case in this feature and failed only that one. */
  /* ON THE DOCUMENT, not the wrap — the bubble is a body-level element and is
     not inside `el`, so the wrap's own listeners can never see a tap on it.
     Capture, so it runs BEFORE the wrap's `tap` below: putting a pinned bubble
     down and raising the next one are then one gesture in the right order. */
  if (DOC_WIRED++ === 0) document.addEventListener('click', docClickOnce, true)
  el.addEventListener('mouseover', over, true)
  el.addEventListener('mouseout', out, true)
  el.addEventListener('click', tap, true)
  /* The board scrolls under a fixed bubble, so it has to be re-anchored — it
     is NOT thrown away. Hiding on scroll was the first version and it broke
     the desktop hover outright: bringing a cell into view scrolls the panel,
     and that scroll event lands AFTER the mouseover it caused, so the bubble
     was raised and then immediately binned. It looked like the hover simply
     did not work. Re-placing also happens to be the right behaviour — a
     bubble belongs over its own cell wherever that cell has got to — and
     where the pointer has genuinely left the cell, the mouseout that follows
     is what clears it. */
  const bail = histBubRecheck
  /* ON THE DOCUMENT, capture — scroll events do not bubble, but they DO run
     capture listeners from the window down, so this one sees EVERY scroller.
     It was on the wrap, which meant it only ever saw the board panels' own
     scrolls: `.sb-main` is the wrap's PARENT, so the phone's single scroller —
     the one that actually moves under a bubble on a phone — never reached it,
     and a jump from the changes list would have left the bubble behind. The
     per-event cost is a boolean on a variable that is null almost always, not
     the DOM walk HANDOFF flags on `onDotsScroll`. */
  if (DOC_WIRED === 1) {
    document.addEventListener('scroll', bail, true)
    window.addEventListener('resize', bail)
  }
  /* the visual viewport does NOT dispatch a document scroll event when a
     phone keyboard pans or resizes it — layout scroll and visual-viewport
     scroll are two separate signals, and a bubble re-anchored only on the
     first of them would sit wherever the keyboard last left it. Guarded:
     jsdom has no visualViewport at all. */
  if (DOC_WIRED === 1) {
    window.visualViewport?.addEventListener('resize', bail)
    window.visualViewport?.addEventListener('scroll', bail)
  }
  return () => {
    el.removeEventListener('mouseover', over, true)
    el.removeEventListener('mouseout', out, true)
    el.removeEventListener('click', tap, true)
    if (--DOC_WIRED > 0) return
    document.removeEventListener('click', docClickOnce, true)
    document.removeEventListener('scroll', bail, true)
    window.removeEventListener('resize', bail)
    window.visualViewport?.removeEventListener('resize', bail)
    window.visualViewport?.removeEventListener('scroll', bail)
    hideHistBub()
  }
}
