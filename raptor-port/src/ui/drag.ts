/* Drag & drop — the reference's whole DnD block (mouse HTML5 drag + the
   touch-pointer state machine that reuses it), bodies verbatim. The ONE
   mutation path is applyDrop(): mouse drop and touch lift both call it, so
   the two input methods can never drift apart. Repaint is the store's
   notify(), folded into applyDrop's done(). */
import { PEOPLE, isSpecial } from '../engine/people'
import { slotVal, setSlotVal, fillSlot, lastFilled, sentinelSeatOK } from '../engine/slots'
import { slotBar, rowTwice } from '../engine/avail'
import { WARN } from '../engine/validate'
import { keyDay } from '../engine/keys'
import { rowKeyNow } from '../engine/rowinput'
import { onRosterOf } from '../engine/roster'
import { dayIso } from '../engine/verid'
import { CURWEEK } from '../engine/waves'
import { UNIT } from '../engine/unitview'
import { SCHED_MOVE_WORDS } from '../state/typing-hold'
import { HOOKS } from '../engine/hooks'
import * as view from '../state/view'
import { notify } from '../state/store'
import { flagDrop } from '../state/dropflag'
import { canEditSched } from '../state/auth'
import { reassignInput } from './inputedit'
import { rowPut, rowTake, rowLeaveTo, rowMove, isRowMan, onInputRow, placeOnRow, type SeatTake } from './reqdoor'
import { oilWaitThen, oilWaitAlso } from './oilwait'
import { OIL_NO_MOVE } from './oilmode'
import { landOn, liftOn, markLand } from './lift'
import { DBG, initDragDbg } from './dragdbg'
import { edgeStep, EDGE, TOUCH_EDGE, shownTop } from './edgescroll'
import { panDays } from './pan'
import { scaleOf } from './pinchzoom'
import { escHeld } from './sheetfocus'
import { carried, holdOf } from './holds'

const editMode = () => HOOKS.editMode()

const toast = (...a: any[]) => HOOKS.toast(...a)
const isPhone = () => HOOKS.isPhone()

export let DRAG: any = null                     // {kind:'slot',key} | {kind:'roster',id}
/* probes and tests need to place a drag in flight from outside the module
   (the reference's DRAG was a window global, assignable from anywhere) */
export function setDrag(v: any) { DRAG = v }

/* [data-inpseat] (an Unavailable row's person cell) is a drop target too —
   see applyDrop's own branch for why it is handled apart from the seat/fill
   cases just below it rather than folded in: it is a data edit to an INPUT,
   never a schedule seat, so it must not run through setSlotVal/fillSlot. */
const DROP_SEL = '.sb-slot,.seat[data-slot],[data-fill],[data-inpseat]'
const BIN_SEL = '.sb-roster,.eroster,.availpuck'

/* On a phone the aircrew drawer covers half the screen, so a name picked up
   INSIDE it would have almost nothing to land on. Picking one up parks the
   drawer back against its tab for the duration of the drag — the tab is still
   part of .eroster, so dropping there is still "put them back" — and the drawer
   slides out again when the drag ends. */
let ROS_REOPEN = false
/* the mouse drag's ghost — built in setDragImage below, moved by moveDragImage
   on every dragover, dropped by dndOff so EVERY end of a drag clears it: a
   drop repaints the palette, which detaches the source before its dragend can
   bubble to the document. DRAGOX/OY is where inside the puck the cursor
   grabbed, so the ghost stays pinned to that spot rather than jumping to the
   pointer's corner. */
let DRAGIMG: HTMLElement | null = null
let DRAGOX = 0, DRAGOY = 0
function dropDragImage() { if (DRAGIMG && DRAGIMG.parentNode) DRAGIMG.parentNode.removeChild(DRAGIMG); DRAGIMG = null }
function moveDragImage(x: number, y: number) {
  if (!DRAGIMG) return
  DRAGIMG.style.transform = ghostXf(x - DRAGOX, y - DRAGOY, false)
}
/* A ghost's position is ONE transform, never left/top (6 Sep 26, traced at
   4× CPU: a fixed element moved by left/top made the browser lay out and
   REPAINT the whole page on every pointer move; on its own compositor layer —
   .dragimg/.tdghost carry will-change:transform and left/top:0 — a translate()
   paints nothing). What it does NOT buy, measured and recorded so nobody
   chases it again: the browser still re-LAYERISES the page on every move
   (~50ms at 4×), because this page carries ~230 compositor layers (the
   filtered/faded roster pucks and everything overlapping them) and a moving
   layer re-opens those overlap decisions; no ghost variant changes that (2D
   or 3D transform, translate3d, contain, backface, no decorations, not
   hit-testable — all measured equal). Fewer layers on the page is the only
   lever left there. The finger's ghost is centred under the touch, so its
   translate carries the -50% centring that used to live in the stylesheet. */
function ghostXf(x: number, y: number, centred: boolean) {
  return `translate(${x}px, ${y}px)${centred ? ' translate(-50%, -50%)' : ''}`
}
/* the image the BROWSER carries is a blank 1×1 pixel — see setDragImage.
   Decoded once at module load: Chromium falls back to its own snapshot when
   the image handed to setDragImage has not finished loading by dragstart. */
const BLANK_IMG: HTMLImageElement | null = typeof Image === 'function'
  ? (() => { const i = new Image(1, 1); i.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; return i })()
  : null
function dndOn(from: any) {
  document.body.classList.add('dnd')
  if (isPhone() && document.body.classList.contains('ros-open') && from && from.closest && from.closest('.eroster')) {
    ROS_REOPEN = true; document.body.classList.remove('ros-open')
  }
}
/* THE HOVER REASON (owner, 5 Sep 26 — step 3 of the flagging plan): while a
   puck is in flight, the cell under it is asked slotBar's question the moment
   the target CHANGES (never per move — the ledger's drag budget), and the
   answer is printed under the ghost (`.dwhy`, an absolutely positioned child
   of the ghost, so it rides the ghost's one transform and costs nothing per
   move) with the target's outline turned amber. slotBar now carries the two
   hard cross-day rules too (validate.ts crossDayIfPlaced), so "his 7th day
   in a row — breaks Sunday" reads under the finger BEFORE the drop, on the
   phone where the breach day is off-screen. One oracle: the same reason the
   palette strikes with and the fallback drop toast prints. */
let OVER_EL: Element | null = null
function hoverWhy(t: Element | null) {
  if (t === OVER_EL) return
  if (OVER_EL) OVER_EL.classList.remove('dragover-why')
  OVER_EL = t
  const g = DRAGIMG || (TD && TD.ghost)
  if (g) { const old = g.querySelector('.dwhy'); if (old) old.remove(); g.classList.remove('haswhy') }
  if (!t || !DRAG || !g) return
  const el = t as HTMLElement
  const key = el.dataset.slot || el.dataset.fill || ((el.querySelector('[data-slot]') as HTMLElement | null)?.dataset.slot)
  if (!key) return
  const id = DRAG.kind === 'roster' ? DRAG.id : slotVal(DRAG.key)
  if (!id || (DRAG.kind === 'slot' && DRAG.key === key)) return
  /* a seat puck names the seat it is LEAVING, so the answer reads the week
     after the move (slotBar's fromKey) */
  /* the key as the target names it — a "+ add" keeps its `.+`, which slotBar reads as a NEW place (its one-man-one-
     place-on-a-row check, [CROWD-SWAP-SAYS-BUSY]); it strips the `.+` itself for everything else */
  let why = ''; try { why = slotBar(id, String(key), undefined, DRAG.kind === 'slot' ? DRAG.key : undefined) } catch (_) { return }
  if (!why) return
  el.classList.add('dragover-why')
  const c = document.createElement('span'); c.className = 'dwhy'; c.textContent = why
  g.appendChild(c); g.classList.add('haswhy')
}
function dndOff() {
  document.body.classList.remove('dnd')
  OVER_EL = null
  dropDragImage()
  document.querySelectorAll('.dragover,.dragover-why').forEach(x => x.classList.remove('dragover', 'dragover-why'))
  if (ROS_REOPEN) { ROS_REOPEN = false; document.body.classList.add('ros-open') }
}
/* what a drag STARTS from — shared by the pointer machine and the synthetic
   native path. The drag-source marker is `data-drag="1"`, NEVER the HTML
   `draggable` attribute — see the note above onDragStart for why. */
