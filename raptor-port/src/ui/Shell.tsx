/* The app frame: topbar, nav, and the pages. Markup mirrored 1:1 from the
   reference (#shell, .topbar, .page sections). Only the view-only schedule
   page is live in this slice; the other pages are placeholders that arrive
   surface by surface. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { syncTopbarVar, wireTopbarVar } from './topbarvar'
import { wireNavFold } from './navfold'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { CURWEEK } from '../engine/waves'
import { weekWindow } from './weeknav'
import { CalIcon, XlsIcon, PdfIcon, HistIcon, HlIcon, SrchIcon } from './icons'
import { isAdmin, me, maySwitchViewHere, pageUnit, viewOnlyPick } from '../state/perms'
import { toggleChanges } from './changesopen'
import { weekNew } from './changesmodel'
import { CHGWIN } from '../state/view'
import { waitingCount } from '../state/accounts'
import { bellAccessAlert } from '../state/belltap'
import { WelcomeBack } from './WelcomeBack'
import { notify, setPage, switchRoleView } from '../state/store'
import { logOut } from './logout'
import { HLSET, SEARCH, HLOPEN, toggleHlOpen, HLGROUP, setSearch, CURPAGE, setDayPreview, toggleViewWork, bellLit } from '../state/view'
import { HlChips } from './hlchips'
import { initDrag } from './drag'
import { initPan, updateWeekNav, panDays } from './pan'
import { signPick, signNow } from './oilsign'
import { HOOKS } from '../engine/hooks'
import { canEditSched } from '../state/auth'
import { slotVal, setSlotVal } from '../engine/slots'
import { rowTake } from './reqdoor'
import { afterSchedMutate } from '../state/view'
import { toast } from './toast'
import { HIST } from '../state/history'
import { useVersion, useUndoVersion } from './useStore'
import { ViewWeek } from './ViewWeek'
import { legendHTML, timeLegendHTML } from './html'
import { routeClick, routeOpenKey, routeMenuKey } from './interactions'
import { routeFocusOut, routeFocusIn, routeKeyDown, routeReportingInput, routePaste, enteredOnAnother } from './textedit'
import { SCHED_MOVE_WORDS } from '../state/typing-hold'
import { DayPop, InsightsModal, AirPop } from './Modals'
import { WeekCal } from './WeekCal'
import { setInsights, setDrawer, setWeekCal } from './pops'
import { Drawer } from './Drawer'
import { ScheduleInsightsMenu } from './ScheduleInsightsMenu'
import { exportCSV, schedRows, publishedDays, schedCsvName } from './export'
import { printSchedPDF } from './printpdf'
import { InputsPage } from './InputsPage'
import { LogicPage } from './LogicPage'
import { QualsPage } from './QualsPage'
import { EditWeek, EditRoster } from './EditWeek'
import { ALPanel } from './ALPanel'
/* THE LEAVE WAR SCREEN IS A SEPARATE DOWNLOAD (3 Sep 26, the slow-computer cut).
   Its year grid is the largest screen in the app, and nobody sees it until
   the tab is clicked — so it ships as its own chunk, fetched on the first
   click, instead of riding in the first download every Raptor visit pays for.
   ONLY the screen: Leave War's store, demo world and the sync wires still boot
   in main.tsx beside Raptor's own, and four always-loaded screens import the
   sync directly, so the crew projection, leave cells and OIL plan reconcile
   exactly as before — deferring the grid cannot reach any of it. Pinned by the
   "not downloaded until its tab is opened" e2e. */
/* each made through ui/pageload.tsx so a failed download is caught on its own page, with Retry, which fetches its files afresh and reloads the app (D1631, D1633); the second argument is the page's name in the build's list of files (vite.config.ts page-files.json) */
const LeaveWarPage = pageDownload(() => import('../leavewar/LeaveWarPage').then(m => ({ default: m.LeaveWarPage })), 'src/leavewar/LeaveWarPage.tsx')
/* The Tracker (7 Sep 26) is the second such separate download, for the same
   reason: a 200-event flow chart plus its editor is nothing a Raptor visit
   needs until the tab is clicked. Nothing of it boots in main.tsx — it has no
   sync wires; core.init() runs on the first mount. */
const TrackerPage = pageDownload(() => import('../tracker/TrackerPage').then(m => ({ default: m.TrackerPage })), 'src/tracker/TrackerPage.tsx')
import { installIdleTracking, msSinceInput } from '../state/idle'
import { oilPendingFor } from '../leavewar/sync'
import { AdminPage } from './AdminPage'
import { HelpPage } from './HelpPage'
import { DownloadedPage } from './pageload'
import { pageDownload } from './pagedownload'
import { SaveStatus, useBandUp } from './SaveStatus'
import { OilBar, useOilBarTop } from './OilWaitSheet'
import { bugAlert } from '../state/reports'
import { UndoPair, SyncChip, BellButton, BellList, SqnMark } from './topbits'
import { globalUndoEngine, trackerUndoEngine, useTrackerUndoVersion, fastSync } from './topstate'
import './guardnote'   // the guard's note (K3): installs the seam's one way to say a refusal as the app loads

/* THE WEEK BANNER IS GONE (owner, 15 Sep 26 — item 2). First the week-STATUS
   text went (each day wears its own green issued-version tag / dashed DRAFT tag);
   now the amendment ROLL (.sb-als — one chip per issued AL) goes too, finishing
   the removal. The RULES MODIFIED stamp the banner was left holding went too
   (owner, D1098, 21 Oct 26 — every squadron changes the rules to fit its own, so
   a changed setting is not flagged on the schedule); the #vBanner/#eBanner holders
   went with it. The Logic page's own strip still says how many settings differ. */

