/* The full-screen scheduler board (deep single-day editor). The shell markup
   is 1:1 with the reference; the four panels are filled by the verbatim
   builders in an effect and re-hung on every store change, and the board's
   own delegated handlers are attached to #sbBoard. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { hang, tabEnds } from './hang'
import { DAYS } from '../engine/data'
import { shortYear } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { UNIT } from '../engine/unitview'
import { SCHED_MOVE_WORDS } from '../state/typing-hold'
import { SBDAY, CURPAGE, DPREV, HISTMODE, esc, restArmed, HLSET, SEARCH, HLOPEN, toggleHlOpen, setSearch, ARM, navGen } from '../state/view'
import { toggleChanges, doorTab } from './changesopen'
import { weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { setWeekCal, setInsights } from './pops'
import { CalIcon, DesktopIcon, HistIcon, HlIcon, PenIcon, PhoneIcon, ReorderIcon, SrchIcon, TemplatesIcon, TicketIcon } from './icons'
import { HlChips } from './hlchips'
import { oilShown, oilModeOn, toggleOilMode } from './oilmode'
import { wireHistBubble, hideHistBub, histBubRecheck, refreshHistDots } from './histbubble'
import { daySnapOf, alColor, dayDiscardCount } from '../engine/publish'
import { countLeftOut, leftOutHTML } from './leftout'
import { verSeq } from '../engine/verid'
import { versionFaceWarn } from '../engine/validate'
import { isDraftVer, draftVerLabel } from '../engine/drafts'
import { refreshSortSign } from './board-html'
import { withDaySnap, withVersionFlags, refreshWaveReports, planBannerUse, pvBannerText, pvNoBreak } from './html'
import { holdingPlace, swapKidsAround, kidsOfHTML, owesBeside, asWritten, type PanelKids } from './dayswap'
import { useSheet, keysNow, locate, pressedByKeys, menuItems, escCloses } from './sheetfocus'
import { cxDrawn, sortAllDrawn } from './windrawn'
import { wireBoardEscape } from './boardescape'
import { reconcileMissionRoleOffer } from './mission-role-offer'
import { notify } from '../state/store'
import { paletteHTML, paletteDay } from './palette-html'
import { boardHTML, boardSignHTML, boardWarnHTML, dayTabsHTML, boardMbtn, boardChange, boardArmClick, boardTab, closeScheduler, CXT, cxCommit, setCxt, SBWIDE, SBZOOM, setBoardZoom, toggleWide, SORTALL, askSortAll, cancelSortAll, sortAllCommit, setSortAll, boardDayStep, boardWeekStep, wireDayDots, wireParkedRosScroll, wireWarnSplit, wireSideGrip, SIDE_MIN, dayTplMenu, takeKeysIn } from './board'
import { CXR_CFG, addCxReason, delCxReason, renameCxReason, moveCxReason, cxReasonsSave, cxReasonsReset, cxrAreStandard } from '../engine/cxreasons'
import { canEditSched } from '../state/auth'
import { refreshHighlights } from './highlights'
import { wireRowDrag, cancelRowDrags } from './rowdrag'
import { editingText, textCaret, CARET_GONE } from './textedit'
import { useBoardVersion, useVersion, useUndoVersion } from './useStore'
import { UndoPair, SyncChip, BellButton } from './topbits'
import { globalUndoEngine } from './topstate'
import { SaveBand } from './SaveStatus'
import { sqnNum } from './export'
import { OilBand } from './OilWaitSheet'
import { clickedOutside } from './outside'
import { wirePinch } from './pinchzoom'
import { touchDragArmed, cancelTouchHold } from './drag'

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the board's frame: its bar (phone and desktop from one list), the side panel, the menus and the effects that hang the dense day built as a string (performance.md Part 1 §A — React owns the chrome, strings own the day) off one set of view state; split, the effects that swap the day's markup and keep its scroll and caret would be spread across parts whose order of running is what keeps them (B54, the caret guard), on the surface the phone budget is measured on — a rewrite with nothing for a person to gain
export function SchedBoard() {
  const version = useVersion()
  const boardVersion = useBoardVersion()
  /* [GLOBAL-UNDO] §13 phase 2 — the board's Undo/Redo pair drives the ONE timeline
     and refreshes on its version (label/disabled from undoState). */
  useUndoVersion()
  const boardRef = useRef<HTMLDivElement>(null)
  const signRef = useRef<HTMLDivElement>(null)
  const rosterRef = useRef<HTMLDivElement>(null)
  const daysRef = useRef<HTMLDivElement>(null)
  /* the chip a key pressed — found again once the strip is drawn again (below) */
  const chipKeys = useRef<string | null>(null)
  const warnRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const sideRef = useRef<HTMLDivElement>(null)
  /* The board's only home page is Edit Schedule — `open` used to be a bare
     `SBDAY != null`, so a nav click while the board was open left the
     modal (position:fixed, inset:0, z-index:400 — the whole viewport)
     fully mounted and painted on top of whatever page the user actually
     navigated to, covering that page's own nav in the process
     (docs/ui-contracts.md §The scheduler board's panels). This render
     gate is now belt-and-braces, not the only thing standing between a
     page change and a live board: state/view.ts's setPage clears SBDAY
     itself the moment the page leaves 'editsched' — the "leave SBDAY alone,
     the render gate alone is enough" choice this comment used to describe
     is GONE (reviewer-found blocker, 9 Aug 26): a document-level handler
     elsewhere (Shell.tsx's right-click clear-a-seat) trusted SBDAY!=null on
     its own as proof the board was safely open, which stopped being true
     the instant the render here stopped painting it but the state kept
     living — on View-only Sched with a board left open, a real right-click
     on the now-visible WEEK underneath cleared a seat straight through that
     escape hatch. SBDAY is cleared, full stop, not merely hidden — landing
     back on Edit Schedule does NOT resume a day; a scheduler opens one
     again, the same as any other visit. */
  const open = SBDAY != null && CURPAGE === 'editsched'

  /* THE ⋯ MENU ON A PHONE ([UNDO-TOPBAR] — owner D349, 28 Sep 26, his idea: "Maybe sort and phone/desktop can be a setting
     button?"; ⋯ rather than a gear because Sort all is an action). Sort all and the Phone / Desktop layout switch leave
     the first row for one ⋯ button in the second row, beside the highlighter, so Sync and the bell fit the first. A
     click-open popup, so it closes on a tap outside it and after a choice (the 4 Sep 26 rule), and on Escape — which
     then does not also close the board. Closed with the board. */
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef<HTMLSpanElement | null>(null)
  /* THE MENU IS DRAWN ON THE PAGE, NOT IN THE BOARD (chat 530, 23 Dec 26; ui/hang.ts): the board is the ground and never rises, so a menu
     inside it was covered by a window opened before it (Changes, ALL AVAIL), and pressing ⋯ seemed to do nothing */
  const moreMenu = useRef<HTMLDivElement | null>(null)
  /* THE ⋯ MENU BY THE KEYS (owner D1646, 5 Nov 26 — the board's small menus by the keyboard; [BOARD-KEYS-LEFT]'s roll-call of
     7 Nov 26 found this one, drawn only at a phone's width — a narrow window at a desk, a tablet with a keyboard — not yet
     reached): opened by Enter, Space or ↓ on ⋯ the keys go onto its first item and ↑ ↓ move round it, as in the board's other
     menus (sheetfocus.ts menuKeys); Escape, or a pick made by the keys, puts them back on ⋯ — before the pick acts, so a window
     the pick opens (Insights, the Sort all box) gives them back to ⋯ when it closes; the keys leaving it close it, as the
     week's ⋯ does (ScheduleInsightsMenu.tsx). Opened or picked by the mouse or a finger, nothing of this happens. */
  const moreKeys = useRef(false)
  /* the one list-maker the board's other menus use (sheetfocus.ts menuItems — the tidy-up filed with [BOARD-KEYS-LOOKS]) */
  const moreItems = () => (moreMenu.current ? menuItems(moreMenu.current) : [])
  const moreBack = () => moreRef.current?.querySelector<HTMLElement>('#sbMore')?.focus({ preventScroll: true })
  useLayoutEffect(() => {
    if (!moreOpen || !moreKeys.current) return
    moreKeys.current = false
    moreItems()[0]?.focus({ preventScroll: true })
  }, [moreOpen])
  /* an item's own press: by the keys, the keys go back to ⋯ first */
  const morePick = (e: React.MouseEvent<HTMLElement>) => { const keys = pressedByKeys(e.currentTarget); setMoreOpen(false); if (keys) moreBack() }
  useEffect(() => { if (!open) setMoreOpen(false) }, [open])
  useEffect(() => {
    if (!moreOpen) return
    const down = (e: Event) => { if (moreRef.current && !moreRef.current.contains(e.target as Node) && !moreMenu.current?.contains(e.target as Node)) setMoreOpen(false) }
    /* Escape in the one list, so it closes this menu alone, never the ALL AVAIL or changes window under it too (the code
       reads of 17 Nov 26, A — Drawer.tsx) */
    const off = escCloses(() => moreMenu.current, () => {
      const inMenu = !!moreMenu.current?.contains(document.activeElement)
      setMoreOpen(false)
      if (inMenu) moreBack()
    }, moreRef.current?.querySelector<HTMLElement>('#sbMore') ?? null)
    document.addEventListener('pointerdown', down, true)
    return () => { document.removeEventListener('pointerdown', down, true); off() }
  }, [moreOpen])
  /* A WINDOW WIDENED PAST A PHONE'S WIDTH TAKES THE MENU WITH ITS ⋯ (the Opus read's question 3, 8 Nov 26): above 820 the ⋯
     is not drawn (18-oil-board.css) and its open menu went out of sight with it — still open, so its Escape (the one list's
     entry above) took the next Escape, which closed nothing anyone could see, and the board's own Escape never came. */
  useEffect(() => {
    if (!moreOpen || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(min-width:821px)')
    const wide = () => { if (mq.matches) setMoreOpen(false) }
    if (mq.addEventListener) mq.addEventListener('change', wide)
    else mq.addListener?.(wide)
    return () => { if (mq.removeEventListener) mq.removeEventListener('change', wide); else mq.removeListener?.(wide) }
  }, [moreOpen])
  /* THE MENU OPENS WHOLE ON SCREEN (W18, 5 Oct 26): from the button's left edge, or its right edge at the screen's side; and it follows the
     button while the board scrolls or pans */
  useLayoutEffect(() => (moreOpen && moreMenu.current && moreRef.current ? hang(moreMenu.current, moreRef.current) : undefined), [moreOpen])

  /* ESCAPE CLOSES THE BOARD AS ✓ DONE DOES, with the keyboard nowhere or on a button and nothing over the board
     ([BOARD-ESCAPE-CLOSE], 30 Oct 26 — the rules and why: ui/boardescape.ts). Listening only while the board is open.
     AND THE KEYBOARD COMES BACK (the design guide §2 — "the keyboard returns to the button that opened a thing"): where
     it was when the board opened — a control of the week behind, found again by its id or data attribute after the
     week's string redraw (sheetfocus.ts locate) — once the board closes by any way out, unless something else has taken
     it meanwhile. The day's date that opens the board is a stop for the keys since 3 Nov 26 ([BOARD-OPEN-BY-KEYS]), so
     the keys go back to it — after Enter or Space on it, and after a click on it too (a click puts the focus there, with
     no ring, :focus-visible); where the keys were nowhere, nowhere is where they go back to: off the board's own buttons,
     now hidden. Not on a page change (the week is no longer on screen). */
  useEffect(() => {
    if (!open) return
    const off = wireBoardEscape()
    /* the board's own box, held for the close below (it is one box for the board's life — `hidden`, never re-made) */
    const root = rootRef.current
    const was = keysNow()
    const back = was && was.isConnected && !root?.contains(was) ? locate(was) : null
    /* OPENED BY THE KEYS — Enter or Space on the week's date ([BOARD-OPEN-BY-KEYS], board.ts openSchedulerByKeys): the
       keys go onto the board's own box (no ring of its own: a place for them to land, as a question sheet's box is), so
       the next Tab reaches the board's first button and not the week hidden behind it. The way back above is read first,
       so Escape and ✓ Done still give the keys back to the date. The box takes the keys only while a board opened so is up
       (tabindex -1, given here and taken back as it closes): a press on the board's blank space must not take them.
       AND ONLY UNTIL THE KEYS LEAVE IT (the fresh read of 3 Nov 26, finding 2): its first blur takes the tabindex back —
       kept, a later press on the board's blank space put the keys on the box, where a movable window over the board read
       them as "in a box behind" and would not close on Escape, and the keys no longer went back to an opener. */
    const keyed = takeKeysIn() && !!root
    const untab = () => root?.removeAttribute('tabindex')
    if (keyed) { root!.tabIndex = -1; root!.addEventListener('blur', untab, { once: true }); root!.focus({ preventScroll: true }) }
    const giveBack = () => {
      if (CURPAGE !== 'editsched') return
      const now = document.activeElement as HTMLElement | null
      const inBoard = !!now && !!root?.contains(now)
      if (now && now !== document.body && !inBoard) return
      const to = back ? back() : null
      if (to && to.isConnected) to.focus({ preventScroll: true })
      else if (inBoard) now!.blur()
    }
    return () => {
      off()
      giveBack()
      if (keyed) { root!.removeEventListener('blur', untab); untab() }
    }
  }, [open])

  /* PINCH TO ZOOM THE DAY — the desktop layout on a phone (owner D1107, D1109, 21 Oct 26; [BOARD-PHONE-PINCH-ZOOM]). Two
     fingers on the day (.sb-main — the panels, the waves and the side column) zoom it, never the bar above it, which
     stands at its phone size in this layout (13-board-rows-responsive.css); out until the day's whole width fits the
     screen, in to twice normal (ui/pinchzoom.ts). The zoom is the day's CSS zoom, kept in SBZOOM across days and
     dropped whenever the board closes — ✓ Done or a page change — so the next open is at today's size. Only on a phone
     (the layout switch is offered only up to 820 wide); the phone layout has no pinch of its own. */
  const [, setZoomTick] = useState(0)
  const wide = SBWIDE   // the store's live value, read on this render (a module value changes between renders)
  useEffect(() => {
    if (!open) { setBoardZoom(1); return }
    const main = mainRef.current
    if (!wide || !main) return
    return wirePinch({
      surface: main,
      target: () => mainRef.current,
      get: () => SBZOOM,
      min: () => {
        const r = rootRef.current, m = mainRef.current
        return r && m && m.offsetWidth ? Math.min(1, r.clientWidth / m.offsetWidth) : 1
      },
      /* the zoom is a variable the stylesheet applies only up to 820 wide (13-board-rows-responsive.css): a phone turned
         on its side past that shows the day at today's size, never stuck at a zoom nothing there can change (the code
         read's finding 1); the board is drawn again so React holds what was written (its finding 9) */
      apply: z => {
        setBoardZoom(z)
        mainRef.current?.style.setProperty('--sbz', String(z))
        setZoomTick(t => t + 1)
      },
      canStart: () => !touchDragArmed() && !!window.matchMedia && window.matchMedia('(max-width:820px)').matches,
      blockTwo: touchDragArmed,
      onStart: () => { cancelTouchHold(); cancelRowDrags() },
    })
  }, [open, wide])

  /* LOCK THE PAGE WHILE THE BOARD IS OPEN (owner-reported, 11 Aug 26 — "I
     could scroll and see the edit schedule board leaking into it, and in the
     end I was controlling the edit schedule board view at the bottom").
     The board is position:fixed over the whole viewport, but the shell behind
     it stayed a live scrolling document, so a drag that started anywhere
     outside .sb-main went to the WEEK. Measured before the fix: 2400px of page
     scrolled away under an open board, at 390px — and the same on the build
     before History, so this is an old fault that a lot of scrolling on a phone
     finally surfaced, not something History introduced.
     The scroll position is captured and put back by hand. `overflow:hidden`
     keeps it in Chrome and Safari today, but it is not guaranteed to, and
     landing the scheduler back on a week scrolled to the top after every visit
     to the board would be a worse bug than the one being fixed. Restoring a
     value that never moved is a no-op, so this costs nothing where the browser
     already does the right thing. */
  /* a layout effect: the board takes its place before the frame that first shows it */
  useLayoutEffect(() => {
    if (!open) return
    const el = document.scrollingElement || document.documentElement
    const y = el.scrollTop, x = el.scrollLeft
    document.body.classList.add('sb-lock', 'sb-board-up')
    /* the board stands as page content at the top of the document (D1081, below), and the document is held to one
       screen at its top while it is open, its place put back on the close. Not left where it was, the board over it: an
       iPhone scrolls a document that can scroll to show the box being typed in, and leaves it scrolled when the keys go
       down — the board rose a little more at every tap, the page's empty foot below it (his picture, 19 Oct 26, 16:13) */
    document.documentElement.classList.add('sb-board-up')
    el.scrollTop = 0; el.scrollLeft = 0
    return () => {
      document.body.classList.remove('sb-lock', 'sb-board-up')
      document.documentElement.classList.remove('sb-board-up')
      el.scrollTop = y; el.scrollLeft = x
    }
  }, [open])

  /* NOTHING BEHIND THE BOARD SHOWS ABOVE A PHONE KEYBOARD (his bug report, 25 Sep 26 — "as the keyboard shows, u can
     see a small area of the edit or view only schedule behind the scheduler board"; picture
     docs/img/bugs/2026-09-25-board-keyboard-gap.png). The board is position:fixed, inset:0 — sized to the LAYOUT
     viewport — while a phone keyboard shrinks and pans the VISUAL one, so the page behind could scroll into the strip
     between the board and the keyboard. Two halves, each enough on its own: the board FOLLOWS the visible area (its
     top and height from window.visualViewport, re-read on every resize and pan — the History bubble's and the Leave
     War sheet's own signal), and the page behind is not painted while the board is open (body.sb-board-up, CSS — never "sb-open": that is the class of the date that OPENS the board, on the click router's exclusion list, and on the body it swallowed every blank-tap clear), so a gap
     could only ever show the board's own background. A pinch zoom (scale > 1) is left alone: the board zooms with the
     page, as it always has. Chromium cannot raise an iPhone keyboard, so the real proof is his phone (the look card);
     the walk shrinks the visual viewport by script. */
  /* NO LONGER FOLLOWED (owner D1081, 19 Oct 26 — his two iPhone recordings: the board stood a keyboard's height out of
     place for a frame or three as the keys closed, first when it followed on the visual viewport's events and still
     when it followed frame by frame): an iPhone moves its screen back the moment the keys start down, before any script
     runs, so anything placed by script is a frame behind it. The board is left at the layout's full size
     (position:fixed, inset:0), so it moves with the iPhone's own scroll, never behind it; the visible slice always lies
     inside it, and the page behind stays unpainted (the second half above, which alone answers his 25 Sep 26 gap). The
     box being typed in is brought above the keys by its own list's scroll once they are up (kbscroll.ts — never on the
     press: on his iPhone that ate the tap, his recording of 19 Oct 26 16:59).
     AND NOT A FIXED LAYER (his fifth report, 19 Oct 26, Chrome on his iPhone, frame by frame: with nothing placing it by
     script, the iPhone itself drew the fixed board a keyboard's height lower on the first frame of the keys closing). So
     while it is open the board is ordinary page content — position:absolute at the top of the document, a screen tall
     (10-board-history.css), the document held to that one screen while it is open (html.sb-board-up, the effect above):
     an iPhone moves page content with its own scroll in the same frame, and has no fixed layer to place. data-kblayer
     keeps it a whole screen of its own to the keyboard lift (kbscroll.ts): never raised — a box in it rides the page's
     own scroll first, the one the iPhone makes for its keys, then the board's list — and held at the height its layout
     had from the tap until the typing ends (holdFull, --kbfull), so a layout a browser shortens for the keys never cuts
     the board short under a page already scrolled on: his black band of 19 Oct 26 17:10 (Fable's read; those pictures were
     of the 16:49 build, which held the board's body to the visible height by script). */

  /* wires HOOKS.closeBoardDialogs — state/view.ts's closeBoardState() calls
     it, but the board's own dialog state (CXT, SORTALL) lives here, in the
     one component that owns it, not in state/ (see the doorway comment on
     closeBoardState itself). Raw setters, not the askCx/cancelSortAll
     "commands" — those call notify() themselves, which closeBoardState has
     no business doing mid-close; the caller (setPage) already gets its own
     notify() from whoever calls it. Wired once, like store.ts's wireStore()
     wires HOOKS.editMode/render* once at boot. */
  useEffect(() => {
    /* the changes list and any bubble go with them: both are opened from the
       board's own bar, so a page change that closes the board must not leave
       either painting over whatever the user navigated to */
    HOOKS.closeBoardDialogs = moved => {
      if (moved) {
        if (cxHalfTyped()) HOOKS.toast(SCHED_MOVE_WORDS, 'warn')
        /* its box left before it goes, or an iPhone keeps its keys up (the button that opened it is gone with the board) */
        const a = document.activeElement as HTMLElement | null
        if (a?.closest('#cxPop,#sortAllPop')) a.blur()
      }
      setCxt(null); setSortAll(null); hideHistBub()
    }
    return () => { HOOKS.closeBoardDialogs = () => {} }
  }, [])

  /* the board's own handlers, attached once */
  useEffect(() => {
    const el = boardRef.current!
    el.addEventListener('click', boardMbtn)
    el.addEventListener('click', boardArmClick)
    el.addEventListener('change', boardChange)
    const offDrag = wireRowDrag(el)
    /* the dots are a scrub bar as well as seven tap targets (owner, 11 Aug
       26) — press and slide along them to run through the week */
    const offDots = wireDayDots(daysRef.current!)
    /* the parked aircrew handle hands its vertical drag back to the board
       (owner, 11 Aug 26) — a fixed element's scroll goes to the viewport,
       which cannot scroll here, so it went nowhere */
    const offRos = wireParkedRosScroll(mainRef.current!)
    /* the History bubble rides on the WRAP, one level up from #sbBoard: the
       personal-inputs panel is #sbBoard's sibling inside it, and both are
       re-hung by their own string diffs, so a listener on either child would
       be thrown away with it. Same reason wireRowDrag delegates here. Its
       click handler is registered after the board's own two above, and never
       stops propagation — with History on, a tap still arms and still edits
       (histbubble.ts). */
    const offHist = wireHistBubble(wrapRef.current!)
    /* the desktop grip that resizes the checks panel against the roster below it
       (owner, Aug 26) — a no-op until dragged, phone grip is display:none */
    const offSplit = sideRef.current ? wireWarnSplit(sideRef.current) : () => {}
    /* and the panel's own width, by its left edge (D1113, D1118 — board.ts wireSideGrip) */
    const offSide = sideRef.current ? wireSideGrip(sideRef.current) : () => {}
    return () => {
      el.removeEventListener('click', boardMbtn); el.removeEventListener('click', boardArmClick)
      el.removeEventListener('change', boardChange); offDrag(); offDots(); offRos(); offHist(); offSplit(); offSide()
    }
  }, [])

  /* THE DRAWER HAS TO CLEAR THE BAR (owner, 11 Aug 26 — "the aircrew tab
     shouldn't be blocked by the bar at the top area"). Opened, it was
     top:0/bottom:0 against the viewport and painted straight over the day,
     the undo pair and ✕ Close.
     The drawer stays pinned to the viewport (it must — .sb-main, the only
     box that sits below the bar, is also the phone board's scroller, so
     anchoring to it makes the drawer scroll away with the day), which means
     CSS needs the bar's height as a number. An OBSERVER rather than a read
     in this render effect: measured once per render it came out 5px short,
     because the effect runs before the bar's final reflow — the observer
     fires again on that reflow and on anything else that changes the bar's
     height later, such as the version dropdown appearing on a day that has
     published versions. */
  useEffect(() => {
    const root = rootRef.current, top = topRef.current
    if (!root || !top || typeof ResizeObserver === 'undefined') return
    /* …and, for a phone on its side (owner D1780, 8 Nov 26 — 10-board-history.css), the head's height: the rows above the
       bar's own line (Calendar, the title, the day strip, search), which scroll away there while the bar stays, less
       the bar's 10px top padding, so the line keeps its padding once stuck; and the board's own height, which the crew
       column under the bar is sized from. The bar's line is the highlighter chips and the action buttons — a hidden one
       has no offsetParent and is left out. */
    const publish = () => {
      root.style.setProperty('--sb-topH', top.offsetHeight + 'px')
      const line = [...top.querySelectorAll<HTMLElement>(':scope > .sb-hl, :scope > .sb-actions')].filter(el => el.offsetParent)
      root.style.setProperty('--sb-headH', (line.length ? Math.max(0, Math.min(...line.map(el => el.offsetTop)) - 10) : 0) + 'px')
      root.style.setProperty('--sb-boardH', root.clientHeight + 'px')
    }
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(top); ro.observe(root)
    return () => ro.disconnect()
  }, [])

  /* renderScheduler: fill every panel from the verbatim builders. Each panel
     is written ONLY when its markup changed — the reference's setHTML diff
     (B54), which is also what keeps a focused field alive through an
     unrelated panel's change and keeps a board edit inside the phone
     budget. */
  const panelPrev = useRef<any>({})
  /* a panel written section by section under the caret: what each of its sections shows now, and the navigation
     generation of its last whole write (put, below) */
  const panelKids = useRef<Record<string, { nav: number; kids: PanelKids | null }>>({})
  const pendingPaint = useRef<{ di: number; nav: number } | null>(null)
  const [settledPaint, setSettledPaint] = useState(0)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const resume = () => {
      if (!pendingPaint.current) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        const pending = pendingPaint.current
        if (!pending) return
        if (CURPAGE !== 'editsched' || SBDAY !== pending.di || navGen() !== pending.nav) {
          pendingPaint.current = null; return
        }
        if (editingText()) {
          /* …OR THE CARET HAS MOVED TO ANOTHER SECTION OF THE BOARD, AND THE ONE IT LEFT IS STILL OWED (Fable's scenario
             design, B3, 25 Nov 26 — a box of another section clicked, nothing typed): the paint under the caret writes
             that section and holds the new one, so it runs now rather than at the next save */
          const c = textCaret(), b = boardRef.current, rec = panelKids.current.board
          if (!c || !b || !b.contains(c) || !rec || !owesBeside(b, rec.kids, c)) return
          setSettledPaint(n => n + 1); return
        }
        pendingPaint.current = null
        setSettledPaint(n => n + 1) // UI only: no mutation, history or validation.
      }, 0)
    }
    /* …and when a pressed box is let go without the focus arriving (textedit.ts CARET_GONE — a finger that scrolled) */
    document.addEventListener('focusout', resume); document.addEventListener(CARET_GONE, resume)
    return () => { clearTimeout(timer); document.removeEventListener('focusout', resume); document.removeEventListener(CARET_GONE, resume) }
  }, [])
  useEffect(() => {
    /* Still keyed on a bare `SBDAY == null`, not `!open` (considered and
       reverted, 9 Aug 26 — reviewer had asked for `!open` here as a
       "wasted work only" cleanup, since a board left open on the wrong
       page used to rebuild all four panels into a hidden subtree on every
       repaint). Two things changed that call once setPage (above) clears
       SBDAY itself the moment the page leaves 'editsched': first, the
       wasted work the request was about no longer happens on any path a
       real user can reach — SBDAY IS null on every other page now, so this
       guard already skips the rebuild the ordinary way. Second, and why
       `!open` was reverted rather than kept as extra safety: `SBDAY != null`
       with CURPAGE not yet 'editsched' is now a TEST-ONLY state (`
       window.openScheduler`/`window.setPage` called directly, the
       deliberate pattern this whole suite uses to test a render/role gate
       in isolation without a click path — warnjump.test.tsx, board-
       stores.test.tsx's duty-crew test, the squadron-member e2e test, and
       others), and `!open` made the panels never render AT ALL in that
       state — which does not test the gate, it just makes every assertion
       about what the gate withholds vacuously true, the exact "proves
       nothing" trap this codebase's own comments warn about elsewhere
       (interactions.ts, the squadron-member e2e test). Reverted rather than
       patched further: the performance concern is real but already answered
       by the setPage fix above, and this guard's ONE job is deciding
       whether the panels have a day to render, which SBDAY alone answers
       correctly. */
    if (SBDAY == null) { panelPrev.current = {}; panelKids.current = {}; pendingPaint.current = null; return }
    /* WHILE A TEXT BOX HAS THE CARET, EVERY PANEL THAT DOES NOT HOLD IT IS STILL WRITTEN (W15, the Codex stack check,
       5 Oct 26; D509 — a timing warning "shows in the warning list"). The board used to write nothing at all until the
       caret left text; on the Tab route that is a whole day, and the list said "No conflicts" beside a line it should
       have named. The panel with the caret waits, as before (pendingPaint stays set and the paint after the caret
       leaves writes it); inside it the wave header's clock is corrected in place (W16). A look at an older version,
       and a caret that is not in the board's own panel, keep the old rule — nothing is written. */
    let caret: HTMLElement | null = null
    if (editingText()) {
      pendingPaint.current = { di: SBDAY, nav: navGen() }
      caret = textCaret()
      if (!caret || DPREV.has(SBDAY) || !boardRef.current || !boardRef.current.contains(caret)) return
    } else pendingPaint.current = null
    const di = SBDAY
    boardRef.current!.dataset.unit = UNIT   // whose day is drawn here (board.ts boardChange)
    const put = (el: HTMLElement, key: string, html: string) => {
      if (panelPrev.current[key] === html && asWritten(el, caret)) return   // a box typed in is not what was written: dayswap.ts asWritten
      /* the caret's own panel: owed, written whole when the caret leaves — and remembered as owed, not as what it last
         showed, or an Undo that puts it back to that leaves the typed value on screen (the re-walk of the D994 batch,
         19 Oct 26). INSIDE IT, EVERY SECTION BUT THE CARET'S IS WRITTEN NOW ([UI-SLEEK-PASS] round 4's leftovers (4),
         25 Nov 26 — ui/dayswap.ts swapKidsAround): the board's whole day is this one panel, so an input's start typed under
         Personal Inputs left its Ground Programme row one change behind for as long as the caret stayed on the board.
         `panelKids` is what each of its sections now shows (an owed one marked so), for the next paint under the caret. */
      if (caret && el.contains(caret)) {
        /* …NOT AFTER THE WEEK, THE PAGE OR THE SESSION HAS MOVED UNDER IT (the fresh Opus read's finding 1, 25 Nov 26): the
           week stepped on the Board keeps the same weekday, so every section keeps its day and name — only the week tells
           this Monday's from next Monday's, and the caret's section would have stayed last week's beside the new week's
           others. A change of the navigation generation since the panel was last written whole writes nothing, as before */
        const rec = panelKids.current[key]
        if (!rec || rec.nav !== navGen()) { delete panelPrev.current[key]; return }
        const r = swapKidsAround(el, html, rec.kids || (typeof panelPrev.current[key] === 'string' ? kidsOfHTML(panelPrev.current[key]) : null), caret)
        rec.kids = r.kids
        if (r.held) delete panelPrev.current[key]; else panelPrev.current[key] = html
        return
      }
      el.innerHTML = html; panelPrev.current[key] = html; panelKids.current[key] = { nav: navGen(), kids: null }
    }
    /* with a caret, the writes above it must not move the box he is typing in */
    const set = (el: HTMLElement, key: string, html: string) => { if (caret && caret.isConnected) holdingPlace(caret, () => put(el, key, html)); else put(el, key, html) }
    set(daysRef.current!, 'days', dayTabsHTML(di))
    /* THE KEYS STAY ON THE CHIP THEY PRESSED (owner D1646): the strip is drawn again from its string when the day or the week
       changes, which took the chip the keys were on away with it */
    if (chipKeys.current) {
      const c = daysRef.current!.querySelector<HTMLElement>(chipKeys.current)
      chipKeys.current = null
      if (c && document.activeElement !== c) c.focus({ preventScroll: true })
    }
    /* same lazy orphan prune as the edit week */
    if (DPREV.has(di) && !daySnapOf(di, DPREV.get(di))) DPREV.delete(di)
    if (DPREV.has(di)) {
      const ver = DPREV.get(di)
      /* a look at a PUBLISHED version wears that version's warnings (owner, D187 — html.ts withVersionFlags); a plan
         stays flag-free */
      let checks = ''
      withDaySnap(di, ver, () => withVersionFlags(di, ver, () => {
        set(signRef.current!, 'sign', boardSignHTML(di, true))
        set(boardRef.current!, 'board', '<div class="pv-frozen">' + boardHTML(di, true) + '</div>')
        if (!isDraftVer(ver) && versionFaceWarn(di, ver)) checks = boardWarnHTML(di, true)
      }))
      /* the live-checks panel becomes the preview banner — with, under it since D187, the checks the published version
         shows (read only), never today's working ones. (Was: "a past version is never validated, so live warnings
         against it would be nonsense" — still true of TODAY's warnings; the version's own are what it shows.)
         Reworded to match the week's html.ts banner in lockstep (owner, 16 Aug
         26): a DRAFT preview offers "Switch to this plan" (draftSelect via
         data-draftgo); an ISSUED preview offers "Load onto working copy" (the
         reworded restore), a two-tap confirm when the day carries unpublished
         edits (restArmed). Both carry a "← Back to live copy" home button, the
         board's equivalent of the week head's Live-copy control. */
      /* pend is the LIVE discard count (dayDiscardCount) — computed here, OUTSIDE
         the withDaySnap block above, so pending is restored; one authority shared
         with the week renderer and the recovery handler (P2-IMPL-09). */
      const pvd = isDraftVer(ver), armed = restArmed(di, ver), pend = dayDiscardCount(di, ver)
      set(warnRef.current!, 'warn',
        `<div class="dprev-bar"${(!pvd && verSeq(ver) !== 0) ? ` style="--alc:${alColor(verSeq(ver))}"` : ''}>`
        + `<button class="dbeak dprev-back" data-golive="${di}" title="Return to your live working copy">← Back to live copy</button>`
        + (pvd
          /* the look's eye is the app's drawn line eye, as the week's banner and the selector wear it (D1792 (a)) */
          /* [PLAN-BANNER-IN-USE] his D3173: names your working copy, then the plan to switch to (html.ts planBannerUse);
             his D3174: no "plan" before the name (a renamed plan too, his D3223, as the week's banner) */
          /* his D3272: the words as sentences in one wrapper (html.ts pvBannerText), the buttons the bar's own pieces */
          ? pvBannerText([`Viewing <b>${esc(draftVerLabel(di, ver))}</b>${pvNoBreak('&nbsp;— read-only.')}`, planBannerUse(di, ver, true), `Switch to <b>${esc(draftVerLabel(di, ver))}</b> to make it your working copy.`])
            + `<button class="dbeak dprev-switch" data-draftgo="${di}" data-draftid="${esc(String(ver).slice(2))}" title="Make this plan your live working copy — your current one is stowed under its own name">Switch to this plan</button>`
          : pvBannerText([`Viewing the issued <b>${esc(draftVerLabel(di, ver))}</b>${pvNoBreak(': read-only.')}`, 'It never changes.'])
            + (armed
              ? `<span class="dprev-acts"><button class="dbeak dprev-restore warn" data-restore="${di}" data-rver="${ver}" title="This discards your ${pend} unpublished edit${pend === 1 ? '' : 's'} on the working copy — the issued versions stay unchanged">Discard ${pend} edit${pend === 1 ? '' : 's'} &amp; load — confirm</button><button class="dbeak ro dprev-cancel" data-restcancel="${di}" title="Keep your current working copy">Keep editing</button></span>`
              : `<button class="dbeak dprev-restore" data-restore="${di}" data-rver="${ver}" title="Load this issued version onto your working copy to edit — nothing is published until you Publish AL, and the issued versions stay unchanged">Load onto working copy</button>`))
        + `</div>` + checks)
    } else {
      set(signRef.current!, 'sign', boardSignHTML(di))
      set(boardRef.current!, 'board', boardHTML(di))
      set(warnRef.current!, 'warn', leftOutHTML(di) + boardWarnHTML(di))
    }
    /* THE BOARD'S OWN DAY (the absence-record re-test, W6 R19, 26 Sep 26 — on main): paletteDay() is the edit week's
       answer — the armed slot's day, else the day the week behind is scrolled to — and the board draws no day name, so
       Thursday's board listed Monday's crew: a man on leave Thursday showed free. An armed slot still wins. */
    set(rosterRef.current!, 'roster', paletteHTML(ARM && ARM.di >= 0 ? ARM.di : di, { head: false }))
    if (caret) { refreshWaveReports(boardRef.current); refreshSortSign(boardRef.current, di) }
    refreshHighlights()
    /* the gold dots, as on the edit week ([HIST-PHONE-HIDE], D345) — over the board wrap, where the bubble is wired */
    refreshHistDots(wrapRef.current)
    countLeftOut(warnRef.current)
    /* an open Blue/Red question hangs inside the board's own panel — put it back after a rewrite (P2-F3, as on the week);
       with the caret on the board, inside the held place too (Astra's read, finding 2, 25 Nov 26): a section above the
       caret written under it takes its question away, and putting it back moves the box he is typing in down by its height */
    if (caret && caret.isConnected) holdingPlace(caret, reconcileMissionRoleOffer); else reconcileMissionRoleOffer()
    /* a repaint replaces a panel's markup wholesale, so a bubble that is up
       may have just lost the cell it hangs on — re-anchor it, or take it down
       if the row has gone (audit, 12 Aug 26). Before this it only noticed on
       the next scroll, so a pinned bubble could go on telling a deleted row's
       story from stale coordinates. */
    histBubRecheck()
  }, [version, boardVersion, settledPaint])

  const d = open ? DAYS[SBDAY] : null

  return (
    <div className={'schedboard' + (SBWIDE ? ' sb-wide' : '')} id="schedBoard" data-kblayer="" ref={rootRef} hidden={!open}>
      {/* ONE ROW ON A PHONE (owner, 11 Aug 26 — comp approved before build).
          The bar was four stacked rows and 166px of a 780px screen: title, the
          seven Mon–Sun chips, then six buttons wrapping onto two lines. It is
          43px now. Three moves got it there, and each is the owner's own ask:
          the day chips become dots and the day is reached by SWIPING (the
          gesture the view week already uses), `+ Line` goes entirely because
          every wave header already carries one, and every remaining control
          shows only its icon.
          The labels are still in the DOM — `.bl` is display:none under 820px,
          not removed — so desktop is untouched, the accessible name of each
          button is still its words, and nothing here needs a second markup
          path to maintain. */}
      <div className="sb-top" ref={topRef}>
        {/* THE CALENDAR ICON, TOP-LEFT (owner, 22 Aug 26 — "on scheduler board
            mode, the top left u could put a calendar icon to select the date").
            Opens the same month picker as the schedule seg, but in 'board'
            context so the tapped date both loads its week AND opens that day on
            the board. */}
        <button className="abtn sb-calbtn" id="sbCal" title="Jump to a date" aria-label="Jump to a date"
          onClick={() => { setWeekCal('board'); notify() }}>
          <span className="bi"><CalIcon /></span>
          <span className="bl"> Calendar</span>
        </button>
        <div className="sb-title">
          {/* THE DAY NAME IS CUT TO THREE LETTERS ON A PHONE (owner, 12 Aug 26 —
              "Seems like the Wednesday blocked off the date. Maybe use short
              form days"). `.sb-title` is nowrap + ellipsis under 820px, so the
              longest day names ate the whole box and the date came out as
              "Jul…". The word is SPLIT rather than shortened: the tail is a
              `.bl`, the same label class every control on this bar uses, so
              desktop still reads "Wednesday" and there is one markup path.
              Three letters is what the day strip and `dowShort` already use —
              "Wed", "Tue", "Thu" — so the bar and the dots agree. */}
          <b id="sbDay">{d ? d.dow.slice(0, 3) : ''}<span className="bl">{d ? d.dow.slice(3) : ''}</span></b> <span className="mono" id="sbDate">{d ? shortYear(d.dt) : ''}</span>
          {d && d.today ? <i className="sb-today" title="today" /> : null}
          <span className="bl"> · scheduler board</span>
          {/* THE SQUADRON IN VIEW'S NUMBER (batch 1's second half §3 item 8, the approved drawing b1-2 —
              docs/mock/2026-11-22-msq-b1-screens/img/b1-2-d.png, -p.png): a small grey number after the day title, the
              schedule in view's (ui/export.ts sqnNum — never a written-in "142"), shown for every squadron as drawn.
              Inside the title, so the bar's buttons do not move; on a phone it rides the title's ellipsis. */}
          <span className="sb-sqn">{sqnNum('schedule')}</span>
        </div>
        {/* ARROWS AT THE EDGES, AND NO SWIPE (owner, 12 Aug 26 — "remove the
            swipe for the mobile scheduler board too. Just put arrows at the
            edges of the bar at the top to navigate left and right between
            days.")
            They flank the DAY STRIP rather than sitting at the two ends of the
            bar's first line, and that is the only liberty taken with the ask:
            the first line is the title plus eight 30px buttons and has 6px of
            slack at 390px, so a pair of arrows there could only come out of the
            day name — which is down to ~107px and is the one thing the bar must
            keep (the 11 Aug rule: nothing joins this bar without something
            leaving it). The day strip is the row that is ABOUT choosing a day,
            it is 21px of mostly empty width, and arrows at its two ends put
            them at the screen's edges under the thumbs, which is what was
            asked for. `.sb-nav` is display:contents above 820px and the arrows
            are hidden there, so the desktop bar is untouched — it still has all
            seven days on it as chips, which is why it never needed a swipe or
            an arrow in the first place.
            PHONE: THE DOTS ARE REMOVED (owner, 23 Aug 26) — the row between
            the arrows carries SEARCH + HIGHLIGHT now, and the arrows plus the
            day title carry "which day". Desktop keeps its chips, still a
            scrub bar; the removal is display:none in CSS so dayTabsHTML,
            wireDayDots and every jsdom test are untouched. */}
        <div className="sb-nav">
          {/* No longer disabled at the week's ends (owner, 22 Aug 26): stepping
              off Monday loads the previous week's Sunday, and off Sunday the next
              week's Monday — a continuous day flow. boardDayStep does the load. */}
          <button className="abtn sb-arrow" id="sbPrevDay" title="Previous day"
            disabled={SBDAY == null}
            onClick={() => boardDayStep(-1)}><span className="bi">‹</span><span className="bl"> Previous day</span></button>
          {/* the same seven buttons on both surfaces — CSS makes them chips on a
              desktop and dots on a phone, so there is one list, one click
              handler, and a tap on a dot still jumps straight to that day */}
          {/* THE CHIPS TAKE THE KEYS (owner D1646, 5 Nov 26 — the mock-up's picture 2c): each is a Tab stop with role="button"
              (board.ts dayTabsHTML), and Enter or Space here presses the one the keys are on BY ITS CLICK (the fresh read's F2,
              5 Nov 26): stepping the day straight from here skipped the document's click listeners, so a window over the board
              (Traffic, the day details — barfree.ts) and a board menu stayed up over the new day, a line typed there going to the
              old day's wave. The click closes them first, then the strip's own onClick steps the day or week; the keys then stay
              on that chip once the strip is drawn again (chipKeys, above). A held key's repeats press nothing. */}
          {/* eslint-disable-next-line react-doctor/no-static-element-interactions -- a box that hands a press, by the mouse or the keys, to the day and week chips drawn inside it by the board's builder (board.ts): the chips themselves are the controls, each role="button" with tabindex 0; drawn as spans, not buttons, because a button would take a button's own look and box in a bar whose rows are measured */}
          <div className="sb-days" id="sbDays" ref={daysRef}
            onClick={e => { const t = (e.target as HTMLElement).closest('[data-sbtab],[data-sbweek]') as HTMLElement | null; if (!t) return; if (t.dataset.sbweek != null) boardWeekStep(+t.dataset.sbweek); else boardTab(+t.dataset.sbtab!) }}
            onKeyDown={e => {
              if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return
              const t = (e.target as HTMLElement).closest('[data-sbtab],[data-sbweek]') as HTMLElement | null
              if (!t) return
              e.preventDefault()
              chipKeys.current = t.dataset.sbweek != null ? `[data-sbweek="${t.dataset.sbweek}"]` : `[data-sbtab="${t.dataset.sbtab}"]`
              t.click()
            }} />
          {/* SEARCH + HIGHLIGHT in the freed middle of the day row (owner, 23
              Aug 26 — the phone dots left it empty between the arrows). On
              desktop .sb-nav is display:contents, so these flow into the
              bar's flexible middle beside the day chips. The toggle lights
              while a filter/search is live AND the strip is folded, so a
              filtered board is never mysterious; #searchB is the #searchV
              idiom exactly — uncontrolled, wiped by the blank-click clear
              (interactions.ts). */}
          <button className={'abtn sb-hltog' + ((HLSET.size || SEARCH) && !HLOPEN ? ' on' : '')} id="sbHl"
            aria-expanded={HLOPEN} aria-label="Highlight filters" title="Highlight by category / quals"
            onClick={() => { toggleHlOpen(); notify() }}><HlIcon /></button>
          {/* the keys leaving the button or the menu close it, as the week's ⋯ does */}
          <span className="sb-morewrap" ref={moreRef}
            onBlur={e => { if (moreOpen && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node) && !moreMenu.current?.contains(e.relatedTarget as Node)) setMoreOpen(false) }}>
            <button className={'abtn sb-more' + (moreOpen ? ' on' : '')} id="sbMore" aria-haspopup="menu" aria-expanded={moreOpen}
              aria-label="More — Sort all and the layout" title="Sort all · Phone / Desktop layout"
              onKeyDown={e => {
                if (e.key !== 'ArrowDown' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
                e.preventDefault()
                if (moreOpen) moreItems()[0]?.focus({ preventScroll: true })
                /* opened as a press of ⋯ is (Astra's read, finding 1, 8 Nov 26): the press is a click outside any other board
                   menu, so + Block's or Templates' menu goes as this one opens — one menu up, one Escape — and the press is
                   known to be the keys' (this ↓ was pressed on ⋯) */
                else e.currentTarget.click()
              }}
              onClick={e => { const keys = pressedByKeys(e.currentTarget); if (!moreOpen) moreKeys.current = keys; setMoreOpen(!moreOpen) }}>⋯</button>
            {/* eslint-disable-next-line react-doctor/no-static-element-interactions -- the menu's own ↑ ↓, moving the keys between its items, which are the controls (each a button with role="menuitem") */}
            {moreOpen && createPortal(<div className="sb-moremenu onpage" id="sbMoreMenu" role="menu" ref={moreMenu}
              onKeyDown={e => {
                /* a held Enter opens the menu and picks nothing: its repeat lands on the first item the keys were put on
                   (the Opus read's question 2, 8 Nov 26 — as in the board's other menus, sheetfocus.ts menuKeys) */
                if (e.key === 'Enter' && e.repeat) { e.preventDefault(); return }
                const list = moreItems(), i = list.indexOf(document.activeElement as HTMLButtonElement)
                if (tabEnds(e, list, () => { setMoreOpen(false); moreBack() })) return
                if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.altKey || e.ctrlKey || e.metaKey) return
                if (i < 0) return
                e.preventDefault()
                list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]!.focus({ preventScroll: true })
              }}>
              <button className="sb-moreitem" id="sbMoreInsights" role="menuitem" onClick={e=>{morePick(e);setInsights(true);notify()}}>Insights</button>
              {/* the same gate Sort all has on the desktop bar: edit mode, and not while a frozen published version is shown */}
              {open && HOOKS.editMode() && <button className="sb-moreitem" id="sbMoreSort" role="menuitem" disabled={SBDAY != null && DPREV.has(SBDAY)}
                onClick={e => { morePick(e); if (SBDAY != null) askSortAll(SBDAY) }}><span className="bi"><ReorderIcon /></span> Sort all</button>}
              <button className="sb-moreitem" id="sbMoreWide" role="menuitem"
                onClick={e => { morePick(e); toggleWide(); notify() }}>{/* the layout switch drawn, a phone or a screen — an iPhone drew 📱 / 🖥 in colour (owner D1703, 5 Nov 26) */}
                <span className="bi">{SBWIDE ? <PhoneIcon /> : <DesktopIcon />}</span> {SBWIDE ? 'Phone layout' : 'Desktop layout'}</button>
            </div>, document.body)}
          </span>
          <div className="searchbox sb-search"><SrchIcon /><input id="searchB" placeholder="name / callsign" aria-label="Search by name or callsign"
            onInput={e => { setSearch((e.target as HTMLInputElement).value); notify() }} /></div>
          <button className="abtn sb-arrow" id="sbNextDay" title="Next day"
            disabled={SBDAY == null}
            onClick={() => boardDayStep(1)}><span className="bi">›</span><span className="bl"> Next day</span></button>
        </div>
        <div className="sb-actions">
          {/* THE LAYOUT SWITCH LEFT THIS ROW for the ⋯ menu in the second row ([UNDO-TOPBAR], D349) — it was phone-only
              (.sb-widebtn is display:none on a desktop), so the desktop bar is unchanged by its going. */}
          {/* Undo / redo on the board itself (owner, 11 Aug 26). The board is
              a full-screen modal over the shell, so the shell's own pair is
              unreachable while it is open — every board edit had to be undone
              after closing it. Since the [GLOBAL-UNDO] cutover this drives the ONE
              timeline (globalUndo/globalRedo), disabled + labelled from undoState()
              — so it undoes the last edit wherever it was made (scheduler or Leave
              War), which is what Undo has always meant here. */}
          {/* TEMPLATES AND OIL EARN, ON A DESKTOP (owner, 21 Sep 26 — he circled
              the empty stretch of this row: "its currently not that obvious at
              the current place"). On a PHONE the same two live in the day's own
              control bar instead (ui/oilmode.ts dayBarHTML), merged into one row
              at the position they already had — his ask, and it keeps this bar
              untouched, which is the August rule outright rather than measured
              around (raptor-port/docs/ui-contracts.md §The board on a phone is ONE window).
              The accent TINT is his too: "since settings usually have some blue
              to it. Make the buttons slightly stand out." Never the solid fill —
              that is Done and Publish day, meaning "this finishes the job".
              Templates steps aside inside the mode, where it does nothing; OIL
              Earn stays, lit green, as the way out. Drawn only where the day can
              earn, so five days a week this bar is byte-identical to before. */}
          {/* WRAPPED, and that matters: these two are HIDDEN on a phone, and the
              geometry gate counts `.sb-actions`' own children to prove every
              control on that bar shares one line. A `display:none` sibling still
              answers that query — width 0, top 0 — and read as a second row. The
              wrapper is `display:contents` on a desktop (so the buttons lay out
              in this flex row exactly as if it were not there) and `display:none`
              on a phone, so nothing invisible is ever a child of the bar. The
              gate's assertion is untouched; it was right. */}
          <span className="sb-dayctl">
          {open && HOOKS.editMode() && !oilModeOn(SBDAY) && <button className="abtn sb-daybtn" id="sbTpl" disabled={DPREV.has(SBDAY)}
            title="Save this day, or apply a saved one"
            onClick={e => { if (SBDAY != null) dayTplMenu(e.currentTarget as HTMLElement, SBDAY) }}><span className="bi"><TemplatesIcon /></span><span className="bl"> Templates</span></button>}
          {open && HOOKS.editMode() && oilShown(SBDAY) && <button className={'abtn sb-daybtn sb-oilbtn' + (oilModeOn(SBDAY) ? ' on' : '')} id="sbOil"
            aria-pressed={oilModeOn(SBDAY)} disabled={DPREV.has(SBDAY)}
            title={oilModeOn(SBDAY) ? 'Leave OIL mode and edit the schedule again' : 'Show who earns OIL on this day, and change it'}
            onClick={() => { if (SBDAY != null) { const on = toggleOilMode(SBDAY); HOOKS.toast(on ? 'OIL Earn: tap a puck to stop that man earning from that event, or an item to stop the whole item earning' : 'Back to editing the schedule'); notify() } }}>
            {/* OIL's own mark, a ticket — never History's clock, which stands on this same bar (owner D1700, D1704) */}
            <span className="bi"><TicketIcon /></span><span className="bl"> OIL Earn</span></button>}
          {/* [UNDO-TOPBAR] (D349, 28 Sep 26): on a desktop Sort all sits BEFORE Undo, in this desktop-only wrapper (the
              approved mock-up); on a phone it is in the ⋯ menu beside the highlighter. Sort all — every section on this day at once, not one row like
              every other control here. Gated on HOOKS.editMode() — the same
              flag the grip, the nudge buttons and every per-section ⇅ Auto
              sort already gate on, not the bare role check (review fix, 9
              Aug 26: canEditSched() alone left this button live and enabled
              on a read-only board — an admin who has navigated to View
              sched but still has the board open, per finding #1 — while
              every sibling control on the same row correctly disappeared).
              editMode() is re-checked inside askSortAll and sortAllCommit
              too, so a stale button left over from a role OR page change
              can't open the dialog or act either. Disabled (not hidden)
              while previewing a frozen published version, same idiom as
              +Line/+Wave above. */}
          {open && HOOKS.editMode() && <button className="abtn" id="sbSortAll" disabled={DPREV.has(SBDAY)}
            title="Reorder every section on this day back into its own reading order, waves and duty blocks included — one confirm, one undo step"
            onClick={() => { if (SBDAY != null) askSortAll(SBDAY) }}><span className="bi"><ReorderIcon /></span><span className="bl"> Sort all</span></button>}
          </span>
          {/* UNDO STOPS AT THE DOOR OF THE MODE — AND THIS IS THE BUTTON IT HAS
              TO STOP (walk find, 22 Sep 26). The same guard was already on the
              PAGE's Undo (#undoBtn, Shell.tsx) and only there, which made it
              unreachable: the page's top bar sits BEHIND the board's own
              sticky .sb-top whenever the board is open, and the board is the
              only place the OIL mode exists. So the one Undo a scheduler can
              press went straight to globalUndo, and the third press walked
              back a ground-row change underneath a screen that says the
              schedule cannot be changed — silently, with the mode still open.
              Kept identical to Shell.tsx's copy on purpose: two buttons, one
              rule. oilundo-button.test.tsx presses BOTH through the DOM. */}
          {/* the ONE pair (ui/topbits.tsx) — the same component the top bar draws, with the OIL Earn stop inside it, so
              both doors ask it (oilundo-button.test.tsx presses both) */}
          <UndoPair eng={globalUndoEngine()} ids={['sbUndo', 'sbRedo']} />
          {/* HISTORY (owner, 11 Aug 26) — a VIEW mode, so unlike Sort all and
              + Wave it carries no editMode() gate: reading who changed a
              detail is not editing it, and a scheduler looking at a read-only
              board has more reason to ask than one who made the change
              himself. Toggling it repaints (notify) and drops any bubble
              already up, which would otherwise hang over a board that has
              stopped explaining itself.
              The list is the SECOND button. It was nearly a chevron inside
              this one, and is not, because the two are genuinely separate
              things to want — "mark up what I'm looking at" and "show me
              everything that happened" — and a split control on a 30px phone
              button gives each half a 15px target, under the 28px the
              geometry gate holds every control on this bar to.
              THE LIST IS NOT A SECOND BUTTON, and that is measured, not
              taste: two more controls took this bar from 70px to 92px on a
              390px screen — the title wrapped onto a line of its own and the
              geometry gate caught it, which is exactly the failure HANDOFF's
              "do not add a control back to this bar without taking one off"
              was written after. Rather than take an existing control off for
              a new one, the list opens from the day's own checks panel, and
              only while History is on — which is also the owner's own phrasing
              for it ("when I enable history, there is also an option to view
              the history of all edits"). See boardWarnHTML in board.ts. */}
          {/* HISTORY IS THE CHANGES WINDOW OPEN ([DRAFT-PENDING], 28 Sep 26 — the owner's D116: one History mode for the
              board and the edit week; D168: its list is the one changes window). This button opens the window on the
              board's day (the bubbles come on with it), on "All changes" (D4290, D4585), and closes it again. */}
          <button className={'abtn' + (HISTMODE ? ' on' : '')} id="sbHist"
            aria-pressed={HISTMODE}
            title={HISTMODE ? 'Close the changes — and stop showing who changed each detail' : 'Show the changes, and who changed each detail — hover it, or tap it on a phone'}
            onClick={() => { hideHistBub(); const day = weekDates(CURWEEK)[SBDAY ?? 0] || 'week'; toggleChanges(day, doorTab('board')) }}>
            <span className="bi"><HistIcon /></span><span className="bl"> History</span></button>
          {/* SYNC AND THE BELL ON THE BOARD ([UNDO-TOPBAR] — owner D349 (3), 28 Sep 26): the board covers the top bar, so its
              bar carries the same group — Undo · Redo · History · Sync · the bell — then ✓ Done. One component each with
              the top bar's (ui/topbits.tsx): one Sync state, one bell tap (which closes the board as it navigates — setPage
              leaves Edit Schedule). Their own ids, so nothing on the page is doubled. */}
          <SyncChip id="sbSync" lblId="sbSyncLbl" />
          <BellButton id="sbBell" />
          {/* Match the desktop-only day controls: hidden buttons are not direct phone-toolbar children. */}
          <span className="sb-dayctl"><button className="abtn sb-insights" id="sbInsights" onClick={()=>{setInsights(true);notify()}}>Insights</button></span>
          {/* THE VERSION PICKER LEFT THIS BAR (owner, 26 Aug 26). It moved down
              into the board's sign-off strip, and since the 15 Sep 26 redesign
              that strip carries the ONE plans selector (boardSignHTML →
              planSelectorHTML + verTagHTML), routed by data-planmenu. Nothing on
              this bar replaces it, so the bar simply stays shorter. */}
          {/* + WAVE IS GONE FROM THIS BAR (owner, 13 Aug 26 — "put an add wave
              between common programme and duties, then remove the wave at the
              top bar for desktop and phone"). It is now a section-level control
              inside the board itself, between Common Programme and the flying
              waves (board.ts's `data-wvadd`), matching the "+ Block" / "+ Item"
              idiom every other section already has. `+ Line` left this bar on
              11 Aug 26 for the same reason — a top-bar copy of a control that
              belongs beside the section it acts on. The desktop edit-week page's
              "+ Add wave" (#addGo) went with it; the board is the one place a
              wave is created now, and it is reachable on desktop too. */}
          <button className="abtn primary" id="sbDone" onClick={() => closeScheduler()}><span className="bi">✓</span><span className="bl"> Done</span></button>
          {/* ✕ CLOSE IS GONE (owner D349, 28 Sep 26 — "What does tick or close do? is it the same function?"; told yes,
              he approved "✓ Done only"): ✓ Done is the one button out, and Escape does what it does ([BOARD-ESCAPE-CLOSE],
              30 Oct 26 — ui/boardescape.ts; boardescape.test.tsx proves it). */}
        </div>
        {/* THE HIGHLIGHT CHIPS STRIP (owner, 23 Aug 26) — the same HlChips the
            two week pages render, so a chip lit here is lit there. Rendered
            UNCONDITIONALLY: desktop shows it always (on the action row's left
            — no open gate, so nothing pins the desktop bar's height to a
            session flag), the phone folds it behind #sbHl (CSS). It sits
            INSIDE .sb-top deliberately: the bar's ResizeObserver republishes
            --sb-topH when the strip opens, so the drawer and the scroller
            below keep clearing the bar without a second observer.
            .sb-break is the desktop's forced line break before it — see the
            (3) comment in scheduler.css's min-width:821px block; display:none
            on a phone, where the fold makes its own geometry. */}
        <i className="sb-break" aria-hidden="true"></i>
        {/* THE HIGHLIGHTER MARK LEADS THE STRIP ON A DESKTOP, AS ON THE WEEK (owner D1131, 21 Oct 26 — round 2 of the
            consistency look): a quiet label, the week's own `.lab.hl-lab`; the #sbHl toggle by the search, which folds
            nothing at a desktop's width (the strip is always open there), is hidden there and stays the phone's fold
            (10-board-history.css). */}
        <div className={'sb-hl' + (HLOPEN ? ' open' : '')} id="sbHlStrip"><span className="lab hl-lab" title="Highlight"><HlIcon /></span><HlChips /></div>
        {/* A FAILED SAVE'S WARNING ([SAVE-NOTE-COVERS], D587): the board lies over the top bar, so the bar's own
            warning cannot be seen from here — the board carries it, on a line of its own at the bottom of its bar.
            INSIDE .sb-top like the strip above, so --sb-topH follows it and nothing below is covered. */}
        <SaveBand active={open} />
        {/* THE BAR THAT WAITS ON AN OIL ANSWER (owner D831, D840): the same kind of line in the same place — under the
            failed-save warning where both are up — for the same reason: from here the top bar's cannot be seen. */}
        <OilBand active={open} />
      </div>
      <div className="sb-main" ref={mainRef} style={SBWIDE ? { ['--sbz' as any]: SBZOOM } : undefined}>
        <div className={'sb-boardwrap' + (HISTMODE ? ' hist-on' : '')} ref={wrapRef}>
          {/* the sign-off heads the board column. On a PHONE .sb-boardwrap goes
              display:contents (see scheduler.css), so #sbSign, #sbWarn and
              #sbBoard become siblings of one scroller and fall in order:
              sign-off, then the Live Checks bar directly below it, then the
              panels (owner, 14 Aug 26). On DESKTOP the warnings stay in the
              side column and only the sign-off heads this column. */}
          <div className="sb-sign" id="sbSign" ref={signRef} />
          <div className="sb-board" id="sbBoard" ref={boardRef} />
          {/* The read-only "Inputs · <day>" summary band was removed from the
              board (owner, 22 Aug 26 — "remove this inputs bar for all in
              scheduler board"): the board already carries the live Personal
              Inputs, Unavailable and SANS panels, so the summary was a
              duplicate. */}
        </div>
        {/* ONE WINDOW ON A PHONE (owner, from the deployed site, 8 Aug 26 —
            comp approved before build). The old phone board was three stacked
            zones: panels, a bottom-pinned Live-checks + roster sheet, and a
            drag-grip splitting them. Now the phone matches the edit week:
            .sb-side dissolves (display:contents), the warnings ride at the
            TOP of the one scroller (order:-1), and the roster parks in a
            right-edge AIRCREW drawer — .eroster so the week's tab styling,
            its accent flip and interactions.ts's delegated .ros-tab toggle
            all apply verbatim, and armSlot's isPhone() ros-open means
            tapping any slot slides it open, exactly like the week. The
            desktop column and .sb-wide are unchanged (both restate). */}
        <div className="sb-side" id="sbSide" ref={sideRef}>
          {/* the panel's width grip, on its left edge (D1113, D1118) — desktop only; see wireSideGrip / .sb-sidegrip */}
          <div className="sb-sidegrip" data-sidegrip role="separator" aria-orientation="vertical" aria-label="Crew panel width"
            aria-valuemin={SIDE_MIN} tabIndex={0} title="Drag to widen the panel. Double-click puts it back." />
          <div className="sb-warn" id="sbWarn" ref={warnRef} />
          {/* the drag grip between the checks and the roster (owner, Aug 26) —
              desktop only; see wireWarnSplit / .sb-wsplit */}
          <div className="sb-wsplit" data-wsplit title="Drag to resize the checks panel" aria-hidden="true"></div>
          <aside className="sb-ros eroster">
            <div className="ros-tab" title="Aircrew palette"><b>AIRCREW</b></div>
            <div className="ros-body">
              <div className="sb-roster" id="sbRoster" ref={rosterRef} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

