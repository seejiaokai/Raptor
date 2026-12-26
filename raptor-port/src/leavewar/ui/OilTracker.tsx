// The OIL TRACKER — one full-screen grid (owner, 2 Sep 26, second cut).
//
// "One row for each person … on top of the names put the category … right
// of each name the balance … on the right side of the grids, show the data
// from left to right, scrollable … each input is 1 column … remove the
// second page … on the mobile the name of the pax is frozen to the left …
// drag to select on the mobile too, the same mechanics as the leave war
// grid … show how much was taken for that same box that was initially
// given … eventually it cancels out entirely once it's all consumed on that
// box … year as a header, the grids vertically aligned … given top-left,
// taken below it, left bottom-right … who the OIL is given by, optional; if
// auto credited put Auto."
//
// So: a table. Two frozen columns (name over its CAT chip; BAL over a
// `+earned −taken` line for the window), then one LANE per calendar year in
// the window, each lane a strip of CREDIT BOXES for that person that year,
// oldest first — every row's 2027 boxes start at the same x because a lane
// is a table column. A box is one credit and reads as a small ledger:
//
//     +7  20 Aug            OC Ops       ← given: amount, date, given by
//     Late recovery                      ← the reason (FLT / SIM / Duty when
//     −1 28 Aug · −1 30 Aug     6 left      earned; the box then says AUTO)
//                                        ← the days taken FROM this credit
//                                          (FIFO, oldest credit first), and
//                                          what is left, bottom-right
//
// Used up: the amount and reason strike through and the box dims; the takes
// stay legible (they are the audit trail). Expired: dimmed, "expired <date>".
// A day taken with nothing left to draw from gets its own red box, so a
// negative balance is never invisible.
//
// Third cut (owner, 2 Sep 26, from the shipped grid): every take is its OWN
// ROW inside the box and `n left` is pinned bottom-right whatever the row's
// height; the CAT chip sits UNDER the name on every row; the window opens
// "from first entry"; and a dead credit — used up, or expired — is ARCHIVED:
// it leaves the strip and is counted in the thin ARCHIVE column beside BAL,
// one tap on which brings every archived box back into the lanes (one switch
// for the whole grid, session-only, opens closed). A live credit with some
// draws, an uncovered take and a correction never archive — the first is
// still days owed (earned leave, never money — D25), the other two are what
// makes a negative balance visible.
//
// Selection (admin): a tap on a name toggles the row; a hold-then-drag (a
// finger) or a plain drag (a mouse) down the NAMES selects the run —
// select.ts's `wireRowSelect`, the grid's own gesture core, so one rhythm
// serves both surfaces. The history strip never starts a selection, so it
// keeps its sideways scroll. Any selection docks the credit bar under the
// grid: one amount, one date, one reason, an optional "given by", N people.
//
// Everything shown is DERIVED by engine/oiltracker.ts from the store's
// openings, ledger and the automatic credits on the grid; what an admin
// writes here is a ledger entry (grantTo / updateLedgerEntry /
// removeLedgerEntry) or the policy (setOilPolicy). Every OIL AWARD is a ledger
// entry now, however it was given ([OIL-AWARD-IS-A-GRANT], 29 Sep 26) — the
// one given on the grid opens the same editor as one given here, and an
// award's DATE is shown, never changed (D260's reading: an award never moves;
// one on the wrong day is deleted and given again).
//
// Role: the sheet DRAWS controls for an admin only (absent, not disabled —
// the house rule), and the store refuses a member's write regardless.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { isLwOnScreen, subLwScreen } from '../state/screen'
import {
  addMonths,
  assignGroup,
  catClass,
  catText,
  groupLabel,
  inWindow,
  MAX_EXPIRY_DAYS,
  MAX_EXPIRY_MONTHS,
  MAX_HISTORY_MONTHS,
  oilLedgerOf,
  OTHER_ID,
  OTHER_LABEL,
  type Half,
  type OilCredit,
  type OilDebit,
  type OilExpiryUnit,
  type OilLedger,
  type Person,
} from '../engine'
import {
  defaultAwardHalf,
  displayRoster,
  figureCtxOf,
  getState,
  groupsInOrder,
  groupPriorityIds,
  MAX_GIVEN_BY,
  MAX_REASON,
  removeLedgerEntry,
  setOilPolicy,
  updateLedgerEntry,
} from '../state/store'
import { hhmm } from '../../engine/time'
import { SaveBand } from '../../ui/SaveStatus'
import { CreditForm, DayChip, HalfPick } from './CreditForm'
import { shortDate, shortSpan } from './dates'
import { RangePicker, type Range } from './RangePicker'
import { wireRowSelect } from './select'
import { wirePinch } from '../../ui/pinchzoom'
import { flushSync } from 'react-dom'
import { LW_ZOOM_MAX, lwMonthFitZoom, roundZoom } from './lwzoom'
import { Sheet, SheetX } from './Sheet'
import { changedBoxes, formsOneByOne } from './sheetcount'
import { pressAgain, standIn, tappedControl } from './sheetask'
import { askDiscard } from '../../ui/discard'
import { sheetFormName } from '../../ui/discard-names'
import { useVersion } from './useStore'
import { CalIcon, GearIcon } from '../../ui/icons'
import './bidpicker.css'
import './oiltracker.css'

/** Rounds for display only, the same rule every figure surface uses. */
const show = (n: number) => String(Math.round(n * 10) / 10)
const signed = (n: number) => (n < 0 ? `−${show(-n)}` : n > 0 ? `+${show(n)}` : '0')

/** Day and month only — the lane header carries the year (owner, 2 Sep 26).
 *  A draw in another year than its credit's lane says so with two digits. */
const dm = (date: string) => shortDate(date).replace(/\s\d{2}$/, '')
const dmy = (date: string, laneYear: string) => (date.slice(0, 4) === laneYear ? dm(date) : shortDate(date))

type RangeMode = 'first' | 'months' | 'pick'

/** One BOX on a person's strip: a credit, or a debit no credit covered. */
type Box = { year: string; date: string; c?: OilCredit; d?: OilDebit; archived?: true }

const yearOf = (date: string, fallback: string) => (date ? date.slice(0, 4) : fallback)

/** A whole-number field that commits on blur or Enter, so a person can clear
 *  it and retype without the store refusing the empty moment. */