export function dragFrom(el: any) {
  if (!el || !el.closest) return null
  /* preview markup emits no drag sources, but a drag must never start from a
     stale pre-preview element either — its key addresses the live model */
  if (el.closest('.preview,.pv-frozen')) return null
  const slot = el.closest('.seat[data-slot][data-drag]')
  if (slot) return { kind: 'slot', key: slot.dataset.slot }
  const rp = el.closest('[data-person][data-drag]')
  if (rp) return { kind: 'roster', id: rp.dataset.person }
  return null
}
/* what a drag ENDS on. The ONE mutation path — mouse drop and touch lift both
   call this, so the two input methods can never drift apart. */
/* "directly over a puck" gets a few pixels of slack, so a near-miss on a phone
   still swaps instead of quietly adding an extra body to the row */
const SWAP_SLOP = 7
export function nearSeat(cell: any, x: any, y: any) {
  if (!cell || x == null || y == null) return null
  let best: any = null, bd = SWAP_SLOP
  cell.querySelectorAll('.seat[data-slot]').forEach((sEl: any) => {
    const r = sEl.getBoundingClientRect(); if (!r.width) return
    const dx = x < r.left ? r.left - x : (x > r.right ? x - r.right : 0)
    const dy = y < r.top ? r.top - y : (y > r.bottom ? y - r.bottom : 0)
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d <= bd) { bd = d; best = sEl }
  })
  return best
}
/* The picker hides crew who are not qualified for the position. Drag & drop had
   no such gate, so an SC NIGHT shift could quietly be filled with SC DAY crew
   and the only sign was a red Qual chip afterwards. Dropping is still allowed —
   the schedule sometimes has to be built before the currency catches up — but it
   now says what is wrong at the moment it happens. Returns true when it warned.
   RUNS AFTER THE EPILOGUE'S validate() (5 Sep 26) — it used to revalidate
   here itself, because EVD still held the pre-drop picture and a man moved
   between two seats of one SC shift was warned about the seat he had just
   vacated. That made every drop validate twice (three for a swap). done()
   now validates once through afterSchedMutate and asks afterwards, so the
   answer is the same and the second pass is gone. It is the FALLBACK voice:
   the drop delta (state/dropflag.ts) speaks first, in the validator's own
   words, and this only sounds when the delta found nothing new. */
