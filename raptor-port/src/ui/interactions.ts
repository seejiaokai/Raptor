/* The delegated click routing — the reference's two document-level click
   handlers (puck select / arm, day-warning strips, warning items, clear,
   blank-space clear), with the state halves in src/state/view.ts and the
   repaint replaced by the store's notify() (the week re-renders and the
   highlight pass re-runs from ViewWeek's effect). */
import { slotVal, acceptInput, unacceptInput, txtSet, acceptedDay, TIME_TXT, noteChange } from '../engine/slots'
import { CmdRefused } from '../command'
import { rowElsewhere, isoDayWords } from '../engine/weekstash'
import { standsOn } from '../engine/overlay'
import { isOD, INPUTS, DATES, inpId, inpLabel, defaultAllday, isLateInput, idsOf, leadOf, inputCoversDate, listedPersonal, facesOf } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { PEOPLE, isSpecial, whoId, sansOn } from '../engine/people'
import { hideDetail, hideKey, hideNote } from '../engine/warnhide'
import { dayApproved, dayDelta, signClear, markEdit, markInTimes, dayCurVer, dayDiscardCount, verLabel, protectedWeek, alColor, nextSeq, daySnapOf, rowsLeftOut, unpublishBackTo } from '../engine/publish'
import { verSeq } from '../engine/verid'
import { posKey } from '../engine/rowids'
import { closePendList } from './pendlist'
import { openChanges, doorTab } from './changesopen'
import { weekDates } from '../engine/editlog'
import { dayDrafts, loadVersionToWorkingCopy, LOADLEFT, loadMovedNow, ROWSLEFT, rowsLeftSentences, inputsLeftSaid, reconcileIssuedMarks } from '../engine/drafts'
import { HOOKS } from '../engine/hooks'
import { canEditSched } from '../state/auth'
import * as view from '../state/view'
import { notify, loadWeek, commitSetDayApproved, commitPublishALDay, writeInputsAs, setPage } from '../state/store'
import { schedWrite, schedWriteValue, SCHED_TYPES, commitUnpublish } from '../state/sched-commit'
import { refuseForTime } from '../state/timeguard'
import { gapBoxesIn } from './timegap-paint'
import { oilCreditBidAgainst, createOilPeriodFor, createOilPeriodProblem, showPeriodOf, showWarGrid } from '../leavewar/sync'
import { askWarSwitch } from '../leavewar/ui/sheetask'
import { scrollToWarnFocus, queueHold, warnWeekId, bringIntoView, bringDayIntoView } from './highlights'
import { landChange } from './changeland'
import { STORE_CFG, addStore, delStore, renameStore, moveStore, storesSave, storesText } from '../engine'
import { storesValue } from '../engine/restore'
import { logAction } from '../engine/editlog'
import { esc } from '../state/view'
import { setDayPop, setAirKey, airWaves, setDrawer, setInpEdit } from './pops'
import { noteWhileTyping } from './textedit'
import { typedIn } from './dayswap'
import { menuEscape, menuKeys, menuFirst } from './sheetfocus'
import { oilPutBackWatch, oilNeedSaid } from './oilputback'
import { iuParts } from '../engine/keys'
import { rowInputOf } from '../engine/rowinput'
import { howMany, reassignInput, rosterOptions, firstPersonalType, firstUnavailType, firstSansType, unfmt, commitInputEdit, draftOf, dryRun, oilGate, saveBatchX, inputWho, markMoved, protectedInput } from './inputedit'
import { oilWaitThen, holdForOil } from './oilwait'
import { openAvailWinFrom } from './availopen'
import { withDaySnap, lateMates } from './html'
import { openScheduler, openSchedulerByKeys, toggleSbwarn, boardTab, dayTplMenu, planMenu, switchDraft, noteOilPlan, takeOilPlan, SBWOPEN } from './board'
import { findInputCell, hideHistBub, pinHistBubAt, findHistCell, findSeatRow, isSeatKey, onlyOn } from './histbubble'
import { readOnlyDay, rowOfUndrawn } from './viewland'
import { pickRosDay, hsSync } from './pan'
import { isStandalone, saTyped, saFlies, CURWEEK } from '../engine/waves'
import { dayIso } from '../engine/verid'
import { UNIT } from '../engine/unitview'
import { WARN } from '../engine/validate'
import { hm24,parseHM } from '../engine/time'
import { parseReportingLines,resolveReporting,intimeFold,callsignsOf,REPORTING_LABEL } from '../engine/reporting'
import { VCONF } from '../engine/rules'
import { shiftWeek } from './weeknav'
import { penSvg } from './pen'
/* the box the count line's last tap went to ([END-TIME-GUARD], D2854 — routeClick) */
let TG_NEXT: { di: number; key: string } | null = null

/* Focus a warning clicked from somewhere that is NOT an already-open day box —
   the board's issue list, or a chip on a puck. Both have to open the box
   themselves: html.ts renders the "✕ Clear focus" button only inside an open
   box, so a focus set with DWOPEN empty would leave the user glowing pucks and
   no way to clear them short of hunting for blank space. This mirrors the
   day-detail panel's [data-adv] branch, which had the same problem to solve. */
function jumpToWarn(di: number, ix: number) {
  const g = view.displayedByDay(di), w = g && g.warns && g.warns[ix]
  if (!w) return                       // a stale index — validate() rebuilds WARN wholesale
  view.DWOPEN.clear(); view.DWOPEN.add(di)
  /* code/prevDi/leaveBy ride along exactly as focusWarn sets them — the
     previous-day trace must not depend on WHICH surface opened the warning */
  view.setWarnFocus({ di, ix, ids: (w.who || []).slice(), sev: w.sev, key: w.key, code: w.code, prevDi: w.prevDi, leaveBy: w.leaveBy })
  view.clearOtherHL()
  notify(); setTimeout(scrollToWarnFocus, 0)
}

/* TAKE ME TO THIS WARNING'S LINE ([WARN-HIDE-KEPT], the walk's finding, 1 Oct 26) — the To go out tab's "Warning · …
   flagged → hidden" (D99: a tap takes the view to the change). The change is the LINE, so the view lands on the line:
   the day's list opened (the board's fold too, on a phone), the line focused — its crew lit, as a tap on the line
   lights them — brought on screen and marked for a moment in the amendment's colour, like every other change the
   window takes the schedule to. It does NOT go on to the man's puck as a tap on the line itself does (jumpToWarn):
   that pan carried the struck line off the screen (the re-walk, 1 Oct 26). Found by the warning's own key, so a list
   that has re-sorted since still lands on it. The same first steps as jumpToChange: the board turned to the day, a look
   at an older version left, View-only Sched's published day turned to its working draft (the pending change lives
   there — the issued face still shows it as it went out). A warning the day no longer raises says so. */
function jumpToWarnLine(k: string, di: any) {
  if (di == null) return
  closePendList()
  hideHistBub()
  const onBoard = view.SBDAY != null
  if (onBoard && view.SBDAY !== +di) boardTab(+di)
  if (!onBoard && view.DPREV.has(+di)) view.setDayPreview(+di, null)
  if (!onBoard && view.CURPAGE === 'viewsched' && dayApproved(+di) && !view.VWORK.has(+di)) {
    view.toggleViewWork(+di, true)
    HOOKS.toast('Showing the working draft — the change is on it', 'ok')
  }
  const g = view.displayedByDay(+di)
  const ix = ((g && g.warns) || []).findIndex((w: any) => view.warnMuteKey(w) === k)
  if (ix < 0) { HOOKS.toast('That warning is no longer raised on this day', 'warn'); notify(); return }
  const w = g.warns[ix]
  view.DWOPEN.clear(); view.DWOPEN.add(+di)
  if (onBoard && HOOKS.isPhone() && !SBWOPEN) toggleSbwarn()
  view.setWarnFocus({ di: +di, ix, ids: (w.who || []).slice(), sev: w.sev, key: w.key, code: w.code, prevDi: w.prevDi, leaveBy: w.leaveBy })
  view.clearOtherHL()
  notify()
  setTimeout(() => {
    const root: any = onBoard ? document.querySelector('#schedBoard .sb-warn') : document.querySelector(`#${warnWeekId()} .day[data-day="${+di}"]`)
    const row = root && root.querySelector(onBoard ? `.wln[data-wdi="${+di}"][data-wix="${ix}"]` : `.witem[data-wdi="${+di}"][data-wix="${ix}"]`) as HTMLElement | null
    if (!row) return
    /* on a phone on its side the board itself scrolls as one page (owner D1780), and the browser's own centring scrolled
       it too, trying to centre a line of the pinned crew column (the fresh code read of 8 Nov 26): there only the
       warnings list's own box is scrolled to the line; everywhere else the browser's centring stands as before */
    const board = onBoard ? document.getElementById('schedBoard') : null
    if (board && root && /^(auto|scroll|overlay)$/.test(getComputedStyle(board).overflowY)) {
      const r = row.getBoundingClientRect(), b = root.getBoundingClientRect()
      root.scrollTo({ top: root.scrollTop + (r.top - b.top) - (b.height - r.height) / 2, behavior: 'smooth' })
    } else landChange(row, onBoard ? null : document.getElementById(warnWeekId()), () => flashChange(row, di))
    flashChange(row, di)
  }, 0)
}

/* As for Undo (boardland.ts), measure the visible part of the actual list under its bar. The board scrolls
   its column, the phone's list or the whole board vertically, depending on layout. */