function IntField({ testid, label, value, min, max, onCommit }: {
  testid: string
  /** what the box holds, read aloud (its row's words say it on screen) */
  label: string
  value: number
  min: number
  max: number
  onCommit: (n: number) => void
}) {
  const [draft, setDraft] = useState(String(value))
  const [was, setWas] = useState(value)
  if (was !== value) { setWas(value); setDraft(String(value)) }
  const commit = () => {
    const n = Number(draft)
    if (Number.isInteger(n) && n >= min && n <= max) onCommit(n)
    else setDraft(String(value))
  }
  return (
    <input
      type="number"
      className="oil-num"
      data-testid={testid}
      aria-label={label}
      min={min}
      max={max}
      value={draft}
      onChange={e => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') commit() }}
    />
  )
}

/* THE `focus` PROP IS GONE (controller, 6 Sep 26). It named a DAY whose credit
   box to light, and its ONE caller was the grid's own OIL/FO/HO write opening
   the tracker on that person and day — a route reversed the same day ("OIL from
   the bid picker never opens the tracker"). Nothing has set it since, so the
   prop, the archive it auto-opened to reveal the lit box, and the `here` mark on
   the credit box all came out rather than sitting here as capability nobody asks
   for. `git log` keeps every line of it.
     `person` is UNTOUCHED and still has callers — the Cinch sheet's OIL BAL row
   is one — so what it drives stays whole: the row is scrolled into view AND
   lit (`here` on the row, `oiltracker.css`). Opening on a person is a live
   feature; only opening on a day went. */
/* ENTER PRESSES AN ENTRY AS A CLICK DOES (G1-fix2 item 3 — the second reads' Astra 2): an award's or a correction's Enter
   called its opening straight, never a click — and the click-away below hears only clicks, so an award edited with two
   boxes changed was replaced by the one pressed with nothing asked. One opening path for the mouse and the keys: the
   entry is pressed with a click of no count (a click from the keys — judged only by where it lands), which the click-away
   hears and asks about as it does a mouse's; Discard then presses the entry again, once, while it is still on the page */
function pressAsClick(el: HTMLElement): void {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the tracker's grid, its grant and edit forms and its settings share one set of state (the open editor, the archive, the range, the pinch); split, its hooks and the order its layout effects run in would move
export function OilTracker({ person, onClose, onGranted }: {
  /** Scroll to this person's row on open (the Cinch's OIL BAL); `null` opens
   *  at the top. */
  person: string | null
  onClose: () => void
  /** After an admin's credit, edit or delete lands — the matrix snaps its
   *  counter column to OIL BAL (owner, 2 Sep 26). */
  onGranted?: () => void
}) {
  useVersion()
  const { people, role, oilPolicy, qualCatalog } = getState()
  const admin = role === 'admin'
  const ctx = figureCtxOf()
  const today = ctx.asOf!
  const thisYear = today.slice(0, 4)

  const [view, setView] = useState<'grid' | 'settings'>('grid')
  const [legend, setLegend] = useState(false)
  // The ARCHIVE column's switch: closed hides every dead credit, open shows
  // them all. One switch for the grid (owner: "all the archived data will
  // expand").
  const [archiveOpen, setArchiveOpen] = useState(false)
  const toggleArchive = () => setArchiveOpen(o => !o)

  // The history window (owner: "select which date ranges to look at … can
  // also be shown from the beginning of the first input"). Opens on the
  // admin's default; either role can switch it for the sheet's lifetime.
  // The tracker's own ZOOM (owner, 6 Sep 26 — "zoom out once as a default
  // view as well, and put a plus minus for zoom placed beside range"): the
  // grid's steps, applied as CSS `zoom` on the table so the frozen columns
  // and the sticky header scale with the boxes. A phone opens one step out
  // (0.8), a desktop at 1 — read once at mount from the grid's own 700px
  // query (jsdom has no matchMedia and stays at 1). Session-only view state.
  //   PINCHED, NOT STEPPED (owner D1285, 23 Oct 26 — `[LW-PHONE-PINCH-ZOOM]`): the OIL tab zooms as the grid does — two
  // fingers anywhere on it on a phone, Ctrl+scroll over the table on a desktop — and its − / + went with the grid's
  // (D1276). The app's one pinch body (ui/pinchzoom.ts), wired in the effect below.
  const [zoom, setZoom] = useState(() =>
    typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 700px)').matches ? 0.8 : 1)
  const zoomRef = useRef(zoom)
  useLayoutEffect(() => { zoomRef.current = zoom })
  const [mode, setMode] = useState<RangeMode>(oilPolicy.historyMonths === null ? 'first' : 'months')
  const [pick, setPick] = useState<Range | null>(null)
  const [picking, setPicking] = useState(false)
  const months = oilPolicy.historyMonths ?? 6

  // Selection (admin): the picked ids. The drag itself lives in select.ts.
  const [sel, setSel] = useState<Set<string>>(() => new Set())
  const wrapRef = useRef<HTMLDivElement>(null)

  // The entry being edited (its draft) and the one armed for deletion.
  const [editId, setEditId] = useState<string | null>(null)
  const [eAmt, setEAmt] = useState('')
  const [eDate, setEDate] = useState('')
  const [eReason, setEReason] = useState('')
  const [eGiven, setEGiven] = useState('')
  /* an HO's half in the editor (D1164) — the award's own; null until picked on one made half a day here */
  const [eHalf, setEHalf] = useState<Half | null>(null)
  const [eErr, setEErr] = useState('')
  const [armDel, setArmDel] = useState<string | null>(null)
  /* (G1-1: the editor's boxes as it opened — an award's or a correction's — and the credit bar's count, for the sheet's
     count below) */
  const [eOpened, setEOpened] = useState<{ corr: boolean; boxes: unknown[] } | null>(null)
  const [barBoxes, setBarBoxes] = useState(0)
  /* [LW-ARMS-PAGE-LEAVE-REST] (27 Oct 26): every armed second tap here is taken back when the Leave War leaves the screen — the
       page is kept mounted, so the question could wait across a page switch for a tap from someone who no longer knows it
       was the second (the reason the posting doors' asks are taken back too, D1102) */
  useEffect(() => subLwScreen(() => { if (!isLwOnScreen()) setArmDel(null) }), [])
  const groupDefs = groupsInOrder()
  const priority = groupPriorityIds()
  const homeOf = (p: Person) => assignGroup(p, groupDefs, priority)
  const labelOfGroup = (id: string) => {
    if (id === OTHER_ID) return OTHER_LABEL
    const d = groupDefs.find(x => x.id === id)
    return d ? groupLabel(d, qualCatalog) : id
  }
  /* a DELETED man has no OIL balance any more ([POST-OUT-OUTCOMES], D299 — "his OIL balance" goes; Fable F6): the
     months he was here keep his record on the grid, the tracker does not list him */
  const roster = displayRoster().filter(p => !p.gone)
  const orderIds = roster.map(p => p.id)
  const ledgers = new Map<string, OilLedger>(roster.map(p => [p.id, oilLedgerOf(ctx, p.id)]))

  // The earliest dated entry anyone has — "from the first input".
  let first: string | null = null
  for (const led of ledgers.values()) if (led.first && (!first || led.first < first)) first = led.first

  const win: { from: string | null; to: string | null; label: string } = (() => {
    if (mode === 'pick' && pick) return { from: pick.from, to: pick.to, label: shortSpan(pick.from, pick.to) }
    if (mode === 'months') {
      const from = addMonths(today, -months)
      return { from, to: null, label: `${shortDate(from)} – today` }
    }
    return { from: null, to: null, label: first ? `${shortDate(first)} – today` : 'everything on record' }
  })()

  /* ---- the drag-select gesture, bound once ------------------------------ */
  const selCtxRef = useRef<{ order: () => string[]; enabled: () => boolean; onSelect: (ids: string[]) => void }>({ order: () => [], enabled: () => false, onSelect: () => {} })
  useLayoutEffect(() => {
    selCtxRef.current = {
      order: () => orderIds,
      enabled: () => admin && view === 'grid',
      onSelect: ids => setSel(prev => new Set([...prev, ...ids])),
    }
  })
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    return wireRowSelect(wrap, {
      order: () => selCtxRef.current.order(),
      enabled: () => selCtxRef.current.enabled(),
      onSelect: ids => selCtxRef.current.onSelect(ids),
    })
  }, [view])

  /* PINCH TO ZOOM THE OIL TABLE (owner D1285, 23 Oct 26). Two fingers anywhere on the OIL tab zoom the table only — its
     bar, the Show / Range row and the credit bar stay their size; Ctrl+scroll over the table on a desktop. Its limits
     (the build's to set from its own width, D1285's reading): in to 1.4 as the grid; out no further than the table's
     columns fit the screen, and never below the grid's own floor (lwzoom.ts — a month across a phone held upright).
     The table's last column stretches to fill the screen, so "fit" is measured without it. A pinch never zooms in
     because the table already fits: the floor is never above the zoom it starts at. Its sticky heading rows and name
     columns live inside the one scroller, so the stretch carries them and nothing else has to follow. */
  useEffect(() => {
    const wrap = wrapRef.current
    const sheet = wrap?.closest<HTMLElement>('.bidsheet')
    if (!wrap || !sheet) return
    const table = () => wrap.querySelector<HTMLElement>(':scope > table.oil-grid')
    return wirePinch({
      surface: sheet,
      wheel: wrap,
      target: table,
      get: () => zoomRef.current,
      max: LW_ZOOM_MAX,
      min: () => {
        const z = zoomRef.current, t = table()
        const grid = document.querySelector<HTMLElement>('#page-leavewar .mx-wrap > table.mx')
        const floor = lwMonthFitZoom(grid?.querySelector<HTMLElement>('.mxhead') ?? null, grid?.parentElement ?? null, parseFloat(grid?.style.zoom || '1') || 1)
        if (!t) return Math.min(z, floor)
        const fill = t.querySelector<HTMLElement>('thead tr.cols th.fill')
        const cols = (t.getBoundingClientRect().width - (fill?.getBoundingClientRect().width ?? 0)) / z
        const fit = cols > 0 ? Math.min(1, wrap.clientWidth / cols) : 1
        return Math.min(z, Math.max(floor, fit))
      },
      apply: z => { const v = roundZoom(z); zoomRef.current = v; flushSync(() => setZoom(v)) },
      blockTwo: () => true,
      /* WHILE THE FINGERS ARE DOWN THE PINNED PARTS STAY PINNED (owner D1287, 23 Oct 26 — the grid's lesson, held here as
         there): the heading rows keep their place down the screen and the name columns theirs across, the corners both
         ways; only the credits stretch about the fingers. Each still grows and shrinks with the table. */
      pin: () => {
        const t = table(); if (!t) return []
        const out: { el: HTMLElement; x: boolean; y: boolean }[] = []
        for (const th of t.querySelectorAll<HTMLElement>(':scope > thead th')) out.push({ el: th, x: th.classList.contains('f'), y: true })
        /* every one, not only those in sight: a pinch out draws in rows that were out of sight as it began */
        /* (they grow and shrink about the table's top-left as it stood — `pinAt`) */
        for (const el of t.querySelectorAll<HTMLElement>(':scope > tbody td.f, :scope > tbody tr.oil-grp td .gl')) out.push({ el, x: true, y: false })
        return out
      },
      /* the pinned block's corner: the table's box at its left, its first heading row at its top — read off a heading
         CELL, which is what sticks to the box's top; the row itself stays where it would be unscrolled */
      pinAt: () => {
        const h = table()?.querySelector<HTMLElement>(':scope > thead tr.yrs th')?.getBoundingClientRect()
        return { x: wrap.getBoundingClientRect().left, y: h ? h.top : wrap.getBoundingClientRect().top }
      },
      /* THE SPOT UNDER THE FINGERS IS A LANE AND A ROW (the fresh code read, F1 — the grid's W8 again): across, the year
         lane whose heading spans the fingers (pinned only to the top, so it says where the credits went sideways);
         down, the person's row that does. The element under the fingers would not do: the names, BAL and the heading
         rows are pinned, and the tools row and the sheet's head are not the table at all. */
      anchor: (x, y) => {
        const t = table(); if (!t) return null
        let ax: Element | null = null, ay: Element | null = null
        /* the one under the fingers; failing that (the fingers on the names, or above the table on its tools row) the first
           one in sight past them — kept at the same distance from the fingers, so the list stands still */
        const w = wrap.getBoundingClientRect()
        for (const c of t.querySelectorAll<HTMLElement>('thead tr.yrs th.yl')) {
          const q = c.getBoundingClientRect()
          if (x >= q.left && x < q.right) { ax = c; break }
          if (!ax && q.right > Math.max(x, w.left)) ax = c
        }
        for (const r of t.querySelectorAll<HTMLElement>(':scope > tbody > tr')) {
          const q = r.getBoundingClientRect()
          if (y >= q.top && y < q.bottom) { ay = r; break }
          if (!ay && q.bottom > Math.max(y, w.top)) ay = r
        }
        return { x: ax, y: ay }
      },
      edges: true,
    })
  }, [view])

  /* AN EDITOR OPENS IN SIGHT (chat 101's walk, W2's E-a, 17 Nov 26): the editing box is wider than the credit it opens on,
     and on a 402 phone a credit near the list's right edge opened with Cancel cut and Delete wholly past the screen.
     Once it has drawn, the list slides only as far as the editor needs — its right edge inside the list, its left edge
     never under the name columns held at the left (the slide's limit, as Balances' tapped box does).
     …AND UP AND DOWN (the fix round's narrow read, chat 103, 17 Nov 26): the editor stands taller than the award, so the last
     award at the list's foot opened with its buttons below the list's edge; the list slides up as far as the editor's foot
     needs, never putting its top under the heading rows held at the top. Done before the first paint (nothing takes focus
     here, so no browser scroll comes after it): the editor is never drawn cut, even for a frame. The second narrow read
     (chat 103): the person's group heading ("SXO · 12") is held under the heading rows too, so the top limit leaves room for
     one; and a refused save's warning, drawn under the buttons after the editor opened, slides into sight the same way. */
  useLayoutEffect(() => {
    if (!editId) return
    const wrap = wrapRef.current
    const ed = wrap?.querySelector<HTMLElement>('.oil-e.editing')
    if (!wrap || !ed) return
    const c = ed.getBoundingClientRect(), a = wrap.getBoundingClientRect()
    const held = [...(ed.closest('tr')?.querySelectorAll<HTMLElement>('.f') ?? [])].map(f => f.getBoundingClientRect().right)
    const L = Math.max(a.left, ...held) + 4, Rt = a.left + wrap.clientWidth - 4
    let dx = 0
    if (c.right > Rt) dx = c.right - Rt
    if (c.left - dx < L) dx = c.left - L
    if (dx) wrap.scrollLeft += dx
    /* the heading cells are what stick to the list's top, not the heading block itself */
    const heads = [...wrap.querySelectorAll<HTMLElement>(':scope > table.oil-grid > thead th')].map(h => h.getBoundingClientRect().bottom)
    const grp = wrap.querySelector<HTMLElement>(':scope > table.oil-grid > tbody tr.oil-grp td')?.getBoundingClientRect().height ?? 0
    const T = Math.max(a.top, ...heads) + grp + 4, Bt = a.top + wrap.clientHeight - 4
    let dy = 0
    if (c.bottom > Bt) dy = c.bottom - Bt
    if (c.top - dy < T) dy = c.top - T
    if (dy) wrap.scrollTop += dy
  }, [editId, eErr])

  // Opened on someone: bring their row into view once.
  useEffect(() => {
    if (!person) return
    const row = wrapRef.current?.querySelector<HTMLElement>(`[data-oilrow="${person}"]`)
    row?.scrollIntoView?.({ block: 'center' })
  }, [person])

  // A tap outside the open credit bar cancels it (no save) — the owner asked
  // for this in place of a Deselect button (owner, 2 Sep 26). A tap on a name
  // still (de)selects, and a tap inside the bar (its inputs, the date pop) is
  // left alone; anything else clears the selection and folds the bar away.
  // The date pop is the app's own floating calendar since step two of the one
  // date calendar (D901, 15 Oct 26 — ui/DateBox.tsx): it floats on the page,
  // outside the bar, so a press in it (`.dcal-layer`, its veil and its patch
  // too) is the bar's — or every press in it closed the bar before the date
  // was picked (found by the walk, 15 Oct 26).
  //   ON THE LET-GO NOW, AND ASKED (G1-6a): the fold is heard in the editor's click-away below — one listener, one question
  // for whatever a click closes (the second Fable check's F5) — so it folds on the click, never the press that starts it:
  // a slide of the list folds nothing. That rule is his D2176's ("a slide of the list is not a click and closes nothing"), of
  // the award editor; carrying it to the credit bar is the builder's change (G1-6a, named in its report) — the builder's
  // reading, not his words (READING D2176): whether the bar should fold on the press, as before, is his to say.
  const hasSel = admin && sel.size > 0

  // A tap outside the open RANGE date picker folds it away, the same way the
  // credit bar closes on an outside tap (owner, 2 Sep 26). Taps inside the
  // picker or on the RANGE button that opens it are left alone. Tapping days
  // updates the window live, so closing this way is the same as "Done" — there
  // is nothing to discard.
  const pickerOpen = mode === 'pick' && picking
  useEffect(() => {
    if (!pickerOpen) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null
      if (t?.closest('.oil-pickrow') || t?.closest('[data-testid="oil-range-pick"]')) return
      setPicking(false)
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [pickerOpen])

  const toggle = (id: string) => setSel(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const callsignOf = (id: string) => people.find(p => p.id === id)?.callsign ?? id
  const namesOf = (ids: string[]) => {
    const names = ids.map(callsignOf)
    return names.length > 3 ? `${names.slice(0, 2).join(', ')} +${names.length - 2}` : names.join(', ')
  }
  const done = () => { onGranted?.() }

  /* ---- editing an award or a correction ---------------------------------- */
  /* A CLICK OUTSIDE THE EDITOR (his D2173, D2176 — 17 Nov 26): it closes the editor as Cancel does, an unsaved change
     dropped ("its known that the change is discarded"); a tap on another award opens that one, as before. */
  const startEdit = (c: OilCredit) => {
    setEditId(c.ledgerId!); setEAmt(String(c.amount)); setEDate(c.date); setEReason(c.reason); setEGiven(c.givenBy ?? ''); setEErr(''); setArmDel(null); eIsCorr.current = false; setEHalf(c.half ?? null)
    setEOpened({ corr: false, boxes: [String(c.amount), c.half ?? null, c.reason, c.givenBy ?? ''] })
  }
  /* A CLICK, never the press that starts it: a slide of the list (on a phone, how Delete is reached zoomed in — his D2175)
     starts with a press outside the editor and ends in no click, so it never closes it. A press in the editor, or in the
     calendar a correction's date opens (it floats on the page, outside the editor — `.dcal-layer`, as the credit bar
     spares it above), is the editor's own — and so is a press that BEGAN there: a drag that selects the reason's words
     and is let go outside sends its click to a box around both, outside the editor (the click-away's code reads, chat
     104). Listened for on the way down, before the pressed thing acts: a click on another award then closes this one
     and opens that one, as before. Its mirror is the editor's own too: a press begun outside and LET GO inside it (the
     click again goes to a box around both). Each press is read once and forgotten: a press made by the keys (Enter or
     Space on a button outside — a click with no press of its own, `detail` 0) is judged only by where it lands, never by
     the last mouse press, which may have been in the reason box (chat 105's fix read, 2 and 4). Let go inside counts only
     after a real drag (more than 4px): a still press outside, the list moving under it (a picker closing above), is a
     click outside (the fix read, round 3). */
  /* ONE LISTENER, ONE QUESTION, FOR WHATEVER THAT CLICK CLOSES (G1-6a — the second Fable check's F5; his D2176 narrowed by
     D3613 121 A: with two of the editor's boxes changed a click outside it asks "Discard what you typed?" first; his D3442
     reading 7: the credit bar asks with the person picked and a box typed, picked alone it folds quietly). The editor's
     click-away and the bar's fold were two listeners; asked each by itself, one click raised two cards, the second silently
     answering the first. Now this one click works out what it closes: the editor, if the click is outside it (the test
     above, word for word); the bar, if the click is outside the bar, not on a name and not in the date calendar (the bar's
     own test, kept). A click that closes the whole tracker — its head ✕, or a press outside the window (the scrim, the
     touch screen's shield) — is the window's to ask, once, for its whole count (Sheet.tsx): this stands aside.
     - neither asks: exactly as before — the editor closes, the bar folds;
     - one or both ask: the click is held; ONE card naming each form that asks, the editor first ("OIL tracker" — his D3442
       reading 16; the bar in its own words, "OIL credits · Cinch" — reading 13), hung from what was clicked (an award, a
       name, a control — sheetask.ts tappedControl) or, on bare page, from a stand-in for the ✕ the form has not (his
       D3436 152 A: its top right corner; the bar's at its top edge, so the card stands over its right end — 11b);
     - Discard: each form closed by its own way, committed, then the held click pressed again — another award opens, a name
       is picked (card 154 part 1, "After Discard the tap does what it would have done"); Keep editing: nothing.
     Nothing here writes the OIL record: the card, Keep editing and Discard only close what is open (his D25 — OIL is owed). */
  const live = useRef({ editing: false, editBoxes: 0, bar: false, barBoxes: 0, barName: '', pickedIds: [] as string[] })
  const anyOpen = editId !== null || hasSel
  useEffect(() => {
    if (!anyOpen) return
    const mine = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.('.oil-e.editing, .dcal-layer')
    let downInside = false, upInside = false, x0 = 0, y0 = 0
    /* (the click pressed again after Discard passes untouched) */
    let passing = false
    const onDown = (e: PointerEvent) => { downInside = mine(e.target); upInside = false; x0 = e.clientX; y0 = e.clientY }
    const onUp = (e: PointerEvent) => { upInside = mine(e.target) && Math.hypot(e.clientX - x0, e.clientY - y0) > 4 }
    const onClick = (e: MouseEvent) => {
      const pressed = e.detail > 0 && (downInside || upInside)
      downInside = false; upInside = false
      if (passing) return
      const t = e.target instanceof Element ? e.target : null
      /* a press on the card itself is the card's */
      if (t?.closest('.askcard')) return
      const sheet = document.querySelector<HTMLElement>('[data-testid="oil-sheet"]')
      /* the whole tracker's close: its head ✕, or a press outside the window — the window asks, once */
      if (t && (t.closest('[data-sheet-x]') || (sheet && !sheet.contains(t) && !t.closest('.dcal-layer, .airpop')))) return
      const L = live.current
      const edClose = L.editing && !(pressed || mine(e.target))
      const barClose = L.bar && !t?.closest('[data-testid="oil-credit-panel"], [data-oilpick], .dcal-layer')
      /* THE LAST PICKED MAN'S OWN NAME, PRESSED AGAIN, FOLDS THE BAR (G1-fix2 item 2 (b) — the second reads' Fable F1, Astra
         1): a name is the bar's list, never a way out of it — but taking off the only man left folds it, so with two boxes
         it asks, the card under his name, as an Admin row's own name pressed again does (his D3492 card 160 A). THE
         COORDINATOR'S READING, by analogy with D3492 — no ruling names the credit bar's names; put to him. Its fold is the
         name's own press: never folded by `shut` below (the toggle would pick him again), the held click pressed again
         after Discard takes him off, as it does today */
      const nameRow = t?.closest('[data-oilpick]')?.closest('[data-oilrow]')?.getAttribute('data-oilrow') ?? null
      const nameFold = L.bar && nameRow !== null && L.pickedIds.length === 1 && L.pickedIds[0] === nameRow
      const shut = () => {
        if (edClose) { setEditId(null); setArmDel(null) }
        if (barClose) setSel(new Set())
      }
      const edAsk = edClose && L.editBoxes >= 2
      const barAsk = (barClose || nameFold) && L.barBoxes >= 2
      if (!edAsk && !barAsk) { shut(); return }
      e.stopPropagation()
      e.preventDefault()
      const edEl = () => document.querySelector<HTMLElement>('.oil-e.editing')
      const barEl = () => document.querySelector<HTMLElement>('[data-testid="oil-credit-panel"]')
      const forms = [
        /* (named by the one rule every way of asking uses — G1-fix2 item 6, discard-names.ts sheetFormName) */
        ...(edAsk ? [{ name: sheetFormName(sheet), open: () => !!edEl(), el: edEl }] : []),
        ...(barAsk ? [{ name: sheetFormName(sheet, L.barName), open: () => !!barEl(), el: barEl }] : []),
      ]
      const ctl = tappedControl(t)
      const form = edAsk ? edEl() : barEl()
      const stand = !ctl && form ? standIn(form, edAsk ? 39 : 0) : null
      void askDiscard({ forms, at: ctl ?? stand?.el ?? null }).then(go => {
        stand?.gone()
        if (!go) return
        flushSync(shut)
        /* (an icon clicked — the ⚙'s drawn <svg> — is pressed by its control: G1-fix2 item 4, sheetask.ts pressAgain) */
        pressAgain(t, on => { passing = on })
      })
    }
    /* THE CLICK IS HEARD ON THE TRACKER'S OWN WINDOW, NOT THE DOCUMENT (G1-fix2 item 5 — the second reads' Fable F3): a drag
       across the names leaves a click behind, which the drag swallows on the document (select.ts swallowNextClick). Heard on
       the document too, and added first, this listener heard that click before the swallow did — it asked, and Discard then
       pressed the name again, taking off the man the drag had just picked. On the window, below the document, the drag's
       swallow is heard first, as the Leave War grid's own listener is placed for the same reason (Sheet.tsx). Nothing else is
       lost: a click outside the window was already the window's to ask about (above), and a click in the date calendar —
       drawn on the page, outside the window — closes neither form. The press and the let-go stay on the document: they only
       note where a press began and ended. (One change, the builder's: a click in an app pop-up drawn on the page over the
       tracker no longer closes the editor or folds the bar — it is not the tracker's page.) */
    const panel = document.querySelector<HTMLElement>('[data-testid="oil-sheet"]')
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('pointerup', onUp, true)
    panel?.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('pointerup', onUp, true)
      panel?.removeEventListener('click', onClick, true)
    }
  }, [anyOpen, view])
  /* A CORRECTION's editor has no "given by" box, so the save leaves the one it has alone — it used to send the blank and
     wipe it (Astra's final read, OA-002) */
  const eIsCorr = useRef(false)   // a ref: never drawn, read only by the save
  const saveEdit = () => {
    const problem = updateLedgerEntry(editId!, { amount: Number(eAmt), date: eDate, reason: eReason, ...(eIsCorr.current ? {} : { givenBy: eGiven }), ...(!eIsCorr.current && eHalf ? { half: eHalf } : {}) })
    if (problem) { setEErr(problem); return }
    setEditId(null)
    done()
  }
  /* G1-1 — WHAT A DOOR WOULD LOSE OF IT (his D3349, D3613 Q-A, Q-B, D3413 — two boxes ask; the survey
     docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md rows 10 and 11). ONE count for the tracker — the
     credit bar is drawn inside this sheet, not a sheet of its own — from its two forms, each counted on its own (below):
     - the award editor's amount, half, reason and given by, or the correction editor's amount, date and reason, against
       the values the tap opened it on (an award's date is shown, never changed — not a box);
     - the people picked for a credit, one box, and the credit bar's own boxes (CreditForm hands its count up);
     - its settings' chips and number boxes save as they change or are left: never counted (Q-G; the number boxes' blur
       is the survey's finding 1, G1-2's).
     Its record, an entry being edited: its own ledger row, `lw.ledger/<id>` (state/store.ts lwDecompose —
     updateLedgerEntry addresses it by that id); a new credit has none. */
  const editBoxes = editId === null || !eOpened ? 0
    : changedBoxes(eOpened.corr ? [eAmt, eDate, eReason] : [eAmt, eHalf, eReason, eGiven], eOpened.boxes)
  const picked = admin && orderIds.some(id => sel.has(id)) ? 1 : 0
  /* TWO FORMS, COUNTED ONE BY ONE (his D3413 144 A — "each form is counted on its own, never added up"; the reader finding
     relayed by the coordinator, 9 Dec 26): the award editor is one form, the person picked and the bar's own boxes another
     (his D3442 reading 7). One box in each asks nothing; the tracker's count is what the forms that ask hold. A DOOR reads
     the two apart (`parts` — the fix round's item 6, chat 325): its card names the editor "OIL tracker" by the window's head
     (D3442 reading 16) and the bar in its own words, "OIL credits · Cinch" (reading 13), as this window's own card does */
  const edRecord = editId !== null ? { record: { coll: 'lw.ledger', id: editId } } : {}
  const pickedIds = orderIds.filter(id => sel.has(id))
  const barName = `OIL credits · ${namesOf(pickedIds)}`
  const count = {
    boxes: formsOneByOne(editBoxes, picked + barBoxes), ...edRecord,
    parts: [{ boxes: editBoxes, sel: '.oil-e.editing', ...edRecord }, { boxes: picked + barBoxes, name: barName, sel: '[data-testid="oil-credit-panel"]' }],
  }
  useLayoutEffect(() => {
    live.current = { editing: editId !== null, editBoxes, bar: hasSel, barBoxes: picked + barBoxes, barName, pickedIds }
  })
  /* ---- SETTINGS (admin) ------------------------------------------------ */
  if (view === 'settings' && admin) {
    const exp = oilPolicy.expiry
    const setUnit = (unit: OilExpiryUnit) =>
      setOilPolicy({ expiry: { n: exp?.unit === unit ? exp.n : unit === 'days' ? 90 : 6, unit } })
    return (
      <Sheet testid="oil-sheet" label="OIL tracker settings" onClose={onClose} full count={count}>
        <div className="bidsheet-hd">
          <span className="who">OIL TRACKER</span>
          <span className="dt">settings · squadron-wide</span>
          <SheetX testid="oil-close" label="Close" />
        </div>
        {/* a failed save's warning, under this full-screen sheet's own head: the sheet lies over Raptor's top bar, whose
            own warning cannot be seen from here ([SAVE-NOTE-COVERS], D587 — Astra's read, F1; ui/SaveStatus.tsx) */}
        <SaveBand />
        <div className="oil-set">
          <div className="bidsheet-row">
            <span className="lab">OIL lasts</span>
            <button className={`tchip${!exp ? ' on' : ''}`} data-testid="oil-exp-forever" onClick={() => setOilPolicy({ expiry: null })}>Forever</button>
            <button className={`tchip${exp?.unit === 'days' ? ' on' : ''}`} data-testid="oil-exp-days" onClick={() => setUnit('days')}>Days</button>
            <button className={`tchip${exp?.unit === 'months' ? ' on' : ''}`} data-testid="oil-exp-months" onClick={() => setUnit('months')}>Months</button>
            {exp && (
              <IntField
                testid="oil-exp-n"
                label={`OIL lasts, in ${exp.unit}`}
                value={exp.n}
                min={1}
                max={exp.unit === 'days' ? MAX_EXPIRY_DAYS : MAX_EXPIRY_MONTHS}
                onCommit={n => setOilPolicy({ expiry: { n, unit: exp.unit } })}
              />
            )}
          </div>
          <span className="note">
            {exp
              ? `A credit can be used for ${exp.n} ${exp.unit} from the day it was earned or given; whatever is left after that expires and leaves the balance.`
              : 'A credit never expires.'}
            {' '}Counted from each credit's own date. The opening figure never expires. A change here re-reads every balance.
          </span>
          <div className="bidsheet-row">
            <span className="lab">History</span>
            <button className={`tchip${oilPolicy.historyMonths === null ? ' on' : ''}`} data-testid="oil-hist-first" onClick={() => setOilPolicy({ historyMonths: null })}>From first entry</button>
            <button className={`tchip${oilPolicy.historyMonths !== null ? ' on' : ''}`} data-testid="oil-hist-months" onClick={() => setOilPolicy({ historyMonths: oilPolicy.historyMonths ?? 6 })}>Last N months</button>
            {oilPolicy.historyMonths !== null && (
              <IntField testid="oil-hist-n" label="History, in months" value={oilPolicy.historyMonths} min={1} max={MAX_HISTORY_MONTHS} onCommit={n => setOilPolicy({ historyMonths: n })} />
            )}
          </div>
          <span className="note">The window the tracker opens on. Anyone can widen or narrow it while looking.</span>
          <div className="bidsheet-row">
            <button className="tchip" data-testid="oil-settings-done" onClick={() => setView('grid')}>‹ Back to the tracker</button>
          </div>
        </div>
      </Sheet>
    )
  }

  /* ---- THE GRID -------------------------------------------------------- */
  // Every person's boxes in the window, and the set of years they span. A
  // dead credit is tagged `archived` and, with the archive closed, left out
  // of the strip (but counted, so the row's archive cell can say how many).
  const boxesOf = new Map<string, Box[]>()
  const archivedOf = new Map<string, number>()
  const years = new Set<string>()
  let anyBox = false
  for (const p of roster) {
    const led = ledgers.get(p.id)!
    const all: Box[] = []
    for (const c of led.credits) {
      // A credit shows when its own day is in the window, or any day taken
      // from it is — a March credit drawn on in August belongs to August's
      // reader too.
      if (!(inWindow(c.date, win.from, win.to) || c.used.some(u => inWindow(u.date, win.from, win.to)))) continue
      const dead = c.left === 0 && (c.used.length > 0 || c.expired > 0)
      all.push({ year: yearOf(c.date, first?.slice(0, 4) ?? thisYear), date: c.date, c, ...(dead ? { archived: true as const } : {}) })
    }
    for (const d of led.debits) {
      // A take nothing covered, or an admin's correction (its own record,
      // editable) — the rest of a debit lives inside the credit it drew from.
      if (!(d.unbacked > 0 || d.source === 'correction')) continue
      if (!inWindow(d.date, win.from, win.to)) continue
      all.push({ year: yearOf(d.date, thisYear), date: d.date, d })
    }
    all.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    archivedOf.set(p.id, all.filter(b => b.archived).length)
    const boxes = archiveOpen ? all : all.filter(b => !b.archived)
    for (const b of boxes) years.add(b.year)
    if (boxes.length) anyBox = true
    boxesOf.set(p.id, boxes)
  }
  const lanes = [...years].sort()
  const span = 3 + Math.max(1, lanes.length) + 1   // name, bal, archive, lanes (or one filler), filler

  const selIds = orderIds.filter(id => sel.has(id))

  const renderBox = (p: Person, b: Box, lane: string): ReactNode => {
    // A ledger id is unique on its own; an earned / opening id is per war and
    // date, shared across people, so the test id carries the person too.
    const tid = (id: string, ledgerId?: string) => (ledgerId ? id : `${p.id}-${id}`)
    if (b.c) {
      const c = b.c
      const usedUp = c.left === 0 && !c.expired && c.used.length > 0
      const editing = editId !== null && c.ledgerId === editId
      const cls = `oil-e credit${c.source === 'grant' ? ' grant' : ''}${usedUp ? ' used' : ''}${c.expired ? ' expired' : ''}${editing ? ' editing' : ''}`
      /* every AWARD is a ledger entry, however it was given — one editor for all (the automatic credit is the
         schedule's, never edited here) */
      const canEdit = admin && c.source === 'grant'
      if (editing) {
        return (
          <div key={c.id} className={cls} data-testid={`oil-entry-${tid(c.id, c.ledgerId)}`}>
            {/* ONE FIXED LAYOUT (his D2150, D2155 — option 2, drawn docs/mock/2026-11-17-lw-oil-editor/, img/*-o2-*.png): amount,
               AM, PM and the date on line 1; reason and given-by side by side on line 2; Save, Cancel and Delete on line 3.
               Changing the amount, between a half day and any other, moves nothing: AM / PM keep their place, left empty
               (not greyed) when the amount is not a half day, and Delete is always as wide as "Really delete?". */}
            <div className="oil-edit aw" data-testid="oil-edit-award">
              <input type="number" step="0.5" className="oil-num" data-testid="oil-edit-amt" value={eAmt} onChange={e => setEAmt(e.target.value)} aria-label="Days" />
              {/* half a day takes a half (D1164): the award's own, else the default of the day the edit saves to (`eDate`,
                  the date the store reads the same default on — M4); an award's day never changes (D260), so it is its own */}
              {Number(eAmt) === 0.5 ? (
                <HalfPick testid="oil-edit-half" value={eHalf ?? defaultAwardHalf(p.id, eDate, c.ledgerId)} onPick={setEHalf} />
              ) : (
                /* the pair's place, kept at the pair's own size and empty — the pair's own buttons, hidden and out of reach,
                   so it measures exactly as the pair does (drawn as plain words it stood about half a pixel shorter, and
                   every line below slid by that much — chat 100's browser test, 17 Nov 26) */
                <span className="oil-halfgap" aria-hidden="true">
                  <button type="button" className="tchip half" tabIndex={-1}>AM</button>
                  <button type="button" className="tchip half" tabIndex={-1}>PM</button>
                </span>
              )}
              {/* AN AWARD'S DATE IS SHOWN, NEVER CHANGED (D260's reading — delete it and give it again on the right
                  day); the store refuses a changed date on an award too */}
              <span className="oil-dateread" data-testid="oil-edit-date">{shortDate(eDate)}</span>
              <input className="oil-text" data-testid="oil-edit-reason" maxLength={MAX_REASON} value={eReason} onChange={e => setEReason(e.target.value)} aria-label="Reason" placeholder="reason" />
              <input className="oil-text given" data-testid="oil-edit-given" maxLength={MAX_GIVEN_BY} value={eGiven} onChange={e => setEGiven(e.target.value)} aria-label="Given by" placeholder="given by (optional)" />
              <span className="acts">
                <button className="dchip approve" data-testid="oil-edit-save" onClick={saveEdit}>Save</button>
                <button className="tchip clear" data-testid="oil-edit-cancel" onClick={() => setEditId(null)}>Cancel</button>
                <button
                  className={`tchip oil-delb${armDel === c.ledgerId ? ' arm' : ' clear'}`}
                  data-testid={`oil-del-${c.ledgerId}`}
                  onClick={() => { if (armDel === c.ledgerId) { removeLedgerEntry(c.ledgerId!); setArmDel(null); setEditId(null); done() } else setArmDel(c.ledgerId!) }}
                >
                  <span>{armDel === c.ledgerId ? 'Really delete?' : 'Delete'}</span>
                </button>
              </span>
              {eErr && <span className="note warn" data-testid="oil-edit-err">{eErr}</span>}
            </div>
          </div>
        )
      }
      return (
        <div
          key={c.id}
          className={cls}
          data-testid={`oil-entry-${tid(c.id, c.ledgerId)}`}
          role={canEdit ? 'button' : undefined}
          tabIndex={canEdit ? 0 : undefined}
          onClick={canEdit ? () => startEdit(c) : undefined}
          onKeyDown={canEdit ? e => { if (e.key === 'Enter') { e.preventDefault(); pressAsClick(e.currentTarget) } } : undefined}
          title={canEdit ? 'Tap to edit this credit' : undefined}
        >
          <div className="l1">
            <span className="amt">{signed(c.amount)}</span>
            {/* an HO's half beside its date (D1164), as the grid draws it */}
            <span className="dt">{c.date ? dmy(c.date, lane) : 'carried in'}{c.half ? ` ${c.half === 'pm' ? 'PM' : 'AM'}` : ''}</span>
            {c.source === 'auto' && <span className="by auto">Auto</span>}
            {/* Who said so — on a grant since 2 Sep 26, and now on a
                hand-typed credit too, where it answers the sharper question:
                the schedule is its own evidence, a typed credit has none. */}
            {c.givenBy && <span className="by">{c.givenBy}</span>}
          </div>
          <div className="l2">
            <span className="rt">
              {c.reason || (c.source === 'grant'
                /* an award given on the grid needs no reason (plan §2.2); its box says so, and — for an admin, on a phone
                   too, where no hover title shows — that a tap adds one (Fable's final read, F1) */
                ? <span className="rt muted" data-testid={`oil-noreason-${tid(c.id, c.ledgerId)}`}>{admin ? 'no reason — tap to add one' : 'no reason given'}</span>
                : '')}
              {/* EVERY worked period, as the day's sheet and the day's list print them (BidPicker, DayList) — this printed
                  only the first, so a full day earned from a morning desk and an afternoon sortie read "06:00–06:30"
                  (Astra's scenario read of [OIL-WORK-START], F1, 6 Oct 26) */}
              {c.hours?.[0] && <span className="oil-hrs"> · {c.hours.map(([a, b]) => `${hhmm(a)}–${hhmm(b)}`).join(', ')}</span>}
            </span>
          </div>
          <div className="l3">
            {/* one row per take (owner, 2 Sep 26 — "subsequent inputs on a new row") */}
            {/* eslint-disable-next-line react-doctor/no-array-index-as-key -- a credit's takes in the ledger's order, drawn afresh from it and never edited in place; two takes may share a day and an amount, so the place is their only identity */}
            <span className="tk">{c.used.map((u, i) => <span key={i} className="tk1">−{show(u.amount)} {dmy(u.date, lane)}</span>)}</span>
            <span className={`left${c.expired ? ' zero exp' : c.left === 0 ? ' zero' : ''}`} data-testid={`oil-status-${tid(c.id, c.ledgerId)}`}>
              {c.expired ? `expired ${dmy(c.expires!, lane)}` : `${show(c.left)} left`}
            </span>
          </div>
        </div>
      )
    }
    const d = b.d!
    const editing = d.source === 'correction' && editId !== null && d.ledgerId === editId
    if (editing) {
      return (
        <div key={d.id} className="oil-e take editing" data-testid={`oil-entry-${tid(d.id, d.ledgerId)}`}>
          <div className="oil-edit">
            <input type="number" step="0.5" className="oil-num" data-testid="oil-edit-amt" value={eAmt} onChange={e => setEAmt(e.target.value)} aria-label="Days" />
            <DayChip testid="oil-edit-date" value={eDate} today={today} onPick={setEDate} />
            <input className="oil-text" data-testid="oil-edit-reason" maxLength={MAX_REASON} value={eReason} onChange={e => setEReason(e.target.value)} aria-label="Reason" placeholder="reason" />
            <span className="acts">
              <button className="dchip approve" data-testid="oil-edit-save" onClick={saveEdit}>Save</button>
              <button className="tchip clear" data-testid="oil-edit-cancel" onClick={() => setEditId(null)}>Cancel</button>
              <button
                className={`tchip${armDel === d.ledgerId ? ' arm' : ' clear'}`}
                data-testid={`oil-del-${d.ledgerId}`}
                onClick={() => { if (armDel === d.ledgerId) { removeLedgerEntry(d.ledgerId!); setArmDel(null); setEditId(null); done() } else setArmDel(d.ledgerId!) }}
              >
                {armDel === d.ledgerId ? 'Really delete?' : 'Delete'}
              </button>
            </span>
            {eErr && <span className="note warn" data-testid="oil-edit-err">{eErr}</span>}
          </div>
        </div>
      )
    }
    const canEdit = admin && d.source === 'correction'
    const startCorrEdit = () => {
      setEditId(d.ledgerId!); setEAmt(String(-d.amount)); setEDate(d.date); setEReason(d.reason); setEGiven(''); setEErr(''); setArmDel(null); eIsCorr.current = true
      setEOpened({ corr: true, boxes: [String(-d.amount), d.date, d.reason] }) }
    return (
      <div
        key={d.id}
        className={`oil-e take${d.source === 'correction' ? ' corr' : ''}`}
        data-testid={`oil-entry-${tid(d.id, d.ledgerId)}`}
        role={canEdit ? 'button' : undefined}
        tabIndex={canEdit ? 0 : undefined}
        onClick={canEdit ? startCorrEdit : undefined}
        onKeyDown={canEdit ? e => { if (e.key === 'Enter') { e.preventDefault(); pressAsClick(e.currentTarget) } } : undefined}
      >
        <div className="l1">
          <span className="amt">−{show(d.amount)}</span>
          <span className="dt">{d.date ? dmy(d.date, lane) : 'carried in'}</span>
        </div>
        <div className="l2">
          <span className="rt">
            {d.source === 'correction' ? `${d.reason} · correction` : d.source === 'opening' ? 'opening figure' : 'taken'}
            {d.unbacked ? ' · not covered' : ''}
          </span>
        </div>
      </div>
    )
  }

  const rows: ReactNode[] = []
  let prevG: string | null = null
  for (const p of roster) {
    const g = homeOf(p)
    if (g !== prevG) {
      prevG = g
      const n = roster.filter(x => homeOf(x) === g).length
      rows.push(
        <tr key={`g:${g}`} className="oil-grp" data-testid={`oil-grp-${g}`}>
          <td colSpan={span}><span className="gl">{labelOfGroup(g)}<span className="gcount">· {n}</span></span></td>
        </tr>,
      )
    }
    const led = ledgers.get(p.id)!
    const boxes = boxesOf.get(p.id)!
    // The +/− line counts the carried-in opening figure too, so it reconciles
    // to the balance (owner, 2 Sep 26 — "shouldn't we count the opening
    // balance? … as added"): + is everything in (opening + grants + earned),
    // − is everything out (taken + corrections + a negative opening). The
    // undated opening is always in-window (see `inWindow`), so in the default
    // "from first entry" view + − − === BAL.
    let plus = 0, minus = 0
    for (const c of led.credits) if (inWindow(c.date, win.from, win.to)) plus += c.amount
    for (const d of led.debits) if (inWindow(d.date, win.from, win.to)) minus += d.amount
    const idle = boxes.length === 0
    const archivedN = archivedOf.get(p.id) ?? 0
    const on = sel.has(p.id)
    rows.push(
      <tr key={p.id} className={`oil-row${on ? ' on' : ''}${idle ? ' idle' : ''}${p.id === person ? ' here' : ''}`} data-testid={`oil-row-${p.id}`} data-oilrow={p.id}>
        <td
          className="oil-name f c1"
          data-oilpick=""
          data-testid={`oil-name-${p.id}`}
          role={admin ? 'button' : undefined}
          aria-pressed={admin ? on : undefined}
          tabIndex={admin ? 0 : undefined}
          onClick={admin ? () => toggle(p.id) : undefined}
          onKeyDown={admin ? e => {
            if (e.key !== 'Enter' && e.key !== ' ') return
            e.preventDefault()
            /* (G1-fix2 item 2 (b): the only man left, the bar holding two boxes — his name by the keys folds it as a click
               does, so it is pressed as a click, which the click-away hears and asks about; any other name by the keys
               picks or takes off as before, nothing closed) */
            const L = live.current
            if (L.bar && L.barBoxes >= 2 && L.pickedIds.length === 1 && L.pickedIds[0] === p.id) pressAsClick(e.currentTarget)
            else toggle(p.id)
          } : undefined}
        >
          <span className="who">{p.callsign}</span>
          <span className={`catchip ${catClass(p)}`}>{catText(p)}</span>
        </td>
        <td className="oil-balc f c2">
          <span className={`bal${led.balance < 0 ? ' neg' : led.balance > 0 ? ' pos' : ''}`} data-testid={`oil-bal-${p.id}`}>{show(led.balance)}</span>
          {!idle && (plus > 0 || minus > 0) && (
            <span className="pmline" data-testid={`oil-pm-${p.id}`}>
              {plus > 0 && <><span className="sg g">+</span><span className="nm g">{show(plus)}</span></>}
              {minus > 0 && <><span className="sg r">−</span><span className="nm r">{show(minus)}</span></>}
            </span>
          )}
        </td>
        {/* eslint-disable-next-line react-doctor/click-events-have-key-events -- each row's archive cell is a pointer's shortcut to the ONE Archive switch in the heading (a button, a Tab stop, Enter and Space) — the keyboard's route; a Tab stop here would add one per person for the same switch */}
        <td className={`oil-arch f c3${archiveOpen ? ' open' : ''}`} data-testid={`oil-arch-${p.id}`} onClick={toggleArchive} title={archivedN ? `${archivedN} used-up credit${archivedN === 1 ? '' : 's'} in the archive` : undefined}>
          {archivedN > 0 && <span className="an">{archivedN}</span>}
        </td>
        {lanes.length === 0 ? <td className="lane" /> : lanes.map(y => (
          <td key={y} className="lane">
            <div className="ents">{boxes.filter(b => b.year === y).map(b => renderBox(p, b, y))}</div>
          </td>
        ))}
        <td className="fill" />
      </tr>,
    )
  }

  return (
    <Sheet testid="oil-sheet" label="OIL tracker" onClose={onClose} full count={count}>
      {/* EVERYTHING OVER THE LIST IS ONE SOLID SURFACE (his D1518, 29 Oct 26 — the pinned-part sweep, 30 Oct 26): the head,
          the tools row, and the legend or the date picker when open stand still while the list scrolls under its top edge.
          Apart, they had no fill of their own and stood a few pixels off one another and off the list, so a list drawn past
          its top (his iPhone's spill on the Balances page, which shares this pinch — D1519) showed over the chips and in the
          strips between. In one box, in the sheet's own colour and stacked over the list, nothing of the list can show
          there (oiltracker.css .oil-top); the list keeps what it draws inside its box too. */}
      <div className="oil-top">
      <div className="bidsheet-hd">
        <span className="who">OIL TRACKER</span>
        <span className="dt">{admin ? 'one row per person · the oldest credit is used first' : 'one row per person'}</span>
        <SheetX testid="oil-close" label="Close" />
      </div>
      {/* a failed save's warning, under this full-screen sheet's own head: the sheet lies over Raptor's top bar, whose
          own warning cannot be seen from here ([SAVE-NOTE-COVERS], D587 — Astra's read, F1; ui/SaveStatus.tsx) */}
      <SaveBand />
      <div className="oil-tools">
        <span className="lab">Show</span>
        <button className={`tchip${mode === 'first' ? ' on' : ''}`} data-testid="oil-range-first" onClick={() => { setMode('first'); setPicking(false) }}>
          From first entry
        </button>
        {/* The "Last N months" chip only shows when an admin has made a
           months window the default in Settings; the everyday toolbar is just
           "From first entry" and the calendar (owner, 2 Sep 26). */}
        {oilPolicy.historyMonths !== null && (
          <button className={`tchip${mode === 'months' ? ' on' : ''}`} data-testid="oil-range-months" onClick={() => { setMode('months'); setPicking(false) }}>
            Last {months} months
          </button>
        )}
        <button className={`tchip oil-cal${mode === 'pick' ? ' on' : ''}`} data-testid="oil-range-pick" onClick={() => { setMode('pick'); setPicking(true) }} title="Pick a date range" aria-label="Pick a date range">
          {/* Edit Schedule's line calendar, not the 📅 emoji an iPhone draws in colour (owner D1508, D1707, 5 Nov 26) */}
          <span className="ci" aria-hidden="true"><CalIcon /></span>
          <span className="cl">Range</span>
        </button>
        <span className="oil-right">
          <button className={`tchip${legend ? ' on' : ''}`} data-testid="oil-legend" aria-expanded={legend} onClick={() => setLegend(l => !l)} title="What the boxes mean" aria-label="What the boxes mean">?</button>
          {admin && <button className="tchip oil-gear" data-testid="oil-settings" onClick={() => setView('settings')} title="Settings" aria-label="Settings"><GearIcon /></button>}
        </span>
        <span className="note oil-window" data-testid="oil-window">{win.label}</span>
      </div>
      {mode === 'pick' && picking && (
        <div className="bidsheet-row oil-pickrow">
          <RangePicker testid="oilrange" anchor={today} value={pick} onChange={setPick} />
          <button className="tchip clear" data-testid="oilrange-done" onClick={() => setPicking(false)}>Done</button>
        </div>
      )}
      {legend && (
        <div className="oil-legendbox note" data-testid="oil-legend-text">
          One box = one credit: amount and date, who gave it (<b>Auto</b> = earned on a weekend or PH), and what's left, bottom-right. Days taken show as red lines — the oldest credit is used first. A red box is a day taken with none left. Used-up and expired credits fold into the <b>Archive</b> column by BAL — tap it to see them.
          {admin ? ' Tap a name (or drag down several) to credit them below; tap a credit you gave to edit it.' : ''}
        </div>
      )}
      </div>
      <div ref={wrapRef} className="oil-wrap" data-testid="oil-list">
        <table className="oil-grid" style={zoom !== 1 ? { zoom } : undefined}>
          <thead>
            <tr className="yrs">
              <th className="f c1" />
              <th className="f c2" />
              <th
                className={`oil-arch f c3${archiveOpen ? ' open' : ''}`}
                rowSpan={2}
                data-testid="oil-archive"
                role="button"
                aria-pressed={archiveOpen}
                tabIndex={0}
                title={archiveOpen ? 'Hide the used-up credits' : 'Show the used-up credits'}
                onClick={toggleArchive}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleArchive() } }}
              >
                <span className="vword">Archive</span>
              </th>
              {lanes.length === 0 ? <th className="yl" /> : lanes.map(y => <th key={y} className="yl" data-testid={`oil-year-${y}`}>{y}</th>)}
              <th className="fill" />
            </tr>
            <tr className="cols">
              <th className="f c1">Name</th>
              <th className="f c2">Bal</th>
              <th className="yl" colSpan={Math.max(1, lanes.length)}>Credits · oldest first →</th>
              <th className="fill" />
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
        {!anyBox && <div className="note oil-empty" data-testid="oil-empty">Nothing in this window.</div>}
      </div>
      {admin && selIds.length > 0 && (
        /* NOT KEYED BY THE MEN PICKED (G1-fix2 item 2 (a) — the second reads' Fable F1, Astra 1): a man added or taken off is
           a change of the bar's list, never a new bar — keyed by the pick, it was rebuilt at every name pressed (the mouse,
           the keys, a drag), its amount, date, reason and given-by gone with nothing asked. It reads `ids` at Save and
           works an HO's half out from them on every draw. Folded (no man left), it goes, and opens afresh */
        <CreditForm counter="oil" ids={selIds} who={`OIL credits · ${namesOf(selIds)}`} today={today} onDone={() => { setSel(new Set()); done() }} onCount={setBarBoxes} />
      )}
      {admin && selIds.length === 0 && (
        <div className="oil-bar idle" data-testid="oil-bar-idle">Tap a name to credit OIL · hold and drag down the names to pick several</div>
      )}
    </Sheet>
  )
}