export function barDrop(id: any, key: any) {
  if (!id || !key) return false
  /* asked AFTER the write, so `key` is the place he landed on (the cell branch passes fillSlot's lastFilled) */
  let why = ''; try { why = slotBar(id, String(key)) } catch (_) { return false }
  if (!why) return false
  toast(`${(PEOPLE[id] || {}).cs || id} — ${why}`, 'warn')
  return true
}
export function applyDrop(el: any, x: any, y: any) {
  /* editMode() checked too, not just the role (reviewer-found gap, 9 Aug
     26): the comment below used to claim "editMode() hides draggable='true'
     for a non-admin session" as if that made a write-path check here
     redundant, but the check itself only ever tested canEditSched() — the
     role, not the mode. On a read-only board (Edit Schedule, a session
     that may not edit it) the duty/sim/ground seats and fill targets still carried
     draggable/data-slot/data-fill (a separate render-gate gap, fixed
     alongside this one), so an admin whose session never changed could
     drag a name onto a duty row and have it write straight into the model.
     applyDrop is the ONE mutation path shared by the mouse and touch input
     methods, so one check here — rather than one in each of
     onDrop/onPointerUp — closes both, the same reason the role check was
     already centralised here rather than at each call site. A drag already
     picked up before a role OR page change lands underneath it (logout
     mid-drag, a nav away from Edit Schedule mid-drag, or a stale DRAG left by
     an earlier session on a shared browser) still reaches here with live
     DRAG state — this is what actually stops it, not the render gate that
     started the drag. */
  if (!canEditSched() || !editMode()) { DRAG = null; dndOff(); return false }
  /* AND NOT FROM INSIDE OIL EARN (fix 5, 22 Sep 26). The mode's whole promise
     is that the day underneath does not move while a scheduler decides what it
     pays, and the board's own controls are already shut while it is on — but a
     drag picked up from the palette is not one of the board's controls, and it
     lands here with live DRAG state whatever the board drew. Same reason the
     role check sits here rather than at each call site: this is what actually
     stops it. */
  if (view.OILDAY != null) { DRAG = null; dndOff(); HOOKS.toast(OIL_NO_MOVE, 'warn'); return false }
  if (!DRAG || !el || !el.closest) { DRAG = null; dndOff(); return false }
  /* WARN as it stands before anything is written — the drop delta's baseline
     (state/dropflag.ts). validate() reassigns WARN, so this is a snapshot by
     identity, not a copy. */
  const warnBefore = WARN
  /* An Unavailable row's seat, dropped on from either a roster puck or an
     already-planted one — checked BEFORE slotEl/cell below, which only know
     the schedule's data-slot/data-fill grammar and would otherwise treat this
     drop as "landed nowhere" and fall through to whatever the source seat's
     own empty-drop rule is. No eligibility bar and no seat vacated on the
     source end: reassignInput is a DATA EDIT to the input record, not a move
     of a schedule assignment, so a name dragged off a flying seat stays in
     that seat AND becomes unavailable — the two are independent facts. */
  const inpEl = el.closest('[data-inpseat]')
  if (inpEl) {
    const iid = (inpEl as HTMLElement).dataset.inpseat!
    const pid = DRAG.kind === 'roster' ? DRAG.id : slotVal(DRAG.key)
    if (!pid || !PEOPLE[pid]) { DRAG = null; dndOff(); return false }
    const waited = view.OILWAIT
    reassignInput(iid, pid)
    /* …and where the hand-over WAITS on its OIL question ([OIL-ASK-NOTIFY], D783 (2): "both pucks flash"), the seat he
       was dragged from is one of the two: he stays on it either way (the note above), and left unanswered his puck
       there flashes with the row's (ui/oilwait.ts — the walk's C2: only the row's man flashed) */
    if (DRAG.kind === 'slot' && view.OILWAIT && view.OILWAIT !== waited) oilWaitAlso(DRAG.key)
    /* mirrors done()'s own arm put-down and drawer-park below, without ALSO
       calling afterSchedMutate() — reassignInput's commitInputEdit already
       ran the input funnel's full epilogue (validate, notify, ONE history
       step) and a second call here would push a second step for the one drop. */
    if (view.armedKey() && rowKeyNow(view.armedKey()) === rowKeyNow(`iu:${iid}`)) view.disarmSlot()   // the same row, whichever address each still carries (engine/rowinput.ts)
    ROS_REOPEN = false
    DRAG = null; dndOff(); notify(); return true
  }
  let slotEl = el.closest('.sb-slot,.seat[data-slot]')
  /* A PALETTE drop anywhere on a list row means THAT ROW. The .ppl cell is only a
     third of a row tall on a phone, so better than eight in ten pixels of a duty /
     sim / ground / programme row used to swallow the drop without a word. A SEAT
     puck is stricter: it only lands on a seat or a crew cell — a drop on the row's
     title / timings / remarks falls through and takes it off the seat instead. */
  const cell = el.closest('[data-fill]')
    || (DRAG.kind === 'roster' ? (() => {
      const row = el.closest('.pl-row,.ah-row,.sb-arow')
      return row ? row.querySelector('[data-fill]') : null
    })() : null)
  /* Landed in the cell but within a hair of one of its pucks → treat it as that
     puck, i.e. swap. Landed BELOW a puck → add, even inside the slop: on a 15px
     puck the natural "nudge it down to add a second body" gesture used to resolve
     back onto the puck being dragged and do nothing at all. */
  if (!slotEl && cell) {
    const n = nearSeat(cell, x, y)
    if (n && !(DRAG.kind === 'slot' && n.dataset.slot === DRAG.key)
      && y <= n.getBoundingClientRect().bottom) slotEl = n
  }
  /* NEVER ONTO A DAY HE IS NOT THE SQUADRON'S (his D2243 Q2: the day's people, as the crew list — which leaves a man out
     from the day his move counts; the walk of 21 Nov 26, W4-F2: Ranger's puck, on a Thu 16 line that already named him,
     dragged onto 142's Fri 17 landed with no word). Asked here, before every branch that writes — a seat, a row's "+ add",
     an input's row — of the man dragged and the day dropped on; and, where the drop would SWAP two seats, of the man
     standing on the seat dropped on and the day he would go to. A puck let go on nothing still comes off its seat (no
     place dropped on, nothing asked), so a line that named him before his move can be cleared. The words are the app's
     generic refusal: no ruling or drawing gives this door a sentence of its own (the fix brief). */
  {
    const toKey = slotEl ? (slotEl as HTMLElement).dataset.slot : cell ? (cell as HTMLElement).dataset.fill : undefined
    const moving = DRAG.kind === 'roster' ? DRAG.id : slotVal(DRAG.key)
    const notOf = (pid: any, key: any): boolean => {
      if (!pid || !PEOPLE[pid] || isSpecial(pid) || key == null) return false
      const di = keyDay(String(key))
      return di >= 0 && di <= 6 && !onRosterOf(pid, UNIT, dayIso(String(CURWEEK), di))
    }
    const swapped = slotEl && DRAG.kind === 'slot' && toKey !== DRAG.key ? slotVal(toKey) : ''
    if (toKey != null && (notOf(moving, toKey) || notOf(swapped, DRAG.key))) {
      toast(SCHED_MOVE_WORDS, 'warn')
      DRAG = null; dndOff(); return false
    }
  }
  /* a jet line is two seats — FCP and RCP. A palette drop below them adds
     nothing; a seat puck falls through and comes off instead. */
  if (!slotEl && !cell && DRAG.kind === 'roster' && el.closest('.acrow')) {
    toast('A jet line carries two — FCP and RCP')
    DRAG = null; dndOff(); return false
  }
  /* WHICH SURFACE the landing flash belongs to (the rowdrag.ts precedent, 6 Sep
     26). The board and the EDIT WEEK render seats under the SAME keys, and the
     week stays MOUNTED behind the board overlay (Shell keeps #page-editsched
     alive), earlier in document order — so a bare `[data-slot="…"]` hands every
     board drop's flash to the week's hidden copy, where nobody can see it and
     where it stays (the node survives, so paintLand spends the mark on it). The
     mark is prefixed with the id of the surface the drop LANDED on. A drop on a
     host with neither id (a test harness) keeps the document-wide behaviour,
     which is correct when there is only one. */
  const surf = el.closest('#sbBoard,#eWeek')
  const landSel = (k: any) => {
    const w = surf ? `#${surf.id} ` : ''
    return `${w}[data-slot="${k}"],${w}[data-fill="${k}"]`
  }
  /* a drop that lands ON the armed target puts the arm down — it just did the
     arm's job. Left armed, the ring outlived the row it was waiting on (and
     the next palette tap would plant a second body into a row the user had
     already filled by hand). Drops elsewhere leave the arm alone. */
  /* `asks` are the (id, key) pairs barDrop judges once the write is in —
     AFTER the one validate() inside afterSchedMutate, never before it (see
     barDrop). The drop delta speaks first; barDrop is its fallback. */
  const done = (served?: any, asks?: any[][]) => {
    if (served && view.armedKey() === served) view.disarmSlot()
    /* a drop that LANDED parks the drawer (owner, 8 Aug 26) — clear the
       reopen latch before dndOff() re-adds ros-open. Failed drops never
       reach done(), so an aborted drag still gets its drawer back. */
    ROS_REOPEN = false
    DRAG = null; dndOff()
    /* WHERE THE PUCK LANDED (owner, 6 Sep 26 — "once I drop the item, it should
       flash to show where the new item ended up"). The write rebuilds the day's
       panels from HTML strings, so the flash cannot be painted here: the seat's
       address is marked NOW and refreshHighlights' paintLand() lights it in the
       pass that rebuilt it (src/ui/lift.ts). `served` is the seat the puck was
       let go ON — on a SWAP both seats change and this is the one the finger was
       aiming at. A puck let go with no target (taken off its seat onto the
       roster or blank space) has landed nowhere and marks nothing. */
    if (served) markLand(landSel(served))
    view.afterSchedMutate()
    if (!flagDrop(warnBefore, served ? keyDay(served) : null)) (asks || []).some(([id, key]) => barDrop(id, key))
    notify(); return true
  }
  /* ==== THE ROW OF AN INPUT (owner D755 — "a row that came from an input IS the input"; first D734, a shared input's
     row alone; the plan 2026-10-11-one-rule-plan.md §4.4; the door is ui/reqdoor.ts). Asked in each branch below
     BEFORE it writes — the TARGET on an input's row first, then a SOURCE that is one of an input's people:
       · a real person dropped on the row JOINS the input, and the place he came from keeps him — except on the puck
         of the input's ONLY person, where he REPLACES him (dragged from a seat, the two swap: rowPut's `seat`);
       · a placeholder dropped there joins the input too (D753) — the same door; it is re-aimed nowhere;
       · one of the input's people dragged onto another place LEAVES the input and is put there, in ONE command
         (rowLeaveTo); onto another input's row he MOVES (rowMove);
       · one of them let go on nothing leaves the input (rowTake); the last one is refused, saying how.
     THE DOOR'S COMMAND HAS ALREADY RUN THE EPILOGUE (validate, one history step, the repaint), so these paths finish
     through `fin`, which makes NO schedule write — `done()` would push a second Undo step for the one drop
     (reassignInput's precedent, above). `landed` is the place the puck stands on NOW (a row above it may have gone). */
  const no = () => { DRAG = null; dndOff(); return false }
  /* …AND THE DOOR'S FOURTH ANSWER ([OIL-ASK-NOTIFY] — owner D783: "a swap or an add that raises an OIL question is NOT
     MADE until the question is answered — nothing moves"). The door wrote NOTHING and left the change waiting on the
     question (ui/oilwait.ts): the drop ends here with nothing moved, no flash and no note — and hands the wait this
     gesture's own ending, to run when the answer comes: the landing flash on where he stands THEN, and the "already
     busy" note, against the warnings as they are at that moment (Fable's read of the plan, A3, A4). */
  const held = (id: any) => {
    oilWaitThen(() => WARN, (wb: any, landed: string | null) => {
      if (!landed) return
      if (view.armedKey() === landed) view.disarmSlot()
      markLand(landSel(landed))
      if (!flagDrop(wb, keyDay(landed)) && id) barDrop(id, landed)
    })
    /* "both pucks flash" (D783 (2)) at every site: a man dragged from a SEAT onto a row's open place is an add and
       keeps his seat, and the door was handed no seat there — left unanswered, only the row's box flashed (the Opus
       read, F6). A place the door already lists is not listed twice. */
    if (DRAG.kind === 'slot') oilWaitAlso(DRAG.key)
    ROS_REOPEN = false
    return no()
  }
  const fin = (landed?: any, id?: any) => {
    if (landed && view.armedKey() === landed) view.disarmSlot()
    ROS_REOPEN = false
    DRAG = null; dndOff()
    if (landed) { markLand(landSel(landed)); if (!flagDrop(warnBefore, keyDay(landed)) && id) barDrop(id, landed) }
    notify(); return true
  }
  if (slotEl) {
    const targetKey = slotEl.dataset.slot || (slotEl.querySelector('[data-slot]') && slotEl.querySelector('[data-slot]').dataset.slot)
    if (!targetKey) { DRAG = null; dndOff(); return false }
    let asks: any[][]
    const aimed = DRAG.kind === 'roster' ? DRAG.id : slotVal(DRAG.key)
    /* one of an input's men onto ANOTHER shared input's row: he MOVES — out of the first, into the second, one command
       (Fable F1; asked before the target's own door, whose "the seat he came from keeps him" is for a seat elsewhere) */
    if (DRAG.kind === 'slot' && DRAG.key !== targetKey) {
      const mv = rowMove(DRAG.key, targetKey)
      if (mv === 'refused') return no()
      if (mv === 'asked') return held(aimed)
      if (mv === 'done') return fin(placeOnRow(targetKey, aimed) || targetKey, aimed)
    }
    if (DRAG.kind === 'roster' || DRAG.key !== targetKey) {
      /* …and dragged FROM A SEAT ELSEWHERE onto the ONLY person's puck it is a SWAP (Fable F8; the one-rule plan §4.4):
         the man replaced takes the seat the newcomer came from, inside the door's own command — a seat that refuses
         him refuses the whole swap, and one Undo puts both back. From a place of an input's own row there is no seat
         to hand over (rowMove, above, has answered for another input's row). */
      const src = DRAG.kind === 'slot' && !onInputRow(DRAG.key) ? DRAG.key : null
      /* …and a seat that refuses him SAYS WHY (the walk's B3; Fable's read, finding 4 — 12 Oct 26): the reason was worked
         out here and said by nobody, so the refusal read "Not saved — that change was refused, and nothing was kept" */
      const csOf = (x: any) => (PEOPLE[x] ? PEOPLE[x].cs : String(x))
      /* (the seat is NAMED to the door, with this way of putting a man on it — so a swap that waits on its OIL answer
         finds the seat again when the answer comes, wherever its row then stands: ui/reqdoor.ts SeatTake) */
      const seat: SeatTake | undefined = src ? { from: src, take: (from: string, was: string) => {
        const why = !sentinelSeatOK(from, was) ? 'that seat cannot take him' : rowTwice(was, from, from)
        if (why) { HOOKS.toast(`${csOf(was)} cannot take ${csOf(aimed)}’s place — ${why}`, 'warn'); return false }
        return setSlotVal(from, was)
      } } : undefined
      const put = rowPut(targetKey, aimed, seat)
      if (put === 'refused') return no()
      if (put === 'asked') return held(aimed)
      if (put === 'done') return fin(placeOnRow(targetKey, aimed) || targetKey, aimed)
    }
    /* THE PREFLIGHT, AND WHY IT CANNOT BE A CHECK INSIDE THE WRITER (D33 +
       Codex OSE-04). A swap below is TWO independent writes. A writer that
       refuses the one aimed at the cockpit still runs the other, so the pilot
       is COPIED onto the row the placeholder came from, the placeholder is
       lost, and done() reports a successful drop. So BOTH ends are judged here,
       before either is written, and the whole operation is rejected with ONE
       reason. */
    const refuse = (id: any, key: any) => {
      HOOKS.toast(`${PEOPLE[id] ? PEOPLE[id].cs + ' — ' : ''}${slotBar(id, key)}`, 'warn')
      DRAG = null; dndOff(); return false
    }
    /* …AND ONE MAN, ONCE PER ROW (D271, 27 Sep 26 — engine/avail.ts rowTwice): the same preflight, for the same
       reason — both ends of a swap judged before either is written. `from` is the place he is leaving (a swap's other
       end), so a swap inside one crowd is no second copy; a crew-list man has no `from`, so dropping him onto another
       man's place in a crowd he is already in is refused rather than leaving him there twice. */
    const twice = (id: any, key: any, from?: any) => {
      const t = rowTwice(id, key, from); if (!t) return false
      HOOKS.toast(`${PEOPLE[id] ? PEOPLE[id].cs + ' — ' : ''}${t}`, 'warn')
      DRAG = null; dndOff(); return true
    }
    /* THE SEAT HE ALREADY HOLDS, said in the tap's words, naming the man (his D2521 Q4b): "Ranger — already in that seat"
       — for a seat's own puck let go on it (the last branch below), and for his NAME carried from the crew list onto it,
       the tap's true twin, which used to write the same value back and say nothing (the fresh, blind Fable read of
       round 4, its finding 2, chat 170). Nothing is written, so nothing rebuilds: the seat is lit directly (below). */
    const same = () => {
      const seat = slotEl.matches('[data-slot]') ? slotEl : slotEl.querySelector(`[data-slot="${targetKey}"]`)
      const v = slotVal(targetKey), who = (PEOPLE[v] && PEOPLE[v].cs) || v
      DRAG = null; dndOff(); landOn(seat); toast(`${who} — already in that seat`); return false
    }
    if (DRAG.kind === 'roster') {
      if (DRAG.id && slotVal(targetKey) === DRAG.id) return same()
      if (!sentinelSeatOK(targetKey, DRAG.id)) return refuse(DRAG.id, targetKey)
      if (twice(DRAG.id, targetKey)) return false
      setSlotVal(targetKey, DRAG.id); asks = [[DRAG.id, targetKey]]
    }
    else if (DRAG.key !== targetKey) {
      const a = slotVal(DRAG.key), b = slotVal(targetKey)
      if (!sentinelSeatOK(targetKey, a)) return refuse(a, targetKey)
      /* ONE OF A SHARED INPUT'S MEN, DRAGGED ONTO ANOTHER PLACE: he leaves the input and is put there in ONE command
         (ui/reqdoor.ts rowLeaveTo — `groupLeaveTo` until the one-rule build). The man already standing there comes off
         it, as when a name from the crew list is dropped on him — nobody is ever swapped INTO the request. The
         preflight is the roster's (no `from`: he does not come from that row). */
      if (isRowMan(DRAG.key)) {
        if (twice(a, targetKey)) return false
        const out = rowLeaveTo(DRAG.key, targetKey, () => setSlotVal(targetKey, a))
        if (out === 'refused') return no()
        if (out !== 'none') return fin(out.landed, a)
      }
      if (!sentinelSeatOK(DRAG.key, b)) return refuse(b, DRAG.key)
      if (twice(a, targetKey, DRAG.key) || twice(b, DRAG.key, targetKey)) return false
      /* …and a swap never carries a real man BACK onto an input's row (ui/reqdoor.ts onInputRow): from a place on such a
         row the puck simply moves, and the man it lands on comes off — put on that row by a swap he would stand on it
         without being in the input, which D755 rules out (a row that came from an input IS the input; first D734, for a
         shared input's row alone) */
      const back = b && !isSpecial(b) && onInputRow(DRAG.key) ? '' : b
      setSlotVal(targetKey, a); setSlotVal(DRAG.key, back)
      asks = back ? [[a, targetKey], [back, DRAG.key]] : [[a, targetKey]]
    }
    /* dropped back where he started — say so rather than reporting nothing, and
       FLASH the seat he let go on. The app's rule is "a committed drop with a
       target flashes where the thing ended up, moved or NOT" (owner, 6 Sep 26),
       and this is that case: he aimed at a seat and the puck is in it. Lit
       directly rather than marked, because nothing rebuilds here — no write, no
       afterSchedMutate, no notify — so there is no later pass for paintLand to
       run in, and the seat under the pointer is the live node either way (the
       surface question markLand answers cannot arise: this element IS the one he
       dropped on). The toast stays; it says WHY nothing moved, the flash says
       where the puck is. */
    else return same()
    return done(targetKey, asks)
  }
  if (cell) return onCell(cell.dataset.fill)      // dropped on an empty / shared people cell
  function onCell(fillKey0: any): boolean {
    let asks: any[][]
    const moving = DRAG.kind === 'roster' ? DRAG.id : slotVal(DRAG.key)
    /* an input's row (the block above): from another input's row he MOVES (rowMove); otherwise a person or a placeholder
       dropped on it JOINS the input, the place he came from keeping him (rowPut — D755, D753; before the one-rule build a
       placeholder was re-aimed at the row's own "+ add") */
    const fillKey = fillKey0
    if (DRAG.kind === 'slot') {                      // from one input's row onto another's: a move (Fable F1)
      const mv = rowMove(DRAG.key, fillKey)
      if (mv === 'refused') return no()
      if (mv === 'asked') return held(moving)
      if (mv === 'done') return fin(placeOnRow(fillKey, moving) || fillKey, moving)
    }
    { const put = rowPut(fillKey, moving)
      if (put === 'refused') return no()
      if (put === 'asked') return held(moving)
      if (put === 'done') return fin(placeOnRow(fillKey, moving) || fillKey, moving) }
    /* the same preflight as the seat branch, for the same reason: the MOVE below
       clears the source seat BEFORE it fills the target, so a refusal after the
       fact would lose the puck entirely. A fill target is an extras/append key
       today and can never be a cockpit, so this should never fire — it is here
       because "can never be" is exactly the assumption a later surface breaks. */
    if (!sentinelSeatOK(fillKey, moving)) {
      HOOKS.toast(`${PEOPLE[moving] ? PEOPLE[moving].cs + ' — ' : ''}${slotBar(moving, fillKey)}`, 'warn')
      DRAG = null; dndOff(); return false
    }
    /* one man, once per row (D271): a "+ add" is a NEW place, so any place he already holds on that row refuses it —
       except the one he is being moved from (a move to the end of his own crowd) */
    { const t = rowTwice(moving, fillKey, DRAG.kind === 'slot' ? DRAG.key : undefined)
      if (t) { HOOKS.toast(`${PEOPLE[moving] ? PEOPLE[moving].cs + ' — ' : ''}${t}`, 'warn'); DRAG = null; dndOff(); return false } }
    /* the ask names the PLACE the fill landed on, not the row's "+ add": asked after the write, a row key would read an
       ordinary add as a second copy of him ([CROWD-SWAP-SAYS-BUSY], slots.ts lastFilled) */
    /* one of a shared input's men dragged onto another row's cell: out of the input and onto that row, ONE command */
    if (DRAG.kind === 'slot' && isRowMan(DRAG.key)) {
      const out = rowLeaveTo(DRAG.key, fillKey, () => fillSlot(fillKey, moving))
      if (out === 'refused') return no()
      if (out !== 'none') return fin(out.landed, moving)
    }
    if (DRAG.kind === 'roster') { fillSlot(fillKey, DRAG.id); asks = [[DRAG.id, lastFilled() || fillKey]] }
    else { const id = slotVal(DRAG.key); setSlotVal(DRAG.key, ''); fillSlot(fillKey, id); asks = [[id, lastFilled() || fillKey]] }
    return done(fillKey, asks)
  }
  /* a seat puck let go anywhere else — the roster, blank page space, the
     chrome — comes off its seat; the name reappears in the palette. Rows
     above already caught their own drops, and el == null (finger lifted
     off-window) never reaches here, so leaving the window never deletes. */
  if (DRAG.kind === 'slot') {
    /* one of a shared input's men let go on nothing: he leaves the INPUT (D734); the last man is refused, saying how */
    const out = rowTake(DRAG.key)
    if (out === 'refused') return no()
    if (out === 'done') return fin()
    /* …and SAYS so, in the right-click's own words (Shell.tsx onCtx — "Fable removed"). A puck let go over nothing is
       often not meant — a finger lifted early, a drop just past a row, a sideways phone's short board — and nothing on
       screen tells him it came off rather than that the drop missed ([OIL-NOTIFY-SEEN] (2), the design guide's D850:
       a note where the press did more than he would expect). Said in one batch with the drop's own warning, if the
       removal raised one, so neither talks over the other: "Fable removed · <the warning>". */
    const off = slotVal(DRAG.key)
    return HOOKS.toastBatch(() => {
      if (off) toast((PEOPLE[off] ? PEOPLE[off].cs : off) + ' removed')
      setSlotVal(DRAG.key, ''); return done()
    })
  }
  DRAG = null; dndOff(); return false
}