function showPlanControl(to: HTMLElement, surface: Element, di: number) {
  const board = surface.id === 'schedBoard'
  let sc = document.scrollingElement
  if (board) {
    sc = to.parentElement
    while (sc && sc !== surface && !/^(auto|scroll|overlay)$/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement
  }
  if (!sc) return
  const bar = board ? surface.querySelector('.sb-top') : document.querySelector('.topbar')
  const list = board ? sc.getBoundingClientRect() : null
  const top = Math.max(list?.top ?? 0, bar?.getBoundingClientRect().bottom ?? 0)
  // [LOOK-CLOSE-377-LEADS] (a): the week's fixed scroll bar can cover the focused control and its ring.
  const footBar = board ? null : document.querySelector('.hscroll.on')?.getBoundingClientRect()
  const bottom = footBar?.height ? footBar.top : Math.min(list?.bottom ?? innerHeight, innerHeight)
  const r = to.getBoundingClientRect()
  const zoom = sc.currentCSSZoom || 1
  const ring = 4 * (to.currentCSSZoom || 1)  // 2px outline, 2px offset (D1646, D3990)
  if (r.top - ring < top) sc.scrollTop += Math.floor((r.top - ring - top) / zoom)
  else if (r.bottom + ring > bottom) sc.scrollTop += Math.ceil((r.bottom + ring - bottom) / zoom)

  const box = surface.getBoundingClientRect()
  const left = Math.max(0, box.left), right = Math.min(innerWidth, box.right)
  const move = Math.min(0, r.left - ring - left) || Math.max(0, r.right + ring - right)
  if (!board) {
    // Check the ring after the vertical scroll. The arrows and folded CREW tab cover only part of each edge.
    const live = to.getBoundingClientRect()
    const covered = [...document.querySelectorAll('.week-nav, .ros-collapsed .ros-rail')].some(el => {
      const edge = el.getBoundingClientRect()
      return live.left - ring < edge.right && live.right + ring > edge.left
        && live.top - ring < edge.bottom && live.bottom + ring > edge.top
    })
    // D2295: land the whole day even if its front was already in view.
    if (move || covered) bringDayIntoView(di, { force: true })
    return
  }
  // On a phone the board's day can be zoomed inside its box. Move only enough to clear the ring.
  if (move) {
    const pixels = move / (surface.currentCSSZoom || 1)
    surface.scrollBy({ left: pixels < 0 ? Math.floor(pixels) : Math.ceil(pixels), behavior: 'instant' })
  }
}

/* Arming Load puts the keys on Keep editing, the safe answer, which returns them to Load (design guide §2).
   Closing the look or its OIL list, or refusing a switch or load, returns them to the day's plans selector
   unless something else took focus. The board redraws after the week behind it, so wait on the surface pressed. */
function keysAfterBanner(surface: Element | null, di: number, { button, refused, fromOilList }: {
  button?: 'restore' | 'restcancel'
  refused?: HTMLElement
  fromOilList?: boolean
} = {}) {
  if (!surface) return
  // A redraw drops a missing plan or version. Closing the list leaves whichever selector is already there.
  const preview = refused && view.DPREV.get(di)
  const face = fromOilList ? '' : preview && daySnapOf(di, preview) ? '.pv' : ':not(.pv)'
  const sel = button ? `.dprev-bar [data-${button}="${di}"]` : `[data-planmenu="${di}"]${face}`
  const nav = view.navGen()
  let tries = 0
  const look = () => {
    if (view.navGen() !== nav || !surface.isConnected) return
    const to = surface.querySelector<HTMLElement>(sel)
    if (to) {
      if (!button && document.activeElement !== document.body && document.activeElement !== refused) return
      // The board's banner scrolls inside Live Checks. On the week the browser can't see the bars over the day.
      if (button && surface.id === 'schedBoard') { to.focus(); return }
      to.focus({ preventScroll: true })
      if (document.activeElement === to) showPlanControl(to, surface, di)
    } else if (++tries < 5) requestAnimationFrame(look)
  }
  requestAnimationFrame(look)
}

/* Only the list's own close actions come here. Leave keys already on the page behind it alone.
   FloatWin gets first chance to restore its opener before the next frame's body check above. */
export function keysAfterOilList() {
  const back = takeOilPlan()
  const at = document.activeElement
  if (back && (at === document.body || at?.closest('[data-winid="oilday"]'))) keysAfterBanner(back.surface, back.di, { fromOilList: true })
}

/* THE REVERSE OF jumpToWarn (owner, 26 Aug 26 — "click a puck that has any
   flagging … the top right warning column will snap to that puck and show what
   triggered"). Selecting a person re-renders the board checks panel with their
   flagged rows marked `.pksel` (board.ts); a task later, once that markup is on
   screen, scroll the panel to the first of them. scrollIntoView is
   scroller-agnostic, so it moves whichever ancestor scrolls the checks list. */
function scrollBoardWarnToSel() {
  const row = document.querySelector('#sbWarn .wln.pksel') as HTMLElement | null
  if (row && typeof row.scrollIntoView === 'function') row.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}

/* THE CHANGES LIST JUMPS TO THE DETAIL IT NAMES (owner, 11 Aug 26 — "if i
   click on the changes on the list, my view will snap to that specific change
   and show all the history of that specific change on the bubble until i click
   away"). The warning list's jumpToWarn above is the same shape and the same
   three steps, which is why this sits beside it: change what is on screen,
   notify, then act on the repainted DOM one task later.

   The list CLOSES first. On a desktop it is a centred modal over the board, so
   a jump behind it would move something the user cannot see; the owner chose
   this over keeping it open. Structural entries carry no key and no cell, so
   the row is not clickable at all rather than clickable-and-inert.

   `boardTab` before `notify` because the day may not be the open one — a
   change made on Thursday, read from the whole-week list on Monday's board. */
/* ONE "TAKE ME TO THIS CHANGE", LANDING ON THE PAGE YOU ARE ON (owner, D107, 25 Sep 26 — "when i click on
   history on edit schedule and i click on the specific change, it jumps me to schedule board. Shouldnt it keep me
   on edit schedule page and show me the specific area?"). Edit history's rows and the pending list's rows
   (ui/pendlist.ts, D99) both come here, so the two can never land differently.
     · THE BOARD IS OPEN — today's jump, unchanged: the day onto the board, the cell scrolled in, its History
       bubble pinned open.
     · ON THE WEEK (the board is not open) — it NEVER opens the board. The cell is found inside that day on the
       week, the week is stepped sideways to the day if it is off screen (a phone shows one day at a time), the
       cell scrolled in.
   Where it comes to rest, clear of the changes window, is one rule on every page: ui/changeland.ts.
   Either way the cell wears a brief mark in the colour of the AL it will go out as, so the eye finds it.
   `key` may be a list of addresses to try in order — the change's own cell, then its row's head — for a change
   whose own cell a surface does not draw. A change that cannot be shown says why, on screen, rather than doing
   nothing (a tap that does nothing reads as a tap that did not register). */
export function jumpToChange(key: string | string[], di: any) {
  const cands = (Array.isArray(key) ? key : [key]).filter(Boolean).map(String)
  if (!cands.length) return
  /* a warning hidden, or flagged again, on a published day ([WARN-HIDE-KEPT], D471): the change is a LINE of the day's
     list, not a cell — its own route below, the same first steps */
  const wk = cands.find(k => k.startsWith('warnline:'))
  if (wk) { jumpToWarnLine(wk.slice('warnline:'.length), di); return }
  closePendList()
  hideHistBub()
  const onBoard = view.SBDAY != null
  if (onBoard && di != null && view.SBDAY !== +di) boardTab(+di)
  /* a day being looked at as an older version draws no working cells to land on — the change lives on the live
     copy, so go back to it first (Fable F6: the jump said "no longer on this day" about a live detail). ON THE BOARD
     TOO ([HIST-JUMP-EMPTY-SEAT], Astra's scenario read, 10 Oct 26): the board's look is the same record, and left
     standing it had the tap say a seat was empty while the board went on showing the man in it. Only the look is
     left — nothing of the older version is loaded or changed. */
  if (di != null && view.DPREV.has(+di)) view.setDayPreview(+di, null)
  /* a request still waiting under Personal Inputs sits in a panel that is folded by default: open it on that day, so
     the row the line is about is drawn to land on (Fable's final read, F5). Only for an input listed there — never a leave
     or a course under Unavailable — and, for one accepted onto the programme, only on a day its programme row does not
     stand on: a Mon–Tue meeting standing on Monday is a card under Personal Inputs on Tuesday (the final code read, 8 Nov
     26 — Astra 2, the fresh Opus reader F2 (iii) and F4: Tuesday's tap left the panel folded and said "not shown"; a
     leave's opened it for nothing) */
  for (const k of cands) {
    if (!k.startsWith('iu:') || di == null) continue
    const inp: any = INPUTS.find((x: any) => inpId(x) === (iuParts(k) || { iid: '' }).iid)
    if (inp && listedPersonal(inp) && (inp.acc !== 'g' || !standsOn(DAYS[+di], inpId(inp), inp))) view.PIOPEN.add(+di)
  }
  /* …and View-only Sched shows a PUBLISHED day's issued face by default, which draws nothing to land on (it is the
     document, frozen): the change lives on the working copy, so the day turns to its Working draft first and says so
     ([DRAFT-PENDING], Fable P3 — the tap told a member to "open the day on the board", which he has none of) */
  if (!onBoard && di != null && view.CURPAGE === 'viewsched' && dayApproved(+di) && !view.VWORK.has(+di)) {
    view.toggleViewWork(+di, true)
    HOOKS.toast('Showing the working draft — the change is on it', 'ok')
  }
  notify()
  setTimeout(() => {
    const root: any = onBoard
      ? document.querySelector('.sb-boardwrap')
      : document.querySelector(`#${warnWeekId()} .day[data-day="${di}"]`)
    /* VIEW-ONLY SCHED PRINTS NO ADDRESSES ([VIEWONLY-CHANGE-JUMP]): the place is found on a copy of the day that has them,
       by the same steps as on the other two pages, and the landing is that spot of the page (ui/viewland.ts) */
    const ro = root && !onBoard && view.CURPAGE === 'viewsched' ? readOnlyDay(root, +di) : null
    const on: any = ro ? ro.copy : root
    let el: HTMLElement | null = null
    /* THE SEAT IS EMPTY NOW ([HIST-JUMP-EMPTY-SEAT] — the owner's find, 10 Oct 26: "It says the detail is shown on the
       scheduler board. But when I go to the schedule board and click the same thing it says the detail is shown on the
       week"). A row that lists its people draws a seat only while someone is in it, so the place a "moved in / moved
       out" line names is on NEITHER page once he has left. The row still stands, and that is where the tap goes — its
       people box, marked like any other landing — with one short sentence for why no puck is there. No History bubble:
       the box it lands on is not the seat, and a bubble there would tell another detail's story.
       EACH PLACE IN TURN, its own row before the next place: a To go out line lists several (canonical.ts placeJump —
       the place's first cell, its main seat, its row's name), and trying them all as cells first landed an extra man's
       removal on the desk's OWN man, with his History pinned open (Astra's scenario read, 10 Oct 26). */
    let empty = false, onRow = false
    if (on) for (const k of cands) {
      /* the exact cell; else, for an input's line, the line of that INPUT whoever of its people it is addressed by
         (ui/histbubble.ts findInputCell) */
      el = findHistCell(on, k) || findHistCell(on, posKey(k, DAYS) ?? k) || (k.startsWith('iu:') ? findInputCell(on, k) : null) || (ro && rowOfUndrawn(ro.copy, k)); if (el) break
      const pk = posKey(k, DAYS); if (pk == null || !isSeatKey(pk)) continue
      /* "empty" is said only of a seat nobody is in. A man who IS there, on a row this page draws no people on (the
         board's AMT brief and debrief rows), lands on his row all the same, and nothing is said */
      const who = slotVal(pk), vacant = !who
      el = findSeatRow(on, pk, who)
      if (el) { onRow = true; empty = vacant; break }
      empty = empty || vacant
    }
    if (el && ro) el = ro.onPage(el)
    if (!el) {
      /* why it is not here: its row was deleted since (today's words); its seat is empty and this page draws nothing of
         its row to land on (View-only Sched, a row nobody is left on); or this page does not draw that box — and only
         a box the OTHER page is known to draw is sent there (histbubble.ts onlyOn) */
      const gone = cands.every(k => posKey(k, DAYS) == null)
      const other = onBoard ? 'week' : 'board'
      HOOKS.toast(gone ? 'That detail is no longer on this day'
        : empty ? 'That seat is empty now'
        /* an input's own row: it is simply not drawn on this day (Fable F5) */
        : cands.every(k => k.startsWith('iu:')) ? 'That input is not shown on this day'
        /* View-only Sched has no board to send anyone to (a member has none at all) */
        : view.CURPAGE === 'viewsched' || !cands.some(k => onlyOn(posKey(k, DAYS)) === other) ? 'That detail is not shown on this page'
        : onBoard ? 'That detail is shown on the week, not on the board'
        : 'That detail is shown on the scheduler board — open the day there to see it', 'warn')
      return
    }
    if (onRow && empty) HOOKS.toast('That seat is empty now', 'warn')
    /* the bubble is up first, so the smooth scroll's own events re-anchor it
       the whole way in (histbubble's document-level scroll listener) */
    if (onBoard && !onRow) pinHistBubAt(el)
    landChange(el, onBoard ? null : document.getElementById(warnWeekId()), () => flashChange(el, di))
    flashChange(el, di)
  }, 0)
}
/* THE CELLS THAT WOULD CUT THE RING (25 Dec 26): it is drawn just outside the box, and some cells of the week hide what
   passes their edge — a remark's cell is exactly its box, a wave's frame exactly its In-time lines — so a phone's ring
   lost its sides. Those cells let it out while it shows (03-week.css .chgroom); nothing in them moves or changes size.
   Never the day itself, nor a frame that scrolls and has something to scroll: let out, it would jump back to its start. On
   the board too, whose wave cuts its In-time line's left and right the same way (the walk of 26 Dec 26). */
function cutting(el: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [], b = el.getBoundingClientRect(), day = el.closest('.day, .sb-board')
  for (let p = el.parentElement; day && p && p !== day; p = p.parentElement) {
    const s = getComputedStyle(p), q = p.getBoundingClientRect()
    if (s.overflowX === 'visible' && s.overflowY === 'visible') continue
    const near = b.left - q.left < 4 || b.top - q.top < 4 || q.right - b.right < 4 || q.bottom - b.bottom < 4
    const scrolled = /auto|scroll/.test(s.overflowX + s.overflowY) && (p.scrollWidth > p.clientWidth || p.scrollHeight > p.clientHeight)
    if (near && !scrolled) out.push(p)
  }
  return out
}
/* the brief mark (the approved mock-up's "marks it for a moment"): a ring in the colour of the AL the day's
   changes go out as, fading over ~1.4 s, then gone — never left behind as a second meaning on the cell. One at a time: a
   second press ends the first's, whose timer would otherwise cut the second short in the same box or cell */
let endFlash: (() => void) | null = null
function flashChange(el: HTMLElement, di: any) {
  /* on the cell (a seat wraps its puck exactly), never the puck: every puck ring rule carries !important, which
     an animation cannot out-rank, so a mark drawn on the puck would never show */
  const tgt = el
  endFlash?.()
  tgt.style.setProperty('--chgc', alColor(nextSeq(+di)))
  tgt.classList.remove('chgflash'); void tgt.offsetWidth; tgt.classList.add('chgflash')
  const cells = cutting(tgt)
  for (const c of cells) c.classList.add('chgroom')
  const end = () => {
    clearTimeout(timer); endFlash = null
    tgt.classList.remove('chgflash'); tgt.style.removeProperty('--chgc')
    for (const c of cells) c.classList.remove('chgroom')
  }
  const timer = setTimeout(end, 1600)
  endFlash = end
}

/* HOLD THE SCREEN STILL ON SELECTION (owner, 7 Aug 26 — "it should just turn
   blue"). Selecting a man also opens his issue boxes, and a box opens ABOVE
   the schedule inside its day column — so the very puck just clicked leapt
   ~220px down the page, which read as the view panning. The click's only
   visible change should be the lighting: capture where the puck sat, and at
   the end of the render's own highlight pass (queueHold — the same task as
   the day-markup swap, BEFORE the browser paints it, which is what keeps the
   correction invisible) scroll the PAGE
   by however far it moved, so it stays put under the pointer. The swap
   replaces the element itself, so it is re-found by week, day, name and
   position, never by identity. Off the week (board, palettes) nothing above
   the puck changes, the delta is zero and this is a no-op. jsdom reports
   every rect at 0×0, so vitest sees a zero delta by construction — the hold
   is measured where it is real, in e2e/geometry.spec.ts. */
function holdPuckStill(pk: HTMLElement) {
  const week = pk.closest('.week') as HTMLElement | null
  const day = pk.closest('.day[data-day]') as HTMLElement | null
  if (!week || !day) return () => {}
  const id = pk.dataset.person!, di = day.dataset.day!, wk = week.id
  const ix = [...day.querySelectorAll(`.puck[data-person="${id}"]`)].indexOf(pk)
  const top = pk.getBoundingClientRect().top
  return () => {
    const d = document.querySelector(`#${wk} .day[data-day="${di}"]`)
    const again = d && (d.querySelectorAll(`.puck[data-person="${id}"]`)[ix] as HTMLElement)
    if (!again) return
    const delta = again.getBoundingClientRect().top - top
    if (Math.abs(delta) > 1) window.scrollBy(0, delta)
  }
}

/* HOLD THE SCREEN STILL WHEN A BLANK TAP COLLAPSES AN OPEN BOX. A blank-space
   click drops the selection and every expanded day-warning box at once. When a
   box sits ABOVE the viewport — you clicked a warning, the view snapped DOWN to
   the guilty puck, then you tapped blank to dismiss it — collapsing it takes
   its height out of the page above what you are reading, and because the day is
   repainted by an outerHTML swap the browser's own scroll anchoring cannot
   survive the replaced node, so the whole view leaps up to some unrelated part
   of the day (measured: −1103px on a phone, the focused puck flung clean off
   the top). This is the same jump holdPuckStill fixes for selection, and the
   same cure: anchor on a puck the reader is looking at and undo the shift at
   the end of the render's highlight pass (queueHold — the same task as the
   swap, before the browser paints, so the leap is never shown).
   The anchor is picked from the days whose box is actually collapsing (DWOPEN
   at capture time — selection fills it with the person's flagged days too), and
   only among pucks fully on screen: a puck in a day scrolled off to the SIDE
   has a valid vertical top but never moves when THIS day shortens, so anchoring
   it would measure a zero shift and leave the real jump uncorrected — which is
   exactly the bug the phone showed. Nothing on screen from those days (or an
   empty set) yields a no-op, which is every blank tap that moves no layout. */
function holdViewStill(days: any[]) {
  const week = document.getElementById(warnWeekId())
  if (!week) return () => {}
  let anchor: HTMLElement | null = null, bestTop = Infinity
  for (const di of days) {
    const day = week.querySelector(`.day[data-day="${di}"]`)
    if (!day) continue
    day.querySelectorAll('.puck[data-person]').forEach((p: any) => {
      const r = p.getBoundingClientRect()
      const onScreen = r.top >= 0 && r.top < window.innerHeight && r.left < window.innerWidth && r.right > 0
      if (onScreen && r.top < bestTop) { bestTop = r.top; anchor = p }
    })
  }
  return anchor ? holdPuckStill(anchor) : () => {}
}

/* The stores popup — a body-level box anchored to the C button, built the
   way board.ts builds waveMenu: outside the React tree, removing itself on
   any outside click. It lists EVERY store, lit where the jet carries it, so
   the box is self-contained — the board has no inline chips to read.
   Toggling goes through the funnel (markEdit → pending → next AL). The pen
   (✎) switches the SAME box into an editor for the squadron's list itself —
   reorder, rename, add, remove — and that is a settings change, not a
   schedule edit, so nothing in the pen branch ever calls markEdit. */
function openStoresMenu(anchor: HTMLElement, key: string) {
  /* _offClick: see the comment on `off` below — board.ts's waveMenu clears
     '.wavemenu' too (this box carries that class as well, for its look), so
     this clears both classes right back at it: opening "+ Wave" then C used
     to leave the wave chooser on screen underneath the stores box, since
     this used to clear only its own class. Symmetric with waveMenu's own
     clearing, and matching '.stmenu, .wavemenu' catches this box's own
     stale instances exactly once (querySelectorAll never double-reports an
     element that matches both halves of the selector list). */
  document.querySelectorAll('.stmenu, .wavemenu').forEach(x => {
    const off = (x as any)._offClick
    if (off) document.removeEventListener('click', off)
    x.remove()
  })
  const [di, gi, li, ai] = key.split('.')
  const a = DAYS[+di!].waves[+gi!].formations[+li!].aircraft[+ai!]
  /* [ARCH-STACK] follow-up #1 (§3.2b/R2-05): do NOT init a.opts on OPEN — that
     was a live DAYS write outside any command, so the next command would emit a
     bogus days put for a jet nobody edited. Reads below use (a.opts || {}); the
     toggle write inits a.opts inside its own sched.stores command. */
  const box = document.createElement('div')
  box.className = 'stmenu wavemenu'
  /* ANCHOR TO THE SURFACE THE BUTTON WAS ACTUALLY PRESSED ON (regression —
     final review, 8 Aug 26). `#eWeek` and `#schedBoard` both render
     `data-stcfg="<same key>"` for the same jet when the board is open over
     the week — `<Shell/>` (the week) precedes `<SchedBoard/>` in App.tsx,
     so an unscoped `document.querySelector('[data-stcfg="..."]')` in place()
     always finds the WEEK's button, even when the board's was the one
     clicked. Measured on the built app before this fix: board button at
     x=731,y=275, popup opened at x=435,y=594 — the week's button position,
     ~300px away, floating over unrelated board content, wrong from the
     very first paint. Capture the pressed button's own surface root here,
     once, and scope EVERY re-query (initial place() and the re-placement
     after a toggle/rename/pen action) to it, so the board and the week can
     never cross-anchor even though they share the same data-stcfg value. */
  const root: ParentNode = anchor.closest('#schedBoard') || document
  /* The list is the squadron's it was opened for. At midnight of his own move it is taken away (ui/pagemove.ts, which says so
     where a name was half typed), and a browser may say `change` as its box goes: nothing of it reaches the next squadron */
  const unit = UNIT
  let pen = false
  /* set by the rename handler on success — see its comment — and drained
     at the top of the click handler below, never anywhere else. */
  let needPlace = false
  const paint = () => {
    box.innerHTML = `<h5>Stores configuration`
      + `<button class="st-pen${pen ? ' on' : ''}" title="${pen ? 'Done editing the list' : 'Edit the list'}">${penSvg(true)}</button></h5>`
      + (pen
        ? `<div class="st-elist">`
          + STORE_CFG.map(([k, lab], i) =>
            `<div class="st-erow" data-k="${k}">`
            + `<input class="st-lab" value="${esc(lab)}" maxlength="16" aria-label="Name for ${esc(lab)}">`
            + `<button class="st-up" ${i === 0 ? 'disabled' : ''} title="Move up">↑</button>`
            + `<button class="st-dn" ${i === STORE_CFG.length - 1 ? 'disabled' : ''} title="Move down">↓</button>`
            + `<button class="st-del" title="Remove ${esc(lab)} from the list">✕</button></div>`).join('')
          + `</div><div class="st-addrow">`
          + `<input class="st-new" placeholder="e.g. LGB" maxlength="16" aria-label="New store name">`
          + `<button class="st-add">Add</button></div>`
          + `<div class="wm-note">The list is the squadron's, not this jet's — it survives a reload. Removing one keeps every jet that carries it.</div>`
        : `<div class="wm-row">`
          + STORE_CFG.map(([k, lab]) =>
            `<button class="wm${(a.opts || {})[k] ? ' on' : ''}" data-cfg="${k}">${esc(lab)}</button>`).join('')
          + `</div>`)
  }
  /* notify() rebuilds the remarks cell, so the captured `anchor` node may be
     detached AND the live button moves as chips appear or wrap before it in the
     inline-flex row — measure the live one, and leave the box put when there is
     nothing to measure (a detached node, or jsdom, both report 0x0). */
  const place = () => {
    const live = root.querySelector(`[data-stcfg="${key}"]`) as HTMLElement | null
    const r = (live || anchor).getBoundingClientRect()
    if (!r.width && !r.height) return
    /* PINCH-ZOOMED (phone — owner, from the deployed site, 8 Aug 26): the C
       button is small, so on a phone the natural gesture is zoom in, press it,
       and everything below places in LAYOUT-viewport coordinates — the box
       landed in the part of the page the zoom had pushed off screen, and the
       user had to zoom back out to find it. When the pinch is real (scale
       comfortably past 1 — the guard tolerates the sub-pixel scales some
       browsers report unzoomed), centre the box in the VISUAL viewport — the
       slice of page actually on screen — and cap it to fit, so it opens under
       the user's eyes at any zoom. position:fixed anchors to the layout
       viewport, which is why the visual viewport's own offset is added in.
       Ordinary un-zoomed placement below is untouched. */
    const vv = window.visualViewport
    if (vv && vv.scale > 1.05) {
      /* minWidth too: .wavemenu's min-width (250px) outranks any max-width,
         so without zeroing it the cap below is a no-op and the box still
         overflows a visual viewport narrower than that — measured, not
         theorised, on the built bundle at 2.5×. The chips row flex-wraps,
         so a narrow box grows down, and the height cap + scroll catch it. */
      box.style.minWidth = '0'
      box.style.maxWidth = (vv.width - 16) + 'px'
      box.style.maxHeight = (vv.height - 16) + 'px'
      box.style.overflowY = 'auto'
      box.style.left = Math.round(vv.offsetLeft + Math.max(8, (vv.width - box.offsetWidth) / 2)) + 'px'
      box.style.top = Math.round(vv.offsetTop + Math.max(8, (vv.height - box.offsetHeight) / 2)) + 'px'
      return
    }
    /* zoomed out again since: hand the caps back to the stylesheet */
    box.style.minWidth = box.style.maxWidth = box.style.maxHeight = box.style.overflowY = ''
    box.style.left = Math.max(8, Math.min(window.innerWidth - box.offsetWidth - 8, Math.round(r.left))) + 'px'
    box.style.top = Math.min(window.innerHeight - box.offsetHeight - 8, Math.round(r.bottom + 6)) + 'px'
  }
  paint()
  document.body.appendChild(box)
  place()
  setTimeout(place, 0)   // …and once more after the redraw a box saved on the way here brings: it can move the C a little
  box.addEventListener('click', (ev: any) => {
    ev.stopPropagation()
    if (UNIT !== unit) return
    /* this click began AND ended inside the box, and stopPropagation keeps
       it from ever reaching `off` (below) — reset the press-origin note here
       or it would swallow the NEXT outside click for nothing */
    pressIn = false
    /* drain first, unconditionally — see the rename handler's comment for
       why this is the safe place to do it: THIS click has already been
       dispatched and its target already resolved by the time any handler
       runs, so re-anchoring here cannot affect it, only whatever happens
       after. */
    if (needPlace) { needPlace = false; place() }
    const T = ev.target as HTMLElement

    /* opening/closing the pen changes the box's HEIGHT dramatically — six
       chips become six input rows plus an add-row and a note — and nothing
       downstream of this branch calls notify(), so nothing else will ever
       re-run place() for it. Call it directly, right here, rather than
       through queueHold: queueHold only drains off the week's own repaint
       (EditWeek's effect, on a version bump), and this branch causes none. */
    /* THE KEYS STAY ON WHAT THEY PRESSED (owner D1646 — sheetfocus.ts menuKeys): every press here draws the box's
       buttons again (paint), which took the button the keys were on away with it; they go to its new twin */
    const kept = box.contains(document.activeElement) ? document.activeElement as HTMLElement : null
    const keepOn = (sel: string) => { if (kept && !kept.isConnected) (box.querySelector(sel) as HTMLElement | null)?.focus({ preventScroll: true }) }
    if (T.closest('.st-pen')) { pen = !pen; paint(); place(); keepOn('.st-pen'); return }

    if (pen) {
      const row = T.closest('.st-erow') as HTMLElement | null
      const k = row?.dataset.k
      if (k && T.closest('.st-del')) {
        const lab = STORE_CFG.find(([x]) => x === k)?.[1] || k
        delStore(k); storesSave(); paint(); place()
        HOOKS.toast(`${lab} removed from the list. Every jet carrying it keeps it. Add it back and the chips return.`)
        /* queueHold too: if this jet carries the removed store its own
           on-chip vanishes from the remarks cell, shifting the C button
           that place() just anchored to — re-run it once the week repaints. */
        queueHold(place)
        notify()
        return
      }
      if (k && (T.closest('.st-up') || T.closest('.st-dn'))) {
        const i = STORE_CFG.findIndex(([x]) => x === k)
        if (moveStore(i, i + (T.closest('.st-up') ? -1 : 1))) { storesSave(); paint(); keepOn(`.st-erow[data-k="${k}"] ${T.closest('.st-up') ? '.st-up' : '.st-dn'}`); queueHold(place); notify() }
        return
      }
      if (T.closest('.st-add')) {
        const box2 = box.querySelector('.st-new') as HTMLInputElement
        const why = addStore(box2.value)
        if (why) return HOOKS.toast(why)
        storesSave(); paint(); place(); queueHold(place); notify()
        return
      }
      return
    }

    const b = T.closest('[data-cfg]') as HTMLElement | null; if (!b) return
    const key2 = b.dataset.cfg!
    /* [ARCH-STACK] follow-up #1 (row G, R2-02): this loadout toggle mutates DAYS
       and pushes history via markEdit but NEVER calls afterSchedMutate, so it
       escaped the backstop entirely. Route it through a sched.stores command; the
       init lives inside so opening the menu stays a no-op write (§3.2b). paint/
       queueHold/notify stay outside — they repaint, they don't write.
       The load either side of the toggle, so History can say what this jet was
       carrying and what it carries now — one row per jet, matching the single
       amendment mark the `st:` key stands for (stores.ts's storesText) */
    schedWrite(SCHED_TYPES.stores, () => {
      a.opts = a.opts || {}
      const stWas = storesText(a.opts), svWas = storesValue(a.opts)
      a.opts[key2] = !a.opts[key2]
      markEdit(`st:${di}.${gi}.${li}.${ai}`, stWas, storesText(a.opts), { pl: 'stores', pv: [svWas, storesValue(a.opts)] })
      reconcileIssuedMarks()   // a chip put back as it went out keeps no waiting mark (D98; no epilogue follows to do it)
    })
    paint()
    keepOn(`[data-cfg="${key2}"]`)
    /* queueHold, not setTimeout: the week repaints via EditWeek's effect,
       which calls refreshHighlights() once the DOM swap is done — draining
       the held callback right there, in the same task as the swap, exactly
       the ordering holdPuckStill needs for the same reason. A raw timer has
       no guarantee it fires after that effect. */
    queueHold(place)
    notify()
  })

  /* rename commits on change, so a click away inside the box is enough. No
     markEdit here either — see the function comment.

     NEITHER outcome (success or rejected) calls paint(). A <button> takes
     focus on mousedown in Chromium, before mouseup — so typing a rename
     (accepted or not — this handler fires either way) and then clicking
     ✕/↑/Add on the SAME row fires this handler (change fires on blur,
     ahead of the click) synchronously inside that same mousedown. paint()
     replaces the row's whole subtree via innerHTML, detaching the very
     button the mousedown just landed on; the mouseup that follows can't
     complete a click on a node that's no longer there, so it lands on the
     box itself instead, where nothing matches, and the click is silently
     dropped — a scheduler has to click twice. A deferred paint() on a
     timer does not fix it either: the timer drains before mouseup, same
     as a synchronous one. So both outcomes patch just the one row in
     place instead of rebuilding it.

     The SUCCESS path used to also call queueHold(place) here, like every
     other branch in this box — measured, not assumed, that this is wrong
     in exactly the same way. If the jet this popup is CONFIGURING carries
     the store being renamed, its own on-chip's TEXT changes — and .stores
     is display:inline-flex;flex-wrap:wrap, so the C button's x is a
     function of that chip's WIDTH, not the chip count. Roughly 5px per
     character, so up to ~70px at MAX_LABEL (16), possibly wrapping the
     chip row onto another line. This is not a rare case: it is exactly
     the case this popup exists to serve (configuring what THIS jet
     carries), so it is the common case, not the edge one. queueHold(place)
     drains SYNCHRONOUSLY inside this same mousedown — notify() bumps the
     version, EditWeek's effect runs, refreshHighlights drains the held
     place() — all before the pending click's mouseup lands. Measured: 15px
     of drift for a 3-character delta, moving the box out from under the
     pointer and swallowing the click exactly the way paint() did. A
     deferred call is no safer, for the same reason the deferred paint()
     above isn't: checked, a setTimeout(0) queued from inside a mousedown
     handler fires before Playwright's next CDP command (the mouseup)
     arrives — and there is no guarantee a real user's press is any slower.

     So: set needPlace instead, and let the box's own click handler drain
     it at its very top — see the comment there. By the time that runs,
     THIS click (whichever one follows the rename) has already been
     dispatched and its target already resolved; 'click' fires strictly
     after 'mouseup', and the browser decides a click's target before any
     JS sees it, so re-anchoring there cannot unwind the click that is
     currently landing. It only means the box is correctly placed before
     that click's own action runs, and before the next one.

     What makes the gap in between — from the moment a rename commits to
     the moment SOME click into this box drains needPlace — actually SAFE,
     not just cheaper than the alternative: `.st-lab` exists only in pen
     state, and the only way out of pen state is the ✎ button, which calls
     place() itself, draining needPlace on the way in — so a drifted box
     can never be seen in the chip view or at dismissal. Every other pen
     action (✕, ↑/↓, Add) re-places too, on top of draining needPlace
     first. And a rename never changes the box's own HEIGHT, so place()'s
     viewport clamp is never invalidated by it — the box can drift
     sideways but can never end up hanging off-screen for it. */
  box.addEventListener('change', (ev: any) => {
    const inp = (ev.target as HTMLElement).closest('.st-lab') as HTMLInputElement | null
    if (!inp || UNIT !== unit) return
    const row = inp.closest('.st-erow') as HTMLElement
    const k = row.dataset.k!
    const why = renameStore(k, inp.value)
    if (why) {
      const lab = STORE_CFG.find(([x]) => x === k)?.[1] || k
      inp.value = lab
      inp.setAttribute('aria-label', `Name for ${lab}`)
      HOOKS.toast(why)
      return
    }
    storesSave()
    const lab = STORE_CFG.find(([x]) => x === k)?.[1] || inp.value
    inp.value = inp.defaultValue = lab   // the name as saved: only one that differs from it is half typed (pagemove.ts)
    inp.setAttribute('aria-label', `Name for ${lab}`)
    const del = row.querySelector('.st-del') as HTMLElement | null
    if (del) del.setAttribute('title', `Remove ${lab} from the list`)
    needPlace = true
    notify()
  })

  /* The box removes itself on an outside click — the pen included (owner,
     8 Aug 26: it used to stay put while the pen was open, and a scheduler
     who was done editing had no way out but the ✎). What that suspension
     was protecting against is real, though, and keeps its guard: a press
     that STARTS inside the box and ends outside it — selecting a rename
     field's text and overshooting the edge — dispatches its click on the
     common ancestor, outside the box, and must not kill it mid-edit. So
     the box notes every press that begins on it (pointerdown, so touch
     counts too) and `off` swallows exactly that one click; a click whose
     press also began outside still closes the box, pen open or not. An
     in-progress rename is not lost to the close: pressing outside blurs
     the field first, and change (the commit) fires on blur, ahead of the
     click. Not {once:true}, since a click `off` declines to act on must
     not deregister it — so the box records its own handler on itself, as
     `_offClick`, and ANY code that removes this box by other means has to
     check for it and unhook it first, or it leaks a listener attached to
     document (the "replace with a fresh popup" branch above, and board.ts's
     waveMenu, both clear by class — and a press-began-inside click would
     sail past a detached box's guards to nothing). */
  let pressIn = false
  box.addEventListener('pointerdown', () => { pressIn = true })
  const off = (ev: any) => {
    if (box.contains(ev.target)) return
    if (pressIn) { pressIn = false; return }
    box.remove(); document.removeEventListener('click', off)
  }
  ;(box as any)._offClick = off
  setTimeout(() => document.addEventListener('click', off), 0)
  /* Escape takes it away too, unhooking `off`, the board under it staying; the keys back on the C ([VEILED-WINDOWS-BAR]) */
  menuEscape(box, anchor)
  /* …and opened by the keys, they land on its first store; the arrows move through it (owner D1646) */
  menuKeys(box, anchor)
}

/* ONE TAP PLACES A SUGGESTED TIME IN ITS EMPTY BOX (owner D1030) — the board's <input> (its placeholder is the
   suggestion) or the week's contenteditable (its data-ph). true when it placed something; false for a box that already
   holds a time, or carries no suggestion.
   IT LOOKS TAKEN AT ONCE (owner D1038, 19 Oct 26 — "make it shorter so it looks like it's accepted. Like a short
   flash"): the time is NOT left highlighted — on his iPhone the highlight was blue, the faint suggestion's own colour,
   so a taken time read as still only suggested. It shows in a typed time's own colour, the caret after it, and the box
   wears the plain blue ring for about a second (.sugtook, 12-schedule-editing.css).
   THE FIRST KEY STILL REPLACES IT (D1030 — "the scheduler never deletes it first"; the scenario designer's lead, 19 Oct
   26: a phone may not honour a selection set by script anyway). So the first change after a placement is read on its
   own: a box that now holds the suggestion with something put into it, wherever the caret was, keeps only what was put
   in; one that holds it with something taken out (a Backspace) is emptied; one whose whole value was replaced (a person
   selected it and typed) keeps what was typed. Once, then the box is ordinary.
   THE KIND OF CHANGE DECIDES, NOT ITS SHAPE (the fresh read's F1, 19 Oct 26): a select-all of 10:40 replaced by "1" leaves
   "1", which by shape alone looks like 10:40 with "0:40" deleted — read as a Backspace, the box was emptied and "1100"
   saved as 01:00. So the browser's own word for the change (`inputType`) is used where it is given: an insertion is
   read only as an insertion, a deletion only as a deletion, and an insertion that left the box shorter replaced a
   selection — kept as typed. With no word (an older browser), the shape alone, as before. */
/* …and where the browser says WHAT was put in (`data` of an insertion that added exactly that much), that is the answer — the
   shape alone cannot tell where "0915" went into "13:00" when its digits match the old ones around it (the browser test,
   19 Oct 26: "13:091500" was read as "9150") */
export function firstReplace(was: string, e: Event, v: string): string | null {
  const ie = e as InputEvent, kind = ie.inputType || ''
  /* …whatever the browser had selected when the key came — a phone's single tap can leave a word chosen ("15" of 09:15),
     and the box was tapped into for a fresh time (the browser test, 19 Oct 26: "09:1300"). Only for a typed character or a
     paste: an Android keyboard's composition sends the whole word it is building as `data` (the narrow read's M1), which
     the shape reading gets right. */
  if ((kind === 'insertText' || kind === 'insertFromPaste') && typeof ie.data === 'string' && ie.data) return ie.data
  return firstChange(was, v, kind)
}
export function firstChange(sug: string, v: string, kind = ''): string | null {
  if (v === sug) return null
  let p = 0
  while (p < v.length && p < sug.length && v[p] === sug[p]) p++
  const d = v.length - sug.length
  const ins = !kind || kind.startsWith('insert'), del = !kind || kind.startsWith('delete')
  if (ins && d > 0 && v.slice(p + d) === sug.slice(p)) return v.slice(p, p + d)
  if (del && d < 0 && v.slice(p) === sug.slice(p - d)) return ''
  return null
}
const firstTypingReplaces = (read: () => string, write: (v: string) => void, sug: string) => {
  let first = true
  return (e?: Event) => {
    if (!first) return
    first = false
    /* a placed suggestion keeps the shape reading (the narrow read's M2): digits he chose in it and typed over keep the rest */
    const n = firstChange(sug, read(), (e as InputEvent | undefined)?.inputType || '')
    if (n != null) write(n)
  }
}
/* the short flash (D1038): restarted if the same box is taken twice, gone after it has run — and at once when the taken
   time is undone or replaced inside that second (walkers A and B, 19 Oct 26: Escape or a Backspace left the ring fading
   on an empty box, which then read as "taken") */
function flashTaken(el: HTMLElement) {
  /* a flash still running on this box is ended first, timer and all, so its timer cannot cut the new one short (the
     fresh read's F2: tap, Escape, tap again inside the second) */
  const prev = (el as any)._sugEnd; if (prev) prev()
  el.classList.remove('sugtook'); void el.offsetWidth; el.classList.add('sugtook')
  const end = () => {
    clearTimeout(t); el.classList.remove('sugtook'); el.removeEventListener('input', end); el.removeEventListener('keydown', esc)
    if ((el as any)._sugEnd === end) delete (el as any)._sugEnd
  }
  const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') end() }
  el.addEventListener('input', end); el.addEventListener('keydown', esc)
  const t = setTimeout(end, 1200); (el as any)._sugEnd = end
}
export function placeSuggestion(el: HTMLElement): boolean {
  if (el instanceof HTMLInputElement) {
    const sug = el.placeholder
    if (!sug || el.value || el.disabled || el.readOnly) return false
    typedIn(el)   // put in without a key: the box is no longer as the page was given it (dayswap.ts)
    el.value = sug
    try { el.setSelectionRange(sug.length, sug.length) } catch (_) { /* a caret is a courtesy */ }
    flashTaken(el)
    const typed = firstTypingReplaces(() => el.value, v => { el.value = v; el.setSelectionRange(v.length, v.length) }, sug)
    /* the board saves on `change`, which the browser raises only for what was typed: a box left still holding the
       placed suggestion raises it here, so the tap alone accepts (D1030). A typed time raised its own; Escape put the
       box back empty first (textedit.ts, D1011) — neither matches. */
    const save = () => { if (el.isConnected && el.value === sug) el.dispatchEvent(new Event('change', { bubbles: true })) }
    /* Enter accepts it too, as Enter commits a typed time (walker B, F3): the browser raises no `change` for a value it
       did not see typed */
    const enter = (e: KeyboardEvent) => { if (e.key === 'Enter') save() }
    const leave = () => {
      el.removeEventListener('blur', leave); el.removeEventListener('input', typed); el.removeEventListener('keydown', enter)
      delete el.dataset.placed
      save()
    }
    el.dataset.placed = sug
    el.addEventListener('blur', leave)
    el.addEventListener('input', typed)
    el.addEventListener('keydown', enter)
    return true
  }
  const sug = el.dataset.ph
  if (!sug || (el.textContent || '').trim() || el.getAttribute('contenteditable') !== 'true') return false
  /* the wave's title has just turned it SC, AVALON or BB and its old boxes are still drawn: a standby line has no suggested
     time (D1039), and one put in B or R would make it fly (D1045) */
  const [, di, gi] = /^ff:(\d+)\.(\d+)\./.exec(el.dataset.txt || '') || []
  if (gi && isStandalone(DAYS[+di!]?.waves?.[+gi])) return false
  typedIn(el)   // as above
  el.textContent = sug
  try {
    el.focus()
    const r = document.createRange(); r.selectNodeContents(el); r.collapse(false)
    const s = window.getSelection()!; s.removeAllRanges(); s.addRange(r)
  } catch (_) { /* a caret is a courtesy — jsdom and odd embedders may refuse */ }
  flashTaken(el)
  const typed = firstTypingReplaces(() => el.textContent || '', v => {
    el.textContent = v
    try { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = window.getSelection()!; s.removeAllRanges(); s.addRange(r) } catch (_) { /* as above */ }
  }, sug)
  const done = () => { el.removeEventListener('input', typed); el.removeEventListener('blur', done); delete el.dataset.placed }
  el.dataset.placed = sug
  el.addEventListener('input', typed); el.addEventListener('blur', done)
  return true
}
/* the press's own click, landing on a suggestion the focus already placed, leaves it as it is — placed once, flashed once.
   Wherever a mouse's release puts the caret, the first key still replaces the time (firstChange, D1038). */
function reselectPlaced(el: HTMLElement): boolean {
  const v = el instanceof HTMLInputElement ? el.value : el.textContent
  return !!el.dataset.placed && v === el.dataset.placed
}
/* …AND A PRESS THAT BRINGS THE FOCUS PLACES IT WHERE THE FOCUS ARRIVES (walker B, F1 — 19 Oct 26). On the phone board a tap
   on B straight after R was placed left B focused and empty: leaving R saved it, the redraw that save starts replaced the
   box under the finger, and the tap's click reached no box. So the press is noted by the box's ADDRESS, and when the
   focus arrives in a suggesting box at that address — the box pressed, or the one drawn in its place — the suggestion is
   placed there. A Tab brings the focus with no press: nothing is placed (D1030). */
let SUG_PRESS: string | null = null
const sugAddr = (el: Element | null) => { const h = el as HTMLElement | null; return h && h.dataset ? (h.dataset.bfld || h.dataset.txt || h.dataset.ifld || h.dataset.inp || null) : null }
if (typeof document !== 'undefined') {
  /* …and only for a moment: a press whose focus never came (a drag, a scroll) must not let a later Tab place it (D1030) */
  let pressAt = 0
  document.addEventListener('pointerdown', e => { const sg = (e.target as any)?.closest?.('.sugbox'); SUG_PRESS = sg ? sugAddr(sg) : null; pressAt = Date.now() }, true)
  document.addEventListener('keydown', () => { SUG_PRESS = null }, true)
  document.addEventListener('focusin', () => { if (SUG_PRESS && Date.now() - pressAt > 1500) SUG_PRESS = null }, true)
  /* the note waits for ITS box: on the way there the board takes the focus itself for a moment (its own frame, while R
     saves — probed on the built app, 19 Oct 26), and that passing focus must not use the note up */
  document.addEventListener('focusin', e => {
    const el = e.target as HTMLElement, a = SUG_PRESS
    if (!a || !el || !el.classList || !el.classList.contains('sugbox') || sugAddr(el) !== a) return
    SUG_PRESS = null
    /* AFTER the arrival's own refresh: a box the focus arrives in is set from the schedule (textedit.ts
       refreshTextDestination — it catches the box up after a save), which emptied a suggestion placed here at once
       (probed on the built app, 19 Oct 26: placed 07:20, then "" a moment later). A click that lands first places it
       itself, and this then finds the box filled and does nothing. */
    if (canEditSched() && HOOKS.editMode()) setTimeout(() => { if (document.activeElement === el) placeSuggestion(el) }, 0)
  }, true)
}

/* ONE TAP INTO A TIME BOX, THEN TYPING, REPLACES ITS TIME (owner D1047, 19 Oct 26 — his iPhone picture: a B box reading
   "…01645", the old time kept and the new digits added after it; "Yes, every time box"). Every time box on the Scheduler
   Board (input.tm / input.atm) and the week (a contenteditable whose key is a time, slots.ts TIME_TXT) that already holds
   a value: focused by a PRESS, its first change is read on its own, as a taken suggestion's is (firstChange, D1038) — an
   insertion anywhere keeps only what was put in, a deletion (Backspace) empties it, a selection typed over keeps what was
   typed. The value before the change is read on `beforeinput`, so the arrival's own refresh of the box (textedit.ts) can
   never make the reading wrong. A second press on the box while it waits, an arrow / Home / End key, or leaving it puts
   it back to ordinary editing — "what if the user wants to edit specific numbers?": a second tap. A Tab arms nothing; an
   empty box is the suggestion's (placeSuggestion), never this. Noted by the box's ADDRESS, as SUG_PRESS is, so a box the
   board draws again under the press is the one armed. */
const isTimeBox = (el: any): el is HTMLElement => {
  if (!el || !el.closest || !el.closest('#schedBoard, #eWeek')) return false
  if (el instanceof HTMLInputElement) return el.classList.contains('tm') || el.classList.contains('atm') ? !el.disabled && !el.readOnly : false
  /* …and an input's own start and end on the week (data-inp, html.ts cell()) — the board's are atm boxes (the D1047 read's F3) */
  return !!el.getAttribute && el.getAttribute('contenteditable') === 'true' && (TIME_TXT.test((el as HTMLElement).dataset.txt || '') || /.(str|end)$/.test((el as HTMLElement).dataset.inp || ''))
}
/* THE SAME IN FOUR MORE PLACES (owner D1080, 19 Oct 26 — "1 Template times, 2 Leave War numbers, 3 SANS and cut-off,
   4 Logic settings", each pictured to him at his iPhone's width): every box there holds one short value typed whole. The
   duty and wave templates' time boxes (Admin → Duty templates, Wave templates); the Leave War's typed numbers — a
   counter's amber, red and slot numbers (.mth-in) and every OIL figure (.oil-num); the SANS settings' and the late
   cut-off's numbers (.sset-num); the Logic page's settings in ✎ Edit (.lgin — never its one words setting, .lgin-text,
   whose words are edited, not retyped). The Leave War's Required cells are not here: their pad already starts afresh
   (FlyEdit.tsx `fresh`). Who may change each is that screen's own business — a box shown to type in is armed. */
const FRESH_ELSEWHERE = '#tplModal input.tm, #waveTplModal input.tm, input.mth-in, input.oil-num, input.sset-num, input.lgin:not(.lgin-text)'
const isFreshElsewhere = (el: any): el is HTMLInputElement =>
  typeof HTMLInputElement !== 'undefined' && el instanceof HTMLInputElement && !el.disabled && !el.readOnly && el.matches(FRESH_ELSEWHERE)
const boxValue = (el: HTMLElement) => el instanceof HTMLInputElement ? el.value : (el.textContent || '')
/* through the browser's own setter, not the box's: a React box (the templates, the Leave War, the settings) keeps a note of
   the value it last saw on the box itself, and a value written past that note is one React's onChange then sees as typed —
   written through the note, React would think nothing changed and keep the old value in its state */
const setInputValue = typeof HTMLInputElement === 'undefined' ? undefined : Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
function setBoxValue(el: HTMLElement, v: string) {
  if (el instanceof HTMLInputElement) { if (setInputValue) setInputValue.call(el, v); else el.value = v; try { el.setSelectionRange(v.length, v.length) } catch (_) { /* a courtesy */ } return }
  el.textContent = v
  try { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = window.getSelection()!; s.removeAllRanges(); s.addRange(r) } catch (_) { /* a courtesy */ }
}
/* THE BOARD SAVES ON `change`, WHICH THE BROWSER RAISES ONLY FOR WHAT IT SAW TYPED (the D1047 read's F1): a value rewritten by
   script while the box has the focus resets the browser's own baseline, so leaving the box or Enter raised nothing — the box
   showed the new time and the schedule kept the old one. So the rewrite owes the board its `change`, paid on Enter or on
   leaving unless the browser raised its own, and never for a box back to what it showed (Escape puts the old time back
   first) — as placeSuggestion owes its save. The week saves on leaving by reading the box, so it owes nothing. */
function oweChange(el: HTMLInputElement, shown: string) {
  let paid = false
  const native = () => { paid = true }
  const pay = () => { if (!paid && el.isConnected && el.value !== shown) { paid = true; el.dispatchEvent(new Event('change', { bubbles: true })) } }
  const enter = (k: KeyboardEvent) => { if (k.key === 'Enter') setTimeout(pay, 0) }
  const leave = () => { pay(); el.removeEventListener('change', native); el.removeEventListener('keydown', enter); el.removeEventListener('blur', leave) }
  el.addEventListener('change', native); el.addEventListener('keydown', enter); el.addEventListener('blur', leave)
}
const selectWhole = (el: HTMLElement) => {
  try {
    /* a number box (the Leave War's counts, D1080) has no selection range — setSelectionRange throws there — so select()
       (the fresh read's F4: Backspace with the caret before the digit deleted nothing) */
    if (el instanceof HTMLInputElement) { try { el.setSelectionRange(0, el.value.length) } catch (_) { el.select() } }
    else { const r = document.createRange(); r.selectNodeContents(el); const s = window.getSelection()!; s.removeAllRanges(); s.addRange(r) }
  } catch (_) { /* a courtesy */ }
}
export function armFreshTime(el: HTMLElement) {
  if (el.dataset.fresh) return
  el.dataset.fresh = '1'
  let was: string | null = null
  /* digits he chose with a DRAG are his to edit (the D1047 read's F2): a press that moved is told apart by the pointer,
     never by the selection — a phone's tap can leave a word selected (the browser test, 19 Oct 26), and that tap is a
     tap. The document's pointerup below ends the arming of a press that moved. */
  const before = () => { was = boxValue(el) }
  const after = (e: Event) => {
    const w = was; off()
    if (!w) return
    const n = firstReplace(w, e, boxValue(el))
    if (n == null) return
    setBoxValue(el, n)
    if (el instanceof HTMLInputElement) oweChange(el, w)
  }
  const key = (e: KeyboardEvent) => {
    if (/^(Arrow|Home$|End$)/.test(e.key)) { off(); return }
    /* Backspace or Delete clears the whole time wherever the caret landed — a caret before the first digit deleted
       nothing (the D1047 read's F4): the time is selected and the key goes on, and the box STAYS armed (the narrow read's
       N1), so the clear is read from what the browser really deleted — a phone that ignores a selection made during the
       key deletes one digit, and the first-change reading still empties it. Digits he chose himself are left to the key
       (F2) by the pointer: a press that moved never stays armed (the pointerup below). */
    if (e.key === 'Backspace' || e.key === 'Delete') selectWhole(el)
  }
  const off = () => {
    delete el.dataset.fresh; (el as any)._freshOff = null
    el.removeEventListener('beforeinput', before); el.removeEventListener('input', after)
    el.removeEventListener('keydown', key); el.removeEventListener('blur', off)
  }
  el.addEventListener('beforeinput', before); el.addEventListener('input', after)
  el.addEventListener('keydown', key); el.addEventListener('blur', off)
  ;(el as any)._freshOff = off
}
let TIME_PRESS: { addr: string | null, box: Element, at: number } | null = null
let TIME_DOWN: { x: number, y: number } | null = null
/* a press on a box already waiting is decided at its END (the narrow read's M3): a finger lands before the browser knows a
   tap from a scroll, so a scroll started on the armed box (to see it above the keyboard) must not end the arming. A
   press that ends in pointerup is a second press; one the browser takes over (pointercancel) disarms only when held
   450 ms or longer — a long press, or the loupe moving the caret. */
let ARMED_PRESS: { el: any, at: number, id: number } | null = null   // id: the press's own pointer (round 3's F2)
if (typeof document !== 'undefined') {
  /* a press that moved more than a few pixels was a drag — a selection he made, or a scroll — so the box it armed goes
     back to ordinary editing (F2) */
  document.addEventListener('pointerdown', e => {
    TIME_DOWN = { x: e.clientX, y: e.clientY }
    /* a note left by a press whose end never came (a Mac's context menu takes the release — round 3's F2) is dropped by
       the same pointer's next press */
    if (ARMED_PRESS && ARMED_PRESS.id === e.pointerId) ARMED_PRESS = null
  }, true)
  document.addEventListener('pointercancel', e => {
    /* a press the browser took over is no tap: it neither arms a box (round 3's F3 — a long press, the iPhone's form arrows
       after a scroll) nor ends one, but for a long press held 450 ms or more */
    TIME_PRESS = null
    if (ARMED_PRESS && ARMED_PRESS.id !== e.pointerId) return
    const p = ARMED_PRESS; ARMED_PRESS = null; TIME_DOWN = null
    if (p && Date.now() - p.at >= 450) p.el._freshOff?.()
  }, true)
  document.addEventListener('pointerup', e => {
    if (ARMED_PRESS && ARMED_PRESS.id === e.pointerId) { ARMED_PRESS.el._freshOff?.(); ARMED_PRESS = null }
    const d = TIME_DOWN; TIME_DOWN = null
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) <= 6) return
    const a = document.activeElement as any
    if (a && a.dataset && a.dataset.fresh) a._freshOff?.()
  }, true)
  document.addEventListener('pointerdown', e => {
    /* a press on a box's label (the SANS colour rows, the cut-off's row, "Amber below") focuses its box: it is a press on
       the box (the fresh read's F2) */
    const raw = e.target as any
    const t = raw?.closest?.('input, [contenteditable="true"]') || raw?.closest?.('label')?.control || null
    if (!isTimeBox(t) && !isFreshElsewhere(t)) { TIME_PRESS = null; return }
    /* a second press on a box already waiting: the caret goes where he pressed, and the box is ordinary */
    /* …a press on the box itself; one on its label puts no caret anywhere, so the box stays armed (the narrow read's 5) */
    if (document.activeElement === t && t.dataset.fresh) { if (t.contains(raw)) ARMED_PRESS = { el: t, at: Date.now(), id: e.pointerId }; TIME_PRESS = null; return }
    TIME_PRESS = { addr: sugAddr(t), box: t, at: Date.now() }
  }, true)
  document.addEventListener('keydown', () => { TIME_PRESS = null }, true)
  document.addEventListener('focusin', e => {
    const el = e.target as any, p = TIME_PRESS
    /* a box its screen opens with the focus already in it, after the press on the button that opened it (the Leave War's
       balance "Set" — the fresh read's F3), marked data-freshfocus: armed as it opens */
    if (isFreshElsewhere(el) && el.dataset.freshfocus != null) {
      /* once per opening (the narrow read's 4): coming back to the box later — another app and back, a Tab — arms nothing */
      TIME_PRESS = null; delete el.dataset.freshfocus
      if (boxValue(el).trim()) armFreshTime(el)
      return
    }
    if (!p || Date.now() - p.at > 1500) return
    if (isFreshElsewhere(el)) {
      /* these boxes carry no address: the press must have landed on this very box */
      if (p.box !== el) return
      TIME_PRESS = null
      if (boxValue(el).trim()) armFreshTime(el)
      return
    }
    if (!isTimeBox(el) || sugAddr(el) !== p.addr) return
    TIME_PRESS = null
    if (!canEditSched() || !HOOKS.editMode()) return
    /* at once, so the first key can never come before it (the browser test typed in the same moment); a box that holds
       nothing is the suggestion's, and the arrival's own refresh cannot spoil it — the value is read on beforeinput */
    if (!el.dataset.placed && boxValue(el).trim()) armFreshTime(el)
  }, true)
}

