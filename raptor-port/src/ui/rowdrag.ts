import { applyMove, popLandedKey } from '../engine/reorder'
import { logOrders, ordersOf } from './rowlines'
import { canEditSched } from '../state/auth'
import * as view from '../state/view'
import { flushSync } from 'react-dom'
import { notify } from '../state/store'
import { moveSectionTo } from '../state/store'
import { setSecDefOffer } from './pops'
import { liftOn, liftOff, markLand } from './lift'
import { shownTop } from './edgescroll'
import { escHeld } from './sheetfocus'
import { intimePressed } from './textedit'

/* ---- dragging to reorder, in place (owner, 8 Aug 26; sections + wave blocks
   added 29 Aug 26 pt.3, replacing the Arrange sheet) ------------------------
   Its own little machine, deliberately: `drag.ts` stays scoped to pucks (owner,
   Aug 26) and none of these are pucks. Same shape as the qual-heading drag in
   QualsPage.tsx, for the same three reasons:

   - Pointer events rather than HTML5 drag-and-drop, so a finger works.
   - The implicit pointer capture a touch gets is RELEASED on the way down,
     because without it every pointermove keeps reporting the row the drag began
     on and the row can never find a new home.
   - The carried element and the drop bar are written STRAIGHT ONTO THE DOM
     instead of through state: every board panel / week day is an innerHTML
     string that a re-render rebuilds, and rebuilding it under a moving pointer
     would drop the drag. Only the drop itself changes state.

   THREE kinds of draggable, told apart by the grip the press lands on:
   - a board ROW grip (`.sb-grip`) carries the `[data-move]` row and reorders it
     within its block via applyMove — the original 8 Aug machine.
   - a WAVE grip (`.wvgrip`) carries the whole wave BLOCK (`.sb-go` / `.go`,
     which now also carries `data-move="mv:w.di.gi"`); its target search walks UP
     past the rows inside a wave to the enclosing block, so a wave drops onto
     another wave, not onto a line inside it. Still applyMove — a wave move is a
     real amendment (engine/reorder.ts moveWave).
   - a SECTION grip (`.secgrip`) carries a section wrapper (`[data-secmove]`) and
     reorders the day's big panels — DISPLAY only (store.moveSectionTo), so it
     offers the "Set default order?" snackbar on a real move.

   Delegated on the surface wrap and attached once, so it survives every panel
   repaint underneath it. Wired on BOTH the board wrap and the edit-week
   container: on the week only wave/section grips exist (rows are board-only),
   so the row branch simply never fires there. */

/* ONE LIFT, EVERY DRAG (owner, 6 Sep 26 — "once I drop the item it should
   flash to show where the new item ended up").

   Where the moved thing sits after the rebuild. `to` is the destination index
   AFTER removal (engine/reorder.ts — "plain splice-out/splice-in"), so the row
   that was carried now answers the target's own address; the exception handled
   here is a FORMATION that travelled as a block (applyMove's ac branch when the
   formation index differs), where `to` names a jet inside the TARGET formation
   rather than the moved one. A formation has no wrapper element — it is a RUN
   of `div.sb-line[data-move="mv:ac…"]` jet lines (board.ts's flying-line
   builder) — so what flashes is the FIRST jet line of the formation that
   travelled, the top of the block, and there is nothing to climb to.
   The GROUND programme is the one list drawn in a SORTED order, and its FIRST
   manual move freezes that display order into the model and re-indexes every
   row (moveGroundRow's !gman branch), so on that one move the landed row can be
   `newOf[to]` rather than `to`: the drop reads the row the engine says landed
   (engine/reorder.ts LANDED_KEY) and flashes that one ([ONE-ROW-DRAG-FLASH],
   closing the gap recorded here on 6 Sep 26; pinned in rowdrag.test.tsx). */
export function landSel(from: string, to: string): string {
  const a = from.slice(3).split('.'), b = to.slice(3).split('.')
  if (a[0] === 'ac' && a.length === 5 && a[3] !== b[3]) return `[data-move^="mv:ac.${b[1]}.${b[2]}.${b[3]}."]`
  return `[data-move="${to}"]`
}