/* ---- the native path: HTML5 drag events ----
   NOTHING ON THE PAGE IS `draggable` ANY MORE (4th cut, 3 Sep 26). The story
   in one breath: the white box under a dragged puck on the MINDEF secured
   browser (Edge, "SIS") survived two drag-image fixes (#351 an off-screen
   clone, #353 a blank pixel + page-drawn ghost — that browser ignores
   setDragImage), then survived the third (#354: the mouse on the pointer
   machine below, this handler preventDefault-ing the native dragstart) AND
   that cut killed the drop there too. The photo after #354 said why: that
   browser starts its own drag of any `draggable="true"` element WITHOUT
   asking the page — our preventDefault never reaches whatever draws the box —
   and once its drag owns the pointer, the machine gets a pointercancel and
   nothing is left holding DRAG when the release comes. A drag the page cannot
   refuse must never be offered: the drag-source marker is `data-drag="1"`
   (html.ts / board-html.ts / palette-html.ts emit it exactly where they used
   to emit draggable="true", edit mode only), so no browser — remote,
   sandboxed or plain — has anything to pick up, and the pointer machine is
   the ONLY way a puck moves. These handlers are reachable only by synthetic
   events now (the suites' dnd() helper, probes) and keep #353's blank-pixel
   + ghost recipe for that use; the TD.mouse guard is belt-and-braces. */