/* ENTER AND SPACE ON THE WEEK'S DATE OPEN THE SCHEDULER BOARD ([BOARD-OPEN-BY-KEYS], 3 Nov 26 — the design guide §2).
   The date (html.ts, `.dt.sb-open`, a Tab stop with role="button") opens the board on a press; these are the two keys a
   button answers. Delegated on the document with the click route (Shell.tsx), the same gate as the press (edit page,
   may edit). Space's own job — scrolling the page — is not done. A held key's repeats and a key with Ctrl, Alt or ⌘ open
   nothing. */
export function routeOpenKey(e: KeyboardEvent) {
  if ((e.key !== 'Enter' && e.key !== ' ') || e.defaultPrevented || e.repeat || e.isComposing) return
  if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return
  const t = e.target as HTMLElement | null
  if (!t || typeof t.closest !== 'function') return
  /* [END-TIME-GUARD] the same press by the keys on a sign-off box that is refusing (routeClick, below) */
  const tgs = t.closest('.sgn.tg-block') as HTMLElement | null
  if (tgs && !protectedWeek()) {   // the quarantine keeps its own first word (the Fable-seat read, F3)
    e.preventDefault()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    const sel = tgs.querySelector('select[data-signday]') as HTMLSelectElement | null
    if (sel) { refuseForTime(+sel.dataset.signday!, 'sign'); notify() }
    return
  }
  /* EDIT SCHEDULE'S DAY NAME, THE SAME WAY (owner D1646, 5 Nov 26 — the mock-up's picture 2d): a stop for the keys
     (html.ts — role="button", tabindex 0, as the date beside it), whose Enter or Space shows that day's crew in the aircrew
     panel, as a press on it does (routeClick, below). The same edit-page gate. */
  const cd = t.closest('#eWeek .crewday[data-crewday]') as HTMLElement | null
  if (cd) {
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    e.preventDefault()
    pickRosDay(+cd.dataset.crewday!)
    return
  }
  const sbo = t.closest('#eWeek .sb-open[data-sbday]') as HTMLElement | null
  if (!sbo || !canEditSched() || view.CURPAGE !== 'editsched') return
  e.preventDefault()
  openSchedulerByKeys(+sbo.dataset.sbday!)
}

