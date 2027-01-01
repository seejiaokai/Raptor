/* ---------------------------------------------------------------------------
   CALENDAR CHIP DRAG — the Inputs month calendar's own pointer machine for
   dragging a chip (a real input's row, or a scheduler's plan puck) from the
   day cell it sits in to another one.

   ITS OWN MACHINE, DELIBERATELY. `drag.ts` stays scoped to seat pucks on the
   scheduling board — that is a standing decision (CLAUDE.md's "No
   drag-to-section": "don't add drop targets to drag.ts for it; that machine
   stays scoped to pucks"), and this calendar is a different surface
   entirely: a different DOM (month cells, not the board), a different drop
   vocabulary (a day, not a slot), and a different mutation (redate an input
   or a puck, not reassign a seat). This file COPIES drag.ts's touch-drag
   FEEL — its constants, its wobble rule, its click-eater — because those are
   hard-won lessons from real touch bugs on this app (see the comments below
   for exactly which lines they come from), not because the two machines
   should ever merge into one.

   Resolving an entry and committing its move are split on purpose:
   `commitChipMove` is pure decision logic with no DOM and no pointer state,
   so it is unit-testable on its own and reusable by anything that ever wants
   to redate a chip without a drag (a keyboard move, say).
   --------------------------------------------------------------------------- */
import { draftOf, commitInputEdit, commitInput, fmtDay, oilFirst, oilGate, staysRejected, medAskFor, sharedRefusal, oneManRefusal, inputWho, whoDoorRefusal, draftImage } from './inputedit'
import { oilWaitThen } from './oilwait'
import { OILWAIT } from '../state/view'
import { movePlanPuck, planMoveBlock } from '../state/plan'
import { notify } from '../state/store'
import { readCal, writeCal } from './owncal'
import { setMedMove } from './pops'
import { canEditOwn } from '../state/auth'   // the Inputs calendar: his own squadron's page (step A)
import { mayEditInput } from '../state/perms'
import { INPUTS, idsOf, inpLabel, isPlaceholderInput } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { landOn, liftOn, markLand } from './lift'
import { dayAtPoint, dayEl, heldOn, once, strayCancel } from './caldays'
import { edgeTurn, TURN_SETTLE } from './edgescroll'
import { escHeld } from './sheetfocus'
import { carried, holdOf, type Hold } from './holds'

/* drag.ts's own numbers, cited rather than re-derived (its tdArm/onPointerDown/
   onPointerMove, drag.ts ~240-338): 180ms of hold turns a touch into a
   deliberate pick-up instead of a tap; 8px is the wobble a hold can absorb
   without giving up; 26px beyond the start point means a deliberate pan and
   the gesture is abandoned so the page can scroll. Mouse gets none of that —
   a mouse button held down and moved is already unambiguous, so it arms off
   a much smaller, hold-free threshold of its own. */
const HOLD = 180, SLOP = 8, GIVEUP = 26, MOUSE_SLOP = 4

/* ===========================================================================
   THE COMMIT — pure, DOM-free, directly unit-testable.
   =========================================================================== */

/* yyyy-mm-dd, shifted by a signed day count, via UTC epoch millis so a
   calendar month/year rollover (day 32 of January, day 366 of a leap year)
   falls out of Date.UTC's own normalisation instead of a month-length table
   this file would have to get right itself. UTC throughout (not local) so a
   viewer's timezone can never shift a date-only value by a day. */
function shiftIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days))
  const p2 = (n: number) => String(n).padStart(2, '0')
  return `${dt.getUTCFullYear()}-${p2(dt.getUTCMonth() + 1)}-${p2(dt.getUTCDate())}`
}

/* Redate whatever a calendar chip carries. `fromIso` is the CELL THE CHIP WAS
   GRABBED IN, not the record's own start date — the calendar can render a
   multi-day span's chip into any day it covers, and a drag that starts on
   day 3 of a 5-day span is not the same gesture as one starting on day 1.
   Returns whether it actually moved, so a caller (the drag machine) knows
   whether to run its own drop feedback. */