/* The HL_CHIPS lists moved to ui/hlchips.tsx (23 Aug 26), and on 8 Nov 26 to ui/hlchips-model.ts — one definition,
   three surfaces (view week, edit week, board), the drift-seam doctrine. */

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the app's frame: the top bar, its tabs, the two schedule pages and the windows over them share one set of state, refs and effects; split, the hooks and the order their effects run in would move, on the frame every page sits in
export function Shell() {
  useVersion()
  /* [GLOBAL-UNDO] §13 phase 2 — the Undo/Redo pair now reads the ONE timeline
     (undoState) and re-renders on its own version, so a Leave War undo greys the
     scheduler pair correctly and vice-versa. */
  const uv = useUndoVersion()
  /* the Tracker's own history repaints the pair on its page (ui/topbits.tsx) */
  const tuv = useTrackerUndoVersion()
  /* THE WEEK'S SEARCH BOXES EMPTY WHEN THE SQUADRON PICKED CHANGES (his D3316, 5 Dec 26 "each sqn is separated"; D3318's E:
     yes as drawn, "words and all" — docs/mock/2026-12-05-switch-clears-pages/): the search itself already goes at every
     change (state/store.ts enterWeek → clearOtherHL), but the three boxes — Edit Schedule's, View-only Sched's, the
     board's — are uncontrolled, so the typed words stayed with nothing lit. Wiped here, where every page's change of
     squadron passes, as a blank click wipes them (ui/interactions.ts). A box not mounted now opens empty anyway.
     Never kept per squadron (D3317). */
  const searchSqn = pageUnit('schedule')
  const searchWas = useRef(searchSqn)
  useLayoutEffect(() => {
    if (searchWas.current === searchSqn) return
    searchWas.current = searchSqn
    document.querySelectorAll<HTMLInputElement>('#searchV,#searchE,#searchB').forEach(el => { el.value = '' })
  }, [searchSqn])
  /* the current page IS view.CURPAGE — the reference's global, one source of
     truth. A nav click writes it and notifies; this component re-reads it on
     every store tick, so no parallel React state is needed. */
  const page = CURPAGE
  /* The Leave War tab STAYS MOUNTED once it has been visited (owner, 1 Sep 26
     — "the leave war tab is slow to open" → "ok fix it"). Its year grid is
     ~28k DOM nodes; unmount-on-leave meant every visit rebuilt the lot from
     scratch, so the full first-open price was paid again and again. After the
     first visit the section is only HIDDEN (`.page` without `.on` is
     display:none), and returning just shows the already-built grid — the
     component keeps its own store subscription while hidden, so it repaints
     itself on roster/leave changes and can never show stale data on return.
     Leave War ONLY: the other pages are cheap to rebuild and keeping them all
     would hold DOM for no gain. The perf gate is untouched — its ceilings
     measure the week/board containers, never the whole document.
     A LATCH IN STATE, set while rendering (React's own "adjust state while rendering": the render is redone at once, before
     anything is committed) — never a ref written mid-render, which a render React throws away could leave set. The first
     render on the page mounts it by `page` alone; from the next one on, the latch keeps it. */
  const [lwEver, setLwEver] = useState(false)
  if (page === 'leavewar' && !lwEver) setLwEver(true)
  /* The Tracker STAYS MOUNTED once visited, for a harder reason than speed:
     its flow board is drawn imperatively by a once-only init, so a remount
     would come back with an empty chart (tracker/TrackerPage.tsx). Not
     pre-warmed — nobody pays for a chart they have not asked for. (A latch in state, as the Leave War's above: once set it
     is never cleared for the life of the shell, so the Tracker is never unmounted once visited.) */
  const [trEver, setTrEver] = useState(false)
  if (page === 'tracker' && !trEver) setTrEver(true)
  /* PRE-WARM (owner, 5 Sep 26). On a desktop, once the user has paused after
     login, mount Leave War HIDDEN — so its separate download and its first few
     months are built off the critical path, and the tab then opens instantly.
     Idle-gated so it never lands under the login keystrokes or early work: the
     mount waits for a hands-off gap (state/idle.ts). Phone is left alone — its
     first open is already quick and every phone login should not pull the grid.
     The section still only DOZES while hidden; the flag just adds "pre-warmed"
     to the same "ever visited" mount gate below. */
  const [prewarmed, setPrewarmed] = useState(false)
  /* D1873: reserve the fixed bar's room before paint; D1116's readers share the same live height. */
  const topbarRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => wireTopbarVar(topbarRef.current), [])
  /* the page names beside TALON where they all fit, else folded into the ☰ side menu (D1641–D1643 — ui/navfold.ts);
     a layout effect, so the first frame already shows the bar as it stays */
  const [navFold, setNavFold] = useState(false)
  useLayoutEffect(() => wireNavFold(topbarRef.current, setNavFold), [])
  /* EACH PAGE OPENS AT ITS OWN PLACE ([LW-LEAVE-SCROLL-CARRY], found 28 Oct 26). The window's scroll is every page's, so a
     page that keeps no place of its own came up wherever the page before it was left — Edit Schedule 547px down after a
     scrolled Leave War, and a page after Edit Schedule at the very bottom, because the browser moved the window to keep
     the parked edit week and the dozing war "in place" as they left the flow. A page it switches to opens at its top,
     before it is painted — as Inputs and Quals already did by themselves (D937). Not the Leave War: it puts back where he
     was on it (LeaveWarPage.tsx savedY), after this. Not the hop between View-only Sched and Edit Schedule: that keeps
     what it does today (CARRY THE DAY carries his day across it, state/view.ts setPage). On a phone the menu put the old
     place back as it closed — it no longer does on a page change (Drawer.tsx). */
  const lastPage = useRef(page)
  useLayoutEffect(() => {
    const from = lastPage.current
    lastPage.current = page
    if (from === page || page === 'leavewar') return
    if ((from === 'viewsched' || from === 'editsched') && (page === 'viewsched' || page === 'editsched')) return
    if (window.scrollY || window.scrollX) window.scrollTo(0, 0)
  }, [page])
  useEffect(() => {
    const teardown = installIdleTracking()
    const isPhone = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 700px)').matches
    if (isPhone) return teardown
    let done = false
    let timer = window.setTimeout(function poll() {
      /* `typeof window` (6 Sep 26): the cleanup below clears this on unmount,
         but a test that renders the App and never unmounts it leaves the poll
         armed past its file's end — jsdom is torn down, the timer fires into a
         world with no `window`, and the whole unit job goes red with every test
         green (CI run 903, from stsaved.test.tsx). A browser always has one. */
      if (done || typeof window === 'undefined') return
      if (msSinceInput() > 2000) { done = true; setPrewarmed(true); return }
      timer = window.setTimeout(poll, 400)
    }, 2000)
    return () => { done = true; clearTimeout(timer); teardown() }
  }, [])
  /* fast sync (demo) — the toggle only demonstrates itself, as the reference notes: no server in the prototype. Its state
     is module state in ui/topstate.ts now, shared with the board's chip ([UNDO-TOPBAR], D349 (3)). */
  /* one delegated click listener, exactly as the reference wires it — plus
     the sign-off change listener and right-click-to-clear */
  useEffect(() => {
    /* his D3297 (4 Dec 26, [BANNER-OLD-FINDS]): View-only's day drop-down — on a published day the issued / working one
       (`data-vwork`), on a day not yet published that has plans the plans one (`data-dver`) — keeps the keys after a
       pick made BY THE KEYS: the pick redraws the day and the drop-down with it, so the new one is given the keys and a
       second arrow moves on. Read before the redraw. A pick by mouse or finger is left as it was — no keys put back (the
       fix read's F2). Which drove the pick is the last press the PAGE saw: a key, or a pointer — the browser's own
       `:focus-visible` cannot say, as Chromium counts a clicked drop-down as the keys' (measured 4 Dec 26). Its limit
       (the second fix read's F2): presses inside the browser's OPEN list never reach the page, so the press that opened
       it decides — opened by the mouse then picked by Down and Enter, the keys are not put back; opened by Alt+Down
       then picked by a click, they are. */
    let byKeys = false
    const keyed = () => { byKeys = true }, pointed = () => { byKeys = false }
    const keysBack = (el: HTMLSelectElement, attr: string) => {
      if (!byKeys || document.activeElement !== el || !el.closest('#vWeek')) return () => {}
      const key = el.getAttribute(attr)
      return () => requestAnimationFrame(() => (document.querySelector(`#vWeek select[${attr}="${key}"]`) as HTMLElement | null)?.focus({ preventScroll: true }))
    }
    const onChange = (e: Event) => {
      /* the per-day version dropdown lives in the same string-built day head as
         the sign-off selects, so it routes through the same document listener.
         Pure view state — no histPush: previewing is looking, not editing. */
      const dv = (e.target as HTMLElement).closest('select[data-dver]') as HTMLSelectElement | null
      if (dv) {
        const v = dv.value, back = keysBack(dv, 'data-dver')
        /* every option value is now a STRING the resolver understands: a verId
           (`iso#seq`, incl the Original `iso#0`) or a 'd:<id>' draft preview.
           'live' clears the preview; everything else is kept verbatim (P2-04 —
           no numeric coercion of a verId). */
        setDayPreview(+dv.dataset.dver!, v === 'live' ? null : v)
        notify(); back(); return
      }
      /* the view page's issued-vs-working picker on a PUBLISHED day (owner,
         15 Aug 26) — its own attribute and its own VWORK state, never DPREV,
         so the edit page's previews and the view page's choice cannot cross.
         Same no-histPush reasoning: choosing what to look at is not an edit. */
      const vw = (e.target as HTMLElement).closest('select[data-vwork]') as HTMLSelectElement | null
      if (vw) {
        const back = keysBack(vw, 'data-vwork')   // his D3297: see keysBack above
        toggleViewWork(+vw.dataset.vwork!, vw.value === 'working')
        notify(); back()
        return
      }
      const sel = (e.target as HTMLElement).closest('select[data-sign]') as HTMLSelectElement | null
      if (!sel) return
      /* a sign-off list opened on another squadron's schedule — his own move took effect while it was open: the pick is
         not written, and the note says so (state/typing-hold.ts "the schedule side"; ui/textedit.ts enteredOnAnother) */
      if (enteredOnAnother(sel)) { HOOKS.toast(SCHED_MOVE_WORDS, 'warn'); notify(); return }
      const di = +sel.dataset.signday!
      /* THE WRITE IS ui/oilsign.ts's (moved there whole, 22 Nov 26): on a day with an input whose OIL question nobody has
         answered, a name picked here is HELD and the day's OIL list opens first (his D2294, D2299) — the box goes back
         to what is written, and the list's Save or Later writes the name by that same path */
      /* …and a name refused because an item is missing a time ([END-TIME-GUARD], D2612) goes back the same way: nothing
         was written */
      if (signPick(di, sel.dataset.sign!, sel.value) !== 'signed') { sel.value = signNow(di, sel.dataset.sign!); notify() }
      HOOKS.reflow()   // histPush is INSIDE the sched.sign command (ui/oilsign.ts writeSign)
    }
    /* right-click a filled slot in edit mode → clear it (reference verbatim,
       gated on the role and on being on the edit page) */
    const onCtx = (e: MouseEvent) => {
      const s = (e.target as HTMLElement).closest('.seat[data-slot]') as HTMLElement | null
      if (!s) return
      /* preview markup drops data-slot, but a stale pre-preview element must
         not clear a live seat from underneath an old rendering */
      if (s.closest('.preview')) return
      if (!canEditSched()) return
      /* editMode() ALONE now — the reference's own `|| SBDAY != null` escape
         is GONE (reviewer-found blocker, 9 Aug 26). That escape trusted "a
         board is open" as its own proof of safety, which was true only
         because the board used to paint over whatever page you were on; once
         SchedBoard.tsx stopped painting it there but state/view.ts's setPage
         left SBDAY alive, the escape started trusting a HIDDEN board instead
         — so on View-only Sched, with a board left open, this still read
         SBDAY!=null as permission and a real right-click cleared a WEEK
         puck straight through. state/view.ts's setPage now clears SBDAY the
         moment the page leaves Edit Schedule, which alone closes that exact
         reproduction — but SBDAY can still be non-null on Edit Schedule
         itself for a session that may not edit it (the role gate), and the
         escape would have kept clearing seats there too. editMode() is the
         one condition already true for every legitimate case (role AND
         page) and false for every one of these — no second flag needed.
         The canEditSched() line above is now subsumed by it and kept
         deliberately: editMode() is an injectable HOOK, so the role check
         must not depend on whatever is currently plugged into it. */
      if (!HOOKS.editMode()) return
      const key = s.dataset.slot!, id = slotVal(key)
      e.preventDefault()
      if (!id) return
      /* someone on a row that came from an input — a one-person request's too: he leaves the INPUT (owner D755; first
         D734) — the door's own command, its own words; the last one is refused there, saying how (ui/reqdoor.ts
         rowTake) */
      if (rowTake(key) !== 'none') return
      setSlotVal(key, '')
      afterSchedMutate()
      HOOKS.toast((PEOPLE[id] ? PEOPLE[id].cs : id) + ' removed')
    }
    document.addEventListener('click', routeClick)
    document.addEventListener('change', onChange)
    document.addEventListener('contextmenu', onCtx)
    document.addEventListener('focusout', routeFocusOut)
    document.addEventListener('focusin', routeFocusIn)
    document.addEventListener('input', routeReportingInput)
    document.addEventListener('paste', routePaste)
    document.addEventListener('keydown', routeKeyDown)
    document.addEventListener('keydown', routeOpenKey)
    document.addEventListener('keydown', routeMenuKey)
    document.addEventListener('keydown', keyed, true)
    document.addEventListener('pointerdown', pointed, true)
    const dragOff = initDrag()
    const panOff = initPan()
    return () => {
      panOff()
      document.removeEventListener('click', routeClick)
      document.removeEventListener('change', onChange)
      document.removeEventListener('contextmenu', onCtx)
      document.removeEventListener('focusout', routeFocusOut)
      document.removeEventListener('input', routeReportingInput)
      document.removeEventListener('paste', routePaste)
      document.removeEventListener('keydown', routeKeyDown)
      document.removeEventListener('keydown', routeOpenKey)
      document.removeEventListener('keydown', routeMenuKey)
      document.removeEventListener('focusin', routeFocusIn)
      document.removeEventListener('keydown', keyed, true)
      document.removeEventListener('pointerdown', pointed, true)
      dragOff()
    }
  }, [])
  /* the reference re-runs hsSync/updateWeekNav after every render (and on
     page switches), DEFERRED — its call sites are setTimeout(hsSync,0), so
     the layout reads never land inside the paint being measured */
  useEffect(() => { const t = setTimeout(updateWeekNav, 0); return () => clearTimeout(t) })
  /* NO validate() here: the reference never validates during a repaint — every
     mutation path has already validated, and a second engine pass per paint is
     what blew the phone budget */
  const admin = isAdmin()
  /* Edit Schedule is the schedule in view's (step A — the second-half plan §2 item 3): its tab, its clock and its changes
     door only where he is an admin of the squadron picked; a View holder of 149 with 149 picked has no Edit Schedule */
  const schedEdit = canEditSched()
  /* a squadron he only views is picked (his D2381): its View-only Sched and Help alone (perms.ts viewOnlyPick) */
  const viewOnly = viewOnlyPick()
  /* [UNDO-TOPBAR] (D347–D349): where the pair shows, and which history it drives */
  const pairOn = page === 'editsched' || page === 'leavewar' || page === 'inputs' || page === 'quals' || page === 'tracker'
    || ((page === 'admin' || page === 'logic') && admin)
  const eng = page === 'tracker' ? trackerUndoEngine() : globalUndoEngine()
  const clockNew = page === 'editsched' && schedEdit ? weekNew() : 0
  /* the signed-in person ([ACCOUNTS], D166 (3)) — the badge names him; "View as" is gone */
  const mine = me()
  const mineCs = mine && PEOPLE[mine] ? PEOPLE[mine].cs : ''
  /* D292: a real admin's badge is the switch to the member view and back — but not on a squadron he only views, where it
     is plain words (his D2655 D10: perms.ts maySwitchViewHere) */
  const canSwitch = maySwitchViewHere()
  /* THE BADGE'S ROLE WORD (his D2628 C7): "View only" where he can only look at the squadron in view — a View of it, or a
     Plan holder's or master admin's squadron while he is in the member view (D2253) — else the role in force */
  const roleWord = viewOnly ? 'View only' : admin ? 'Admin' : 'Member'
  /* access requests waiting (D204 "a badge on the Admin tab") — admins only */
  const waiting = admin ? waitingCount() : 0
  const nav = (p: string) => { setPage(p); notify() }
  /* The five page tabs are <a>s with no href — visually a nav, but the reference
     built them as links, so a keyboard user could not Tab to them and could not
     switch pages at all (design critique, 15 Aug 26 — a P0: "someone navigating
     without a mouse literally cannot switch pages"). role="button" + tabIndex
     puts each one in the tab order and has it announced as a button; onKeyDown
     answers Enter and Space, the two keys a real button fires on. The tag stays
     <a> so the ~15 tests and probe-bridge that select `.nav a[data-page]`, and
     the `.nav a` stylesheet, are untouched — the fix is behaviour, not markup.
     A hidden tab (`hidden={!admin}`) is display:none, so it stays out of the tab
     order regardless of tabIndex. */
  const navKey = (p: string) => (e: ReactKeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nav(p) }
  }
  /* memoized chrome: a store tick that changes nothing in the topbar or a
     page's controls must not re-reconcile their few hundred elements — the
     reference's equivalent guarantee is "a no-op state change repaints
     nothing" (B54). The week/panel components inside subscribe on their own,
     so a memoized parent never starves them. */
  const legend = legendHTML()
  const hlSig = [...HLSET].sort().join(',')

  /* computed ONCE per render — the bell's class and the memo deps both read
     it (bug pass, 28 Aug 26: two full INPUTS scans per render was waste);
     the tap handler re-derives its own fresh copy at click time. */
  const oilPend = mine ? oilPendingFor(mine).length : 0
  /* D216, D227 — an access request this admin has not had on screen yet (his own bell) — of a squadron switched on in
     his bell (§15 D3 — state/belltap.ts) */
  const accAlert = bellAccessAlert()
  /* a failed save's warning has a line of its own along the bar's bottom ([SAVE-NOTE-COVERS], D587): the bar makes room —
     and the same room for a browser's "Not kept" band (D1901), so `.save-failed` below names the room, either band in it */
  const saveFailed = useBandUp()
  /* THE ROOM UNDER THE BAR HAS JUST CHANGED BY ONE LINE WITH NO WINDOW RESIZE (Astra's read, F3 and F4). Whatever on a
     page measured itself against the bar keeps its old figure unless told: a Quals or Leave War header ALREADY frozen
     sat 36px off (under the band, or a gap above it); the Tracker's full-height column kept its old height, its foot
     36px below a screen that does not scroll. Each of them already re-measures on a window resize — so they are told
     the one way they all listen for, once, when the warning comes and once when it goes. Not on the first draw.
     THE EVENT SAYS WHY (`saveBand`), because a resize also means "the screen turned" to some listeners: the Tracker
     shuts its open Tools set on one, and a person choosing a tool would lose it when a save failed or landed behind
     them (Astra's second read, R2-1). A listener that only re-measures needs no change. */
  /* …AND SO HAS THE BAR THAT WAITS ON AN OIL ANSWER (owner D831, D840 — ui/OilWaitSheet.tsx): "Not swapped — OIL not
     answered" is a line of the same kind in the same place, under the failed-save warning where both are up. The room
     under the bar changes by a line when either comes or goes, so the same one event tells the same listeners. */
  const oilTop = useOilBarTop()
  const bands = (saveFailed ? 1 : 0) + (oilTop ? 1 : 0)
  const bandsWas = useRef(bands)
  useEffect(() => {
    if (bandsWas.current === bands) return
    bandsWas.current = bands
    window.dispatchEvent(Object.assign(new Event('resize'), { saveBand: true }))
  }, [bands])
  /* the top bar's other signals, read once here so its memo's list names plain values: the sync pill's fast mode, the
     bell's two lights and whether the changes window is up (each drawn by a child that reads it itself, or below) */
  const fastOn = fastSync(), bellOn = bellLit(), bugOn = bugAlert(), chgOpen = !!CHGWIN
  /* D1873: the bar is fixed, so the page moves down or up only when --topbar-h changes — written before paint, so a band
     never covers the page's first line for a frame (the bar's own watch writes a frame later). The same for everything
     the Shell itself draws that can change the bar's height: a page change (Edit Schedule's changes clock wraps its bar
     to two rows where the Leave War's fits one — written a frame late, the war came back 47px low: the fresh Opus read,
     F1), the role switch, the Admin badge, the sync label. Not the bar's memo list: that changes on every edit. */
  useLayoutEffect(() => syncTopbarVar(topbarRef.current),
    [page, admin, schedEdit, viewOnly, pairOn, waiting, clockNew, mineCs, canSwitch, fastOn, saveFailed, oilTop, navFold])
  const topbar = useMemo(() => (
      /* The top bar wears a blue-tinted gradient while on Edit Schedule (owner,
         22 Aug 26) so it is unmistakable from the near-identical View-only mode
         at a glance — both widths; View-only keeps the neutral dark. */
      <div ref={topbarRef} className={'topbar' + (page === 'editsched' ? ' editing' : '') + (pairOn ? ' has-undo' : '') + (saveFailed ? ' save-failed' : '') + (oilTop ? ' oil-waiting' : '') + (navFold ? ' nav-fold' : '')}>
        <button className="burger" id="burger" aria-label="Menu" onClick={() => { setDrawer(true); notify() }}><span></span><span></span><span></span></button>
        <SqnMark />
        <nav className="nav" id="topnav">
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab drawn by the bar's own rule for links (`.nav a`), which a <button> would not take without restyling every tab; every test and walk finds the tabs as #topnav a[data-page] */}
          <a data-page="editsched" data-admin="" hidden={!schedEdit} role="button" tabIndex={0} className={page === 'editsched' ? 'on' : ''} onClick={() => nav('editsched')} onKeyDown={navKey('editsched')}>Edit Schedule</a>
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab, as Edit Schedule's above */}
          <a data-page="viewsched" role="button" tabIndex={0} className={page === 'viewsched' ? 'on' : ''} onClick={() => nav('viewsched')} onKeyDown={navKey('viewsched')}>View-only Sched</a>
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab, as Edit Schedule's above */}
          <a data-page="inputs" hidden={viewOnly} role="button" tabIndex={0} className={page === 'inputs' ? 'on' : ''} onClick={() => nav('inputs')} onKeyDown={navKey('inputs')}>Inputs</a>
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab, as Edit Schedule's above */}
          <a data-page="quals" hidden={viewOnly} role="button" tabIndex={0} className={page === 'quals' ? 'on' : ''} onClick={() => nav('quals')} onKeyDown={navKey('quals')}>Quals</a>
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab, as Edit Schedule's above */}
          <a data-page="logic" hidden={viewOnly} role="button" tabIndex={0} className={page === 'logic' ? 'on' : ''} onClick={() => nav('logic')} onKeyDown={navKey('logic')}>Logic</a>
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab, as Edit Schedule's above */}
          <a data-page="leavewar" hidden={viewOnly} role="button" tabIndex={0} className={page === 'leavewar' ? 'on' : ''} onClick={() => nav('leavewar')} onKeyDown={navKey('leavewar')}>Leave War</a>
          {/* the OCU progress Tracker (7 Sep 26) — a work tab for everyone,
              after Leave War; everyone edits there, only its File menu
              (Import / Export) is the admin's (owner's second word, 7 Sep 26 —
              tracker/role.js, written from resetSession) */}
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab, as Edit Schedule's above */}
          <a data-page="tracker" hidden={viewOnly} role="button" tabIndex={0} className={page === 'tracker' ? 'on' : ''} onClick={() => nav('tracker')} onKeyDown={navKey('tracker')}>Tracker</a>
          {/* Help is for EVERYONE (owner, 25 Aug 26 — "allows anyone to type
              in Bug reports") — after the work tabs, before the admin-only
              tools tab */}
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab, as Edit Schedule's above */}
          <a data-page="help" role="button" tabIndex={0} className={page === 'help' ? 'on' : ''} onClick={() => nav('help')} onKeyDown={navKey('help')}>Help</a>
          {/* the Admin tab sits LAST, always (owner, 23 Aug 26) — the tools
              tab after the work tabs; hidden for a member like the Edit tab,
              but the PAGE is the gate, not this attribute (AdminPage.tsx) */}
          {/* eslint-disable-next-line react-doctor/prefer-tag-over-role -- a page tab, as Edit Schedule's above */}
          <a data-page="admin" data-admin="" hidden={!admin || viewOnly} role="button" tabIndex={0} className={page === 'admin' ? 'on' : ''} onClick={() => nav('admin')} onKeyDown={navKey('admin')}
            aria-label={waiting ? `Admin — ${waiting} waiting for access` : undefined}>Admin{waiting > 0 && <span className="navbadge" id="admWaitBadge">{waiting}</span>}</a>
        </nav>
        <SaveStatus />
        <OilBar />
        <div className="spring">
          {/* Undo / redo live at the TOP now (owner, Aug 26 — "so I'll always
              see it when I'm editing to undo if needed"), in the sticky bar
              rather than the filters row that scrolls away. [SUPERSEDED 28 Sep 26 by D347–D349 — "Only while editing" and
              "pinned at the scrolling bar's right edge" below no longer hold: see the next comment.] Only while editing;
              the board carries its own pair in its own top bar. Since the
              [GLOBAL-UNDO] cutover these drive the ONE timeline (globalUndo/
              globalRedo), disabled + labelled from undoState(). BOTH widths since 23 Aug 26
              (owner): the phone bar shows the trio icon-only, pinned at the
              scrolling bar's right edge — the board's .bi/.bl split, so one
              markup path serves both and the accessible name stays the words.
              The third button opens the EDIT HISTORY list (the renamed changes
              list) from the shell itself, so the log is reachable without
              opening the board first. */}
          {/* THE UNDO / REDO PAIR ON EVERY PAGE WHERE A CHANGE IS MADE ([UNDO-TOPBAR] — owner D347, 28 Sep 26: "all undo
              and redo buttons should be at the top bar … standardised … like how the edit schedule is"). Edit Schedule's
              place and look, desktop and phone, on the pages where the signed-in person can change something: Edit
              Schedule, the Leave War, Inputs and Quals for anyone who has them; Admin and Logic for an admin (a member's
              Logic is read-only, so no pair — the plan's §11.6); the Tracker, whose pair takes back the Tracker's OWN
              history (D349 (2) — ui/topbits.tsx). View-only Sched and Help change nothing and carry none. On a phone the
              group runs in the desktop's order — Undo · Redo · (the clock) · the sync dot · the bell at the far right
              (D348). The changes clock stays Edit Schedule's (D348: "the changes clock stays Edit Schedule's"). */}
          {pairOn && <div className="tb-hist">
            <UndoPair eng={eng} ids={page === 'tracker' ? ['trUndoBtn', 'trRedoBtn'] : ['undoBtn', 'redoBtn']} />
            {/* THE CHANGES DOOR ([DRAFT-PENDING], 28 Sep 26 — the owner's D171: "For admin, instead of changes on a
                desktop, just show the icon at the top … Ok week"): the clock ICON, no word, on desktop and phone, where
                "Edit history" stood; its gold number is what is new to you across the WHOLE loaded week (not the day in
                view, which would jump as the week scrolls). It opens the one changes window on the week, on New to
                you; a second tap closes it. Admins only — a member opens the window from a day's own count (D171 (1)).
                Edit Schedule is the admin's page, so the door is his by where it sits; isAdmin() says so outright. */}
            {page === 'editsched' && schedEdit ? (() => { const wn = weekNew(); return (
              <button className={'abtn chgbtn' + (chgOpen ? ' on' : '')} id="histBtn" aria-pressed={chgOpen}
                title={wn ? `Changes — ${wn} new to you this week` : 'Changes — every change this week, and who made it'}
                aria-label={wn ? `Changes, ${wn} new to you this week` : 'Changes'}
                onClick={() => { toggleChanges('week', 'new') }}><span className="bi"><HistIcon /></span>{wn ? <span className="chgnum">{wn}</span> : null}</button>
            ) })() : null}
          </div>}
          {/* THE "VIEW AS" PICKER IS GONE ([ACCOUNTS], D166 (3), 26 Sep 26): signing in
              makes you your own callsign — the badge at the far right names him */}
          <SyncChip id="fastSync" lblId="syncLbl" />
          {/* THE THREE WEEK-WIDE COUNT PILLS ARE GONE (owner, 20 Aug 26 — "what's
              the point of having warning, advisory and note at the top. Just
              remove it"). They counted the whole week and expanded every day
              carrying that severity; every day already leads with its own
              "N issues · N warning · tap to review" bar, which is the number a
              reader can act on, next to the day it belongs to. Three pills that
              restated the sum bought a crowded phone bar and a second, blunter
              route to the same lists. `openWarns` (state/view.ts) is left in
              place — it is mirrored on the probe bridge and is the one call a
              future "expand everything" control would use. */}
          {/* THE NOTIFICATION BELL (owner, Aug 26). Always present, on every
              page and both widths; it GLOWS when the current view + view-as
              person has an alert (bellLit, state/view.ts) — OR, since 25 Aug
              26, when an ADMIN has unseen bug reports (bugAlert,
              state/reports.ts — the owner's first wired trigger: "when
              there's new reports the alarm notification will be highlighted").
              Tapping it with a bug alert live goes straight to the Help page,
              whose admin view is the acknowledgement (seeing the list is what
              puts the bell out — the alert can never be lost unread).
              Otherwise the tap acknowledges the current view's alert, as
              before. NOT the removed week-wide count pills: this is a
              per-person indicator, not a sum, so the 20 Aug decision does not
              touch it.
              THE THIRD TRIGGER (owner, 28 Aug 26): a duty-&-commitments input
              of the view-as person with an UNANSWERED OIL question — filed
              over a weekend, or a PH marked in Leave War after the fact
              (oilPendingFor, leavewar/sync.ts — derived like bugAlert, so
              answering the question puts the bell out by itself). The tap
              lands on the Inputs page with the editor open on the exact input
              and the OIL sheet already up (OILASK, pops.ts).
              THE FOURTH, FIRST IN ORDER ([ACCOUNTS-NEW-PERSON], D216 — "a new request access
              for account should also provide notification to admins"): an access request
              this ADMIN has not yet had on screen (each admin's own — D227). The tap says how
              many are waiting and opens Admin → Users, whose list on screen puts it out.
              First because someone locked out of the app outranks a bug report or an OIL
              question (the agent's call, on the look card). */}
          {/* ONE bell, the board's too (ui/topstate.ts bellTap): its four triggers and their order are unchanged — and
              since the one-rule build's step 7 (D769) a tap that finds none of them opens the list of notices
              (BellList, mounted once at the foot of this component) */}
          <BellButton id="notifyBell" />
          <button className="abtn" id="insightBtn" title="Week insights" onClick={() => { setInsights(true); notify() }}>Insights</button>
          {/* resetSession (state/store.ts) is the one session-change path: it clears
              SBDAY itself, plus CURPAGE and the leftover selection/highlight/preview
              state a next user must not inherit. The Manage-users modal it used to
              close here is gone (23 Aug 26) — Manage users is a PAGE section now,
              and resetSession lands the next session on viewsched, so the Admin
              page simply unmounts with the outgoing session. */}
          {/* through the ONE logout (ui/logout.ts), which asks the Tracker about
              unsaved chart edits first (D129) */}
          {/* (none in the Power Apps build — Microsoft's player signs in and out there: powerapps/signin.ts, the plan's T2) */}
          {import.meta.env.MODE === 'powerapps' ? null : <button className="abtn ghost" id="logout" onClick={() => { void logOut() }}>Logout</button>}
          {/* The role indicator, at the FAR RIGHT of the bar, after every other
              control (owner, 22 Aug 26), styled as one of the .abtn buttons; hidden on a
              phone (the drawer's Account row names him there). Since [ACCOUNTS]
              (D166 (3), 26 Sep 26) it names the signed-in person and his role. For a real
              admin it is a BUTTON again (D292, 27 Sep 26 — "SABER · ADMIN" ↔ "SABER ·
              MEMBER": a tap switches him to the member view and back, state/store.ts
              switchRoleView); for everyone else an inert label, as before.
              WHERE HE CAN ONLY LOOK (the bell section's step BL3 — his D2628 C7, D2655 D10; the approved drawing
              docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e8-d-badge-r-crop.png): the word is "View only" — "HUNTER · VIEW
              ONLY", "RANGER · VIEW ONLY" for a member — and on a squadron his account gives him only View of it is plain
              words, never a button: no edge, no fill, the member badge's grey letters (.rolechip.viewonly), no press, and
              the keys skip it (a span, as a member's label is). To see the member view he picks his own squadron first. */}
          {canSwitch
            ? <button type="button" className={'abtn rolechip tgl' + (admin && !viewOnly ? ' admin' : '')} id="roleBadge"
                title={admin ? 'Switch to the member view' : 'Back to the admin view'}
                onClick={() => { void switchRoleView({ from: 'bar' }) }}>{mineCs ? `${mineCs} · ` : ''}{roleWord}</button>
            : <span className={'abtn rolechip' + (viewOnly ? ' viewonly' : admin ? ' admin' : '')} id="roleBadge"
                title={mineCs ? `Signed in as ${mineCs}` : undefined}>{mineCs ? `${mineCs} · ` : ''}{roleWord}</span>}
        </div>
      </div>
  /* the changes clock's number and its open state are read inside the memo, so they are its deps too (the gate found it,
     29 Sep 26: "Mark all as seen" used to be an Undo step, and the undo version's bump was what repainted this bar — once
     a seen mark stopped being a step, the clock kept its stale number) */
  // eslint-disable-next-line react-hooks/exhaustive-deps -- eng is a new object every render, so its four drawn fields stand for it (its undo and redo call the live history); fastOn, bellOn and bugOn are read by the children they redraw
  ), [page, admin, schedEdit, viewOnly, mine, mineCs, canSwitch, waiting, fastOn, uv, tuv, pairOn, eng.canUndo, eng.canRedo, eng.undoTitle, eng.redoTitle, bellOn, bugOn, oilPend, accAlert, clockNew, chgOpen, saveFailed, oilTop, navFold])

  const viewPage = useMemo(() => (
      <section className={'page' + (page === 'viewsched' ? ' on' : '')} id="page-viewsched">
        {/* The week nav and the Highlight filter share ONE row now (owner,
            22 Aug 26 — "which is all in 1 row"): the calendar sits FAR LEFT,
            then the rolling week window (prev · current · +1 · +2, re-centred
            on the loaded week), then the Highlight chips — all in the one
            .filters flex row. `#weekSeg` is kept so the week-click tests and
            `interactions.ts` (`closest('[data-wk]')`) are untouched; `.wkseg`
            is hidden on a phone exactly as the old standalone `.seg` was, where
            the lone `.wknav-m` calendar and the day swipe take over. */}
        <div className={'filters' + (HLOPEN ? ' hl-open' : '')} id="viewChrome">
          {/* the phone calendar opener now rides INSIDE the filter row as its
              first control (owner, 26 Aug 26 — "we just need 1 row"), so the
              standalone .wknav-m row is gone and both week pages read the same:
              one row of icons + search, the highlight chips dropping to a new
              row when expanded. Phone-only (.filt-cal); the desktop keeps its
              .wkseg week window. */}
          <button className="wknav-mbtn filt-cal" aria-label="Jump to a date" title="Jump to a date"
            onClick={() => { setWeekCal('view'); notify() }}><CalIcon /></button>
          <span className="wkseg" id="weekSeg">
            <button className="wk wk-cal" aria-label="Jump to a date" title="Jump to a date"
              onClick={() => { setWeekCal('view'); notify() }}><CalIcon /></button>
            {weekWindow(CURWEEK).map(w => <button key={w.v}
              className={'wk' + (w.sel ? ' on' : '') + (w.today ? ' todaywk' : '')} data-wk={w.v}>{w.lbl}</button>)}
          </span>
          <span className="div wkdiv"></span>
          {/* the Highlight lead is TWO elements and CSS picks one by width —
              the histln/histln-top precedent: both are always rendered, so a
              resize answers instantly instead of waiting for a repaint.
              Desktop keeps a passive label (the icon replaced the word,
              owner 23 Aug 26); the phone gets a TOGGLE that folds the chips
              away behind it. The toggle lights (.on) whenever a filter or a
              search is live, so a filtered week is never mysterious while
              the chips are folded out of sight. */}
          <span className="lab hl-lab" title="Highlight"><HlIcon /></span>
          <button className={'hl-tog' + (HLSET.size || SEARCH ? ' on' : '')} aria-expanded={HLOPEN}
            aria-label="Highlight filters" title="Highlight filters"
            onClick={() => { toggleHlOpen(); notify() }}><HlIcon /></button>
          {/* the highlight groups are wrapped so the phone can drop them to their
              OWN row below the icons when expanded (owner, 26 Aug 26). On desktop
              .hlrow is display:contents, so the chips flow inline exactly as before. */}
          <ScheduleInsightsMenu page="viewsched" id="viewSched" />
          <span className="hlrow"><HlChips /></span>
          <div className="right">
            {/* eslint-disable-next-line react-doctor/no-placeholder-only-field -- every search box in the app is drawn as the week's, its words inside the box beside the magnifier (owner D1127, 21 Oct 26); a screen reader reads its name from aria-label */}
            <div className="searchbox"><SrchIcon /><input id="searchV" placeholder="name / callsign" aria-label="Search by name or callsign"
              onInput={e => { setSearch((e.target as HTMLInputElement).value); notify() }} /></div>
          </div>
        </div>
        <details className="legendbox" id="vLegendBox">
          <summary className="legend-sum">Legend — colours &amp; flags</summary>
          <div className="legend" id="vLegend" dangerouslySetInnerHTML={{ __html: legendHTML() }} />
        </details>
        <ViewWeek />
        <div className="daydots" id="vDots" dangerouslySetInnerHTML={{
          __html: DAYS.map((d: any, i: number) => `<button data-day="${i}" class="${i === 0 ? 'on' : ''}" title="${d.dow}"></button>`).join('')
        }}></div>
      </section>
  /* HLOPEN + SEARCH ride the deps with hlSig: the fold class and the toggle's
     lit state render here, so a fold or a search that changes without either
     in the list would paint stale (SEARCH is the toggle's other lit source —
     spec'd as HLOPEN alone, added for the same staleness reason). */
  // eslint-disable-next-line react-hooks/exhaustive-deps -- HLOPEN, HLGROUP, SEARCH and CURWEEK are the store's live module values, changed between renders; they redraw the page's chrome
  ), [page, hlSig, HLOPEN, HLGROUP, SEARCH, legend, CURWEEK])

  /* .editing rides unconditionally with the page since the Edit-mode toggle
     went (owner, 9 Aug 26): being on Edit Schedule IS the edit mode. */
  const editPage = useMemo(() => (
      <section className={'page' + (page === 'editsched' ? ' on editing' : '')} id="page-editsched">
        <div className="edit-inner">
          <div className={'filters' + (HLOPEN ? ' hl-open' : '')}>
            {/* ONE ROW ON DESKTOP TOO, matching the view page (owner, 26 Aug 26).
                The week window used to be a separate .seg row above; it now rides
                inside the filter row as .wkseg, so the desktop edit bar is one
                line. Order is deliberate (owner): the phone calendar opener, then
                the desktop week window, then the EXPORT icons right after the
                dates, then the highlighter and phone-only More (D558), so
                expanding Highlight pushes only the chips to its right,
                never the exports. Phone hides .wkseg (uses .filt-cal + swipe). */}
            <button className="wknav-mbtn filt-cal" aria-label="Jump to a date" title="Jump to a date"
              onClick={() => { setWeekCal('view'); notify() }}><CalIcon /></button>
            <span className="wkseg" id="weekSegE">
              <button className="wk wk-cal" aria-label="Jump to a date" title="Jump to a date"
                onClick={() => { setWeekCal('view'); notify() }}><CalIcon /></button>
              {weekWindow(CURWEEK).map(w => <button key={w.v}
                className={'wk' + (w.sel ? ' on' : '') + (w.today ? ' todaywk' : '')} data-wk={w.v}>{w.lbl}</button>)}
            </span>
            <span className="div wkdiv"></span>
            {/* Undo / redo moved to the sticky top bar (owner, Aug 26) so they
                stay in view while the page scrolls — see the topbar above. */}
            {/* Undo / redo moved to the sticky top bar (owner, Aug 26) so they
                stay in view while the page scrolls — see the topbar above. */}
            {/* + Add wave removed here (owner, 13 Aug 26) — a wave is created
                from the board's own inline "+ Wave", between Common Programme
                and the flying waves, and nowhere else. The board is reachable
                on desktop, so this page needs no separate control. */}
            <button className="abtn" id="exportSched" title="Export to Excel (CSV)" aria-label="Export to Excel (CSV)"
              onClick={() => {
                exportCSV(schedCsvName(), schedRows(publishedDays()))   /* the PUBLISHED version ([FLAG-EXPORT]) */
                /* same reason as the Inputs page's export: a phone shows nothing
                   when a download lands, so the tap otherwise reads as dead */
                HOOKS.toast('CSV downloaded', 'ok')
              }}><XlsIcon /></button>
            <button className="abtn" id="exportPdf" title="Export as PDF (print)" aria-label="Export as PDF (print)"
              onClick={() => {
                printSchedPDF()
                /* the print dialog can take a beat to appear, and on a phone it
                   slides over the page — say what to do once it does */
                HOOKS.toast('Print dialog opened — choose "Save as PDF"', 'ok')
              }}><PdfIcon /></button>
            {/* the SAME Highlight strip as the view page (owner, 23 Aug 26 —
                "highlight is on both weeks now"): one HlChips definition, the
                same two-element lead with CSS picking by width, the same
                phone fold. #searchE stays the row's right pin, untouched. */}
            <span className="lab hl-lab" title="Highlight"><HlIcon /></span>
            <button className={'hl-tog' + (HLSET.size || SEARCH ? ' on' : '')} aria-expanded={HLOPEN}
              aria-label="Highlight filters" title="Highlight filters"
              onClick={() => { toggleHlOpen(); notify() }}><HlIcon /></button>
            {/* wrapped so the phone can drop the chips to their own row below the
                icons when expanded (owner, 26 Aug 26); display:contents on desktop. */}
            <ScheduleInsightsMenu page="editsched" id="editSched" />
            <span className="hlrow"><HlChips /></span>
            {/* eslint-disable-next-line react-doctor/no-placeholder-only-field -- every search box in the app is drawn as the week's, its words inside the box beside the magnifier (owner D1127, 21 Oct 26); a screen reader reads its name from aria-label */}
            <div className="right"><div className="searchbox"><SrchIcon /><input id="searchE" placeholder="name / callsign" aria-label="Search by name or callsign"
              onInput={e => { setSearch((e.target as HTMLInputElement).value); notify() }} /></div></div>
          </div>
          {/* The "142 Scheduling board · Jul 13 / Edit mode · changes are local
              to this prototype" title was removed (owner, 22 Aug 26) on both
              widths — it carried a stale hardcoded date and being on Edit
              Schedule already says it is the edit surface. */}
          <ALPanel />
          <details className="legendbox" id="eLegendBox">
            <summary className="legend-sum">Legend — colours &amp; flags</summary>
            <div className="legend" id="eLegend" dangerouslySetInnerHTML={{ __html: legendHTML() + timeLegendHTML() }} />
          </details>
          <div className="edit-board">
            <EditWeek />
            <EditRoster />
            {/* DESKTOP: hide/show the aircrew placeholders column (owner, 26 Aug
                26). A fixed rail at the viewport's right edge — position:fixed so
                it never rides the roster's own vertical scroll — toggles
                body.ros-collapsed (interactions.ts, data-roshide); the column then
                slides off to the right and the week reclaims the width. Lives
                inside #page-editsched, so it is absent on every other page and on
                the phone (display:none under 820px). */}
            <button className="ros-rail" data-roshide type="button"
              aria-label="Hide or show the aircrew panel" title="Hide or show the aircrew panel">
              <span className="ros-rail-chev" aria-hidden="true" /><b>CREW</b>
            </button>
          </div>
        </div>
      </section>
  /* hlSig + HLOPEN + SEARCH are NEW here and load-bearing: the edit page never
     rendered the chips before, so its memo had no highlight deps at all —
     without hlSig the chips' .on state would go stale the moment a chip was
     toggled on another surface, and without HLOPEN/SEARCH the fold and the
     toggle's lit state would freeze (same reasoning as the view page's). */
  // eslint-disable-next-line react-hooks/exhaustive-deps -- HIST, HLOPEN, HLGROUP, SEARCH and CURWEEK are the store's live module values, changed between renders; they redraw the page's chrome
  ), [page, HIST.ix, HIST.stack.length, hlSig, HLOPEN, HLGROUP, SEARCH, legend, CURWEEK])

  return (
    /* .save-failed here as well as on the bar: the two movable windows are drawn OUTSIDE the shell (ui/App.tsx), and their
       opening spot moves down with the band too (17-save-status.css) */
    <div id="shell" className={[saveFailed ? 'save-failed' : '', oilTop ? 'oil-waiting' : ''].filter(Boolean).join(' ') || undefined}>
      {topbar}
      {/* [ONE-DOOR] (D305): his own "Welcome back — check your quals and CAT", after a Restore */}
      <WelcomeBack />
      {viewPage}
      {editPage}
      <section className={'page' + (page === 'inputs' ? ' on' : '')} id="page-inputs">
        {page === 'inputs' && <InputsPage />}
      </section>
      <section className={'page' + (page === 'quals' ? ' on' : '')} id="page-quals">
        {page === 'quals' && <QualsPage />}
      </section>
      <section className={'page' + (page === 'logic' ? ' on' : '')} id="page-logic">
        {page === 'logic' && <LogicPage />}
      </section>
      {/* once visited, the section DOZES (content-visibility) rather than
          display:none — scheduler.css `.page.doze` carries the measurement
          and the why; the keep-alive comment sits at lwEver above */}
      <section className={'page' + (page === 'leavewar' ? ' on' : (lwEver || prewarmed) ? ' doze' : '')} id="page-leavewar">
        {/* while its separate download arrives and its first drawing runs, the loading claw stands over the page area — only
            while the page is on screen, never for the hidden pre-warm (D1610, D1611, ui/pageclaw.ts) */}
        {(page === 'leavewar' || lwEver || prewarmed) && <DownloadedPage page="leavewar" name="the Leave War" download={LeaveWarPage} active={page === 'leavewar'} />}
      </section>
      {/* once visited the Tracker dozes too (content-visibility, same as Leave
          War above) — its whole reason is in TrackerPage.tsx */}
      <section className={'page' + (page === 'tracker' ? ' on' : trEver ? ' doze' : '')} id="page-tracker">
        {/* the same claw while the Tracker's download arrives and its chart is first drawn — its engine draws the chart
            just after the page appears, so the claw waits for the chart, or the page's "no course yet" (D1611, ui/pageclaw.ts) */}
        {(page === 'tracker' || trEver) && <DownloadedPage page="tracker" name="the Tracker" download={TrackerPage} active={page === 'tracker'} until='#page-tracker #board *, #page-tracker [data-testid="trk-nocourse"]' />}
      </section>
      <section className={'page' + (page === 'help' ? ' on' : '')} id="page-help">
        {page === 'help' && <HelpPage />}
      </section>
      <section className={'page' + (page === 'admin' ? ' on' : '')} id="page-admin">
        {page === 'admin' && <AdminPage />}
      </section>

      {/* week pan arrows + the pinned proxy scrollbar (desktop) — markup 1:1;
          visibility is driven by updateWeekNav, not by React */}
      <button className="week-nav prev" id="weekPrev" aria-label="Scroll days left" onClick={() => panDays(-1)}>‹</button>
      <button className="week-nav next" id="weekNext" aria-label="Scroll days right" onClick={() => panDays(1)}>›</button>
      <div className="hscroll" id="hscroll" role="group" aria-label="Scroll the week sideways">
        <button className="hs-arrow" id="hsL" aria-label="Scroll left" onClick={() => panDays(-1)}>‹</button>
        <div className="hs-track" id="hsTrack"><div className="hs-in" id="hsIn"></div></div>
        <button className="hs-arrow" id="hsR" aria-label="Scroll right" onClick={() => panDays(1)}>›</button>
        <span className="hs-lbl" id="hsLbl"></span>
      </div>

      <DayPop />
      <InsightsModal />
      <AirPop />
      <WeekCal />
      <Drawer />
      {/* the bell's list of notices — drawn ONCE, out here (never inside a bar: a bar that blurs what is behind it
          would become the list's frame), and hung under whichever bell is on screen — ui/topbits.tsx BellList */}
      <BellList />
    </div>
  )
}