function onDragStart(e: DragEvent) {
  DBG.nat(e.isTrusted)
  /* THE DOCUMENT-LEVEL BACKSTOP (4th cut, belt 1). Any REAL, browser-started
     drag is refused here whatever began it — a draggable element we missed, an
     <img>/<a>, a text-selection drag, or a secured browser starting one on its
     own. `e.isTrusted` is the whole test: a user/browser drag is trusted; the
     suites' and probes' synthetic `dispatchEvent` drags are not, so the native
     fallback path below (and its tests) still run untouched. The app owns no
     legitimate native drag — everything drags through the pointer machine — so
     cancelling every trusted one costs nothing on a normal browser (nothing is
     draggable, so none fire) and is the last line of defence on a browser that
     ignores setDragImage and our per-element measures. */
  if (e.isTrusted) { e.preventDefault(); return }
  if (TD && TD.mouse) { e.preventDefault(); return }
  const d = dragFrom(e.target); if (!d) return
  DRAG = d
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = d.kind === 'slot' ? 'move' : 'copy'
    try { e.dataTransfer.setData('text/plain', d.kind === 'slot' ? d.key : d.id) } catch (_) {}
  }
  /* Chromium aborts a native drag whose dragstart handler restyles the page
     before the drag image is captured — body.dnd reflows every drop cell
     ("drop here", the + add strips), so adding it synchronously killed every
     mouse drag ~7ms in: dragstart, then dragend, nothing in between, the puck
     just snapped back. One tick later the browser has its image and the same
     decoration is harmless. Guard on DRAG: a drag that already ended must not
     decorate the page after the fact. (The touch path keeps its synchronous
     dndOn — no native capture there.) */
  const from = e.target
  setTimeout(() => { if (DRAG === d) dndOn(from) }, 0)
  setDragImage(e)
}

/* The image that rides under the mouse is OURS, drawn by the PAGE — the
   browser is handed a blank pixel and composes nothing (owner, 3 Sep 26 — "a
   white box follows the puck" on a Windows laptop, on the edit week and the
   board alike; and again after the first fix, on Edge inside the MINDEF
   secured browser). The first cut still let the browser paint the image: it
   handed setDragImage an off-screen puck clone, on the theory that the
   app-wide `html{user-select:none}` (2 Sep 26) was what turned Chromium's
   automatic snapshot into a white card. That does nothing where the drag
   image is composed OUTSIDE the page — a remote-rendered or sandboxed
   browser (the secured-browser case) hands the OS a bitmap and the OS draws
   it without its transparency, so whatever we ask the browser to paint comes
   back as an opaque white card around the puck. The only image that cannot be
   spoiled that way is one the browser never draws: setDragImage gets a 1×1
   transparent pixel (BLANK_IMG), and the puck the user sees is a `.dragimg`
   clone of the PUCK alone (not the .seat shell, which a grid cell can stretch
   past the puck) appended to the body as a fixed, pointer-events:none ghost
   that moveDragImage pins under the cursor on every dragover — the same
   JS-positioned ghost the touch path has always used (`.tdghost`), which was
   never affected. Appending one fixed element does not reflow the drop cells,
   so this stays clear of the abort described above. The ghost goes with
   dndOff (drop, cancelled drag, dragend alike — see DRAGIMG above), and a
   fresh dragstart replaces a stale one. A dataTransfer with no setDragImage
   gets no ghost either — the browser then shows its own image, and a second
   one under it would double up. */
function setDragImage(e: DragEvent) {
  const dt: any = e.dataTransfer
  if (!dt || typeof dt.setDragImage !== 'function') return
  const src = (e.target as HTMLElement).closest ? (e.target as HTMLElement).closest('[data-drag]') as HTMLElement : null
  if (!src) return
  const pk = (src.querySelector('.puck') || src) as HTMLElement
  const r = pk.getBoundingClientRect()
  dropDragImage()
  const g = pk.cloneNode(true) as HTMLElement
  /* `lift` is the app's ONE picked-up look (owner, 6 Sep 26; src/ui/lift.ts,
     scheduler.css) — the ghost drew its own accent outline until then. Through
     liftOn rather than a bare classList.add: a ghost is a COPY of a live node,
     and a seat re-grabbed inside its own 600ms landing flash would otherwise
     hand `lift-land` to the clone, which has no timer of its own to end it. */
  g.classList.add('dragimg')
  liftOn(g)
  g.removeAttribute('data-drag'); g.removeAttribute('draggable'); g.removeAttribute('tabindex')
  g.style.width = r.width + 'px'; g.style.height = r.height + 'px'
  DRAGOX = e.clientX - r.left; DRAGOY = e.clientY - r.top
  document.body.appendChild(g)
  DRAGIMG = g
  moveDragImage(e.clientX, e.clientY)
  if (BLANK_IMG) dt.setDragImage(BLANK_IMG, 0, 0)
}
function onDragOver(e: DragEvent) {
  if (!DRAG) return
  /* the ghost rides the dragover stream, not the source's `drag` event —
     dragover on the document carries real client coordinates in every
     browser, where Firefox's `drag` reports zeros */
  moveDragImage(e.clientX, e.clientY)
  const drop = (e.target as HTMLElement).closest(DROP_SEL) || (e.target as HTMLElement).closest(BIN_SEL)
  if (!drop) {
    hoverWhy(null)
    /* empty space is a valid landing for a seat puck (letting go removes it),
       and the browser only fires drop where dragover was preventDefault'd */
    if (DRAG.kind === 'slot') e.preventDefault()
    return
  }
  e.preventDefault()
  drop.classList.add('dragover')
  hoverWhy(drop)
}
function onDragLeave(e: DragEvent) { const t = (e.target as HTMLElement).closest('.dragover'); if (t) t.classList.remove('dragover') }
function onDrop(e: DragEvent) {
  if (!DRAG) return
  const t = e.target as HTMLElement
  if (DRAG.kind === 'slot' || (t.closest && (t.closest('.sb-slot,.seat[data-slot]') || t.closest('[data-fill]') || t.closest('[data-inpseat]')))) e.preventDefault()
  applyDrop(t, e.clientX, e.clientY)
}
function onDragEnd() { dndOff(); DRAG = null }

