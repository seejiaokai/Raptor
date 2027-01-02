import { lwEscCloses } from './lwescape'
import { escHeld } from '../../ui/sheetfocus'
import { useCame } from '../../ui/opened'
import { Fragment, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefCallback, type TouchEvent } from 'react'
import { dayLabel, shortDate, shortSpan } from './dates'
import { isCommitCode, isLeaveCode, isSickCode, touchesAM, touchesPM, winsOf, type Contrib, type DayView } from '../engine/dayview'
import { INPUTS, remarksShown, remarksTyped } from '../../engine/inputs'
import { addDays, warHolding, awayFromHome, boxText, canDecide, canEditRow, focusDateOf, memberToday, openFrom, codeOf, columnKindFor, evaluatePeriod, groupOf, assignGroup, groupLabel, matchesGroup, OTHER_ID, OTHER_LABEL, SANS_GROUP_ID, inSquadron, postingSheetFor, isBiddable, opsCatOf, DEFAULT_FIGURE_ID, FIGURES, figureForLeave, dayName, isWeekend, monthsIn, parseCell, lockedOnWar, shiftedFrom, stateOf, type Person, type Period, type DayInfo, type Grid } from '../engine'
import { actCount, filedSince, awardsOnDay, balanceAfterFill, canBidOn, ownPendingOnClosedDay, clearRecordById, oilOnDay, setDayAward, groupsInOrder, groupPriorityIds, lwHistEpoch, displayRoster, getState, takeFocusOpen, takeFocusRow, movableRecords, moveRecords, moveRecordsProblem, stayingIn, moveEvent, moveEventProblem, eventNameAt, worldUnit, warKey, manningBlockOrder, setPostIn, postingProblem, hasAccount, postingBlocked, postingEndsPlan, postingRan, postingLocked, type MoveResult, type MoveRec, type EventMoveResult } from '../state/store'
import { AwardSheet, BidPicker, PostInSheet, PostOutSheet, RaptorSheet, type HeldLine } from './BidPicker'
import { PersonWindow } from './PersonWindow'
import { openOwnWindow } from '../../state/lwseen'
import { ringCell, bringRowIntoView, stopRingLook, stopRowLook } from './cellring'
import { askSheet, sheetCountAsks } from './sheetask'
import { warSheetCounts, warSheetKeyOf } from '../../state/guard'
import { FigureCell } from './FigureCell'
import { show } from './figwords'
import { NamePuck } from './NamePuck'
import { OilTracker } from './OilTracker'
import { CountRows } from './CountRows'
import { CounterForm } from './CounterForm'
import { ManningSheet } from './ManningSheet'
import { EventRows } from './EventRows'
import { FlyRows, type FlyPickApi } from './FlyRows'
import { EventSheet } from './EventSheet'
import { EventsSheet } from './EventsSheet'
import { monthInView } from './monthview'
import { popAt } from './popat'
import { clampWin, leftGrowAbsorbable, rollingTarget, stepAllowedInMotion, stepToward, visibleSpan, windowAround, WINDOW_FROM_MONTHS, type ColWin } from './colwindow'
import type { PostOutcome, Portion } from '../engine'
import { outcomeOf, bandAt, classifyEvent, dayEvent, dayEventKind, EVENT_KIND_WORDS } from '../engine'
import { noSansFrom } from './outcomewords'
import { isLwOnScreen, setLwBeforeZoomY, subLwScreen } from '../state/screen'
import { creditGiver } from '../engine/warrecs'
import { msSinceInput } from '../../state/idle'
import { boxOf, frameLift, frameLand, landOn } from '../../ui/lift'
import { edgeAutoScroll } from '../../ui/edgescroll'
import { wirePinch } from '../../ui/pinchzoom'
import { screenBox } from '../../ui/kbscroll'
import { phoneLayout } from '../../ui/floatwin'
import { createPortal, flushSync } from 'react-dom'
import { LW_ZOOM_MAX, lwMonthFitZoom, roundZoom } from './lwzoom'
import { wireSelect, wireMove, daysBetween, paintLanding, clearLanding, paintEventLanding, eventMoveDateAt, earliestDate, type Cell, type Selection, type SelectCtx } from './select'
import { SettingsSheet } from './SettingsSheet'
import { StageBar } from './Chrome'
import { askLw, apprMode, balancesUp, lwPage, setApprMode, setBalancesUp, setOilUp, subscribeLwNav, takeLwAsk, lwNavVersion } from './lwnav'
import { usePhone } from './phone'
import { groupColorOf, inkFor } from './groupColor'
import { SelectSheet, type Carried } from './SelectSheet'
import { OilLeftNote } from './OilLeftNote'
import { RemarksSheet } from './RemarksSheet'
import { ClosedNoteSheet } from './ClosedNoteSheet'

import { availRowNames, availVerdictAt, bidDayLine, dayFacts, docGet, flyMonth, leaveInputAt, openInputDocs, rowDocIds, openDays, postOut, postOutProblem, postingRunsBy, undoPostOut, undoPostOutProblem, warIdentityIfHidden, type DayAnswer } from '../sync'
import { DayPanelHost } from './DayPanel'
import { openDayPanel, subscribeDayPanel } from './daypanelopen'
import { columnInView } from './inview'
import { useVersion } from './useStore'
import { DayListSheet } from './DayList'
import { PersonRow, type RowApi } from './MatrixRows'
import { GROUP_DRAG, GROUP_PRIO_DRAG, MANNING_DRAG, NO_QUALS, type QualPill, type RowDragCfg, freeHalfBeside, inputsFilledDay, nameLines, ownAwardAlone, setPhWidth } from './matrixrowparts'
import { rowInWindow } from './rowinwindow'
import { guardShow, noGridPress, useGuardOnClose, useSwapGuard, watchGrid } from './gridguard'
import { bubbleParts, bubbleWords, worsenedRows, type BubbleFlags, type FiledKind } from './bubblewords'
import { warInputs, type WarInput } from '../absences'
import { ReorderIcon } from '../../ui/icons'
import { hisDay, hisScroll, landingScroll, landingWindow, leftTheLanding, reanchorShift, type Landing, type HisPlace } from './reanchor'
import { warBand } from '../../state/typing-hold'
import { keepCellAboveSheet, releaseCellRoom } from './cellinsight'
import './matrix.css'

/* THE BID WINDOW HELD UNDER THE MIDNIGHT BAND (his D2243 Q7: "His typed words stay visible"; the reshape plan §3.2 A-iv).
   At midnight of his own move the day he is bidding on can close to him (it is no longer his in this war), and the grid
   would swap his open bid window for the closed note — his words gone, though the band holds the war for the window. So
   the cell whose bid window was open when the band went up stays a bid window while the band is up; its save is the old
   squadron's to refuse, which the band names. Read at every draw while no band is up; the band's Close lets the swap run. */
let BID_AT_BAND: string | null = null
const bidOpenOn = (id: string, date: string): boolean => {
  const live = canBidOn(id, date), key = `${id}|${date}`
  if (!warBand()) { BID_AT_BAND = live ? key : null; return live }
  return live || BID_AT_BAND === key
}

/** the year of a 'yyyy-mm-dd' date, as the grid's corner writes it (D1561) */
const yearAt = (iso: string) => iso.slice(0, 4)

/** A posting through the store, or the sentence saying why it was refused (the absence-record re-test, AB5, 26 Sep
 *  26): every posting door — the bid sheet's PI / PO, the two posting sheets, the drag-selection's PO — shows it and
 *  stays open, where each used to close (or snap back) with nothing said. */
function postOutOr(id: string, from: string, archive?: boolean | PostOutcome, refused?: Parameters<typeof postOut>[3]): string | undefined {
  /* never Delete oneself (the posting door's own refusal — sync.ts postOutProblem) */
  const outcome: PostOutcome = typeof archive === 'string' ? archive : (archive === false ? 'none' : 'overseas')
  const self = postOutProblem(id, outcome)
  if (self) return self
  /* through the bridge, so a Post out's own archive follows the new date and switch (Astra's final read, finding 2) */
  return postOut(id, from, archive, refused) ? undefined : (postingProblem(id, 'out', from) || 'That posting date was not taken.')
}
function postInOr(id: string, from: string): string | undefined {
  return setPostIn(id, from) ? undefined : (postingProblem(id, 'in', from) || 'That posting date was not taken.')
}

/** A move refusal, in plain words for the move banner. */
function moveReason(r: Exclude<MoveResult, 'moved'>): string {
  switch (r.reason) {
    case 'occupied': return `That lands on ${r.at ? shortDate(r.at) : 'a day'} which is already booked — pick another day.`
    case 'raptor': return 'One of those is filed on the Inputs page and cannot be moved here.'
    case 'window': return 'That lands outside what you can edit — pick another day.'
    /* a member's landing on a day closed for him (M3 §4 (4) — the agent's words, shown at his look, his to change) */
    case 'closed': return 'That day is closed for bidding. Pick an open day.'
    /* a landing day that is another squadron's now (A7, his D2243 Q3) — the app's generic words: no ruling gives others */
    case 'away': return 'This change could not be saved.'
    default: return 'Nothing to move.'
  }
}

/** WHAT A MOVE LEAVES BEHIND, in the banner's words (the mock-up's reading, uncorrected — D331: "in a block what can
 *  move goes; what can't stays, and the banner says what stays"). " · 1 OIL award stays", " · 2 OIL awards and 1 bid
 *  stay". Only what a person put there and might expect to travel (`stayingIn`); nothing when everything moves. */
function stayWords(stays: ReadonlyArray<{ what: 'award' | 'filed' | 'approved' | 'bid' | 'refused' }>): string {
  if (!stays.length) return ''
  const label: Record<string, [string, string]> = {
    award: ['OIL award', 'OIL awards'],
    approved: ['approved leave', 'approved leaves'],
    filed: ['leave filed on the Inputs page', 'leaves filed on the Inputs page'],
    bid: ['bid', 'bids'],
    refused: ['refused bid', 'refused bids'],
  }
  const parts = (['award', 'approved', 'filed', 'bid', 'refused'] as const)
    .map(k => { const n = stays.filter(x => x.what === k).length; return n ? `${n} ${label[k]![n === 1 ? 0 : 1]}` : '' })
    .filter(Boolean)
  return ` · ${parts.join(' and ')} ${stays.length === 1 ? 'stays' : 'stay'}`
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/** The month abbreviation for a date, but only on that month's first day —
 *  `null` every other day. The header renders it above the day number so a
 *  quarter running 01…31 twice says which "01" is which. */
function monthLabel(date: string): string | null {
  if (date.slice(8, 10) !== '01') return null
  return MONTHS[Number(date.slice(5, 7)) - 1]
}

/* whether a person's row rides the months on screen: `rowInWindow` (ui/rowinwindow.ts) */

/** Whether two frozen-header pins measured the same bar — its box and every
 *  column width, to a hundredth of a pixel. A re-pin that finds nothing moved
 *  keeps the old pin, so re-measuring after a change costs no re-render. */
function sameStuck(
  a: { top: number; left: number; width: number; cols: number[] },
  b: { top: number; left: number; width: number; cols: number[] },
): boolean {
  if (a.top !== b.top || a.left !== b.left || a.width !== b.width || a.cols.length !== b.cols.length) return false
  return a.cols.every((w, i) => Math.abs(w - b.cols[i]!) < 0.01)
}

/* The ground-crew free-text role-label editor (`PersLabel`) was REMOVED
   (owner, 28 Aug 26 — "i can edit personnel, dont need to show that, just leave
   it as the callsign/name"). In Rearrange, a ground-crew row used to turn its
   name column into a "Maint / Line" edit box; the owner does not want that
   editing, so the row now shows the same callsign + category chip as every
   other row, in both modes. The stored labels and the store's
   `personLabel`/`setPersLabel` seam are untouched (roster.test.ts still covers
   them) — only the on-grid editor is gone. */


/* the bid bubble's reading and its words (`BubbleFlags`, `worsenedRows`, `bubbleParts`, `bubbleWords`): ui/bubblewords.ts */

/** ONE ENTRY OF A DAY FILLED FROM THE INPUTS PAGE (his D1548, D1553 — a course's first, D1395): its code, its half or hours,
 *  its typed remarks — none where they stand in the window's own Remarks box (`ownWords`, his own leave — D1552) — and
 *  where it is attached ("To"), for the bid window's line */
/* the Inputs page's live list, typed once at the Leave War's edge (the schedule's engine keeps it untyped) */
const inputRows = (): readonly WarInput[] => warInputs()
function heldLine(c: Contrib, portion: Portion, hours: readonly [number, number] | undefined, ownWords: boolean): HeldLine {
  const row = inputRows().find(r => String(r.iid) === c.id)
  /* PRINTED AS FILED (W1-F4, as the day's list prints it — DayList.tsx `shownWin`): a window filed at exactly 12:00 starts
     at 12:01 so it cannot touch the morning; the input's own start puts the minute back */
  const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  const from = hours && hours[0] === 721 && row && row.allday === false && row.s === 720 ? 720 : hours?.[0]
  return {
    code: c.code, portion, ...(hours ? { hours: `${hm(from!)}–${hm(hours[1])}` } : {}),
    /* its words as every screen prints them, the "till <date>" after them from its dates (D948, D951 — as the day's list
       printed them; the fresh code read's F2) */
    remarks: row && !ownWords && remarksTyped(row.remarks, row) ? remarksShown(row) : '',
    /* its documents, read only, a tap opening them — as the read-only note and the day's list showed them (D1150; the fresh
       code read's F1) — none where his own box carries them */
    ...(row && !ownWords && rowDocIds(row).length ? { docs: { list: rowDocIds(row).map(id => ({ id, name: docGet(id)?.name ?? 'document' })), row } } : {}),
    ...(row && typeof row.to === 'string' && row.to.trim() ? { to: row.to.trim() } : {}),
  }
}
/** THE COMMITMENT UNDER UNAVAILABLE HOLDING A DAY'S OTHER HALF (his D1371), for the free half's one line; null where the
 *  held half is anything else (a leave keeps its sentence). Built by `heldLine`, the held day's own body
 *  ([LW-HELDHALF-WORDS], 1 Nov 26): its words with their "till <date>" (D948) and its documents as chips (D1150) — it printed
 *  the typed words alone. Its half is the one the free half is not; no hours, so the line reads AM or PM after its box
 *  (D1371, D1525). */
function heldCommitment(v: DayView | undefined, free: Portion): HeldLine | null {
  const c = v?.all.find(x => x.kind === 'absence' && isCommitCode(x.code))
  if (!c) return null
  return free === 'full' ? null : heldLine(c, free === 'pm' ? 'am' : 'pm', undefined, false)
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the grid's controller carries measured performance contracts (performance.md §E: the window of months, the memoised rows and months, the memo firewall, its hook and effect order); it is split only by moves that change none of them, as its rows were (MatrixRows.tsx)
export function Matrix() {
  /* kept in a name (not just subscribed) so store-reading memos below can
     re-derive on every store change — `movers` reads live grid state, and a
     memo keyed only on the selection went stale when a sync pass changed a
     selected cell under an armed move */
  const version = useVersion()
  const { people, period, grid, states, views, spans: rowSpans, requirements, role, viewer, eventDefs, openings, ledger, wars, figureOrder, eventRows, focusDate, focusOwn, focusSeq, focusSoft, focusQuiet, qualCatalog, groupColors } = getState()
  const dates = period.days.map(d => d.date)
  /* the war on screen's own records — each month of a row is handed its man's slice, what the joined bar reads (D1359;
     MatrixRows entryKey). Periods never overlap, so this war holds every date the grid draws. The store keeps each man's
     slice the same object until a write of his (engine/warrecs.ts withList) — the month's memo compares it. */
  const curRecs = wars.find(w => w.period.id === period.id)?.recs
  // Memoized on the store objects (the store replaces what it writes, so
  // identity IS change): rules-as-data made a day's evaluation walk every
  // rule's own filter, and paying that for all 365 days again on every
  // VIEW-state render (a sheet opening, Rearrange toggling) is waste the old
  // fixed-kind lookup merely tolerated.
  const verdicts = useMemo(
    () => evaluatePeriod(people, grid, states, requirements, dates, views),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [people, grid, states, views, requirements, period],
  )
  // The colour a whole day column takes from its events: light green for an
  // off day (a PH), orange for a no-leave day. Computed once per day and read
  // into both the header and the body cells, so a tag colours the whole
  // column, not just the event rows — finding a holiday in 90 columns should
  // not need reading the top two rows. `work` never colours the column (its
  // own word goes red instead), so it maps to no class here.
  // Memoised on the store version (3 Sep 26): the map is a row prop now, and
  // a fresh Map on every render would defeat the row memo (see PersonRow).
  // Keyed on `version`, not the period object, because store writes may
  // update in place — the version is the one signal that never lies.
  const evKind = useMemo(() => {
    const m = new Map<string, string>()
    for (const d of period.days) {
      const k = columnKindFor(eventDefs, d, period.bands)
      if (k === 'off') m.set(d.date, 'evoff')
      else if (k === 'free') m.set(d.date, 'evfree')
      else if (k === 'nolv') m.set(d.date, 'evnolv')
    }
    return m
    /* keyed on what it reads — the period and the event types — never on every store change: a bid leaves both the same
       objects, and a new Map each write made every month of every row draw again ([LW-MONTH-MEMO-UNPINNED], M3 §4) */
  }, [period, eventDefs])

  // Which cell is open, not which sheet is open: what the sheet OFFERS is
  // derived from the stage and the role, so a period that moves on — or a
  // role that changes — while a sheet is open cannot leave the wrong
  // controls on screen.
  /* `posting` — the posting sheet the tap opened, PINNED for as long as the sheet is up (the absence-record re-test,
     W3-F5, 26 Sep 26 — found by the war walker). The Post out sheet commits on change and stays up so the admin can
     see the grid move behind it; moving the date PAST the tapped day made that day an in-squadron day, and the grid
     re-chose the sheet from the day's new state, so a bid sheet appeared under his hands, one tap from placing leave.
     Read at the tap, from the day as it stood; unset for every other sheet, which follows the day live (a PO placed
     from the bid sheet closes that sheet — the next tap on the greyed day opens the Post out sheet). */
  const [openAt, setOpen] = useState<{ id: string; callsign: string; date: string; posting?: 'po' | 'pi' } | null>(null)
  /* A WINDOW STANDS ONLY WHILE ITS MAN IS ON THE WAR (the design of 23 Dec 26): ticked SANS on Quals with "+ SANS" off he has
     no row any more, and his windows stood on about nobody — SANS still offered to him (D2163), his id for his name, leave
     written onto a row nobody sees. So `open`, and whether the drag window is drawn, are read from what was opened and the
     war's people of this very draw (no frame is drawn about nobody), and the effect below forgets what was opened, so
     nothing reopens when he comes back.
     Not under the midnight band: his typed words stay until he presses Close (D2243). */
  const stands = (...ids: string[]) => !!warBand() || ids.every(id => people.some(p => p.id === id))
  const open = openAt && stands(openAt.id) ? openAt : null
  const close = () => { setOpen(null) }
  // The DRAG-SELECTION (owner, 27 Aug 26): the rectangle the last drag left,
  // and the sheet it opens. `moveSel` is the selection currently being MOVED
  // (Task E) — sheet closed, waiting for a drop. Both cleared on a stage/war
  // change so a stale block cannot act on the wrong screen.
  const [sel, setSel] = useState<Selection | null>(null)
  /* Size the placeholders before the first box read here or in a child's onArchiveChange.
     On leaving the page a read at zero width clamps the grid's sideways scroll for good. */
  const sizePhRef = useRef<() => void>(() => {})
  useLayoutEffect(() => { sizePhRef.current() })
  /* the selection as it now stands, for the select machine wired once; and the drag window's way to keep its typed words
     when a NEW drag replaces it (the night's code read, R4) */
  const selRef = useRef<Selection | null>(null)
  useLayoutEffect(() => { selRef.current = sel })
  const selFlushRef = useRef<(() => Carried) | null>(null)
  /* each finished drag its own number, so its window is a new one even over the very same cells; and the words the window it
     replaced could not keep, where those are its cells too (D4272, D4276, D4339) */
  const [selDrag, setSelDrag] = useState<{ no: number; carry: Carried | null }>({ no: 0, carry: null })
  /* D1339 — a drag on another row or a Move started from another window can replace this panel
     without going through its own closer. Give it the same chance to keep what he typed. */
  const closeSel = (how: 'keep' | 'drop' = 'keep') => {
    if (how === 'keep' && selRef.current) selFlushRef.current?.()
    setSel(null)
  }
  const [moveSel, setMoveSel] = useState<Selection | null>(null)
  const [moveErr, setMoveErr] = useState('')
  // Phone move-mode: the day a tap has STAGED, awaiting a Confirm (there is no
  // undo, so a phone drop is a two-step — preview then commit, owner 27 Aug 26).
  // Desktop lands on the click and never sets this.
  const [movePreview, setMovePreview] = useState<string | null>(null)
  /* what was opened, dragged over or picked up for a man who has left is forgotten (`stands`, above), each on its own; the
     drag window's typed words are first kept on the leave they were typed over, as its own closing keeps them and as the
     day window's do on theirs (D1339, D4422) */
  const openLeft = !!openAt && !open, selLeft = !!sel && !stands(...sel.people), moveLeft = !!moveSel && !stands(...moveSel.people)
  useEffect(() => {
    if (openLeft) setOpen(null)
    if (selLeft) { selFlushRef.current?.(); setSel(null) }
    if (moveLeft) { setMoveSel(null); setMovePreview(null); setMoveErr('') }
  }, [openLeft, selLeft, moveLeft])
  // The EVENT counterpart of moveSel (owner, 31 Aug 26 — "drag an existing event
  // to move it"): the event span being moved (its own line + from/to), waiting
  // for a drop onto a day. Same phone stage/desktop-commit split, same
  // clear-on-stage-change guard below.
  const [eventMoveSel, setEventMoveSel] = useState<{ line: number; from: string; to: string; name: string } | null>(null)
  const [eventMoveErr, setEventMoveErr] = useState('')
  const [eventMovePreview, setEventMovePreview] = useState<string | null>(null)
  /* THE MOVE KEEPS TO THE EVENT PICKED (his D5012; 2 Jan 27). It knew its row and days alone: a holiday deleted in the Calendar window while it waited, and another put there, and the
     day tapped moved that one. Where the event no longer stands there under its name, whatever took it away, the move ends as it does at Undo: asked as the bar is drawn, and again at
     the landing. Its kind or letters changed, it is that event still and moves as it now is */
  /* (and it ends as the member view is taken: its bar stood on there and said "Nothing to move." of a day tapped, still so back in the admin view, where the next day tapped moved it) */
  const eventPickedStands = () => !!eventMoveSel && role === 'admin' && eventNameAt(eventMoveSel.line, eventMoveSel.from, eventMoveSel.to) === eventMoveSel.name
  const endEventMove = () => { setEventMoveSel(null); setEventMovePreview(null); setEventMoveErr('') }
  const eventLeft = !!eventMoveSel && !eventPickedStands()
  useEffect(() => { if (eventLeft) endEventMove() }, [eventLeft])
  // Whether the open cell is a POSTED-OUT day (admin tapped a greyed cell to
  // undo it, owner 18 Aug 26). A day before the person joined is blank, not a
  // post-out, so it is excluded — there is nothing to undo there.
  const openPerson = open ? people.find(p => p.id === open.id) : undefined
  /* …only a BARE gone day, to the admin (his D1722, D1725, 6 Nov 26): a gone day that holds anything — an Inputs entry, leave,
     an OIL award, two entries — opens for him exactly what the same day opens on any other day; the posted-out sheet is the
     empty day's (the walk set the same entries on Vapor and Diesel side by side, `scripts/handpass/lw-d1722-walk.mjs`) */
  const openGoneHolds = !!open && role === 'admin' && !!views[open.id]?.[open.date]?.main
  const openPostedOut = openGoneHolds ? false : open?.posting
    ? open.posting === 'po' && !!openPerson && openPerson.to !== null
    : !!open && !!openPerson && postingSheetFor(openPerson, open.date) === 'po'   // D320: by stint
  // …and its mirror at the other end: a day BEFORE the person posted in
  // (owner, 20 Sep 26). For an ADMIN this opens the post-in sheet, exactly as
  // a posted-out day opens the post-out one; for a member it falls through to
  // the bid picker, which is answer C's "filed or bid" on a pre-joining day.
  /* …and a day before his post-in that HOLDS an entry opens that entry's own window too, as after a post-out — an empty
     such day still opens the Post in sheet (his D2743, 26 Nov 26, through the coordinator; the code reads' F1 / A) */
  const openNotYetArrived = openGoneHolds ? false : open?.posting
    ? open.posting === 'pi' && !!openPerson && openPerson.from !== null
    : !!open && !!openPerson && postingSheetFor(openPerson, open.date) === 'pi'   // D320: by stint
  /* "Place leave or OIL here instead" (his 20 Sep 26 wish) is GONE (his D2727, 26 Nov 26 — "ok remove it"): an admin's
     tap on a day outside a man's time in the squadron opens the posting sheet only, and an input for such a day is filed
     from the Inputs page, which takes any date. The man's own tap on his own such day still opens the bid sheet, as
     before — D2727 speaks of the posting sheets, which are the admin's (D328). The cell it remembered went with it. */
  const openKey = open ? `${open.id}|${open.date}` : ''
  /* D4242. A locked week can still leave a bid pending. If the day's list
     replaces the window, keep the reason on that cell until it closes (R3c-2). */
  const [keptNote, setKeptNote] = useState<{ key: string; text: string } | null>(null)
  useEffect(() => { setKeptNote(k => (k && k.key === openKey ? k : null)) }, [openKey])
  /* THE DAY'S LIST KEPT WHILE ITS AWARD EDITOR HAS BEEN DRAWN (G1-fix5 item 3 — the fifth reads' Opus F3, Fable F1; his
     D3349: two boxes are never lost silently): another line's Delete or "OK, seen" that left the day with one entry turned
     `listOpen` false (it reads the day's corner mark), so the list was swapped for that entry's own window and the award
     editor's typing went with it, nothing asked. The list says when its editor is drawn (DayList `onHold`); from then the
     cell keeps its list until the list is closed or another cell opens — nothing dropped, nothing new asked. Kept by CELL,
     gone with the cell, as the note above.
     …AND GONE WITH THE LIST (G1-fix6 item 1 — the sixth reads' Fable F1, Opus F2): a day emptied by the list's own Deletes
     took the list off the screen but left the hold, so the first entry to arrive brought the list back over the day's own
     window, its typing gone. The list says when it leaves the screen (DayList `onRelease`, on unmount) and the hold of its
     own cell goes; the reset on `openKey` below stays as the belt */
  const [listHeld, setListHeld] = useState<string | null>(null)
  useEffect(() => { setListHeld(k => (k === openKey ? k : null)) }, [openKey])
  /* …HANDED OVER ONCE (round 3c, R3c-2 — the third blind read's 3): kept by cell alone, every later day's list of the same
     open cell took it again as its first words — a stale "kept pending" after the bid was deleted and another arrived. The
     list that opens in the same render as the placing has copied it into its own words by now, so it is dropped here. */
  // eslint-disable-next-line react-doctor/no-effect-chain -- the note is handed over ONCE: it must live for the one commit in which the day's list opens and copies it, and only then be dropped, so the two steps stay a commit apart on purpose
  useEffect(() => { if (keptNote) setKeptNote(null) }, [keptNote])
  /* THE GRID'S BALANCES FOLD IS GONE (D1245, 22 Oct 26 — "n5 as recommended"; narrowing D1185): every balance column
     lives on the Balances tab (the overhaul's M5) and on the grid each name keeps only its LVE figure, so no two things
     on the page share the name "Balances". The FIGURES drawer that fold opened (6 Sep 26) was taken out whole with M5a,
     and with it the drag down the LVE figures and the bar it raised (D1491): a leave balance changes only by its box on
     the Balances page or the person window, by approved leave and by 1 Jan. */
  /* WHOSE PERSON WINDOW IS OPEN (the overhaul's M5a — D1480, D1148): a tap on his name, on the LVE figure beside it (reading
     15 — the breakdown that tap opened is gone), My leave, Approvals' or the bell's line for a man with no row, a name on the
     Balances page. `since` is the visit's moment for HIS OWN window — the moment he last opened it, read and replaced as it
     opens (state/lwseen.ts — D1231, D1481), taken HERE at the tap, never while drawing (a drawing may run twice); null for
     anyone else's window, which shows nothing new. */
  const [who, setWho] = useState<{ id: string; since: number | null } | null>(null)
  const openWho = useCallback((id: string) => {
    const me = getState().viewer
    setWho({ id, since: me && id === me ? openOwnWindow(id) : null })
  }, [])
  // The QUALIFICATIONS popover (owner, 3 Sep 26 — "hover the mouse over the
  // person to see the qualifications they hold"). A person wears only their CAT
  // chip; every other qualification (SC DAY, TF, NVG…) lives here, shown on a
  // desktop hover or a phone tap of the chip. Positioned in screen coordinates
  // so the frozen callsign column's overflow can never clip it. null = hidden.
  const [qualPop, setQualPop] = useState<{ id: string; x: number; y: number } | null>(null)
  // The OIL TRACKER (owner, 2 Sep 26): open on everyone (the toolbar button)
  // or on one person, scrolled to their row (the Cinch sheet's OIL BAL row).
  // null = closed. It carried a `focus` day as well until 6 Sep 26, for a grid
  // write to light the credit it had just made; the write-opens-the-tracker
  // route was reversed the same day, so both the field and the prop are gone.
  const [oilTracker, setOilTracker] = useState<{ person: string | null } | null>(null)
  /* THE TOP ROW'S ASKS (ui/lwnav.ts — D1254): its tabs, ⚙ and My leave open the windows this grid owns, as their buttons
     did when they sat on the grid card's bar. Taken once; the OIL tab reads as chosen while the tracker is up. */
  const navSeq = useSyncExternalStore(subscribeLwNav, lwNavVersion, lwNavVersion)
  /* Taken BEFORE the frame is painted (his video, 28 Oct 26): the OIL tab pressed from the Approvals page turns the page
     off and asks for the tracker in one press; taken after the paint, the grid showed for one frame before the tracker
     covered it. */
  useLayoutEffect(() => {
    const a = takeLwAsk()
    if (!a) return
    if (a.kind === 'grid') { noGridPress(); setOilTracker(null) }
    /* "0 ›" on the Balances page or in a person window opens THAT man's tracker (D1255, D1209) */
    else if (a.kind === 'oil') setOilTracker({ person: a.id ?? null })
    else if (a.kind === 'settings') setSettings(true)
    else if (a.kind === 'person') openWho(a.id)
  }, [navSeq])
  useEffect(() => { setOilUp(!!oilTracker) }, [oilTracker])
  // Which event cell the admin has tapped to edit, or null. Keyed by line +
  // day; the Event sheet reads the current text or band off the store.
  // `to` is set only when a DRAG selected a span (owner, 27 Aug 26) — the sheet
  // then opens pre-set to that range; a single click leaves it undefined.
  const [eventEdit, setEventEdit] = useState<{ line: number; date: string; to?: string; fresh?: boolean; presets?: boolean; run?: boolean } | null>(null)
  /* THE EVENTS LIST (D1500), opened by ⚙ Settings' Events…: it stays open behind an event's window opened from it, and
     shows again when that window closes (it is drawn only while no event window is up) */
  const [eventsOpen, setEventsOpen] = useState(false)
  /* a new event just saved from the list, ringed there for the just-added mark's six seconds (the walk's F3) */
  const [evFresh, setEvFresh] = useState<string | null>(null)
  useEffect(() => { if (!evFresh) return; const t = setTimeout(() => setEvFresh(null), 6000); return () => clearTimeout(t) }, [evFresh])
  /* THE BOX A TAP ON A FILLED EVENT CELL OPENS (the Inputs / SANS redesign, plan §3.12; owner D643, D644): the grid
     prints an event's short form, and this is where its full name, its kind and its dates are read — by everyone; an
     admin's carries "⇄ Move" and "Edit" (his D5012). A small menu, not a window (D641's reading 2): screen-fixed like the quals popover, closed
     by a press outside it, Escape, a scroll or a resize. `tid` is the cell it hangs from, so a second tap on that cell
     closes it rather than closing and re-opening it. */
  const [evPeek, setEvPeek] = useState<{ line: number; date: string; tid: string; x: number; y: number; over: boolean } | null>(null)
  /* THE BOX DISMISSED WITHOUT A CLOSING PRESS — Escape, a scroll, a resize, a pinch's start (the event box's own effect and
     the pinch, below). An earlier tap INSIDE the box (on the event's name) is not the press that closed it, and the
     double-tap guard, armed whenever the box goes, would have swallowed the next tap on a day near that old place (the fix
     round's F1): `noGridPress` says so. Edit, a press outside and the cell's own toggle keep the plain `setEvPeek(null)`:
     Edit IS a closing press and must arm the guard. Stable, so the effects that use it never re-run for it. */
  const dropEvPeek = useCallback(() => { noGridPress(); setEvPeek(null) }, [])
  // Which manning count row's explainer is open (owner, 19 Aug 26 — a tap on
  // the row's name says what it counts and where its colours turn on).
  const [manningInfo, setManningInfo] = useState<string | null>(null)
  // The counter form (owner, 19 Aug 26): `false` closed, `null` building a
  // NEW counter, an id editing that one. Reached from + Counter in the
  // Rearrange tools and from the explainer sheet's Edit counter… button.
  const [counterEdit, setCounterEdit] = useState<string | null | false>(false)
  /* the two Available rows' names open this same form (FlyRows.tsx — D640); stable, so the rows' memo holds */
  const editAvail = useCallback((id: 'availp' | 'availw') => setCounterEdit(id), [])
  // The ⚙ SETTINGS sheet (owner, 3 Sep 26) — all admin config (counters, event
  // rows, Show SANS, the roster groups), opened from the top-row ⚙.
  const [settings, setSettings] = useState(false)
  // Edit-mode roster rearranging (owner, 18 Aug 26). Admin-only view state: it
  // turns the drag handles on, so an admin reading the grid does not nudge a
  // row by accident. Started from the ⠿ in the grid corner (owner, 3 Sep 26).
  const [arranging, setArranging] = useState(false)
  // ("Reset counters" and its armed question lived here until D669, 8 Oct 26: with no built-in counters there is
  // nothing to go back to. A counter deleted by mistake comes back with Undo.)
  // Pointer-based drag (owner, 18 Aug 26 — the roster rearranges on a phone
  // too, where HTML5 drag-and-drop does nothing). `dragId`/`dragOverRef` are
  // refs because they change many times a second during a drag and must not
  // repaint the grid; the two bits of STATE mirror them only for the row
  // highlight. One window pointermove/pointerup pair is attached for the life
  // of a drag and torn down on release.
  const dragId = useRef<string | null>(null)
  /* `after` says which HALF of the hovered row the pointer is in (review fix,
     19 Aug 26). Insert-before-only had two dead spots: dropping a row on the
     row directly beneath it re-inserted it exactly where it was (a silent
     no-op), and the last position of the roster was unreachable — the store's
     move-to-end path (beforeId null) had no gesture that produced it. The
     lower half of a row now means "after this row", so both work. */
  /* `el` is the hovered row's own element, so the drop can read the ordered
     list from ITS container (bug hunt, 4 Sep 26): the ⚙ groups list and the
     grid's category headings share one `data-grow` vocabulary, so a
     document-wide query while both were on screen (settings open in rearrange
     mode) mixed the two lists and could land a "drop after the last group"
     before the first. */
  const dragOverRef = useRef<{ id: string, after: boolean, el: Element } | null>(null)
  // The teardown for a drag in flight, so an unmount (role change, war switch)
  // can end it — otherwise its window listeners leak and the row stays stuck
  // in the .dragging highlight.
  const dragCleanup = useRef<(() => void) | null>(null)
  /* ONE LIFT, EVERY DRAG (owner, 6 Sep 26): the grid's overlay frame (rendered
     last in .mx-outer with a constant className, so React never writes to it
     again — this ref is its only writer) and the landing to play once the
     store's move has re-rendered the rows. Refs, not state: the frame must cost
     nothing per frame and nothing per render. */
  const liftRef = useRef<HTMLDivElement | null>(null)
  const landRef = useRef<{ sel: string; surface: 'grid' | 'list' } | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<string | null>(null)
  const [dragAfter, setDragAfter] = useState(false)

  /* ONE drag machine, two kinds of row (owner, 28 Aug 26 — "the drag and drop
     rows function is already designed on other areas of the app"). The roster
     rows and the manning count rows now reorder by the SAME pointer drag; a
     `cfg` says which DOM rows to hit-test, how to read a row's id, and which
     store move to commit. Manning rows are hit-tested by `data-mrow` rather
     than a `data-testid` prefix, because their day CELLS are `count-<id>-<date>`
     and a `[data-testid^="count-"]` closest() would catch a cell, not the row. */
  function startRowDrag(e: React.PointerEvent, id: string, cfg: RowDragCfg) {
    if (e.button != null && e.button !== 0) return // primary pointer only
    e.preventDefault()
    dragId.current = id
    setDraggingId(id)
    /* the frame goes up in the same tick as the grip's pointerdown — one
       measurement, then nothing until the drop. A GRID row (person, heading,
       manning) is composite, so it gets the frame; a Settings LIST row is one
       element and already wears the recipe through its prop-driven `dragging`
       class (matrix.css), so it needs nothing here. */
    const grip = e.currentTarget as Element
    const surface: 'grid' | 'list' = grip.closest('.mx-wrap') ? 'grid' : 'list'
    const rowEl = grip.closest(cfg.sel) as HTMLElement | null
    const outer = mxOuterRef.current, wrap = wrapRef.current
    if (surface === 'grid' && rowEl && outer && wrap) frameLift(liftRef.current, boxOf(outer, rowEl, wrap))
    /* The row under the pointer, read at a point — by a move, and again after an edge scroll has slid the rows
       under a pointer that has not moved (D892). */
    const hoverAt = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y)
      let row = el && (el as Element).closest ? (el as Element).closest(cfg.sel) : null
      let overId = row ? cfg.idOf(row) : null
      /* which half decides before/after; a zero-height rect (jsdom) reads as
         "before", keeping the old semantics where layout cannot answer */
      let after = false
      if (row) {
        const r = (row as HTMLElement).getBoundingClientRect()
        after = r.height > 0 && y > r.top + r.height / 2
      }
      /* ONE LINE A GAP (owner D890, 15 Oct 26 — "Shouldn't it be just 1 position when I try to move between rows?").
         The lower half of a row and the upper half of the row below it are ONE drop — the commit below resolves
         "after X" to "before the row that follows X" — but they drew two lines a few pixels apart: X's bottom edge,
         then the next row's top. So the hover names that following row straight away, and the line is drawn once,
         on its top edge — on the grid and on the ⚙ Settings lists (Groups, Who wins) alike (D891, "Yes fix them
         too"). Only the row that IS the follower is taken: the next sibling of the same kind, stepping over a
         sibling the page hides (a phone hides the CAT sub-headings). A heading or anything else a row cannot land
         on (a group's open colour palette) keeps "after X" — its bottom edge is then the only line in that gap. Not
         over the row being dragged: it shows no line over itself. */
      if (row && after && overId !== dragId.current) {
        let next = row.nextElementSibling
        while (next && !next.matches(cfg.sel) && getComputedStyle(next).display === 'none') next = next.nextElementSibling
        const nextId = next && next.matches(cfg.sel) ? cfg.idOf(next) : null
        if (next && nextId) { row = next; overId = nextId; after = false }
      }
      const cur = dragOverRef.current
      if (overId !== (cur?.id ?? null) || after !== (cur?.after ?? false)) {
        dragOverRef.current = overId && row ? { id: overId, after, el: row } : null
        setDragOver(overId); setDragAfter(after)
      }
    }
    /* CARRIED TO THE EDGE, THE VIEW FOLLOWS (owner D892, 15 Oct 26 — "when I drag the row of the puck down outside
       the screen, the screen doesn't pan"). Held near the top or foot of what scrolls the rows — the page for the
       grid, the sheet's own list for the ⚙ lists — the view runs that way at the war's own edge feel
       (`src/ui/edgescroll.ts`, the numbers the day-cell drag selection uses), and the row under the still pointer is
       read again after each step, so the landing line follows the rows sliding under it. */
    let px = e.clientX, py = e.clientY
    const auto = edgeAutoScroll({
      from: rowEl ?? grip, axis: 'y', touch: e.pointerType === 'touch', x: px, y: py,
      onScroll: () => hoverAt(px, py),
    })
    const move = (ev: PointerEvent) => {
      px = ev.clientX; py = ev.clientY
      auto.point(px, py)
      hoverAt(px, py)
    }
    // `commit` is false for a cancel (a system gesture, multi-touch, or the
    // grid unmounting mid-drag): tear down without moving anything. Without a
    // pointercancel path the pointerup never comes and the listeners — and the
    // stuck highlight — leak, most likely on the phone drag this was built for.
    /* (carried, it is the newest thing there is: Escape puts the row back and letting go moves nothing: ui/sheetfocus.ts escHeld) */
    const letGo = escHeld(() => end(false))
    const end = (commit: boolean) => {
      auto.stop()
      letGo()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      dragCleanup.current = null
      const from = dragId.current
      const over = dragOverRef.current
      dragId.current = null
      dragOverRef.current = null
      setDraggingId(null)
      setDragOver(null)
      setDragAfter(false)
      // The lift is over either way — a commit re-places the frame at the
      // landing below, a cancel simply leaves it hidden.
      frameLift(liftRef.current, null)
      if (commit && from && over) {
        if (over.id !== from) {
          /* "after row X" resolves to "before the row that follows X" in the
             RENDERED order — the DOM is what the user is looking at, and the
             hit-test above already trusts it. No follower means the true end
             of the roster, the store's beforeId:null path (unreachable from
             this gesture before the rework). Resolving to `from` itself means
             the drop lands exactly where the row already is — skip, or the
             store's before-itself guard would have to save us. */
          let beforeId: string | null = over.id
          if (over.after) {
            /* The follower comes from the hovered row's OWN list (its parent), not
               the whole document — see dragOverRef. */
            const scope: ParentNode = over.el.parentElement ?? document
            const rows = [...scope.querySelectorAll(cfg.sel)]
              .map(el => cfg.idOf(el)).filter((x): x is string => x != null)
            const ix = rows.indexOf(over.id)
            beforeId = ix >= 0 ? (rows[ix + 1] ?? null) : over.id
          }
          if (beforeId !== from) {
            cfg.move(from, beforeId)
            /* A manning reorder shuffles the rows of the frozen LEFT column, whose
               grip/eye tools live in a `position: sticky` cell. iOS Safari does not
               reliably repaint a sticky column after that DOM churn, so the just
               -moved rows can sit drawn WITHOUT their tools until something forces a
               redraw (owner, 30 Aug 26 — "sometimes I see these showing, sometimes I
               do not … after I tried to drag and drop multiple times"). A one-frame
               self-assignment of the scroller's own scrollLeft re-solves every sticky
               offset in the scrollport and repaints them; it moves nothing, and —
               unlike a transform on the sticky cell itself — cannot break the
               stickiness. Manning kind only; the roster/group drags don't touch this
               column. */
            if (cfg === MANNING_DRAG) {
              const w = wrapRef.current
              if (w) requestAnimationFrame(() => { w.scrollLeft = w.scrollLeft })
            }
          }
        }
        /* EVERY committed drop flashes, including one that moved nothing — a row
           released on itself, or "after the row above it", which resolves to
           where it already is. The owner's ask is "once I drop the item, it
           should flash to show where the new item ended up", and in place IS
           where it ended up; the alternative is a drop that answers with
           nothing at all (review, 6 Sep 26). A CANCEL still shows nothing:
           pointercancel, an unmount, or a release over no row never reaches
           here (`over` is null).
             It is measured AFTER React commits: this listener is a native
           window handler, so the store's notify and the state clears above are
           batched into one commit that has not happened yet, and the layout
           effect below reads this ref there.
             AND IT IS SET AFTER cfg.move(), where every other surface marks
           BEFORE its write (rowdrag.ts, InputsCal.tsx, drag.ts) — safe here, and
           only here, for that same batching reason: those three hand their mark
           to a DOM that an innerHTML rebuild replaces during the very call that
           follows, so the mark has to exist first. This one is read by a layout
           effect of the commit that `cfg.move`'s notify schedules, and React
           batches a native listener's updates to the end of this handler, so
           nothing has re-rendered by the time this line runs. The order that
           matters is ref-before-RETURN, not ref-before-move; writing it here
           keeps it beside the `beforeId !== from` decision it depends on. */
        landRef.current = { sel: cfg.landSel(from), surface }
      }
    }
    const up = () => end(true)
    const cancel = () => end(false)
    dragCleanup.current = () => end(false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
  }

  // A drag in flight must not outlive the grid, and rearrange mode is the
  // admin's alone: end any drag and drop out of arrange mode the moment the
  // component unmounts or the role stops being admin (a logout mid-arrange).
  useEffect(() => () => { dragCleanup.current?.() }, [])
  useEffect(() => { if (role !== 'admin' && arranging) setArranging(false) }, [role, arranging])
  /* the admin's editors close when the role in force stops being admin — the admin's switch to the member view (D292;
     Astra's code read 5, 27 Sep 26: Edit aircrew — gone since D461 — and the counter form stayed open with live controls), so switching back
     never reopens a stale draft either */
  useEffect(() => { if (role !== 'admin') setCounterEdit(false) }, [role])
  /* THE COLUMN BESIDE THE NAMES IS LVE ALONE (D1245, 22 Oct 26 — "each name keeps only its LVE figure beside it"; the
     M2 code read's F2). Every other balance lives on the Balances tab (D1242, M5) and in a person's window (a tap on his
     name). So the column no longer picks: no picker in its heading, no swipe across it, no jump to OIL or CCL after a
     write — and an admin's hidden-figures list, which orders the person window's figures, never takes LVE off it. */
  const shown = FIGURES.find(f => f.id === DEFAULT_FIGURE_ID)!
  /* WHAT A BALANCE WOULD READ AFTER A LEAVE FILL — one question for the two sheets that fill leave, so both ask the
     same thing with the same number before taking someone below zero: the one-day sheet (a day or a picked range) and
     the drag-selection sheet, which asks too since his ruling D418 (29 Sep 26 — "Drag asks too"). The store answers it
     (`balanceAfterFill`) from the balance column's own figure, read of the wars as the fill would leave them. */
  const balanceAfter = (personId: string, dates: readonly string[], code: string) => balanceAfterFill(personId, dates, code)


  // Jumping to a month is how a year-long war is navigable at all: 365
  // columns is roughly 13,600px, and nobody finds September by dragging.
  const wrapRef = useRef<HTMLDivElement>(null)
  // Drag-select wiring: ONE delegated pointer listener on `.mx-wrap` (never
  // per-cell — the grid is ~28k nodes), reading live state through a ref so
  // the gesture always sees the current roster/dates/mode without re-binding.
  // Assigned just before the return, where rosterSequence and the mode flags
  // are in scope.
  const selCtxRef = useRef<SelectCtx | null>(null)
  /* The Required rows own their picked block and its panel (FlyRows.tsx) — a pick there must not re-render this
     grid. This ref is the hand-over: the drag below calls `pick`, and a pick of anything else calls `close`, so the
     two non-blocking panels (D641, D642) are never up together. */
  const flyPickRef = useRef<FlyPickApi | null>(null)
  useEffect(() => {
    const w = wrapRef.current
    if (!w) return
    return wireSelect(w, {
      order: () => selCtxRef.current?.order() ?? [],
      dates: () => selCtxRef.current?.dates() ?? [],
      enabled: () => selCtxRef.current?.enabled() ?? false,
      onSelect: s => selCtxRef.current?.onSelect(s),
      eventsEnabled: () => selCtxRef.current?.eventsEnabled?.() ?? false,
      onEventSelect: s => selCtxRef.current?.onEventSelect?.(s),
      reqEnabled: () => selCtxRef.current?.reqEnabled?.() ?? false,
      onReqSelect: s => selCtxRef.current?.onReqSelect?.(s),
      leftEdge: () => selCtxRef.current?.leftEdge?.() ?? w.getBoundingClientRect().left,
    })
  }, [])
  // A stage or war change drops any open selection or in-flight move, so a
  // block picked on one screen can never act on another. An UNDO/REDO does the
  // same (lwHistEpoch, bumped on every restore): a restore can clear the very
  // cells a move or an open sheet was acting on, and leaving that gesture live
  // stranded the grid in move mode — the next drag read as a landing and no
  // sheet opened (bug test, 30 Aug 26). moveErr goes too, so no stale banner
  // message lingers.
  const histEpoch = lwHistEpoch()
  /* …and ANOTHER SQUADRON PICKED does (the full check of 27 Dec 26): the period and its open dates can read the same on
     both, so a move begun on 142's event stayed armed, and the next tap moved 149's own holiday */
  const ofUnit = worldUnit()
  /* keyed on the OPEN DATES since the stages went (D1177): opening or closing days under an open panel ends it, as a stage
     move did — a panel built on days since closed must not act on them (the scenario designer's S29) */
  const openSig = period.open.map(s => `${s.from}~${s.to}`).join(',')
  /* D3413, D4005. A restore asks first where needed and must never write the draft afterwards.
     A period picked by hand keeps the words before switching (D4240). This effect can also run
     when open dates change or a period changes without his press. The old selection cannot write here. */
  useEffect(() => { setSel(null); setMoveSel(null); setMovePreview(null); setMoveErr(''); setEventMoveSel(null); setEventMovePreview(null); setEventMoveErr('') }, [openSig, period.id, histEpoch, ofUnit])
  /* ...and a WAR change closes the sheet open on the old war (the absence-record re-test, W5-F3, 26 Sep 26): left open,
     its controls still wrote to the day it was opened on — in the war no longer on screen. The Sheet now holds the
     keyboard too, so the switch cannot be reached from inside one; this is the second guard, for any other road to a
     switch (an undo that snaps the war, a reload of the picker). */
  useEffect(() => { setOpen(null); setEventEdit(null); setEvPeek(null) }, [period.id, ofUnit])   // the event sheet too (Fable F4)
  // MOVE MODE is wired further down, after the `phone` breakpoint state it
  // reads to choose commit-on-click (desktop) vs preview-then-Confirm (phone).
  // The frozen-column overlay's own anchors (see the .mxband block below and
  // in matrix.css). `mxOuterRef` is the page-flow box the overlay is absolutely
  // placed inside; `rosterBodyRef` is the one row group it must line up with.
  const mxOuterRef = useRef<HTMLDivElement>(null)
  const bandRef = useRef<HTMLDivElement>(null)
  const rosterBodyRef = useRef<HTMLTableSectionElement>(null)
  const [phone, setPhone] = useState(false)
  /* THE PHONE'S TWO-STEP FOLLOWS THE SCREEN AS IT IS NOW (Astra's final read, 4, 27 Sep 26): the move's tap handler is
     wired once, when the move begins, and read `phone` as it was then — a move begun at desktop width and carried on
     after the window narrowed landed at once, with no Confirm. It reads this ref at the tap instead; a change of width
     takes down a staged landing (the effect below). */
  const phoneRef = useRef(false)
  useLayoutEffect(() => { phoneRef.current = phone })
  useEffect(() => {
    setMovePreview(null); setEventMovePreview(null)
    const w = wrapRef.current
    if (w) clearLanding(w)
  }, [phone])
  const [bandTop, setBandTop] = useState<number | null>(null)

  /* WHAT COUNTS AS THE GRID WHILE A MOVE IS ON (D262): the card — its counts, month buttons, header and the days — plus
     the parts of it drawn fixed on top of the page (the floating date header, the desktop's
     scrollbar at the foot of the screen). The mouse's edge scroll runs only over it; a click on an empty spot of the
     page AROUND it ends the move. The days' left edge is the drag-select's own (past the frozen columns). */
  const cardRef = useRef<HTMLDivElement>(null)
  const inGrid = (t: Element): boolean =>
    !!cardRef.current?.contains(t) || !!t.closest('[data-testid="sticky-head"], [data-testid="hscroll"]')
  const moveLeftEdge = (): number => {
    const w = wrapRef.current
    return selCtxRef.current?.leftEdge?.() ?? (w ? w.getBoundingClientRect().left : -Infinity)
  }
  /* …and LEAVING THE LEAVE WAR ENDS IT (D262 — Fable's S9): the page is kept alive off screen, and a move left on
     carried its ghost onto the next page and kept its listeners on every click there. Leaving is the plainest
     "somewhere outside the grid". */
  useEffect(() => subLwScreen(() => {
    if (isLwOnScreen()) return
    setMoveSel(null); setMovePreview(null); setMoveErr('')
    setEventMoveSel(null); setEventMovePreview(null); setEventMoveErr('')
  }), [])

  // MOVE MODE (owner, 27 Aug 26). The picked block is dropped onto a new day.
  // `movers` are the inputs PRESENT in the selection — the empty cells the user
  // swept up are dropped, so a loose box no longer refuses as "nothing"; the
  // earliest of them (`moveAnchor`) is the block's first input, and it lands on
  // the day tapped, the rest shifting with it (gaps between inputs kept). The
  // landing is previewed live on desktop (hover) and staged before a Confirm on
  // phone (no undo). `daysBetween(moveAnchor, target)` is the shared delta.
  /* THE RECORDS, NOT THE DAYS (owner, D265 / D266, 27 Sep 26 — [LW-MOVE-STANDARD]): `movers` are the RECORDS the move
     carries — every record on the picked days this role may move (a block, the one-day sheet, a picked range), or the
     one the day's list picked by its id (`moveSel.only`). A bid beside an OIL award moves alone; the award stays, and
     `moveStays` names what stays for the banner. The count on the banner and the ghost is records ("2 entries" for a
     morning and an afternoon bid on one day). */
  const movers = useMemo<MoveRec[]>(() => (moveSel ? movableRecords(moveSel.cells, moveSel.only) : []), [moveSel, version])
  const moveStays = useMemo(() => (moveSel ? stayingIn(moveSel.cells, movers) : []), [moveSel, movers, version])
  const moveAnchor = useMemo(() => earliestDate(movers), [movers])
  /* THE LIVE RECORDS, NOT THE ONES OF THE MOMENT THE MOVE BEGAN (Astra's final read, 4; Fable's note, 27 Sep 26): the move
     machine (`wireMove`, wired once per `moveSel`) keeps its callbacks for the whole move, and they used to hold the
     records of the render that wired them — a record changed or gone under a move was still judged as it was. They
     read the records through this ref, which every render keeps current — written once it has committed (the move machine
     reads it only at a hover, a tap or a Confirm, all after). */
  const moveLive = useRef({ movers, moveAnchor })
  useLayoutEffect(() => { moveLive.current = { movers, moveAnchor } })
  const landingFor = (targetDate: string): Cell[] => {
    const { movers, moveAnchor } = moveLive.current
    if (moveAnchor === null) return []
    const seen = new Set<string>()
    const out: Cell[] = []
    for (const c of movers) {
      const cell = { personId: c.personId, date: addDays(c.date, daysBetween(moveAnchor, targetDate)) }
      const k = `${cell.personId}|${cell.date}`
      if (!seen.has(k)) { seen.add(k); out.push(cell) }
    }
    return out
  }
  /* Paint the landing ONLY when the atomic commit would accept it —
     `moveRecordsProblem` is the validation half of `moveRecords` itself, so the
     preview cannot show half a landing (the off-grid cells simply not
     painting) that the commit then wholly refuses. A refused hover/stage
     clears the paint and says why in the banner instead. */
  const previewAt = (targetDate: string): boolean => {
    const { movers, moveAnchor } = moveLive.current
    const w = wrapRef.current
    if (!w || moveAnchor === null) return false
    const delta = daysBetween(moveAnchor, targetDate)
    if (delta === 0) { setMoveErr(''); paintLanding(w, landingFor(targetDate)); return true }
    const problem = moveRecordsProblem(movers, delta)
    if (problem) { clearLanding(w); setMoveErr(moveReason(problem)); return false }
    setMoveErr('')
    paintLanding(w, landingFor(targetDate))
    return true
  }
  /* A DAY IT IS ALREADY ON (D262 — Fable's S6): the move machine's delta 0 read "Nothing to move." as if the chip had
     gone, and a phone staged a Confirm that then failed. It says where it is, and the move stays on. */
  const onItsOwnDay = (targetDate: string): boolean => { const { moveAnchor } = moveLive.current; return moveAnchor !== null && daysBetween(moveAnchor, targetDate) === 0 }
  const ownDayWords = () => `${moveLive.current.movers.length === 1 ? 'It is' : 'They are'} already on that day — pick another day.`
  const commitMove = (targetDate: string) => {
    const { movers, moveAnchor } = moveLive.current
    const w = wrapRef.current
    if (moveAnchor === null) { setMoveSel(null); setMovePreview(null); return }
    if (onItsOwnDay(targetDate)) { if (w) clearLanding(w); setMovePreview(null); setMoveErr(ownDayWords()); return }
    const before = flaggedRef.current()                     // D1274: the rows as they stood, for the bubble
    const r = moveRecords(movers, daysBetween(moveAnchor, targetDate))
    if (w) clearLanding(w)
    if (r === 'moved') { moveBeforeRef.current = before; setMoveSel(null); setMovePreview(null); setMoveErr('') }
    else { setMoveErr(moveReason(r)); setMovePreview(null) }   // keep the mode, say why
  }
  useEffect(() => {
    const w = wrapRef.current
    if (!moveSel || !w) return
    setMoveErr(''); setMovePreview(null)
    const cleanup = wireMove(w, {
      count: movers.length,
      onHover: date => previewAt(date),                     // desktop live preview
      onPick: date => {
        // Desktop lands on the click (the hover WAS the preview); a phone has no
        // hover, so a tap stages the landing and waits for Confirm — but only a
        // landing the store would accept stages (a refused one shows its reason
        // where the Confirm button would be, never a Confirm under an error).
        if (phoneRef.current && onItsOwnDay(date)) { clearLanding(w); setMovePreview(null); setMoveErr(ownDayWords()); return }
        if (phoneRef.current) setMovePreview(previewAt(date) ? date : null)
        else commitMove(date)
      },
      onCancel: () => { clearLanding(w); setMoveSel(null); setMovePreview(null); setMoveErr('') },
      onOff: () => { clearLanding(w); setMoveErr('') },
      leftEdge: moveLeftEdge,
      isGrid: inGrid,
    })
    return () => { clearLanding(w); cleanup() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moveSel])
  /* WHAT WAS PICKED UP IS GONE (Astra's final read, 4): a record changed or removed under a move (a sync pass — Undo, a
     stage or war change and leaving the tab already end the move) left the banner reading "0 entries" and a tap ending
     the move with no word. It says so; the next tap (or Cancel) ends the move, landing nothing. */
  useEffect(() => {
    if (!moveSel || movers.length > 0) return
    const w = wrapRef.current
    if (w) clearLanding(w)
    setMovePreview(null)
    setMoveErr('That record changed or is no longer there — nothing to move.')
  }, [moveSel, movers.length])

  // ---- EVENT move mode (owner, 31 Aug 26 — "drag an existing event to move it,
  // like LL") — the event-line twin of the roster move above. `wireMove` is
  // shared; only the target-date resolver (`eventMoveDateAt`, which reads the
  // event line's own cells) and the landing painter (`paintEventLanding`)
  // differ. The event's own start (`from`) is the anchor, so the day tapped
  // becomes the new start and the whole band/day slides with it. Previewed live
  // on desktop, staged before a Confirm on a phone — exactly like the roster.
  const eventMoveReason = (r: Exclude<EventMoveResult, 'moved'>): string =>
    r.reason === 'outside' ? 'That would run off this leave war.'
      : r.reason === 'overlap' ? 'Those days already carry an event on this line.'
        : 'Nothing to move.'
  const eventSpanDates = (from: string, to: string): string[] => {
    const out: string[] = []
    for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
    return out
  }
  const previewEventAt = (targetDate: string): boolean => {
    const w = wrapRef.current
    if (!w || !eventMoveSel) return false
    const { line, from, to } = eventMoveSel
    const delta = daysBetween(from, targetDate)
    if (delta === 0) { setEventMoveErr(''); paintEventLanding(w, line, eventSpanDates(from, to)); return true }
    const problem = moveEventProblem(line, from, to, delta)
    if (problem) { clearLanding(w); setEventMoveErr(eventMoveReason(problem)); return false }
    setEventMoveErr('')
    paintEventLanding(w, line, eventSpanDates(from, to).map(d => addDays(d, delta)))
    return true
  }
  const commitEventMove = (targetDate: string) => {
    const w = wrapRef.current
    if (!eventMoveSel) return
    if (!eventPickedStands()) return endEventMove()
    const { line, from, to } = eventMoveSel
    const r = moveEvent(line, from, to, daysBetween(from, targetDate))
    if (w) clearLanding(w)
    if (r === 'moved') { setEventMoveSel(null); setEventMovePreview(null); setEventMoveErr('') }
    else { setEventMoveErr(eventMoveReason(r)); setEventMovePreview(null) }   // keep the mode, say why
  }
  useEffect(() => {
    const w = wrapRef.current
    if (!eventMoveSel || !w) return
    setEventMoveErr(''); setEventMovePreview(null)
    const cleanup = wireMove(w, {
      count: 1,
      dateAt: eventMoveDateAt,
      onHover: date => previewEventAt(date),
      /* its own day is refused at the tap, on a phone too: staged, it offered a Confirm that could only say "Nothing to move." */
      onPick: date => { if (phoneRef.current && date !== eventMoveSel.from) setEventMovePreview(previewEventAt(date) ? date : null); else commitEventMove(date) },
      onCancel: () => { clearLanding(w); setEventMoveSel(null); setEventMovePreview(null); setEventMoveErr('') },
      onOff: () => { clearLanding(w); setEventMoveErr('') },
      leftEdge: moveLeftEdge,
      isGrid: inGrid,
    })
    return () => { clearLanding(w); cleanup() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventMoveSel])

  const months = monthsIn(period.start, period.end)

  // The month the grid should OPEN on — the start of this war's bidding window
  // (owner, 7 Sep 26). The column window below is built AROUND it, not around
  // January, so the months the reader is about to see are the ones drawn first
  // (the preload), and — on the desktop, where the fill then rebuilds the whole
  // year outward from here — the landing does not drift back to January as the
  // left months fill in (which it did when the window reset to month 0 and the
  // jump raced the fill). `LeaveWarPage`/`selectWar` do the actual scroll via
  // `focusDate`; this only decides which columns exist when they land.
  //   `openDay` — the day asked for where this period holds it, else the period's own (D1177). The months drawn for a period
  // and the rows said ahead of its first redraw (`saidRef`) both go by it.
  const openDay = focusDate && period.start <= focusDate && focusDate <= period.end ? focusDate : focusDateOf(period, memberToday())
  const defaultMonth = Math.max(0, months.findIndex(m => m.first.slice(0, 7) === openDay.slice(0, 7)))

  // ---- THE COLUMN WINDOW (Phase 2 of the speed work, 3 Sep 26) -------------
  // Which months are DRAWN. Arithmetic and the why in colwindow.ts; here is the
  // measuring and the scrolling. `null` = the whole war: a short war, or no
  // layout at all — jsdom reports every rect 0×0, so the lazy initialiser sees
  // no width and the unit suites keep seeing the full year exactly as before;
  // the browser gate is what proves the window. Everything that reads "the
  // columns" below reads `drawnDays` / `drawnDates` / `drawnMonths`; the full
  // `dates` stays for what is about the WAR, not the screen — the manning
  // verdicts, the lock set, the sheets' date spans, the "365 days" caption.
  const hasLayout = () => typeof document !== 'undefined' && document.documentElement.getBoundingClientRect().width > 0
  const initialWindow = () => hasLayout() ? windowAround(months.length, defaultMonth) : null
  const [colWinRaw, setColWin] = useState<ColWin | null>(initialWindow)
  // Change the months with their period, before any effect measures or jumps (D670, D672).
  // Otherwise a day present in the old window lands immediately, then the reset removes
  // its columns and the browser clamps the scroll. Undo supplies the new window's day.
  const [windowPeriod, setWindowPeriod] = useState(period.id)
  if (windowPeriod !== period.id) {
    setWindowPeriod(period.id)
    setColWin(initialWindow())
  }
  // Clamp even during the discarded render: a one-month war must never index past its months.
  const colWin = colWinRaw && months.length >= WINDOW_FROM_MONTHS ? clampWin(colWinRaw, months.length) : null
  const colWinRef = useRef(colWin)
  // eslint-disable-next-line react-doctor/no-ref-current-in-render -- written during render on purpose: the Required and counter rows call the grid's re-measure from their own layout effects, which run before this component's, and it must read this render's window, never the last one
  colWinRef.current = colWin
  // THE PLACEHOLDERS (owner, 5 Sep 26 — "do the placeholders + moving", picked
  // off a mockup of four scrolling styles). One empty cell before the first
  // drawn day and one after the last, in EVERY row, standing in for the undrawn
  // months at their widths — so the scroller spans the whole year from the
  // first paint, a flick never runs into a drawn edge, and months are drawn IN
  // PLACE while the scroll is still moving (the fill engine below). Which sides
  // exist is render knowledge (the window's edges); how WIDE they are is
  // written imperatively as two CSS variables (`applyPlaceholders`), because
  // those widths come from measurement and change as months draw, and a state
  // write would re-render the ~25k-node grid for a number two cells read.
  // Every row carries the same cells (header included) — the 20 Aug 26
  // column-virtualisation that misaligned on iOS gave SOME rows colSpan spacers
  // over the header's still-full columns, and WebKit reconciles rows of
  // differing cell counts differently from Blink; here no row differs.
  const padL = !!colWin && colWin.lo > 0
  const padR = !!colWin && colWin.hi < months.length - 1
  // The placeholder widths are written STRAIGHT ONTO THE CELLS as inline
  // styles, not as a CSS variable on an ancestor (traced 6 Sep 26): a custom
  // property changing on `.mx-outer` — any property, even an unused one —
  // makes Chrome re-style every element under it, ~7,000 on the full year,
  // ~0.4–0.8s on the slow laptop, and it was written on EVERY month draw. An
  // inline width on the ~130 placeholder cells costs ~5ms and re-styles nothing
  // else. Cells mount and unmount with the rows (row window, folds, the mirror
  // header), so each registers itself through these stable ref hooks, takes the
  // current width the moment it mounts, and `applyPlaceholders` rewrites the
  // registered set when a width changes.
  const phWRef = useRef<{ l: string; r: string }>({ l: '0px', r: '0px' })
  const phCellsRef = useRef<{ l: Set<HTMLElement>; r: Set<HTMLElement> }>({ l: new Set(), r: new Set() })
  const phHook = (side: 'l' | 'r'): RefCallback<HTMLTableCellElement> => el => {
    if (!el) return
    const set = phCellsRef.current[side]
    set.add(el)
    setPhWidth(el, phWRef.current[side])
    return () => { set.delete(el) }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const phL = useCallback(phHook('l'), [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const phR = useCallback(phHook('r'), [])
  // Each month's MEASURED width (layout px, zoom divided out) once it has been
  // drawn, by war+zoom: a pruned month's placeholder is then exactly as wide as
  // the month, so re-drawing it moves nothing — provided the grid's rows are
  // still the ones it was measured with, which is what `gen` records (see
  // `widthGen` below). A month never drawn falls back to an estimate (the
  // average day width × its days) — see colwindow.ts for why that estimate is
  // never swapped for the real month LEFT of the view while the scroll is moving
  // — unless the error can go to the left placeholder (`padErrRef` below).
  const monthPxRef = useRef<{ key: string; px: (number | null)[]; gen: (object | null)[] }>({ key: '', px: [], gen: [] })
  // WHAT THE LEFT PLACEHOLDER IS SHORT OF, OR OVER, ITS ESTIMATE (his video, 23 Oct 26 — a fling from December back to
  // January left the months striped until rest). A month drawn LEFT mid-fling over an estimated width lands at its real
  // width; the difference would push every column to its right — the ones on screen — so the same commit takes it off
  // the left placeholder instead (layout px, added up: a month drawn wider takes more off). The placeholder stands for
  // months nobody can see, so nothing visible moves. Squared when the war's first month is drawn (the placeholder is
  // gone then) and on a new war or zoom (every width is re-read). `absorbRef` is the drawn month the step is measured
  // against: its left edge before the step, in the scroller's content px.
  const padErrRef = useRef(0)
  const absorbRef = useRef<{ month: number; left: number } | null>(null)
  // Is the Leave War tab on screen right now? A ref, not React state, so the
  // fill loop below can read it every idle beat without a re-render, and
  // flipping it (state/screen.ts) never repaints the ~25k-node grid. Seeded from
  // the live signal so a first mount that is ALREADY the current page (a direct
  // visit) starts on-screen, and a hidden pre-warm mount starts off-screen.
  // eslint-disable-next-line react-doctor/rerender-lazy-ref-init -- isLwOnScreen() only returns one flag of a listener set, so there is nothing to save; a lazy first value would add a hook to the grid's measured set
  const onScreenRef = useRef(isLwOnScreen())
  // The first month the viewport currently overlaps (absolute index, drawn or
  // placeholder), tracked on every scroll event (`measureStrip`) — so when the
  // tab is left we can shrink the drawn window to a few months AROUND where the
  // reader was, not blindly.
  const viewMonthRef = useRef(defaultMonth)
  // The visible months (absolute indices) for the phone's rolling target — the
  // window the prefetch keeps a runway ahead of, updated on every scroll event.
  // (until the first landing: the month the grid opens on, the one it is drawn round)
  const liveVisRef = useRef<{ lo: number; hi: number }>({ lo: defaultMonth, hi: defaultMonth })
  // Restart the background fill loop after it has parked (the tab was shown, or a
  // scroll moved the phone's rolling target). Set by the fill effect each render.
  const kickFillRef = useRef<() => void>(() => {})
  /** the month's place in this period, or −1 where the period does not hold it */
  const monthIndexOf = (date: string): number => { const k = date.slice(0, 7); return months.findIndex(m => m.first.slice(0, 7) === k) }
  const drawnMonths = colWin ? months.slice(colWin.lo, colWin.hi + 1) : months
  const drawnDays = useMemo(() => {
    if (!colWin) return period.days
    const from = months[colWin.lo]!.first.slice(0, 7), to = months[colWin.hi]!.first.slice(0, 7)
    return period.days.filter(d => { const k = d.date.slice(0, 7); return k >= from && k <= to })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colWin?.lo, colWin?.hi, period])   // the period, not every store change ([LW-MONTH-MEMO-UNPINNED])
  const drawnDates = useMemo(() => drawnDays.map(d => d.date), [drawnDays])
  // The drawn days SLICED BY MONTH, each slice keeping its identity for as long
  // as the war's days do (the cache lives with `version`, like drawnDays):
  // PersonMonth is memoised on the slice, so a window step re-renders only the
  // month it adds and every other month's cells bail out at the memo.
  const monthDaysCache = useMemo(() => new Map<string, DayInfo[]>(), [period])   // lives with the war's days ([LW-MONTH-MEMO-UNPINNED])
  const drawnMonthDays = useMemo(() => {
    const keys: string[] = []
    for (const d of drawnDays) { const k = d.date.slice(0, 7); if (keys[keys.length - 1] !== k) keys.push(k) }
    return keys.map(k => {
      let s = monthDaysCache.get(k)
      if (!s) { s = period.days.filter(d => d.date.slice(0, 7) === k); monthDaysCache.set(k, s) }
      return s
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawnDays, monthDaysCache])
  // The day-column slots a full-width row spans: the drawn days plus the
  // placeholder cell on each side that exists.
  const dayCols = drawnDates.length + (padL ? 1 : 0) + (padR ? 1 : 0)
  // The LIVE columns for anything that runs off a timer or a listener — the
  // scroll-rest measure, the pre-grow, a resize. Those closures are minted
  // by an earlier render, and the window can change between the event and
  // the callback (the 250 ms pre-grow fires right after the first open; a
  // store change can land mid-scroll): measured against the closure's own,
  // by-then-stale column list, a month that IS drawn reads as absent and
  // the measure silently no-ops. Closed as a hazard while chasing a gate
  // failure that turned out to be the test's own year-wide assumption; kept
  // because the hazard is real. Every measure reads this ref, never its
  // closure.
  const liveRef = useRef({ drawnMonths, drawnDates, people, rowSpans })
  // eslint-disable-next-line react-doctor/no-ref-current-in-render -- written during render on purpose: the Required and counter rows call the grid's re-measure from their own layout effects, which run before this component's, and it must read this render's months and rows, never the last ones
  liveRef.current = { drawnMonths, drawnDates, people, rowSpans }
  const coarsePointer = () => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
  // The war's month structure for the placeholders' width estimate (see
  // `monthPx`): days per month. Constant for the war and needs no layout, so a
  // memo, not a measurement.
  const yearMonths = useMemo(() => {
    const monthDays = months.map(() => 0)
    const idxOf = new Map(months.map((m, i) => [m.first.slice(0, 7), i]))
    for (const d of period.days) { const i = idxOf.get(d.date.slice(0, 7)); if (i != null) monthDays[i]++ }
    return { monthDays }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period.id])
  // WHERE THE GRID WAS ASKED TO STAND (reanchor.ts Landing): the last jump, whether kept, on its way or made. Written by
  // `jumpTo` and `land`; ended by his own move (`nowHis`), a newer jump, or a period that does not hold its day.
  const landingRef = useRef<Landing | null>(null)
  const openedRef = useRef(false)   // it has been asked for a day once: before that, the page's own first ask is still to come
  /* where the grid stood as this redraw began: read after it, the browser may already have brought it in to a shorter year */
  const beganRef = useRef<number | null>(null)
  // eslint-disable-next-line react-doctor/no-ref-current-in-render -- read during render on purpose: it is the last moment before this redraw changes the table, and only the layout effects of the same commit read it (landAgain, and the anchor's)
  beganRef.current = wrapRef.current ? wrapRef.current.scrollLeft : null
  // A window change that moved columns LEFT of the viewport: the anchor
  // correction must run even on a coarse pointer (the fling is already dead —
  // the window only grows left there once the scroll sits at its bound).
  const colShiftRef = useRef(false)

  // Measured live rather than read off the CSS custom properties: the two
  // frozen columns change width at the phone breakpoint, and a hard-coded
  // offset would be wrong on one of the two devices. Shared by the jump and
  // by the in-view readout, which both need to know where the day columns
  // actually begin.
  // ---- header-cell lookups (3 Sep 26) -------------------------------------
  // Every geometry read below wants "the header cell for date X". Searching
  // for it from the grid WRAPPER walked all ~25,000 nodes per lookup, and the
  // mount sequence (strip geometry, the row window, the bid box, the anchor)
  // does thirty-odd of them — measured as the single largest frame of a 10s
  // first open at 4x. The header is its own tbody of ~370 cells, so the same
  // selector scoped there is a hundredth of the walk. Same nodes, same answer.
  const headRef = useRef<HTMLTableSectionElement>(null)
  const headCell = (date: string | undefined): HTMLElement | null =>
    date === undefined ? null : headRef.current?.querySelector<HTMLElement>(`[data-testid="head-${date}"]`) ?? null

  // Where the visible day strip BEGINS: the width of everything painted OVER
  // the day columns and frozen there — the callsign + counter pair.
  //
  // Every caller depends on this being honest — a month jump lands its month
  // just past this edge (`jumpTo`), the anchor correction holds the first
  // column past it across a redraw, and the month-strip readout credits the
  // month the reader is over rather than one hidden underneath.
  const frozenWidth = (wrap: HTMLElement): number => {
    const who = wrap.querySelector<HTMLElement>('.who')?.getBoundingClientRect().width ?? 0
    return who + (wrap.querySelector<HTMLElement>('.bal')?.getBoundingClientRect().width ?? 0)
  }

  // LAND A DAY ON THE FROZEN EDGE — AT it, never under it ([LW-MONTHJUMP-SUBPIXEL], 19 Nov 26). The day columns sit at
  // fractional offsets (a month's measured width carries a fraction), but the browser keeps `scrollLeft` in whole pixels
  // on a desktop and ROUNDS a fractional write: `scrollLeft += 6380.53` landed 1 September 0.47px under the counter
  // column. Each later redraw to the left (the desktop's whole-year fill draws a month a beat) moved it again, the anchor
  // below skipped every shift of a pixel or less, and re-captured the drifted place as its new anchor — so the halves
  // added up: 0.47, then 0.86, then 1.13px under, a sliver of the day hidden and the browser test red on GitHub's slower
  // machine, which measured mid-fill. Rounding the scroll DOWN instead puts the day 0–1px clear of the edge, every time;
  // and a landing that stands is made again the same way after every redraw (landAgain), so nothing accumulates.
  // A no-op when already there (no write, so no scroll event and no loop). The 0.01 absorbs float noise in the sum.
  //   ON THE SCREEN'S OWN DOTS (fix read 4's claim 5, 19 Nov 26): "whole pixels" is 100%'s case — at his PC's 125% the
  // scroll moves in 0.8px dots and rounds a write to the nearest one, so the whole-pixel floor still left the day 0.275px
  // under; landingScroll floors in dots (reanchor.ts). Where the write came back is kept (the landing's `at`), so the scroll it
  // raises is known for the grid's own, never the person's (onWrapScroll).
  const landOnEdge = (wrap: HTMLElement, cell: HTMLElement): number => {
    const dpr = window.devicePixelRatio || 1
    const want = landingScroll(wrap.scrollLeft + cell.getBoundingClientRect().left - wrap.getBoundingClientRect().left - frozenWidth(wrap), dpr)
    if (Math.round(want * dpr) !== Math.round(wrap.scrollLeft * dpr)) wrap.scrollLeft = want
    return wrap.scrollLeft
  }
  /* how far the grid can scroll now (leftTheLanding asks it only when the place differs): 0 where the period fits whole, null where the grid is hidden or
     not laid out, which has no end */
  const scrollEnd = (): number | null => { const w = wrapRef.current, wide = w?.clientWidth; return w && wide ? w.scrollWidth - wide : null }
  /* does the grid still stand where a landing of its own put it, not his since? `sl` — where it stands */
  const standsAt = (sl: number): boolean => {
    const l = landingRef.current
    return l?.how === 'here' && !l.his && !leftTheLanding(sl, l.at, scrollEnd)
  }
  /* THE GRID IS HIS FROM HERE: his own move ends a landing, and no redraw puts its day back. (One still kept or on its way is
     not his to move yet.) */
  const landingOver = () => { if (landingRef.current?.how === 'here') landingRef.current.his = true }
  /* HIS OWN PLACE (his D4792, 29 Dec 26: a fold or the Manning rows leave the days exactly where he put them; reanchor.ts HisPlace): the one note of it,
     taken by `notePlace` before the first fold, put back by `keepHis`. His next move ends it, and what is owed of it, as it ends a landing */
  const hisRef = useRef<HisPlace | null>(null)
  const nowHis = () => { landingOver(); hisRef.current = null }
  /* a finger is on the screen, or what it set moving has not come to rest: a landing that stands is let be (landAgain) */
  const heldRef = useRef(false)
  /* …and a redraw meanwhile has moved the days: that landing is owed */
  const owedRef = useRef(false)

  /* the man's row an Undo or a Redo asked for while the grid was hidden (D672 — `revealRow` below), taken with the landing */
  const hiddenRowRef = useRef<string | null>(null)
  /* EVERY JUMP OF THE GRID'S OWN: the ask is noted, and the landing made at once if it can be. The newest ask is the only one
     (29 Dec 26: a period's landing kept while Approvals was up came down over a February request's dates, in December).
     `press` — a month button. ITS MONTH STAYS LIT while the grid stands where the press left it (his D1477, 28 Oct 26 — "the
     month icon lit up is wrong in blue"), at the year's end too, where it cannot reach the names; so does the month of an
     Undo's day, which can stand beside more of the next one. Any other day jumped to is the readout's to light
     (monthview.ts). */
  const jumpTo = (date: string, press = false) => {
    /* any jump ends a row, and another day's cell, still being looked for (cellring.ts): the newer ask wins */
    stopRowLook(); stopRingLook(press ? null : date)
    const mi = monthIndexOf(date)
    if (mi < 0) return   // a day this period does not hold: the asker puts its period on screen first
    hiddenRowRef.current = null
    openedRef.current = true
    hisRef.current = null   // a day asked for is the newer place
    landingRef.current = { date, lit: press || (focusSoft && focusDate === date) ? mi : null, how: 'kept', at: null, his: false }
    /* The drawing is told where the view is ABOUT to be: a beat that ran first would find the months just drawn "nowhere near
       the view" and throw them away; and a hidden grid draws round the day he will come back to, not on toward the month he
       left (on Safari's engine a period picked on Approvals held the page for half a minute). */
    liveVisRef.current = { lo: mi, hi: mi }
    viewMonthRef.current = mi
    land()
  }
  /* THE ONE PLACE THAT PUTS THE GRID ON A DAY: the landing made, or made again (landAgain). Everything that goes by where the
     grid stands is read right after its scroll, never left to the scroll's event ([LW-APPROVALS-PHONE-FLAKE], 28 Dec 26). */
  const land = () => {
    const l = landingRef.current, wrap = wrapRef.current
    /* ASKED WHILE THE GRID IS HIDDEN ([LW-APPR-PERIOD-LANDING], 28 Oct 26): every box measures 0, so it stays kept, and is made
       the moment the grid shows ("SHOWN AGAIN" below) */
    if (!l || !wrap || wrap.getBoundingClientRect().width === 0) return
    const win = colWinRef.current, mi = monthIndexOf(l.date)
    if (mi >= 0 && win && (mi < win.lo || mi > win.hi)) {
      // Not drawn yet: a window is drawn round it, and the commit that draws it lands it (landAgain).
      l.how = 'coming'
      anchorRef.current = null
      if (l.lit !== null) paintInView(months[l.lit]!.label)
      setColWin(windowAround(months.length, mi))
      return
    }
    const cell = mi < 0 ? null : headCell(l.date)
    if (!cell) { landingRef.current = null; return }
    if (l.how !== 'here') { jumpAtRef.current = Date.now(); heldRef.current = false }   // (his tap asked for it)
    // (measured from where the grid is now, so right wherever it happens to be scrolled)
    l.at = landOnEdge(wrap, cell)
    l.how = 'here'
    /* …and there this redraw is now held to have begun: a second look in the same commit finds the grid on its own write */
    beganRef.current = l.at
    readPlace()
    /* AN ANCHOR TAKEN BEFORE THE JUMP NEVER UNDOES IT (chat 112, 19 Nov 26 — one month-button run in 140 left the grid on
       September after MAR was pressed): the row window notes the first day in view at rest (measureWindow) and its redraw
       commits a task later. The note waiting for that redraw is now the jumped day, taken where the jump left it. */
    if (anchorRef.current) anchorRef.current = anchorNow(wrap)
  }
  /* A LANDING THAT STANDS IS MADE AGAIN WHENEVER THE GRID MEASURES ITS DAYS AGAIN (29 Dec 26), for that is exactly when
     something may have moved them: its rows or months redrawn, a bid that widens a day, a group folded, Manning, Rearrange, a
     zoom, the window's size, a row of figures redrawn by itself. Made again only after a change of rows or months, it stood
     short of the year's end after a fold, and weeks short in a narrower window.
     `began` — where the grid stood as this redraw began; null where the grid itself redrew nothing, and its place is read as it
     is. Moved since by anyone but the grid, it is his. A hidden grid stands nowhere: nothing is judged; nor is anything while a
     finger is down (`heldRef`), and nothing is written under it: the landing is made again when it is given back. */
  const landAgain = (began: number | null) => {
    const l = landingRef.current, wrap = wrapRef.current
    if (!l || !wrap || l.his || l.how === 'kept' || wrap.getBoundingClientRect().width === 0) return
    if (l.how === 'here' && heldRef.current) { owedRef.current = true; return }
    if (l.how === 'here' && !standsAt(began ?? wrap.scrollLeft)) landingOver()
    else land()
  }
  /* HIS PLACE, READ FROM THE OLD GRID AS THE REDRAW THAT FOLDS IT BEGINS (`foldRef`, below), where the grid stands for no landing: "his" is set by a scroll's
     own event, and that of an arrow key may still be on its way. Not read again while the last note stands: that one is where HE put the days */
  const notePlace = () => {
    const wrap = wrapRef.current, sl = beganRef.current, l = landingRef.current
    if (!wrap || sl === null || (l && l.how !== 'here') || standsAt(sl)) return
    if (hisRef.current && !leftTheLanding(sl, hisRef.current.at, scrollEnd)) return
    hisRef.current = null
    const box = wrap.getBoundingClientRect(), heads = headRef.current?.querySelectorAll<HTMLElement>('th[data-d]')
    if (box.width === 0 || !heads) return
    const day = hisDay(heads.length, i => heads[i]!.getBoundingClientRect(), box.left + frozenWidth(wrap), box.right)
    if (!day) return
    /* (the grid stands off its landing already, heard or not: that one is over, also where a finger keeps this redraw from judging it) */
    landingOver()
    hisRef.current = { date: heads[day.i]!.dataset.d!, off: day.off, at: sl }
  }
  /* …AND PUT BACK AFTER EVERY REDRAW THAT MEASURES THE DAYS, whatever brought it, as a landing that stands is made again (`landAgain`, asked first: a day
     the grid was sent to is the newer place). Under a finger, or while anything coasts from it, nothing is written: it is owed, and `giveBack` pays it.
     Answers whether his place holds this redraw: the older note of a day in view (anchorRef) then has nothing left to do. `began`: as for landAgain */
  const keepHis = (began: number | null): boolean => {
    const n = hisRef.current, wrap = wrapRef.current, l = landingRef.current
    if (!n || !wrap) return false
    const box = wrap.getBoundingClientRect(), cell = headCell(n.date)
    if ((l && !l.his) || !cell || box.width === 0 || leftTheLanding(began ?? wrap.scrollLeft, n.at, scrollEnd)) { hisRef.current = null; return false }
    if (heldRef.current) { owedRef.current = true; n.at = wrap.scrollLeft; return true }
    const dpr = window.devicePixelRatio || 1
    const want = hisScroll(wrap.scrollLeft + cell.getBoundingClientRect().left - box.left - frozenWidth(wrap) - n.off, dpr, scrollEnd() ?? 0)
    const moves = Math.round(want * dpr) !== Math.round(wrap.scrollLeft * dpr)
    if (moves) wrap.scrollLeft = want
    /* (read back, so the browser's own rounding is in it: the scroll this raises is known for the grid's own) */
    n.at = beganRef.current = wrap.scrollLeft
    if (moves) readPlace()
    return true
  }
  /* WHAT GOES BY WHERE THE GRID STANDS, read in one place: the lit month, the year, the months in view, and whether the
     phone's copy of the names takes the taps. After every scroll event, after every landing or anchor of the grid's own, and
     when the grid is shown again or the copy is drawn afresh: no scroll event need come with any of those. */
  const readPlace = () => { paintBand(); measureStrip() }
  // The frozen-column overlay sits ON TOP of the real columns. At rest
  // (scrollLeft 0) it must let a tap fall THROUGH to the real cell beneath —
  // that cell still carries the handler, the testid and the focus seat — so
  // it is `pointer-events: none` until the year has actually scrolled the
  // real cell away, at which point the overlay is the only copy left to tap
  // and must catch it. Written straight onto the node's inline style (never
  // React state — a setState here would re-render the whole ~25k-node grid
  // on every scroll, the very cost this overlay exists to remove). It has to
  // be the INLINE style, not a toggled class: React owns `.mx-outer`'s
  // className and would wipe an imperatively-added class on its next render,
  // but it never sets `pointer-events`, so this property is left alone.
  const paintBand = () => { if (bandRef.current) bandRef.current.style.pointerEvents = (wrapRef.current?.scrollLeft ?? 0) > 0 ? 'auto' : 'none' }
  /* the on-screen listener and the pinch are wired once; they reach this render's own through the ref */
  const placeRef = useRef({ land, landAgain, keepHis, measureWindow: () => {}, readPlace })
  useLayoutEffect(() => { placeRef.current = { land, landAgain, keepHis, measureWindow, readPlace } })

  // Which month the grid is showing, so the strip says where you ARE and not
  // only where you can go. Held as state rather than derived during render
  // because it is a fact about scroll position, which no render sees.
  // WHICH MONTH IS SHOWING — held in a ref and painted onto the buttons by
  // hand, NOT in React state (20 Aug 26). It was `useState`, and because this
  // component renders the whole ~25,000-node grid, every month boundary a
  // scroll crossed re-rendered all of it to move one highlight. Measured over
  // five paired 120-frame drags across the year, alternating in one browser
  // session to cancel machine drift: with the setState, 1437ms of main-thread
  // blocking, 18 long tasks, worst frozen frame 120ms; without it, 581ms, 6
  // tasks, 64ms — no overlap between the two sets of five. That re-render is
  // the "stuttery, lags the grid" sideways scroll the owner has now reported
  // three times, and it is why the previous two fixes did not land: the rAF
  // pump added on 19 Aug 26 was being starved by this, not running too slowly.
  //
  // Twelve class toggles cost nothing and touch no React tree, so the readout
  // stays live on every scroll event as it must ("the strip has to say where
  // you ARE while you move"). The ref is still the source of truth the render
  // below reads, so a re-render from any OTHER cause repaints the right
  // button rather than dropping the highlight.
  const inViewRef = useRef<string | null>(null)
  const monthsRef = useRef<HTMLDivElement>(null)
  const paintInView = (v: string | null) => {
    if (v === inViewRef.current) return
    inViewRef.current = v
    const box = monthsRef.current
    if (!box) return
    // `.months` holds month buttons and nothing else — the zoom control is
    // deliberately outside it (see the comment at that markup).
    const kids = box.children
    for (let i = 0; i < kids.length && i < months.length; i++) {
      const el = kids[i] as HTMLElement
      const on = months[i]!.label === v
      el.classList.toggle('on', on)
      if (on) el.setAttribute('aria-current', 'true')
      else el.removeAttribute('aria-current')
    }
  }

  // THE YEAR IN THE CORNER (D1561) is painted the same way and for the same reason: the corner's two copies (the grid's
  // header and the frozen mirror's) take the new words by a text write, never a re-render of the grid. The ref is the
  // source of truth the header row renders, so a re-render from any other cause keeps the right year.
  // EVERY COPY: the grid's own header, and the pinned bar (`.mxfixed`) with its sliding row AND its frozen corner — the
  // one drawn on top while the page is scrolled down, the normal state on a phone (the fresh code read of 2 Nov 26: the
  // frozen corner, outside `mirrorRef`, kept the old year across 1 January). The year is kept with the period it was
  // painted for, so a period changed before the next measure never shows the last one's year.
  const yearRef = useRef({ war: '', y: '' })
  const paintYear = (y: string) => {
    if (y === yearRef.current.y && yearRef.current.war === period.id) return
    yearRef.current = { war: period.id, y }
    for (const box of [wrapRef.current, mirrorRef.current?.closest('.mxfixed') ?? null]) box?.querySelectorAll('.lw-yr').forEach(el => { el.textContent = y })
  }

  // The visible month WINDOW — 'yyyy-mm|yyyy-mm', first and last months with
  // any day column on screen (owner, 19 Aug 26: a posted-out person's row
  // disappears "once I hit the next month"). '' means "no measurement" —
  // jsdom, or not laid out yet — and the row filter shows everyone then,
  // which is also what keeps every unit test honest about the full roster.
  // The state is only WRITTEN when the visible ROW SET actually changes
  // (visSigRef below): a drag across the whole year crosses eleven month
  // boundaries, and eleven full repaints of a ~28k-node table is what the
  // scroll-responsiveness gate exists to refuse.
  const [visWindow, setVisWindow] = useState('')
  const visSigRef = useRef<string | null>(null)
  /* THE MONTHS ACTUALLY ON SCREEN, always (the absence-record re-test, W5-F2, 26 Sep 26 — the re-walk found its real
     trigger). The state above is only written when the ROW SET changes, so SEP → JUL — the same people — left it at
     September; a man then posted out from a July date was asked "is he here in September?" and his July row, with
     everything on it, vanished until another month was pressed. The row filter reads THIS note, written at every
     measure without a repaint; the state stays the repaint trigger, so the scroll gate's saving is kept. */
  const visWinRef = useRef('')
  /* THE ROW SET AS DRAWN ([LW-PHONE-AWAY-ROW-MISSING], the night of 21 Oct 26). The signature the measure compares with
     used to be the one it last WROTE — so a roster that changed while the grid was not being measured (a man archived
     and restored on Admin → Users, the page away) left it describing rows nobody drew: on a phone, which measures one
     month, a man added for October, archived, then restored for November read "already drawn" when November was
     pressed — the same ids as October's last measure — and his row stayed missing until another month was pressed.
     Recorded after EVERY render from the rows that render drew, so the measure always compares with the screen; and the
     write below always repaints (a counter beside the months), since the months alone can repeat a value the state
     already holds while the rows drawn under it are another month's. */
  const visSeqRef = useRef(0)
  // Where a named day column sat the instant the row set changed, so the
  // repaint can put it back. Removing (or restoring) a row lets the table's
  // auto layout re-narrow every column that row's chips had widened — all of
  // them UPSTREAM of the view — which otherwise yanks the grid sideways under
  // the reader and lands a month jump short (measured 165px off at SEP, from
  // the demo's one posted-out man leaving the roster).
  const anchorRef = useRef<ReturnType<typeof anchorNow>>(null)
  // When the last scrollLeft move was a programmatic month/day JUMP, not a
  // finger flick. The anchor correction below is skipped on touch to protect a
  // fling's momentum, but a jump has no fling to protect and MUST re-centre or
  // it lands the wrong column at the frozen edge once posted-out rows hide. A
  // timestamp, not a boolean, so it auto-expires: a jump fires one or two
  // reflows within a fraction of a second, and a later flick can never be
  // mistaken for the jump once the window has passed.
  const jumpAtRef = useRef(0)
  // WHAT ENDS A LANDING: ONLY HIS OWN MOVE OF THE GRID, NEVER ANY PRESS (fix read 4's claim 5, 19 Nov 26: a click on a day cell,
  // or Escape, while the desktop's fill still ran ended it, and the jumped day slid under the frozen columns half a pixel a
  // beat — [LW-MONTHJUMP-SUBPIXEL]). A scroll that leaves where the grid's own last write put it is his (onWrapScroll: wheels,
  // the scroll bars, arrow keys, Tab bringing a cell into view, a drag at the edge all arrive there). Before that event can
  // come: a sideways wheel over the grid, a press on its own scroll bar, and a finger that goes sideways.
  //   A FINGER (29 Dec 26). Nothing is written sideways while one is down or while anything coasts from it: FEB pressed and a
  // finger put down a tenth of a second later, the redraw that took a row away wrote the scroll under it, and on his iPhone a
  // write in the coast after a flick stops the coast. So a touch also ends the jump's own time (jumpAtRef), and holds a
  // landing (`heldRef`) until it is known for what it was:
  //   · gone sideways past a tap's own wobble, a second finger, or taken over by the browser (its lift is then never heard):
  //     the grid is his. Judged by the finger, not only the grid's place: a phone starts a scroll before the page hears of it.
  //     (Taken over, it may be the page's own up and down as well, and its scroll is only starting: nothing is written until that has come to rest,
  //     and his place through a fold, `keepHis`, is ended only by a scroll of the grid itself);
  //   · a tap: nothing can coast, and the landing is given back as the finger lifts, before the tap's own click. One owed from
  //     before this finger went down waits as a coast does: he aimed at the days as they stood;
  //   · the page moved up or down: given back once no scroll has been heard for COAST_MS, longer than a coast's own lulls.
  // eslint-disable-next-line react-doctor/effect-needs-cleanup -- every listener is taken off below: the document's by name, those on what a finger touches by `leave`, which the check does not follow (landing.test.tsx counts them)
  useEffect(() => {
    const opts = { capture: true, passive: true } as const
    const WOBBLE = 6, COAST_MS = 400
    /* `heard`: this finger's landing reached the page. One that did not is a second tap the app ate (ui/AskCard.tsx), and its tremble is no move of his */
    let from = { x: 0, y: 0 }, moved = false, heard = false, owed = false, rest: number | undefined
    const giveBack = () => {
      const due = owedRef.current
      heldRef.current = false; owedRef.current = false; placeRef.current.landAgain(null)
      if (due) placeRef.current.keepHis(null)   // (landAgain leaves at once where the grid is his)
    }
    const wait = () => { window.clearTimeout(rest); rest = window.setTimeout(giveBack, COAST_MS) }
    const touch = (e: globalThis.TouchEvent) => {
      window.clearTimeout(rest); rest = undefined
      heldRef.current = true; heard = true; jumpAtRef.current = 0; owed = owedRef.current
      if (e.target) { under.add(e.target); for (const type of TOUCHES) e.target.addEventListener(type, gone, { passive: true }) }
      if (e.touches.length > 1) nowHis()
      from = { x: e.touches[0]?.clientX ?? 0, y: e.touches[0]?.clientY ?? 0 }; moved = false
    }
    const touchMove = (e: globalThis.TouchEvent) => {
      const t = heard ? e.touches[0] : undefined
      if (t && Math.abs(t.clientX - from.x) > WOBBLE) nowHis()
      if (t && Math.abs(t.clientY - from.y) > WOBBLE) moved = true
    }
    const scrolled = () => { if (!heldRef.current) return; moved = true; if (rest !== undefined) wait() }
    const lift = (e: globalThis.TouchEvent) => { if (e.touches.length) return; heard = false; if (moved || owed) wait(); else giveBack() }
    const taken = () => { heard = false; landingOver(); wait() }
    /* what the finger is on may go from under it (a row leaves with its month): its moves and its lift then reach that element alone, never the document. Heard
       there while it is down, and all three taken off together at its end */
    const TOUCHES = ['touchmove', 'touchend', 'touchcancel'] as const, under = new Set<EventTarget>()
    const leave = (el: EventTarget) => { under.delete(el); for (const type of TOUCHES) el.removeEventListener(type, gone) }
    const gone = (ev: Event) => {
      const e = ev as globalThis.TouchEvent, off = e.target instanceof Node && !e.target.isConnected
      if (e.type === 'touchmove') { if (off) touchMove(e); return }
      if (!e.targetTouches?.length && e.currentTarget) leave(e.currentTarget)
      if (off) (e.type === 'touchend' ? lift(e) : taken())
    }
    const wheel = (e: WheelEvent) => {
      const wrap = wrapRef.current, l = landingRef.current, stands = l?.how === 'here' && !l.his
      /* (nothing of the grid's to end: nothing is read under his scroll) */
      if (!stands && !hisRef.current) return
      /* a SIDEWAYS wheel only: a trackpad's downward swipe carries a little sideways noise, scrolls the page and not the
         grid, and must not end the landing (the fresh Opus read's F1) — any real move of the grid still ends it in
         onWrapScroll. And only where the grid can go that way: at the year's end one more turn to the right moves nothing (the walk of 29 Dec 26) */
      const along = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0
      if (!wrap || !along || !(e.target instanceof Node) || !wrap.contains(e.target)) return
      /* (his place is asked of the edges last measured, never of the layout: his wheel goes on turning) */
      const g = stripGeoRef.current, end = stands ? wrap.scrollWidth - wrap.clientWidth : g ? g.spans[g.spans.length - 1]!.right - g.client : 0
      if (along > 0 ? wrap.scrollLeft < end - 1 : wrap.scrollLeft > 0) nowHis()
    }
    const press = (e: PointerEvent) => { if (e.target === wrapRef.current) nowHis() }
    document.addEventListener('touchstart', touch, opts)
    document.addEventListener('touchmove', touchMove, opts)
    document.addEventListener('touchend', lift, opts)
    document.addEventListener('touchcancel', taken, opts)
    document.addEventListener('scroll', scrolled, opts)
    document.addEventListener('wheel', wheel, opts)
    document.addEventListener('pointerdown', press, opts)
    return () => {
      window.clearTimeout(rest)
      for (const el of under) leave(el)
      document.removeEventListener('touchstart', touch, opts)
      document.removeEventListener('touchmove', touchMove, opts)
      document.removeEventListener('touchend', lift, opts)
      document.removeEventListener('touchcancel', taken, opts)
      document.removeEventListener('scroll', scrolled, opts)
      document.removeEventListener('wheel', wheel, opts)
      document.removeEventListener('pointerdown', press, opts)
    }
  }, [])

  // The grid ZOOM (owner, 18 Aug 26 — "a zoom function for mobile leave
  // war"). `zoom` (not transform) so layout, scroll width and the sticky offsets
  // all scale together. View state, kept while the app is open, like the counter
  // choice. A PHONE OPENS ONE STEP OUT (owner, 6 Sep 26 — "can this be the default
  // zoom? Like zoom 1 click out"): 0.8 there, 1 on a desktop (D159), read once at
  // mount from the same 700px query the phone flag uses (no layout yet, so
  // this is the only place the initial value can come from; jsdom has no
  // matchMedia and stays at 1).
  //   PINCHED, NOT STEPPED (owner D1282–D1285, 23 Oct 26 — `[LW-PHONE-PINCH-ZOOM]`): the − / + went once the pinch
  // could carry the frozen date row with the grid (D1276). Two fingers anywhere on the Leave War zoom the grid — never
  // the page, whose zoom is what threw the frozen row off its columns in his recording — and Ctrl+scroll over the grid
  // does on a desktop (D1228); in to 1.4, out until a month fits a phone held upright (lwzoom.ts). The wiring is the
  // effect below `zoomStyle`.
  const [zoom, setZoom] = useState(() =>
    typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 700px)').matches ? 0.8 : 1)
  const zoomRef = useRef(zoom)
  useLayoutEffect(() => { zoomRef.current = zoom })
  // When a pinch last laid its zoom out: the scroll it writes straight after (the day under the fingers brought back
  // under them) is a JUMP, not a fling — see onWrapScroll and the pinch's wiring below.
  const pinchAtRef = useRef(0)
  // The grid tables' zoom, plus `--lwz` (6 Sep 26) so a control that must keep
  // a REAL tap size at any zoom can divide it back out (the counter picker's
  // `min-height: calc(40px / var(--lwz))`, matrix.css): a phone opens at 0.8
  // and the picker fell to 32px tall, under the 36px floor the owner's own
  // complaint set. On the TABLE, not an ancestor, and it changes only when the
  // zoom steps — a restyle the zoom itself already costs, never per frame.
  const zoomStyle = zoom !== 1 ? ({ zoom, '--lwz': zoom } as import('react').CSSProperties) : undefined
  /* ZOOMED OUT, EVERY CODE AT ONE SCALE (his D1726, 6 Nov 26): below zoom 1 a whole day's two letters are set at 8.9px,
     under the 9px the iPhone's browser never shrinks a letter below — so LL and OL shrink with the grid like every other
     code instead of standing big (matrix.css `table.mx.lw-small`). A class on the tables, changed only when the zoom crosses 1. */
  const smallCls = zoom < 1 ? ' lw-small' : ''

  /* PINCH TO ZOOM THE GRID (owner D1282, D1283, D1284, 23 Oct 26 — `[LW-PHONE-PINCH-ZOOM]`), the app's one pinch body
     (ui/pinchzoom.ts — the Scheduler Board's and Quals' too). While the fingers move the grid is stretched as a picture,
     nothing laid out again; at the lift the zoom is written once, through the same `zoom` the old − / + set — the path
     his iPhone showed keeps the frozen date row the grid's size and over its columns (his check, 23 Oct 26) — and the
     scrollers are moved so the day under his fingers stays under them.
       · WHERE IT STARTS: anywhere on the screen while the Leave War is in front (D1282 — the bars above the grid
         included), so the browser's own page zoom never runs here; the stylesheet holds it off on the page too
         (matrix.css `#page-leavewar`). Over a full-page window (the OIL tab, the "Open for bidding" page) the grid
         behind is not zoomed — the OIL tab has its own pinch (OilTracker.tsx) — but the page is still kept from zooming.
       · WHAT STRETCHES WITH IT while the fingers move: the frozen date row (its contents, from its own top, as Quals'
         pinned row), the phone's frozen names copy and the open-dates outline (about the fingers,
         as one picture); the month buttons are held at their size (D1282 — they cancel the grid's zoom at rest too).
       · THE FROZEN ROW'S BROWSER FOLLOW is paused while the fingers move: the stretch widens the grid's scroll range
         while its scroll stands still, which would slide the row's timeline-driven follow off its columns (Quals' lesson).
       · WHAT IT CANCELS: a row held in Rearrange is let go (it moves nothing); a day held to select is let go by the
         selection itself the moment a second finger lands (select.ts — fix A7a), so a pinch never selects or opens a day.
     Ctrl+scroll over the grid zooms it the same way on a desktop, a trackpad's pinch included (D1228). */
  useEffect(() => {
    const outer = mxOuterRef.current
    if (!outer) return
    const fullPage = () => !!document.querySelector('.bidsheet.full, .bidsheet.fullpage')
    const anim = () => outer.querySelector<HTMLElement>('.mxfixed-anim')
    const pinch = wirePinch({
      surface: document.documentElement,
      wheel: outer,
      target: () => wrapRef.current?.querySelector<HTMLElement>(':scope > table.mx') ?? null,
      get: () => zoomRef.current,
      /* never above the zoom it starts at, so a pinch out never zooms in (a phone turned with the grid at its floor) */
      min: () => Math.min(zoomRef.current, lwMonthFitZoom(headRef.current, wrapRef.current, zoomRef.current)),
      max: LW_ZOOM_MAX,
      apply: z => {
        const v = roundZoom(z); zoomRef.current = v
        pinchAtRef.current = jumpAtRef.current = Date.now()   // the lift's scroll is a jump (onWrapScroll)
        nowHis()   // the day under his fingers is the place now
        flushSync(() => setZoom(v))
        /* the zoom's commit read the view before the pinch puts his day back under his fingers, which it does in this same
           event: read again once that is done, before any beat of the drawing can throw his months away (29 Dec 26) */
        queueMicrotask(() => placeRef.current.readPlace())
      },
      canStart: () => isLwOnScreen() && outer.isConnected && !fullPage(),
      blockTwo: () => isLwOnScreen(),
      /* the frozen row's box lets its stretched contents grow DOWN while the fingers move (matrix.css .lw-pinching):
         clipped at its old height, a pinch in cut the date numbers in half until the lift (the walk's picture) */
      onStart: () => {
        dragCleanup.current?.()
        /* the small pop-ups placed on the screen over a cell close, as a press outside them would (the fresh code read,
           F4 — a desktop's Ctrl+scroll presses nothing): the event peek, a chip's quals, and the Required / Available
           rows' boxes (FlyRows, FlyEdit — they hear `lw-zoomstart`) */
        setQualPop(null); dropEvPeek()
        window.dispatchEvent(new Event('lw-zoomstart'))
        const a = anim(); if (a) a.style.animationPlayState = 'paused'
        /* the pinned copy takes the pinch's rule from the pinch's first frame (`pinchShow`, D1870) */
        const fixedRow = outer.querySelector<HTMLElement>('.mxfixed')
        fixedRow?.classList.add('lw-pinching')
        pinchShow(fixedRow, headRef.current)
        outer.classList.add('lw-pinching')
        pinchingRef.current = true
        startMonthLines()
      },
      onStretch: stretchMonthLines,
      onLeft: setLwBeforeZoomY,   // left in the middle of the zoom: the return puts the page back where it stood before it
      /* (called with the stretch already taken off, before the zoom is written: the frozen row is measured at rest; a new
         zoom measures it again through the mirror effect's own `zoom`) */
      onEnd: () => {
        const a = anim(); if (a) a.style.animationPlayState = ''
        const fixedRow = outer.querySelector<HTMLElement>('.mxfixed')
        if (fixedRow) { fixedRow.classList.remove('lw-pinching'); fixedRow.style.visibility = '' }
        outer.classList.remove('lw-pinching')
        pinchingRef.current = false
        repinRef.current()
        holdShown(fixedRow)
        /* the month lines and the open-dates outline, which nothing placed while the fingers were down: once, at rest. A new
           zoom, written straight after this, places them itself (their effect's `zoom`); at the zoom it began at nothing
           would, so what is still owed when this event is done is placed then, before anything is drawn. */
        placeOwedRef.current = true
        queueMicrotask(() => { if (placeOwedRef.current) measureBidBoxRef.current() })
      },
      /* WHILE THE FINGERS ARE DOWN THE PINNED PARTS STAY PINNED (owner D1287, 23 Oct 26 — his iPhone pictures mid-pinch:
         the names column and the corner had stood in from the grid's left edge with days on their left, the date row had
         grown up over the month buttons, and the month buttons' own cell — the names' width — had stood boxed behind
         JAN–MAR while the rest of its row moved away). Only the days stretch about the fingers:
         · the date row's cells follow the rows down the screen but never rise over the month buttons; the corner stays at
           the left edge with them; every other pinned name, counter and group heading keeps its place across (`pin`);
         · the phone's frozen names copy stretches with the rows but from the grid's left edge, and
           is never drawn above the date row's foot (`alsoY`, `floor`); the frozen date row's copy of the corner grows
           from its own corner (`alsoTL`); the frozen date row's days and the open-dates outline stretch sideways about the
           fingers from their own top (`also`), as the date row does;
         · the month buttons keep their size and place (`keep`), and while the fingers are down their row is one band
           (matrix.css `.mx-outer.lw-pinching`), drawn over the date row, which is drawn over the rows. */
      pin: () => {
        const table = wrapRef.current?.querySelector<HTMLElement>(':scope > table.mx')
        if (!table) return []
        const out: { el: HTMLElement; x: boolean; y: boolean | 'up' }[] = []
        /* the date row scrolls with the page at rest, so it follows the rows down — never up over the month buttons */
        for (const th of table.querySelectorAll<HTMLElement>(':scope > tbody.mxhead th')) {
          out.push({ el: th, x: th.classList.contains('who') || th.classList.contains('bal'), y: 'up' })
        }
        /* every pinned one, not only those in sight: a pinch out draws in rows that were off the screen as it began */
        const rows = ':scope > tbody:not(.mxhead):not(.mstripe) > tr'
        for (const el of table.querySelectorAll<HTMLElement>(`${rows} > .who, ${rows} > .bal, ${rows} > td.grphd, ${rows} > td.catsub-in`)) {
          if (getComputedStyle(el).position !== 'sticky') continue   // the phone's roster: its frozen copy is the band
          out.push({ el, x: true, y: false })
        }
        return out
      },
      /* the pinned block's corner: the grid's left edge, and the date row's top */
      pinAt: () => ({
        x: wrapRef.current?.getBoundingClientRect().left ?? 0,
        y: wrapRef.current?.querySelector<HTMLElement>(':scope > table.mx > tbody.mxhead')?.getBoundingClientRect().top ?? 0,
      }),
      /* the frozen date row's days: where the row follows the grid by the browser (`lw-sda`) its days stretch inside the
         row's box, which keeps both edges of the screen; elsewhere the row's box stretches, as before */
      also: () => (outer.classList.contains('lw-sda') ? [] : [...outer.querySelectorAll<HTMLElement>(':scope > .mxfixed > .mxfixed-scroll')]),
      /* the open-dates outline runs from the date row's top: it goes where the date row goes (the fix read, finding 1) —
         and the month lines with it (D3024) */
      alsoTop: () => [...(wrapRef.current?.querySelectorAll<HTMLElement>(':scope > .lw-bidbox, :scope > .lw-monthlines') ?? [])],
      /* part-way down the page the page itself scrolls with the pinch, so no band opens above the date row (D1288) */
      scrollPage: true,
      alsoIn: () => (outer.classList.contains('lw-sda') ? [anim()] : []),
      alsoTL: () => [...outer.querySelectorAll<HTMLElement>(':scope > .mxfixed > .mxfixed-frozen')],
      alsoY: () => [bandRef.current],
      /* the names copy is never drawn above the date row's foot — the foot as the date row is drawn while the fingers move,
         held at its top and grown on a pinch in, carried down on a pinch out ([LW-PINCH-IN-CORNER], the pinch walk of
         30 Oct 26: read once, the line stood at the old foot, and part-way down a pinch in drew the names' rows over the
         lower part of the stretched corner and date row). The pinch works it out from the stretch, never by measuring. */
      floor: () => {
        const r = wrapRef.current?.querySelector<HTMLElement>(':scope > table.mx > tbody.mxhead')?.getBoundingClientRect()
        return r ? { top: r.top, foot: r.bottom } : -Infinity
      },
      keep: () => [mstickRef.current],
      edges: true,
      /* THE SPOT UNDER THE FINGERS IS A DAY AND A ROW (the walk, 23 Oct 26): across, the date column whose heading
         spans the fingers; down, the grid row that does. The element under the fingers would not do — a group's
         heading and the names are pinned to the left, so they never say where the year went, and on a phone the
         fingers often rest on the frozen names' copy, which is not the grid at all. */
      anchor: (x, y) => {
        const table = wrapRef.current?.querySelector<HTMLTableElement>(':scope > table.mx')
        if (!table) return null
        let ax: Element | null = null, ay: Element | null = null
        for (const c of headRef.current?.querySelectorAll<HTMLElement>('[data-testid^="head-"]') ?? []) {
          const q = c.getBoundingClientRect()
          if (x >= q.left && x < q.right) { ax = c; break }
        }
        for (const tr of table.rows) {
          const q = tr.getBoundingClientRect()
          if (y >= q.top && y < q.bottom) { ay = tr; break }
        }
        return { x: ax, y: ay }
      },
    })
    /* THE GRID HIDDEN IN THE MIDDLE OF A ZOOM ([PINCH-PAGE-LEFT], 26 Dec 26 — another page, or Approvals or Balances in its
       place, within the 0.2 seconds a Ctrl+scroll waits, or with two fingers still down): the zoom is dropped there and then,
       as a move is (above, D262). This word comes before the leave's own `resize` (LeaveWarPage.tsx), which measures every
       month — left stretched till the notches' wait ran out, the months were noted 1.27 times too wide and the grid came
       back months away. */
    const unsub = subLwScreen(() => { if (!isLwOnScreen()) pinch.drop() })
    return () => { unsub(); pinch() }
  }, [])

  // The manning counts block (CREW SETS … SXO) collapses on a tap, for EITHER
  // role (owner, 19 Aug 26 — "allow both admin and norm user to hide it when
  // viewing, click to open or close"). A view preference, session-only like the
  // zoom above; forced open while an admin is Rearranging so the row reorder /
  // hide controls stay reachable.
  /* THE MANNING ROWS' FOLD (D1258, widening D1227): on a PHONE they open folded for everyone, admins too, and his choice is
     remembered — per person, on this device (a view convenience, never a record: `lw:manning:<viewer>` in the browser's
     own storage, read and written inside a try, the grid drawing as ruled without it); on a DESKTOP they open as today. A
     bid that turns a row amber or red still opens them (D1227's bubble). */
  const phoneNow = usePhone()
  /* read where it is used — the first draw can come before the person signed in is known, and a key with no person in it
     would be one memory for everyone on the device (the scenario designer's find, 23 Oct 26; D1258 "per person") */
  const manningKey = () => { const v = getState().viewer; return v ? `lw:manning:${v}` : null }
  const [countsOpen, setCountsOpen] = useState(() => {
    if (!phoneNow) return true
    try { const k = manningKey(); return !!k && localStorage.getItem(k) === 'open' } catch { return false }
  })
  /* D1227's BUBBLE (22 Oct 26 — "Only when the input reduces the counter to hit amber or red. The manning bar will appear
     and a bubble will notify the user that this input cause what"; on any phone since D1258). When a bid placed through a
     bid window turns a Manning row amber or red on a day where it was not, the Manning rows open by themselves and a short
     bubble under the Manning button names each row and how far it went; it is gone at his next tap. Read as the
     difference between the grid's verdicts when the window opened and when it closed — the window that placed the bid
     is the gesture, so a change made elsewhere (another device, a setting) never raises it. */
  const sheetUp = !!open || !!sel
  const beforeRef = useRef<BubbleFlags | null>(null)
  /* ALWAYS AT THE FOOT OF THE SCREEN (his D1358, 25 Oct 26 — "why don't just make it always at the foot?"), on a phone and a
     desktop: `show` — "Show ›" is offered only while the Manning rows are out of view (read when it is raised, and again
     as the page scrolls); `lv`: the worst level it names — the bubble wears that colour (his D1344); its words are each
     row's figures (D1360, D1364 — `bubbleParts`) */
  const [bubble, setBubble] = useState<{ lead: string; pairs: { label: string; fig: string; lv: 'amber' | 'red' }[]; text: string; show: boolean; lv: 'amber' | 'red'; lift?: number } | null>(null)
  /* ABOVE A RESTING DAY PANEL ([LW-NIGHT1025-OLDER] (g) — on a phone the day panel rests at the foot, over where the note
     sat): the note is lifted to stand just above the panel's top while one is up, read when raised and as the page scrolls */
  const panelLift = (): number => {
    /* …and ABOVE APPROVALS' SLIM BAR (the walk's B-F3, 27 Oct 26): with it up at the foot the note lay under it, only an
       amber edge showing — on a phone and a desktop alike, the bar standing at the foot of both */
    const s = document.querySelector('[data-testid="appr-slim"]') as HTMLElement | null
    const sr = s ? s.getBoundingClientRect() : null
    const slim = sr && sr.height > 0 && sr.top < window.innerHeight ? Math.max(0, Math.round(window.innerHeight - sr.top)) : 0
    const w = document.querySelector('[data-testid="win-lwday"]') as HTMLElement | null
    if (!w) return slim
    const r = w.getBoundingClientRect()
    /* only a phone's panel, which rests at the foot (12 above it): on a desktop it floats near the top and the note keeps the
       foot (the code read's F5; the narrow read's R1 — read off the panel's bottom, a phone's 12 above the foot lifted nothing) */
    if (!phoneLayout()) return slim
    return Math.max(slim, r.height > 0 && r.top < window.innerHeight ? Math.max(0, Math.round(window.innerHeight - r.top)) : 0)
  }
  const flaggedNow = (): BubbleFlags => {
    /* each row-day at its level — 1 amber, 2 red — so a row that got BETTER (red to amber after a Refuse or a Delete) is
       never reported as turned amber (the scenario designer's find, 23 Oct 26); and its figure, so a row already amber or
       red that a bid takes lower is reported too (D1345) */
    const m = new Map<string, { label: string; lv: number; have?: number }>()
    /* …a row-day still clear too, at level 0 with its figure, so a row a bid turns can say what it stood at (D1364) */
    for (const d of Object.keys(verdicts)) for (const r of verdicts[d]!.results) m.set(`${r.ruleId}|${d}`, { label: r.label, lv: r.verdict === 'red' ? 2 : r.verdict === 'amber' ? 1 : 0, have: r.have })
    /* …and the two Available rows at their amber or red points (D1190, D1202 — the same verdict their cells wear,
       `sync.ts availVerdictAt`), over the days drawn: a bid is placed on a day in view */
    const names = availRowNames()
    /* the plan's answers read a MONTH at a time (`flyMonth`, as the red count does) — not one resolver call per drawn
       date and seat, ~730 on a desktop with the year drawn, on every opening and closing of a bid window (the M2 code
       read's F5) */
    const months = new Map<string, Record<string, DayAnswer>>()
    const answer = (iso: string): DayAnswer | undefined => {
      const k = iso.slice(0, 7)
      let mo = months.get(k)
      if (!mo) { mo = flyMonth(+k.slice(0, 4), +k.slice(5, 7)); months.set(k, mo) }
      return mo[iso]
    }
    for (const d of drawnDates) {
      const a = answer(d)
      let f: ReturnType<typeof dayFacts> | null = null
      for (const seat of ['p', 'w'] as const) {
        const v = availVerdictAt(d, seat, a)   // reads the day's facts itself (kept per day — sync.ts dayFacts)
        f ??= dayFacts(d)
        /* a figure the day does not have (null) is left out — that row-day is then compared by its level alone; a clear
           row-day is kept at level 0 for its figure (D1364) */
        const have = seat === 'p' ? f.availP : f.availW
        if (!v && typeof have !== 'number') continue
        m.set(`avail${seat}|${d}`, { label: names[seat], lv: v === 'red' ? 2 : v ? 1 : 0, ...(typeof have === 'number' ? { have } : {}) })
      }
    }
    return { m, drawn: new Set(drawnDates), seq: actCount() }
  }
  /* the latest render's reading, for the move machine — wired once per move, its callbacks would otherwise read the
     verdicts of the render that wired them */
  const flaggedRef = useRef(flaggedNow)
  useLayoutEffect(() => { flaggedRef.current = flaggedNow })
  /* compare a "before" with the grid as it is now; only a WORSENING raises the bubble (a row to amber or red, or amber
     to red, on a day — or, D1345, a row already amber or red taken lower) — one rule for a bid placed, a filing and a
     bid moved */
  const raiseIfWorse = (before: BubbleFlags) => {
    /* nothing placed since the "before" — a window opened and closed, a counter changed behind it — raises nothing: the
       bubble speaks for a bid, a filing or a move made here (D1227's "the window that placed the bid is the gesture") */
    if (before.seq !== undefined && actCount() <= before.seq) return
    const worst = worsenedRows(before, flaggedNow())
    if (!worst.size) return
    setCountsOpen(true)
    const lv = [...worst.values()].some(w => w.lv === 'red') ? 'red' : 'amber'
    const filed = filedSince(before.seq ?? 0)
    setBubble({ ...bubbleParts(worst, filed), text: bubbleWords(worst, filed), show: !manningInView(), lv, lift: panelLift() })
  }
  /* IS THE MANNING BUTTON IN VIEW? (D1277 — "how does the notification look on a phone if the counters are out of view and
     the user scrolls down"; his "Yes to the bid note as recommended"). Decided once, when the bubble is raised: the
     button's box against the visible screen — the keyboard counted (the visual viewport) — and not under whatever is
     drawn on top of it there (the app's top bar, which stays as the page scrolls). A screen with no layout (the unit
     tests) counts as in view, so nothing changes there. */
  /* A WINDOW DRAWN OVER THE PAGE (the night's walk, F1 — a weekend filing opens the OIL question at once): it does not take
     the Manning button out of view, and a tap inside it is not his next tap on the page — the bubble waits under the
     button for the window to close (`.airpop` the app's pop-ups, `[role="dialog"]` its windows) */
  const overPage = (el: EventTarget | Element | null): boolean =>
    el instanceof Element && !!el.closest('.airpop, [role="dialog"]') && !el.closest('.lwday, .bidsheet.nonmodal')   // the war's own windows that leave the grid working are the page (the narrow read, N2)
  const manningInView = (): boolean => {
    const btn = cardRef.current?.querySelector('[data-testid="counts-toggle"]') as HTMLElement | null
    if (!btn) return false
    const vv = window.visualViewport
    /* the visible screen in the measure the button's box is given in (ui/kbscroll.ts screenBox — his iPhone, the keys up
       and the screen panned, gives every box from the visible top) */
    const sb = vv ? screenBox(vv) : null
    const top = sb ? sb.top : 0, bottom = sb ? sb.bottom : window.innerHeight
    /* on screen and not under anything drawn over it (the app's top bar, the grid's frozen dates) — a box with no layout
       answers null: it decides nothing */
    const seen = (el: HTMLElement): boolean | null => {
      const r = el.getBoundingClientRect()
      if (!r.width && !r.height) return null
      if (r.bottom <= top || r.top >= bottom) return false
      if (typeof document.elementFromPoint !== 'function') return true
      const y = Math.min(Math.max(r.top + r.height / 2, top + 1), bottom - 1)
      /* read at the middle of the part on screen: a Manning row is the whole year wide, its left edge months off the screen
         when the grid stands on December (the re-walk of W1 8 — a point there hit nothing and counted as seen) */
      const x = (Math.max(r.left, 0) + Math.min(r.right, window.innerWidth)) / 2
      const hit = document.elementFromPoint(x, y)
      if (!hit) return el === btn
      return el.contains(hit) || overPage(hit)
    }
    /* THE ROWS, NOT ONLY THE BUTTON (the walk's W1 7, 8 — D1358: "Show › … only while those rows are out of view"): the
       button scrolled off the top while the Manning rows still stood on screen drew Show over rows he could see */
    const rows = cardRef.current?.querySelectorAll<HTMLElement>('tbody.counts tr') ?? []
    for (const row of rows) if (seen(row)) return true
    return seen(btn) ?? true
  }
  /* Show: up to the Manning rows (opened when the bubble was raised), the keyboard on the Manning button, the note gone */
  const showManning = () => {
    setCountsOpen(true)
    const btn = cardRef.current?.querySelector('[data-testid="counts-toggle"]') as HTMLElement | null
    if (btn) {
      const still = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      btn.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
      btn.focus({ preventScroll: true })
    }
    setBubble(null)
    /* a second quick press lands where the note stood — on the grid — and opened that day's window (the night's walk, F2):
       the clicks of the next moment are swallowed, the press that moved him up being the one he meant */
    guardShow()
  }
  /* THE MOMENT AFTER A PRESS THAT TOOK SOMETHING OFF THE GRID (gridguard.ts, the whole guard: what it stops and what it lets through), while the grid
     is drawn */
  useLayoutEffect(watchGrid, [])
  /* A DOUBLE TAP ON A LEAVE BUTTON ([LW-NIGHT1025-OLDER] (d), the night of 25 Oct 26's walker 1, S21.2): a leave pressed
     places it and closes the window, and the finger's second tap a moment later fell through to the grid where the button
     had stood — a man's CAT pop-up, his figures, a day's window. Whenever the one-day window or the drag window closes (a
     leave placed, its ✕, a Delete, a Post out — every press that ends it) the grid is guarded for that moment
     (`doubletap.test.tsx`). */
  /* …AND EIGHT MORE WINDOWS ([LW-DOUBLETAP-OTHER-WINDOWS] — the code read's F1 of the night of 6 Nov 26), the ones whose
     state lives here in `Matrix`: the person window, ⚙ Settings, the event window, the Events list, the Manning sheet, the
     counter form, the OIL tracker and the event box. A finger's second tap on their ✕, Cancel, Save or Delete fell through
     the same way — on a phone onto the day under the button, or onto the pinned dates under a tall window's ✕ (the day
     panel opened). Each is one bit, and a bit that was up and is now down arms the guard — so a window closing while another stays up (the person window does not block
     the grid) is guarded too, and one window handing over to the next (Settings to the counter form) costs nothing. The
     one-day and drag windows stay ONE bit, as they were (the one handing over to the other arms nothing).
     …AND SIX MORE ([LW-DOUBLETAP-MORE-WINDOWS]): the move banners are two bits here (their Confirm and Cancel end the
     move from inside the banner); the windows whose state lives outside `Matrix` — the Required rows' panel, rename form
     and number pad (`FlyRows`), the day-details panel (`DayPanelHost`), the under-manned days list and Open for bidding
     (`StageBar`), New period (`Topbar`) — keep bits of their own and tell the same guard (`gridguard.ts`
     useGuardOnClose). `doubletap-windows.test.tsx`, `doubletap-more.test.tsx`,
     `e2e/doubletap-leavewar.spec.ts`. */
  const winsUp = (open || sel ? 1 : 0) | (who ? 2 : 0) | (settings ? 4 : 0) | (eventEdit ? 8 : 0) | (eventsOpen ? 16 : 0)
    | (manningInfo ? 32 : 0) | (counterEdit !== false ? 64 : 0) | (oilTracker ? 128 : 0) | (evPeek ? 256 : 0)
    | (moveSel ? 512 : 0) | (eventMoveSel ? 1024 : 0)
  useGuardOnClose(winsUp)
  /* THE TWO MOVE BANNERS JOIN NO LIST (no Escape of their own closes them: the move's does), so each says here that it has come: a window just
     opened ignores a finger's tap for half a second (his D4790; ui/opened.ts). Once a move: Confirm coming into a banner that stands is no opening */
  useCame(() => document.querySelector('[data-testid="move-banner"]'), !!moveSel)
  useCame(() => document.querySelector('[data-testid="event-move-banner"]'), !!eventMoveSel)
  useEffect(() => {
    if (sheetUp) { if (!beforeRef.current) beforeRef.current = flaggedNow(); return }
    const before = beforeRef.current
    beforeRef.current = null
    if (before) raiseIfWorse(before)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetUp])
  /* A MOVED BID RAISES IT TOO (D1274, 23 Oct 26 — "Q2 yes"): the grid's move — the window's Move or a picked block's, then
     a tap or a Confirm on a day — lands in one place (`commitMove`), which takes the "before" just ahead of the move and
     leaves it here; the render that follows the landing compares, as a closed bid window does. A move refused, or onto
     its own day, leaves nothing. */
  const moveBeforeRef = useRef<BubbleFlags | null>(null)
  useEffect(() => {
    const before = moveBeforeRef.current
    if (!before) return
    moveBeforeRef.current = null
    raiseIfWorse(before)
  })
  /* gone at his next tap, anywhere — wired again only when its words change (a note that only moves keeps its listeners) */
  const bubbleText = bubble ? bubble.text : null
  useEffect(() => {
    if (bubbleText === null) return
    /* a press on the foot note's own Show is not "a tap elsewhere" (D1277) — Show's click does its work and ends it */
    const inNote = (e: Event) => e.target instanceof Element && !!e.target.closest('[data-testid="manning-bubble"]')
    /* A TAP, NOT A PRESS (the walk's W1 8): the note went at a finger's first touch, so a scroll — the way to the Manning
       rows on a phone — took it down before Show could follow the rows. A tap is a press lifted within a few pixels of
       where it went down; a press the browser takes for a scroll (it sends no lift, only a cancel) or one that moves is not his next tap */
    let start: { x: number; y: number } | null = null
    const onDown = (e: Event) => { const p = e as PointerEvent; start = inNote(e) || overPage(e.target) ? null : { x: p.clientX ?? 0, y: p.clientY ?? 0 } }
    const onUp = (e: Event) => {
      const s = start, p = e as PointerEvent
      start = null
      if (!s || inNote(e) || overPage(e.target)) return
      if (Math.hypot((p.clientX ?? 0) - s.x, (p.clientY ?? 0) - s.y) > 10) return
      setBubble(null)
    }
    /* …or his next key, so a keyboard user is not left with it (walker 3, scenario 60) — but Tab (and Shift with it), the
       way to Show, and a key pressed on Show itself leave it up */
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Tab' || e.key === 'Shift' || inNote(e) || overPage(e.target)) return; setBubble(null) }
    const t = window.setTimeout(() => {
      document.addEventListener('pointerdown', onDown); document.addEventListener('pointerup', onUp)
      document.addEventListener('keydown', onKey)
    }, 0)
    /* Show › follows the Manning rows in and out of view while it stands (D1358 — "only while those rows are out of view"):
       read again on a scroll, once a frame at most, never a repaint of the grid (the bubble is this grid's own state, so
       only its box redraws, and only when the answer changes) */
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = window.requestAnimationFrame(() => { raf = 0; const want = !manningInView(), lift = panelLift(); setBubble(b => (b && (b.show !== want || (b.lift ?? 0) !== lift) ? { ...b, show: want, lift } : b)) })
    }
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    /* …and once the frame after it is raised (the re-walk of W1 7, 8): a bid that turns a row red opens the folded Manning
       rows as it raises the note, so Show was decided before the rows it is about were drawn */
    onScroll()
    return () => {
      window.clearTimeout(t); document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerup', onUp)
      window.removeEventListener('scroll', onScroll, { capture: true }); if (raf) window.cancelAnimationFrame(raf)
    }
  }, [bubbleText])
  /* …and a change of WIDTH across the phone line after the page opened (a desktop window narrowed under 700, a phone
     turned on its side and back — the M2 code read's F6): the fold is decided again by the same rule, folded on a phone
     unless he opened it there, open on a desktop (D1258). Not on the first draw — the state's own start decided that. */
  const seenPhone = useRef(phoneNow)
  useEffect(() => {
    if (seenPhone.current === phoneNow) return
    seenPhone.current = phoneNow
    if (!phoneNow) { setCountsOpen(true); return }
    try { const k = manningKey(); setCountsOpen(!!k && localStorage.getItem(k) === 'open') } catch { setCountsOpen(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneNow])
  const viewerNow = getState().viewer
  const seenViewer = useRef(viewerNow)
  useEffect(() => {
    if (seenViewer.current === viewerNow) return
    seenViewer.current = viewerNow
    if (!phoneNow) return
    try { const k = manningKey(); setCountsOpen(!!k && localStorage.getItem(k) === 'open') } catch { setCountsOpen(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewerNow])
  /* the next state worked out first and remembered outside the setter — an updater React may run twice must not write */
  const toggleManning = async (at: HTMLElement) => {
    const next = !countsOpen
    // Folding unmounts only Required. Other open windows keep their work (D3413).
    const panel = !next && document.querySelector<HTMLElement>('[data-testid="req-panel"]')
    if (panel) {
      const count = warSheetCounts().find(c => warSheetKeyOf(c) === panel)
      if (sheetCountAsks(count) && !await askSheet(panel, at, count)) return
      if (!panel.isConnected || !at.isConnected) return
    }
    setCountsOpen(next)
    const k = manningKey()
    if (phoneNow && k) { try { localStorage.setItem(k, next ? 'open' : 'shut') } catch { /* a view convenience only */ } }
  }

  /* WHICH CATEGORY GROUPS ARE FOLDED AWAY (owner, 28 Aug 26 — "allow me to
     minimise categories on leave war"). Same doctrine as the manning collapse
     above: a VIEW preference, session-only and open to EITHER role — it hides
     nothing anyone is entitled to see, it just gets a group's rows out of the
     way while reading another. Nothing is folded by default, so the grid opens
     exactly as it always did. The fold is applied in `rosterSequence` (below),
     the one place both the real grid and the frozen overlay read. */
  const [folded, setFolded] = useState<Set<string>>(() => new Set())
  // A fold, leaving the grid or even a quiet change of focus ends the old ask before another frame can move the page.
  useLayoutEffect(() => () => {
    stopRowLook()
    hiddenRowRef.current = null
  }, [folded, focusSeq, focusDate])
  // Both foot panels can need extra room for a landing at the end of the grid.
  useEffect(() => subscribeDayPanel(() => {
    releaseCellRoom()
  }), [])
  const toggleFold = (g: string) => setFolded(prev => {
    const next = new Set(prev)
    next.has(g) ? next.delete(g) : next.add(g)
    return next
  })
  /* A GROUP FOLDED OR OPENED, THE MANNING ROWS DRAWN OR NOT: his place is read from the grid as it still stands (his D4792, `notePlace`). Asked of the change
     itself, against what the last commit drew, never of a press: the heading, the Manning button, "Show ›", a bid that opens the rows by itself and a
     preference put back all come here, and a press that was refused brings nothing */
  const manningDrawn = countsOpen || (arranging && role === 'admin')
  const foldRef = useRef({ folded, manningDrawn })
  // eslint-disable-next-line react-doctor/no-ref-current-in-render -- read during render on purpose: it is the last moment before this redraw changes the table (beganRef, above)
  if (foldRef.current.folded !== folded || foldRef.current.manningDrawn !== manningDrawn) notePlace()
  useLayoutEffect(() => { foldRef.current = { folded, manningDrawn } }, [folded, manningDrawn])

  // WHICH ROWS A MEASURED MONTH WIDTH IS TRUE FOR ([LW-MONTHJUMP-PHONE], 23 Sep
  // 26). A day column is as wide as the widest thing any DRAWN row puts in it
  // (auto table layout), so the same month is narrower once a row that widened
  // it has gone. Measured on the owner's PC: February, measured at the open
  // while a posted-out man's row (ignite) still showed, drew 20px narrower after
  // SEP had hidden him — and a MAR tap on a phone then slid 1 March under the
  // frozen name column, because the fill engine swapped February's placeholder
  // for the real month mid-scroll trusting the old width, with the touch-screen
  // re-anchor skipped. This token changes whenever anything that sets a column's
  // width can have changed — the store's data (bids, events, the roster), the
  // row window, a folded group, the manning rows — and every cached width is
  // stamped with the token it was measured under (`measureStripGeo`). An older
  // stamp is still the best number for the placeholder, so nothing moves when
  // the token changes; it is just no longer EXACT, and `widthExact` keeps the
  // fill engine from swapping it in under a moving scroll: that step waits for
  // rest, where the anchor correction absorbs the difference.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const widthGen = useMemo(() => ({}), [version, visWindow, folded, countsOpen, arranging])
  // The CURRENT token lives in a ref, because some inputs never reach a render:
  // the four Required / Available rows repaint themselves (FlyRows hears its own
  // two stores — a figure there can widen a day column), and until D669 the
  // manning Archive was CountRows' own state. Each replaces the token directly
  // (`onArchiveChange` — the name is the Archive's, kept; CountRows calls it now
  // when a count row goes in or out). A render only overwrites the ref when its
  // own inputs moved, never with a stale memo.
  const widthGenRef = useRef<object>(widthGen)
  const widthGenSeenRef = useRef(widthGen)
  // eslint-disable-next-line react-doctor/no-ref-current-in-render -- written during render on purpose: the Required and counter rows replace this token from their own layout effects (onArchiveChange), which run before this component's, so a write after them would undo theirs
  if (widthGenSeenRef.current !== widthGen) { widthGenSeenRef.current = widthGen; widthGenRef.current = widthGen }
  // What a width change must refresh, published by the effects that own it: the
  // strip/cache/placeholder/bottom-bar geometry, and the frozen header's pinned
  // column widths (Astra LW-102 — both used to wait for a zoom, a resize or a
  // scroll, so a wider chip placed while the header was frozen left its dates
  // off the columns beneath). Called on every token change below.
  const remeasureRef = useRef<() => void>(() => {})
  const repinRef = useRef<() => void>(() => {})
  /* while two fingers pinch the grid (the pinch's onStart → onEnd): the frozen date row may unpin but is never pinned or
     measured anew; `repinRef` measures it once the fingers lift (the code read of 31 Oct 26, finding 1 — see `pin`) */
  const pinchingRef = useRef(false)
  // ...and the open-bidding outline (Astra LW-103, pre-existing): the Archive's
  // rows sit ABOVE the dates, so opening it pushes the header and roster down,
  // and the outline — placed off the header — kept its old top until the next
  // store change or zoom. Its own effect never hears a change local to the block.
  const measureBidBoxRef = useRef<() => void>(() => {})
  /* a pinch has just ended and they are not yet placed again (the pinch's onEnd) */
  const placeOwedRef = useRef(false)
  const onArchiveChange = useCallback(() => {
    widthGenRef.current = {}
    sizePhRef.current()
    remeasureRef.current()
    repinRef.current()
    measureBidBoxRef.current()
  }, [])

  /* THE CONFIGURED GROUPS (owner, 28 Aug 26 — the admin group editor). With the
     default list these answer exactly as the old `groupOf` / `GROUP_LABEL` did,
     so an untouched squadron is unchanged. Read once per render and shared by
     both the real grid and the frozen overlay, so the two cannot disagree about
     who sits where. */
  const groupDefs = groupsInOrder()
  const groupPriority = groupPriorityIds()
  const homeOf = (p: Person) => assignGroup(p, groupDefs, groupPriority)
  const labelOfGroup = (id: string) =>
    id === OTHER_ID ? OTHER_LABEL : (() => {
      const d = groupDefs.find(x => x.id === id)
      return d ? groupLabel(d, qualCatalog) : id
    })()
  /* The per-group swatch class. Built-in ids give back the same `g-sxo`,
     `g-ip`… classes the stylesheet already paints; a qualification id is
     slugged so a colon or space can never break the class. */
  const groupClass = (id: string) => `g-${id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  /* What the quals popover lists for a person: ONLY the qualifications the
     admin has put on the page as groups (owner, 3 Sep 26 — "only the
     qualifications that were added to display will be shown when i hover"),
     in page order, each in the colour picked for that group; plus SXO in its
     gold whenever the SXO group is on the page (the owner counts SXO among
     their quals). A qualification held but not displayed is not listed, so the
     popover reads as the page's own legend. */
  const shownQuals = (p: Person): { label: string; color: string }[] => {
    const out: { label: string; color: string }[] = []
    // `groupDefs` is this render's one read of the page's groups (above) —
    // asked per row, twice (grid + frozen overlay), so not re-derived here.
    for (const d of groupDefs) {
      if (d.kind === 'qual' && matchesGroup(p, d)) {
        out.push({ label: labelOfGroup(d.id), color: groupColorOf(d.id, groupColors) ?? '#39424D' })
      } else if (d.kind === 'cat' && d.g === 'SXO' && p.sxo) {
        out.push({ label: 'SXO', color: '#E8B23B' })
      }
    }
    return out
  }
  /* Open the quals popover anchored to the chip just interacted with. Placed in
     fixed (screen) coordinates read from the chip's rect, clamped to stay on
     screen and flipped above the chip when it would fall off the bottom —
     `popAt` (popat.ts), shared with the Required / Available rows' boxes
     (FlyRows) so the screen-fixed popups cannot drift. 240 is `.qualpop`'s own max-width. */
  const openQualsAt = (id: string, el: HTMLElement) =>
    setQualPop({ id, ...popAt(el.getBoundingClientRect(), 240, 108) })
  // The chip's quals per person, once per store change (a row prop — a fresh
  // array per render would defeat the row memo, see PersonRow).
  const qualsOf = useMemo(() => {
    const m = new Map<string, QualPill[]>()
    for (const p of people) m.set(p.id, shownQuals(p))
    return m
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version])
  // The row's event-time callbacks, handed over as ONE stable ref so the memo
  // never sees a new function prop; the row reads `.current` at event time,
  // so every handler sees this render's live state (qualPop, the drag).
  const rowApi = useRef<RowApi>(null!)
  useLayoutEffect(() => { rowApi.current = {
    startRowDrag,
    setWhoOpen: openWho,
    /* the tap pins the posting sheet it opens (W3-F5) — read off the day as it stands at the tap */
    setOpen: v => {
      const p = people.find(x => x.id === v.id)
      /* D320: by stint — an earlier stint's day is ordinary; only the gap before the current stint opens its Post in */
      const posting = !p ? undefined : postingSheetFor(p, v.date)
      setOpen(posting ? { ...v, posting } : v)
    },
    chipEnter: openQualsAt,
    chipLeave: () => setQualPop(null),
    chipClick: (p, el) => { if (qualPop?.id === p.id) setQualPop(null); else openQualsAt(p.id, el) },
  } })
  /* The chip: the person's CAT, coloured by CAT (an SXO keeps gold wherever they
     sit). When they hold a displayed qualification it becomes a live control —
     hover (desktop) or tap (phone) to list them; the click is swallowed so it
     never also opens the figures sheet the callsign owns. */
  const namePuck = (p: Person, testid?: string) => (
    /* the name and its chip as the schedule's own puck (D1468–D1471, D1476) — the row's own drawer, NamePuck.tsx */
    <NamePuck
      p={p}
      quals={shownQuals(p)}
      testid={testid}
      onChipEnter={el => openQualsAt(p.id, el)}
      onChipLeave={() => setQualPop(null)}
      onChipClick={el => { if (qualPop?.id === p.id) setQualPop(null); else openQualsAt(p.id, el) }}
    />
  )
  /* THE EVENT BOX'S OWN WAYS TO CLOSE — the quals popover's, below, for the same reasons: it is anchored in screen
     coordinates, so a scroll or a resize strands it; a pointer-down anywhere but the box and the cell it hangs from
     dismisses it, by a listener and never a scrim, so the next tap and the next drag reach the grid untouched. */
  useEffect(() => {
    if (!evPeek) return
    /* a scroll, a resize and Escape close it without a press: `dropEvPeek` (at the box's state, above) — the guard is not
       armed by an older tap inside the box */
    const close = dropEvPeek
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null
      if (!t || t.closest('.evpeek')) return
      if (t.closest(`[data-testid="${evPeek.tid}"]`)) return   // its own cell: the click that follows toggles it
      setEvPeek(null)
    }
    /* THE FIRST TAB GOES TO THE BOX: it is drawn last on the page, so Tab went through the whole grid first, whose scroll closed the box before its buttons were reached (the walk of 2 Jan 27).
       Once, and only where the button takes the keys: a box left behind on a page off the screen takes none */
    let gone = false
    const onTab = (e: KeyboardEvent) => {
      if (gone || e.key !== 'Tab' || e.shiftKey || document.activeElement?.closest('[role="dialog"]')) return
      const first = document.querySelector<HTMLElement>('.evpeek button')
      first?.focus({ preventScroll: true })
      if (first && document.activeElement === first) { gone = true; e.preventDefault() }
    }
    const offEsc = lwEscCloses(() => document.querySelector<HTMLElement>('.evpeek'), dropEvPeek)
    document.addEventListener('keydown', onTab)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    document.addEventListener('pointerdown', onDown, true)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('keydown', onTab)
      offEsc()
    }
  }, [evPeek, dropEvPeek])
  /* …and it never outlives what it was opened for: a sheet opening over the grid, either move mode starting. */
  // eslint-disable-next-line react-doctor/no-effect-chain -- a sheet or a move is started from many handlers and the drag machine; this one effect is the one place that closes the event box after any of them, and the grid's effect timing is kept as measured (performance.md §E)
  useEffect(() => { if (eventEdit || moveSel || eventMoveSel) setEvPeek(null) }, [eventEdit, moveSel, eventMoveSel])

  /* While the popover is up: it is anchored in screen coordinates, so any scroll
     or resize leaves it stranded — close it. And a pointer-down anywhere that is
     not a chip or the popover itself dismisses it (the phone's tap-away, and the
     desktop's click-elsewhere) — done with a listener rather than a full-screen
     scrim, which would sit over the chip and swallow the very click that opens
     it, and block the grid while open. */
  useEffect(() => {
    if (!qualPop) return
    const close = () => setQualPop(null)
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null
      if (t && !t.closest('.qualpop') && !t.closest('.lw-chip')) setQualPop(null)
    }
    const offEsc = lwEscCloses(() => document.querySelector<HTMLElement>('.qualpop'), close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    document.addEventListener('pointerdown', onDown, true)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      document.removeEventListener('pointerdown', onDown, true)
      offEsc()
    }
  }, [qualPop])

  // The month strip's buttons are ABSOLUTELY positioned (they must not widen
  // the frozen columns — see matrix.css), so the sticky cell they sit in has to
  // RESERVE their height by hand. That height was a hardcoded 72px (two wrapped
  // rows), but a phone wraps them to three and a higher zoom to more, so the
  // last months (NOV/DEC) spilled out of the cell and collided with the bracket
  // bar below (owner, 19 Aug 26). Measure the strip's real height and reserve
  // exactly that instead — dividing the table's CSS `zoom` back out, since the
  // cell lives inside it, so the value we set is layout px not doubled by zoom.
  const mstrowRef = useRef<HTMLDivElement>(null)
  const mstickRef = useRef<HTMLTableCellElement>(null)
  const [stripH, setStripH] = useState<number | null>(null)

  // ---- the frozen header on a phone (owner, 18 Aug 26: "when the callsign
  // row almost reaches outside the phone view, it will freeze at the top") --
  //
  // The page's one-vertical-scroll rule (10 Aug 26, the .mx-wrap comment in
  // matrix.css) stands: the wrapper still scrolls horizontally only and the
  // page still carries the vertical axis, so CSS sticky cannot pin the header
  // — its scrollport never moves vertically. Instead a fixed MIRROR of the
  // bracket + header rows appears once the real rows pass under the top bar,
  // and disappears the moment they come back. The mirror is its own tiny
  // horizontal scroller kept in lockstep with the grid's, which is what lets
  // the same `.who`/`.bal` sticky-left CSS freeze its lead columns for free.
  // Its column widths are MEASURED off the live header (the events row is
  // what widens a column, and only layout knows by how much) and pinned via
  // a fixed-layout colgroup. On DESKTOP too now (owner, 27 Aug 26 — "freeze top
  // panel for leave war on desktop … when I scroll down the top bar that has the
  // dates goes out of view, the top bar will freeze just like how the mobile
  // does it"): the app top bar stays pinned at the top (sticky, z-index 60), so
  // the mirror freezes just below it (its lower edge) the moment the real header
  // would slide under, at every width. No width gate any more.
  const mirrorRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState<{ top: number; left: number; width: number; cols: number[] } | null>(null)
  // Can this browser drive the frozen bar's horizontal follow on the COMPOSITOR
  // via a CSS scroll-driven animation (owner, 28 Aug 26 — "the top bar not
  // catching up to the horizontal scroll … glue it, keep the feel")? When yes,
  // the bar's day columns are TRANSLATED by the grid's own scroll timeline, so
  // they stay locked to the grid during a fling instead of the main-thread JS
  // follow lagging a frame or two behind (which is what he saw). When no (older
  // browsers, and jsdom — where CSS.supports is absent/false), we fall back to
  // the JS mirror below, unchanged. Detected once: support does not change mid
  // session. `scroll-timeline` + `timeline-scope` together are the two features
  // the approach needs (a named timeline on the scroller, hoisted into scope for
  // the fixed bar, which is not a descendant of the scroller).
  const [sdaActive] = useState(() => {
    try {
      return typeof CSS !== 'undefined' && typeof CSS.supports === 'function' &&
        CSS.supports('scroll-timeline: --x x') && CSS.supports('timeline-scope: --x')
    } catch { return false }
  })
  /* THE PINNED DATES ROW THE BROWSER SHOWS ITSELF (his D1870, 8 Nov 26 — [LW-PIN-LAST-FRAME]; measured first, D1850): the
     pinned copy is always mounted and the BROWSER shows it, by an opacity animation on the page's own scroll that turns
     it on at the scroll where the real row meets the top bar (`--lwy-s`, matrix.css `lwy-show`) — so it shows in the very
     frame the browser moves the page, before this code hears of the scroll (the one painted frame D1789's build could
     not reach: 40 of 40 runs blinked before, 0 of 40 after). Taps, the shadow and `inert` follow the `up` class, set by
     the scroll listener a frame late, which nobody can see. Off where the browser cannot run it: the old way, unchanged. */
  const [pinSda] = useState(() => {
    try {
      return sdaActive && CSS.supports('animation-timeline: scroll(root block)') && CSS.supports('animation-range: 0px 1px')
    } catch { return false }
  })

  // ---- the desktop horizontal scrollbar, pinned to the foot of the SCREEN
  // (owner, 22 Aug 26: "on desktop the horizontal scroll is not tagged to the
  // screen. I need to scroll all the way down to scroll") ---------------------
  //
  // `.mx-wrap` scrolls sideways with NO height cap (the one-vertical-scroll
  // rule at the top of matrix.css), so its own horizontal scrollbar rides the
  // FOOT of a year-tall grid — unreachable until the whole page is scrolled
  // down. This is a proxy for it (the Raptor `hsSet`/`hsSync` idiom): a fixed
  // slim strip at the bottom of the viewport, as wide as the grid, whose inner
  // spacer is as wide as the grid's CONTENT so the browser sizes its thumb for
  // free. It drives `.mx-wrap.scrollLeft` and is driven back by it, both writes
  // compare-guarded so the pair settles instead of ping-ponging. Shown only
  // while the grid's own scrollbar is BELOW the fold, so the two never stack.
  // Desktop only — a phone finger-scrolls the grid and carries its own frozen
  // header; and never in jsdom, which has no layout to measure.
  const hbarRef = useRef<HTMLDivElement>(null)
  const [hbar, setHbar] = useState<{ left: number; width: number; scrollW: number } | null>(null)
  // ---- THE YEAR-WIDE SCROLLBAR (owner, 4 Sep 26 — "the scroll bar at the
  // bottom keeps adjusting … make it linear … halfway I'm already at the edge")
  // The Phase-2 column window draws only ~2–4 months, so this proxy bar's spacer
  // — sized to the DRAWN content — spanned only those months: the thumb filled
  // most of the bar, "halfway" was the edge, and it RESIZED every time the
  // window grew. The bar became a YEAR-wide SCRUBBER over an ESTIMATED year
  // width, jumping the grid to the dragged-to day on release. Since the
  // PLACEHOLDERS (5 Sep 26) the grid's own scroller is year-wide, so the bar is
  // a plain proxy again — its spacer is the grid's scrollWidth and a drag SLIDES
  // the grid, the fill drawing the months under the view as it goes. Desktop
  // only (a phone finger-scrolls the grid and shows no proxy bar).
  const hbarUserTsRef = useRef(0)              // last time the bar itself was dragged
  const hbarWantRef = useRef<number | null>(null) // the follow-write we expect back as an echo
  // The measured average day-column width + the frozen-column width, cached by
  // war+zoom — the ESTIMATE a placeholder uses for a month never yet drawn (see
  // `applyPlaceholders`). Only a new war or a zoom step re-measures. Taken from
  // whatever is drawn at first measure; two months is plenty representative.
  // `zoom` is the zoom `avg` was measured at: `avg` is in screen px, so it is divided by THAT zoom, never the one on
  // screen now ([LW-PHONE-PINCH-ZOOM], the walk of 23 Oct 26 — see `monthPx`).
  const avgDayWRef = useRef<{ key: string; avg: number; frozen: number; zoom: number } | null>(null)

  useEffect(() => {
    /* WHERE THE BROWSER SHOWS IT (D1870) THE COPY IS KEPT ACROSS A ZOOM OR A REDRAW and measured afresh (the setup's
       `pin(true)` below — the fresh Opus code read of 8 Nov 26, finding 1 and question 1): taken off the page here, a
       desktop zoom made part-way down left one to three frames with no pinned row while the real row stood under the bar,
       and its showing step had to be made afresh. The old way still lets it go and pins it again. */
    if (!pinSda) setStuck(null)
    // jsdom has no layout — the mirror is a browser-only creature, and a
    // 0-height header (jsdom, or not yet laid out) never activates.
    if (typeof window.matchMedia !== 'function') return
    // `force` re-measures the pinned widths even while already stuck. A plain
    // scroll keeps them (cheap, and the widths don't change as you scroll), but a
    // rotate/resize changes EVERY column width — and without a fresh measurement
    // the mirror kept the old orientation's widths until a scroll un-stuck and
    // re-pinned it (owner, 30 Aug 26 — "flip my screen horizontally … the top bar
    // is cut off to what the vertical view was … I need to scroll up then back
    // down to reset the frozen bar").
    const pin = (force: boolean, now = false) => {
      const head = headRef.current
      if (!head) { setStuck(prev => (prev ? null : prev)); return }
      const r = head.getBoundingClientRect()
      if (r.height === 0) return // jsdom, or not laid out yet — never activate
      // The app top bar stays pinned (sticky, both widths), so "the top" is its
      // LOWER edge: the mirror freezes there the instant the real header would
      // slide under it. Both phone and desktop now (owner, 27 Aug 26).
      const topEdge = barFoot()
      /* WHILE THE FINGERS ARE DOWN THE FROZEN DATE ROW STAYS AS IT WAS AT THE PINCH'S START (D1287: the pinned parts stay
         pinned; the code read of 31 Oct 26, finding 1, and the fix rounds 2–3). Since D1288 a pinch out scrolls the page up
         with the pinch and a pinch that turns scrolls it down again: re-pinned mid-gesture the row stood at rest over the
         stretched grid with widths measured off stretched cells (round 2's find); let go until the lift, no date row stood
         under the top bar, the first group straight under it (round 3's). So while pinching nothing is mounted, unmounted
         or measured: a row frozen at the start stays, stretched by the pinch with the grid (`alsoTL`, `alsoIn`, `also`), and
         is only hidden while the grid's own date row — held from rising, so drawn at its place or lower — is in sight below
         the top bar (his D1288 picture: never a second date row), shown again the moment that row would pass under it. A
         row not frozen at the start never needs one: the grid's date row, held from rising, never passes under the top
         bar. The lift settles it once, from rest (`repinRef`, from the pinch's onEnd). */
      if (pinchingRef.current) { pinchShow(mirrorRef.current?.parentElement, headRef.current); return }
      /* THE BROWSER SHOWS IT (his D1870): the copy is measured and mounted wherever the row is, and told where the page's
         scroll turns it on (`placeY`); the browser shows it in the very frame it moves the page past that point */
      if (pinSda) {
        placeY(mirrorRef.current?.parentElement ?? null, r.top, topEdge, force)
        // eslint-disable-next-line react-doctor/no-impure-state-updater -- the same measure as `pinUp` below, only when the copy is not yet mounted or is forced
        setStuck(prev => {
          if (prev && !force) return prev
          if (wrapRef.current?.querySelector<HTMLElement>(':scope > table.mx')?.style.transform) return prev
          const wrap = wrapRef.current
          if (!wrap) return prev
          const wr = wrap.getBoundingClientRect()
          const cells = Array.from(head.querySelectorAll('tr:last-child > th')) as HTMLElement[]
          const cols = cells.map(c => c.getBoundingClientRect().width)
          if (cols.length === 0 || cols.some(w => !w)) return prev
          const next = { top: topEdge, left: wr.left, width: wr.width, cols }
          return prev && sameStuck(prev, next) ? prev : next
        })
        return
      }
      /* IN THE SAME FRAME (his D1789, 8 Nov 26 — [LW-FROZEN-BAR-GAP]): set as React state from this passive scroll listener,
         the change was drawn in a later task, after the browser had painted the scroll — for one or two frames the row stood
         half under the top bar with no pinned copy (or none at all). So when the row FLIPS — pinned or let go — the change is
         committed at once (`flushSync`) and painted with the scroll that caused it; a scroll of a row already pinned or
         already free sets nothing, and an effect's call (`now` false — React will not flush inside one) stays as it was. */
      if (r.top >= topEdge) {
        if (now && mirrorRef.current) flushSync(() => setStuck(null))
        else setStuck(prev => (prev ? null : prev))
        return
      }
      const wasUp = !!mirrorRef.current
      // eslint-disable-next-line react-doctor/no-impure-state-updater -- only reads the layout, and only when the bar is not yet frozen or is forced: read outside, every column would be measured on every scroll while the bar is frozen
      const pinUp = () => setStuck(prev => {
        if (prev && !force) return prev
        /* never a stretched grid measured, whoever asks (a cell's own box under a stretch is k times its width) */
        if (wrapRef.current?.querySelector<HTMLElement>(':scope > table.mx')?.style.transform) return prev
        const wrap = wrapRef.current
        if (!wrap) return prev
        const wr = wrap.getBoundingClientRect()
        const cells = Array.from(head.querySelectorAll('tr:last-child > th')) as HTMLElement[]
        const cols = cells.map(c => c.getBoundingClientRect().width)
        if (cols.length === 0 || cols.some(w => !w)) return prev
        const next = { top: topEdge, left: wr.left, width: wr.width, cols }
        // A forced re-pin that measured the same bar keeps the old object, so
        // re-measuring on every store change costs no re-render of this grid.
        return prev && sameStuck(prev, next) ? prev : next
      })
      if (now && !wasUp) flushSync(pinUp)
      else pinUp()
    }
    repinRef.current = () => pin(true)
    const onScroll = () => pin(false, true)
    // A rotate/resize fires BEFORE iOS has settled the new viewport, so an
    // immediate read would take the OLD geometry — re-measure on the next two
    // frames AND once more after a beat, forcing fresh widths each time.
    let raf = 0
    let t: ReturnType<typeof setTimeout> | undefined
    const remeasure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => requestAnimationFrame(() => pin(true)))
      clearTimeout(t); t = setTimeout(() => pin(true), 300)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', remeasure)
    window.addEventListener('orientationchange', remeasure)
    window.visualViewport?.addEventListener('resize', remeasure)
    /* THE ROW MOVED WITH NO SCROLL (his D1870's loose ends — [LW-PIN-LAST-FRAME]): something above the grid grew or shrank,
       or the top bar did (a failed save's "Not saved" band along its foot, D587, moves the page down under it). The real
       row then stands somewhere else at the same scroll: the copy the browser shows would turn on at the old point, over a
       row still in sight or a beat after the row went under, and stand at the bar's old foot. The page's height and the
       bar's are watched, and a change of either re-pins at once — a fresh turn-on point and the bar's new foot (in the
       old way too, where a pinned copy kept the bar's old foot until it was let go). Only a HEIGHT that changed counts:
       a width alone (a resize, which `remeasure` already takes) does nothing. The first height is read as the watch is
       set up, not at its first report a frame later: set up afresh by a redraw (more months drawn, a group folded), a
       watch whose first report already held a block put in that same frame would never see it as a change. */
    const heights = new Map<Element, number>()
    const hOf = (el: Element) => el.getBoundingClientRect().height
    const moved = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
      let changed = false
      for (const e of entries) {
        const h = hOf(e.target)
        if (heights.get(e.target) !== h) changed = true
        heights.set(e.target, h)
      }
      if (changed) pin(true)
    }) : null
    const bar = document.querySelector('.topbar')
    if (moved) {
      heights.set(document.body, hOf(document.body)); moved.observe(document.body)
      if (bar) { heights.set(bar, hOf(bar)); moved.observe(bar) }
    }
    /* SHOWN AGAIN, WHERE THE BROWSER SHOWS THE COPY (D1870 — the re-walk of 8 Nov 26, the fresh Opus code read's finding 2):
       the grid hidden by another of the Leave War's tabs (Balances, Approvals) or the whole page left for another, then
       shown again scrolled down — the browser makes the copy's showing step afresh, and a step is not applied in the frame
       it is made in, so the first frame stood with the real row under the top bar and no copy. The two switches that hide
       the grid are watched; the moment either changes, before that frame, the copy is measured afresh and held shown.
       Hidden, the copy has no step, so the hold does nothing. */
    const shownAgain = pinSda && typeof MutationObserver === 'function' ? new MutationObserver(() => {
      const box = mirrorRef.current?.parentElement
      if (!box) return
      pin(true)
      holdShown(box)
    }) : null
    const hostEl = wrapRef.current?.closest('.lw-gridhost'), pageEl = wrapRef.current?.closest('.page')
    if (shownAgain && hostEl) shownAgain.observe(hostEl, { attributes: true, attributeFilter: ['hidden'] })
    if (shownAgain && pageEl) shownAgain.observe(pageEl, { attributes: true, attributeFilter: ['class'] })
    /* the setup's own pin takes the ordinary route: React refuses a flush inside an effect (Astra's code read of 8 Nov 26);
       where the browser shows the copy it is kept, so it is forced to measure afresh (above) */
    pin(pinSda)
    return () => {
      repinRef.current = () => {}
      moved?.disconnect()
      shownAgain?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', remeasure)
      window.removeEventListener('orientationchange', remeasure)
      window.visualViewport?.removeEventListener('resize', remeasure)
      cancelAnimationFrame(raf); clearTimeout(t)
    }
    // `zoom` is a dep because it changes every measured width the mirror pins.
    // `visWindow` too (19 Aug 26): a row-set change lets auto layout re-narrow
    // the columns a removed row's chips had widened, and a stuck mirror
    // pinning the OLD widths would sit misaligned over the new ones.
    // `folded` (28 Aug 26) is the same kind of row-set change — minimising a
    // category takes its rows (and their chips) out of the table. The window's
    // EDGES (5 Sep 26): two windows a month apart can hold the same day count,
    // and the pinned widths would be the wrong months'. `arranging` (6 Sep 26):
    // Rearrange widens the frozen name column (`.mx-arranging`), so a stuck
    // mirror pinned at the old width would sit a grip's width off the grid.
  }, [period.id, drawnDates.length, colWin?.lo, colWin?.hi, zoom, visWindow, folded, arranging, pinSda])

  // ...and RE-PIN on any change that can widen a column while the bar is up
  // (Astra LW-102, 23 Sep 26): a wider chip or an event written by anyone, the
  // manning rows, the Archive (via `onArchiveChange`). Measured on the built
  // bundle: a half-day OIL chip ("*OIL") widens a narrow day column by ~10px,
  // and every frozen date to its right then sat that far off its column until
  // a scroll un-stuck the bar. A layout effect, so the fresh widths land in the
  // frame the change paints in; the value check in `pin` makes it free when
  // nothing moved. Pinned by "a column that widens while the dates are frozen
  // re-measures the frozen bar" (e2e/leavewar.spec.ts).
  useLayoutEffect(() => { repinRef.current() }, [widthGen])

  // The mirror starts life at the grid's current horizontal position, and the
  // two scrollers keep each other in lockstep from then on. Assigning an
  // unchanged scrollLeft fires no event, so the pair settles instead of
  // ping-ponging.
  //
  // A LAYOUT effect, so the position is set BEFORE the bar's first frame is
  // painted (owner's video, 23 Sep 26 — "the frozen bar scrolling rapidly
  // horizontally when they scroll the page down"). The bar mounts afresh every
  // time the page scrolls it into view, and as a plain effect this ran AFTER
  // that first paint: for one frame the day columns sat at the START of the
  // year, then jumped to where the grid was — 5,135px on a desktop parked in
  // August, measured on the built bundle, every time the page scrolled down.
  // Pinned by "the frozen bar is in step with the grid the moment it appears"
  // (e2e/leavewar.spec.ts).
  useLayoutEffect(() => {
    /* the freshly mounted (or re-measured) copy learns where the page's scroll turns it on before its first frame (D1870) */
    if (pinSda && stuck && mirrorRef.current && headRef.current) {
      placeY(mirrorRef.current.parentElement, headRef.current.getBoundingClientRect().top, stuck.top)
      holdShown(mirrorRef.current.parentElement)
    }
    if (stuck && mirrorRef.current && wrapRef.current) {
      const w = wrapRef.current
      if (sdaActive) {
        // Scroll-driven path: the track must NOT be scrolled (the inner table is
        // translated instead — a scrollLeft here would double the travel). Just
        // make sure the bar knows the grid's travel before it appears, so its
        // very first painted frame is already in step; a stale or zero
        // --lwx-max would pin the day columns at the left until the next layout.
        // On the bar's own box, not `.mx-outer`: a custom property changing on
        // the grid's ancestor re-styles the whole grid (see applyPlaceholders).
        mirrorRef.current.style.setProperty('--lwx-max', String(Math.max(0, (w.scrollWidth - w.clientWidth) / zoom)))
        // ...AND hold the day columns where the grid is until the browser has
        // STARTED the scroll-linked animation. Knowing the travel was not
        // enough: a freshly created animation is not applied on the frame it is
        // created in (measured on the built bundle — the bar's first frame had
        // no transform at all with `--lwx-max` already set), so the year's first
        // columns still flashed. This inline translate is the same number the
        // animation will produce (its keyframe runs 0 → −travel across the
        // whole scroll range, so at scrollLeft s it sits at −s/zoom); once the
        // animation runs it outranks an inline style anyway, and the hold is
        // dropped then, so it can never go stale on a later scroll. The
        // keyframe's `from` is STATED for this (matrix.css `lwx-follow`): an
        // implicit one would start from this held value and blend with it.
        const anim = mirrorRef.current.querySelector<HTMLElement>('.mxfixed-anim')
        const run = anim?.getAnimations?.()[0]
        if (anim && run) {
          anim.style.transform = `translateX(${-w.scrollLeft / zoom}px)`
          run.ready.then(() => { anim.style.transform = '' }, () => { anim.style.transform = '' })
        }
      } else {
        // JS-mirror fallback: start the mirror at the grid's position.
        mirrorRef.current.scrollLeft = w.scrollLeft
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stuck])

  // The bottom scrollbar starts at the grid's current position the moment it
  // appears, so its thumb is never a frame out of step on show. A LAYOUT effect
  // for the reason the frozen header's is (above): the bar mounts afresh each
  // time the page scrolls it into view, and a plain effect placed the thumb one
  // painted frame late — at the start of the year, then a jump.
  useLayoutEffect(() => { if (hbar) syncHbar() }, [hbar])
  /* ON A PHONE THE TAPPED CELL STAYS IN SIGHT (red-team fix A5, the phone half — M3 5.7): a bid window opening over the
     cell tapped first scrolls the page so the cell sits just above the window's top edge. Only as it opens (Undo leaves
     the grid where it is — D672); a cell already clear of it does not move; the desktop's window blocks nothing (D641).
     The body is `cellinsight.ts`, shared with the posting's opening (BidPicker). */
  useLayoutEffect(() => {
    if (!open || !phone) return
    keepCellAboveSheet(open.id, open.date)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open?.id, open?.date])

  // Show / hide / size the bottom scrollbar on vertical page scroll and on
  // resize. Re-bound on the layout signals that change the grid's scroll width
  // or its box (a zoom step, a row-set reflow, a war swap, the counts block
  // folding, and the phone/desktop switch) so the measured spacer stays right.
  useEffect(() => {
    measureHbar()
    window.addEventListener('scroll', measureHbar, { passive: true })
    window.addEventListener('resize', measureHbar)
    return () => {
      window.removeEventListener('scroll', measureHbar)
      window.removeEventListener('resize', measureHbar)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, zoom, visWindow, period.id, drawnDates.length, countsOpen, folded])
  // The mirror FOLLOWS the grid and never drives it (owner, 20 Aug 26 — the
  // sixth report, and the one that found it: "when the top bar freezes the
  // sideways scroll can only move a bit and halts quickly"). It used to be a
  // two-way sync — the mirror's own `scroll` event wrote its position back onto
  // the grid. On iOS that is fatal to a fling: the grid flings on the
  // compositor, the mirror lags it by a frame, and its scroll handler then
  // writes that STALE position back onto the grid, snapping it back and killing
  // the fling — which is exactly the "moves a bit then halts". So the write-back
  // is gone, and `.mxfixed-scroll` is `overflow-x: hidden` (matrix.css) so the
  // header cannot be dragged out of step with the grid either. `syncMirror`
  // (grid → mirror) is all that remains, and setting the mirror's own scrollLeft
  // never touches the grid.
  const syncMirror = () => {
    // In the scroll-driven path the bar's inner table is TRANSLATED by the grid's
    // scroll timeline (compositor). Writing the track's scrollLeft here too would
    // move it a SECOND time — the day columns would travel double and shoot off
    // the left. The animation owns the follow; there is nothing to sync.
    if (sdaActive) return
    const m = mirrorRef.current, w = wrapRef.current
    if (m && w && m.scrollLeft !== w.scrollLeft) m.scrollLeft = w.scrollLeft
  }

  // The year-wide scrubber FOLLOWS the grid. Since the placeholders (5 Sep 26)
  // the grid's own scroller IS year-wide — the bar's spacer is simply its
  // scrollWidth — so the follow is a straight copy of scrollLeft, no year-space
  // estimate needed. Suppressed for a beat after the bar itself is dragged
  // (`hbarUserTsRef`), so the grid never writes the thumb back out from under
  // the finger. No-op when the bar is not shown (ref is null).
  //
  // ...and ONE catch-up follow when that beat ends ([LW-HBAR-RESYNC], 23 Sep
  // 26). A follow asked for inside the beat used to be dropped, and nothing
  // asked again until the grid next scrolled — so a month button pressed
  // straight after a drag moved the grid to September and left the thumb at
  // January (forced 5 of 5; one run in four on the owner's fast PC). The
  // catch-up re-runs this, so a drag still going when it fires just waits
  // another beat. Pinned by the scrubber test in e2e/leavewar.spec.ts.
  const HBAR_HOLD_MS = 250
  const hbarCatchUpRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const syncHbar = () => {
    const h = hbarRef.current, wrap = wrapRef.current
    if (!h || !wrap) return
    const hold = HBAR_HOLD_MS - (Date.now() - hbarUserTsRef.current)
    if (hold > 0) {
      if (hbarCatchUpRef.current == null) {
        // eslint-disable-next-line react-doctor/effect-needs-cleanup -- the handle is kept in hbarCatchUpRef, cleared by the grid's unmount effect (with the rest timer)
        hbarCatchUpRef.current = setTimeout(() => { hbarCatchUpRef.current = null; syncHbar() }, hold + 10)
      }
      return
    }
    const v = Math.min(Math.max(0, h.scrollWidth - h.clientWidth), Math.max(0, wrap.scrollLeft))
    if (Math.abs(h.scrollLeft - v) <= 1) return
    hbarWantRef.current = v
    h.scrollLeft = v
  }
  // ...and dragging the scrubber SLIDES the grid: the bar's position maps
  // straight onto the grid's real scroll, and the grid's own scroll handler
  // lights the month strip and kicks the fill, which draws the months under the
  // moving view in place (the placeholders make every position real). It used
  // to JUMP on release while months were still filling in, because the scroller
  // only spanned the drawn months; that ration is gone with them.
  const onHbarScroll = () => {
    const h = hbarRef.current, wrap = wrapRef.current
    if (!h || !wrap) return
    // Our own follow-write (syncHbar) echoes back as a scroll event — ignore it.
    if (hbarWantRef.current != null && Math.abs(h.scrollLeft - hbarWantRef.current) <= 1) { hbarWantRef.current = null; return }
    hbarWantRef.current = null
    const hMax = h.scrollWidth - h.clientWidth
    const wMax = wrap.scrollWidth - wrap.clientWidth
    /* …and so is a bar that stands where the grid does, or at its end as the grid is: the browser brings the bar in by itself
       when the year gets shorter. Read as his drag it ended December's landing, and DEC lost its light (29 Dec 26, on a page
       slowed twenty times). His drag leaves the grid behind. */
    if (Math.abs(h.scrollLeft - Math.min(hMax, wrap.scrollLeft)) <= 1 || (h.scrollLeft >= hMax - 1 && wrap.scrollLeft >= wMax - 1)) return
    hbarUserTsRef.current = Date.now()
    nowHis()   // his drag of the grid's own scroll bar
    wrap.scrollLeft = hMax > 0 ? Math.round((h.scrollLeft / hMax) * wMax) : 0
  }
  // Only write state when the bar's presence or dimensions actually change:
  // measureHbar runs on every vertical page scroll, and this component renders
  // a ~25,000-node grid — a setState per wheel-tick is exactly the cost the
  // rest of this file bends over backwards to avoid.
  const applyHbar = (next: { left: number; width: number; scrollW: number } | null) =>
    setHbar(prev => {
      if (!prev && !next) return prev
      if (prev && next && prev.left === next.left && prev.width === next.width && prev.scrollW === next.scrollW) return prev
      return next
    })
  // Decide whether the proxy is wanted, and at what size. Cheap reads only (one
  // rect + scrollWidth). It is NOT wanted when: this is a phone (its own
  // scroll); the grid does not overflow sideways; there is no layout yet (jsdom
  // 0×0); the grid's own scrollbar is already on screen (its bottom is at or
  // above the fold — showing both would stack two bars); or the grid has been
  // scrolled entirely out of view.
  const measureHbar = () => {
    const w = wrapRef.current
    if (!w || phone) { applyHbar(null); return }
    const overflow = w.scrollWidth - w.clientWidth
    const r = w.getBoundingClientRect()
    if (overflow <= 1 || r.width === 0 || r.bottom <= window.innerHeight || r.bottom <= 0 || r.top >= window.innerHeight) {
      applyHbar(null); return
    }
    // The spacer is the grid's own scroll width — year-wide since the
    // placeholders (5 Sep 26), so the thumb is year-proportional and only ever
    // shifts by the few pixels an estimated month gains or loses when drawn.
    applyHbar({ left: r.left, width: r.width, scrollW: w.scrollWidth })
  }

  // The frozen header tracks the grid on a requestAnimationFrame LOOP, not
  // straight off the scroll event (owner, 19 Aug 26 — a sideways scroll felt
  // stuttery and the header lagged the grid, "trying to catch up"). A touch
  // scroll moves `.mx-wrap` on the compositor at full frame rate, but its
  // `scroll` event fires on the main thread COALESCED — often fewer than once
  // a frame during a fling — so copying the mirror's position from the event
  // alone always lands a frame or more behind, which reads as the header
  // chasing the grid. Sampling `wrap.scrollLeft` inside rAF instead writes the
  // match in the same frame the grid paints, so the two move as one. The loop
  // runs ONLY while a scroll is in flight — each scroll event re-arms a short
  // stop timer — so an idle page still idles rather than spinning rAF forever.
  const rafRef = useRef<number | null>(null)
  const pumpStopRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stopPump = () => {
    if (rafRef.current != null) { cancelAnimationFrame(rafRef.current); rafRef.current = null }
    if (pumpStopRef.current) { clearTimeout(pumpStopRef.current); pumpStopRef.current = null }
  }
  const pump = () => {
    syncMirror()
    rafRef.current = requestAnimationFrame(pump)
  }
  const startPump = () => {
    if (rafRef.current == null) rafRef.current = requestAnimationFrame(pump)
    if (pumpStopRef.current) clearTimeout(pumpStopRef.current)
    // Outlive the scroll-rest window the row reflow uses, so the last few
    // settling frames are still tracked before the loop lets go.
    pumpStopRef.current = setTimeout(stopPump, 200)
  }
  // The mirror only exists while stuck; stop the loop the moment it thaws so
  // it never runs with nothing to drive.
  useEffect(() => { if (!stuck) stopPump() }, [stuck])

  /* A TAP ON A DATE'S HEADING OPENS THAT DAY (D1143; M3 6.1): one listener on the heading row — the grid's and the frozen
     copy's — the date read off the heading's `data-d`, never a button in each of 365 headings (performance.md §E). One
     heading takes the keyboard: today's where it is drawn, else the first; Enter opens it, and the panel's ‹ › step on. */
  /* THE DATE IS READ WHERE THE FINGER WENT DOWN (M3's re-walk, F1): a phone's browser aims a tap at the nearest element it
     thinks is pressable — the one heading that takes the keyboard (today's, else the first) — so a tap on 2 Jan's left part,
     or on the corner cell, reached 1 Jan. The press's own point (pointer events are not re-aimed) decides; the click's
     target only where no press was seen (a keyboard's Enter is handled below). */
  const headDown = useRef<{ x: number; y: number; t: number } | null>(null)
  const onHeadDown = (e: React.PointerEvent) => { headDown.current = { x: e.clientX, y: e.clientY, t: e.timeStamp } }
  const onHeadTap = (e: React.MouseEvent) => {
    const d = headDown.current
    headDown.current = null
    let th: HTMLElement | null = null
    if (d && e.timeStamp - d.t < 1500) {
      for (const el of document.elementsFromPoint(d.x, d.y)) { const h = (el as HTMLElement).closest?.('th.day[data-d]') as HTMLElement | null; if (h) { th = h; break } if ((el as HTMLElement).closest?.('th')) break }
      if (!th) return                       // the press was on no date (the corner, a placeholder): nothing opens
    } else th = (e.target as HTMLElement).closest<HTMLElement>('th.day[data-d]')
    if (th) openDayPanel(th.dataset.d!)
  }
  const onHeadKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const th = (e.target as HTMLElement).closest<HTMLElement>('th.day[data-d]')
    if (th) { e.preventDefault(); openDayPanel(th.dataset.d!) }
  }
  const headTab = drawnDays.some(d => d.date === memberToday()) ? memberToday() : drawnDays[0]?.date
  /* THE DAY THAT WEARS THE RING ON THE DATE ROW. It says today, so a day the page chose for itself wears it only while today lies in the period on
     screen, its first and last day counted in: the period, never the year. A day somebody asked for wears it in any period (his D4793; D1177, D1266).
     Where the grid lands, the year in the corner and the months drawn go by the day itself, unringed too */
  const ringedDate = focusOwn && !(period.start <= memberToday() && memberToday() <= period.end) ? null : focusDate
  // The header row, rendered once in the grid and again inside the phone
  // mirror. The mirror copy carries no test ids — two nodes answering one id
  // would break every query that expects the real one.
  const headerRow = (testids: boolean) => (
    <tr onPointerDown={onHeadDown} onClick={onHeadTap} onKeyDown={onHeadKey}>
      {/* CS/Name (owner, 26 Aug 26): the column holds aircrew callsigns AND
          ground-crew names, and the short form fits the phone's 76px frozen
          column; the Quals page's Personnel view says the long form
          (Callsign/Name) where there is room. */}
      {/* THE YEAR OF THE FIRST DATE IN VIEW (owner D1561, 2 Nov 26 — design A of the year designs: "2027" in bright
          white above "CS/Name"). The corner is the one spot that stays in view however the grid is scrolled, and it
          sits at the start of the row of dates his eye is on. It turns at 1 January in a period across two years. Its
          words are written by `paintYear` on scroll, as the month strip's lit button is — never a re-render. */}
      <th className="who"><span className="lw-yr" data-testid={testids ? 'grid-year' : undefined}>{yearRef.current.war === period.id && yearRef.current.y ? yearRef.current.y : yearAt(focusDate || focusDateOf(period, memberToday()))}</span>CS/Name</th>
      {/* The column's heading: LVE, the one figure it shows (D1245). Frozen beside the callsign, so the figure stays on
          screen however far the grid scrolls. */}
      {/* the spoken name on the heading CELL, which a screen reader honours (a plain span's aria-label may be skipped) */}
      <th className="bal" data-testid={testids ? 'counter-head' : undefined} aria-label={`${shown.label} balance`}>
        <span className="cpick">
          <span className="cname" data-testid={testids ? 'counter-name' : undefined}>{shown.title}</span>
        </span>
      </th>
      {padL && <th className="lwph lwph-l" ref={phL} />}
      {drawnDays.map(d => {
        const mon = monthLabel(d.date)
        return (
          <th
            key={d.date}
            data-testid={testids ? `head-${d.date}` : undefined}
            data-d={d.date}
            tabIndex={testids && d.date === headTab ? 0 : undefined}
            className={`day${d.blocked ? ' blocked' : ''}${isWeekend(d.date) ? ' weekend' : ''}${evKind.has(d.date) ? ` ${evKind.get(d.date)}` : ''}${lockedDate(d.date) ? ' locked' : ''}${d.date === ringedDate ? ' focus' : ''}${mon && d.date !== period.start ? ' mstart' : ''}`}
            title={[d.blocked ? d.blockedReason : '', d.events.filter(Boolean).join(' / ')]
              .filter(Boolean)
              .join(' — ')}
          >
            {mon && <span className="mon">{mon}</span>}
            {/* The day of the week, on every column: "which Tuesday" is the
                question somebody bidding actually asks. Owner, 10 Aug 26. */}
            <span className="dow">{dayName(d.date)}</span>
            {d.date.slice(8)}
          </th>
        )
      })}
      {padR && <th className="lwph lwph-r" ref={phR} />}
    </tr>
  )

  // The month spans + the visible view bounds — the thirteen rect reads both
  // the strip readout and the row window are computed from. One rect per month
  // plus the last column, not one per day: thirteen reads on a year rather than
  // 365, which is what makes measuring this on every scroll event affordable.
  const readSpans = () => {
    const wrap = wrapRef.current
    const { drawnMonths, drawnDates } = liveRef.current
    if (!wrap || drawnMonths.length === 0 || drawnDates.length === 0) return null
    const headLeft = (date: string) =>
      headCell(date)?.getBoundingClientRect().left
    const lastHead = headCell(drawnDates[drawnDates.length - 1])
    if (!lastHead) return null
    const edges = drawnMonths.map(m => headLeft(m.first))
    if (edges.some(e => e === undefined)) return null
    const end = lastHead.getBoundingClientRect().right
    const spans = drawnMonths.map((m, i) => ({
      label: m.label,
      left: edges[i]!,
      // A month runs up to where the next one starts; the last runs to the
      // right edge of the final column.
      right: i + 1 < edges.length ? edges[i + 1]! : end,
    }))
    const wr = wrap.getBoundingClientRect()
    // The visible strip starts where the day columns do — the frozen columns
    // sit ON TOP of them, so counting from the wrapper's own left edge would
    // credit whichever month is hidden underneath the callsigns.
    const viewL = wr.left + frozenWidth(wrap)
    const viewR = wr.right
    return { wrap, spans, end, viewL, viewR }
  }

  // ---- the month-strip readout, and why it is CACHED (20 Aug 26) ----------
  //
  // This runs on every scroll event, and until now it called readSpans() each
  // time — 15 `querySelector` searches across a 25,000-node grid plus 16
  // `getBoundingClientRect` reads, every one of which forces a synchronous
  // layout flush. It was described here as "cheap". It was not: measured with
  // the strip readout switched off and back on again over an identical
  // 120-frame drag across the year, it accounted for 82% of ALL main-thread
  // blocking during a scroll — 2932ms of blocking down to 519ms, 27 long
  // tasks down to 5, and the worst single frozen frame 503ms down to 65ms.
  // That is the "stuttery, laggy" sideways scroll the owner reported three
  // times; the rAF pump added on 19 Aug 26 could not fix it, because the
  // pump was being starved by this, not running too slowly.
  //
  // The fix is that NONE of that measuring has to happen while scrolling. A
  // month's edges move only when the COLUMNS change — a different war, a zoom
  // step, a row-set reflow, a resize. Their offsets within the scroller's
  // content are otherwise constant, and scrolling just slides the window over
  // them. So the geometry is measured once per layout change into
  // `stripGeoRef`, in CONTENT space (offsets from the start of the scrollable
  // content, not from the viewport), and a scroll event then only has to read
  // `scrollLeft` and do arithmetic. monthInView is documented as working in
  // "whatever one coordinate space the caller is using", which is what makes
  // content space a drop-in.
  //
  // measureWindow below is deliberately NOT converted: it runs at scroll REST,
  // where its cost is invisible, and its anchor correction works in viewport
  // coordinates that would have to be converted in lockstep with it.
  const stripGeoRef = useRef<{ spans: { label: string; left: number; right: number }[]; frozen: number; client: number } | null>(null)
  /* THE ROWS OF THE MONTHS A PERIOD OPENS ON, DRAWN WITH ITS FIRST REDRAW (29 Dec 26 — the speed of opening). The rows are those
     of the months in view, and those are measured only once the grid is laid out and landed: a period was drawn with the rows
     noted before (everyone, at first; the last period's months, at a pick), landed, measured, and drawn whole a second time,
     all before the first sight of it: a second more on a desktop. The day it opens on is known before (`openDay`), so its
     months are said first (reanchor.ts landingWindow), from the last measured width of a day and of the names, else from a
     plain guess. The measure after the landing has the last word: a wrong guess costs a redraw, never a wrong row.
     Once a period, and only where there is a layout (jsdom has none: every unit suite keeps its full roster).
     `stands` — no measure made since: a grid off screen is not measured over them (measureWindow). */
  const saidRef = useRef({ period: '', stands: false })
  if (saidRef.current.period !== period.id) {
    // eslint-disable-next-line react-doctor/no-ref-current-in-render -- written during render on purpose: once a period, before the rows of its first redraw are picked, as the months drawn for it are set during render above (windowPeriod)
    saidRef.current = { period: period.id, stands: hasLayout() }
    if (saidRef.current.stands) {
      const a = avgDayWRef.current, g = stripGeoRef.current
      const wide = g?.client || document.documentElement.getBoundingClientRect().width
      const day = (a ? a.avg / a.zoom : 25) * zoom
      const names = g?.frozen ?? a?.frozen ?? (wide <= 700 ? 100 : 240)
      // eslint-disable-next-line react-doctor/no-ref-current-in-render -- written during render on purpose: the rows of this very render read it, and it is the note the measure itself writes (measureWindow)
      visWinRef.current = landingWindow(openDay, period.start, period.end, Math.ceil((wide - names) / day))
    }
  }

  const measureStripGeo = () => {
    const wrap = wrapRef.current
    const { drawnMonths, drawnDates } = liveRef.current
    if (!wrap || drawnMonths.length === 0 || drawnDates.length === 0) { stripGeoRef.current = null; return }
    // The scroll-driven frozen bar (sdaActive) translates its day columns from 0
    // to -(--lwx-max)px across the grid's whole scroll range, so --lwx-max must
    // equal the grid's max scrollLeft — divided back out of the mirror table's
    // own zoom, since the transform lands in that table's zoomed local space
    // (mirror render below). It only shifts on a real layout change (resize,
    // zoom, row-window, war), which is exactly when this runs; never per frame.
    // Written on the bar's own box (null until the bar is stuck — the stuck
    // effect seeds it then), never on `.mx-outer`: a custom property changing on
    // the grid's ancestor re-styles the whole grid (see applyPlaceholders).
    if (sdaActive) {
      mirrorRef.current?.style.setProperty('--lwx-max', String(Math.max(0, (wrap.scrollWidth - wrap.clientWidth) / zoom)))
    }
    const wr = wrap.getBoundingClientRect()
    const sl = wrap.scrollLeft
    // viewport px -> content px: constant across any scroll position
    const contentL = (el: HTMLElement) => el.getBoundingClientRect().left - wr.left + sl
    const head = (d: string) => headCell(d)
    const firsts = drawnMonths.map(m => head(m.first))
    const lastHead = head(drawnDates[drawnDates.length - 1]!)
    if (!lastHead || firsts.some(e => !e)) { stripGeoRef.current = null; return }
    const edges = firsts.map(e => contentL(e!))
    const end = lastHead.getBoundingClientRect().right - wr.left + sl
    // jsdom reports every rect 0x0; a zero-width geometry would make every
    // month's overlap 0 and the readout permanently null, so leave the cache
    // empty and let measureStrip no-op exactly as it did before.
    if (end <= edges[0]!) { stripGeoRef.current = null; return }
    const drawn = drawnMonths.map((m, i) => ({
      label: m.label,
      left: edges[i]!,
      right: i + 1 < edges.length ? edges[i + 1]! : end,
    }))
    const frozen = frozenWidth(wrap)
    // The placeholders' day-width estimate rides this same measurement, and
    // the drawn months' real widths go into the cache the placeholders read.
    measureAvgDayW(drawn, frozen)
    const win = colWinRef.current
    const lo = win?.lo ?? 0
    const cache = monthPxCache()
    for (let i = 0; i < drawn.length; i++) {
      cache.px[lo + i] = (drawn[i]!.right - drawn[i]!.left) / zoom
      cache.gen[lo + i] = widthGenRef.current // measured under THESE rows (see widthGen)
    }
    // One span per month of the WAR, drawn or placeholder — the undrawn months
    // laid out at their placeholder widths on either side of the measured ones,
    // so the readout lights the month a placeholder stands for and the fill
    // engine knows which months the view is over before they exist.
    const spans: { label: string; left: number; right: number }[] = []
    let x = drawn[0]!.left
    for (let m = lo - 1; m >= 0; m--) x -= monthPx(m) * zoom
    for (let m = 0; m < lo; m++) { const w = monthPx(m) * zoom; spans.push({ label: months[m]!.label, left: x, right: x + w }); x += w }
    for (const s of drawn) spans.push(s)
    x = end
    for (let m = lo + drawn.length; m < months.length; m++) { const w = monthPx(m) * zoom; spans.push({ label: months[m]!.label, left: x, right: x + w }); x += w }
    stripGeoRef.current = {
      spans,
      frozen,
      // the wrapper's own rect, not clientWidth: every other edge above is
      // measured from a rect, and mixing the two invites an off-by-a-scrollbar
      client: wr.width,
    }
    // Newly cached widths can change a placeholder's width (a month that was
    // an estimate is now measured) — write them through before the next paint.
    applyPlaceholders()
  }

  // Lock in the average day-column width (and the frozen width) the first time
  // the strip geometry is measured for this war+zoom; reused thereafter so a
  // never-drawn month's estimate does not wander as the window grows.
  const measureAvgDayW = (drawn: { left: number; right: number }[], frozen: number) => {
    const n = liveRef.current.drawnDates.length
    if (drawn.length === 0 || n === 0) return
    const key = `${period.id}|${zoom}`
    if (avgDayWRef.current?.key === key) return
    const avg = (drawn[drawn.length - 1]!.right - drawn[0]!.left) / n
    if (avg > 0) avgDayWRef.current = { key, avg, frozen, zoom }
  }
  // The per-month width cache for this war+zoom (a zoom step changes every
  // width; a new war is a new set of months) — started fresh when the key moves.
  const monthPxCache = () => {
    const key = `${period.id}|${zoom}`
    if (monthPxRef.current.key !== key) { monthPxRef.current = { key, px: months.map(() => null), gen: months.map(() => null) }; padErrRef.current = 0 }
    return monthPxRef.current
  }
  // A month's width in LAYOUT px (the table's own space, zoom divided out — the
  // placeholder's `width` is set in that space): measured if it has ever been
  // drawn, else the average day width × its days, else a plain guess for the
  // beat before the first measurement. A width measured under different rows
  // is still used here — it is the best number there is, and changing the
  // placeholder under the reader would move the grid for nothing.
  const monthPx = (m: number): number => {
    const cached = monthPxCache().px[m]
    if (cached != null) return cached
    /* THE ESTIMATE IS IN THE GRID'S OWN PX AT ANY ZOOM ([LW-PHONE-PINCH-ZOOM], the walk of 23 Oct 26). Right after a zoom
       change the average still on hand is the old zoom's (it is re-measured for the new one within the same commit);
       it was divided by the NEW zoom, so every undrawn month's placeholder came out as wrong as the two zooms are
       apart — at 0.8 → 1.4 the months left of the view stood ~2,800 px too narrow, the lit month button then read
       DEC over October, and each old + / − step threw the view back a month or more. A day's width in the grid's own
       px barely moves with the zoom, so the measured one, divided by the zoom it was measured at, is the estimate. */
    const a = avgDayWRef.current
    return (a ? a.avg / a.zoom : 30) * (yearMonths.monthDays[m] ?? 30)
  }
  // Will drawing month `m` in place of its placeholder move nothing? Only when
  // its width was measured under the rows on screen NOW (`widthGen`) — the one
  // case where the placeholder is exactly as wide as the month it stands for.
  const widthExact = (m: number): boolean => {
    const c = monthPxCache()
    return c.px[m] != null && c.gen[m] === widthGenRef.current
  }
  // Size the placeholder cells: the sum of the undrawn months on each side,
  // written as an inline width on every registered placeholder cell (each
  // row's, and the mirror header's copy) — React never sets a style on these
  // cells, so the widths survive its renders, and a cell that mounts later
  // takes the current width through its ref hook (`phL`/`phR` above). Runs in
  // the layout effects below, in the same commit as the window change, so a
  // month swapping between placeholder and drawn never paints at two widths.
  // Skipped when nothing changed: the cells are the only thing touched, but a
  // no-op write still dirties their style.
  const applyPlaceholders = () => {
    const win = colWinRef.current
    let l = 0, r = 0
    if (win) {
      for (let m = 0; m < win.lo; m++) l += monthPx(m)
      for (let m = win.hi + 1; m < months.length; m++) r += monthPx(m)
      // the error a mid-fling left draw handed it (padErrRef); none once the first month is drawn — no placeholder is left
      if (win.lo === 0) padErrRef.current = 0
      l = Math.max(0, l - padErrRef.current)
    }
    const next = { l: `${l.toFixed(2)}px`, r: `${r.toFixed(2)}px` }
    const prev = phWRef.current
    phWRef.current = next
    if (next.l !== prev.l) for (const el of phCellsRef.current.l) setPhWidth(el, next.l)
    if (next.r !== prev.r) for (const el of phCellsRef.current.r) setPhWidth(el, next.r)
  }
  // eslint-disable-next-line react-doctor/no-ref-current-in-render -- written during render on purpose: the rows call onArchiveChange from their own layout effects, before this component's
  sizePhRef.current = applyPlaceholders

  // The hot path: no DOM search, no rect read, no forced layout — one
  // scrollLeft read and a walk over twelve cached numbers. React still bails
  // when the answer is unchanged, so a scroll inside one month re-renders
  // nothing at all.
  const measureStrip = () => {
    const wrap = wrapRef.current
    if (!wrap) return
    const l = landingRef.current
    /* a landing on its way: the grid does not stand anywhere yet, and its months are already named (jumpTo) */
    if (l?.how === 'coming') return
    // SELF-HEALING. The cache is normally filled by the layout effects below,
    // but those run at mount, and a grid that has no layout yet at that moment
    // (webfonts still loading, the tab opened in the background) would leave
    // the cache empty and the readout dead until the next zoom, resize or war
    // change. Filling it on first use costs one measurement in that case and
    // nothing at all in the normal one, where the effects got there first.
    if (!stripGeoRef.current) measureStripGeo()
    const g = stripGeoRef.current
    if (!g) return
    const sl = wrap.scrollLeft
    const vl = sl + g.frozen, vr = sl + g.client
    let lit = monthInView(g.spans, vl, vr)
    if (l && l.lit !== null) {
      const sp = g.spans[l.lit], end = g.spans[g.spans.length - 1]
      const day = sp ? (sp.right - sp.left) / 28 : 0
      const sits = !!sp && !!end && sp.right > vl && (!l.his || Math.abs(sp.left - vl) <= day * 1.5 || (sp.left >= vl && vr >= end.right - 1))
      if (sits) lit = sp!.label
      else l.lit = null
    }
    paintInView(lit)
    // The year in the corner: the month holding the first date in view — the first span showing more than a sliver
    // past the frozen columns' edge (a December day half under them still counts; 1 January at the edge is January —
    // the 2px is the rounding of a scroll position at a phone's zoom, which left December 0.5px "in view").
    const first = g.spans.findIndex(s => s.right - vl > 2)
    if (first >= 0 && months[first]) paintYear(yearAt(months[first]!.first))
    // Which months (absolute indices, drawn or placeholder) the view is over —
    // what the fill engine's rolling target follows, and where the grid shrinks
    // to around when the tab is left. Same twelve numbers, no extra read.
    const vis = visibleSpan(g.spans, sl + g.frozen, sl + g.client)
    /* ONLY OF A GRID ON SCREEN (29 Dec 26 — the speed of opening). The grid made ahead of its first visit is laid out though
       nobody sees it, its scroll at the year's start: read there, the months in view were January's, the drawing went to them,
       and the first visit drew the month the period opens on again before anything showed. Off screen the note keeps what was
       last said to it: that month, the day of a landing kept for his return (jumpTo), or the months he left. */
    if (vis && onScreenRef.current) {
      liveVisRef.current = { lo: vis.visLo, hi: vis.visHi }
      viewMonthRef.current = vis.visLo
    }
  }

  // The row WINDOW for the roster filter — the expensive half. Changing it
  // repaints the whole ~28k-node grid AND fires the anchor correction below
  // (`scrollLeft +=`), which writes scrollLeft and so KILLS a touch fling's
  // momentum dead: the scroll visibly stops at the month a posted-out row
  // leaves. So this is NEVER run mid-scroll — the wrap's onScroll defers it to
  // scroll REST (idleRef below), where the grid is still and moving scrollLeft
  // is invisible. Only from a real layout: jsdom reports every rect 0×0, the
  // spans have no width, and a zero-width "window" must leave visWindow at ''
  // (show everyone) rather than hide the whole roster.
  // The first drawn column at or past the frozen edge, and where it sits —
  // what a column-set change (rows hidden, months added or dropped on the
  // left) puts back in the same place. Binary search — column lefts are
  // monotonic — so ~9 rect reads. Shared by the row window and the column
  // window so the two corrections cannot disagree.
  const anchorNow = (wrap: HTMLElement) => {
    const { drawnDates } = liveRef.current
    if (drawnDates.length === 0) return null
    const viewL = wrap.getBoundingClientRect().left + frozenWidth(wrap)
    const at = (i: number) => headCell(drawnDates[i])?.getBoundingClientRect().left ?? 0
    let lo = 0, hi = drawnDates.length - 1, best = 0
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      if (at(mid) >= viewL - 1) { best = mid; hi = mid - 1 } else lo = mid + 1
    }
    // `sl`: where the grid stood when the note was taken, so a scroll before its redraw is known for his (reanchorShift).
    return { date: drawnDates[best]!, left: at(best), sl: wrap.scrollLeft }
  }

  const measureWindow = () => {
    if (landingRef.current && landingRef.current.how !== 'here') return   // read where it lands, never where the grid stood before
    /* …nor off screen over the rows said ahead (`saidRef`): the grid made ahead of its first visit has its scroll at the year's
       start, and would take January's rows for a period that opens on December */
    if (saidRef.current.stands && !onScreenRef.current) return
    const m = readSpans()
    if (!m) return
    const { wrap, spans, end, viewL, viewR } = m
    if (end > spans[0]!.left && viewR > viewL) {
      // >2px of overlap, not >0: a month jump aligns the next month's first
      // column to the frozen edge by integer scrollLeft, and a sub-pixel
      // sliver of the month being LEFT must not count as still viewing it.
      const { drawnMonths, people } = liveRef.current
      const vis = spans
        .map((s, i) => ({ s, key: drawnMonths[i]!.first.slice(0, 7) }))
        .filter(x => Math.min(x.s.right, viewR) - Math.max(x.s.left, viewL) > 2)
      if (vis.length) {
        const win = `${vis[0]!.key}|${vis[vis.length - 1]!.key}`
        visWinRef.current = win   // the true months, whether or not the rows change (W5-F2)
        saidRef.current.stands = false   // measured: the rows said ahead have had their check
        const sig = people.filter(p => rowInWindow(p, win, liveRef.current.rowSpans)).map(p => p.id).join(',')
        if (sig !== visSigRef.current) {
          // Capture where the FIRST VISIBLE DAY column sits NOW; the layout
          // effect below puts it back after the repaint (see anchorRef and
          // anchorNow: the day at the view's left edge, not the month's first
          // day — a hidden row's chips widened columns on BOTH sides of any
          // other anchor, and compensating an off-screen one leaves the
          // residual on screen).
          anchorRef.current = anchorNow(wrap)
          visSigRef.current = sig
          setVisWindow(`${win}#${++visSeqRef.current}`)
        }
      }
    }
  }

  // The scroll-settle debounce. iOS/Android inertia keeps firing scroll events
  // frame by frame until the fling stops, then goes silent, so "no scroll for
  // SCROLL_REST_MS" is what "at rest" means across browsers (scrollend is
  // still patchy on Safari). While the events keep coming the timer keeps
  // resetting, so the heavy row-window work fires exactly once, the instant
  // the scroll comes to rest — never under a moving finger.
  const SCROLL_REST_MS = 120
  /** how long after a pinch's lift a scroll is still the pinch's own (it is written in the same task; its event comes a
   *  frame later — no finger can start a fling that soon after two have lifted) */
  const PINCH_SCROLL_MS = 150
  const idleRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // When the grid was last scrolled — the background fill waits for this to go
  // quiet before drawing a month, so a fill draw never lands under a moving
  // scroll (which is the very freeze this whole thing exists to avoid).
  const lastScrollTsRef = useRef(0)
  // How fast the grid is scrolling sideways (px a millisecond), smoothed over the last few scroll events — the fill
  // draws a month LEFT of the view mid-scroll only under DRAW_LEFT_MAX_SPEED (colwindow.ts). Pure arithmetic on the
  // event: no layout read, no render.
  const scrollSpeedRef = useRef({ v: 0, t: 0, sl: 0 })
  const onWrapScroll = () => {
    /* A HIDDEN GRID STANDS NOWHERE ([LW-APPROVALS-PHONE-FLAKE], 28 Dec 26): Approvals pressed while a jump's scroll event
       was on its way had the event read here once the grid was hidden, its place then 0, the year's start. The hidden grid
       drew on toward January and he came back to a blank month. Shown again, the view is read afresh ("SHOWN AGAIN"). Only
       a place of 0 is asked about, so a scroll under his finger costs no box read. */
    if (wrapRef.current?.scrollLeft === 0 && wrapRef.current.getBoundingClientRect().width === 0) return
    const now = Date.now()
    const sl = wrapRef.current?.scrollLeft ?? 0
    /* the grid's own landing heard, or the browser bringing it in to a shorter year; any other scroll is his (nowHis) */
    const landed = standsAt(sl), kept = !landed && !!hisRef.current && !leftTheLanding(sl, hisRef.current.at, scrollEnd), own = landed || kept
    if (landed) landingRef.current!.at = sl
    else if (kept) hisRef.current!.at = sl   // (his place put back through a fold: keepHis)
    else nowHis()
    /* NEITHER THE LANDING'S SCROLL NOR A PINCH'S IS A SCROLL IN MOTION: its speed is nil, and the drawing keeps its resting
       beat. (Its rest, when the rows of the months in view are read, is still timed below.)
         · THE LANDING'S (29 Dec 26 — the speed of opening): counted as motion it had the drawing take its beats 16 ms apart, and
       the desktop drew its whole year back to back before the first sight of the grid.
         · THE PINCH'S ([LW-PHONE-PINCH-ZOOM], the walk of 23 Oct 26): at the lift the pinch scrolls the year, often thousands of
       pixels, to put the day under the fingers back under them. Counted as motion it let the fill draw the month left of the
       view over a width guessed for the new zoom, and the year slid 1,600 px a beat later. ONE event only (the fresh code
       read, F3): it is written in one task and arrives as one; a finger still down may scroll on at once, and that is his. */
    const sp = scrollSpeedRef.current
    if (own || now - pinchAtRef.current < PINCH_SCROLL_MS) {
      pinchAtRef.current = 0
      sp.v = 0
    } else {
      const dt = now - sp.t
      const inst = dt > 0 && dt < 200 ? Math.abs(sl - sp.sl) / dt : 0
      sp.v = dt >= 200 ? inst : sp.v * 0.5 + inst * 0.5
      lastScrollTsRef.current = now
    }
    sp.t = now; sp.sl = sl
    showMonthLines()
    readPlace()
    // Draw WHILE MOVING (owner, 5 Sep 26): the view's months just moved
    // (measureStrip updated them), so wake the fill engine now — it draws the
    // next month in place if the drawn edge is within the runway, or parks again
    // at once if not (arithmetic, no DOM). The scroller is year-wide, so there is
    // always somewhere to scroll; this is what puts the columns under the finger
    // before it gets there.
    kickFillRef.current()
    // Match this frame straight away, then keep matching every frame on the
    // rAF loop until the scroll rests — the immediate write covers the case
    // where the loop has not spun up yet, the loop covers the frames the
    // coalesced scroll event skips.
    syncMirror()
    // Keep the desktop bottom scrollbar's thumb in step with the grid (no-op
    // when it is not shown — the ref is null then).
    syncHbar()
    startPump()
    if (idleRef.current) clearTimeout(idleRef.current)
    idleRef.current = setTimeout(() => {
      idleRef.current = null
      measureWindow()
      // At rest the fill may also PRUNE the trailing months and draw an
      // estimated-width month on the left (the anchor makes that invisible now
      // the grid is still) — the steps it holds back while moving.
      kickFillRef.current()
    }, SCROLL_REST_MS)
  }
  useEffect(() => () => {
    if (idleRef.current) clearTimeout(idleRef.current)
    if (hbarCatchUpRef.current) clearTimeout(hbarCatchUpRef.current)
    stopPump()
  }, [])

  // How many months the drawn window holds while the tab is HIDDEN (a pre-warm
  // mount, or after the tab is left) — small, so the browser re-styles a few
  // months on reveal instead of the whole year (owner, 5 Sep 26, after
  // measurement showed the full-year reveal costs ~1.4s). The phone's rolling
  // runway: a few months AHEAD of the finger, one behind.
  const HIDDEN_MONTHS = 3
  const PHONE_BEFORE = 1
  const PHONE_AFTER = 3
  // The pre-warm draws only while the user has been hands-off this long, so a
  // draw never lands under a keystroke on the login-to-week path or a puck drag.
  const PREWARM_IDLE_MS = 2000

  // THE ONE DRAW-TOWARD-A-TARGET ENGINE (owner, 4–5 Sep 26 — "fill in the
  // background", then "shrink when I leave, rebuild on return", then the phone's
  // "load the next months as I approach the edge", then "do the placeholders +
  // moving"). One loop, one target per mode, one month per beat — colwindow.ts
  // `stepToward` is the arithmetic:
  //   · phone → a ROLLING window a few months ahead of the visible ones
  //     (`rollingTarget`), so a flick meets drawn columns, never a stuck edge,
  //     and the trailing months are pruned so the phone's DOM stays light;
  //   · desktop, tab ON screen → the WHOLE year, so scrolling runs end to end
  //     with nothing left to draw and the bottom scrollbar slides;
  //   · desktop, tab OFF screen (a pre-warm mount, or just left) → capped at a few
  //     months, and only drawn while the user is idle (`msSinceInput`) — this is
  //     the pre-warm that makes the first open instant, and the small window that
  //     makes the next return instant.
  // WHILE THE SCROLL IS MOVING the engine keeps drawing — that is the whole
  // point of the placeholders: the months under and ahead of the moving view
  // land in place, so the reader sees columns arrive rather than a stuck edge.
  // Each draw is still one synchronous month-build on the main thread (the
  // freeze the owner felt on the mockup and chose), so it is rationed to the
  // steps that cannot hop the content under the finger — `stepAllowedInMotion`:
  // growth only, and on the left only over a month whose width is already
  // measured. A prune, and a left grow over an estimated width, wait for rest,
  // where the anchor correction hides the shift. In motion the beat is a short
  // timeout (requestIdleCallback is starved by an active scroll); at rest it is
  // an idle callback, so a beat never competes with a paint. The loop PARKS when
  // the window matches its target and is resumed by `kickFillRef` — from every
  // scroll event (the view moved), from scroll rest (the held-back steps), and
  // from the on-screen effect (tab shown). jsdom lays nothing out, so colWin is
  // null (draw-whole) and this no-ops; the browser gate proves it.
  const fillIdleRef = useRef<{ id: number; idle: boolean } | null>(null)
  useEffect(() => {
    if (!colWin) return
    let live = true
    const moving = () => Date.now() - lastScrollTsRef.current < SCROLL_REST_MS + 40
    const rideIdle = (fn: () => void): { id: number; idle: boolean } =>
      typeof (window as { requestIdleCallback?: unknown }).requestIdleCallback === 'function'
        ? { id: (window as unknown as { requestIdleCallback: (cb: () => void, o: { timeout: number }) => number }).requestIdleCallback(fn, { timeout: 500 }), idle: true }
        : { id: window.setTimeout(fn, 48), idle: false }
    const rideSoon = (fn: () => void): { id: number; idle: boolean } => ({ id: window.setTimeout(fn, 16), idle: false })
    const drop = (h: { id: number; idle: boolean }) => {
      if (h.idle && typeof (window as { cancelIdleCallback?: unknown }).cancelIdleCallback === 'function') {
        (window as unknown as { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(h.id)
      } else clearTimeout(h.id)
    }
    const schedule = () => { if (fillIdleRef.current == null) fillIdleRef.current = (moving() ? rideSoon : rideIdle)(tick) }
    const tick = () => {
      fillIdleRef.current = null
      if (!live) return
      // While the tab is hidden a draw must wait for the app to be genuinely
      // idle, so it never lands under a keystroke or a puck drag on another page.
      const idleOk = onScreenRef.current || msSinceInput() > PREWARM_IDLE_MS
      if (!idleOk) { schedule(); return }
      const win = colWinRef.current
      if (!win) return
      const last = months.length - 1
      const v = liveVisRef.current
      // THE VIEW COMES FIRST. The scroller is year-wide, so a scrubber drag or a
      // long fling can park the view over placeholders nowhere near the drawn
      // window; stepping toward it a month at a time would draw every unseen
      // month in between before the one on screen. So when the drawn window is
      // not even adjacent to the visible months, REPLACE it with them — the
      // months on screen land in one draw, and the steps below add the runway
      // (or the rest of the year) outward from there. No anchor: everything
      // left of the view keeps its width (drawn months become placeholders of
      // the same measured width), so the view's left edge holds still.
      // Off screen too, where a landing waits (kept for his return, or its month coming): its months are what he will come
      // back to. NEVER off screen without one: nobody looks at a grid made ahead of its first visit, and it keeps the month
      // the period opens on (measureStrip).
      const waits = landingRef.current && landingRef.current.how !== 'here'
      if ((onScreenRef.current || waits) && (v.lo > win.hi + 1 || v.hi < win.lo - 1)) {
        anchorRef.current = null
        colShiftRef.current = false
        setColWin(clampWin({ lo: v.lo, hi: v.hi }, months.length))
        return
      }
      let tLo: number, tHi: number
      if (phone) {
        const t = rollingTarget(months.length, v.lo, v.hi, PHONE_BEFORE, PHONE_AFTER)
        tLo = t.lo; tHi = t.hi
      } else if (onScreenRef.current) {
        tLo = 0; tHi = last                                   // the whole year
      } else {
        tLo = win.lo; tHi = Math.min(last, win.lo + HIDDEN_MONTHS - 1) // capped while hidden
      }
      const next = stepToward(win, months.length, tLo, tHi)
      if (next.lo === win.lo && next.hi === win.hi) return    // parked — kickFillRef resumes
      // A landing's own scroll is not a fling.
      const inMotion = !(wrapRef.current && standsAt(wrapRef.current.scrollLeft)) && moving()
      // `widthExact`, not "measured once": a month measured while other rows
      // showed is not the width it will draw at now ([LW-MONTHJUMP-PHONE]).
      const sl = wrapRef.current?.scrollLeft ?? 1
      const speed = scrollSpeedRef.current.v
      if (inMotion && !stepAllowedInMotion(win, next, widthExact, m => leftGrowAbsorbable(m, sl, speed))) {
        // Not safe under a moving scroll: look again once the moving window has
        // passed. The scroll-rest kick itself lands INSIDE that window (it fires
        // 120 ms after the last scroll event, the window is 160), so it cannot be
        // the retry — without this the held-back prune / left grow would wait for
        // the next scroll, and a phone parked after a long fling kept all twelve
        // months (caught on the built bundle, 5 Sep 26).
        fillIdleRef.current = { id: window.setTimeout(tick, SCROLL_REST_MS), idle: false }
        return
      }
      // A month added or dropped on the LEFT shifts the content; keep the reader's
      // column in place with the same anchor the jump path uses. At rest that is
      // invisible. In motion the step only ever swaps a placeholder for a month
      // of the SAME width — `widthExact` above, measured under the rows on screen
      // now — so the shift is nil, and on a touch screen the anchor is skipped
      // altogether, because the `scrollLeft` write that would fix a stray pixel
      // is exactly what kills a fling (the 30 Aug history). A rightward step
      // writes none.
      // A left month over an ESTIMATED width drawn mid-fling hands its error to the left placeholder (padErrRef): measured
      // against the drawn month that was the window's left edge, in the commit that draws it. The war's first month has no
      // placeholder left of it and is drawn in motion only at the very start of the scroll, where nothing is anchored —
      // the reader is at January's first day and stays there.
      const absorbing = next.lo < win.lo && inMotion && !widthExact(next.lo)
      if (absorbing && next.lo > 0) {
        const g = stripGeoRef.current
        absorbRef.current = g && g.spans[win.lo] ? { month: win.lo, left: g.spans[win.lo]!.left } : null
      }
      if (next.lo !== win.lo && !(inMotion && coarsePointer()) && !absorbing) {
        const wrap = wrapRef.current
        if (wrap) { anchorRef.current = anchorNow(wrap); colShiftRef.current = true }
      }
      setColWin(next) // re-runs this effect, which schedules the next beat
    }
    kickFillRef.current = () => { if (live) schedule() }
    schedule()
    return () => {
      live = false
      kickFillRef.current = () => {}
      if (fillIdleRef.current != null) { drop(fillIdleRef.current); fillIdleRef.current = null }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, colWin?.lo, colWin?.hi, months.length])

  // SHRINK ON LEAVE, REBUILD ON RETURN (owner, 5 Sep 26). Desktop only — the
  // phone already windows. When the tab is LEFT, drop the drawn window back to a
  // few months around where the reader was, so the next reveal wakes a small
  // grid (the fill above then rebuilds the year once the tab is shown again, its
  // left-anchor keeping the reader's month in place as the earlier months fill in
  // behind them). Only on a real on→off / off→on transition, never on the first
  // mount (a fresh pre-warm mount is left to the fill's hidden cap; a direct
  // visit is left to fill the year). The signal is a listener set, not the store,
  // so none of this re-renders the grid (state/screen.ts).
  const prevOnRef = useRef(onScreenRef.current)
  useEffect(() => {
    const apply = () => {
      const on = isLwOnScreen()
      const prev = prevOnRef.current
      prevOnRef.current = on
      onScreenRef.current = on
      /* SHOWN AGAIN → read where the view is now and wake the drawing, on a phone as on a desktop (his picture, 28 Oct 26:
         the grid came back from the Approvals page striped until a finger scrolled it). While hidden the drawing waits for
         the app to be idle, draws a few months and rests; a change of period meanwhile drew them around where the new
         period lands, while the view stayed on the month he had left. Only a scroll woke it, and on his iPhone showing
         the grid sends none. Re-reading the view first lets the fill's "the view comes first" step replace the window
         with the months on screen. */
      if (on) {
        if (!prev) {
          const l = landingRef.current, asked = l?.how === 'kept', row = hiddenRowRef.current
          hiddenRowRef.current = null
          /* a landing that stood is made afresh, whatever was drawn meanwhile: where a grid stood while hidden says nothing */
          if (l?.how === 'here' && !l.his) l.how = 'kept'
          remeasureRef.current()
          /* …and one asked while it was hidden is made now ([LW-APPR-PERIOD-LANDING]) */
          if (l && !l.his) placeRef.current.land()
          else placeRef.current.readPlace()
          /* …with the man's row it was asked with (D672), after the jump, which ends any older look */
          if (l && asked && row) bringRowIntoView(row, l.date)
          /* THE MEN OF THE MONTHS IT STANDS ON are read by the size event the page sends as it shows the grid (LeaveWarPage;
             `again` below): left within a moment of a month pressed, the grid never came to rest there, and stood with the month
             before's rows until a touch. Not at a period's first showing (`saidRef`), whose day the page asks for a moment later;
             should none be asked for after all, a task later. */
          if (saidRef.current.stands && !l) window.setTimeout(() => { if (saidRef.current.stands && onScreenRef.current) placeRef.current.measureWindow() }, 0)
          kickFillRef.current()
        }
        return
      }
      if (prev) {
        stopRowLook()
        hiddenRowRef.current = null
        hisRef.current = null
      }
      if (phone) return
      const win = colWinRef.current
      if (!win) return                       // short war drawn whole — nothing to window
      if (!prev) return                      // already hidden at mount → the fill's cap handles it
      // on → off: shrink around the reader's month. The months dropped become
      // placeholders at their MEASURED widths, so nothing moves and the scroll
      // position is exactly where the reader left it on return — the fill then
      // re-expands from there.
      const last = months.length - 1
      const view = Math.max(0, Math.min(viewMonthRef.current, last))
      const small = clampWin({ lo: view, hi: view + HIDDEN_MONTHS - 1 }, months.length)
      if (small.lo !== win.lo || small.hi !== win.hi) {
        anchorRef.current = null
        colShiftRef.current = false
        setColWin(small)
      }
    }
    apply()
    return subLwScreen(apply)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, months.length])

  /* A LANDING IS ITS PERIOD'S, its month counted in it. A period picked asks for its own day; ANOTHER SQUADRON'S WAR loaded in this one's place asks
     for none, and AUG pressed on 142 lit NOV over August on 149, whose year began in April (29 Dec 26). So the grid opens there as any
     period does (D1177). The same dates: the same period, and he stays where he was. Before the days are measured, which lands it. */
  /* `openedRef`, and not a landing that still stands: an Undo that brings back another period with its day in view drops the landing and makes none (29 Dec
     26). Before the first visit nothing is landed here: the page asks for its day itself */
  /* HIS PLACE THROUGH A FOLD IS ONE WAR'S: ended by another period and by another squadron's of the same dates, what a finger still owed of it too (`giveBack`
     pays from this note alone). Nothing is written for it: the grid stands where it stood. Before the days are measured, which would put it back */
  const war = warKey(period.id)
  useLayoutEffect(() => { hisRef.current = null }, [war])
  const landedPeriod = useRef(period.id)
  useLayoutEffect(() => {
    if (landedPeriod.current === period.id) return
    landedPeriod.current = period.id
    if (openedRef.current && (!focusDate || focusQuiet) && period.id) jumpTo(openDay)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once a period, with that commit's own day and months: jumpTo is new at every render
  }, [period.id])

  // Everything else that moves a column edge, and so invalidates the cached
  // strip geometry: a zoom step (every width changes), a row-set reflow (the
  // hidden rows' chips were widening columns — the very thing anchorRef exists
  // to compensate), and a viewport resize (the wrapper's own width and the
  // frozen columns both change). Layout effect so the re-measure lands in the
  // same frame as the change that caused it, before any scroll can read a
  // stale cache. The strip is re-read straight after, so the readout is right
  // immediately rather than at the next scroll event.
  useLayoutEffect(() => {
    // The placeholders FIRST, from the cache and the estimate, so the drawn
    // months are measured at their final positions (a left placeholder shifts
    // everything after it); measureStripGeo writes them again once it has cached
    // the widths it just measured. measureHbar/syncHbar too: the proxy spacer
    // tracks the grid's scroll width and the thumb its position.
    /* a first measure at a new war or zoom swaps estimates for measured widths, which can move the drawn months under
       the geometry it just took — taken once more then, so the month readout and the fill read where the months ARE */
    const remeasure = () => {
      applyPlaceholders()
      const k0 = avgDayWRef.current?.key
      measureStripGeo()
      if (avgDayWRef.current?.key !== k0) measureStripGeo()
      measureStrip(); measureHbar(); syncHbar()
    }
    remeasure()
    // A left month drawn mid-fling over an estimate (padErrRef): how far it pushed the month that was the window's left
    // edge is taken off the left placeholder, and the strip re-read — all before this frame paints, so no column on
    // screen ever moved.
    const ab = absorbRef.current
    absorbRef.current = null
    const span = ab ? stripGeoRef.current?.spans[ab.month] : undefined
    if (ab && span) {
      const d = span.left - ab.left
      if (Math.abs(d) > 0.5) { padErrRef.current += d / zoom; remeasure() }
    }
    // The days measured again, a landing that stands is made again on its day (landAgain), before this frame paints: here for
    // every redraw that can move a day, and by `again` where the grid itself redraws nothing (the window's size, a row of
    // figures redrawn by itself).
    landAgain(beganRef.current)
    /* …and a grid that is his, at the place he left it before a fold (his D4792). It holds this redraw: the older note, and the month drawn left that
       it was taken for, are dropped, also where the write must wait for his finger */
    if (keepHis(beganRef.current)) { anchorRef.current = null; colShiftRef.current = false }
    //   …AND THE MEN OF THE MONTHS THEN IN VIEW are read, as at any scroll's rest: a window made wider shows a month more, and a
    // man who came in it had no row until the next scroll. Not before a period's first landing (`saidRef`: the page asks for its
    // day a moment later, and these are read there), nor while the grid scrolls (its rest reads them).
    const again = () => {
      remeasure(); landAgain(null); keepHis(null)
      if (!idleRef.current && !(saidRef.current.stands && !landingRef.current)) measureWindow()
    }
    remeasureRef.current = again
    window.addEventListener('resize', again)
    return () => {
      // Child layout effects run first. Never measure the new columns, nor land, with the
      // previous period's months (a landing in December then had the next period's December
      // drawn first). The next layout effect measures them above.
      remeasureRef.current = () => {}
      window.removeEventListener('resize', again)
    }
    // The window's EDGES are deps, not only the drawn-day count: two windows a
    // month apart can hold the same number of days (Mar+Apr and May+Jun both
    // span 61), and the placeholders and spans would be a month off.
    // `arranging` (6 Sep 26): Rearrange widens the frozen name column, which
    // moves every day column's edge and the grid's scroll width.
    // `widthGen` (23 Sep 26, Astra LW-102): anything that can widen a drawn
    // column — a chip, an event, the manning rows — moves every month edge
    // after it, and this is the only thing that re-measures them (and stamps
    // the drawn months' widths as exact under the new rows). The Archive's
    // change never reaches a render, so `onArchiveChange` calls it directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, visWindow, period.id, drawnDates.length, colWin?.lo, colWin?.hi, arranging, widthGen])

  // A GRID THAT IS HIS KEEPS HIS FIRST DAY where it was when its rows change or a month is drawn left of it (see anchorRef);
  // where a fold or the Manning rows brought his place in, `keepHis` has held it already, and there is no note here.
  // Layout effect: the correction must land in the same frame as the narrowed columns, or he sees the grid jump and snap back.
  // The scroll it makes re-fires the strip/window measure; the signature compare then finds the same row set and stops.
  //
  // BUT NOT DURING A FINGER FLICK (owner, 30 Aug 26 — "the nudge restarts every time I scroll horizontally"). On iOS ANY
  // written scrollLeft stops a fling dead, even one meant for "scroll rest": the coast leaves a lull the 120ms idle mistakes for
  // a stop. So on a touch screen a redraw a FLICK brought writes nothing: the row still hides, and the worst case is a small
  // one-time shift as a post-out boundary passes. A redraw soon after a JUMP or a pinch has no fling to
  // protect and is corrected (jumpAtRef); nor has a month drawn on the left at rest (colShiftRef). A mouse or trackpad always is.
  useLayoutEffect(() => {
    const a = anchorRef.current
    anchorRef.current = null
    const colShift = colShiftRef.current
    colShiftRef.current = false
    const wrap = wrapRef.current, l = landingRef.current, cell = a && headCell(a.date)
    /* (a hidden grid stands nowhere: its boxes all measure 0) */
    if (!wrap || !a || !cell || wrap.getBoundingClientRect().width === 0) return
    // One not his yet was landed by this commit's re-measure (landAgain, above: it runs for every change this one runs for).
    if (l && !l.his) return
    // 1200ms holds the scroll a jump writes, the 120ms rest debounce and the grid's repaint, and is far shorter than the gap
    // before a deliberate flick.
    const fromJump = Date.now() - jumpAtRef.current < 1200
    // His scroll is read as the redraw BEGAN: after it, the browser may have brought the grid in to a shorter year, which is not
    // his, and taken off twice it slid the year back by weeks.
    const shift = reanchorShift({ coarse: coarsePointer(), fromJump, colShift,
      cellLeft: cell.getBoundingClientRect().left, anchorLeft: a.left, anchorSl: a.sl, nowSl: beganRef.current ?? wrap.scrollLeft })
    if (shift) { wrap.scrollLeft += shift; readPlace() }
    // `readPlace` is new at every render and left out on purpose: this runs only in the commit that changed the
    // row set or the drawn months, always with that commit's own copy; listed, it would run at every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visWindow, colWin?.lo, colWin?.hi])
  /* THE GRID MADE NARROWER OR WIDER WITH NO WORD FROM THE WINDOW: the page's own scroll bar comes and goes with the page's height
     (the groups folded, then the clash list opened). Measured as at a change of the window's size, and only where its width is
     not the one last measured: a height that changes costs one box read. */
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap || typeof ResizeObserver !== 'function') return
    const ro = new ResizeObserver(() => {
      const w = wrap.getBoundingClientRect().width, was = stripGeoRef.current?.client
      if (w > 0 && was && Math.abs(w - was) > 0.5) remeasureRef.current()
    })
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [])
  /* the row set this render drew, for the measure to compare with (visSeqRef above) — the same test the rows are drawn by */
  useLayoutEffect(() => {
    visSigRef.current = people.filter(p => rowInWindow(p, visWinRef.current, rowSpans)).map(p => p.id).join(',')
  })

  // Reserve exactly the month strip's own height on its sticky cell, so the
  // wrapped rows (three on a phone, more at a high zoom) never overflow into
  // the bracket bar below (see mstrowRef above). Layout effect so the cell is
  // sized before paint — no flash of the collided state. Re-measures on the
  // zoom (which re-wraps the buttons), the war change, and a viewport resize.
  useLayoutEffect(() => {
    const measure = () => {
      const strow = mstrowRef.current, cell = mstickRef.current
      if (!strow || !cell) return
      const sr = strow.getBoundingClientRect()
      const cr = cell.getBoundingClientRect()
      if (sr.height === 0) return // jsdom / not laid out — leave the CSS floor
      // Screen px from the cell's top to the strip's bottom, + a little
      // breathing room, divided back out of the table zoom the cell sits in.
      // Floored at the desktop one-row height so a single-row strip never
      // shrinks the cell below what it was.
      //   The floor is 44 of the grid's own px at normal size and below, as it always was — but zoomed IN it is 44 on
      // the SCREEN ([LW-PHONE-PINCH-ZOOM], the walk of 23 Oct 26): the strip cancels the grid's zoom, so a floor in the
      // grid's units grew with the zoom and left a tall empty band under the month buttons (62 px at 1.4, where the
      // buttons need 41) — reached by the old + too, everyday once the grid is pinched.
      const z = zoom || 1
      setStripH(Math.max(z > 1 ? 44 / z : 44, (sr.bottom - cr.top + 6) / z))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [zoom, period.id, drawnDates.length])

  // ---- the OPEN-DATES outline (owner, 1 Sep 26; D881 no glow; D1177 one per stretch) ----
  // A dark-green outline around the columns open for bidding, so it is obvious
  // at a glance which dates the squadron may bid on — ONE BOX PER OPEN STRETCH
  // since the stages went (D1177: "the open days keep today's green outline").
  // Nothing open, no box (empty means closed — the red team's B2). A member's
  // outline starts at today (D1211's reading): he never bids before it. The
  // owner chose the deeper, more faded green over a brighter one.
  //
  // ONE absolutely-positioned overlay inside `.mx-wrap` (which is
  // position:relative), NOT per-cell borders: a single element gives the clean
  // continuous glow the owner approved, and — being part of the scroller's
  // own content — it tracks the horizontal scroll for FREE, so there is no
  // scroll handler and none of the fling-killing scrollLeft writes the rest of
  // this file guards against. Its z-index (1, matrix.css) sits it ABOVE the
  // day cells but BELOW the frozen callsign/counter columns (z 2/3) and the
  // scrolled-in band overlay (z 4), so its left edge hides behind them exactly
  // as a day cell does when the year scrolls under the frozen columns.
  // Measured in the same layout signals as the month strip; jsdom (every rect
  // 0×0) leaves it null, which also keeps every geometry-free test honest.
  type BidBox = { key: string; left: number; top: number; width: number; height: number; cutL: boolean; cutR: boolean }
  const [bidBoxes, setBidBoxes] = useState<BidBox[]>([])
  /* THE MONTH LINE (his D3022, D3024 — "E", 23 Dec 26): a thin cyan line where each month starts, from the date row's top to
     the grid's foot, so a sideways scroll into another month shows. One overlay beside the outline above, placed by the same
     signals and lying in the same layer (over the days, under every pinned column). A line is never a cell's own border, so
     no day box changes size. ONE unseen box at the grid's left edge holds a plain 2px box for each line, made and written
     here, never through React: a month drawn mid-scroll must not re-render the grid for it. A box of its own for each,
     never one element's shadows: those paint as one area as wide as the year, all of it again whenever a line passes the
     names. The period's first month has none (the pinned columns' edge is there); the month the right-hand placeholder
     starts with has its line already, where its first day will stand once drawn. */
  const monthLinesRef = useRef<HTMLDivElement>(null)
  /* where each line stands in the grid; how much of its 2px lies under the names (0 all of it drawn, 2 none); their top and
     height; the pinned columns' width; the grid's scroll when last heard; and, in a pinch, where the grid stood as it
     began and the stretch as last drawn */
  const monthAtRef = useRef({ el: null as HTMLElement | null, xs: [] as number[], under: [] as number[], top: NaN, height: NaN, pin: 0, sl: 0, from: { left: 0, sl: 0 }, stretch: { k: 1, x: 0, dx: 0 } })
  /* one line's part under the names, written only when it changes */
  const cutMonthLine = (i: number, under: number) => {
    const at = monthAtRef.current, line = monthLinesRef.current?.children[i] as HTMLElement | undefined
    if (!line || at.under[i] === under) return
    at.under[i] = under
    line.style.visibility = under >= 2 ? 'hidden' : ''
    line.style.clipPath = under > 0 && under < 2 ? `inset(0 0 0 ${under}px)` : ''
  }
  /* A line wholly under the pinned names is not drawn: rows of a part-pixel height leave hairline gaps between the pinned
     cells (his PC's 125% has them), and it would show through as a speck (D1518). Sums only, and a write only to the line
     that passes the names' edge, so the scroll that calls it pays nothing. */
  const showMonthLines = () => {
    const at = monthAtRef.current
    at.sl = wrapRef.current?.scrollLeft ?? 0
    if (pinchingRef.current) return stretchMonthLines(at.stretch)
    at.xs.forEach((x, i) => cutMonthLine(i, x > at.sl + at.pin - 2 ? 0 : 2))
  }
  /* While a pinch stretches the grid its names are drawn in the grid's own layer, under this one, and the lines move with no
     scroll to say so: each line is cut at the names' edge as the stretch puts it, till the lift (D1287, D1518). WORKED OUT
     from the stretch, never measured (D991): the lines are stretched about the fingers and carried (`alsoTop`), the names
     about the grid's left edge (`pinAt`), so the edge is worked back into the lines' own px. */
  const stretchMonthLines = (stretch: { k: number; x: number; dx: number }) => {
    const { k, x, dx } = stretch, at = monthAtRef.current, about = x - at.from.left + at.from.sl
    at.stretch = stretch
    const edge = about + at.pin + (at.sl - about - dx) / k
    at.xs.forEach((l, i) => cutMonthLine(i, Math.min(2, Math.max(0, edge - l))))
  }
  const startMonthLines = () => {
    const at = monthAtRef.current, wrap = wrapRef.current
    if (!wrap) return
    at.sl = wrap.scrollLeft
    at.from = { left: wrap.getBoundingClientRect().left, sl: at.sl }
    stretchMonthLines({ k: 1, x: at.from.left, dx: 0 })
  }
  const placeMonthLines = (wrap: HTMLElement, head: HTMLElement) => {
    const el = monthLinesRef.current, table = wrap.querySelector<HTMLElement>(':scope > table.mx')
    const wr = wrap.getBoundingClientRect()
    if (!el || !table || wr.width === 0) return // jsdom / not laid out — left as it was
    const dpr = window.devicePixelRatio || 1
    /* on a whole pixel of the SCREEN, as the days' own edges are drawn (the grid's box may start part-way through one) */
    const xs = [...head.querySelectorAll<HTMLElement>('th.mstart, th.lwph-r')]
      .map(th => Math.round(th.getBoundingClientRect().left * dpr) / dpr - wr.left + wrap.scrollLeft)
    const top = head.getBoundingClientRect().top, foot = table.getBoundingClientRect().bottom
    const at = monthAtRef.current
    if (at.el !== el) Object.assign(at, { el, xs: [], under: [], top: NaN, height: NaN })   // a new, empty box
    at.pin = (head.querySelector('th.bal')?.getBoundingClientRect().right ?? wr.left) - wr.left
    /* written only where it moved: this runs on every change of the war's, and the reads after it must not lay out again */
    if (at.top !== top - wr.top) el.style.top = `${at.top = top - wr.top}px`
    if (at.height !== foot - top) el.style.height = `${at.height = foot - top}px`
    while (el.children.length > xs.length) { el.lastElementChild!.remove(); at.under.pop() }
    while (el.children.length < xs.length) { el.appendChild(document.createElement('i')); at.under.push(0) }
    xs.forEach((x, i) => { if (at.xs[i] !== x) (el.children[i] as HTMLElement).style.transform = `translateX(${x}px)` })
    at.xs = xs
    showMonthLines()
  }
  const measureBidBox = () => {
    /* NEVER WHILE FINGERS STRETCH THE GRID: a month drawn, a change or a resize then would measure stretched dates, and the
       pinch stretch the result again. They stay as they are, stretched with the grid, and are placed once at the lift. */
    if (pinchingRef.current) return
    placeOwedRef.current = false
    const wrap = wrapRef.current, head = headRef.current
    if (!wrap || !head) return
    placeMonthLines(wrap, head)
    const none = () => setBidBoxes(prev => (prev.length ? [] : prev))
    /* only the open days from today, for the admin as for a member (owner D1269, 23 Oct 26 — D1268's rule on the grid):
       a stretch wholly past has no outline; the window still lists it, reading "past" */
    const stretches = openFrom(period, memberToday())
    if (stretches.length === 0 || drawnDates.length === 0) return none()
    // Only the drawn part is measurable. A bound outside the window cuts that
    // side of its box (matrix.css .cut-l / .cut-r) — no false edge at the seam.
    const first = drawnDates[0]!, last = drawnDates[drawnDates.length - 1]!
    const table = wrap.querySelector<HTMLElement>('table.mx')
    if (!table) return
    const wr = wrap.getBoundingClientRect()
    if (wr.width === 0) return // jsdom / not laid out — leave it empty
    const hr = head.getBoundingClientRect(), tr = table.getBoundingClientRect()
    const next: BidBox[] = []
    for (const s of stretches) {
      if (s.to < first || s.from > last) continue
      const a = s.from < first ? first : s.from, b = s.to > last ? last : s.to
      const fh = headCell(a), lh = headCell(b)
      if (!fh || !lh) continue
      const fr = fh.getBoundingClientRect(), lr = lh.getBoundingClientRect()
      if (fr.width === 0) continue
      // Content coordinates (add scrollLeft so the value is stable wherever the
      // grid is scrolled — the browser re-offsets the absolute child as it
      // scrolls). The header tbody top is the month-bracket row; each box runs
      // from there to the foot of the roster.
      const left = fr.left - wr.left + wrap.scrollLeft
      next.push({ key: s.from, left, top: hr.top - wr.top, width: lr.right - wr.left + wrap.scrollLeft - left, height: tr.bottom - hr.top, cutL: s.from < first, cutR: s.to > last })
    }
    /* bail when nothing moved — the effect below runs on every store commit, and an unchanged box must not repaint */
    setBidBoxes(prev => (prev.length === next.length && prev.every((p, i) => {
      const n = next[i]!
      return p.key === n.key && p.left === n.left && p.top === n.top && p.width === n.width && p.height === n.height && p.cutL === n.cutL && p.cutR === n.cutR
    }) ? prev : next))
  }
  // eslint-disable-next-line react-doctor/no-ref-current-in-render -- written during render on purpose: the Required and counter rows call it (onArchiveChange) from their own layout effects, which run before this component's
  measureBidBoxRef.current = measureBidBox // this render's, for `onArchiveChange`
  useLayoutEffect(() => {
    measureBidBox()
    window.addEventListener('resize', measureBidBox)
    return () => window.removeEventListener('resize', measureBidBox)
    // `version` is here because the box's HEIGHT is the whole table's: any
    // store change that adds or removes a ROW while a war is open — a counter
    // built or deleted, a member joining the roster, a CAT sub-heading
    // appearing — changes the table's height with every other dep unchanged,
    // and the box read one row short/long until the next zoom or resize
    // (bug-hunt fix, 1 Sep 26). Re-measuring on every store commit is four
    // rect reads against an identity-guarded setState — nothing next to the
    // repaint that same commit already paid for. The window's EDGES are deps
    // too, not only the drawn-day count (same reason as the strip effect
    // above: Mar+Apr and May+Jun both span 61 days, and the box is placed off
    // the first and last drawn day — bug-hunt fix, 6 Sep 26).
    // `stripH` (23 Dec 26): the month buttons' row takes its height in a
    // second pass, after the zoom that called for it, and everything below it
    // moves — with the whole year drawn no other signal follows, and the
    // outline and the month lines stood off the date row's top.
    // `arranging` (7 Sep 26): Rearrange WIDENS the frozen name column
    // (`.mx-arranging` re-sets `--who-w`), pushing the day columns right — so
    // the box's LEFT edge, placed off the first day's header cell, must be
    // re-measured or it stays at its narrower-column position and hides behind
    // the now-wider frozen columns (z 2/3 paint over the box's z 1). The
    // owner saw exactly this: the left green border gone in Rearrange, the
    // right one fine (its edge is far from the frozen columns). Its two sibling
    // measure effects (the month strip, the frozen-mirror geometry) already
    // carry `arranging` for the same reason; this one had been missed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, period.id, openSig, role, zoom, stripH, visWindow, drawnDates.length, colWin?.lo, colWin?.hi, countsOpen, folded, arranging])

  // iOS WebKit settles the frozen-column width change a FRAME LATER than the
  // synchronous layout-effect above reads it: on LEAVING Rearrange the column
  // shrinks back (`--who-w`), but WebKit still reported the wider geometry when
  // the effect measured, so the box kept its wider left and its edge sat
  // displaced INTO the grid until the next scroll (owner, 7 Sep 26 — "after I
  // close rearrange icon I get this green border displaced"). Re-measure on the
  // next two frames, when the reflow has landed. The identity guard inside
  // `measureBidBox` (setBidBox bails when nothing moved) makes this a no-op
  // wherever the synchronous read already settled — Chromium here measures the
  // final geometry at once, so this only ever CORRECTS a stale read, never adds
  // a render. Keyed on `arranging` so it costs two frames on the toggle only.
  // (No WebKit in this container — verified not to regress Chromium; the fix
  // rides the owner's iPhone check.)
  useEffect(() => {
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => { measureBidBox(); raf2 = requestAnimationFrame(measureBidBox) })
    return () => { cancelAnimationFrame(raf1); if (raf2) cancelAnimationFrame(raf2) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arranging])

  // ---- the frozen roster columns, drawn ONCE (owner, 20 Aug 26 — the third
  // look at the sideways stutter) --------------------------------------------
  //
  // The callsign and counter columns were `position: sticky` on every one of
  // ~80 rows, and a sideways drag made the browser re-solve all ~160 of those
  // pins every frame — measured as the bulk of the per-frame cost the stutter
  // was made of. Instead the two columns are drawn a SECOND time, ONCE, in an
  // overlay that lives OUTSIDE `.mx-wrap` (the sideways scroller): a sideways
  // scroll never moves it and never re-solves anything, and the real columns
  // underneath are set free to scroll away. Because the overlay is a sibling of
  // the grid in the same page-flow box, it rides the page's own vertical scroll
  // with the grid for free — so the ONLY thing it must be told is where the
  // roster begins, one number, never read on scroll.
  //
  // Phone only, like the frozen header: the sideways stutter lives on the phone
  // and the desktop keeps its untouched sticky path. Suspended while ARRANGING
  // — that mode adds per-row drag handles the overlay does not carry, and it is
  // an admin edit, not the scroll-perf path.
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(max-width: 700px)')
    const on = () => setPhone(mq.matches)
    on()
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])

  const bandActive = phone && !arranging

  // ...and how TALL each of the overlay's rows must be. `bandTop` alone lines
  // its FIRST row up with the roster's; every row below that only stays in
  // step if the two tables agree on every height above it — and they do not.
  // A person row carrying a code chip in ANY of its 365 day cells is 23px
  // where an empty one is 22 (the chip's line box runs a pixel taller than the
  // balance cell's bare text), and the overlay draws no day cells at all, so
  // it cannot grow with it. The error is CUMULATIVE: measured on this
  // container's Chromium it reached 14px — most of a row — by the bottom of
  // the demo roster, which is the owner's 20 Aug 26 report of the names
  // sitting beside the wrong rows.
  //
  // So the overlay never GUESSES a row height, and this is deliberately not
  // fixed by making the grid's own rows uniform: that would be a bet on one
  // engine's line-box arithmetic, and the reverted column virtualisation
  // (HANDOFF) is this repo's standing lesson that two independently laid out
  // tables agree on nothing you have not measured. It copies the height the
  // real row actually took, on whatever engine is rendering — the same
  // discipline as the frozen header's measured colgroup above.
  //
  // `height` on a <tr> is a MINIMUM, which is all this needs: the overlay
  // draws a strict subset of the real row's content (the same two cells, minus
  // the personnel label, which is `display:none` on a phone anyway), so its
  // natural height is never the taller of the two.
  //
  // Written straight onto the nodes, never through state — a setState here
  // would re-render the ~25,000-node grid, the very cost this overlay exists
  // to remove. Every read is taken before any write, so one layout settles the
  // lot instead of thrashing row by row. Heights come back as VISUAL pixels,
  // so the table's `zoom` is divided out on the way in, exactly as the
  // mirror's measured column widths are.
  //
  // It takes the overlay, the box its twins live in and the attribute naming
  // each twin; the band's twins are the roster rows (`rosterBodyRef`).
  const syncOverlayHeights = (overlay: HTMLElement | null, body: HTMLElement | null, keyAttr: string) => {
    if (!overlay || !body) return
    const rows = Array.from(overlay.querySelectorAll<HTMLTableRowElement>(`tbody.mxbody > tr[${keyAttr}]`))
    const want = rows.map(tr => {
      const key = tr.getAttribute(keyAttr)
      const real = key ? body.querySelector<HTMLElement>(`[data-testid="${key}"]`) : null
      return real ? real.getBoundingClientRect().height : 0
    })
    // jsdom reports every rect 0x0, and a row the window has filtered out has
    // no real twin at all; a 0 written here would collapse the overlay rather
    // than align it, so an unmeasurable row is left exactly as it was.
    rows.forEach((tr, i) => { if (want[i]! > 0) tr.style.height = `${want[i]! / zoom}px` })
  }
  const syncBandHeights = () => syncOverlayHeights(bandRef.current, rosterBodyRef.current, 'data-band-key')

  useLayoutEffect(() => {
    if (!bandActive) { setBandTop(null); return }
    const measure = () => {
      const outer = mxOuterRef.current, body = rosterBodyRef.current
      if (!outer || !body) return
      const br = body.getBoundingClientRect()
      if (br.height === 0) { setBandTop(null); return } // jsdom / not laid out
      setBandTop(br.top - outer.getBoundingClientRect().top)
      // A resize re-wraps nothing here, but it does change the day columns'
      // widths and so which rows carry a chip on screen at all; re-read the
      // heights on the same signal rather than waiting for a render that a
      // resize alone does not cause.
      syncBandHeights()
    }
    measure()
    // A row ABOVE the roster changing height (an event edited, the manning
    // block collapsed, the strip re-wrapped) moves the roster's top — catch it
    // without listing every cause. Never fires on a sideways scroll: that moves
    // no edge the observer watches.
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    if (ro && mxOuterRef.current) ro.observe(mxOuterRef.current)
    window.addEventListener('resize', measure)
    return () => { ro?.disconnect(); window.removeEventListener('resize', measure) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bandActive, zoom, visWindow, period.id, drawnDates.length, countsOpen, folded])

  // Re-pinned on EVERY render, not on a dependency list: a bid placed, a
  // decision made or a figure switched can put a chip into a day cell or take
  // one out, which moves that row's height by the pixel above — and there is
  // no cheap signal for "some cell's content changed". It is affordable
  // precisely because this component does NOT re-render on scroll (the reason
  // the overlay exists), so this runs on real edits, not on frames. Layout
  // effect, so the heights land in the same frame as the rows they answer.
  useLayoutEffect(() => {
    if (bandActive) { syncBandHeights(); paintBand() }   // (a copy drawn afresh starts with the stylesheet's: no taps)
  })

  /* The landing flash, in the SAME commit as the reorder (a dep list would run
     a frame late, an rAF after cfg.move() is not ordered against React's
     scheduler). Grid: the moved <tr> — keyed rows MOVE, they do not remount —
     measured against the outer and the wrap's visible span, exactly as at arm.
     List: the Settings row, found OUTSIDE the wrap because the grid's heading
     shares its data-grow. */
  useLayoutEffect(() => {
    const land = landRef.current
    if (!land) return
    landRef.current = null
    const outer = mxOuterRef.current, wrap = wrapRef.current
    if (land.surface === 'grid') {
      const row = wrap?.querySelector<HTMLElement>(land.sel)
      if (row && outer && wrap) frameLand(liftRef.current, boxOf(outer, row, wrap))
      return
    }
    const el = [...document.querySelectorAll<HTMLElement>(land.sel)].find(n => !wrap || !wrap.contains(n))
    // landOn takes `lift` and `lift-land` off itself before re-adding, so there
    // is nothing to clear first (review, 6 Sep 26 — the liftOff here was dead).
    if (el) landOn(el)
  })

  // The roster's row SEQUENCE — group headings, CAT sub-headings and people, in
  // display order — computed so the real grid and the frozen overlay draw the
  // SAME rows in the SAME order. The overlay must not invent its own order or
  // it would sit a row out of step with the grid; the frozencols order test
  // pins the two together. This mirrors the inline logic in the roster <tbody>
  // render below on purpose — change one and the test catches the other.
  type RSeq =
    | { kind: 'group'; g: string; label: string; n: number }
    | { kind: 'catsub'; g: string; cat: string }
    | { kind: 'person'; p: Person }
  const rosterSequence = (): RSeq[] => {
    const roster = displayRoster().filter(p => rowInWindow(p, visWinRef.current, rowSpans))
    const out: RSeq[] = []
    let prevG: string | null = null
    let prevCat = ''
    for (const p of roster) {
      const g = homeOf(p)
      if (g !== prevG) {
        out.push({ kind: 'group', g, label: labelOfGroup(g), n: roster.filter(x => homeOf(x) === g).length })
        prevG = g
        prevCat = ''
      }
      /* A FOLDED group keeps its heading and drops everything under it (owner,
         28 Aug 26 — "allow me to minimise categories on leave war"). The filter
         lives HERE, in the one sequence both the real grid and the frozen
         overlay read, so the two cannot fold out of step — the failure the
         frozen-column order test exists to catch. The heading's `· N` count is
         built from the unfiltered roster above, so a folded group still says
         how many people it is hiding. */
      if (folded.has(g)) continue
      /* CAT sub-headings belong to the two built-in OPS groups only — a person
         drawn under a QUALIFICATION group is not "in CAT B" for display
         purposes, and a CAT rule inside a qual heading would read as a claim
         about the qualification. */
      const cat = (g === 'OPSP' || g === 'OPSW') ? opsCatOf(p) : ''
      if (cat && cat !== prevCat) { out.push({ kind: 'catsub', g, cat }); prevCat = cat }
      out.push({ kind: 'person', p })
    }
    return out
  }

  // The under-manned list asks for a day the same way the month strip asks
  // for a month, through the one `jumpTo` above — so a target lands clear of
  // both frozen columns without that measurement existing twice.
  //
  // Keyed on `focusSeq` rather than `focusDate`: choosing the same day again
  // has to snap back to it after the grid has been dragged away, and a date
  // alone cannot express that. jsdom reports every rect as 0, which makes the
  // jump a harmless no-op there; the browser gate is what proves it moves.
  //
  // THE SOFT ASK (owner, D670, 8 Oct 26 — "if the change was already in view for the undo and redo, the screen should
  // just remain there … instead of snapping the change to the left of the screen"): an Undo or a Redo asks with
  // `focusSoft`, and the grid then moves only when the day's column is NOT wholly on screen (ui/inview.ts) — its month
  // not drawn, the column under the frozen names, or off either edge. Every plain ask still jumps.
  //
  // IN THE COMMIT, BEFORE THE PAINT and before anything reads the view (29 Dec 26): a period picked was drawn, its rows
  // read where the last period's scroll had left it, and only then landed, so a man still there in January was gone from
  // it for a quarter of a second; and a request's dates pressed on Approvals first drew the period's landing kept there.
  useLayoutEffect(() => {
    if (!focusDate) return
    /* THE MAN'S ROW, TOO (D672 — store.ts focusDay's `row`): an Undo or a Redo names whose change it took back, and his
       row is brought into view up or down when it is out of view, as the day's column is sideways. Taken here, once,
       whatever this ask goes on to do — an ask that moves nothing (the day clock, Approvals or Balances in front) drops
       it, so it can never spring up later (the scenario designer's 34, 53). */
    const row = takeFocusRow(focusDate)
    const revealRow = () => {
      if (!row) return
      // A month may take a moment to draw. A folded group or a man off the roster must never wait for a later visit.
      const person = people.find(p => p.id === row)
      if (!person || folded.has(homeOf(person))) return
      const wrap = wrapRef.current
      if (!wrap) return
      /* the grid hidden (another page in front): kept with the kept jump, taken when the grid shows (the listener above) */
      if (wrap.getBoundingClientRect().width === 0) { hiddenRowRef.current = row; return }
      bringRowIntoView(row, focusDate)
    }
    /* the day clock's ask (D1266): the mark moves, the view stays — never a jump away from where he scrolled */
    if (focusQuiet) return
    if (focusSoft) {
      /* …and not at all while the Approvals page stands in the grid's place: the change undone shows there, on its line,
         and a jump of the hidden grid moved the page he is reading (D672; the scenario designer's ★2) */
      /* …nor while the Balances page stands there (the same: the page he reads is not moved — the Balances builder's 4) */
      if (lwPage() !== 'grid') return
      const wrap = wrapRef.current, cell = headCell(focusDate)
      /* the column in view: no sideways move — but his row may still be out of view up or down */
      if (wrap && cell && columnInView(cell.getBoundingClientRect(), wrap.getBoundingClientRect(), frozenWidth(wrap))) { revealRow(); return }
    }
    jumpTo(focusDate)
    /* …with the men of the months it lands on, in the same frame: read at rest they came or went a moment later, and the days
       moved with them. (A month button's rows still wait for rest: that press is answered by the scroll alone.) */
    measureWindow()
    revealRow()
    /* …AND OPENED FOR ONE PERSON, where the ask said so — the clash note's tap (D827; state/store.ts takeFocusOpen).
       The very call a tap on his cell makes (`rowApi.setOpen`), so the sheet that opens — the bid's, the day's list,
       a posting's — is the one that tap would open, decided there and not here. Taken once: a later draw opens
       nothing. Someone no longer on the roster is jumped to and nothing more. */
    const who = takeFocusOpen(focusDate)
    const p = who ? people.find(x => x.id === who) : undefined
    if (p) rowApi.current.setOpen({ id: p.id, callsign: p.callsign, date: focusDate })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSeq, focusDate])

  // The ROW WINDOW measured when the war changes (that rebuilds every column) and when a month draw lands (the view may
  // now sit over real columns where it sat over a placeholder): AFTER the ask above, so where the grid lands, and in the
  // same commit, so no frame stands with the months it left. A draw can land WHILE THE GRID IS STILL MOVING
  // (the in-motion fill kicked from every scroll event), and this must never
  // reflow the row set under a moving finger or write scrollLeft into a fling
  // — so while the rest debounce is pending the run is skipped: the rest
  // handler measures the window once the scroll settles, and a draw it kicks
  // lands at rest and runs here (bug-hunt fix, 6 Sep 26). The strip half is
  // NOT repeated: the layout effect above (same deps, plus zoom / visWindow)
  // has already measured it in this very commit, and doing it twice cost a
  // second set of header lookups and rect reads on every first open (3 Sep 26).
  useLayoutEffect(() => {
    if (idleRef.current) return
    measureWindow()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period.id, drawnDates.length, colWin?.lo, colWin?.hi])

  // Every "may this be bid on" question goes through the store's `canBidOn` — the day open in the period holding it,
  // a member's today, his own row (D1177, D1211) — the same one body every write asks.
  const deciding = canDecide(role)
  /* THE PERSON WINDOW'S MAN — his row on the grid, or, with none (a SANS man while SANS is off), his identity as the war would
     have it (sync.ts warIdentityIfHidden); none at all and the window does not open */
  const whoPerson = who ? (people.find(p => p.id === who.id) ?? warIdentityIfHidden(who.id)) : null

  // The dotted "moved" mark shows on ANY move of a leave already approved (D1177's reading — no longer only once
  // bidding closed). The store gates the RECORD: a bid that only waits stores no trail when it moves, so the mark
  // appears exactly where an approved leave was moved.
  const movedShown = true

  // THE REMARKS EDITOR — A MEMBER'S OWN APPROVED LEAVE, AT ANY TIME (D418 narrowed by D1177: "a member's approved leave
  // offers only its remarks, any time; the leave itself he changes on the Inputs page, D1166"). It was the published
  // stage's (owner, 27 Aug 26), and there it took an admin's tap too; with nothing frozen now an admin's tap on approved
  // leave opens the sheet that changes it (send back, move, delete — D1177: he decides at any time), not a remarks-only
  // editor that would hide those (the scenario designer's S6). `viewer` is the signed-in person; `leaveInputAt` runs
  // once per open cell, never per grid cell.
  const remarkRow = open && role !== 'admin' && open.id === viewer
    ? leaveInputAt(open.id, open.date, grid[open.id]?.[open.date])
    : null
  /* THE ADMIN'S APPROVED LEAVE (M1's code read, L6; his D1307): his tap opens the decide window, which shows the leave's
     Remarks and Document at once — the input they are saved onto (D418 narrowed by D1177) */
  const adminNoteRow = open && role === 'admin' && states[open.id]?.[open.date]?.state === 'approved'
    ? leaveInputAt(open.id, open.date, grid[open.id]?.[open.date])
    : null
  /* [ARCH-STACK] step 4 — a day holding more than one record (the corner
     mark), or leave dated outside the person's time in the squadron (owner
     answer C), opens THE TAP LIST: every record on its own line with its own
     actions (design §25 OA10-001). It comes before every single-record sheet
     below, which stay exactly as they were for a one-record day. */
  const openView = open ? views[open.id]?.[open.date] : undefined
  /* A DAY FILLED FROM THE INPUTS PAGE (his D1548, D1552, D1553 — [LW-HELD-DAY-ADD]; D1395's course day widened): held whole
     by entries filed there — leave, a medical, an overseas duty, a course, a commitment under Unavailable, or a morning and an
     afternoon — a tap opens the bid window so more can still be added (Grant OIL first), one line on top for each entry. Only
     where the bid window itself opens: an admin's tap on a posted-out or not-yet-arrived day shows what it always did — a
     gone day holding anything opens as any other day (D1722), and "Place leave or OIL here instead" is gone (D2727; the
     narrow read's N3 — the bid window's own condition, below). It comes before the
     day's list, the member's remarks window and the read-only note, each of which it replaces on such a day — but never on a
     day outside his time in the squadron, where the day's list shows every record on its own line (owner answer C, below). */
  /* A BID OF THIS WAR'S OWN ON A DAY NOW ANOTHER SQUADRON'S (the reshape walk's W2-F3 — MatrixRows.tsx awayBid): the day's
     list, every record on its own line with its own actions — the window that offers Delete beside a greyed Approve */
  const openAwayBid = !!open && !!openPerson && awayFromHome(openPerson, open.date) && !!openView?.all.some(c => c.kind === 'request')
  /* …and once that bid is gone — its Delete pressed — the day opens nothing again, as every other day of the stripe: the
     window closes with it, never turning into a bid window on another squadron's day */
  const openAwayDone = !!open && !!openPerson && !warBand() && awayFromHome(openPerson, open.date) && !openAwayBid
  useEffect(() => { if (openAwayDone) { setOpen(null) } }, [openAwayDone])
  const openHeld = open && openView && !openAwayBid && !(role === 'admin' && (openPostedOut || openNotYetArrived)) && bidOpenOn(open.id, open.date)
    /* (only LEAVE there — the day's list's own rule, `listOpen` below: a course, a medical or an OD outside his time still opens
       the window, as a course's day did before — the fresh code read's F3) */
    && !(role !== 'admin' && openPerson && !inSquadron(openPerson, open.date) && !!openView.main && codeOf(openView.main.code)?.spends != null)
    ? inputsFilledDay(openView) : null
  /* A COMMITMENT UNDER UNAVAILABLE (D1356) opens the day's list, its remarks read there by everyone — except beside the
     half he may still bid on, where the free half's window comes first and names it in one line (D1353, D1371) */
  const commitHeld = !!openView && openView.all.some(c => c.kind === 'absence' && isCommitCode(c.code))
    && !(open && bidOpenOn(open.id, open.date) && freeHalfBeside(openView))
  /* (held by its award editor — `listHeld`, above — while the day still holds anything to list) */
  const listKept = !!open && !!openView && listHeld === openKey && openView.all.length > 0
  const listOpen = listKept || (!!open && !!openView && !openHeld && (openView.mark !== '' || commitHeld || openAwayBid ||
    /* leave dated outside his time opens the list on HIS OWN tap (owner answer C); an admin's tap there opens what the day
       opens on any other day (D1722, D1725 — `openGoneHolds` above) */
    (role !== 'admin' && !!openPerson && !inSquadron(openPerson, open.date) && !!openView.main && codeOf(openView.main.code)?.spends != null)))
  /* …but on a day OPEN for him, beside half a day of leave — filed on the Inputs page or approved on the war — the free
     half's bid comes first (the free-half rule, CURRENT-STATE item D — found by the screen-test helper, 22 Oct 26; for
     war-approved leave by M1's code read, M2: `main` opened the bid window there): remarks at any time must not hide the
     half he may still bid on. Its remarks are reached from the Inputs page then. */
  /* …and his own leave on a day filled from the Inputs page opens the bid window, its Remarks and Document there (D1552) */
  const canRemark = !listOpen && !!remarkRow && !openHeld
    && !(open && bidOpenOn(open.id, open.date) && freeHalfBeside(openView))
  /* A BARE DAY OUTSIDE HIS TIME HERE, OF SOMEONE DELETED, OPENS NOTHING, AND LEAVES NOTHING WAITING (the OIL walk of 28 Dec 26, C20): the posting's
     own window is not drawn for him (below), but the day pressed was kept, so OIL given over it later opened that day's window by itself, over
     the note that says who was left out (D4491) */
  const openGoneBare = !!open && role === 'admin' && !!openPerson?.gone && (openPostedOut || openNotYetArrived) && !listOpen && !canRemark
  useEffect(() => { if (openGoneBare) setOpen(null) }, [openGoneBare])
  /* THE FREE HALF BESIDE INPUTS-FILED LEAVE (CURRENT-STATE item D). When the
     cell is locked to the Inputs page but only HALF of it is actually spoken
     for, the tap opens the bid picker on the free half instead of the
     read-only sheet — with the locked half named on it, so nothing about the
     lock becomes invisible. Everything else about a Raptor-owned cell is
     unchanged: both halves held, or nobody who may edit, and the read-only
     sheet opens exactly as it did. */
  /* The OIL AWARD on the open cell, for the +OIL panel to name and change — when the day holds exactly ONE (a day
     holding several is changed from the day's list, one at a time; `openAwards` counts them). A credit the published
     schedule earned is the schedule's to change. Awards are ledger entries drawn on the day ([OIL-AWARD-IS-A-GRANT]). */
  const openAwards = open ? awardsOnDay(open.id, open.date) : []
  const openCredit = openAwards.length === 1 ? oilOnDay(open!.id, open!.date).find(c => c.award) : undefined
  /* EVERY credit on the open cell, schedule's first, then the awards — what the day window reads back on one click
     (owner, 21 Sep 26). The read-only schedule sheet reads the SCHEDULE's own (Fable's plan read N3). */
  const openOil = open ? oilOnDay(open.id, open.date) : []
  const openAnyCredit = openOil[0]
  /* A DAY THE SCHEDULE HAS ALREADY EARNED ON STILL TAKES AN AWARD (N16,
     21 Sep 26). The owner ruled the two add up and that the same two facts
     must not be kept or lost depending on which was entered first. The STORE
     obeys that — but the screen did not: a day holding only the schedule's
     credit reads as Raptor's, so the tap opened the read-only sheet, which
     has no +OIL control and no other door offers one. Award-then-publish
     worked; publish-then-award was unreachable, so half the ruling existed
     only in the tests. Found by review and confirmed in the running app.
     Admin only, and only when the day holds no LEAVE the Inputs page owns —
     that cell is still the Inputs page's to change. */
  const openWorkOnly = !!open && !!openView && role === 'admin'
    && openView.all.length > 0 && openView.all.every(c => c.kind === 'credit')
    && !openView.all.some(c => c.kind === 'credit' && !c.auto)
  /* A COURSE HOLDING THE WHOLE DAY (his D1395, 26 Oct 26 — [LW-TAP-HELD-DAY]: "would it be better that a short press allows
     me to add additional input from there?") opened the bid window, the course's line on top; since his D1548 every day
     filled from the Inputs page does (`openHeld`, above). Each entry's line: its box, its half, its typed words — but his
     own leave's words stand in the window's Remarks box, where he changes them today (D1354, D1552), so its line leaves them out */
  /* (only where one leave fills the day — where his remarks window opened before; a day of two halves opened the day's
     list, its words read only, and one box could hold only one of them — the scenario designer's 4) */
  const openHeldOwn = !!openHeld && openHeld.held.length === 1 && role !== 'admin' && !!remarkRow && String(remarkRow.iid) === openHeld.held[0]!.c.id
  const openHeldLines = openHeld
    ? openHeld.held.map(h => heldLine(h.c, h.portion, h.hours, openHeldOwn))
    : null
  /* A HALF HELD BY LEAVE OR A MEDICAL BESIDE A HALF THE WAR TAKES LEAVE OVER (an OD, a course, an Other — the scenario
     designer's 1): Whole day greyed and the other half offered, as D1543 does beside approved leave */
  const openHeldLeave = openHeld && !openHeld.noLeave
    ? (() => { const h = openHeld.held.find(x => x.portion !== 'full' && (isLeaveCode(x.c.code) || isSickCode(x.c.code))); return h ? { half: h.portion as 'am' | 'pm', code: h.c.code } : null })()
    : null
  /* THE DAY'S WAR-APPROVED LEAVE TAKES HOURS OF BOTH HALVES (the fix round of pull request 875 — Opus 1, Astra 1): since his
     D2968 a leave of 10:00–14:00 counts, and is drawn, as a morning, so the bid window lit AM and offered the afternoon —
     which the door refuses, its hours running to 14:00. The window is told, and treats the day as held whole, as it did
     while such a leave read as the whole day; by its TYPED hours, as the two other free-half readers judge
     (matrixrowparts.ts freeHalfBeside, inputsFilledDay). */
  const openApprovedSpans = !!openView?.all.some(c => c.kind === 'absence' && !!c.lw && isLeaveCode(c.code)
    && winsOf(c).some(touchesAM) && winsOf(c).some(touchesPM))
  const openFreeHalf = open && lockedOnWar(openView)
    && bidOpenOn(open.id, open.date)
    ? freeHalfBeside(openView)
    : null
  /* WHICH WINDOW THE OPEN CELL SHOWS (the conditions of the windows drawn below), and the others whose state lives here: one that takes
     another's place takes nothing from the second tap of a double tap (gridguard.ts useSwapGuard) */
  const cellWindow = !open ? '' : listOpen ? 'list' : canRemark ? 'remarks'
    : lockedOnWar(openView) && !openFreeHalf && !openWorkOnly && !openHeld ? 'filed'
      : role === 'admin' && !openPerson?.gone && (openPostedOut || openNotYetArrived) ? 'posting'
        : bidOpenOn(open.id, open.date) ? 'bid' : 'note'
  useSwapGuard([
    cellWindow && `${cellWindow}:${openKey}`, sel && 'drag', who && 'man', settings && 'settings', eventEdit && 'event', eventsOpen && !eventEdit && 'events',
    manningInfo && 'manning', counterEdit !== false && 'counter', oilTracker && 'oil', evPeek && 'eventbox',
  ].filter(Boolean).join(' '))

  // Which sheet a click opens follows from three things: whether the day is open for this person, the role, and what
  // the cell already holds.
  //
  // A cell Raptor owns always opens, at every stage and for either role, but
  // only ever onto the read-only sheet — a member who cannot edit anything
  // still deserves to be told why that particular cell is green and why
  // nothing here will change it.
  //
  // Deciding needs an existing bid to decide: a course, a sick day and an
  // empty cell are all things nobody asked for.
  // "Does a tap here open something" lives in `MatrixRows.tsx cellOpenable` (the
  // row's own body) — the comment block above is its rationale.

  // THE CLOSED DAYS DIM, WITH A SMALL LOCK ON THEIR DATE, WHILE ANYTHING IS OPEN (D1177's reading — "with nothing open
  // the grid shows as normal"). A member's view: the stretches from his today (D1211); nothing open for him — no dim.
  // A Set per store change rather than a predicate per cell (3 Sep 26): the
  // cells asked this ~18,000 times per build, once per person per day, when
  // the answer only varies by DAY — 365 answers. Also a stable row prop. The
  // role is a key too: the admin's member view changes the answer without a store change (the scenario designer's S34).
  const lockedCols = useMemo(() => {
    const out = new Set<string>()
    /* NOT FOR THE ADMIN — measured (22 Oct 26, M1's speed check): faded on his screen too, thousands of cells drawn at
       half strength slowed his tap on a cell about threefold on a desktop (0.77 s → 2.3 s, CPU 4×), and the open dates
       do not bind him; the green outline already shows him what is open. As before the open dates: a member's only. */
    if (role === 'admin') return out
    const visible = { open: openFrom(period, memberToday()) }
    if (!visible.open.length) return out
    for (const d of period.days) {
      let on = false
      for (const s of visible.open) if (s.from <= d.date && d.date <= s.to) { on = true; break }
      if (!on) out.add(d.date)
    }
    return out
    /* keyed on what it reads — the period (its open dates), the role and today (D1266: a new day replaces it) — never on
       every store change ([LW-MONTH-MEMO-UNPINNED], M3 §4) */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, role, memberToday()])
  const lockedDate = (date: string): boolean => lockedCols.has(date)

  // Feed the drag-select controller live state. A member drags on his own row at any time since the stages went
  // (D1177): a fill writes only his open days from today and counts the rest skipped; a Delete over days since closed
  // takes his own pending bids there (D1225). An admin drags anywhere.
  useLayoutEffect(() => { selCtxRef.current = {
    // A member drags only WITHIN their own row: the rectangle's rows come from
    // this list, so limiting it to the viewer keeps a member's drag on their
    // own row (a date range still selects freely along it) while an admin
    // drags across everyone (owner, 27 Aug 26). The write path refuses other
    // rows regardless; this is what keeps the SELECTION itself from spanning
    // rows a member could never fill, so no confusing "skipped" appears.
    order: () => rosterSequence()
      .filter(r => r.kind === 'person')
      .map(r => (r as { p: Person }).p.id)
      .filter(id => canEditRow(role, viewer, id)),
    dates: () => drawnDates,
    enabled: () => !arranging && !moveSel && !eventMoveSel,
    onSelect: s => {
      flyPickRef.current?.close()
      const was = selRef.current
      const left = was ? selFlushRef.current?.() ?? null : null
      const same = !!was && was.from === s.from && was.to === s.to && was.people.join() === s.people.join()
      setSelDrag(d => ({ no: d.no + 1, carry: same ? left : null }))
      setSel(s)
    },
    // Events are the admin's (the store refuses a member write anyway); a drag
    // along one event line opens the event sheet pre-set to that date span
    // (owner, 27 Aug 26). from === to (a one-cell drag) opens on the single day.
    eventsEnabled: () => role === 'admin' && !arranging && !moveSel && !eventMoveSel,
    onEventSelect: s => { flyPickRef.current?.close(); closeSel(); setEventEdit({ line: s.line, date: s.from, to: s.from === s.to ? undefined : s.to }) },
    // The Required rows are the admin's to type (the scheduler's command gate refuses a member anyway); a drag over
    // them opens the Required panel for the picked block (owner, D636, D637), and closes the people's-days panel.
    reqEnabled: () => role === 'admin' && !arranging && !moveSel && !eventMoveSel,
    onReqSelect: s => { closeSel(); flyPickRef.current?.pick(s) },
    // The days begin past the frozen block — the name/counter pair.
    //   No wrap means nothing to measure, and `0` would be a LIE the band could
    // act on — a real client-x at the screen's left edge. `-Infinity` is the
    // only value that reads as "no left band", and the `??` at the wiring site
    // cannot rescue it for us: `0` is not nullish, so it would pass straight
    // through (review, 6 Sep 26).
    leftEdge: () => { const w = wrapRef.current; return w ? w.getBoundingClientRect().left + frozenWidth(w) : -Infinity },
  } })

  const csOf = (id: string): string => displayRoster().find(p => p.id === id)?.callsign ?? id

  /* WINDOWS DRAWN OVER THE PAGE THAT IS UP (his look at M5b, 29 Oct 26 — D1503, D1506, and his ⚙ question): the grid card
     is hidden while the Balances or Approvals page stands in its place, so a window drawn inside it could not be seen there —
     OIL from those pages had to take the page down first (its ✕ then landed on the grid) and ⚙ opened nothing he could see.
     The windows the top row and those pages open are drawn on the Leave War's page instead, as the person window already is:
     over the grid, Approvals or Balances alike, and closing one leaves that page exactly as it was. */
  const drawnOnPage = (n: ReactNode) => createPortal(n, document.getElementById('page-leavewar') ?? document.body)
  return (
    <div className="stage">
      <div className="card" ref={cardRef}>
        {/* ONE compact row (owner, 5 Sep 26 — "all in 1 row to minimise row
            height space"): Manning · ⚙ · Rearrange on the left, OIL tracker on
            the right. The old "JAN – DEC 26 · 365 days · 50 people" line was
            dropped (owner, same day); the war's NAME still lives in the Period
            picker in the page chrome above, so nothing is stranded. */}
        {/* THE GRID'S OWN BAR (D1254 — the navigation as drawn in round 19): [▸ Manning | 1 red ›] · the open dates · … ·
            Legend, the same for everyone (`StageBar`, Chrome.tsx). ⚙ went up to the tab row's right end and OIL became a
            tab (Chrome.tsx `Topbar`); Rearrange moved into ⚙ (its "Done" rides this bar while it is on). The zoom pair
            went when pinch to zoom replaced it ([LW-PHONE-PINCH-ZOOM], D1228, D1276). */}
        {/* the day panel (M3 batch 6): its open day is its own (DayPanel.tsx) — this grid never repaints for it */}
        <DayPanelHost />
        <div className="card-hd">
          {/* THE BUBBLE, ALWAYS AT THE FOOT OF THE SCREEN (his D1358): in the colour of the worst level it names (D1344), its
              rows in the bid window's day-line form, each pair in its colour (D1360, D1364 — "This bid: Available P 27 →
              26"), with Show › only while the Manning rows are out of view; a screen reader hears the same words */}
          {bubble && (
            <div className={`mn-foot mnb-${bubble.lv}`} data-level={bubble.lv} role="status" aria-label={bubble.text} data-testid="manning-bubble"
              style={bubble.lift ? { bottom: `${bubble.lift + 12}px` } : undefined}>
              <span className="mn-words" data-testid="manning-bubble-text" aria-hidden="true">
                <span className="mn-lead">{bubble.lead}:</span>{' '}
                {bubble.pairs.map((p, i) => (
                  <span key={p.label} className="mn-pairwrap">
                    {i > 0 && <span className="dl-dot" aria-hidden="true"> · </span>}
                    <span className={`mn-pair mnp-${p.lv}`} data-testid="manning-bubble-pair">{p.label} {p.fig}</span>
                  </span>
                ))}
              </span>
              {bubble.show && <button type="button" className="mn-show" data-testid="manning-bubble-show" onClick={showManning}>Show ›</button>}
            </div>
          )}
          <StageBar
            manningOpen={countsOpen || (arranging && role === 'admin')}
            onManning={toggleManning}
            extra={
              <>
                {arranging && role === 'admin' && (
                  /* THE ONE WAY OUT OF REARRANGE (owner, 6 Sep 26 — the toggle is the way in and out; D1254 put the way in
                     inside ⚙): lit while the drag handles are on, a tap leaves */
                  <button
                    className="rtbtn on"
                    data-testid="roster-arrange"
                    aria-pressed="true"
                    aria-label="Finish rearranging the roster"
                    title="Finish rearranging — tap to leave"
                    onClick={() => setArranging(false)}
                  >
                    {/* "Done" in words at every width (D1275 — on a phone too, narrowing D1019's short words for this one
                        button): its own class, never the droppable `.rtlbl` the phone hides */}
                    {/* the typed ⇅ is the app's drawn Reorder mark (owner D1703, 5 Nov 26) */}
                    <ReorderIcon /><span className="rtword"> Done</span>
                  </button>
                )}
                {/* No − / + here any more: the grid is pinched (a desktop: Ctrl+scroll), owner D1276 / D1228 — they went
                    once the pinch carried the frozen date row with the grid. Should his iPhone look find the frozen row
                    off its columns after a pinch, they come back before merge (D1282's reading). */}
              </>
            }
          />
        </div>
        {/* The on-grid REARRANGE BAR (3 Sep 26: "⠿ Rearranging — drag people…",
            Auto-sort, Done) is GONE (owner, 6 Sep 26 — "delete this whole blue
            section when rearrange is selected. Auto sort will be removed"). The
            header toggle above is the way in and out; the store's
            `autoSortRoster` stays for the tests and a future home. Don't bring
            the strip back — it cost a row of height on a phone for a sentence.
            `mx-arranging` (admin Rearrange) widens the frozen NAME column by the
            grip's footprint so callsigns read whole beside the ⠿ (owner, same
            day — "the CS/name will not be causing the puck names to be
            shortened … same as before rearrange was selected"): a class on this
            wrapper, like `mx-banded`, which the same tap already toggles on a
            phone — one restyle per mode change, never per frame. */}
        <div
          className={`mx-outer${bandActive && bandTop != null ? ' mx-banded' : ''}${sdaActive ? ' lw-sda' : ''}${pinSda ? ' lw-pinsda' : ''}${arranging && role === 'admin' ? ' mx-arranging' : ''}`}
          ref={mxOuterRef}
        >
        <div
          className="mx-wrap"
          ref={wrapRef}
          onScroll={onWrapScroll}
        >
          <table className={`mx${smallCls}`} style={zoomStyle}>
            {/* THE ROW ORDER IS THE OWNER'S (18 Aug 26, arrows on a
                screenshot): counts first, then the month buttons, then the
                callsign + dates header, then the event rows, then the roster.
                The header row is a tbody (`.mxhead`), not a thead — CSS
                paints a thead at the TOP of the table wherever it sits in
                the DOM, which would undo this whole arrangement. */}
            {/* Collapsed away on the view toggle, but always shown while an
                admin is Rearranging — that is where the per-row reorder / delete
                controls live, and hiding the block would hide them too. */}
            {/* The month strip, now a row of the grid so it sits between the
                counts and the header (owner's arrows). The buttons live in a
                sticky two-column cell and overflow visibly across the fill
                cell — the grphd technique — so they stay pinned to the left
                edge while the year scrolls under them. */}
            <tbody className="mstripe">
              <tr>
                <td className="mstick" colSpan={2} ref={mstickRef} style={stripH ? { height: stripH } : undefined}>
                  {/* The strip cancels the grid's zoom (6 Sep 26): it is
                      navigation chrome, not grid content, and once a phone
                      opened one step out its 9px labels rendered at ~7px and
                      "MAR"/"NOV" clipped on a 360px phone. Nested `zoom`
                      multiplies, so 1/zoom here puts the strip back at natural
                      size at every step; `stripH` still divides by the grid's
                      zoom because the cell it sizes is in the grid's units. */}
                  <div className="mstrow" ref={mstrowRef} style={zoom !== 1 ? { zoom: 1 / zoom } : undefined}>
                    <div className="months" data-testid="month-strip" ref={monthsRef}>
                      {months.map(m => (
                        <button
                          key={m.first}
                          className={`mjump${m.label === inViewRef.current ? ' on' : ''}`}
                          data-testid={`month-${m.label.replace(' ', '-')}`}
                          aria-current={m.label === inViewRef.current ? 'true' : undefined}
                          title={`Jump to ${m.label}`}
                          onClick={() => jumpTo(m.first, true)}
                        >
                          {/* A period across two years writes "JAN 29"; on a phone the year stands under the month
                              ([LW-MONTHSTRIP-TWO-YEARS]: side by side, twelve of them ran past the screen's right edge) */}
                          {m.label.includes(' ') ? <><span className="mjm">{m.label.slice(0, 3)}</span><span className="mjy"> {m.label.slice(4)}</span></> : m.label}
                        </button>
                      ))}
                    </div>
                    {/* The zoom pair used to ride the end of this strip
                        (phone-only); it moved to the counter block's top row
                        after OIL (owner, 6 Sep 26), which is what freed the
                        strip to hold all twelve months on ONE line on a phone. */}
                  </div>
                </td>
                <td className="mfill" colSpan={dayCols} />
              </tr>
            </tbody>
            <tbody className="mxhead" ref={headRef}>
              {headerRow(true)}
            </tbody>
            {/* THE MANNING ROWS STRAIGHT UNDER THE DATES (D1256, 22 Oct 26 — "G1 as recommended"): every Manning figure reads
                straight down from its date; the Event rows, then the people, follow. They stood above the month buttons until
                M2 (the owner's arrows of 18 Aug 26); D665's four rows stay at the block's foot. */}
            {(countsOpen || (arranging && role === 'admin')) && (
              <CountRows
                verdicts={verdicts}
                dates={drawnDates}
                order={manningBlockOrder()}
                arranging={arranging}
                admin={role === 'admin'}
                onInfo={setManningInfo}
                onRowDragStart={(e, ruleId) => startRowDrag(e, ruleId, MANNING_DRAG)}
                draggingId={draggingId}
                dragOver={dragOver}
                dragAfter={dragAfter}
                padL={padL}
                padR={padR}
                phL={phL}
                phR={phR}
                onRowsChange={onArchiveChange}
                /* THE FOUR FIXED ROWS OF THE MANNING BLOCK — Required P and W, Available P and W (the Inputs / SANS
                   redesign, plan §3.3; owner D665, 8 Oct 26: "I'm going with B"). They subscribe THEMSELVES to the
                   plan's and the war's signals; a figure that widens a day column asks for the same re-measure the
                   Archive rows did — which also re-places the open-bidding outline,
                   measured off the dates BELOW this block (the two things he circled on the hand-drawn picture: the
                   gate e2e/leavewar.spec.ts checks both in a real browser).
                     AND THE COUNTERS STAND AMONG THEM WHERE THE ADMIN PUTS THEM (D674, 8 Oct 26): CountRows hands its
                   rows over in runs and FlyRows draws each run above, between or below its four. In Rearrange each of
                   the four is a place to drop (the same `data-mrow` the counters carry, so MANNING_DRAG hit-tests
                   them with no second machine) and shows the landing bar from the drag state below. */
                fixed={runs => (
                  <FlyRows
                    days={drawnDays} admin={role === 'admin'} padL={padL} padR={padR} phL={phL} phR={phR}
                    onWiden={onArchiveChange} pickApi={flyPickRef} onEditAvail={editAvail}
                    runs={runs} arranging={arranging && role === 'admin'} dragOver={draggingId ? dragOver : null} dragAfter={dragAfter}
                  />
                )}
              />
            )}
            {/* Above the roster, below the header — an event is the REASON a
                day is thin, so it reads right under the date it explains. */}
            <EventRows
              days={drawnDays}
              bands={period.bands}
              defs={eventDefs}
              rows={eventRows}
              editable={role === 'admin'}
              /* ONE MOVE AT A TIME (Astra's final read, 1, 27 Sep 26): with a chip picked up, a tap on an event row opened
                 its sheet, whose Move started a SECOND move — and one click then moved both. While any move is on, the
                 event rows open nothing. */
              onEdit={(line, date) => { if (moveSel || eventMoveSel) return; setEventEdit({ line, date }) }}
              /* a FILLED cell: the small box, for everyone — and nothing while a move is on (a landing opens neither a
                 box nor a sheet). 240 is `.evpeek`'s own width; a second tap on the same cell closes it. */
              onPeek={(line, date, el) => {
                if (moveSel || eventMoveSel) return
                const tid = el.getAttribute('data-testid') ?? ''
                /* 145: a phone's tall buttons under a name of two lines. It only picks the side: above, the box hangs by its FOOT from the event's top, so its true height never matters */
                const r = el.getBoundingClientRect(), p = popAt(r, 240, 145), over = p.y < r.top
                setEvPeek(cur => (cur && cur.tid === tid ? null : { line, date, tid, x: p.x, y: over ? r.top - 6 : p.y, over }))
              }}
              padL={padL}
              padR={padR}
              phL={phL}
              phR={phR}
            />
            <tbody className="mxbody" ref={rosterBodyRef}>
              {(() => {
                // The roster in DISPLAY order (owner, 18 Aug 26): the admin's
                // hand-order, or the categorised default. A group heading is
                // emitted at every top-level boundary, and a CAT sub-heading
                // inside an ops group — the sub-heading is desktop-only in CSS,
                // per the owner ("if it takes up too much space on mobile…").
                //
                // FILTERED to the visible month window (owner, 19 Aug 26 —
                // rowInWindow above): the heads/counts below derive from the
                // filtered list, so an emptied group takes its heading with
                // it. visWindow '' (jsdom, first paint) shows everyone.
                const roster = displayRoster().filter(p => rowInWindow(p, visWinRef.current, rowSpans))
                const span = 2 + dayCols
                let prevG: string | null = null
                let prevCat = ''
                return roster.map(p => {
                  const g = homeOf(p)
                  const heads: ReactNode[] = []
                  if (g !== prevG) {
                    const n = roster.filter(x => homeOf(x) === g).length
                    heads.push(
                      <tr key={`grp-${g}`} className={`grp ${groupClass(g)}${folded.has(g) ? ' folded' : ''}${draggingId === g ? ' dragging' : ''}${dragOver === g && draggingId !== g ? (dragAfter ? ' dragover after' : ' dragover') : ''}`} data-testid={`group-${g}`} data-grow={arranging && g !== OTHER_ID && g !== SANS_GROUP_ID ? g : undefined}>
                        {/* The label sits in a sticky td spanning only the two
                            frozen columns — the SAME technique .who/.bal use —
                            so it stays pinned to the left as the year scrolls;
                            its text overflows visibly over the empty fill cell
                            beside it. (A sticky div inside a full-width colSpan
                            td does not stick — it rides off to the right.)

                            The TD is the fold target, not the div inside it:
                            `.grphd-in` is deliberately `width: 0` (it must add
                            no min-width, or the frozen callsign column grows to
                            fit "Personnel · N"), and a zero-width control cannot
                            be tapped. Same reasoning as the balance cell, where
                            the td is the target so a nested button cannot cost
                            the column its number. */}
                        <td
                          className="grphd"
                          colSpan={2}
                          data-testid={`groupfold-${g}`}
                          role="button"
                          tabIndex={0}
                          aria-expanded={!folded.has(g)}
                          aria-label={`${labelOfGroup(g)} — ${folded.has(g) ? 'show' : 'hide'} these rows`}
                          title={folded.has(g) ? `Show the ${labelOfGroup(g)} rows` : `Hide the ${labelOfGroup(g)} rows`}
                          onClick={() => toggleFold(g)}
                          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFold(g) } }}
                        >
                          <div className="grphd-in">
                            {/* The category-heading drag grip (owner, 3 Sep 26 —
                                reorder the blocks on the grid). Only while
                                rearranging, and only for a movable group (not the
                                auto SANS group, not Everyone-else). Its pointerdown
                                starts the drag and its click is swallowed, so a tap
                                on the grip never folds the group. */}
                            {arranging && g !== OTHER_ID && g !== SANS_GROUP_ID && (
                              <span
                                className="ghd-grip"
                                data-testid={`gdrag-${g}`}
                                title={`Drag to move ${labelOfGroup(g)}`}
                                style={{ touchAction: 'none' }}
                                onPointerDown={e => { e.stopPropagation(); startRowDrag(e, g, GROUP_DRAG) }}
                                onClick={e => e.stopPropagation()}
                              >⠿</span>
                            )}
                            <span className="gsw" aria-hidden="true" style={groupColorOf(g, groupColors) ? { background: groupColorOf(g, groupColors) } : undefined} />
                            <span className="gcar" aria-hidden="true">{folded.has(g) ? '▸' : '▾'}</span>
                            <span className="gname">{labelOfGroup(g)}</span>
                            <span className="gcount">· {n}</span>
                          </div>
                        </td>
                        <td className="grpfill" colSpan={span - 2} />
                      </tr>,
                    )
                    prevG = g
                    prevCat = ''
                  }
                  /* Folded: the heading stands alone and everything under it is
                     dropped (owner, 28 Aug 26). The first person of the group
                     still emits the heading collected above; the rest emit
                     nothing. `rosterSequence` applies the identical filter, so
                     the frozen overlay folds in lockstep. */
                  if (folded.has(g)) {
                    return heads.length ? <Fragment key={p.id}>{heads}</Fragment> : null
                  }
                  const cat = (g === 'OPSP' || g === 'OPSW') ? opsCatOf(p) : ''
                  if (cat && cat !== prevCat) {
                    heads.push(
                      <tr key={`sub-${g}-${cat}`} className="catsub" data-testid={`subcat-${g}-${cat}`}>
                        <td className="catsub-in" colSpan={2}>CAT {cat}</td>
                        <td className="catsub-fill" colSpan={span - 2} />
                      </tr>,
                    )
                    prevCat = cat
                  }
                  return (
                    <Fragment key={p.id}>
                      {heads}
                      {/* The row itself is a memoised component (3 Sep 26):
                          opening a sheet, hovering a chip or dragging a row
                          used to rebuild all ~18,000 cells; now only a row
                          whose own inputs changed repaints. Every store
                          change still repaints every row via `version`. */}
                      <PersonRow
                        p={p}
                        version={version}
                        period={period}
                        monthDays={drawnMonthDays}
                        grid={grid}
                        states={states}
                        views={views}
                        recs={curRecs}
                        role={role}
                        viewer={viewer}
                        deciding={deciding}
                        movedShown={movedShown}
                        shown={shown}
                        evKind={evKind}
                        lockedCols={lockedCols}
                        quals={qualsOf.get(p.id) ?? NO_QUALS}
                        me={p.id === viewer}
                        arranging={arranging}
                        dragging={draggingId === p.id}
                        over={draggingId && dragOver === p.id && draggingId !== p.id ? (dragAfter ? 'dragover after' : 'dragover') : ''}
                        api={rowApi}
                        padL={padL}
                        padR={padR}
                        phL={phL}
                        phR={phR}
                      />
                    </Fragment>
                  )
                })
              })()}
            </tbody>
          </table>
          {/* The open-dates outline, one box per open stretch (see measureBidBox). Siblings of the table inside
              `.mx-wrap`, so they scroll sideways with the grid; none unless something is open and laid out. */}
          {bidBoxes.map(b => (
            <div
              key={b.key}
              className={`lw-bidbox${b.cutL ? ' cut-l' : ''}${b.cutR ? ' cut-r' : ''}`}
              data-testid="bid-box"
              data-from={b.key}
              aria-hidden="true"
              style={{ left: b.left, top: b.top, width: b.width, height: b.height }}
            />
          ))}
          {/* the line where each month starts (D3024) — placed by `placeMonthLines`, never by React */}
          <div className="lw-monthlines" data-testid="month-lines" aria-hidden="true" ref={monthLinesRef} />
        </div>
        {/* The phone's frozen header — the fixed mirror described above the
            sticky machinery. Sits under the top bar (z 55 < the bar's 60 and
            the sheets' 79/80) and never renders in jsdom, where nothing has
            a height to scroll past. */}
        {stuck && ((s: { top: number; left: number; width: number; cols: number[] }) => {
          // The measured widths are visual px (they include the zoom), and the
          // mirror table wears the same zoom so its text sizes match — so its
          // layout widths are the measurements divided back out, or the zoom
          // would apply twice.
          const table = (extra: string) => {
            const cols = s.cols
            return (
              <table
                className={`mx${extra ? ' ' + extra : ''}${smallCls}`}
                style={{ tableLayout: 'fixed', width: cols.reduce((a, b) => a + b, 0) / zoom, ...(zoomStyle ?? null) }}
              >
                <colgroup>
                  {cols.map((w, i) => (
                    <col key={i} style={{ width: w / zoom }} />
                  ))}
                </colgroup>
                <tbody className="mxhead">
                  {headerRow(false)}
                </tbody>
              </table>
            )
          }
          return (
            <div
              className="mxfixed"
              data-testid="sticky-head"
              style={{ top: s.top, left: s.left, width: s.width }}
            >
              {/* The scrolling layer. In the JS-mirror fallback this is a real
                  horizontal scroller (matrix.css) and `syncMirror` writes its
                  scrollLeft. In the scroll-driven path (`.lw-sda`) it does not
                  scroll — the `.mxfixed-anim` table inside is TRANSLATED by the
                  grid's scroll timeline on the compositor, so it stays glued to
                  the grid during a fling with no main-thread follow. */}
              <div className={`mxfixed-scroll${sdaActive ? ' mxfixed-track' : ''}`} ref={mirrorRef}>
                {table(sdaActive ? 'mxfixed-anim' : '')}
              </div>
              {/* The bar's frozen LEFT columns. Drawn in the scroll-driven path; in the JS-mirror path too since D1287 (the
                  fix read's finding 4), where its scroller keeps sticky corner cells of its own — this copy stands over them,
                  the same pixels at rest, and is what a pinch holds at the left edge while that scroller stretches.
                  A translated table cannot keep `position: sticky`, so the
                  callsign + counter columns are drawn as a static copy pinned
                  over the left and clipped to their own width; the day columns
                  translate UNDER it. It is the tappable/opaque copy (the counter
                  picker still works while scrolled); the scrolling layer's own
                  who/bal are made pointer-events:none in matrix.css so taps land
                  here, and this copy is aria-hidden so the scrolling layer stays
                  the single accessible one. */}
              {(
                <div
                  className="mxfixed-frozen"
                  aria-hidden="true"
                  /* VISUAL px, NOT divided by the zoom (owner's iPhone, 6 Sep 26 —
                     the stuck bar showed the hatched filler / "MON 27" / "JAN 01"
                     right after LVE BAL, out of step with the grid). This box is
                     a plain div beside the track, outside any zoomed table — only
                     the <col>s INSIDE it live in zoomed space and take the
                     division. Divided, it was 25% too wide at the phone's 0.8
                     (131px against the grid's 107) and revealed the copy's third
                     cell; at 1.2 it would clip the balance column. Latent since
                     the zoom shipped, surfaced by the one-step-out default. */
                  style={{ width: (s.cols[0] || 0) + (s.cols[1] || 0) }}
                >
                  {table('')}
                </div>
              )}
            </div>
          )
        })(stuck)}
        {/* The frozen roster columns, drawn once. Sibling of `.mx-wrap`, not a
            child — a child would ride the sideways scroll it exists to sit out.
            aria-hidden and its buttons out of the tab order: the REAL columns
            underneath (scrolled off to the left, still in the DOM) keep the
            testids, focus order and screen-reader seat; this copy only has to
            be tappable where the year has scrolled the real ones away. */}
        {bandActive && (
          <div
            className="mxband"
            ref={bandRef}
            aria-hidden="true"
            data-testid="frozen-cols"
            style={{ top: bandTop ?? 0, ...(bandTop == null ? { visibility: 'hidden' as const } : null) }}
          >
            <table className={`mx${smallCls}`} style={zoomStyle}>
              <tbody className="mxbody">
                {rosterSequence().map(item => {
                  if (item.kind === 'group') return (
                    /* The overlay's own copy of the heading, and it carries the
                       fold handler too: once the year has scrolled sideways the
                       overlay is `pointer-events: auto` and is the copy the
                       reader can actually tap (the real heading has slid away
                       under it). No role/tabIndex here — the whole band is
                       aria-hidden and the real heading above is the accessible
                       control. */
                    <tr key={`b-grp-${item.g}`} data-band-key={`group-${item.g}`} className={`grp ${groupClass(item.g)}${folded.has(item.g) ? ' folded' : ''}`}>
                      {/* eslint-disable-next-line react-doctor/click-events-have-key-events -- the frozen copy is hidden from the keyboard and screen readers on purpose (aria-hidden, above); the real heading under it is the accessible control, with its own Tab stop and Enter / Space */}
                      <td className="grphd" colSpan={2} onClick={() => toggleFold(item.g)}>
                        <div className="grphd-in">
                          <span className="gsw" style={groupColorOf(item.g, groupColors) ? { background: groupColorOf(item.g, groupColors) } : undefined} />
                          <span className="gcar">{folded.has(item.g) ? '▸' : '▾'}</span>
                          <span className="gname">{item.label}</span>
                          <span className="gcount">· {item.n}</span>
                        </div>
                      </td>
                    </tr>
                  )
                  if (item.kind === 'catsub') return (
                    <tr key={`b-sub-${item.g}-${item.cat}`} data-band-key={`subcat-${item.g}-${item.cat}`} className="catsub">
                      <td className="catsub-in" colSpan={2}>CAT {item.cat}</td>
                    </tr>
                  )
                  const p = item.p
                  /* the row's own two lines, from the one engine (MatrixRows.tsx nameLines — the readers' builder's leftover) */
                  const lines = nameLines(p.id, period)
                  return (
                    // `data-band-id`, NOT a testid: the real row keeps `row-…`
                    // and `bal-…`, and two nodes answering one testid would
                    // break every query that expects the one real match. e2e
                    // still needs to find a given person in the overlay to prove
                    // it lines up with — and stays put over — the real row.
                    // The SAME `<FigureCell>` as the real cell (no testid — the
                    // overlay never answers one) so the phone's frozen copy
                    // shows the two-line box too, and the two cannot drift.
                    <tr key={`b-${p.id}`} data-band-id={p.id} data-band-key={`row-${p.id}`} className={p.id === viewer ? 'me' : undefined}>
                      <td className="who">
                        <div className="whorow">
                          <button className="whoedit" tabIndex={-1} onClick={() => openWho(p.id)}>
                            {namePuck(p)}
                          </button>
                        </div>
                      </td>
                      <FigureCell
                        figure={shown}
                        lines={lines}
                        personId={p.id}
                        extraClass="bal act"
                        dataFig={shown.id}
                        dataPerson={p.id}
                        onClick={() => openWho(p.id)}
                      />
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {/* THE LIFT FRAME (owner, 6 Sep 26): one box round a picked-up row, and
            the flash where it lands — src/ui/lift.ts. Last in the outer so it
            paints over the band; a constant className, so React
            never touches it after mount. */}
        <div className="lift-frame" data-testid="lift-frame" aria-hidden="true" ref={liftRef} />
      </div>
      </div>

      {/* The desktop horizontal scrollbar, fixed to the foot of the SCREEN
          (owner, 22 Aug 26). A proxy for `.mx-wrap`'s own scrollbar, which
          rides the bottom of a year-tall grid out of reach; its `left`/`width`
          overlay the grid and the inner spacer is as wide as the grid content
          so the browser sizes the thumb. Shown only while the real scrollbar
          is below the fold. Never in jsdom or on a phone — Matrix mounts it
          off a live desktop measurement. */}
      {hbar && (
        <div
          className="mx-hbar"
          data-testid="hscroll"
          ref={hbarRef}
          style={{ left: hbar.left, width: hbar.width }}
          onScroll={onHbarScroll}
        >
          <div className="mx-hbar-in" style={{ width: hbar.scrollW }} />
        </div>
      )}

      {/* Rendered outside `.mx-wrap` on purpose: that wrapper scrolls, and a
          sheet inside it would be clipped by its own scroller. Keyed by the
          cell so opening a second one remounts rather than carrying the
          first's portion choice across. */}
      {/* A member's remarks editor wins FIRST where it applies (his own approved leave, any day — D418 narrowed) — even
          over the Raptor sheet, because the note lives on the same Raptor row the read-only sheet would only point at. */}
      {open && listOpen && (
        <DayListSheet
          key={`dl-${open.id}-${open.date}`}
          personId={open.id}
          callsign={open.callsign}
          date={open.date}
          view={openView!}
          role={role}
          viewer={viewer}
          period={period}
          /* ONE RECORD, PICKED BY ITS ID (owner, D266 — "the same move modality and I can choose what to move"): the list
             closes and the grid's move mode carries exactly that record — no date box — by the same machine and landing
             rules as a single chip and a block (D262) */
          onMove={rec => {
            closeSel()
            close()
            setEventMoveSel(null); setEventMovePreview(null)
            setMoveSel({ people: [rec.personId], from: rec.date, to: rec.date, cells: [{ personId: rec.personId, date: rec.date }], only: [rec] })
          }}
          onClose={close}
          onHold={() => setListHeld(openKey)}
          onRelease={() => setListHeld(k => (k === openKey ? null : k))}
          note={keptNote && keptNote.key === openKey ? keptNote.text : undefined}
        />
      )}
      {open && canRemark && (
        <RemarksSheet
          key={`rmk-${open.id}-${open.date}`}
          callsign={open.callsign}
          personId={open.id}
          row={remarkRow}
          code={grid[open.id]?.[open.date] ?? ''}
          onClose={close}
        />
      )}
      {/* Raptor's ownership is checked next and short-circuits both other
          sheets. That cell is approved elsewhere: offering a picker or a
          decision on it would offer an action the store will refuse, which
          is worse than offering nothing. */}
      {open && !listOpen && !canRemark && lockedOnWar(openView) && !openFreeHalf && !openWorkOnly && !openHeld && (
        <RaptorSheet
          callsign={open.callsign}
          date={open.date}
          /* its documents, read only (M3 7.3 — D1150): changed on the Inputs page, where it was filed */
          docNames={rowDocIds(leaveInputAt(open.id, open.date, grid[open.id]?.[open.date])).map(id => docGet(id)?.name ?? 'document')}
          onDoc={() => openInputDocs(leaveInputAt(open.id, open.date, grid[open.id]?.[open.date]))}
          code={grid[open.id]?.[open.date] ?? ''}
          /* An OIL credit the app earned opens here too, and it is not leave
             from the Inputs page — the sheet says which it is, and reads the
             credit back in the same three lines as everywhere else. */
          creditShown={openAnyCredit && !openAnyCredit.award
            ? {
              code: openAnyCredit.code,
              days: openAnyCredit.days,
              note: openAnyCredit.note,
              giver: creditGiver({ auto: true, ...(openAnyCredit.via ? { via: openAnyCredit.via } : {}) }),
              spans: openAnyCredit.spans,
              via: openAnyCredit.via,
              ...(openAnyCredit.half ? { half: openAnyCredit.half } : {}),     // an HO's half (D1164)
            }
            : null}
          onClose={close}
        />
      )}
      {/* HIS OWN OIL AWARD, READ ONLY (owner, D261, 27 Sep 26), wherever the bid sheet will not open for him — a day not
          open for him. Where it does open its foot reads the award back already, so this stands aside. */}
      {open && !listOpen && !canRemark && openCredit && ownAwardAlone(openView, viewer, open.id)
        && !bidOpenOn(open.id, open.date) && (
        <AwardSheet
          callsign={open.callsign}
          date={open.date}
          award={{ code: openCredit.code, days: openCredit.days, note: openCredit.note, giver: openCredit.givenBy ?? '', entered: openCredit.enteredName, ...(openCredit.half ? { half: openCredit.half } : {}) }}
          onClose={close}
        />
      )}
      {/* A MEMBER'S TAP ON HIS OWN ROW, ON A DAY NOT OPEN FOR HIM (D1176, D1225; drawn r7-08, r7-09): the closed note — or,
          where his own pending bid stands, that note with its Delete. Never a dead tap, never a bid window that then
          refuses. Last in line: his remarks, a leave filed on the Inputs page, his own award and the day's list each
          answer first, as before. The posting days (before he joined, after he left) are his too. */}
      {open && !listOpen && !canRemark && role !== 'admin' && canEditRow(role, viewer, open.id)
        && !bidOpenOn(open.id, open.date)
        && !lockedOnWar(openView)
        && !(openCredit && ownAwardAlone(openView, viewer, open.id)) && (
        <ClosedNoteSheet
          key={`cn-${open.id}-${open.date}`}
          personId={open.id}
          callsign={open.callsign}
          date={open.date}
          pending={ownPendingOnClosedDay(open.id, open.date)}
          onClose={close}
        />
      )}
      {/* The drag-selection sheet — batched fill / decide / delete / move over
          the whole rectangle (owner, 27 Aug 26). Independent of the single-cell
          `open`; a drag never sets `open`. */}
      <OilLeftNote visit={getState().currentId} />
      {sel && !selLeft && (
        <SelectSheet
          flushRef={selFlushRef}
          /* a NEW drag while the panel is up replaces what it acts on (D642) — and starts it afresh, the same cells dragged
             again too: a Delete armed for the old block, or a below-zero ask, must not carry over to the new one */
          key={selDrag.no}
          carry={selDrag.carry}
          sel={sel}
          people={csOf}
          /* the ask before a fill takes anyone below zero (D418) */
          wouldLeave={balanceAfter}
          dayLine={bidDayLine}
          role={role}
          canDecide={canDecide(role)}
          /* never on a deleted man (his posting is final — [POST-OUT-OUTCOMES], Fable F3) */
          onPostOut={role === 'admin' && !sel.people.some(id => people.find(p => p.id === id)?.gone || postingLocked(id)) ? postOutOr : undefined}
          /* …and Post in, its twin, on the same terms as the one-day window's ([LW-DRAG-MORE-MENU], his D1326) */
          onPostIn={role === 'admin' && !sel.people.some(id => people.find(p => p.id === id)?.gone || postingLocked(id)) ? (pid, from) => postInOr(pid, from) : undefined}
          hasAccount={hasAccount}
          onMove={s => { setEventMoveSel(null); setEventMovePreview(null); setMoveSel(s) }}
          /* a PARTIAL write keeps the sheet up (keepOpen) so its "N written,
             M skipped" note is actually read — closing here killed the note
             in the same tap that set it (27 Aug 26 overnight find). On either
             exit below the sheet itself has already kept the words. */
          onDone={(_changed, keepOpen) => { if (!keepOpen) setSel(null) }}
          onClose={() => setSel(null)}
        />
      )}
      {/* Move mode: a slim banner. On desktop a ghost follows the mouse (from
          wireMove) and a CLICK lands the block at once; on phone a TAP stages
          the landing (`movePreview`) and the banner turns into Confirm/Cancel,
          since there is no hover to preview with and no undo. A refusal shows
          here and keeps the mode. The count is `movers` — the inputs present,
          not the raw rectangle. */}
      {moveSel && (
        <div className="mv-banner" data-testid="move-banner">
          <span className="mv-msg">
            {moveErr
              ? moveErr
              : movePreview
                ? `Move ${movers.length} ${movers.length === 1 ? 'entry' : 'entries'} here?`
                : `Tap a day to move ${movers.length} ${movers.length === 1 ? 'entry' : 'entries'}${stayWords(moveStays)}`}
          </span>
          {movePreview && (
            <button className="dchip confirm" data-testid="move-confirm" onClick={() => commitMove(movePreview)}>Confirm</button>
          )}
          <button
            className="dchip"
            data-testid="move-cancel"
            onClick={() => { const w = wrapRef.current; if (w) clearLanding(w); setMoveSel(null); setMovePreview(null) }}
          >Cancel</button>
        </div>
      )}
      {/* The EVENT move banner (owner, 31 Aug 26) — the same slim bar as the
          roster move, for the event picked up by "⇄ Move" in its small box. */}
      {eventMoveSel && (
        <div className="mv-banner" data-testid="event-move-banner">
          <span className="mv-msg">
            {eventMoveErr
              ? eventMoveErr
              : eventMovePreview
                ? 'Move this event here?'
                : 'Tap a day to move this event'}
          </span>
          {eventMovePreview && (
            <button className="dchip confirm" data-testid="event-move-confirm" onClick={() => commitEventMove(eventMovePreview)}>Confirm</button>
          )}
          <button
            className="dchip"
            data-testid="event-move-cancel"
            onClick={() => { const w = wrapRef.current; if (w) clearLanding(w); setEventMoveSel(null); setEventMovePreview(null) }}
          >Cancel</button>
        </div>
      )}
      {/* A posted-out cell an admin tapped: the ONE control it offers is Undo,
          and it short-circuits every bid/decision sheet below (owner, 18 Aug
          26). */}
      {open && !listOpen && !canRemark && openPostedOut && role === 'admin' && !openPerson?.gone && (
        <PostOutSheet
          callsign={open.callsign}
          date={open.date}
          /* openPostedOut already proves `to` is set — a greyed day is a day
             AFTER it. The sheet talks in the PO date (first day gone), which
             is the day after the stored last-day-in. */
          poFrom={addDays(openPerson!.to!, 1)}
          outcome={outcomeOf(openPerson) ?? 'none'}
          hasAccount={hasAccount(open.id)}
          noSans={noSansFrom(openPerson, addDays(openPerson!.to!, 1), outcomeOf(openPerson))}
          blockedFor={o => postingBlocked(open.id, o)}
          endsPlan={(o, from) => postingEndsPlan(open.id, o, from)}
          hasRun={(o, from) => postingRan(open.id, from, o)}
          /* [ONE-DOOR] (Fable F1 / Astra 2): archived on Admin → Users — Restore there is the one way back; the store's
             lock, installed by the sync, as the account and block lookups are (the war never reads Raptor's people) */
          lockedWhy={postingLocked(open.id)}
          /* a Delete's date moved to today or earlier asks twice before it is saved (D1102) — on the pass's own clock */
          deletesNow={postingRunsBy}
          refusedAt={d => postOutProblem(open.id, 'delete') || postingProblem(open.id, 'out', d)}
          onChange={(from, outcome) => postOutOr(open.id, from, outcome)}
          /* the archive the Post out made goes too (W5-F1); refused, with where to go, when a man on the roster now holds
             his callsign (D286 (1) — Fable's scenario 2: it closed and did nothing) */
          onUndo={() => { const why = undoPostOutProblem(open.id); if (why) return why; if (!undoPostOut(open.id)) return 'That did not save'; close() }}
          onClose={close}
        />
      )}
      {/* …and the mirror at the other end: a day BEFORE the person posted in,
          tapped by an admin. Same one-control shape as the post-out sheet,
          and it short-circuits the bid picker below exactly as that one does
          (owner, 20 Sep 26). A MEMBER tapping their own pre-joining day falls
          through to the picker instead, which is answer C's "filed or bid". */}
      {open && !listOpen && !canRemark && openNotYetArrived && role === 'admin' && !openPerson?.gone && (
        <PostInSheet
          callsign={open.callsign}
          date={open.date}
          /* openNotYetArrived already proves `from` is set. The sheet talks in
             the PI date itself — the first day they ARE here — where the
             post-out sheet has to add a day to the stored last-day-in. */
          piFrom={openPerson!.from!}
          /* D320: back from a posting — the day after his last earlier stint closed */
          backFrom={openPerson!.past && openPerson!.past.length ? addDays(openPerson!.past[openPerson!.past.length - 1].to, 1) : null}
          /* [ONE-DOOR] (the walk's design, Fable 4.2): archived on Admin → Users — read only, as the Post out sheet */
          lockedWhy={postingLocked(open.id)}
          onChange={from => postInOr(open.id, from)}
          onUndo={() => { setPostIn(open.id, null); close() }}
          onClose={close}
        />
      )}
      {/* An admin at `closed` can BOTH edit and decide, so the two are not
          mutually exclusive and the order between them matters. Deciding
          wins on a cell that holds a bid, because that is what the stage is
          for; the picker still opens on an empty one, so an admin can add
          leave to a closed sheet without a second control. */}
      {/* THE PERSON WINDOW (M5a — PersonWindow.tsx): a window that does not block, PORTALLED into the Leave War's own page so it
          stands over the Balances and Approvals pages too — the grid card it is drawn from is hidden behind those (the
          Balances builder's 1). A man with no row on the grid (a SANS man while SANS is off — B12, [LW-CLASH-ROWLESS-TAP])
          opens from his identity as the war would have it (sync.ts warIdentityIfHidden); his figures read the same engine.
          Keyed on the visit, so another man — or his own window opened again — is a fresh window. */}
      {who && whoPerson && createPortal(
        <PersonWindow
          key={`${who.id}|${who.since ?? ''}`}
          asked={who}
          person={whoPerson}
          since={who.since}
          hasRow={people.some(p => p.id === who.id)}
          onClose={() => setWho(null)}
          /* "0 ›": his OIL tracker, drawn over whatever page is up, which stays under it (D1503, D1506); the window shut so
             the tracker is not under it */
          onOil={pid => { setOilTracker({ person: pid }); setWho(null) }}
          /* a leave line: the grid at that day, the ring on it — Approvals' own way (its slim bar where its page was up); the
             OIL tracker shut; on a phone the window shut too, as it stands in the middle over the day */
          onGo={(pid, date) => {
            if (apprMode() === 'page') setApprMode('bar')
            if (balancesUp()) setBalancesUp(false)
            setOilTracker(null)
            ringCell(pid, date, apprMode() === 'bar' ? 76 : 0)
            if (phoneNow) setWho(null)
          }}
        />,
        document.getElementById('page-leavewar') ?? document.body,
      )}
      {/* The qualifications popover (owner, 3 Sep 26). A person wears only their
          CAT chip; this is where every other qualification shows, on a desktop
          hover or a phone tap of the chip. It ignores pointer events (never eats
          a tap) and is dismissed by the outside-pointer listener above. */}
      {qualPop && people.some(p => p.id === qualPop.id) && (() => {
        const p = people.find(x => x.id === qualPop.id)!
        const quals = shownQuals(p)
        return (
          <div className="qualpop" role="tooltip" data-testid="qualpop" style={{ left: qualPop.x, top: qualPop.y }}>
            <div className="qualpop-hd">{p.callsign} · quals</div>
            {quals.length
              ? (
                <div className="qualpop-list">
                  {quals.map(q => (
                    <span className="qualpill" key={q.label} style={{ background: q.color, color: inkFor(q.color) }}>{q.label}</span>
                  ))}
                </div>
              )
              : <div className="qualpop-none">No qualifications recorded</div>}
          </div>
        )
      })()}
      {/* The event box (plan §3.12): the full name the grid's short form stands for, its kind in its colour, its date
          or — for a merged band — its dates. Read from the store on every paint, so it can never show an event that
          has since been changed, and it goes when its event does. */}
      {evPeek && (() => {
        const band = bandAt(period.bands, evPeek.line, evPeek.date)
        const day = period.days.find(d => d.date === evPeek.date)
        const text = band ? band.text : day ? dayEvent(day, evPeek.line) : ''
        if (!text) return null
        const kind = (band ? band.kind : day ? dayEventKind(day, evPeek.line) : null) ?? classifyEvent(eventDefs, text)
        return (
          // eslint-disable-next-line react-doctor/prefer-html-dialog -- a <dialog> opens in the browser's top layer, above the Leave War's own stacking order, with its own backdrop and focus rules; this small box floats over the grid at the event tapped, layered on purpose
          <div className="evpeek" role="dialog" aria-label={text} data-testid="event-peek" style={{ left: evPeek.x, top: evPeek.y, transform: evPeek.over ? 'translateY(-100%)' : undefined }}>
            <div className="evpeek-name">{text}</div>
            <div className="evpeek-meta">
              {kind && <span className={`evpeek-kind ${kind}`} data-testid="event-peek-kind">{EVENT_KIND_WORDS[kind]}</span>}
              <span className="evpeek-when">{band ? shortSpan(band.from, band.to) : `${dayLabel(evPeek.date)} ${evPeek.date.slice(2, 4)}`}</span>
            </div>
            {/* MOVE ONLY MOVES, EDIT ONLY CHANGES (his D5012): nothing of an event is ever unsaved beside Move (no event window is open), so it has nothing to ask.
                It picks up the bar whole, else the one day tapped */}
            {role === 'admin' && (
              <div className="evpeek-acts">
                <button
                  className="evpeek-edit"
                  data-testid="event-peek-move"
                  onClick={() => { const { line, date } = evPeek; setEvPeek(null); setEventMoveSel({ line, from: band?.from ?? date, to: band?.to ?? date, name: text }) }}
                >
                  <span className="mvarr" aria-hidden="true">⇄</span>Move
                </button>
                <button
                  className="evpeek-edit"
                  data-testid="event-peek-edit"
                  onClick={() => { const { line, date } = evPeek; setEvPeek(null); setEventEdit({ line, date }) }}
                >
                  Edit
                </button>
              </div>
            )}
          </div>
        )
      })()}
      {/* The OIL tracker — everyone's balances, or one person's ledger. The
          person guard matches the sheets above: a row can go while it is up. */}
      {oilTracker && (oilTracker.person === null || people.some(p => p.id === oilTracker.person)) && drawnOnPage(
        <OilTracker
          key={oilTracker.person ?? '*'}
          person={oilTracker.person}
          onClose={() => setOilTracker(null)}
        />,
      )}
      {eventEdit && role === 'admin' && drawnOnPage(
        <EventSheet
          key={`${eventEdit.line}-${eventEdit.date}-${eventEdit.to ?? ''}-${eventEdit.fresh ? 'new' : ''}${eventEdit.presets ? 'presets' : ''}`}
          line={eventEdit.line}
          date={eventEdit.date}
          to={eventEdit.to}
          fresh={eventEdit.fresh}
          presets={eventEdit.presets}
          run={eventEdit.run}
          onSaved={(line, from) => setEvFresh(`${line}-${from}`)}
          onClose={() => setEventEdit(null)}
        />,
      )}
      {/* THE EVENTS LIST (D1500) — an admin's, as ⚙ Settings is; hidden while an event's window opened from it (or from
          the grid) is up, and back when that closes. "＋ Event" opens a new event on today's month (the period's first
          when today is outside it), its row found at Save. */}
      {eventsOpen && !eventEdit && role === 'admin' && drawnOnPage(
        <EventsSheet
          onClose={() => setEventsOpen(false)}
          fresh={evFresh}
          /* a run of one word on several days opens whole (the walk's F1); a merged band opens as it always has */
          onOpenEvent={l => setEventEdit(l.to > l.from && !getState().period.bands.some(b => b.line === l.line && b.from === l.from) ? { line: l.line, date: l.from, to: l.to, run: true } : { line: l.line, date: l.from })}
          onAdd={() => {
            const t = memberToday()
            setEventEdit({ line: 0, date: t >= period.start && t <= period.end ? t : period.start, fresh: true })
          }}
          onPresets={() => setEventEdit({ line: 0, date: period.start, presets: true })}
        />,
      )}
      {/* A manning row's explainer — every role's way in from the row's name;
          what it OFFERS (the amber/red fields) is derived from the role
          inside, so a role change while it is open cannot leave the fields
          on a member's screen. Keyed so switching rows resets the drafts. */}
      {manningInfo && (
        <ManningSheet
          key={manningInfo}
          ruleId={manningInfo}
          onClose={() => setManningInfo(null)}
          onEdit={id => { setManningInfo(null); setCounterEdit(id) }}
        />
      )}
      {/* The counter form — new counter (null) or a rework of one row's rule.
          Keyed so switching counters resets every draft field. */}
      {counterEdit !== false && role === 'admin' && drawnOnPage(
        <CounterForm key={counterEdit ?? 'new'} ruleId={counterEdit} onClose={() => setCounterEdit(false)} />,
      )}
      {/* The ⚙ SETTINGS sheet — all admin config (counters, event rows, Show
          SANS, the roster groups). Admin only at the affordance AND at every
          store writer it calls — the standing role doctrine. The who-wins list
          reorders through the one drag machine (the display order is dragged on
          the grid instead, see the category headings below). */}
      {settings && role === 'admin' && drawnOnPage(
        <SettingsSheet
          onClose={() => setSettings(false)}
          // + Counter opens the counter builder, a sheet of its own — close the
          // settings sheet so the two do not stack (both `.bidsheet`, same z-index,
          // so an open settings row would sit over the builder and eat its taps).
          onAddCounter={() => { setSettings(false); setCounterEdit(null) }}
          // Days… opens the scheduler's Days window on the month the grid is showing (the month strip's lit one),
          // through the war's one seam (sync.ts openDays); the sheet closes so it does not cover the window
          // rearranging is done on the grid: it comes up, whatever page Settings was opened over — from Approvals' slim bar the
          // grid is already up, and the visit is kept (the fresh read's finding 2)
          onRearrange={() => { setSettings(false); if (apprMode() === 'page') setApprMode('off'); setBalancesUp(false); setArranging(true) }}
          onEvents={() => { setSettings(false); setEventsOpen(true) }}
          onDays={() => {
            setSettings(false)
            const shown = months.find(m => m.label === inViewRef.current) || months[0]
            openDays(shown ? shown.first : period.start)
          }}
          onGroupDragStart={(e, id) => startRowDrag(e, id, GROUP_DRAG)}
          onPriorityDragStart={(e, id) => startRowDrag(e, id, GROUP_PRIO_DRAG)}
          draggingId={draggingId}
          dragOver={dragOver}
          dragAfter={dragAfter}
          // Reset order judges the men the grid DRAWS — the same test the rows below are filtered by
          // ([LW-SETTINGS-SMALL]); a changed window re-renders this component, so the sheet follows it
          shown={p => rowInWindow(p, visWinRef.current, rowSpans)}
        />,
      )}
      {/* a member may bid CLEARING leave after their own posting-out (owner
          answer C, 20 Sep 26) — the admin's tap there stays the PO sheet */}
      {open && !listOpen && !canRemark && (!openPostedOut || role !== 'admin') && (!openNotYetArrived || role !== 'admin') &&(!lockedOnWar(openView) || !!openFreeHalf || openWorkOnly || !!openHeld)
        && bidOpenOn(open.id, open.date) && (
        <BidPicker
          key={`${open.id}-${open.date}`}
          /* the approved leave's Remarks and Document, shown at once (his D1307 — "Note" went) */
          /* never on the free half beside a leave filed on the Inputs page: its words are the NEW bid's, and that leave is
             changed on the Inputs page (the fresh read's R1, round 3's check) */
          /* …and on a day filled from the Inputs page, his own leave's (D1552 — what his remarks window held, D1354); an admin
             reads the entry's words in its line there, as the note never let him change them here */
          approvedRow={openFreeHalf ? null : openHeld ? (openHeldOwn ? remarkRow : null) : adminNoteRow}
          callsign={open.callsign}
          personId={open.id}
          date={open.date}
          current={grid[open.id]?.[open.date] ?? ''}
          dates={dates}
          /* Item D: only the free half is on offer, and the sheet says what
             holds the other one. */
          onlyPortion={openFreeHalf}
          approvedWhole={openApprovedSpans}
          heldBy={openFreeHalf ? boxText(grid[open.id]?.[open.date] ?? '') : undefined}
          heldDays={openHeldLines}
          /* the one entry holding the day whole — an entry of several days opens whole from it (his D1563, D1565) */
          heldEntry={openHeld && openHeld.held.length === 1 ? openHeld.held[0]!.c.id : null}
          noLeave={!!openHeld?.noLeave}
          heldLeave={openHeldLeave}
          heldOther={openFreeHalf ? heldCommitment(openView, openFreeHalf) : null}   /* the box's own word, "LL" — the half said in words (round 3, D1331) */
          /* Admin-only: post this person out (owner, 18 Aug 26; any date and
             the archive switch, 19 Aug 26). The store sets their posting-out
             date; the greyed boxes and the manpower exclusion follow from it,
             and sync.ts's auto-archive pass reads the switch. */
          /* [ONE-DOOR]: not for a man archived on Admin → Users — his postings are read only there (the walk's pictures,
             27 Sep 26: the button could only be refused, and then said so twice); leave and OIL still place */
          onPostOut={role === 'admin' && !openPerson?.gone && !postingLocked(open.id)
            ? (from, outcome) => { const why = postOutOr(open.id, from, outcome); if (why) return why; close() }
            : undefined}
          hasAccount={hasAccount(open.id)}
          blockedFor={o => postingBlocked(open.id, o)}
          endsPlan={(o, from) => postingEndsPlan(open.id, o, from)}
          /* Admin-only, the mirror of the above (owner, 20 Sep 26): the first
             day they ARE in the squadron. */
          onPostIn={role === 'admin' && !openPerson?.gone && !postingLocked(open.id)
            ? from => { const why = postInOr(open.id, from); if (why) return why; close() }
            : undefined}
          /* Admin-only: record that he WORKED this day and earned OIL (owner,
             20 Sep 26). ANY day — the weekend/public-holiday rule belongs to
             the automatic pass that reads the published schedule, not to a
             credit the squadron types itself. Hours are read the way every
             other time box in the app is (`08:00`, `8:00`, `0800`, `800`);
             blank means the whole day. */
          credit={role === 'admin' && openCredit
            ? { code: openCredit.code, days: openCredit.days, note: openCredit.note, givenBy: openCredit.givenBy, ...(openCredit.half ? { half: openCredit.half } : {}) }
            : null}
          /* a day holding SEVERAL awards: the +OIL panel changes none of them — the day's list carries each */
          awardCount={role === 'admin' ? openAwards.length : 0}
          /* Read back on one click, for anyone who can see the day — a member
             reading his own OIL is entitled to know why it is there and who
             gave it, the same as an admin (owner, 21 Sep 26). */
          /* THE FOUR ANSWERS TO AN INPUT, IN EVERY STAGE (owner, 21 Sep 26).
             An admin, and a cell that actually holds a bid to answer — a
             course, a medical, an OIL credit and an empty day are not things
             anybody asked for. The admin decides at any time (D1177). */
          /* THE DAY'S BID STATE FOR EVERY ROLE (round 3's FULL check — the designer's S1, X1): the window lights the day's own
             leave, never a refused bid; it read that only from the admin's decide, so a member's own refused bid opened lit */
          dayState={!openHeld && isBiddable(grid[open.id]?.[open.date]) ? stateOf(states, open.id, open.date) : undefined}
          /* never on a day filled from the Inputs page: its leave is the Inputs page's, not a bid to decide (D1548) */
          decide={canDecide(role) && !openFreeHalf && !openHeld && isBiddable(grid[open.id]?.[open.date])
            ? { state: stateOf(states, open.id, open.date), movedFrom: movedShown ? shiftedFrom(states, open.id, open.date) : undefined }
            : null}
          /* ONE CHIP, ONE MOVE (owner, D262, 27 Sep 26): the sheet's Move picks the chip up into the grid's own move
             mode — the drag-selection's, so a single chip and a block move by one machine and one set of landing
             rules (moveCells: refused whole with its reason, the dotted mark once bidding is closed, lands
             undecided). A day that holds nothing this screen may move says so on the sheet instead. */
          onKept={text => setKeptNote({ key: openKey, text })}
          onMove={(cells, only) => {
            /* the day tapped, or every day of a picked range (D335) — the records on them this role may move (D265); or a
               whole leave's own records (D1461 — `only`, as the day's list moves one record by its id, D266) */
            if (!movableRecords(cells, only).length) return 'There is nothing here that can be moved.'
            const dates = cells.map(c => c.date).sort()
            closeSel()
            close()
            setEventMoveSel(null); setEventMovePreview(null)
            setMoveSel({ people: [open.id], from: dates[0]!, to: dates[dates.length - 1]!, cells, ...(only ? { only: [...only] } : {}) })
          }}
          creditShown={openAnyCredit
            ? {
              code: openAnyCredit.code,
              days: openAnyCredit.days,
              note: openAnyCredit.note,
              giver: creditGiver({ auto: !openAnyCredit.award, ...(openAnyCredit.via ? { via: openAnyCredit.via } : {}), ...(openAnyCredit.givenBy ? { givenBy: openAnyCredit.givenBy } : {}) }),
              auto: !openAnyCredit.award,
              spans: openAnyCredit.spans,
              via: openAnyCredit.via,
              ...(openAnyCredit.award && openAnyCredit.enteredName ? { entered: openAnyCredit.enteredName } : {}),
              ...(openAnyCredit.half ? { half: openAnyCredit.half } : {}),     // an HO's half (D1164)
            }
            : null}
          onCreditClear={role === 'admin' && openCredit
            ? () => { clearRecordById(open.id, open.date, openCredit.id); close() }
            : undefined}
          onCredit={role === 'admin'
            ? (_code, days, note, givenBy, half) => {
              /* the AMOUNT is the award (FO / HO is only its label); a blank box is a day, as the panel shows; the half
                 the panel picked rides along and counts only on half a day (D1164) */
              const raw = days.trim()
              const n = raw ? Number(raw) : 1
              if (!Number.isFinite(n)) return 'Type how many days'
              return setDayAward(open.id, open.date, n, { note, givenBy, half })
            }
            : undefined}
          /* No medical here: medical is member-filed only (owner, 13 Sep 26).
             Everyone files a medical input with its certificate on Raptor's
             Inputs page; the war displays it read-only, never creates it. */
          /* What the balance would read AFTER this write, so the sheet can
             ask before taking someone negative — the shared body above. */
          wouldLeave={(code, dates) => balanceAfter(open.id, dates, code)}
          dayLine={(dates, code) => bidDayLine(open.id, dates, code)}
          onClose={close}
        />
      )}
      {/* THE SEPARATE DECISION SHEET IS GONE (owner, 21 Sep 26). It opened
          only once bidding had closed, so the same input answered to different
          controls depending on which day of the cycle you clicked it — and
          moving one man's one day needed a drag-select. Its three buttons now
          live on the ONE day window above, in every stage, and its Move is the
          grid's own move mode (D262, 27 Sep 26), which retired its date box;
          the unmounted `DecisionSheet` went with it. */}
    </div>
  )
}

/* WHERE THE TOP BAR'S FOOT STANDS (his recording of 8 Nov 26, 14:31 — [LW-PIN-LAST-FRAME]): the app's top bar is pinned to
   the top of the screen (sticky, top 0), so its foot is its own height — and that is what is read, never where the bar
   happens to stand. A flick to the page's foot on his iPhone bounced the page, the bounce carried the bar off screen for a
   moment, and a re-measure in that moment (Safari's toolbar folding away sends a screen-size change) put the pinned row
   up where the bar then stood: under the bar, the row missing until a later re-measure. A taller bar (it wraps, or the
   "Not saved" band along its foot, D587) is still read, as its height. */
function barFoot() { return document.querySelector('.topbar')?.getBoundingClientRect().height ?? 0 }
/* — the pinned copy's two helpers (D1870), kept outside the component: they read only the page, so no effect depends on them — */
/* THE PINNED ROW THE BROWSER SHOWS ITSELF (his D1870, 8 Nov 26 — [LW-PIN-LAST-FRAME]; Matrix's `pinSda`): where the page's
   scroll turns the always-mounted copy on (`--lwy-s`, the scroll at which the real row's top meets the top bar's foot),
   and whether it is up now. `up` gives it taps and its shadow; while it is not up it is also `inert` — out of the focus
   order and of what a screen reader reads, since nobody can see it (the build's loose end 1). Written on the copy's own
   box only, never an ancestor (a custom property on the grid's ancestor restyles the whole grid), and only when it
   changes.
   A FORCED RE-MEASURE ALWAYS HANDS THE BROWSER A NEW POINT (the walk of 8 Nov 26, walker L's scenario 22): a desktop
   window made narrower, or a phone turned sideways and back, and the copy showed about 37px early, over the buttons above
   the grid, until a reload. The browser works the point out against the page as it stands when the value changes —
   during a resize, a page still settling — and the re-measure 300 ms later, once it had settled, wrote the same value
   again, which the browser takes as no change. So a forced re-measure (a resize, a turn, a height change) that finds
   the value unchanged writes it a hundredth of a pixel off, and the next one writes it back: the browser works it out
   afresh each time, and nobody can see a hundredth of a pixel. A scroll's own re-measure writes only a change. */
/* A COPY THAT IS UP IS HELD SHOWN UNTIL THE BROWSER RUNS ITS SHOWING STEP (the fresh Opus code read of 8 Nov 26, finding 1 —
   [LW-PIN-LAST-FRAME]): a step the browser makes afresh — at a pinch's lift, when the pinching rule's `animation: none`
   comes off, or when the copy is mounted afresh — is not applied in the frame it is made in (the sideways follow's
   lesson, the `[stuck]` layout effect below), so the copy stood at its hidden opacity for one to four frames with the row already under the
   bar. The hold is an inline opacity that follows whether the copy is up — the measure keeps it so while the hold
   lasts, since a desktop zoom's lift measures the row before the page has moved to it — and the running step outranks
   it; it is dropped once the step runs. */
function holdShown(box: HTMLElement | null | undefined) {
  if (!box) return
  const step = box.getAnimations?.().find(a => (a as CSSAnimation).animationName === 'lwy-show')
  if (!step || (!step.pending && step.currentTime !== null)) return
  box.dataset.hold = '1'
  box.style.opacity = box.classList.contains('up') ? '1' : ''
  const free = () => { delete box.dataset.hold; box.style.opacity = '' }
  step.ready.then(free, free)
}
function placeY(box: HTMLElement | null, rowTop: number, topEdge: number, force = false) {
  if (!box) return
  const v = Math.max(0, Math.round((window.scrollY + rowTop - topEdge) * 10) / 10)
  const s = String(force && box.dataset.s === String(v) ? Math.round((v + 0.01) * 100) / 100 : v)
  if (box.dataset.s !== s) { box.dataset.s = s; box.style.setProperty('--lwy-s', s) }
  const up = rowTop < topEdge
  box.classList.toggle('up', up)
  if (box.dataset.hold) box.style.opacity = up ? '1' : ''
  if (box.inert === up) box.inert = !up
}
/* WHILE THE FINGERS PINCH, the pinned copy is shown by the pinch's own rule, not the page's scroll (D1287): hidden while
   the grid's own date row — held from rising — is in sight below the top bar, shown the moment it would pass under it.
   `pin` applies it on each scroll of the pinch, and the pinch's start applies it at once: the always-mounted copy is off
   the scroll's animation while pinching (matrix.css `.lw-pinsda .mxfixed.lw-pinching` — `--lwy-s` cannot follow a row
   the pinch is stretching), so a copy not up would otherwise stand over the grid until the first scroll. */
function pinchShow(fixedRow: HTMLElement | null | undefined, head: HTMLElement | null) {
  if (!fixedRow || !head) return
  const topEdge = barFoot()
  const ownTop = head.querySelector('th')?.getBoundingClientRect().top ?? head.getBoundingClientRect().top
  fixedRow.style.visibility = ownTop >= topEdge ? 'hidden' : ''
}