/* the band at a scroller's top and foot where a held row scrolls it: a sixth of the pane each, at most 72px (every pane
   taller than 432px keeps the 72 it always had) */
export const rowEdge = (top: number, bot: number) => Math.min(72, Math.max(0, bot - top) / 6)
/* A PINCH LETS A GRIP GO (the pinch-zoom code read's finding 3, 21 Oct 26): a row, wave or section drag starts on the
   press, so a pinch whose first finger landed on a grip was also carrying that row, and dropped it at the lift. The
   board's pinch (SchedBoard.tsx, ui/pinchzoom.ts onStart) calls this to drop every live grip drag, moving nothing. */
const LIVE_CLEARS = new Set<() => void>()
/** put the carried row or section back, and write nothing: Escape's, and anybody's who takes the ground from under a carry (as a puck, ui/drag.ts dropDragInHand) */
export function cancelRowDrags() { LIVE_CLEARS.forEach(c => c()) }
export function wireRowDrag(el: HTMLElement) {
  let from = ''          // an mv: address (row or wave), '' when not an mv drag
  let fromSec = ''       // a data-secmove value ("di.key"), '' when not a section drag
  let kind = ''          // the mv kind (ac/d/s/g/p/n/w), for the target search
  let carry: HTMLElement | null = null
  let over: HTMLElement | null = null

  /* edge auto-scroll (owner, 31 Aug 26): a day is far taller than the phone, and
     the grips carry `touch-action:none` so the finger holding a drag can't scroll
     the page itself — leaving no way to reach a section far above or below. So
     while a drag is live and the finger sits in the top/bottom margin, we scroll
     the surface under it. The surface differs per page: the board scrolls its own
     `.sb-board` (or `.sb-main` on phone), the edit week scrolls the window — so we
     walk up from the carried element to the nearest thing that actually overflows
     and fall back to the document. lastX/lastY are the last pointer position, kept
     so the loop can re-read what's now under the still finger after each scroll
     step (no pointermove fires while the finger holds still). */
  /* WHICH SURFACE the landing flash belongs to (fix, 6 Sep 26 review). The board
     and the EDIT WEEK emit the SAME addresses for a wave (`mv:w.<di>.<gi>`) and
     a section (`<di>.<key>`) — html.ts's `.dsec` / wave block in edit mode,
     board.ts's `.sb-sec` / `.sb-go` — and the week stays MOUNTED behind the
     board overlay (Shell keeps #page-editsched alive), earlier in document
     order. So a bare selector handed every board drop's flash to the week's
     hidden node, where nobody could see it and where it stayed: the node
     survives, so paintLand spends the mark on it and the board's own row is
     never reached. The mark is prefixed with the id of the surface THIS wiring
     owns — #sbBoard or #eWeek, the two elements wireRowDrag is attached to — so
     each surface flashes its own copy. A host with no id (a test harness) keeps
     the old document-wide behaviour, which is correct when there is only one. */
  const landScope = () => (el.id && carry && el.contains(carry)) ? `#${el.id} ` : ''

  let lastX = 0, lastY = 0
  let vel = 0                                   // px/frame, sign = direction, 0 = idle
  let raf = 0
  let scroller: HTMLElement | null = null
  const MAXV = 22                              // top speed (the margin that triggers: rowEdge)

  const isWin = (s: HTMLElement) =>
    s === document.scrollingElement || s === document.documentElement
  const findScroller = (node: HTMLElement | null): HTMLElement => {
    let n: HTMLElement | null = node
    while (n && n !== document.body) {
      const oy = getComputedStyle(n).overflowY
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n
      n = n.parentElement
    }
    return (document.scrollingElement as HTMLElement) || document.documentElement
  }
  const edgeVel = (y: number): number => {
    if (!scroller) return 0
    const win = isWin(scroller)
    const r = win ? null : scroller.getBoundingClientRect()
    /* below the board's pinned bar on a phone on its side (D1780 — edgescroll.ts shownTop) */
    const top = win ? 0 : shownTop(scroller, r!.top)
    const bot = win ? window.innerHeight : r!.bottom
    /* a sixth of the pane each, at most 72 — the puck drag's rule (drag.ts tdEdge, [OIL-NOTIFY-SEEN] (6)): on a phone on its
       side the board is about 190px tall and two 72px bands were most of it, so a row, a wave or an In-time line held
       near its top or foot scrolled the board under it (the batch's check, 19 Oct 26 — the scenario designer's S1-03) */
    const edge = rowEdge(top, bot)
    if (y < top + edge) return -Math.ceil(((top + edge - y) / edge) * MAXV)
    if (y > bot - edge) return Math.ceil(((y - (bot - edge)) / edge) * MAXV)
    return 0
  }
  const tick = () => {
    raf = 0
    if (!from && !fromSec) return               // drag ended between frames
    if (vel && scroller) {
      const before = scroller.scrollTop
      scroller.scrollTop = before + vel
      /* only if the content actually moved does what's under the finger change */
      if (scroller.scrollTop !== before)
        hoverAt(document.elementFromPoint(lastX, lastY) as HTMLElement | null)
    }
    raf = requestAnimationFrame(tick)
  }
  const stopScroll = () => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0; vel = 0; scroller = null
  }

  let letGo = () => {}
  /* the finger (or mouse) that holds the grip: no other one aims, drops or ends the drag, as a puck's (ui/drag.ts TD.id) */
  let pid: number | null = null
  const clear = () => {
    /* rowdrag/secdrag are STATE classes now (they recolour the grip); the box
       is the shared .lift, so both come off together — liftOff also ends a
       landing flash still running on this element, which a re-lift would
       otherwise inherit. */
    if (carry) { carry.classList.remove('rowdrag', 'secdrag'); liftOff(carry) }
    letGo(); letGo = () => {}
    if (over) over.classList.remove('rowdrop', 'secdrop')
    carry = null; over = null; from = ''; fromSec = ''; kind = ''; pid = null
    stopScroll()
  }
  /* the acceptance rule, identical to engine/reorder.ts applyMove: same kind,
     same length, and the same container (everything but the last index) — so
     every target we HIGHLIGHT is a target the drop will actually take, and a
     cross-day / cross-block hover shows nothing. `ac` is the one address with
     two readings (a jet inside a formation, or a whole formation), so it only
     needs the day + Go to match — applyMove's own sameBut(3). */
  const sameContainer = (a: string, b: string) => {
    const pa = a.slice(3).split('.'), pb = b.slice(3).split('.')
    if (pa[0] !== pb[0] || pa.length !== pb.length || pa.length < 3) return false
    if (pa[0] === 'ac') return pa[1] === pb[1] && pa[2] === pb[2]
    for (let i = 1; i < pa.length - 1; i++) if (pa[i] !== pb[i]) return false
    return true
  }

  const onDown = (e: any) => {
    if (from || fromSec) return          // a drag is already live — a second finger on another grip must not orphan the first's highlight
    if (!canEditSched()) return
    /* the frozen-preview guard is PER DRAGGED DAY, never per SBDAY (bug-hunt
       fix, 1 Sep 26). This machine is wired on the edit week too, where seven
       days show at once — gating on the BOARD's selected day let a preview
       left open on the board kill every drag on the week (all seven days
       render live and editable, yet onDown refused them all). The day is read
       off the grip's own address — mv:<kind>.DI…. / secmove "DI.key" — the
       same per-day reading armSlot already uses. A previewing day emits no
       grips at all (dayPreviewHTML renders with ed=false), so like armSlot's
       guard this only catches a stale element from the pre-preview render. */
    const dayPrev = (di: any) => view.DPREV.has(+di)
    /* the GRIP only — a press on the element itself is a click on a field, and a
       row full of inputs has almost no blank space to spare */
    let grip = (e.target as HTMLElement).closest?.('.sb-grip, .wvgrip, .secgrip') as HTMLElement | null
    if (!grip) return
    /* A PRESS ON A GRIP TAKES THE CARET OUT OF ITS TEXT BOX FIRST (the batch's check, 19 Oct 26 — the scenario designer's
       S1-01). The press stops the browser moving the focus, so the caret stayed in the box it was in — an In-time line,
       which "+ In-time" leaves it in — the board held that panel's old order on screen for it, and leaving the
       line afterwards wrote its words by its OLD place, over the line the drag had put there: one line doubled, the other
       lost. The box is left now, so it saves where it stands, and the redraw that follows is done before the drag picks
       anything up; the grip is found again by its row's address should the redraw have replaced it. */
    const typing = document.activeElement as HTMLElement | null
    if (typing && typing !== document.body && (typing.isContentEditable || typing.getAttribute('contenteditable') === 'true' || /^(INPUT|TEXTAREA)$/.test(typing.tagName))) {
      /* THIS BLUR MAY TAKE AN IN-TIME LINE AWAY OR ADD ONE (an emptied line — the fresh read of the batch, 19 Oct 26, F2;
         two lines typed in one box — D4318): the rows below move, so the pressed row's address is moved with them — found
         again by the old one, the redraw handed back another line; and a press on the emptied line's own grip is no drag */
      let at = (grip.closest('[data-move]') as HTMLElement | null)?.dataset.move
      const it = /^mv:it\.(\d+)\.(\d+)\.(\d+)$/.exec(at || '')
      const now = it && intimePressed(+it[1]!, +it[2]!, +it[3]!, typing)
      typing.blur()
      if (now) { const ix = now(); if (ix == null) return; at = `mv:it.${it![1]}.${it![2]}.${ix}` }
      const atSec = (grip.closest('[data-secmove]') as HTMLElement | null)?.dataset.secmove
      const gripCls = grip.classList.contains('secgrip') ? '.secgrip' : grip.classList.contains('wvgrip') ? '.wvgrip' : '.sb-grip'
      flushSync(() => notify())
      if (!grip.isConnected) {
        const row = grip.classList.contains('secgrip') ? (atSec ? el.querySelector(`[data-secmove="${atSec}"]`) : null) : (at ? el.querySelector(`[data-move="${at}"]`) : null)
        grip = row ? row.querySelector(gripCls) as HTMLElement | null : null
        if (!grip) return
      }
    }
    if (grip.classList.contains('secgrip')) {
      const sec = grip.closest('[data-secmove]') as HTMLElement | null; if (!sec) return
      if (dayPrev(sec.dataset.secmove!.split('.')[0])) return
      fromSec = sec.dataset.secmove!
      carry = sec; sec.classList.add('secdrag'); liftOn(sec)
    } else {
      const row = grip.closest('[data-move]') as HTMLElement | null; if (!row) return
      if (dayPrev(row.dataset.move!.slice(3).split('.')[1])) return
      from = row.dataset.move!
      kind = from.slice(3).split('.')[0]
      carry = row; row.classList.add('rowdrag'); liftOn(row)
    }
    /* the newest thing there is while it is in the hand: Escape puts it back and letting go moves nothing (his D1581; as a puck, ui/drag.ts) */
    letGo = escHeld(cancelRowDrags); pid = e.pointerId
    try { grip.releasePointerCapture?.(e.pointerId) } catch { /* mouse: nothing to release */ }
    /* the surface this drag can reach off-screen ends of, and the loop that
       scrolls it while the finger holds an edge */
    scroller = findScroller(carry)
    lastX = e.clientX; lastY = e.clientY; vel = 0
    if (!raf && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(tick)
    e.preventDefault()
  }
  /* resolve and highlight the drop target under a given element — shared by a
     real pointermove (e.target) and the auto-scroll loop (elementFromPoint under
     the held-still finger). */
  const hoverAt = (t0: HTMLElement | null) => {
    if (!from && !fromSec) return
    let tgt: HTMLElement | null = null
    if (fromSec) {
      /* a section drops onto another section OF THE SAME DAY (the edit week shows
         seven days at once, so the day prefix must match) */
      const sec = t0?.closest?.('[data-secmove]') as HTMLElement | null
      const v = sec?.dataset.secmove
      if (sec && sec !== carry && v && v !== fromSec && v.split('.')[0] === fromSec.split('.')[0]) tgt = sec
    } else {
      /* find the nearest ancestor of the SAME kind — for a wave carry this walks
         up past the lines inside a wave to the `.sb-go`/`.go` block itself */
      const row = t0?.closest?.(`[data-move^="mv:${kind}."]`) as HTMLElement | null
      const v = row?.dataset.move
      if (row && row !== carry && v && v !== from && sameContainer(from, v)) tgt = row
    }
    if (tgt === over) return
    if (over) over.classList.remove('rowdrop', 'secdrop')
    over = tgt
    if (over) over.classList.add(fromSec ? 'secdrop' : 'rowdrop')
  }
  const onMove = (e: any) => {
    if ((!from && !fromSec) || e.pointerId !== pid) return
    lastX = e.clientX; lastY = e.clientY
    vel = edgeVel(lastY)                         // arm/disarm the edge scroll
    hoverAt(e.target as HTMLElement)
  }
  /* the device took the drag away (a call, a system gesture): put back, nothing moved, as Escape (his D1581) and as a puck's */
  const onCancel = (e: any) => { if (e.pointerId === pid) clear() }
  const onUp = (e: any) => {
    if ((from || fromSec) && e.pointerId !== pid) return
    const sec = fromSec, src = from, dst = over?.dataset, where = landScope()
    /* mv:/secmove addresses are index-based and captured at pointerdown/-move; a
       panel repaint mid-drag (innerHTML swap — e.g. a sort confirmed by keyboard
       while a touch holds an element) detaches both elements but their dataset
       survives, so the drop would fire STALE indices at a re-built model and move
       something nobody was holding (audit, 12 Aug 26). A detached carry or target
       means the surface changed under the drag: refuse. */
    const stale = (carry && !carry.isConnected) || (over && !over.isConnected)
    clear()
    if (stale) return
    if (sec) {
      const to = dst?.secmove
      if (!to) return
      const di = +sec.split('.')[0], fromKey = sec.split('.')[1], toKey = to.split('.')[1]
      /* a real move offers the "make this the house default?" snackbar. The
         landing flash is MARKED here and painted after the rebuild the notify
         below triggers (lift.ts markLand/paintLand): a section keeps its own
         key wherever it lands, so its address is the one thing that does not
         move. Marking AFTER the mover, not before, because only a REAL move
         flashes and its return value is what says so — safe even though
         moveSectionTo notifies internally, since a native-listener update is
         batched and nothing re-renders until this handler returns. */
      if (moveSectionTo(di, fromKey, toKey)) { markLand(`${where}[data-secmove="${di}.${fromKey}"]`); setSecDefOffer(di); notify() }
    } else {
      const to = dst?.move, di = Number(src?.split('.')[1]), was = src && to ? ordersOf(di) : null
      if (src && to && was && applyMove(src, to)) {
        logOrders(di, was)
        /* a ground row lands where the engine says it did — on a day's first hand move that is not the address it was
           dropped on (the order on screen is frozen into the model first; engine/reorder.ts LANDED_KEY) */
        const g = /^gr:(\d+)\.(\d+)\.prog$/.exec(String(popLandedKey() || ''))
        markLand(where + (g ? `[data-move="mv:g.${g[1]}.${g[2]}"]` : landSel(src, to))); view.afterSchedMutate(); notify()
      }
    }
  }

  LIVE_CLEARS.add(clear)
  el.addEventListener('pointerdown', onDown)
  /* pointermove/up on the document, not the container: the drag deliberately
     releases pointer capture (see the header) so the target tracks the finger,
     which means once the finger leaves the surface — off the bottom, or up over
     the app header while the edge auto-scroll runs — events land elsewhere. On
     the container onMove would stop firing there and the scroll velocity would
     freeze at its last value; on the document it keeps tracking to the very edge,
     and a lift outside the surface still ends the drag. Both handlers early-return
     until this instance owns a live drag, so the board's and the week's wirings
     don't collide. */
  document.addEventListener('pointermove', onMove)
  document.addEventListener('pointerup', onUp)
  document.addEventListener('pointercancel', onCancel)
  return () => {
    LIVE_CLEARS.delete(clear); letGo()
    el.removeEventListener('pointerdown', onDown)
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerup', onUp)
    document.removeEventListener('pointercancel', onCancel)
    stopScroll()
  }
}