/* does the cancel dialog hold words not saved yet: the reason, or a quick reason's name? */
const cxHalfTyped = () => CXT != null && [...document.querySelectorAll<HTMLInputElement>('#cxPop input')].some(i => i.value !== (i.id === 'cxReason' ? CXT.o.cxr || '' : i.defaultValue))
/* the CX-with-a-reason dialog, plus an inline admin editor for the reason
   TEMPLATES (owner, Aug 26 — "edit and create new cancel reasons template …
   add or delete or rename"). The chips read the persisted CXR_CFG; a scheduler
   flips the dialog into Edit mode to add / rename / reorder / delete the
   presets or reset to the shipped set. cxCommit still writes whatever free text
   ends up in the box, so managing the templates never blocks a one-off reason. */
export function CxDialog() {
  useVersion()
  const unit = useRef(UNIT)   // the squadron it was opened for: a name left as it closes at midnight is not the next one's
  const inRef = useRef<HTMLInputElement>(null)
  const addRef = useRef<HTMLInputElement>(null)
  const [editing, setEditing] = useState(false)
  const [armReset, setArmReset] = useState(false)
  const open = cxDrawn()   // CXT != null — the one predicate the guard reads too (ui/windrawn.ts)
  const on = open && !!CXT.o.cx
  const what = open ? (CXT.label || 'this line') : ''
  const canEdit = canEditSched()
  /* the dialog keeps the keyboard while it is up (RF2 — ui/sheetfocus.ts), its keys landing in the reason box — and,
     taken BEFORE the box below is focused, it knows the CX button the keys came from and gives them back to it when the
     dialog closes (the walk of 24 Oct 26, D13: with the box focused first, the helper saw the keys already inside and
     left them on the page when the dialog went) */
  const cxBox = useRef<HTMLDivElement>(null)
  useSheet(cxBox, open, () => { setCxt(null); notify() }, () => inRef.current)
  useEffect(() => { if (open) unit.current = UNIT }, [open])
  useEffect(() => { if (open && inRef.current) { inRef.current.value = (CXT.o.cxr || ''); inRef.current.focus() } }, [open])
  /* dropping edit mode when the dialog closes so it never reopens mid-edit */
  useEffect(() => { if (!open) { setEditing(false); setArmReset(false) } }, [open])
  const close = () => { setCxt(null); notify() }
  const warn = (m: string) => HOOKS.toast(m, 'warn')
  const add = () => {
    const el = addRef.current; if (!el) return
    const err = addCxReason(el.value)
    if (err) { warn(err); return }
    cxReasonsSave(); el.value = ''; notify(); el.focus()
  }
  const del = (i: number) => { if (delCxReason(i)) { cxReasonsSave(); notify() } }
  const move = (i: number, d: number) => { if (moveCxReason(i, i + d)) { cxReasonsSave(); notify() } }
  const reset = () => {
    if (!armReset) { setArmReset(true); return }
    cxReasonsReset(); setArmReset(false); notify()
  }
  return (
    /* the shade behind the box: a press on it closes it, as a press outside any window does; the keyboard's way out is
       the ✕, or Escape in the reason box (role="presentation": the shade itself is nothing a screen reader should name) */
    <div className="airpop" id="cxPop" role="presentation" hidden={!open}
      onClick={e => { if (clickedOutside(e, 'cxPop')) close() }}>
      <div className="airpop-box cxbox" ref={cxBox} tabIndex={-1} style={{ outline: 'none' }}>
        <div className="airpop-head"><b id="cxTitle">{on ? (what.charAt(0).toUpperCase() + what.slice(1)) + ' is cancelled — reason' : 'Cancel ' + what}</b><button className="x" id="cxClose" aria-label="Close" onClick={close}>✕</button></div>
        <div className="cxbody">
          <label className="cxlead" htmlFor="cxReason">CX DUE</label>
          <input id="cxReason" ref={inRef} placeholder="" autoComplete="off" aria-label="Reason for cancellation"
            onKeyDown={e => { if (e.key === 'Enter') cxCommit(true, (e.target as HTMLInputElement).value) }} />
          <div className="cxhint">Reads <b>CX DUE &lt;reason&gt;</b> on the line. Leave it blank for a plain CX.</div>
          {!editing
            ? <div className="cxquick" id="cxQuick">
                {CXR_CFG.map((q, i) => <button key={i + ':' + q} type="button" data-cxq={q} onClick={() => { if (inRef.current) inRef.current.value = q }}>{q}</button>)}
                {canEdit && <button type="button" className="cxq-edit" data-cxedit onClick={() => setEditing(true)} title="Add, rename or remove the quick reasons"><PenIcon />Edit</button>}
              </div>
            : <div className="cxedit" id="cxEdit">
                <div className="cxedit-h"><b>Cancel reasons</b><button type="button" className="abtn sm" data-cxdone onClick={() => { setEditing(false); setArmReset(false) }}>Done</button></div>
                <div className="cxedit-list">
                  {CXR_CFG.map((q, i) => (
                    <div className="cxedit-row" key={i + ':' + q}>
                      <input className="cxedit-name" defaultValue={q} aria-label={'Cancel reason ' + (i + 1)} maxLength={24}
                        onKeyDown={e => {
                          const b = e.target as HTMLInputElement
                          if (e.key === 'Enter') b.blur()
                          else if (e.key === 'Escape') b.value = q   // the old name back first (D550, D1011); closing the window would leave the box, and leaving it saves
                        }}
                        onBlur={e => {
                          if (unit.current !== UNIT) return
                          const v = e.target.value.trim()
                          if (!v) { e.target.value = q; return }
                          if (v === q) return
                          const err = renameCxReason(i, v)
                          if (err) { warn(err); e.target.value = q; return }
                          cxReasonsSave(); notify()
                        }} />
                      <button type="button" className="cxedit-mv" data-cxmv={'u' + i} disabled={i === 0} aria-label="Move up" onClick={() => move(i, -1)}>▲</button>
                      <button type="button" className="cxedit-mv" data-cxmv={'d' + i} disabled={i === CXR_CFG.length - 1} aria-label="Move down" onClick={() => move(i, 1)}>▼</button>
                      <button type="button" className="cxedit-del" data-cxdel={i} aria-label="Remove reason" onClick={() => del(i)}>✕</button>
                    </div>
                  ))}
                  {CXR_CFG.length === 0 && <div className="cxedit-empty">No quick reasons — add one below, or reset to the standard set.</div>}
                </div>
                <div className="cxedit-add">
                  <input ref={addRef} className="cxedit-name" placeholder="Add a reason…" aria-label="New cancel reason" maxLength={24}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
                  <button type="button" className="abtn primary sm" data-cxadd onClick={add}>Add</button>
                </div>
                <div className="cxedit-foot">
                  <button type="button" className={'abtn sm ghost' + (armReset ? ' danger' : '')} data-cxreset onClick={reset} disabled={cxrAreStandard() && !armReset}>{armReset ? 'Tap again to reset' : 'Reset to standard'}</button>
                </div>
              </div>}
        </div>
        <div className="airpop-foot">
          <button className="abtn danger" id="cxUn" hidden={!on} onClick={() => cxCommit(false, '')}>Un-cancel</button>
          <span style={{ flex: 1 }}></span>
          <button className="abtn primary" id="cxSave" onClick={() => cxCommit(true, inRef.current ? inRef.current.value : '')}>{on ? 'Save reason' : 'Cancel line'}</button>
        </div>
      </div>
    </div>
  )
}