export function commitChipMove(entry: any, fromIso: string, toIso: string): boolean {
  /* Dropping a chip back on the cell it came from is not a mistake to flag —
     it is a cancelled thought, the same as closing a dialog with Cancel. A
     toast here would scold the user for changing their mind mid-gesture. */
  if (!toIso || toIso === fromIso) return false

  if (entry.kind === 'puck') {
    /* movePlanPuck carries its own canEditSched() gate; asking again here
       would just be a second copy of the same check that could one day
       disagree with the first. Read what it decided instead. There is ONE
       kind of section since D684 (9 Oct 26) — a note, with words, people or
       both — so the toast, the move's one visible word, says "Note". */
    /* a note holding a DELETED man does not move to a day on or after his delete (D299; state/plan.ts planMoveBlock) —
       refused whole, saying who and what to do; before that day it moves as any note. The note is the Inputs calendar's
       own squadron's (ui/owncal.ts — the reshape plan §3.2 A-ii), read and written there. */
    const gone = canEditOwn() ? readCal(() => planMoveBlock(entry.pid, toIso)) : null
    if (gone) {
      const p: any = (PEOPLE as any)[gone], d = String(p.deletedFrom || ''), MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      HOOKS.toast(`Not moved: ${p.cs} was deleted from ${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]} — take him off the note first`, 'warn')
      return false
    }
    let did = false
    writeCal(() => { did = movePlanPuck(entry.pid, toIso) })
    if (did) HOOKS.toast('Note moved', 'ok')
    else if (!canEditOwn()) HOOKS.toast('Only a scheduler can move planning sections', 'warn')
    return did
  }

  const r = INPUTS.find((x: any) => x.iid === entry.iid)
  if (!r) return false // the row was deleted mid-gesture — nothing to say, nothing to move

  /* Page-rights parity with every other write on the Inputs page: a member
     may move their OWN input (the same reach they already have to edit its
     times), a scheduler may move anyone's — and, since the group input (D655),
     a member a duty or commitment he FILED for another man: the one rule,
     perms.ts mayEditInput, which takes the record. */
  /* A SHARED INPUT MOVES AS ONE THING (D655; the plan §3.13) — and since the one-rule build it IS one thing (owner D756,
     11 Oct 26: one record with the list of its people; the plan 2026-10-11-one-rule-plan.md §4.5): the bar is the
     record's, the move is the record's, for whoever may change it for everyone (its filer, everyone named in it — D4760 — an
     admin: perms.ts), and it moves for all: one input has one time (D735). "Several people" is how many are IN it. */
  const whole = idsOf(r).length > 1
  if (!mayEditInput(r)) {
    /* a shared input's refusal is one body with every other door's (ui/inputedit.tsx sharedRefusal) */
    /* one man's input: F3's line (his D2944 — "Only a scheduler can move someone else's input" was untrue, its filer may) */
    /* …and one filed for ALL AVAIL / ALL alone is nobody's own: the shared sentence, naming its filer (Astra's scenario
       design for the FULL check, 29 Nov 26 — "several people" alone sent it to the one-man line, "Only ALL AVAIL …") */
    HOOKS.toast(whole || isPlaceholderInput(r) ? sharedRefusal(r, 'move') : oneManRefusal(r, 'change this'), 'warn')
    return false
  }

  /* THE DELTA MATH — the whole point of using `fromIso` rather than the
     record's own start. Computing "how many days did the drag travel" and
     applying that SAME delta to both start and end SLIDES the span by the
     drag distance; snapping the start to the drop cell instead would
     re-anchor a span grabbed by its middle onto a different length of days
     before the drop point than it had before — a silent reshaping, not a
     move. This is exactly the behaviour a drag on Google Calendar has, which
     is what the owner asked to match. */
  const parts = (s: string) => s.split('-').map(Number)
  const [fy, fm, fd] = parts(fromIso), [ty, tm, td] = parts(toIso)
  const days = (Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000

  /* THE INPUT AS IT STANDS, MOVED: made afresh of the record it is handed each time. A move waiting on its OIL answer (below) kept
     the draft of the drop, so hours, a kind or words changed behind the question were no other question to its gate, and its
     save wrote the old ones back with the answer (23 Dec 26, the fifth read; D762, D783) */
  const moved = (x: any) => {
    const n = draftOf(x)
    n.start = shiftIso(n.start, days)
    /* an absent end stays absent by construction — there is no separate branch
       that could forget to check it, so the span's length (including "no end
       at all") can never drift across a move */
    if (n.end) n.end = shiftIso(n.end, days)
    return n
  }
  /* …and as it is at the drop, for what is asked and said there: the who-rule, the medical question, the waiting question's lead */
  const d = moved(r)

  /* THE WHO-RULE'S REFUSAL IS SAID HERE, BEFORE ANYTHING IS TRIED (the walk of 21 Nov 26, W1-01: Ranger's 14–17 Jul leave,
     which runs across his move, dragged by Hunter snapped back with no word). The input's own window asks the same
     question at its Save (ui/InputWindow.tsx) and says it in his approved sentence for leave across a move (D2240, D2241
     — ui/inputedit.tsx whoDoorRefusal, "Blocked: Ranger is 149's from Thu 16 Jul. …"); this door went on to the commit,
     whose refusal by the gate could go unsaid (the OIL question's tried-and-thrown-away save hears no words). The same
     sentence, in the same look, and nothing moved. */
  { const why = whoDoorRefusal(r, draftImage(r, d, idsOf(r)))
    if (why) { HOOKS.toast(why, 'blocked'); return false } }

  /* A MEDICAL MOVE IS ASKED ABOUT FIRST (the absence-record re-test, AB4, 26 Sep 26 — Fable F4 and Astra A). Onto a
     different-type medical, or an upchit anywhere, the edit window puts the question to the filer before anything is
     written (owner, 27 Aug 26 — "never resolved silently … NO default"); this door went straight to the commit, whose
     trim plan resolved it with its safety default. Now the move waits on the same sheet (ui/MedMoveConfirm.tsx) and
     nothing lands until it is answered. Returns false: nothing moved YET, so the drag runs no success feedback. */
  const ask = medAskFor(r, d)
  if (ask === 'refused') return false
  if (ask) { setMedMove({ iid: r.iid, draft: d, ask, via: 'drag', said: 'Moved to ' + fmtDay(d.start) }); notify(); return false }

  /* the one writer for an input of several — its people as they are, so only what it SAYS changes; one person's goes
     through the body every single input's fields are saved by, as it always did */
  /* commitInputEdit already toasts every refusal it can produce (a SANS
     clash, a backwards range, a row deleted underneath the edit) — adding a
     second toast on failure here would double up on the same news. Only the
     success case needs one, because "moved to <date>" is wording specific to
     a drag, which commitInputEdit has no way to know it was. */
  /* THE THIRD DOOR (Codex rank 5, 22 Sep 26): a date-only move KEEPS the old answers by design — an entry for a day the
     row no longer covers is inert — but the day it lands on was never answered for. Until [OIL-ASK-NOTIFY] the move was
     made and the question FOLLOWED it, so a Cancel left the input moved and unanswered. Now THE QUESTION IS PUT FIRST
     (owner D780 — "holds at every door"; D783: not made until the question is answered — ui/inputedit.tsx oilFirst):
     a move onto a day that asks it waits, is made WITH its answer, and unanswered is not made — "Not moved — OIL not
     answered". The same order the input's own window keeps when its dates are changed there. */
  /* (what the record WAS, kept as plain values: the tried save changes this very object before it is thrown away) */
  const people = idsOf(r).map(String).join(','), date0 = r.date, end0 = r.endDate || '', label = inpLabel(r)
  return oilFirst({
    kind: 'move', lead: `Moving ${label} to ${fmtDay(d.start)}`, iid: String(r.iid),
    same: x => idsOf(x).map(String).join(',') === people && x.date === date0 && (x.endDate || '') === end0,
    make: (x, oil) => {
      /* (`moved`: the whole entry dragged to other dates is refused a day it cannot stand on, never cut — D2388) */
      const n = moved(x)
      const ok = whole ? commitInput(x, n, idsOf(x), { moved: true, ...(oil ? { oil } : {}) }) : commitInputEdit(x, n, undefined, undefined, { moved: true, ...(oil ? { oil } : {}) })
      if (ok) HOOKS.toast('Moved to ' + fmtDay(d.start), 'ok')
      return !!ok
    },
    gate: x => staysRejected(x, moved(x), idsOf(x).map(String)) ? { kind: 'none' } : oilGate(whole ? moved(x) : { ...moved(x), person: idsOf(x)[0] }, x, idsOf(x).map(String)),   // a drag moves its dates, never who is in it
    /* an input of several: the waiting question is headed for everyone its one answer is written for (D762 —
       [OIL-ASK-HEAD-SEVERAL]), "Ace +2", as its row's door heads it; one man's keeps the gate's own */
    ...(whole ? { who: (x: any) => inputWho(x) } : {}),
    places: [`sel:#inpCal [data-iid="${String(r.iid)}"]`],
    again: () => commitChipMove(entry, fromIso, toIso),
  })
}

/* ===========================================================================
   THE GESTURE MACHINE.
   =========================================================================== */

type Entry = { kind: 'input' | 'puck', iid?: string, pid?: string, el: HTMLElement, fromIso: string,
  /** the chip sat INSIDE one date (a planning note of the first calendar's cell); a bar lies across dates */
  inDay: boolean }

/* The address the calendar draws this entry at, for the landing flash: a
   planning section by its own id, an input by its input id (InputsCal renders
   them as `[data-pid]` / `[data-iid]` chips inside a `[data-icday]` cell). */
const chipSel = (e: Entry) => e.kind === 'puck' ? `[data-pid="${e.pid}"]` : `[data-iid="${e.iid}"]`

/* Attaches to `root` (the calendar overlay), not `document` — the calendar
   owns this gesture the way the board owns drag.ts's, and a component-scoped
   listener is what lets several calendars mount and unmount in the same
   session (tests included) without leaking state into one another. Returns
   the detach fn for React's effect cleanup. */
export function initCalDrag(root: HTMLElement, opts: {
  onTap: (entry: any) => void
  /** a finger's release after a sideways swipe that began ON a chip — its whole travel from the press, for the
   *  calendar to read as it reads a swipe over empty space (the re-walk's NEW-1, 26 Sep 26) */
  onSwipe?: (dx: number, dy: number) => void
  /** a lifted chip held at the month's side turns the month that way (owner D897, D898 — ui/edgescroll.ts edgeTurn),
   *  so an input can be carried into the next month or the last; absent, the side does nothing */
  onTurn?: (dir: 1 | -1) => void
}): () => void {
  let st: {
    entry: Entry, pointerId: number, mouse: boolean,
    x0: number, y0: number, armed: boolean,
    /** where the finger LANDED — the wobble rule re-centres x0 / y0, so travel is read from here */
    ox: number, oy: number,
    /** travelled past GIVEUP from where it landed: a pan or a swipe, never a pick-up or a tap */
    gaveUp: boolean,
    ghost: HTMLElement | null, over: HTMLElement | null, timer: any,
    /** the reader may not move this chip — it never lifts, a tap still opens it (W1-F3) */
    fixed: boolean,
    /** the month's side turn while lifted, and where the pointer last was (the turn re-reads the date under it) */
    turn: ReturnType<typeof edgeTurn> | null, settle: any, lx: number, ly: number,
    /** the landed-on chip's own ears for this press (caldays.ts heldOn — Safari, after the month turned it away) */
    off: () => void,
    /** the press that holds it, and the end of its waiting to be put back (ui/holds.ts; his D4981) */
    hold: Hold | null, done: () => void,
  } | null = null

  /** the chip the press landed on — Safari's cancel for it, once a turn has drawn it away, is set aside (caldays.ts strayCancel) */
  let landed: Element | null = null

  function moveGhost(x: number, y: number) {
    if (!st || !st.ghost) return
    st.ghost.style.left = x + 'px'
    st.ghost.style.top = y + 'px'
    const t = dayEl(root, dayAtPoint(root, x, y))
    if (t !== st.over) {
      if (st.over) st.over.classList.remove('ic-over')
      if (t) t.classList.add('ic-over')
      st.over = t
    }
  }

  function arm() {
    if (!st || st.armed || st.fixed) return
    st.armed = true
    letGo = escHeld(clearGesture, st.hold)
    const r = st.entry.el.getBoundingClientRect()
    const g = st.entry.el.cloneNode(true) as HTMLElement
    /* the app's ONE picked-up look (owner, 6 Sep 26 — src/ui/lift.ts,
       scheduler.css `.lift`), the same box the board's puck ghosts wear.
       liftOn, not a bare classList.add: the ghost is a COPY of the chip, and a
       chip re-grabbed inside its own 600ms landing flash would otherwise hand
       `lift-land` to a clone that has no timer of its own to end it. */
    g.classList.add('ic-ghost')
    liftOn(g)
    g.removeAttribute('data-icdrag')
    g.style.width = r.width + 'px'
    g.style.height = r.height + 'px'
    document.body.appendChild(g)
    st.ghost = g
    document.body.classList.add('ic-dragging')
    /* best-effort haptic — absent on desktop and on plenty of phones, and
       throwing there must never abort the drag it is decorating */
    try { navigator.vibrate?.(12) } catch (_) { /* no-op */ }
    moveGhost(st.x0, st.y0) // paints the ghost at its start point immediately, and lights any cell already under it
    /* CARRIED TO THE MONTH'S SIDE (owner D897, D898): held there, the month turns and the chip rides on into it; the
       move is by days from the date it was grabbed on, so a date in another month is a move like any other. Once the
       new month has slid in, the date under the still pointer is lit again — the one a release would drop it on. */
    if (opts.onTurn) {
      const s = st
      s.lx = s.x0; s.ly = s.y0
      s.turn = edgeTurn({ el: root, touch: !s.mouse, x: s.x0, y: s.y0, onTurn: dir => {
        if (st !== s) return
        opts.onTurn!(dir)
        clearTimeout(s.settle)
        s.settle = setTimeout(() => { if (st === s) moveGhost(s.lx, s.ly) }, TURN_SETTLE)
      } })
    }
  }

  let letGo = () => {}
  function clearGesture() {
    letGo(); letGo = () => {}
    if (!st) return
    clearTimeout(st.timer)
    clearTimeout(st.settle)
    st.turn?.stop()
    st.off()
    st.done()
    if (st.ghost && st.ghost.parentNode) st.ghost.parentNode.removeChild(st.ghost)
    if (st.over) st.over.classList.remove('ic-over')
    if (st.armed) document.body.classList.remove('ic-dragging')
    st = null
  }

  /* The tap that ends a drag must not also open the chip it was dragging.
     Copied from drag.ts's onPointerUp/dropEat (~352-372) along with the
     lesson that shipped it: a plain {once:true} click listener can outlive
     the drag it belongs to and eat the user's NEXT genuine tap instead (a
     real drag usually ends over a different element than it started on, so
     the browser fires no click at all — the listener just sits there). So it
     is retired on the very next pointerdown too, not only on the click it is
     actually meant to eat, and a timeout backs both up in case neither
     happens. */
  function installClickEater() {
    const eat = (ev: Event) => { ev.stopPropagation(); ev.preventDefault() }
    const off = () => {
      /* the 350ms timer below can outlive the page in a test run (a file that ends inside it): nothing to retire then */
      if (typeof document === 'undefined') return
      document.removeEventListener('click', eat, { capture: true } as any)
      document.removeEventListener('pointerdown', off, { capture: true } as any)
    }
    document.addEventListener('click', eat, { capture: true, once: true })
    document.addEventListener('pointerdown', off, { capture: true, once: true })
    setTimeout(off, 350)
  }

  function onPointerDown(e: PointerEvent) {
    const chip = (e.target as HTMLElement)?.closest?.('[data-icdrag]') as HTMLElement | null
    if (!chip) return // no chip under the finger/cursor — an empty-cell gesture is the calendar's own business, not this machine's
    /* WHICH DATE IT WAS GRABBED ON. A chip that sits inside one date is that date's. A BAR lies across the dates an
       input covers and belongs to none of them (owner D626), so its date is the one UNDER THE POINTER at the press —
       on its first week or on a continuation in a later one — asked of the page (ui/caldays.ts). The move is then by
       the difference between that date and the one it is dropped on: a Monday-to-Friday input grabbed on its
       Wednesday and dropped on a Friday moves two days, its length kept (the plan §3.6). */
    const own = chip.closest('[data-icday]') as HTMLElement | null
    const fromIso = own && root.contains(own) ? own.dataset.icday! : dayAtPoint(root, e.clientX, e.clientY, null)
    if (!fromIso) return
    /* mirrors drag.ts's own guard: a non-primary touch (a second finger
       landing mid-gesture) never starts a NEW gesture of its own */
    if (e.pointerType !== 'mouse' && !e.isPrimary) return
    clearGesture() // belt-and-braces — a stray second pointerdown restarts clean rather than stacking state
    const entry: Entry = {
      kind: chip.dataset.iid ? 'input' : 'puck',
      iid: chip.dataset.iid, pid: chip.dataset.pid,
      el: chip, fromIso, inDay: !!own,
    }
    /* A CHIP THE READER MAY NOT MOVE DOES NOT LIFT (the absence-record re-test, W1-F3, 26 Sep 26): a member could pick
       up another man's chip — the ghost followed him and a day lit — and only the drop said no. The same test the drop
       makes (commitChipMove: a scheduler moves anyone's, a member his own; a planning section is a scheduler's), asked
       at the press, so the gesture is never offered. A tap still opens it. */
    const row = entry.kind === 'input' ? INPUTS.find((x: any) => x.iid === entry.iid) : null
    const fixed = entry.kind === 'puck' ? !canEditOwn() : (!!row && !mayEditInput(row))
    st = {
      entry, pointerId: e.pointerId, mouse: e.pointerType === 'mouse',
      x0: e.clientX, y0: e.clientY, armed: false, ghost: null, over: null, timer: 0, fixed,
      ox: e.clientX, oy: e.clientY, gaveUp: false,
      turn: null, settle: 0, lx: e.clientX, ly: e.clientY, off: () => {},
      hold: holdOf(e), done: () => {},
    }
    /* from the press, not from the lift: one only waiting to move would be picked up by a free mouse after a switch */
    st.done = carried(st.hold, clearGesture)
    st.off = heldOn(e.target, { move: onPointerMove, up: onPointerUp, cancel: onPointerCancel, touchmove: onTouchMove }, e.pointerType === 'mouse' ? undefined : e.pointerId)
    landed = e.target as Element
    if (!st.mouse) st.timer = setTimeout(arm, HOLD)
    // mouse arms purely off movement, in onPointerMove below — no hold timer at all
  }

  const onPointerMove = once((e: PointerEvent) => {
    if (!st || e.pointerId !== st.pointerId) return
    if (!st.armed) {
      const dx = Math.abs(e.clientX - st.x0), dy = Math.abs(e.clientY - st.y0)
      if (st.mouse) {
        /* A BAR THAT DOES NOT LIFT KEEPS WHERE IT WAS PRESSED (found by the bar-move tests, 8 Oct 26): a member who
           dragged another man's bar and let go had the travel re-centred under him at every move, so the release
           read as a TAP where it ended and opened the input he had only tried to move. Its travel is read from the
           press, and a drag of it is nothing at all. */
        if (st.fixed) return
        if (dx > MOUSE_SLOP || dy > MOUSE_SLOP) { st.x0 = e.clientX; st.y0 = e.clientY; arm() }
        return
      }
      /* touch/pen wobble rule, copied from drag.ts's onPointerMove
         (~326-338): a finger settling onto a small chip routinely drifts a
         few pixels inside the hold window. That used to cancel the whole
         gesture outright; now a small drift just restarts the hold clock
         from wherever the finger actually is, and only a movement big
         enough to read as a deliberate pan gives up and lets the page
         scroll under it. */
      /* GIVEUP is read from where the finger LANDED, not from the last re-centre (the re-walk's NEW-1): re-centring
         on every small move meant a steady sideways swipe never travelled "far", and its lift read as a tap — the
         chip's edit opened instead of the month paging. Past it the hold is off for good, but the gesture is kept
         so its release can be read as a swipe. (A vertical pan is the browser's — pan-y — and cancels the pointer.) */
      if (st.gaveUp) return
      if (Math.abs(e.clientX - st.ox) > GIVEUP || Math.abs(e.clientY - st.oy) > GIVEUP) {
        clearTimeout(st.timer); st.gaveUp = true; return
      }
      if (dx > SLOP || dy > SLOP) {
        st.x0 = e.clientX; st.y0 = e.clientY
        clearTimeout(st.timer); st.timer = setTimeout(arm, HOLD)
      }
      return
    }
    st.lx = e.clientX; st.ly = e.clientY
    st.turn?.point(e.clientX, e.clientY)
    moveGhost(e.clientX, e.clientY)
  })

  /* A MOUSE THAT LEAVES THE MONTH while a chip is lifted is no longer at its side: this machine hears the pointer only
     over the month, so the turn is told it is gone — or a mouse let go out there would leave the month turning on its
     own. Back over the month, the next move tells it where it is again. */
  function onPointerLeave(e: PointerEvent) {
    if (!st || e.pointerId !== st.pointerId || !st.mouse) return
    st.turn?.point(NaN, NaN)
  }

  /* while armed the page must not scroll/pan under the finger — attached
     non-passive for the same reason drag.ts's own touchmove listener is
     (drag.ts's initDrag: `{ passive: false }`); a passive listener cannot
     preventDefault at all, and without this the browser starts scrolling
     the calendar out from under a held chip. */
  function onTouchMove(e: TouchEvent) { if (st && st.armed) e.preventDefault() }

  /* ESCAPE WHILE A BAR IS CARRIED PUTS IT BACK (owner D1581, 3 Nov 26): Escape cancelled nothing — the copy followed the
     pointer on, and letting go moved the input (Grit's ATT C, 13–17 Jul became 14–18 Jul). Now it ends the carry where it
     is: the copy goes, nothing moves, whatever is done after — the release that follows finds no gesture. Carried, it is the
     newest thing there is (ui/sheetfocus.ts escHeld), so the window the month sits in is not closed by the same key; and the
     release still to come does not open the bar: its click is refused there. */

  const onPointerUp = once((e: PointerEvent) => {
    if (!st || e.pointerId !== st.pointerId) return
    const { entry, armed, x0, y0, ox, oy, gaveUp } = st
    const x = e.clientX, y = e.clientY
    const to = armed ? (dayAtPoint(root, x, y) || '') : ''
    clearGesture()
    if (armed) {
      /* WHERE IT LANDED (owner, 6 Sep 26 — "once I drop the item, it should
         flash to show where the new item ended up"). A real move rewrites the
         whole month, so its flash is deferred: the chip's address IN THE DAY IT
         LANDED IN is marked here and InputsCal's own paintLand() pass lights it
         in the commit that rebuilt the grid (src/ui/lift.ts). A drop back on the
         day it came from is still a landing — commitChipMove writes nothing, so
         nothing re-renders and nothing could wipe the class, and the chip
         flashes where it stands (the seated-puck precedent, InputsCal). A
         REFUSED move (someone else's input, no rights) has said its own piece in
         a toast and the chip never left, so it shows nothing; nor does a cancel
         or a release over no day at all. */
      /* a chip inside a date is found in the date it landed in. A BAR is inside no date, so it is found by its own id
         — AS A BAR: the Inputs List stays in the page, hidden, under the calendar, and its row carries the same id (the
         first real-mouse move flashed that hidden row instead). A planning note is found in a date's head. */
      const landing = entry.inDay ? `[data-icday="${to}"] ${chipSel(entry)}` : entry.kind === 'puck' ? `[data-ichead="${to}"] ${chipSel(entry)}` : `.ib-bar${chipSel(entry)}`
      if (to && commitChipMove(entry, entry.fromIso, to)) markLand(landing)
      /* the move WAITS on its OIL question ([OIL-ASK-NOTIFY]): nothing moved; its landing flash runs when the answer
         comes and the move is made (ui/oilwait.ts) */
      else if (to && to !== entry.fromIso && OILWAIT) oilWaitThen(() => null, () => markLand(landing))
      else if (to && to === entry.fromIso) landOn(entry.el)
      installClickEater() // a real drag happened — its own release click must not fall through to the chip
    } else if (gaveUp) {
      opts.onSwipe?.(x - ox, y - oy)   // the calendar decides, by the same rule as a swipe over empty space
    } else {
      const dx = Math.abs(x - x0), dy = Math.abs(y - y0)
      if (dx <= SLOP && dy <= SLOP) {
        /* A FINGER'S TAP ALSO SENDS A CLICK, after the lift (the absence-record re-test, W1-F2, 26 Sep 26): the edit
           this tap opens was up by then, and the click landed on its dim backdrop and shut it — a flicker and nothing
           for a chip lying outside the window's box. Eaten like the drag's own release click; a mouse has no second
           click to eat, and its next real one must land. */
        if (e.pointerType !== 'mouse') installClickEater()
        opts.onTap(entry) // never armed, barely moved — a tap, routed to the calendar's own edit
      }
    }
  })

  const onPointerCancel = once((e: PointerEvent) => {
    if (!st || e.pointerId !== st.pointerId) return
    if (strayCancel(e, landed, st.mouse)) return
    clearGesture() // no commit — a cancelled gesture (an OS interruption, an unexpected second touch) leaves the model untouched
  })

  root.addEventListener('pointerdown', onPointerDown, { passive: true })
  root.addEventListener('pointermove', onPointerMove, { passive: true })
  root.addEventListener('touchmove', onTouchMove, { passive: false })
  root.addEventListener('pointerup', onPointerUp, { passive: true })
  root.addEventListener('pointercancel', onPointerCancel, { passive: true })
  root.addEventListener('pointerleave', onPointerLeave, { passive: true })
  /* A MOUSE LET GO OFF THE MONTH (the night's code read, F4): a mouse has no capture, so a release over the month's head or
     anywhere off it reached nothing here — the chip stayed lifted under a free mouse, and the side turned the month by
     itself. The window hears the release too; `once` takes it one time. Off the month it moves nothing. */
  window.addEventListener('pointerup', onPointerUp, { passive: true })
  return () => {
    clearGesture()
    root.removeEventListener('pointerdown', onPointerDown)
    root.removeEventListener('pointermove', onPointerMove)
    root.removeEventListener('touchmove', onTouchMove)
    root.removeEventListener('pointerup', onPointerUp)
    root.removeEventListener('pointercancel', onPointerCancel)
    root.removeEventListener('pointerleave', onPointerLeave)
    window.removeEventListener('pointerup', onPointerUp)
  }
}