/* ↓ ON A BOARD MENU'S BUTTON OPENS ITS MENU ON ITS FIRST ITEM (owner D1646, 5 Nov 26 — the design guide §2: Enter or ↓ opens a
   menu on its first item). The buttons of + Block, Templates (the board's and the week's), the plans selector, a jet's
   stores (C) and + Wave, and the duty role's box, whose pick-list opens on a press: ↓ presses it, and the menu, told the
   keys opened it (sheetfocus.ts menuKeys), takes them onto its first item. With that menu already up (opened by the
   mouse), ↓ goes into it. Nothing else of ↓ is taken — a box's own caret, the page's scroll. */
/* …and the day bar's Templates (data-daytpladd), the board's Templates at a phone's width, where #sbTpl is not drawn
   ([BOARD-KEYS-LEFT]'s roll-call, 7 Nov 26: Enter opened it on its first pick, ↓ did nothing) */
const MENU_BTN = '[data-dwadd], [data-daytplopen], [data-daytpladd], #sbTpl, [data-planmenu], [data-stcfg], [data-wvadd], [data-rolepick]'
export function routeMenuKey(e: KeyboardEvent) {
  /* Enter held through a look closing now repeats on the plans selector. Only a fresh press opens it. */
  if (e.key === 'Enter' && e.repeat && e.target instanceof Element && e.target.closest('[data-planmenu]')) {
    e.preventDefault()
    return
  }
  if (e.key !== 'ArrowDown' || e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return
  const t = e.target as HTMLElement | null
  if (!t || typeof t.closest !== 'function') return
  const b = t.closest(MENU_BTN) as HTMLElement | null
  if (!b || view.CURPAGE !== 'editsched' || !canEditSched()) return
  /* only THIS button's menu is gone into (the two reads of 8 Nov 26 — Opus finding 2, Astra finding 2): with + Block's menu
     up, ↓ on Templates went into + Block's menu, its first pick under the keys, Templates never opened. Another button's
     menu is closed by this one's own click, which is a click outside it, and this one opens. */
  const up = document.querySelector('.wavemenu') as HTMLElement | null
  e.preventDefault()
  if (up && (up as any)._anchor === b) { menuFirst(up)?.focus({ preventScroll: true }); return }
  b.click()
}

export function routeClick(e: MouseEvent) {
  const t = e.target as HTMLElement
  if (!t || !t.closest) return

  /* THE NEXT-WEEK PEEK, CLICK-TO-LAND (ui/peek.ts). The preview day carries
     none of the attributes any other branch below keys on (no data-slot,
     data-fill, data-person, data-acc, …), so this has to run first or it
     would simply fall through every one of them and land in the blank-space
     clear at the bottom. Record where the clicked day sat on screen, then
     load next week — view.PEEKLAND is the landing ViewWeek/EditWeek's render
     effect reads on its very next repaint, so the day "becomes real" exactly
     where it was clicked rather than the week jumping and re-settling. */
  const peekDay = t.closest('.day.peek') as HTMLElement | null
  if (peekDay) {
    e.stopPropagation()
    const di = +peekDay.dataset.peekDay!
    view.setPeekLand({ di, x: peekDay.getBoundingClientRect().left })
    loadWeek(shiftWeek(CURWEEK, 1))
    return
  }

  /* THE DAY'S CHIP OPENS THE ONE CHANGES WINDOW ([DRAFT-PENDING], 28 Sep 26 — the owner's D168, D171 (3)): "N pending"
     on what will go out (D99, D100 — the list that used to pop up under it); the day's History clock on All changes —
     which tab is changesopen.ts doorTab's (D4290, D4585). Drawn by every day heading (html.ts dayStatHTML) — the edit week, the
     board's strip, View-only Sched — so routed here, at the document. A tap on a line goes through the ONE jump below;
     the window stays open (D167). */
  const pl = t.closest('[data-pendlist],[data-chgday]') as HTMLElement | null
  if (pl) {
    e.stopPropagation()
    const di = +(pl.dataset.pendlist ?? pl.dataset.chgday!)
    const iso = weekDates(CURWEEK)[di]
    if (iso) openChanges(iso, doorTab(pl.dataset.pendlist != null ? 'pending' : 'history'))
    return
  }

  /* WHO IS BEHIND AN ALL / ALL AVAIL PUCK, and what each of them earns
     ([OIL-AUTO-REMOVE] §7.6 / §2.7). Routed here, not in board.ts, because the
     count chip is drawn on the WEEK as well — it is part of the issued schedule,
     not a board control — and a document-level handler catches it on both
     surfaces. Read-only, so no role gate: anybody reading the schedule may ask
     who the puck stands for. */
  const osn = t.closest('[data-oilsent]') as HTMLElement | null
  /* the same reading as the board's tap: the chip carries the version it was
     drawn in, so an issued page's list is the issued one (OSE-R2-05) */
  if (osn) {
    e.stopPropagation()
    /* [ALL-AVAIL-WINDOW] (D38) — the same window the board opens, opened from
       the WEEK through the same opener (AvailWindow.tsx): both surfaces draw
       this chip, so both must open the same thing — a second reader here is how
       the chip and its tap came to disagree once before (Fable correction 2).
       Read-only to open; the earn half gates on the scheduler role of its own. */
    openAvailWinFrom(osn)
    notify()
    return
  }

  /* accepting a personal input — the same control on the week and the board, so
     it is routed here rather than duplicated in board.ts. Promotes the input
     into the ground programme (or files it under Unavailable), through the
     mutation funnel so it lands in the next AL like any other edit. */
  const ab = t.closest('[data-acc]') as HTMLElement | null
  if (ab) {
    e.stopPropagation()
    if (!canEditSched()) { HOOKS.toast('Only a scheduler can accept inputs', 'warn'); return }
    const di = +ab.dataset.accd!, dest = ab.dataset.acc!
    /* one man's Unavailable row names him (html.ts iuWhoAtt): the input it stands for NOW — his own once a change on the
       held row cut it out, never the others' (engine/rowinput.ts; Fable's S2) — and everything below goes by ITS id */
    const inp = rowInputOf(INPUTS.find((x: any) => inpId(x) === ab.dataset.acck!), ab.dataset.iuw)
    if (!inp) { HOOKS.toast('That input is no longer there', 'warn'); return }
    const k = inpId(inp)
    /* A REQUEST THAT RUNS INTO A READ-ONLY WEEK is refused before anything is asked or tried, in that week's own words, in
       the grey note (D1785, D1667–D1669 — the final code read, 8 Nov 26: Sol 6.1 S3, the fresh Opus reader F3). The
       engine refuses it too (engine/slots.ts acceptInput, unacceptInput), but before any write, so the store's backstop
       never sees one and this door said its own amber words — "can't be changed here right now", or "Can't tell whether
       … load that week first" — and nobody learned the saved copy could not be read. ui/inputedit.tsx protectedInput is
       the input window's same check, and says it. */
    if (protectedInput(inp)) return
    const find = () => INPUTS.find((x: any) => inpId(x) === k)
    /* WHY A PRESS WAS REFUSED, in words (a refused press is never silent — [HUMAN-RETEST] walk W4-F3, 24 Sep 26: "→ Ground"
       on an input whose row is already on the programme, or on a locked week, used to do nothing at all). Named as the
       note of a press that worked names it: how many where it holds several, else its one person. Its row on ANOTHER
       week ([REQ-ORPHAN-ROW], 28 Sep 26) is named, with the week to load; a saved week that could not be read refuses
       too, and says so rather than guess (never a second row on an unknown). */
    const refusalWords = (inp: any): string => {
      const many = idsOf(inp).length, one = leadOf(inp)
      const cs = many > 1 ? howMany(idsOf(inp)) : PEOPLE[one] ? PEOPLE[one].cs : one
      const onProg = dest !== 'x' && DAYS.some((d: any) => !!standsOn(d, k, inp))
      const away = dest !== 'x' && !onProg ? rowElsewhere(k, inp) : null
      return onProg ? `${cs}'s ${inpLabel(inp)} is already on the programme`
        : away === 'unreadable' ? `Can't tell whether ${cs}'s ${inpLabel(inp)} already has a row on another week — load that week first`
        : away ? `${cs}'s ${inpLabel(inp)} is already on the programme — on ${isoDayWords(away.iso)}; load that week to change it`
        : `${cs}'s ${inpLabel(inp)} can't be changed here right now`
    }
    /* THE PUT-BACK OR THE TAKE-OFF ITSELF, and what it says. `oil`: the answer a put-back is made WITH (below) — the
       answer and the put-back are then ONE command, one Undo. (The body keeps the indentation it had before it was
       given a name, so the change reads as the change.) */
    const run = (inp: any, oil?: Record<string, number>): boolean => {
    /* (asked again here: an OIL answer can come after the week turned read-only — the bar's "Answer OIL") */
    if (protectedInput(inp)) return false
    /* read BEFORE the write: which day's row an Undo takes off ([REQ-DOOR-WORDS] 2 — the card is drawn on every day the
       request covers, its one row stands on one of them), and whether an Accept adopts a row already standing
       ([REQ-ORPHAN-ROW] 3 — a "taken off" request whose own row came back with a plan) */
    const rowDay = dest === 'x' ? acceptedDay(inp) : -1
    /* …and WHERE it stood: on the ground programme ('g') or under Unavailable ('u') — the take-off says which it left */
    const was = inp.acc
    /* an overseas duty with no mark stands under Unavailable by its kind (D1393 — the code read's F4) */
    const wasUnav = was === 'u' || (isOD(inp.type) && !was && !inp.odGround)
    const adopts = dest !== 'x' && inp.acc === 'r' && DAYS.some((d: any) => !!standsOn(d, k, inp))
    /* AN ARMED PLACE DOES NOT SURVIVE A ROW MOVING UNDER IT — here too. This door writes the day itself, BEFORE the
       after-command pass takes its own picture of the armed row (state/holderbase.ts), so a row an Accept put back
       ABOVE an armed "+ add" left the arm pointing at another row: the next tap on a name planted him there — and,
       since a row that came from an input IS the input (D755), into the wrong INPUT (found re-expressing the rows'
       tests on the one record, 12 Oct 26). The same rule the pass keeps: the row at the armed position is no longer
       the row that was armed → the place is put down. */
    /* …and WHO STANDS ON THAT ROW WITHOUT BEING IN THE INPUT (the second re-walk, RX3-6 — 12 Oct 26). While the request
       reads "taken off" its row is nobody's input's, so a man dropped there is a plain write; adopted, the row shows
       the people the INPUT holds (D755 — engine/overlay.ts re-makes it) and he is off it. Read before the write, said
       in the note below: a drop that vanished with only "its row was already there" was a silent loss. */
    const strays: string[] = []
    if (adopts) {
      const row: any = DAYS.map((d: any) => standsOn(d, k, inp)).find(Boolean)
      /* looked up by Set, the list kept in the row's order for the note below (React Doctor's js-set-map-lookups,
         [RD-LEFT-1108]) */
      const held = new Set(idsOf(inp).map(String)), seen = new Set<string>()
      for (const v of row ? [row.who, ...((row.more || []) as any[])] : []) {
        const p = String(whoId(v) || v || '')
        if (p && !held.has(p) && !seen.has(p)) { seen.add(p); strays.push(p) }
      }
    }
    const armWas = view.armedRowKey()
    /* (the answer is written first and the put-back second, and a batch whose body only ANSWERS false is still
       committed — so a put-back refused at that moment THROWS, after saying why: the answer is never kept without
       it. Fable's read of the finished code, F1 — the shape ui/inputedit.tsx ownPartSave keeps.) */
    let ok = oil
      ? saveBatchX(() => {
          const x = find()
          if (!x || !commitInputEdit(x, draftOf(x), undefined, undefined, { sched: true, oil })) return false
          if (!acceptInput(di, find(), dest)) { HOOKS.toast(refusalWords(find() || x), 'warn'); throw new CmdRefused('the put-back was refused') }
          /* a scheduler's move, marked in the same step (his D1388 — ui/inputedit.tsx markMoved) */
          markMoved(find())
          /* …and the marks are settled inside the step: an issued row put back as it went out wears no "goes out" mark.
             Every other Accept ends in afterSchedMutate, whose epilogue does this; this one is its own command and
             has no such ending (the Opus read of the finished code, F1) */
          reconcileIssuedMarks([di])
          return true
        }).ok
      : dest === 'x' ? unacceptInput(di, inp) : acceptInput(di, inp, dest)
    /* A SCHEDULER'S MOVE IS MARKED, before the command below records it (his D1388): from now on only a scheduler changes
       where it stands — the member's window offers no Goes to, and his save leaves it here (ui/inputedit.tsx markMoved) */
    if (ok && !oil) markMoved(inp)
    if (armWas && view.armedRowKey() !== armWas) view.disarmSlot()
    if (ok) {
      /* SAID ONCE, to the scheduler and to the log, in the same words — the
         same shape as board.ts's act(). Accepting to the ground programme adds
         a real row to the day, which the board's own "+ Item" has always
         logged; this path reaches markEdit with no key (there is no "before"
         for a row that did not exist), so it needs the sentence instead or the
         row appears in the schedule and nowhere in the changes list. */
      /* the callsign rides along with the type — "an LL" says what happened,
         "Bane's LL" says who it happened to, which is the thing the changes
         list is actually for */
      /* …and a shared input is named as the changes window names it: its name and how many people (D663, D736) — how
         many are IN it, the record's own list (owner D756: an input is one record with its people; engine/inputs.ts
         idsOf), where it was how many records its line gathered; an input of one is named by its one person (leadOf) */
      const many = idsOf(inp).length, one = leadOf(inp)
      const cs = many > 1 ? howMany(idsOf(inp)) : PEOPLE[one] ? PEOPLE[one].cs : one
      /* THE TAKE-OFF NAMES IT TOO (owner D731 (5), 10 Oct 26 — "Ranger's Sports day taken off the programme"; walker B of
         the title's check, scenario 40). It said "Accept undone" — whose request, and which, went unsaid, where the
         accept beside it says the whole thing. The same pattern for its two other cases (his reading (b)): a row that
         stood on ANOTHER day names that day ([REQ-DOOR-WORDS] 2), and one filed under Unavailable is "taken out of
         Unavailable" — it was never on the programme. */
      const said = dest === 'x'
          ? wasUnav ? `${cs}'s ${inpLabel(inp)} taken out of Unavailable`
          : rowDay >= 0 && rowDay !== di && DAYS[rowDay] ? `${cs}'s ${inpLabel(inp)} taken off ${DAYS[rowDay].dow}'s programme`
          : `${cs}'s ${inpLabel(inp)} taken off the programme`
        : dest === 'u' ? `${cs}'s ${inpLabel(inp)} filed under Unavailable`
        : adopts ? `${cs}'s ${inpLabel(inp)} is on the ground programme again — its row was already there`
          + (strays.length ? ` · ${strays.map(p => (PEOPLE[p] ? PEOPLE[p].cs : p)).join(', ')} came off its row — not in the input; drop ${strays.length > 1 ? 'them' : 'him'} on again to add ${strays.length > 1 ? 'them' : 'him'}` : '')
        : `${cs}'s ${inpLabel(inp)} added to the ground programme`
      /* the history line is the change history's one writer's (state/changelines.ts): the catch-all command below diffs
         every input against the last committed state, so the filing that moved IS in its envelope and is said once. A
         second writer here doubled it (Fable's final read, F1 — the test that pinned "one line" set its input up raw,
         which hid the double) */
      HOOKS.toast(said, 'ok')
      /* (made with its answer, it was its own command already — a second one here would be a second Undo step) */
      if (!oil) view.afterSchedMutate()
    } else {
      /* A REFUSED PRESS IS NEVER SILENT ([HUMAN-RETEST] walk W4-F3, 24 Sep 26): "→ Ground" on an
         input whose row is already on the programme, or on a locked week, used to do nothing at
         all — a control that looks dead. Say why. */
      /* (made with its answer, the refusal was said inside the step that threw it away — above) */
      if (!oil) HOOKS.toast(refusalWords(inp), 'warn')
    }
    return !!ok
    }
    /* AN INPUT PUT BACK ON THE PROGRAMME WAITS ON ITS OIL QUESTION, AS A SWAP DOES (owner D793, 13 Oct 26 — "Yes it
       should wait on it"; D783's rule at one more door; `[OIL-ACCEPT-BACK-UNASKED]`). An input taken off the programme
       whose day was then made a holiday — or that never had an answer — came back at a scheduler's Accept with nobody
       asked. Now: where the input needs an answer the question comes FIRST and NOTHING is written; answered, the answer
       and the put-back are one command; not answered, it is not put back and the bar says so ("Not put back — OIL not
       answered" · Answer OIL · OK — ui/oilwait.ts). The put-back is TRIED and thrown away first, so one the save would
       refuse (its row already on the programme, a locked week) is refused in its own words and nobody is asked a
       question for it. The take-off asks nothing, and neither does an Undo of it (an Undo never asks — D793 reading 3).
       "→ UNAVAIL" WAITS THE SAME WAY (owner D804, 13 Oct 26 — "As long as leave and medical they don't earn oil. For
       others just ask the OIL question, it may or may not credit OIL"): an Other filed under Unavailable is still a
       kind that asks and earns on its Yes (engine/oilev.ts landedStanding), so filing it there with nobody asked left
       the same open question D793 closed at Accept. Its own words — "Filing … under Unavailable", "Not filed". */
    const press = (): string => {
      const r = find()
      if (!r) return 'none'
      /* (the bar's "Answer OIL" comes back here: the week may have turned read-only since — refused before the question or
         the dry run, as the first press is above; Astra's narrow re-read, 8 Nov 26) */
      if (protectedInput(r)) return 'refused'
      const off = (x: any) => !!x && x.acc !== 'g' && x.acc !== 'u'
      /* …and still an input of THIS card's day: the bar keeps the day the card was pressed on, and the input's dates
         can be changed under it (the Opus read, F5 — a row was written on a day it no longer covered) */
      const here = (x: any) => !!DAYS[di] && inputCoversDate(x, DAYS[di].dt)
      let g: ReturnType<typeof oilGate> | null = null
      if ((dest === 'g' || dest === 'u') && off(r)) { const say = HOOKS.toast; HOOKS.toast = () => {}; try { g = oilGate(draftOf(r), r, idsOf(r).map(String)) } finally { HOOKS.toast = say } }
      if (!g || g.kind !== 'ask' || !dryRun(() => !!acceptInput(di, find(), dest))) {
        const x = find()                       // a tried save puts every record back as a new object
        return x && run(x) ? 'done' : 'refused'
      }
      const now = find()!
      const many = idsOf(now).length, lead1 = leadOf(now)
      const who = many > 1 ? howMany(idsOf(now)) : PEOPLE[lead1] ? PEOPLE[lead1].cs : lead1
      holdForOil({
        ...(dest === 'u'
          ? { kind: 'file' as const, lead: `Filing ${who}'s ${inpLabel(now)} under Unavailable` }
          : { kind: 'back' as const, lead: `Putting ${who}'s ${inpLabel(now)} back on the programme` }),
        places: [`sel:[data-acck="${k}"]`],
        /* headed for EVERYONE the one answer is written for (D762), as every other door of the question says it */
        gate: { who: inputWho(now) || g.who, typeLabel: g.typeLabel, plan: g.plan, prev: g.prev },
        asked: g, gateNow: () => { const x = find(); return x && off(x) && here(x) ? oilGate(draftOf(x), x, idsOf(x).map(String)) : null },
        redo: oil => { const x = find(); return !x || !off(x) || !here(x) ? 'none' : run(x, oil) ? 'done' : 'refused' },
        ask: () => { const x = find(); return !x || !off(x) || !here(x) ? 'none' : press() },
      })
      return 'asked'
    }
    if (dest === 'x') run(inp); else press()
    return
  }

  /* the board's context-bound adds (owner, Aug 26; reworked 19 Aug 26 — the
     Personal Inputs + Add moved to the Ground Programme as "+ Inputs", the
     SANS panel gained its own). Opens the SAME dialog an edit does, seeded
     with a blank row for THIS day; the kind rides as `_ctx`, which is what
     narrows the dialog's type list to the panel it came from ('g' activity
     types, 'u' leave/medical/OD, 's' the SANS type alone) and, for 'g', has
     Save accept the row straight onto the ground programme. The Unavailable
     seed pre-writes the remarks' till-date token because its dialog carries
     the range calendar, whose picks rewrite that same token — the Inputs
     page's own behaviour. No row exists yet — the seed carries `_new`, and
     commitNewInput does the insert on Save. A member never sees the buttons
     (live board only), but the gate is repeated here the way every other
     input control's is. */
  /* THE PER-INPUT LATE CHIP (owner, 21 Aug 26 — "when I click on the late
     orange icon beside the line, it will remove the late icon"). Since D1586 the
     drop is the input's own mark (`lateOff`), saved for everyone by one command
     of its own; it changes no schedule record and no change date, and every
     surface reads it from the live record (state/view.ts lateShown). A member is
     refused at the command and the write path; the toast here is so a hand-made
     button says why rather than doing nothing. It carries the input's own id,
     not a schedule address — one input can cover several loaded days — so it
     resolves against INPUTS, like the Unavailable reassign arm. */
  const ltg = t.closest('[data-lateoff]') as HTMLElement | null
  if (ltg) {
    e.stopPropagation()
    if (!canEditSched()) { HOOKS.toast('Only a scheduler can change the LATE marks', 'warn'); return }
    const id = ltg.getAttribute('data-lateoff')
    /* his own input once a change on the held row cut it out (html.ts iuWhoAtt; Fable's S11: the chip hid HEX's mark) */
    const inp = rowInputOf(INPUTS.find((x: any) => inpId(x) === id), ltg.dataset.iuw)
    if (inp) {
      /* THE ONE ROW'S MARK IS EVERYONE'S ON IT (the plan §4.5): a shared input's chip stands for every late record of
         it (ui/html.ts lateMates), so the tap hides it — or brings it back — for all of them alike */
      /* …and under Unavailable, where each man's row is his own (D737) and draws its chip from HIS face — his own late
         date, a man added after the cut-off — the record alone can read on time: the chip's records are then the
         record's faces too, or the tap found nothing late and wrote nothing (Fable's read, Inputs F3) */
      const late = [...lateMates(inp), ...facesOf(inp)].filter((r: any) => isLateInput(r))
      const hide = late.some((r: any) => view.lateShown(r))
      /* saved on the input for everyone (D1586): one command, so it is kept, shared and one Undo step */
      /* …through the input funnel every other input write takes (the locked-week refusal, the absence rules), and its
         note only once the change went through (the code read of 3 Nov 26) — and only when it changed something */
      let changed = false
      const ok = writeInputsAs(SCHED_TYPES.lateOff, () => { for (const r of late.length ? late : [inp]) if (view.lateShown(r) === hide) changed = view.setLateOff(r, hide) || changed })
      if (ok && changed) HOOKS.toast(hide ? 'LATE mark hidden. The Inputs page still shows it.' : 'LATE mark shown', 'ok')
    }
    notify(); return
  }
  /* a wave's IN-TIME lines come and go here (owner, 21 Aug 26 — "allow me to
     input lines at the top of each wave… edit or delete it"). The block itself
     is the contenteditable the scheduler TYPES in (textedit.ts commits it);
     these two buttons are how a line is born and how one dies, which the block
     alone never had — deleting the last line dropped the whole box out of the
     DOM with no control to bring it back. Same control on the week and the
     board, so it routes here. Both writers use the SAME it: key the typed path
     uses, so the AL diff, the changes list and undo read identically — and the
     engine needs no wiring at all: intimeMap/waveInTime parse the w.intimes
     strings themselves, so a line is registered the moment it carries a time.
     editMode() as well as the role, for the same reason boardMbtn checks both:
     these branches write straight to the live model. */
  const ita = t.closest('[data-itadd]') as HTMLElement | null
  if (ita) {
    e.stopPropagation()
    if (!canEditSched() || !HOOKS.editMode()) { HOOKS.toast(`Only a scheduler can edit ${REPORTING_LABEL}`, 'warn'); return }
    const [dis, gis] = ita.dataset.itadd!.split('|'); const di = +dis, gi = +gis
    const w = DAYS[di] && DAYS[di].waves[gi]; if (!w || isStandalone(w)) return
    const was = w.intimes || []
    const parsed = parseReportingLines(w)
    const flights = (w.formations || []).filter((f:any) => !f.cx && parseHM(f.to) != null)
    /* the typed lines alone decide the fill (D510, D600): a formation's own rally box is not an in-time, and
       "+ In-time" keeps filling the same time it did before the box existed (D1031) */
    const reports = flights.map((f:any) => resolveReporting(w,{ ...f, rl: '' },parseHM(f.to)!,parsed).report).filter((t:any) => t != null)
    const t0 = reports.length ? Math.min(...reports) : flights.length ? Math.min(...flights.map((f:any) => parseHM(f.to)!)) - VCONF.reportLead : null
    /* hh:mm since 30 Aug 26 — the minted line states its time in the app's one
       colon form, exactly as an edited line commits (intimeFold), Logic's own words too: "DOORS 0800" saved raw read as
       a change once typed over and back on a published day (23 Dec 26) */
    const line = intimeFold((t0 != null ? hm24(t0) + 'H: ' : '') + VCONF.reportText, callsignsOf(w))
    w.intimes = [...was, line]
    markInTimes(di, gi, was, [...was.keys(), -1])
    view.afterSchedMutate(); notify()
    /* the repaint lands after React commits (LogicPage's own idiom) — then put
       the caret at the end of the new line so typing can start at once. Scoped
       to the surface the button lives on: the board and the week both render
       this block under the same address. */
    const host = (ita.closest('.sb-main') || document) as ParentNode
    setTimeout(() => {
      const blk = host.querySelector(`.intimes[data-intimes="${di}|${gi}"]`) as HTMLElement | null
      if (!blk) return
      const sp = blk.querySelectorAll('.itline'); const last = sp[sp.length - 1] as HTMLElement | undefined
      if (!last) return
      last.focus(); noteWhileTyping(last)   // its box is not left yet, so its own notes wait (D4462)
      try {
        const r = document.createRange(); r.selectNodeContents(last); r.collapse(false)
        const s = window.getSelection()!; s.removeAllRanges(); s.addRange(r)
      } catch (_) { /* a caret is a courtesy — jsdom and odd embedders may refuse */ }
    }, 0)
    return
  }
  const itd = t.closest('[data-itdel]') as HTMLElement | null
  if (itd) {
    e.stopPropagation()
    if (!canEditSched() || !HOOKS.editMode()) { HOOKS.toast(`Only a scheduler can edit ${REPORTING_LABEL}`, 'warn'); return }
    const [dis, gis, ixs] = itd.dataset.itdel!.split('|'); const di = +dis, gi = +gis
    /* the index is read off the button's POSITION in its block, not its
       minted attribute: tapping a ✕ right after clearing another line's text
       runs that line's focusout delete first, and the stale attribute would
       then point one row off. textedit.ts removes the emptied pair from the
       DOM in the same breath, so position stays true through the window
       before the deferred repaint. The attribute is the fallback for a
       button with no block around it (a stale or hand-made element). The ✕
       of the very line cleared never comes here: leaving that box took the
       line and its ✕ off the page, so the click reaches nobody. */
    const wrap = itd.closest('.intimes')
    const ix = wrap ? [...wrap.querySelectorAll('[data-itdel]')].indexOf(itd) : +ixs
    /* …nor on a wave the title just left has turned into SC, AVALON or BB: its lines are hidden, and kept (D4425) */
    const w = DAYS[di] && DAYS[di].waves[gi]; if (!w || isStandalone(w) || (w.intimes || [])[ix] == null) return
    const was = w.intimes
    const gone = String(w.intimes[ix])
    w.intimes = w.intimes.filter((_: any, i: number) => i !== ix)
    markInTimes(di, gi, was, [...was.keys()].filter(i => i !== ix))
    view.afterSchedMutate(); notify()
    HOOKS.toast(`${REPORTING_LABEL} line removed — ${gone.length > 40 ? gone.slice(0, 40) + '…' : gone}`, 'ok')
    return
  }
  const iad = t.closest('[data-inpadd]') as HTMLElement | null
  if (iad) {
    e.stopPropagation()
    if (!canEditSched()) { HOOKS.toast('Only a scheduler can add inputs from here', 'warn'); return }
    const [dis, kind] = iad.dataset.inpadd!.split('.')
    const di = +dis
    const date = DATES[di]
    if (date == null) { HOOKS.toast('That day is not loaded', 'warn'); return }
    /* the SANS add offers SANS aircrew only — the commit refuses anyone else
       anyway (sansRefusal), so seeding a non-SANS default would open a dialog
       already pointed at a refusal */
    /* (the day it acts on — the reshape plan §3.3 C6: a man who is 149's from Thursday is not seeded into 142's Friday) */
    const pool = kind === 's' ? rosterOptions(UNIT, dayIso(String(CURWEEK), di)).filter(id => sansOn(id, dayIso(String(CURWEEK), di)))   /* (SANS on that day — D2340) */ : rosterOptions(UNIT, dayIso(String(CURWEEK), di))
    const person = pool[0]
    if (!person) { HOOKS.toast(kind === 's' ? 'No SANS aircrew on the roster' : 'No crew on the roster to file an input for', 'warn'); return }
    const seedType = kind === 'u' ? firstUnavailType() : kind === 's' ? firstSansType() : firstPersonalType()
    /* the seed opens on the type's own All day default (owner, 22 Aug 26): OFF
       for a personal/ground commitment (06:00–18:00 window), ON for a leave,
       medical or SANS add. The dialog's own type dropdown re-seeds this too, so
       the two entry points agree — see defaultAllday and the InputsPage form. */
    const seedAllday = defaultAllday(seedType)
    setInpEdit({
      _new: true, _ctx: kind, person,
      type: seedType,
      date, allday: seedAllday, s: seedAllday ? 0 : 360, e: seedAllday ? 1439 : 1080,
      /* the range seed is a COMPLETED one-day range (endDate = date), not a
         bare start: RangeCal treats "start with no end" as a range waiting
         for its end, so a bare seed made the first calendar click COMPLETE a
         span from the open day — click Jul 15 for leave starting there and
         you had silently picked Jul 13–15. A completed range makes the first
         click begin a fresh one, which is what picking dates means. The
         same-day end collapses back off in normalizeInputDraft. */
      /* no "till" written into its remark: the window prints it after the box from the dates (owner D948) */
      ...(kind === 'u' ? { endDate: date } : {}),
      ...(kind === 's' ? { sans: {} } : {}),
    })
    notify()
    return
  }

  /* an input's own label, pressed — the week's and the board's are the same
     control, so it routes here beside Accept above. It only OPENS the dialog;
     ui/inputedit.tsx owns the write, which is the same commit the Inputs page
     runs. The row object is resolved here and handed over, because the content
     key it is addressed by is built from the very fields the dialog changes. */
  const ib = t.closest('[data-inpedit]') as HTMLElement | null
  if (ib) {
    e.stopPropagation()
    if (!canEditSched()) { HOOKS.toast('Only a scheduler can edit inputs from here', 'warn'); return }
    /* his own input once a change on the held row cut it out (html.ts iuWhoAtt; Fable's S1: the label on Ranger's row
       opened HEX's leave, and its Delete would have deleted it) — while he is still in the shared one, the whole input
       as before (D748) */
    const inp = rowInputOf(INPUTS.find((x: any) => inpId(x) === ib.dataset.inpedit!), ib.dataset.iuw)
    if (!inp) { HOOKS.toast('That input is no longer there', 'warn'); return }
    setInpEdit(inp)
    notify()
    return
  }

  /* A TAP ON AN EMPTY BOX THAT SUGGESTS A TIME PLACES IT (owner D1028, D1030, 19 Oct 26 — the suggested brief and the
     default rally; before, a blue time above the box was clicked). Placed in a typed time's colour with a short flash
     (D1038), and whatever is typed next replaces it; it is saved the way a typed time is, when the box is left — the week's box by its own focusout
     (textedit.ts routeFocusOut), the board's by the `change` placeSuggestion raises when the box is left still holding
     it. Escape before then puts the box back empty and saves nothing (each box's own Escape). A Tab that passes
     through raises no click, so it fills nothing: accepting stays a deliberate act. */
  const sg = t.closest('.sugbox') as HTMLElement | null
  if (sg && canEditSched() && HOOKS.editMode() && (reselectPlaced(sg) || placeSuggestion(sg))) return

  /* the palette drawer tab and the arm-strip cancel */
  if (t.closest('.ros-tab')) { document.body.classList.toggle('ros-open'); e.stopPropagation(); return }
  /* the DESKTOP hide/show rail for the edit-week aircrew column (owner, 26 Aug
     26 — "hide the placeholders list … it just animates to the right side"). A
     bare body class, the same session-only, repaint-surviving idiom as ros-open
     above; the slide + the week reclaiming its width are pure CSS off it.
     One JS assist: the resting column is position:sticky, so mid-scroll its
     visual top (pinned ~8px under the bar) sits hundreds of px from its static
     position — and the collapsed rule's position:absolute/top:auto lands at the
     static spot, teleporting the panel up off-screen before the sideways slide
     (the same "flying" family the owner flagged, surfacing only when scrolled).
     Pinning the on-screen Y as an inline top BEFORE the class flips keeps the
     slide exactly where the eye last saw the panel; cleared on expand so sticky
     takes back over. Absolute top places the MARGIN edge, hence the marginTop
     subtraction. */
  if (t.closest('[data-roshide]')) {
    const er = document.querySelector('.edit-board .eroster') as HTMLElement | null
    if (er && er.parentElement) {
      if (!document.body.classList.contains('ros-collapsed')) {
        const mt = parseFloat(getComputedStyle(er).marginTop) || 0
        er.style.top = (er.getBoundingClientRect().top - er.parentElement.getBoundingClientRect().top - mt) + 'px'
      } else er.style.top = ''
    }
    document.body.classList.toggle('ros-collapsed')
    /* the week takes or gives back the panel's room at once, so the foot bar under it is measured again on the next
       frame (his find, D1528, 30 Oct 26: it kept its old width as the panel went and came back) */
    requestAnimationFrame(() => hsSync())
    e.stopPropagation(); return
  }
  if (t.closest('[data-disarm]')) { view.disarmSlot(); notify(); e.stopPropagation(); return }

  /* a tap on a palette name: plant it if something is armed, otherwise fall
     through to the ordinary select-this-person-in-blue behaviour. A darkened
     name plants too (owner, 13 Aug 26): its reason is printed on the list
     before the tap, and placeArmed repeats it as the warn toast after.

     An 'iu:' key is the Unavailable-reassign arm, not a schedule slot —
     placeArmed's fillSlot/setSlotVal would not know what to do with it (and
     would apply the seat-eligibility bar the owner explicitly said this edit
     must NOT carry). reassignInput is commitInputEdit's relink under a new
     name (inputedit.tsx), so it does its own disarm/notify — see reassignInput's
     own doc comment for why afterSchedMutate is not called again here: that
     would push a second history step onto the SAME action. */
  const rp = t.closest('.rpuck[data-person]') as HTMLElement | null
  if (rp && view.ARM) {
    e.stopPropagation()
    const armKey = view.ARM.key
    if (String(armKey).indexOf('iu:') === 0) {
      const iid = String(armKey).slice(3)
      /* THE ARM IS PUT DOWN WHEN THE HAND-OVER IS MADE — OR REFUSED — NOT BEFORE IT IS ASKED ([OIL-ASK-NOTIFY]; Fable's read
         of the finished code, F2 — 13 Oct 26). It used to be put down first, which was right while the hand-over was
         made at once. Now one that raises the OIL question WAITS (D783): the row lost its ring while its question
         stood, where an input's own row keeps it until the answer (state/view.ts placeArmed; D754 — the same
         everywhere). So: made or refused → down, as before; waiting → it stays, and goes down when the answer comes
         and he holds the row (ui/oilwait.ts). Left unanswered it stays armed, as an input's row does. */
      const waited = view.OILWAIT
      const made = reassignInput(iid, rp.dataset.person)
      /* …and on a phone a MADE hand-over parks the crew drawer, as every other planting tap does (placeArmed — owner,
         8 Aug 26: the point of planting is seeing the puck land). Left up, it covered the top bar, and a finger on Undo
         met the drawer ([OIL-NOTIFY-SEEN] (5), the walk of 13 Oct 26). A refusal leaves it up, as a refused plant does. */
      const park = () => { if (HOOKS.isPhone()) document.body.classList.remove('ros-open') }
      if (made) park()
      if (made || !view.OILWAIT || view.OILWAIT === waited) view.disarmSlot()
      else oilWaitThen(() => null, () => { if (view.armedKey() === armKey) view.disarmSlot(); park() })
      notify(); return
    }
    view.placeArmed(rp.dataset.person)
    notify(); return
  }

  /* the Available-crew panel folds and unfolds per day (owner, 13 Aug 26 —
     collapsed one-liner is the default). Edit page only, like the panel. */
  const avt = t.closest('[data-avtog]') as HTMLElement | null
  if (avt) {
    /* a press on the drag grip starts a section drag (rowdrag.ts), not a fold — the
       grip lives inside this header now the crew panels reorder (owner, 31 Aug 26) */
    if ((e.target as HTMLElement).closest?.('.secgrip')) return
    e.stopPropagation()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    view.toggleAvail(+avt.dataset.avtog!); notify(); return
  }

  /* the Personal Inputs block folds and unfolds per day (owner, Aug 26 —
     collapsed summary is the default now activity inputs auto-land on ground).
     Scheduler-side only, but on BOTH the edit week AND the board (unlike the
     Available-crew panel, which is week-only), so it gates on canEditSched()
     alone, not CURPAGE — the board is an overlay, not the editsched page. */
  const pit = t.closest('[data-pitog]') as HTMLElement | null
  if (pit) {
    /* a press on the drag grip starts a section drag (rowdrag.ts), not a fold — the
       grip lives inside this header now the crew panels reorder (owner, 31 Aug 26) */
    if ((e.target as HTMLElement).closest?.('.secgrip')) return
    e.stopPropagation()
    if (!canEditSched()) return
    view.togglePInputs(+pit.dataset.pitog!); notify(); return
  }

  /* [END-TIME-GUARD] A SIGN-OFF BOX PRESSED WHILE AN ITEM ON THE DAY IS MISSING A TIME (his D2612, D2854): the box took the
     press (its list is shut — html.ts signoffHTML), and the note says why; nothing is written. Week and board alike. */
  /* [END-TIME-GUARD] EDIT SCHEDULE'S COUNT LINE TAPPED (his D2854 — "a tap on it going to each empty box in turn"; the
     try-out's count tap): the next empty box of the day after the one the last tap went to, from the first again after
     the last; a box whose time was typed since drops out of the turn. Brought into sight as a warning's jump brings its
     puck (bringIntoView), then given the caret. */
  const tgn = t.closest('button[data-tgnext]') as HTMLElement | null
  if (tgn) {
    e.preventDefault(); e.stopPropagation()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    const di = +tgn.dataset.tgnext!, els = gapBoxesIn(di)
    if (!els.length) return
    const keys = els.map(x => x.getAttribute('data-txt') || '')
    let at = TG_NEXT && TG_NEXT.di === di ? keys.indexOf(TG_NEXT.key) : -1
    /* the box the last tap went to was typed since (the re-walk's N2): on from where it stands in the page, never back to
       the first — the first empty box after it, or the first of all after the last */
    const last = at < 0 && TG_NEXT && TG_NEXT.di === di ? document.querySelector(`#eWeek [data-txt="${TG_NEXT.key}"]`) : null
    if (last) { const i = els.findIndex(x => !!(last.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING)); at = (i < 0 ? els.length : i) - 1 }
    const el = els[(at + 1) % els.length]!
    TG_NEXT = { di, key: keys[(at + 1) % els.length]! }
    bringIntoView(el.closest('.day') || el, el, 'eWeek')
    el.focus({ preventScroll: true })
    return
  }
  const tgs = t.closest('.sgn.tg-block') as HTMLElement | null
  if (tgs && !protectedWeek()) {   // the quarantine keeps its own first word (the Fable-seat read, F3)
    e.preventDefault(); e.stopPropagation()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    const sel = tgs.querySelector('select[data-signday]') as HTMLSelectElement | null
    if (sel) { refuseForTime(+sel.dataset.signday!, 'sign'); notify() }
    return
  }
  /* per-day publish toggle — edit page only; the view page renders .dbeak.ro
     which carries no data-beak at all */
  const beak = t.closest('button[data-beak]') as HTMLElement | null
  if (beak) {
    e.stopPropagation()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    /* §9: the beak only ever FIRST-approves — html.ts emits data-beak only on a
       never-published day (a published day shows an inert stamp). setDayApproved
       is itself a no-op on an already-published day, so this is safe regardless. */
    const di = +beak.dataset.beak!; commitSetDayApproved(di, true); notify(); return
  }
  /* per-day AL publish — same gate */
  const alp = t.closest('button[data-alpub]') as HTMLElement | null
  if (alp) {
    e.stopPropagation()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    /* never publish while previewing a frozen version — it would publish the LIVE
       copy, not what's on screen (A3, Codex PS-001); the button is hidden under a
       preview, this guards a stale click. */
    if (view.DPREV.has(+alp.dataset.alpub!)) return
    commitPublishALDay(+alp.dataset.alpub!); notify(); return
  }
  /* [GLOBAL-UNDO] §6.4/§6.6 — the Unpublish button: retract the latest issued version
     to a working copy (a quiet correction). Same edit gate as publish; never while
     previewing (the button is hidden there, this guards a stale click). §6.6: if the
     day's OIL credits are already bid against, the FIRST tap arms + warns and the
     SECOND commits — so an admin can't silently strand a bid; a day with no clash
     unpublishes on one tap. commitUnpublish re-checks the role/preview gate itself. */
  const unp = t.closest('button[data-unpub]') as HTMLElement | null
  if (unp) {
    e.stopPropagation()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    const di = +unp.dataset.unpub!
    if (view.DPREV.has(di)) return
    /* LEAVE THE MODE FIRST (fix 5, Fable M11). Withdrawing a day changes what
       the whole day is — it stops paying — and the mode is a screen that says
       the day underneath does not move. Staying in it afterwards would leave
       every figure on it describing a document that has just been taken back. */
    view.setOilDay(null)
    /* the version the press leaves as the issued schedule — none when the Original comes off and the day is a draft
       again; the version before it when an amendment comes off, whose OIL pays again ([UNPUB-WARN-AL-RESTORES]) */
    const back = unpublishBackTo(di)
    const verName = (v: any) => (verLabel(v) === 'Original' ? 'the Original' : verLabel(v))
    if (oilCreditBidAgainst(di) && !view.unpubArmed(di)) {
      view.setUnpubArm(di)
      /* (owner D837 + D839, 14 Oct 26 — N4. "Heads up —" was an announcement and went; "are bid against" was not
         something anyone says and had two readings. "Already spent" is what the check above asks: taking this day's
         credit away would put a credited person's OIL balance below zero — leavewar/sync.ts oilCreditBidAgainst.)
         N4 is the Original's: the day becomes a draft and its credits go. An AMENDMENT withdrawn does not take the day's
         OIL away — the version before it pays again — so it says that, and warns only because that version credits less
         than has been spent ([UNPUB-WARN-AL-RESTORES], 20 Oct 26; N4's words kept whole for the case they describe). */
      const dow = DAYS[di]?.dow || 'this day', wl = verLabel(dayCurVer(di))
      HOOKS.toast(back == null
        ? `Some of ${DAYS[di]?.dow || 'this day'}’s OIL credits are already spent on the Leave War. Unpublishing withdraws them until you republish. Tap again to confirm.`
        : `Withdrawing ${wl} brings back ${verName(back)}’s OIL for ${dow}. Some of ${wl}’s OIL credits are already spent on the Leave War, and ${verName(back)} credits less. Tap again to confirm.`, 'warn')
      notify(); return
    }
    const armedWithdraw = oilCreditBidAgainst(di)       // the two-tap path: its OIL credits leave the war too
    view.setUnpubArm(null)
    const was = dayCurVer(di)                              // the version this press withdraws
    // Fable#4 — commitUnpublish refuses (silent CmdRefused) if the day has no
    // retractable latest version (e.g. an orphaned approved day whose snapshot won't
    // resolve). The gate can't see that, so surface the refusal rather than no-op.
    const r = commitUnpublish(di)
    if ((r as any).ok === false) HOOKS.toast('That day can’t be unpublished right now.', 'warn')
    else if (was != null) {
      /* UNPUBLISH SAYS WHAT IT DID ([AMEND-SMALL-SEEN] 1, 28 Sep 26 — AM15b: an action says what it did; it said nothing,
         only the tag changed). Worded from what came off (Fable F6): an ALn is withdrawn and its changes wait on the
         working copy again, with the version before it the issued schedule; the Original makes the day a draft again. */
      const dow = DAYS[di]?.dow || 'The day', wl = verLabel(was)
      const now = dayApproved(di) ? dayCurVer(di) : null
      /* THE WORDS (owner D837, 14 Oct 26 — N2, N3): a done thing, then sentences — each dash, semicolon and dot between
         two thoughts became a full stop or its linking word. The OIL sentence says "withdrawn", the word the warning on
         the tap before used for the same thing ("Unpublishing withdraws them"), and "republished", the app's word. */
      HOOKS.toast((verSeq(was) === 0 || now == null
        ? `${dow} unpublished. It is a draft again, and publishing reissues the ${wl}.`
        : `${dow}: ${wl} withdrawn. Its changes are back on the working copy as pending, and ${verLabel(now)} is the issued schedule. Publishing reissues ${wl}.`)
        + (!armedWithdraw ? '' : back == null
          ? ' Its OIL credits are withdrawn from the Leave War until it is republished.'
          : ` The Leave War credits ${verLabel(back)}’s OIL for the day until ${wl} is republished.`))   // the label as N3 names it, the sentence before (the read's F-1)
    }
    notify(); return
  }
  /* Only a keyboard click (detail 0) remembers the surface before the redraw detaches the button.
     A mouse or finger press passes null so it leaves focus and scrolling alone. */
  const bannerSurface = e.detail === 0 ? t.closest('#schedBoard, #eWeek') : null
  /* Back to live copy — the home button on the version cluster (owner, 16 Aug
     26). Pure view state, like the dropdown change: it clears the preview, no
     role gate and no history step. */
  const glv = t.closest('button[data-golive]') as HTMLElement | null
  if (glv) {
    e.stopPropagation()
    const di = +glv.dataset.golive!
    view.setDayPreview(di, null)
    notify()
    keysAfterBanner(bannerSurface, di)
    return
  }
  /* Keep editing — cancels an armed "Load onto working copy" confirm without
     touching the preview it is shown in. */
  const rcx = t.closest('button[data-restcancel]') as HTMLElement | null
  if (rcx) {
    e.stopPropagation()
    view.setRestArm(null, null)
    notify()
    keysAfterBanner(bannerSurface, +rcx.dataset.restcancel!, { button: 'restore' })   // [BANNER-OLD-FINDS] L1: back on Load
    return
  }
  /* Switch to this plan — from a draft preview, make that plan the live
     working copy (owner, 16 Aug 26). draftSelect stows the outgoing live day
     into its own draft entry first, so nothing is lost; afterSchedMutate is
     the single undo step, the same contract the rollback below carries. */
  const dgo = t.closest('button[data-draftgo]') as HTMLElement | null
  if (dgo) {
    e.stopPropagation()
    if (!canEditSched() || !(view.CURPAGE === 'editsched' || view.SBDAY != null)) return
    /* a protected (unsupported/wrong-week) book is read-only — the preview stays
       viewable but its "Switch to this plan" is inert (P2-REV2-02). Engine
       draftSelect also refuses, but gating here keeps the misleading "no longer
       available" toast off a button that is merely frozen. */
    if (protectedWeek()) return
    const di = +dgo.dataset.draftgo!, id = dgo.dataset.draftid!
    /* ONE ACT, ONE SENTENCE ([REQ-DOOR-WORDS] 1, 28 Sep 26 — Fable's F4 on D175's branch). The banner used to run its own
       draftSelect and word the switch its own way ("Monday switched to plan B — this is now the live schedule"), without
       the plans menu's pending tail ("· 2 differences from ORIG pending") — the same act said two ways. It now runs the
       menu's one body, board.ts switchDraft — its sentence, its log line, its already-live refusal. The gates above stay
       here, so a frozen button is inert rather than saying the plan has gone (Fable F13); a plan that really is gone is
       told so here and only then (switchDraft's false has several reasons — Astra 10). */
    if (!dayDrafts(di).some((x: any) => x.id === id)) {
      HOOKS.toast('That plan is no longer available', 'warn')
      notify()
      keysAfterBanner(bannerSurface, di, { refused: dgo })
      return
    }
    const switched = switchDraft(di, id, bannerSurface)
    notify()
    if (switched) keysAfterBanner(bannerSurface, di)
    return
  }
  /* "Load onto working copy" — a ROLLBACK: that issued version becomes the
     live working copy immediately, marks and all. Unpublished edits on the day
     are discarded (the toast says how many); the issued versions themselves
     stay frozen, and later ALs keep their dropdown records. Because the load
     discards edits, when the day has any it takes a confirming second tap
     (owner, 16 Aug 26 — the one deliberate confirm in the app): the first tap
     arms restArmed, the second on the same version loads. */
  const rst = t.closest('button[data-restore]') as HTMLElement | null
  if (rst) {
    e.stopPropagation()
    if (!canEditSched() || !(view.CURPAGE === 'editsched' || view.SBDAY != null)) return
    if (protectedWeek()) return   // read-only quarantine — recovery is inert (P2-REV2-02); loadVersionToWorkingCopy also refuses
    /* never for a draft ('d:<id>') — the banner renders "Switch to this plan"
       for one, not this button, but a stale element must not roll a stowed
       draft blob over the live day either: switching drafts is draftSelect's
       job (data-draftgo above), which stows the outgoing day first */
    if (String(rst.dataset.rver || '').slice(0, 2) === 'd:') return
    const di = +rst.dataset.restore!
    const ver = rst.dataset.rver!   // a verId string — carried through verbatim, no numeric coercion (P2-04)
    /* the divergence at risk is the live delta vs the CURRENT issued version
       (P2-R2-06): with the canonical-delta trigger a day can carry real changes
       and ZERO pending marks (a canonical-only edit / reorder / input filing), so
       the dirty-check reads dayDiscardCount (the delta) — a live pending count
       would silently bypass the confirm and discard that work. ONE authority, so
       the confirm button and this handler can never disagree (P2-IMPL-09).
       Captured HERE, before loadVersionToWorkingCopy swaps the day (and outside
       any withDaySnap that would zero it). */
    const nd = dayDiscardCount(di, ver)   // the hides half is counted against the version being loaded
    /* already the current version with nothing diverging — close the preview
       without a history step. NOT when the version holds a row the load must leave out (D175): the day then differs
       from it by exactly that row, so "already at" would be untrue beside its "1 pending" — the load runs (nothing to
       discard, so no confirm) and its sentence says which request stayed out and where it stands */
    const vsnap = daySnapOf(di, ver)
    if (String(dayCurVer(di)) === String(ver) && nd === 0 && !(vsnap && rowsLeftOut(di, vsnap.d).length)) {
      view.setDayPreview(di, null)
      /* …and when all that is pending is a member's input, "already at" alone reads untrue beside its "1 pending": say
         the input stays pending (Fable F5; found by the host's walk, 26 Sep 26 — the load never ran, so its own
         sentence could not say it) */
      HOOKS.toast(`${DAYS[di].dow} is already at ${verLabel(ver) === 'Original' ? 'the Original' : verLabel(ver)}.` + inputsLeftSaid(di))   // (D863: sentences)
      notify()
      keysAfterBanner(bannerSurface, di)
      return
    }
    /* the confirm gate: with real unpublished divergence on the day, arm on the
       first tap and wait for the second on the same version. Any navigation
       (dropdown change, Back to live) clears the arm via setDayPreview. */
    if (nd > 0 && !view.restArmed(di, rst.dataset.rver)) {
      view.setRestArm(di, rst.dataset.rver)
      notify()
      keysAfterBanner(bannerSurface, di, { button: 'restcancel' })   // [BANNER-OLD-FINDS] L1: on Keep editing, the safe answer
      return
    }
    view.setRestArm(null, null)   // consume the arm before loading
    if (view.ARM && view.ARM.di === di) view.disarmSlot()   // the load may remove the armed row
    const replaced = nd   // working-copy changes about to be replaced
    /* what the load PUTS BACK that still needs an OIL answer is read before it and told after it (owner D818, D862) —
       the one reading the plan switch shares (ui/oilputback.ts — D865) */
    const oilAfter = oilPutBackWatch(di)
    if (!loadVersionToWorkingCopy(di, ver)) {
      HOOKS.toast('That version is no longer available', 'warn')
      notify()
      keysAfterBanner(bannerSurface, di, { refused: rst })
      return
    }
    view.setDayPreview(di, null)
    view.afterSchedMutate()
    /* loadVersionToWorkingCopy swaps the whole day object, so nothing passes
       through the funnel — the sentence is the record, as it is for a removed
       line. It loads onto the WORKING COPY only: the issued schedule the view
       page shows is untouched (SCHED.cur unchanged) until a new AL is published,
       which is the whole point of the reword from the old instant rollback. */
    /* the requests the load could not put back as that version had them — each also covers another published day,
       or its row stands on another day (D98 applied without moving another day: AM1; Fable F3) — are named, so a
       day that still reads pending says why */
    const left = LOADLEFT.length
    /* …and a request whose one row the version took away is off the programme on the other days it covers too — named,
       never silent (walker B3) */
    /* THE NOTE IS SHORT PLAIN SENTENCES (owner D863, 15 Oct 26 — "Shorten it"): what the day is back to; what viewers
       still see; what else came back or stayed out, each in a sentence of its own; and (below) how many inputs need an
       OIL answer. The count of unpublished edits replaced is no longer said: the button just pressed to confirm the load
       said "Discard N edits & load". (The long form it replaced: "<day>: <version> loaded onto the working copy —
       viewers still see … until you publish · N unpublished edits replaced · …".) */
    const the = (v: any) => { const l = verLabel(v); return l === 'Original' ? 'the Original' : l }
    const FULL: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }
    const dayList = (ds: string[]) => ds.map(d => FULL[d] || d).join(' and ')
    const said = `${DAYS[di].dow} is back to ${the(ver)}.`
      + (dayApproved(di) ? ` Viewers still see ${the(dayCurVer(di))}.` : '')
      + (left ? ` ${left} request${left === 1 ? ' stays' : 's stay'} as filed because ${left === 1 ? 'it covers' : 'they cover'} another day.` : '')
      /* each request that came back onto (or went off) the programme with its row, by its own name, and the other days
         that read it too */
      + loadMovedNow().map(m => { const x: any = (INPUTS as any[]).find((r: any) => String(inpId(r)) === m.id); const what = x ? inpLabel(x) : 'A request'
          /* landed by the working-out on a day it never stood on ([LOAD-MOVES-ROW-DAY], a question for him): "now", not "again" */
          return m.moved ? ` ${what} is on ${dayList(m.days)}'s programme now, pending there.` : m.on ? ` ${what} is on ${dayList(m.days)} again too.` : ` ${what} is off ${dayList(m.days)} too.` }).join('')
      /* …and a row the version held for a request that now stands on another day stayed out — one request, one row (D175) */
      + rowsLeftSentences(ROWSLEFT)
      /* …and a member's input changed since the day was issued, which stays pending (a member's record is his — Fable F5) */
      + inputsLeftSaid(di)
    /* …AND HOW MANY OF THE INPUTS IT PUT BACK STILL NEED AN OIL ANSWER — with the one list of them opened for the days
       that need it (owner D818, 13 Oct 26 — "B"; D862). The load is made, then says so: ui/oilputback.ts. */
    const need = oilAfter()
    if (need) noteOilPlan(bannerSurface, di)
    const saidAll = said + oilNeedSaid(need)
    logAction(di, saidAll)
    HOOKS.toast(saidAll)
    notify()
    keysAfterBanner(bannerSurface, di)
    return
  }

  /* the edit week's own entry into day templates (owner, 15 Aug 26) — the
     day-sign strip's "Templates" button (html.ts). Opens the exact same
     picker the board's own "Templates" control does (board.ts's dayTplMenu,
     exported for this one call site) so applying/saving a template behaves
     identically from either surface — there is one picker, not two that could
     drift. Different data attribute from the board's own data-daytpladd
     deliberately: the board's button is handled by boardMbtn (scoped to
     #sbBoard, requires `.mbtn`), which this button is not part of, so a
     shared attribute name would either need both handlers to agree on a
     class it doesn't carry or risk one click opening the menu twice. */
  const dtOpen = t.closest('[data-daytplopen]') as HTMLElement | null
  if (dtOpen) {
    e.stopPropagation()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    dayTplMenu(dtOpen, +dtOpen.dataset.daytplopen!)
    return
  }

  /* the PLANS SELECTOR (owner, 15 Sep 26) — the ONE white button on both the
     week day head and the board sign strip opens board.ts's planMenu. Unlike
     Templates (week-only, data-daytplopen) this one attribute serves BOTH
     surfaces: routeClick is document-level, so it catches the selector wherever
     it renders, and editMode() is true on the edit week AND while the board is
     open for editing — so no split attribute or second handler is needed. */
  const drOpen = t.closest('[data-planmenu]') as HTMLElement | null
  if (drOpen) {
    e.stopPropagation()
    if (!canEditSched() || view.CURPAGE !== 'editsched') return
    /* and the same on the plans selector (fix 5, Fable M11): everything it
       offers — loading a saved plan onto the working copy, switching version —
       replaces the day the mode is describing */
    view.setOilDay(null)
    planMenu(drOpen, +drOpen.dataset.planmenu!)
    return
  }

  /* clear a day's sign-off */
  const sc = t.closest('[data-signclear]') as HTMLElement | null
  if (sc) {
    e.stopPropagation()
    /* read-only quarantine (P2-QREV/Fable-11): clearing a signature mutates the
       loaded week's SCHED and pushes history — inert on a frozen week, and the
       button can render from stale DOM after a role/preview change, so gate it. */
    if (!canEditSched() || protectedWeek()) return
    /* [ARCH-STACK] follow-up #1 (row D): route the sign-clear through a
       sched.signClear command (was HOOKS.histPush direct). histPush stays inside
       so the legacy persist runs; reflow outside. */
    /* its history line inside the command ([DRAFT-PENDING] — Fable F3 / Astra DP-07) */
    schedWrite(SCHED_TYPES.signClear, () => { signClear(+sc.dataset.signclear!); HOOKS.histPush(); logAction(+sc.dataset.signclear!, 'Sign-offs cleared', { sect: 'day' }) })
    HOOKS.reflow(); return
  }

  /* an EMPTY slot arms itself in edit mode; a FILLED puck falls through to
     the ordinary selection below (reference 2522-2526). The ARMED element is
     let through the emptiness guard: arm an empty cell, then fill its row by
     drag instead of a palette tap, and the guard used to make the ring
     untouchable — armSlot's own tap-again-to-put-down could never run, and a
     phone (no Escape key, no blank space to tap) wore the ring forever.
     A PLACEHOLDER-filled slot arms exactly like an empty one (owner, 13 Aug
     26): a placeholder means "someone still needed here", so tapping it goes
     straight to finding that someone — the palette tap then replaces the
     placeholder. Only a REAL person's puck falls through to selection.

     An Unavailable row's seat (data-inpseat) is the one exception to "a real
     puck blocks arming": it is ALWAYS occupied — that is the whole point of
     the row — so waiting for it to go empty would mean it could never arm at
     all, and "even down to changing the puck" (owner, 14 Aug 26) needs it to.
     Its key is 'iu:<iid>' (engine/keys.ts's keyDay still parses a day out of
     it — there is none, so it reads -1, same as any other dayless text key)
     rather than the funnel grammar slotVal/isSpecial understand, so it skips
     both of those reads and always offers to arm. */
  const slot = t.closest('.seat[data-slot],[data-fill],[data-inpseat]') as HTMLElement | null
  const slotPuck = t.closest('.puck[data-person]') as HTMLElement | null
  const inpSeat = slot?.dataset.inpseat
  if (slot && HOOKS.editMode() && (inpSeat || !slotPuck || isSpecial(slotPuck.dataset.person))) {
    const key = inpSeat ? `iu:${inpSeat}` : (slot.dataset.slot || slot.dataset.fill)
    const base = String(key).replace(/\.\+$/, '')
    if (key && (inpSeat || view.armedKey() === key || !slotVal(base) || isSpecial(slotVal(base)))) {
      view.armSlot(key, slot); notify(); e.stopPropagation(); return
    }
  }

  /* A warning clicked from the board's issue list. It has to sit AFTER the
     arm-and-plant branch above — a board puck's chip is inside a palette-armed
     flow's line of fire — and it deliberately does not use focusWarn: that
     toggles, which is right for a list you are already looking at and wrong
     here, and it leaves DWOPEN alone. See jumpToWarn. */
  /* the phone board's Live checks header folds/unfolds its list (owner,
     8 Aug 26) — phone only: on desktop the side panel is always open and
     the header is inert */
  if (t.closest('[data-sbwtog]') && HOOKS.isPhone()) { toggleSbwarn(); notify(); e.stopPropagation(); return }

  /* the changes list, opened from the last line of that same checks panel
     while History is on (board.ts's boardWarnHTML). It sits ABOVE the
     .wln[data-wdi] branch below because it is a .wln too and carries no
     data-wdi — matched by its own attribute rather than by elimination, so a
     future warning row without an index cannot fall into it. Opens on the
     whole week; the dialog's own filter narrows it to a day. */
  /* hideHistBub first: on a phone the bubble is still up from the tap that
     raised it (it times out, it does not wait for a pointer to leave), and a
     bubble hanging over the board behind the list it just opened is clutter
     even now that it can no longer cover it. The COVERING was the original
     reason for this line and is no longer what stops it — `.histbub` sits
     below `.modal` in the stack since the stacking fix (scheduler.css), which
     is what covers the other seven boxes this one call site never did. */
  /* (the board's "☰ Edit history · N changes" line is gone — the changes window is the list, [DRAFT-PENDING] D168) */

  /* HIDE a specific warning, or flag it again (owner, Aug 26 — "turn off that specific warning advisory … but if things
     change that warning will appear again"; [WARN-HIDE-KEPT], owner D469, 1 Oct 26 — kept with its day for everyone
     until someone flags it again). A scheduler's alone, keyed by the warning's CONTENT (view.warnMuteKey) so it comes
     back by itself when validate() next writes a different warning. Caught ABOVE the .wln jump so the tap never also
     pans to its puck. */
  /* THE MISSING LEAVE WAR PERIOD, CREATED FROM THE SCHEDULE (owner's ruling
     D19, 22 Sep 26). The day says a period for that year does not exist and
     that nothing can be paid for it; this is the way out sitting beside the
     reason. It is made with nothing open for bidding and takes him to the Leave War,
     on the period just made (M1, A-F3) — opening its dates for bidding is his own
     act, never something a schedule screen does behind him (D1177). */
  const mkp = t.closest('[data-mkperiod]') as HTMLElement | null
  if (mkp) {
    e.stopPropagation()
    if (!canEditSched()) { HOOKS.toast('Only a scheduler can create a Leave War period', 'warn')   /* (the app's name — his D2521 S3) */; return }
    const yr = String(mkp.dataset.mkperiod || '')
    /* ASKED FIRST, ONE CARD, BEFORE ANYTHING IS MADE (G1-fix3 item 4 — the third reads' Opus F1 step 3, Fable F2 step 3; his
       D3349, D3436 "one press, one question"): the new period put on screen drops "Selected days" or the Required panel, kept
       across the page change (D3442 reading 8), and the page change loses the schedule's own forms — so where either would
       lose two boxes, one "Discard what you typed?" at this button names them all (leavewar/ui/sheetask.ts askWarSwitch,
       `alsoPage`); Keep editing — nothing created, nothing moved; Discard — the forms closed, then made, the Leave War on it,
       his answer carried to the page door so it asks nothing more. Nothing at risk: at once, as before.
       A PERIOD THAT WILL NOT BE MADE ASKS NOTHING (G1-fix4 item 1 — the fourth reads' Fable F1, Opus F1, the security read's
       S2 and aside A): a year another period already reaches is refused at once, its note said, nothing asked, nothing
       closed (before, Discard closed "Selected days" and only then was the period refused). The same test and his right to
       edit the schedule are the ask's `still`, judged again after his Discard BEFORE anything closes: a right gone or a
       period made meanwhile closes nothing and makes nothing. The checks inside stay, as the belt */
    const refused = (made: string) => {
      if (made === 'overlap') HOOKS.toast(`A leave war already covers part of ${yr}. Open the Leave War and extend it instead.`, 'warn')
      else HOOKS.toast(`The ${yr} period could not be created`, 'warn')
    }
    const problem = createOilPeriodProblem(yr)
    if (problem) { refused(problem); return }
    /* (a period made meanwhile, found after his Discard: its note said then too, nothing closed — G1-fix5 item 4, the fifth
       reads' Opus F4; a right gone alone stays silent, as the pick's — every period is every user's to view, so the note
       tells nobody anything his rights hide) */
    const refusedNow = () => { const p = createOilPeriodProblem(yr); if (p) refused(p) }
    askWarSwitch({ differs: true, at: mkp, alsoPage: true, refused: refusedNow, still: () => canEditSched() && !createOilPeriodProblem(yr) }, pass => {
      if (!canEditSched()) return
      const made = createOilPeriodFor(yr)
      if (made === 'created') {
        HOOKS.toast(`The ${yr} Leave War period is created. Open its dates for bidding here.`, 'ok')
        showPeriodOf(`${yr}-01-01`)
        /* …on the grid, where its "Open for bidding" is (the fresh Opus read of [LW-RETURN-KEEPS-SEARCH], F3): a war left
           from Balances keeps Balances up since his D3606, and "here" pointed at nothing on screen */
        showWarGrid()
        /* (through the page door — step K6, R5 (b): a page always offered here, so it goes as before) */
        setPage('leavewar', pass); notify()
      } else refused(made)
    })
    return
  }
  const wo = t.closest('[data-woff]') as HTMLElement | null
  if (wo) {
    e.stopPropagation()
    if (!canEditSched()) { HOOKS.toast('Only a scheduler can hide a warning', 'warn'); return }
    /* THE WARNING BY ITS KEY, NEVER BY ITS PLACE IN THE LIST (Opus's find on [INTIME-GLUED-TIME], 23 Dec 26): a box left on
       the way to this ✕ saves, the day is checked again and the list behind the button has moved — the ✕ pressed then hid
       another warning, for everyone (D469). Drawn and found with hideKey alone: warnMuteKey, below, may name an item by an
       id it has just made, which the drawn key never had. */
    const di = +(wo.dataset.woff || '').split('.')[0]!
    const g = view.displayedByDay(di), w = ((g && g.warns) || []).find((x: any) => hideKey(x) === wo.dataset.wkey)
    if (!w) HOOKS.toast('That warning is no longer raised on this day', 'warn')
    else {
      /* [ARCH-STACK] follow-up #1 (row E): the toggle is a sched.warnMute command. schedWriteValue carries back the
         `shown` bool the toast reads (R2-11). WARNOFF rides the baseline, so the command captures the hide as a
         sched.mutes change. histPush kept below, in its old spot.
         The command carries WHAT was hidden, in words (its `detail` — engine/warnhide.ts hideDetail) — the change
         history's line and the Undo label are written from it, never from the stored key, which holds ids
         ([WARN-HIDE-KEPT]; state/changelines.ts, undo/describe.ts). */
      const key = view.warnMuteKey(w), names = (w.who || []).map((id: any) => PEOPLE[id] ? PEOPLE[id].cs : id).join(', ')
      const words = `${names}${names ? ' — ' : ''}${w.msg || ''}`
      const shown = schedWriteValue(SCHED_TYPES.warnMute, () => view.toggleWarnOff(key), { key: hideDetail(!w.off, di, words) })
      /* (owner D838 + D839, 14 Oct 26 — N15: "if the day changes" was read as "when tomorrow comes".) The note says how
         THIS hide is kept — by the warning's words, or, for a conflict or an "Overlaps standby" line, by its man and two
         items (his D2856, D2943): engine/warnhide.ts hideNote, beside the key it describes. */
      HOOKS.toast(shown ? 'Warning flagged again' : hideNote(w), 'ok')
      /* a mute is an undo step now (owner, Aug 26 — "when I click undo I should
         revert my hidden warning changes"): WARNOFF rides the history snapshot,
         so push one after toggling. toggleWarnOff no-ops for a non-scheduler and
         returns false, but the canEditSched guard above already refused those. */
      HOOKS.histPush()
    }
    notify(); return
  }
  /* make a scheduler note public / scheduler-only (owner, Aug 26). Caught before
     the text-cell routing below so tapping the header chip never opens an editor.
     Admin-gated at the write path. An undo step since D1588: the choice is the day's own, saved and shared. */
  const npb = t.closest('[data-notepub]') as HTMLElement | null
  if (npb) {
    e.stopPropagation()
    if (!canEditSched()) { HOOKS.toast('Only a scheduler can change this', 'warn'); return }
    /* saved with the note, for everyone (D1588): one command of its own, so Undo names it, and the note's own pending mark,
       which a published day reads until the next amendment carries the choice out (D1592) */
    const k = npb.dataset.notepub!
    /* the step's own note says which note and which way (the bug check of 3 Nov 26): the change history writes its line
       from it (state/changelines.ts) — the press wrote none, only its Undo and Redo did — and Undo's words read it */
    const detail = JSON.stringify({ note: k, public: !view.notePub(k) })
    const ndi = +k.slice(k.lastIndexOf(':') + 1)
    /* …and the sweep every schedule edit runs, which drops the note's pending mark once it stands as it went out (the code
       read of 3 Nov 26: pressed twice, or an empty note made public, it kept "Edited — goes out as AL1" with nothing waiting) */
    const on = schedWriteValue(SCHED_TYPES.notePub, () => { const v = view.toggleNotePub(k); noteChange(k); reconcileIssuedMarks([ndi]); return v }, { key: detail })
    HOOKS.histPush()
    /* ON A PUBLISHED DAY THE CHOICE WAITS (D1592; the bug check of 3 Nov 26): "Note now shows on the view-only schedule" was
       untrue there — the view-only schedule keeps the day as it went out until the amendment. While it waits, the note
       says so; put back as it went out, nothing waits and the plain words stand (N16, as approved). */
    const waits = dayApproved(ndi) && dayDelta(ndi).some((d: any) => d.addr === k)
    HOOKS.toast(waits ? (on ? 'Note made public. It goes out with the next amendment.' : 'Note made scheduler-only. It goes out with the next amendment.')
      : on ? 'Note now shows on the view-only schedule' : 'Note is scheduler-only again', 'ok')
    notify(); return
  }

  const wl = t.closest('.wln[data-wdi]') as HTMLElement | null
  if (wl) { jumpToWarn(+wl.dataset.wdi!, +wl.dataset.wix!); e.stopPropagation(); return }

  /* The flag chip is NOT a navigation surface (owner, 7 Aug 26 — it used to
     jump to the person's worst warning, so the chip and the puck body gave
     two different views of the same problem). It falls through to the puck
     branch below and selects the person, whose flagged days open narrowed to
     him anyway — the chip, like the ring, is part of the puck. The surfaces
     that still navigate to a single warning are the lists: the week's issue
     rows, the day-detail panel and the board's Live checks. */

  /* click a puck → select that person: every copy of the name lights blue,
     and their issue boxes open */
  const pk = t.closest('.puck[data-person]') as HTMLElement | null
  if (pk) {
    /* queueHold, NOT setTimeout (owner, 7 Aug 26: "the page jitters") — a
       timeout runs after the browser has painted the shifted layout, so one
       frame showed the leap before the scroll snapped it back. The queue is
       drained by refreshHighlights at the end of the same task that swaps
       the day markup, so the displaced frame is never painted at all. */
    queueHold(holdPuckStill(pk))
    view.selectPerson(pk.dataset.person, !!pk.closest('.week'))
    notify()
    /* on the board, a click on a flagged puck also snaps the checks panel to
       that person's first warning (owner, 26 Aug 26) — the panel re-renders with
       the `.pksel` rows on the notify above, so the scroll waits a task */
    if (view.SBDAY != null && pk.closest('#sbBoard')) setTimeout(scrollBoardWarnToSel, 0)
    e.stopPropagation(); return
  }

  /* a week chip (the seg strips and the drawer share this) — LOADS that week's
     schedule now (Jul 13 seed / Jul 20 second week / a blank editable week for
     the rest), resetting the per-week publish + history state so nothing bleeds
     across weeks. loadWeek does the setCurWeek, model swap, revalidate and
     notify; #dateVField is uncontrolled (Shell.tsx defaultValue) so its value is
     set by hand. */
  const wk = t.closest('[data-wk]') as HTMLElement | null
  if (wk) {
    loadWeek(wk.dataset.wk)
    const f = document.getElementById('dateVField') as HTMLInputElement | null
    if (f) f.value = wk.dataset.wk!
    setDrawer(false); return
  }

  /* the Traffic button on a wave → the airspace popup */
  const air = t.closest('[data-air]') as HTMLElement | null
  /* the version a frozen face drew the button in, if any — the window reads that version, read only ([TRAFFIC-FROZEN]) */
  if (air) {
    setAirKey(air.dataset.air!, air.dataset.airver || null)
    /* a standby wave has no Traffic: the button is one drawn before the title just left turned the wave (D4459) */
    const [di, gi] = air.dataset.air!.split('|')
    if (isStandalone(airWaves(+di!)?.[+gi!])) setAirKey(null)
    notify(); return
  }

  /* THE DAY NAME on the EDIT week loads that day's crew into the aircrew panel
     (owner, 15 Aug 26). The panel used to follow only the left-most scrolled
     day, so on a wide screen the last days of the week could never reach the
     left edge and their crew was unreachable. Clicking the day NAME points the
     panel at it directly; the DATE beside it still opens the board (the .dt
     kept sb-open). Edit-page gated, like the board open just below. Hide the
     edge hint if it was up — the scheduler just learned the gesture. */
  const cd = t.closest('[data-crewday]') as HTMLElement | null
  if (cd && canEditSched() && view.CURPAGE === 'editsched') {
    pickRosDay(+cd.dataset.crewday!)
    e.stopPropagation(); return
  }
  /* the ‹ › arrows on the panel header step the crew day the same way, so a day
     that cannot be scrolled to the left edge is still reachable. Clamped to the
     week; stepping from ROSDAY, which is the palette's day whenever it is drawn
     (the arrows render only when no slot is armed). */
  const cstep = t.closest('[data-crewstep]') as HTMLElement | null
  if (cstep && canEditSched() && view.CURPAGE === 'editsched') {
    const n = DAYS.length || 1
    pickRosDay(Math.max(0, Math.min(n - 1, view.ROSDAY + (+cstep.dataset.crewstep!))))
    e.stopPropagation(); return
  }

  /* a day head on the EDIT week opens the scheduler board (edit-page gated) */
  const sbo = t.closest('.sb-open[data-sbday]') as HTMLElement | null
  if (sbo && canEditSched() && view.CURPAGE === 'editsched') { openScheduler(+sbo.dataset.sbday!); e.stopPropagation(); return }

  /* the ⓘ chip / day head → the read-only day-details panel */
  const dib = t.closest('[data-dayinfo]') as HTMLElement | null
  if (dib) { setDayPop(+dib.dataset.dayinfo!); notify(); e.stopPropagation(); return }

  /* an issue listed in the day-detail panel → open that day's issue box and
     snap to the guilty puck (the panel closes behind it) */
  const adv = t.closest('[data-adv]') as HTMLElement | null
  if (adv) {
    const a = String(adv.dataset.adv).split('.'), di = +a[0]!, ix = +a[1]!
    const g = view.displayedByDay(di), w = g && g.warns && g.warns[ix]; if (!w) return
    setDayPop(null)
    view.DWOPEN.clear(); view.DWOPEN.add(di)
    /* code/prevDi/leaveBy ride along exactly as focusWarn sets them — the
       previous-day trace must not depend on WHICH surface opened the warning */
    view.setWarnFocus({ di, ix, ids: (w.who || []).slice(), sev: w.sev, key: w.key, code: w.code, prevDi: w.prevDi, leaveBy: w.leaveBy })
    view.clearOtherHL()
    notify(); setTimeout(scrollToWarnFocus, 0); e.stopPropagation(); return
  }

  /* day strip → expand / collapse in place */
  const s = t.closest('[data-daywarn]') as HTMLElement | null
  if (s) { view.toggleDayWarn(s.dataset.daywarn); notify(); e.stopPropagation(); return }

  /* one warning → focus + snap to the guilty puck */
  const it = t.closest('.witem[data-wdi]') as HTMLElement | null
  if (it) {
    const di = +it.dataset.wdi!, ix = +it.dataset.wix!
    view.focusWarn(it.dataset.wdi, it.dataset.wix)
    /* Only snap if the focus really landed on what was clicked. focusWarn
       bails when the index no longer resolves — WARN is reassigned wholesale by
       every validate(), so a row rendered before an edit can outlive its
       warning — and scrolling anyway would fly the week off to whatever was
       focused BEFORE. The toggle-off case needs no guard: WFOCUS is null and
       scrollToWarnFocus returns on its own. */
    const landed = view.WFOCUS && view.WFOCUS.di === di && view.WFOCUS.ix === ix
    /* The cross-day crew-rest row is the one issue row whose warning lives on
       a DIFFERENT day than the row itself. It focuses that warning like any
       other — the breach is what is selected, and his pucks over there light —
       but the view stays where it was clicked and lands on the line that caused
       it (html.ts:dayTraceHTML). Patched onto the focus BEFORE notify() so one
       render covers it; the guard above already excludes the toggle-off and
       stale-index cases, which must not carry a pan of their own. */
    if (landed && it.dataset.wpk) view.setWarnFocus({ ...view.WFOCUS, panDi: +it.dataset.wpd!, panKey: it.dataset.wpk })
    /* …and every "Breaks <day>" line, the run-of-days one too, remembers the list it was tapped in, so closing that list
       lets the focus go ([TRACE-FOCUS-STAYS] — the run line carries no pan; state/view.ts toggleDayWarn) */
    if (landed && it.dataset.wld != null) view.setWarnFocus({ ...view.WFOCUS, listDi: +it.dataset.wld })
    notify()
    if (landed) setTimeout(scrollToWarnFocus, 0)
    e.stopPropagation(); return
  }

  /* step back one level: drop the warning focus, stay on the person */
  const c = t.closest('[data-dwclear]')
  if (c) { view.clearWarnFocus(); notify(); e.stopPropagation(); return }

  /* THE MAIN/SPARE BADGE FLIP on a standalone line (owner, 24 Aug 26 — "can I
     have the option to change the line to SPARE from MAIN, vice versa") —
     html.ts's saRoleHTML renders the button on the week and the board alike,
     and this one branch serves both. The flip is engine-visible, not a label
     rename: scSpare/saExempt stop (or start) exempting the line and dayCount
     stops (or starts) counting it, so it goes through afterSchedMutate the
     way CX does, and the `st:` line key carries the pending mark into the
     next AL exactly like a stores change on the same cell. */
  const sr = t.closest('[data-sarole]') as HTMLElement | null
  if (sr && HOOKS.editMode() && canEditSched()) {
    const [di, gi, li, ai] = sr.dataset.sarole!.split('.').map(Number)
    const w = DAYS[di!]?.waves[gi!], a = w?.formations[li!]?.aircraft[ai!]
    if (a && isStandalone(w)) {   // not on a wave its title has just turned back to a flying one (D4459)
      const was = a.role || (a.spare ? 'SPARE' : 'MAIN')
      a.spare = !a.spare
      a.role = a.spare ? 'SPARE' : 'MAIN'
      markEdit(`fr:${di}.${gi}.${li}.${ai}`, was, a.role, 'role')   // fr:, not st: — the role lives in the row's fr: composite (restore.ts); st: is reconciled away on a published day (the read's F1)
      view.afterSchedMutate(); notify()
      /* a row that flies stays fully checked as either role ([STANDBY-FLIES], D1045) — the note must not say otherwise */
      const fl = saFlies(DAYS[di!].waves[gi!], DAYS[di!].waves[gi!].formations[li!], a)
      HOOKS.toast(a.spare
        ? (fl ? 'Line is SPARE now: it flies, so it is still fully cross-checked' : 'Line is SPARE now: standing by, checked for availability and currency only')
        : 'Line is MAIN now: fully cross-checked', 'ok')
    }
    e.stopPropagation(); return
  }

  /* THE FLIES CHIP — a standby row ticked to fly by hand ([STANDBY-FLIES], owner D1061, D1064, 19 Oct 26). The board
     draws it as a button only where the tick is the row's own (a shift with its B or R typed flies whole and its chip is
     no button — D1046: such a row is taken out with CX). One tap ticks, another takes it off. Written as the MAIN/SPARE
     flip above is — an engine-visible change, through afterSchedMutate, marked on the row's fr: key so a published day
     reads pending and it rides the next amendment (restore.ts carries a.fly in the row's composite). No passing note:
     the chip itself, lit or dashed, is the feedback (D850). */
  const sf = t.closest('[data-safly]') as HTMLElement | null
  if (sf && HOOKS.editMode() && canEditSched()) {
    const [di, gi, li, ai] = sf.dataset.safly!.split('.').map(Number)
    const w = DAYS[di!]?.waves[gi!], f = w?.formations[li!], a = f?.aircraft[ai!]
    if (a && w && isStandalone(w) && !saTyped(f)) {
      const was = a.fly ? 'Flies' : 'Standing by'
      if (a.fly) delete a.fly; else a.fly = true
      markEdit(`fr:${di}.${gi}.${li}.${ai}`, was, a.fly ? 'Flies' : 'Standing by', 'fly')   // the tick lives in the row's fr: composite (the read's F1)
      view.afterSchedMutate(); notify()
      /* the redraw replaces the chip: a keyboard press keeps the keyboard on it (walker A, 19 Oct 26 — a second Enter
         needed a re-Tab); a mouse or finger press (detail > 0) leaves focus where the browser puts it */
      if (e.detail === 0) { const k = sf.dataset.safly!; requestAnimationFrame(() => (document.querySelector(`[data-safly="${k}"]`) as HTMLElement | null)?.focus()) }
    }
    e.stopPropagation(); return
  }

  /* a stores chip click removes that config (edit mode) — chips only render
     when on now, so a click can only ever be a removal. NO return: the
     blank-space clear below still sees the click, as it always has. */
  const st = t.closest('[data-store]') as HTMLElement | null
  /* pressed straight from the title that has just turned its wave SC, AVALON or BB: a standby wave shows no stores, so none is
     taken off unseen, and C opens no box (D4425, D4459) */
  const stOff = (k: string) => { const [di, gi] = k.split('.'); return isStandalone(DAYS[+di!]?.waves?.[+gi!]) }
  if (st && HOOKS.editMode() && !stOff(st.dataset.store!)) {
    const [di, gi, li, ai, k] = st.dataset.store!.split('.')
    const a = DAYS[+di!].waves[+gi!].formations[+li!].aircraft[+ai!]
    /* [ARCH-STACK] follow-up #1 (row G, R2-02): route this loadout write through
       a sched.stores command — same escape as the popup toggle above. notify()
       stays outside. */
    schedWrite(SCHED_TYPES.stores, () => {
      a.opts = a.opts || {}
      const stWas = storesText(a.opts), svWas = storesValue(a.opts)   // before the toggle — see the popup's own branch
      a.opts[k!] = !a.opts[k!]; markEdit(`st:${di}.${gi}.${li}.${ai}`, stWas, storesText(a.opts), { pl: 'stores', pv: [svWas, storesValue(a.opts)] })
      reconcileIssuedMarks()   // as the popup's own branch
    })
    notify()
  }

  /* C opens the stores popup — a body-level box mirroring waveMenu */
  const stCfg = t.closest('[data-stcfg]') as HTMLElement | null
  if (stCfg && HOOKS.editMode() && !stOff(stCfg.dataset.stcfg!)) { openStoresMenu(stCfg, stCfg.dataset.stcfg!); e.stopPropagation(); return }

  /* Clicking ANY blank area un-clicks everything (owner, 15 Aug 26 — a blank
     click "beside the edit schedule date or above" left the pucks lit). The
     reference scoped this to the three page bodies, so a click on the topbar,
     the title row's gutters or the shell's own margins fell outside it and the
     selection survived. The scope is the whole app shell now (`#shell` wraps
     the topbar and every page; the board `#schedBoard` is its own overlay
     sibling), and the exclusion list — the reference's, plus `.modal`/`.drawer`
     for the overlays that now sit inside the widened scope — still protects
     every interactive control.
     THREE LAYOUT CONTAINERS LEFT THE LIST (owner, 15 Aug 26 — he circled the
     blank right-hand halves of the DRAFT banner, the day header and the
     sign-off strip and said a tap there still didn't clear). `.schedbanner`,
     `.day-head` and `.signoff` are mostly empty width wrapping a few controls,
     so excluding the whole container turned each into a large dead zone. They
     are gone; the real controls inside them are protected on their own — the
     day name in edit mode (`[data-crewday]`, picks the crew day) and in view
     mode (`[data-dayinfo]`, opens day details), the edit-mode date (`.sb-open`,
     already listed), every sign-off pill (`.sgn` — its `<select>` is stretched
     over the whole label, so the tap target is usually the select, but the
     label's own padding is guarded here too), and the buttons/selects the base
     list already covers.
     THE BOARD'S SIGN-OFF STRIP (`.sb-sign`) LEFT THE LIST TOO (owner, 31 Aug 26 —
     "click on an empty space [on the scheduler board] … it doesnt deselect all
     pucks"). It is the board's own version of the exact same dead-zone the three
     week containers above had: a big grey panel that is mostly empty width around a
     few stretched `<select>`s and the Publish / ⓘ buttons, so excluding the whole
     container turned its empty area — the largest expanse of blank space on the
     board — into a place a tap did nothing. The controls inside it are each guarded
     on their own: the four `<select>`s (base `select`), Publish and the AL button
     (`button`), the ⓘ (`.dinfobtn` / `[data-dayinfo]`) and the pill labels
     (`.sgn`). The board's TOP BAR (`.sb-top`) stays listed — it is a dense 43px
     action strip with no real empty expanse, and its search box and day chips carry
     their own tap semantics. The board still draws no `.day-head`/`.schedbanner`. */
  const pg = t.closest('#shell,#schedBoard')
  /* a lit store is a button for an iPhone's sake (ui/html.ts), and its press lets a lit name go as it always has */
  if (pg && !t.closest('a,button:not([data-store]),input,select,textarea,[contenteditable="true"],'
    + '.fchip,.puck,.seat,.rpuck,.ros-tab,.ros-arm,.sb-slot,[data-fill],[data-slot],'
    + '.dwbox,.pillbtn,.sb-open,.dinfobtn,.airpop,.alpanel,'
    + '.sb-top,.hscroll,.week-nav,.modal,.drawer,'
    /* the side column's two grips — its width (D1113) and the issues / crew split — are controls, not blank space: letting
       go of a drag on them must not drop the seat being planned or the selection (the walk of 21 Oct 26 —
       [BOARD-SIDE-WIDTH]; the split's grip had the same gap since it was built) */
    /* the app's switch (`.lgmix` — the Logic page's, and the board's "No OIL earned", D1782): a press on its words is a press
       on the switch, as `.sgn` is for the sign-off pills; without it the words' own click dropped the picked man, the
       search and the highlights while a press on the slider kept them (F2 of the Opus code read, 8 Nov 26) */
    + '[data-crewday],[data-dayinfo],.sgn,.lgmix,[data-sidegrip],[data-wsplit]')) {
    let any = false
    if (view.ARM) { view.disarmSlot(); any = true }
    if (view.SELID || view.WFOCUS || view.PFOCUS || view.DWOPEN.size) {
      /* an expanded warning box (DWOPEN) or a selection's issue boxes (SELID)
         is about to close above the reader — hold the view before it does.
         Not on the board: its warning list scrolls in its own capped panel, so
         nothing above the viewport moves, and the week behind the overlay must
         not be scrolled from under it. */
      if (view.DWOPEN.size && !t.closest('#schedBoard')) queueHold(holdViewStill([...view.DWOPEN]))
      view.selDrop(); any = true
    }
    /* ...and the HIGHLIGHT chips and the search with them (owner, 10 Aug 26 —
       "every puck should be deselected"). These light pucks exactly as a
       selection does, but they used to survive a blank click, so a man could
       clear the board and still be looking at a lit week with no idea what was
       holding it. The search box is an UNCONTROLLED input, so its DOM value
       has to be wiped by hand — clearing only the state would leave a box
       reading "bane" with nothing lit, which is worse than not clearing at
       all. The chips redraw themselves from HLSET on the notify below. */
    if (view.HLSET.size || view.SEARCH) {
      view.clearOtherHL()
      document.querySelectorAll('#searchV,#searchE,#searchB').forEach((el: any) => { el.value = '' })
      any = true
    }
    if (any) notify()
  }
}