/* ---- touch drag ---------------------------------------------------------
   HTML5 drag & drop is mouse-only: a touch pointer never fires dragstart, so
   on a phone or tablet every puck was inert — the roster palette, the swap,
   the bin, all of it. This runs the SAME DRAG state machine off pointer
   events. Press and hold ~180 ms on anything [data-drag] to pick it up
   (a move before that is a scroll, and cancels), a ghost follows the finger,
   whatever sits under it takes .dragover exactly as on desktop, and lifting
   off calls applyDrop() — the identical mutation path the mouse uses.
   THE MOUSE RIDES THIS SAME MACHINE since 3 Sep 26 (TD.mouse): a primary
   button pressed on a puck claims it here, a 3px move arms it (no hold — a
   mouse drag starts the moment it moves, as the native one did), and the
   ghost is the PUCK alone (`.dragimg`, anchored where the press landed inside
   it) rather than the finger's centred shell clone. Since the 4th cut the
   same day nothing on the page is `draggable`, so there is no native drag to
   race this machine — one machine, one applyDrop, no browser-drawn image
   anywhere; see the note above onDragStart for why.                        */
let TD: any = null
const TD_SLOP = 8, TD_GIVEUP = 26, TD_HOLD = 180, TD_EDGE = 52, TD_SPEED = 16, TD_MSLOP = 3
function tdClear() {
  if (!TD) return
  clearTimeout(TD.timer)
  TD.letGo?.(); TD.done?.()
  if (TD.raf) cancelAnimationFrame(TD.raf)
  if (TD.ghost && TD.ghost.parentNode) TD.ghost.parentNode.removeChild(TD.ghost)
  if (TD.armed) { document.body.classList.remove('tdrag', 'mdrag'); dndOff(); DRAG = null }
  TD = null
}
/* IS A FINGER ALREADY DRIVING A DRAG? Asked by the board's day-dot scrub
   (board.ts's wireDayDots), which must not start a day change underneath a
   puck someone is holding: a day change repaints the panels, which detaches
   TD.src, and the drop then resolves through elementFromPoint against the
   NEW day's markup — a plant on a day nobody aimed at. True from the moment
   a finger lands on a draggable, not just once the hold has armed, because
   the repaint hazard covers both windows. The reverse direction needs no
   guard: a finger landing on a puck mid-scrub is non-primary, and
   onPointerDown already refuses those. */
export function touchDragBusy() { return !!TD }
/* A PINCH AND A HELD PUCK (D1109, ui/pinchzoom.ts): a puck already picked up owns its finger, so no pinch starts over
   it (touchDragArmed); a second finger landing while the hold is still counting is a pinch, not a pick-up, so the hold
   is let go before it arms (cancelTouchHold) — otherwise the puck would lift out from under a zoom. */
export function touchDragArmed() { return !!(TD && TD.armed) }
export function cancelTouchHold() { if (TD && !TD.armed) tdClear() }
/* PUT THE CARRIED PUCK BACK, AND WRITE NOTHING: he goes back where he was picked up, and the let-go that follows drops nobody. Escape's, and
   anybody's who takes the ground from under a carry (ui/pagemove.ts; ui/rowdrag.ts cancelRowDrags is the same for a row or a section) */
export function dropDragInHand() { DBG.can(); tdClear(); DRAG = null; dndOff() }
function tdScrollerFor(el: any) {
  let n = el
  while (n && n !== document.body && n !== document.documentElement) {
    const cs = getComputedStyle(n)
    if (/auto|scroll/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 4) return n
    n = n.parentElement
  }
  return document.scrollingElement || document.documentElement
}
export const tdEdge = (top: number, bot: number) => Math.min(TD_EDGE, Math.max(0, bot - top) / 6)
function tdAutoScroll(y: any) {
  const el = TD.scroller; if (!el) return
  /* below the board's pinned bar on a phone on its side (D1780 — edgescroll.ts shownTop) */
  const top = (el === document.scrollingElement || el === document.documentElement) ? 0 : shownTop(el, el.getBoundingClientRect().top)
  const bot = (el === document.scrollingElement || el === document.documentElement) ? window.innerHeight : el.getBoundingClientRect().bottom
  /* the band scales to a SHORT pane ([OIL-NOTIFY-SEEN] (6), the OIL-ask walk, 13 Oct 26): on a phone on its side the
     board is about 190px tall, and two fixed 52px bands were more than half of it — a finger held anywhere near the top
     or the foot scrolled the board under it, and the puck was let go over nothing. A sixth of the pane each, at most 52:
     every pane taller than 312px keeps the 52 it always had. */
  const edge = tdEdge(top, bot)
  if (y < top + edge) el.scrollTop -= TD_SPEED
  else if (y > bot - edge) el.scrollTop += TD_SPEED
}
/* the first element under the point that is not the ghost — one hit-test for
   the whole stack; the single-element fallback is for jsdom, which has no
   layout and no ghost to skip */
function underPoint(x: any, y: any, ghost: any) {
  const stack: any[] = typeof (document as any).elementsFromPoint === 'function' ? (document as any).elementsFromPoint(x, y) : [document.elementFromPoint(x, y)]
  return stack.find((n: any) => n && !(ghost && ghost.contains(n))) || null
}
function tdOver(x: any, y: any, scroll = true) {
  const g = TD.ghost
  /* TD.ox/oy is where the mouse press landed inside the puck, so its ghost
     stays pinned to that spot; a finger's ghost is centred (ox = oy = 0 with
     the .tdghost translate) */
  if (g) g.style.transform = ghostXf(x - TD.ox, y - TD.oy, !TD.mouse)
  /* The mouse ghost is hit-testable (it carries the grabbing cursor — see
     .dragimg in scheduler.css, the slow-computer cut), so the cell beneath is
     the first element under the point that is NOT the ghost. elementsFromPoint
     gives the whole stack in one hit-test; the single-element fallback is for
     jsdom, which has no layout and no ghost to skip. Measured 6 Sep 26 and NOT
     changed: this call is a few ms at 4× — the ~25ms of hit-testing a mouse
     move costs on the week is the browser's own hover update, not ours — and
     the tempting alternative (pointer-events off → elementFromPoint → back on)
     rewrites the ghost's hit-test data every move, which repaints the ghost
     and re-layerises the whole page: 22ms a move worse. Leave it. */
  const el = underPoint(x, y, g)
  const t = el && el.closest ? (el.closest(DROP_SEL) || el.closest(BIN_SEL)) : null
  if (t !== TD.over) {
    if (TD.over) TD.over.classList.remove('dragover')
    if (t) t.classList.add('dragover')
    TD.over = t
    hoverWhy(t)
  }
  /* A FINGER SCROLLS THE PANE IT IS OVER, not the list the puck came from ([OIL-NOTIFY-SEEN], re-walk F S3-16, 19 Oct 26).
     The scroller was chosen once, from the source: a crew-list puck held near the top of the board's day pane on a phone
     on its side scrolled the crew list (or nothing, at its top) and never the pane he was aiming into — the design
     guide's drag rule says the view under a carried thing follows it (D895, §5A). So each move takes the scrolling box
     under the finger — the page itself where it is the one that scrolls (the week on a phone held upright); where the
     page cannot scroll (the board, which scrolls in its own pane) the finger over the bar or a heading keeps the last
     box, so a puck carried past the pane's edge goes on scrolling that pane, as a seat's puck always did. The finger
     only: a mouse on a desktop scrolls the page, which the source's box already is, and the week has its own sideways
     step. */
  /* …asked again only when the finger reaches another element (performance.md: nothing new runs on every move), and not
     at all in the board's desktop layout, whose own loop scrolls the box under the finger (tdWideLoop) — the fresh read's F2 */
  if (!TD.mouse && !TD.wide && el && el !== TD.scEl) {
    TD.scEl = el
    const sc = tdScrollerFor(el)
    const page = sc === document.scrollingElement || sc === document.documentElement
    if (!page || sc.scrollHeight > sc.clientHeight + 4) TD.scroller = sc
  }
  if (!TD.wide && scroll) tdAutoScroll(y)
}
/* A MAN HELD AT THE WEEK'S SIDE STEPS THE WEEK A DAY (owner D1529, 31 Oct 26 — "A — a day at a time", chosen on the
   week-drag page over a smooth slide; the design guide's drag rule, D895). On Edit Schedule a man carried with the mouse
   could only be dropped on a day already in view: held at the week's left or right side the week never moved
   ([WEEK-DRAG-EDGE-PAN]). Now, held in the app's mouse edge band (ui/edgescroll.ts EDGE) at the week's side, the week
   steps one day after WEEK_STEP_WAIT — exactly one press of ‹ / › (pan.ts panDays, so the front day lands where an arrow lands one — the strip's margin in, D275, D2295) —
   and again each WEEK_STEP_WAIT while he stays. The wait is what lets a name only PASS THROUGH the side: every name from
   the crew panel crosses the week's right side on its way in. It stops at Monday and Sunday (`cross` false): a week
   loaded under a held man repaints the cells he is aiming at.
   - The side is the week's own box, its visible part only, and only where the pointer is over the week itself, a ‹ ›
     arrow, or the board's own bare margin beside the week (with the crew panel hidden that margin is the last strip at
     the window's edge, where a hand pushes the mouse — the walk of 31 Oct 26, W12) — never over the crew panel, a
     window over the week, or the bars above it.
   - The band the man was picked up in is dead until the pointer has left it (as ui/edgescroll.ts), so a man on the front
     day's edge is not carried off by his own press.
   - A frame loop, not the moves: a mouse held still must keep stepping. While the week glides, the cell under the
     pointer is read again (tdOver without its up-and-down scroll, which stays on the moves as before).
   - The mouse only: a finger's drag keeps its own behaviour (TD.wide for the board's desktop layout on a phone). */