/* Sort all's confirmation — same board-level modal shape as CxDialog above,
   because this is the precedent the brief points at rather than a browser
   confirm(): the day it names is read straight off SORTALL (the index
   askSortAll armed), so the prompt can never say the wrong day even if the
   board has since switched tabs underneath it. */
export function SortAllDialog() {
  useVersion()
  const di = SORTALL
  const open = sortAllDrawn()   // SORTALL != null — the one predicate the guard reads too (ui/windrawn.ts)
  const d = open && di != null ? DAYS[di] : null
  const close = () => cancelSortAll()
  /* the dialog takes the keyboard when it opens and keeps it (RF2 — ui/sheetfocus.ts) — and Escape closes it, as Cancel, ✕
     and a press outside do (owner D1646, 5 Nov 26 — [BOARD-KEYS-LEFT] (5); in the app's one list, so before the board, the
     ground it stands on — boardescape.ts) */
  const sortBox = useRef<HTMLDivElement>(null)
  useSheet(sortBox, open, close)
  return (
    /* the shade behind the box, as the cancel dialog's above (role="presentation") */
    <div className="airpop" id="sortAllPop" role="presentation" hidden={!open}
      onClick={e => { if (clickedOutside(e, 'sortAllPop')) close() }}>
      <div className="airpop-box" ref={sortBox} tabIndex={-1} style={{ outline: 'none' }}>
        <div className="airpop-head"><b id="sortAllTitle">Sort all — {d ? d.dow : ''}</b><button className="x" id="sortAllClose" aria-label="Close" onClick={close}>✕</button></div>
        <div className="airpop-body">
          Every section on {d ? d.dow : 'this day'} — flying, duties, sims, ground and the
          overall programme — goes back into its own reading order, and the flying waves
          and duty blocks themselves move into take-off and start-time order. Unlike every
          other control on this board, this acts on the WHOLE day at once, not one row; a
          single Undo reverses all of it together.
        </div>
        <div className="airpop-foot">
          <span style={{ flex: 1 }}></span>
          <button className="abtn ghost" id="sortAllCancel" onClick={close}>Cancel</button>
          <button className="abtn primary" id="sortAllConfirm" onClick={() => sortAllCommit()}>Sort all</button>
        </div>
      </div>
    </div>
  )
}