export const WEEK_STEP_WAIT = 500
function weekSide(w: HTMLElement, x: number, y: number): -1 | 0 | 1 {
  const r = w.getBoundingClientRect()
  if (y < Math.max(r.top, 0) || y > Math.min(r.bottom, window.innerHeight)) return 0
  const s = x < r.left + EDGE ? -1 : x > r.right - EDGE ? 1 : 0
  if (!s) return 0
  /* what is under the pointer is read at a point inside the page: on his Windows browser the page's own up-and-down scroll
     bar takes the last ~15px at the window's edge, where a pushed mouse rests and the browser finds no element (the code
     read of 31 Oct 26, 1 — the walk's browser hid its scroll bars); the band itself still uses the real x */
  const cw = document.documentElement.clientWidth || window.innerWidth
  const el: any = underPoint(Math.max(0, Math.min(x, cw - 1)), y, TD && TD.ghost)
  return el && el.closest && (el.closest('#eWeek') || el.closest('.week-nav') || (el.classList && el.classList.contains('edit-board'))) ? s : 0
}
function weekStepLoop() {
  const w = document.getElementById('eWeek') as HTMLElement | null
  if (!w) return
  let held = weekSide(w, TD.x, TD.y), dir = 0, since = 0, sl = w.scrollLeft
  const tick = () => {
    if (!TD || !TD.armed || !TD.mouse) return
    /* the page left, or the window narrowed to the phone layout, while he holds: no stepping there (no desktop arrows,
       D1529 is the desktop's), but the loop waits, so widening back carries on (the code read of 31 Oct 26, 2) */
    if (view.CURPAGE !== 'editsched' || window.innerWidth <= 820) { dir = 0; TD.raf = requestAnimationFrame(tick); return }
    const s = weekSide(w, TD.x, TD.y)
    if (held && s !== held) held = 0
    const now = Date.now()
    if (!s || held) dir = 0
    else if (s !== dir) { dir = s; since = now }
    else if (now - since >= WEEK_STEP_WAIT) { panDays(s, false); since = now }
    /* the wait runs from where the week came to rest, not from the press: a glide takes about a third of a second, and
       counted from the press the next step began a moment after it landed — the day he is aiming at never stood still
       (the walk of 31 Oct 26, W1) */
    if (w.scrollLeft !== sl) { sl = w.scrollLeft; if (dir) since = now; tdOver(TD.x, TD.y, false) }
    TD.raf = requestAnimationFrame(tick)
  }
  TD.raf = requestAnimationFrame(tick)
}
/* CARRIED TO THE EDGE, THE DAY FOLLOWS — the board's desktop layout on a phone (owner D1107, 21 Oct 26 — "when I drag
   the puck to drop, when I hit the edge of the zoom it should auto scroll"; the design guide's drag rule, D895). There the
   day is wider than the screen and slides sideways, and a puck held at the screen's left or right edge had nothing to
   move it there — it could only land on what was already in view. While a finger carries a puck over that layout, a
   frame loop (not the moves: a finger held still at the edge must keep it going) slides the board sideways near the
   screen's left and right edges, and the list under the finger — the day, or a list of the side column — near its top
   and foot, at the feel of the app's other edge scrolls (ui/edgescroll.ts: the finger's band and ramp). The band the
   puck was picked up in stays dead until the finger has left it, as there. After a frame that moved anything the target
   under the finger is read again (tdOver). Speeds are in screen pixels: inside the zoomed day a list's own pixels are
   smaller (ui/pinchzoom.ts scaleOf). The phone layout and a mouse keep the drag's own scroll (tdAutoScroll). */
function tdYScroller(from: Element | null, stop: Element): HTMLElement | null {
  for (let n = from; n && n !== stop; n = n.parentElement) {
    const cs = getComputedStyle(n)
    if (/auto|scroll/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) return n as HTMLElement
  }
  return null
}
function tdWideLoop() {
  const band = (p: number, lo: number, hi: number): -1 | 0 | 1 => (p < lo + TOUCH_EDGE ? -1 : p > hi - TOUCH_EDGE ? 1 : 0)
  const heldX = { b: band(TD.x, 0, window.innerWidth) }
  let heldY: { el: HTMLElement | null, b: -1 | 0 | 1 } = { el: null, b: 0 }
  const first = tdYScroller(underPoint(TD.x, TD.y, TD.ghost), TD.wide)
  if (first) { const r = first.getBoundingClientRect(); heldY = { el: first, b: band(TD.y, r.top, r.bottom) } }
  const step = () => {
    if (!TD || !TD.armed || !TD.wide) return
    let moved = false
    const b = TD.wide as HTMLElement
    const w = window.innerWidth
    if (heldX.b && band(TD.x, 0, w) !== heldX.b) heldX.b = 0
    const dx = heldX.b ? 0 : edgeStep(TD.x, 0, w, true)
    if (dx) { const was = b.scrollLeft; b.scrollLeft = was + dx; moved = b.scrollLeft !== was }
    const sc = tdYScroller(underPoint(TD.x, TD.y, TD.ghost), b)
    if (sc) {
      const r = sc.getBoundingClientRect()
      if (heldY.b && (sc !== heldY.el || band(TD.y, r.top, r.bottom) !== heldY.b)) heldY.b = 0
      const dy = heldY.b ? 0 : edgeStep(TD.y, r.top, r.bottom, true)
      if (dy) { const was = sc.scrollTop; sc.scrollTop = was + dy / scaleOf(sc); moved = moved || sc.scrollTop !== was }
    }
    if (moved) tdOver(TD.x, TD.y)
    TD.raf = requestAnimationFrame(step)
  }
  TD.raf = requestAnimationFrame(step)
}
function tdArm() {
  if (!TD || TD.armed) return
  const d = dragFrom(TD.src); if (!d) { tdClear(); return }
  DRAG = d; TD.armed = true
  /* the newest thing there is while it is in the hand: Escape puts him back and letting go writes nothing (his D1581, walk W3's E-17) */
  TD.letGo = escHeld(dropDragInHand, TD.hold)
  DBG.arm()
  TD.scroller = tdScrollerFor(TD.src)
  TD.wide = !TD.mouse ? TD.src.closest('#schedBoard.sb-wide') : null
  /* BOTH ghosts are the PUCK alone, never the [data-drag] shell round it. The
     mouse's always was — pinned where the press landed inside it, clamped to
     the puck so a press on the shell's padding still reads as a corner grab.
     The finger's cloned the shell, centred under the touch, until 7 Sep 26,
     when the owner saw the ring run past the puck on his phone: a shell is
     whatever its host makes it — a grid cell can stretch a seat past its puck,
     and the AIRCREW drawer's rows are as wide as their column (measured on the
     built app: a placeholder's row 156px wider than the puck in it) — so a
     ring drawn on the shell's edge boxed empty space beside the name. The puck
     is the thing he is carrying; the ghost is the puck. */
  const pk = TD.src.querySelector('.puck') || TD.src
  const r = pk.getBoundingClientRect()
  const g = pk.cloneNode(true)
  /* both ghosts wear the app's ONE picked-up look (owner, 6 Sep 26 —
     src/ui/lift.ts, scheduler.css `.lift`), not an outline of their own.
     liftOn, not a bare classList.add: the helper also strips a `lift-land` a
     clone could inherit — the finger's shell clone did (a seat re-grabbed
     inside its own 600ms landing flash handed the class to a copy with no
     timer to end it); a puck clone cannot, and the one entry point stays. */
  g.classList.add(TD.mouse ? 'dragimg' : 'tdghost')
  liftOn(g)
  g.removeAttribute('data-drag'); g.removeAttribute('draggable'); g.removeAttribute('tabindex')
  g.style.width = r.width + 'px'; g.style.height = r.height + 'px'
  TD.ox = TD.mouse ? Math.min(Math.max(TD.x0 - r.left, 0), r.width) : 0
  TD.oy = TD.mouse ? Math.min(Math.max(TD.y0 - r.top, 0), r.height) : 0
  document.body.appendChild(g)
  TD.ghost = g
  document.body.classList.add('tdrag')
  if (TD.mouse) document.body.classList.add('mdrag')
  dndOn(TD.src)
  tdOver(TD.x, TD.y)
  if (TD.wide) tdWideLoop()
  else if (TD.mouse && view.CURPAGE === 'editsched' && window.innerWidth > 820) weekStepLoop()
  if (!TD.mouse && navigator.vibrate) try { navigator.vibrate(12) } catch (_) {}
}
function onPointerDown(e: PointerEvent) {
  if (!e.isPrimary) return
  const src = (e.target as HTMLElement).closest && (e.target as HTMLElement).closest('[data-drag]')
  if (!src) return
  const mouse = e.pointerType === 'mouse'
  /* the mouse claims ONLY what dragFrom recognises — a puck on a seat or in
     the palette — and only on its primary button. Anything else (a stray
     draggable="true" some other surface might carry; none today — Leave War
     and the calendar run their own pointer machines) is left alone. */
  if (mouse && (e.button !== 0 || !dragFrom(src))) return
  tdClear()
  TD = { src, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, armed: false, ghost: null, over: null, id: e.pointerId, mouse, ox: 0, oy: 0, hold: holdOf(e) }
  /* given up where another window takes the keys or his let-go was missed, lifted or not yet (his D4981, ui/holds.ts) */
  TD.done = carried(TD.hold, tdClear)
  DBG.pd(e.clientX, e.clientY, mouse ? 'mouse' : e.pointerType)
  if (!mouse) TD.timer = setTimeout(tdArm, TD_HOLD)
}
function onPointerMove(e: PointerEvent) {
  if (!TD || e.pointerId !== TD.id) return
  TD.x = e.clientX; TD.y = e.clientY
  DBG.mv()
  if (!TD.armed) {
    /* a mouse has no hold: the first move past a hair's slop IS the drag
       (the native drag's own threshold), a smaller wobble is still a click */
    if (TD.mouse) {
      if (Math.abs(e.clientX - TD.x0) > TD_MSLOP || Math.abs(e.clientY - TD.y0) > TD_MSLOP) tdArm()
      return
    }
    /* A finger settling on a 15px puck routinely travels more than 8px inside the
       180ms hold. That used to CANCEL the gesture outright — no ghost, no feedback,
       and holding still could not re-arm it. A small wobble now just restarts the
       hold clock from where the finger actually is; only a movement big enough to be
       a deliberate pan gives up and lets the page scroll. */
    const dx = Math.abs(e.clientX - TD.x0), dy = Math.abs(e.clientY - TD.y0)
    if (dx > TD_GIVEUP || dy > TD_GIVEUP) { tdClear(); return }
    if (dx > TD_SLOP || dy > TD_SLOP) {
      TD.x0 = e.clientX; TD.y0 = e.clientY
      clearTimeout(TD.timer); TD.timer = setTimeout(tdArm, TD_HOLD)
    }
    return
  }
  tdOver(e.clientX, e.clientY)
}
/* while a touch drag is armed the page must not scroll under the finger */
function onTouchMove(e: TouchEvent) { if (TD && TD.armed) e.preventDefault() }
function onPointerUp(e: PointerEvent) {
  if (!TD || e.pointerId !== TD.id) return
  const armed = TD.armed, x = e.clientX, y = e.clientY
  DBG.pu(x, y)
  if (armed) {
    /* HIT-TEST FIRST, with the ghost still up and skipped (the same stack read
       every move uses), THEN take the ghost down (the 6 Sep 26 drop round).
       The old order — ghost off, elementFromPoint, body.tdrag/.mdrag off,
       applyDrop — dirtied the page's style twice before applyDrop measured
       the cell's seats (nearSeat), so the drop paid two full forced
       style+layout passes on a 4× laptop (~55 ms) before the first line of
       real work. Now the hit-test pays the one pass the last move left
       dirty, the ghost's removal is a trivial re-layout, and the body
       markers come off in tdClear() below — AFTER applyDrop has repainted,
       so their restyle rides the same frame as the drop's own. Nothing reads
       those markers from script (css-invalidation.test.ts: they exist only as
       ancestors in a few hover rules), so applyDrop cannot tell the
       difference. */
    const el = underPoint(x, y, TD.ghost)
    DBG.efp(el as any)
    if (TD.ghost && TD.ghost.parentNode) TD.ghost.parentNode.removeChild(TD.ghost)
    TD.ghost = null
    DBG.drop(applyDrop(el, x, y) ? 'OK' : 'NONE')
    /* The tap that ends a drag must not also select the puck. But a real drag ends
       on a different element than it started on, so the browser fires NO click at
       all — {once:true} never self-removed and the eater sat there for 350ms
       swallowing the user's NEXT genuine tap (it is a capture listener on document,
       so arming a slot, planting a name and selecting a person all went dead).
       Retire it on the next pointerdown too: it can now only eat the click that
       belongs to the drag that installed it. */
    const eat = (ev: Event) => { ev.stopPropagation(); ev.preventDefault() }
    const dropEat = () => {
      /* the 350ms timer below can outlive the page in a test run (a file that ends inside it) — ui/caldrag.ts's twin */
      if (typeof document === 'undefined') return
      document.removeEventListener('click', eat, { capture: true } as any)
      document.removeEventListener('pointerdown', dropEat, { capture: true } as any)
    }
    document.addEventListener('click', eat, { capture: true, once: true })
    document.addEventListener('pointerdown', dropEat, { capture: true, once: true })
    setTimeout(dropEat, 350)
  }
  /* tdClear, not TD=null — a quick tap left its 180 ms arm timer pending, and it
     would fire against the NEXT gesture and pick up a puck nobody grabbed */
  tdClear()
}
/* pointercancel and a window blur both abort a drag with no drop; they are
   split only so the readout can tell which one fired (they are the two ways a
   secured browser could silently kill a drop mid-gesture) */
/* (only the drag's own press: another finger taken away, by the browser or by the app that refused it, leaves what this one holds) */
function onPointerCancel(e: PointerEvent) { if (TD && e.pointerId !== TD.id) return; DBG.can(); tdClear() }
function onWindowBlur() { DBG.blur() }   // (ui/holds.ts puts the puck back)

/* attach the whole block to the document, exactly as the reference does;
   returns the detach for React's effect cleanup */
export function initDrag() {
  document.addEventListener('dragstart', onDragStart)
  document.addEventListener('dragover', onDragOver)
  document.addEventListener('dragleave', onDragLeave)
  document.addEventListener('drop', onDrop)
  document.addEventListener('dragend', onDragEnd)
  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('touchmove', onTouchMove, { passive: false })
  document.addEventListener('pointerup', onPointerUp, { passive: true })
  document.addEventListener('pointercancel', onPointerCancel, { passive: true })
  /* a mouse released outside the window normally still reaches pointerup
     (Chromium holds the mouse for the page while a button is down), but a
     window that loses focus mid-drag — an alt-tab, a secured browser's own
     chrome stealing the pointer — must not leave a ghost riding the cursor */
  window.addEventListener('blur', onWindowBlur)
  /* the optional on-screen drag readout — inert and attaches nothing unless
     ?dragdbg=1 (or the five-tap corner) turns it on; see ui/dragdbg.ts */
  const detachDbg = initDragDbg()
  return () => {
    window.removeEventListener('blur', onWindowBlur)
    detachDbg()
    tdClear()
    document.removeEventListener('dragstart', onDragStart)
    document.removeEventListener('dragover', onDragOver)
    document.removeEventListener('dragleave', onDragLeave)
    document.removeEventListener('drop', onDrop)
    document.removeEventListener('dragend', onDragEnd)
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('touchmove', onTouchMove)
    document.removeEventListener('pointerup', onPointerUp)
    document.removeEventListener('pointercancel', onPointerCancel)
  }
}
