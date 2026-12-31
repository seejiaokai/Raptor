/* APPROVALS — THE ADMIN'S LIST OF LEAVE WAITING FOR A DECISION (the Leave War overhaul's M4, batch 8 — D1152, D1197, D1184,
   D1189, D1192, D1180, D1181, D1178, D1254, D1420, D1421, D1231, D1361, D1330, D1246, D1175; the red team's A4, A11, B8, B12;
   the build spec docs/superpowers/plans/2026-10-27-lw-m4-build-spec.md §1; drawn full/r22-1-desk, r22-2-desk, r22-3-desk,
   r22-5-phone, r22-6-phone — D1420 "as drawn").

   A tab's page in the grid card's place (LeaveWarPage.tsx). One line a request — the days placed together (D1339, D1346):
   the "new" dot · his puck (the schedule's own — lesson 25) · the kind's box drawn pending (look F) · the dates (a link to
   the grid) · DAYS · LVE BAL · LOWEST AVAIL · PLACED · the paperclip · Approve · Refuse. Oldest first by when it was
   placed. On a phone two lines a request (A11). The figures come from `../approvals.ts`, worked out once per change of the
   war.

   D4036: only requests still waiting are listed. The store decides each line independently.
   A blocked request keeps its reason here until it changes or is checked again on Back.

   APPROVE ALL (A4): approves exactly what the list shows. One press arms it ("Approve 13 — tap again"); a second approves
   every pending line shown as ONE command and one Undo. Anything that changes what the list shows while it is armed — a
   filter, a line decided, an Undo, a request coming or going — disarms it, so the second tap never approves a number he
   did not read.

   NEW (D1231's reading, 8.4): the moment he OPENED the tab is stored (state/apprseen.ts) and the previous one kept for the
   visit: a request placed since wears the cyan dot, and "New N" shows only those. The dots go when he leaves Approvals. */
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent as ButtonClick } from 'react'
import { lwEscCloses } from './lwescape'
import { decisionWords, emptyPeriodWords, useDecisionNote } from './apprnote'
import { useListMotion } from './apprmotion'
import { noteTop } from '../../ui/toast'
import { ignore, pressOf } from '../../ui/presses'
import { isOilUp } from './lwnav'
import { boxText, kindOf } from '../engine'
import { aloneWhy } from './decidedwords'
import { decideRequests, decideWhy, getState, getVersion, postedOutBy, selectWar, warKey, worldUnit, type DecideTo } from '../state/store'
import { cellParts } from '../state/rows'
import type { WarRec } from '../engine'
import { type ApprRow as Row, figuresOf, linesOfWar, pendingCount, pendingElsewhere, type ApprLine } from '../approvals'
import { alsoSince, openRequestDocs, postingPendingTag, puckHtml, rosterCallsign, type AlsoLine } from '../sync'
import { apprSeenAt, openApprovals } from '../../state/apprseen'
import { onCommit, type CommitEnvelope } from '../../command'
import { me } from '../../state/perms'
import { ClipIcon } from '../../ui/icons'
import { KeepWhole } from '../../ui/KeepWhole'
import { askLw, askApprRing, apprMode, apprRingAsked, apprStepAsked, clearApprStep, lwNavVersion, setApprMode, subscribeLwNav, takeApprRing } from './lwnav'
import { ringCell, verticallyInView } from './cellring'
import { useCameUnderFinger } from './gridguard'
import { useCalendarStays } from './pickhold'
import { RangePicker, type Range } from './RangePicker'
import { DecideMark } from './SheetActions'
import { askWarSwitch } from './sheetask'
import { usePhone } from './phone'
import { fitToScreen } from './screenfit'
import { useVersion } from './useStore'
import { datesWords, dm, dow, MON, rangeWords } from './approvaldates'
import './approvals.css'

const fig = (n: number) => String(Math.round(n * 2) / 2).replace('-', '−')

const daysWords = (n: number) => `${fig(n)} ${n === 1 ? 'day' : n <= 1 && n > 0 ? 'day' : 'days'}`
const placedWords = (at?: number) => {
  if (typeof at !== 'number') return '—'
  const d = new Date(at)
  return `${d.getDate()} ${MON[d.getMonth()]} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

type Filter = { kind: 'all' } | { kind: 'new' } | { kind: 'month'; ym: string } | { kind: 'range'; from: string; to: string }
type Decision = Exclude<DecideTo, 'pending'>
type Blocked = { contents: string; to: Decision; why: string }

function currentLines() {
  const st = getState()
  const war = st.wars.find(w => w.period.id === st.period.id)
  return war ? linesOfWar(war) : []
}

// A move or an edit to the request's words or papers may keep the record id.
const coverage = (lines: ApprLine[]) => JSON.stringify(lines.map(l =>
  [l.warId, l.personId, l.parts, l.remarks ?? '', l.till ?? null, l.docIds]))
/* what a press on this one line would decide: the mark each line wears for the list's guard (apprmotion.ts; D4799) */
const lineMark = (l: ApprLine) => coverage([l])

// A cell change also carries the other half and any awards. Follow only the
// requests actually added, moved, retyped or returned to waiting on the grid.
function collectPending(env: CommitEnvelope, ids: Set<string>) {
  for (const c of env.changes) {
    if (c.collection !== 'lw.cell' || !Array.isArray(c.after)) continue
    const { pid, warId } = cellParts(c.id)
    for (const r of c.after as WarRec[]) {
      if (r.kind !== 'request' || r.state !== 'pending') continue
      if (Array.isArray(c.before) && c.before.some(old => old.id === r.id && old.code === r.code && old.state === r.state)) continue
      ids.add(JSON.stringify([warId, pid, r.id]))
    }
  }
}

/* the visit's own facts the slim bar reads too (it lives outside the page) — `pending` the page's own count, the period
   on view, as its header says it (the scenario designer's 17); -1 before the page has drawn. The bar is drawn again when
   they change: after a pick the page learns 149's own visit a moment later, and the bar went on saying "1 pending" with
   149's new bid unsaid (the full check, 27 Dec 26) */
let VISIT = { newCount: 0, pending: -1 }
const VISIT_SUBS = new Set<() => void>()
const visitNow = () => VISIT
const onVisit = (f: () => void) => { VISIT_SUBS.add(f); return () => { VISIT_SUBS.delete(f) } }
function tellVisit(newCount: number, pending: number): void {
  if (VISIT.newCount === newCount && VISIT.pending === pending) return
  VISIT = { newCount, pending }
  for (const f of VISIT_SUBS) f()
}

/* NEW — placed since he last looked, by someone else: what he placed himself is no news to him (the scenario designer's
   16; the same as "Also since you last looked", which never lists what he did himself) */
const isNewFor = (l: ApprLine, prev: number, me: string | null): boolean =>
  typeof l.placedAt === 'number' && l.placedAt > prev && !(me != null && l.placedBy != null && String(l.placedBy) === me)

function inFilter(l: ApprLine, f: Filter, prev: number, me: string | null): boolean {
  if (f.kind === 'all') return true
  if (f.kind === 'new') return isNewFor(l, prev, me)
  const days = l.parts.map(p => p.date)
  if (f.kind === 'month') return days.some(d => d.slice(0, 7) === f.ym)
  return days.some(d => d >= f.from && d <= f.to)
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the page's rows, the armed Approve all and the visit's facts share one set of state and refs; split, its hooks and the order its effects run in would move, on the page that decides leave
export function ApprovalsPage({ shown }: { shown: boolean }) {
  useVersion()
  const phone = usePhone()
  const st = getState()
  const version = getVersion()
  const pid = me()
  /* the moment he opened it — written now, the previous one kept for this visit (state/apprseen.ts) — ONE PER SQUADRON
     (batch 1's second half §3 item 7, R2): the moment of the war this page shows, so 142's visit leaves 149's "New" */
  const [prev, setPrev] = useState<number | null>(null)
  /* …and only once he SEES it: with the bar alone up, a pick reads 149's last visit and writes none, or 149's new bids, never
     looked at, read "New 0" when he opened them (the short check, 27 Dec 26, D1231). Back from the bar is the same visit. */
  const visitOf = useRef<{ war: string; opened: boolean } | null>(null)
  const war = worldUnit()
  // eslint-disable-next-line react-doctor/rendering-hydration-no-flicker -- once per visit of each squadron's war: opening writes the moment he opened it, so a re-run would move his "since you last looked" mark mid-visit — another squadron's war loaded under the page is a visit of its own; and that write to storage is a side effect no render may make — until it runs nothing is marked new, so nothing flashes
  useEffect(() => {
    const who = pid != null ? String(pid) : null, v = visitOf.current
    if (v && v.war === war && (v.opened || !shown)) return
    visitOf.current = { war, opened: shown }
    setPrev(shown ? openApprovals(who, war) : apprSeenAt(who, war))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- (the same: who he is never changes while this page is drawn, and a re-run would move his mark)
  }, [war, shown])
  const [filter, setFilterRaw] = useState<Filter>({ kind: 'all' })
  const [picking, setPicking] = useState(false)
  const pickRef = useRef<HTMLDivElement | null>(null)
  const pickBtn = useRef<HTMLButtonElement | null>(null)
  const came = useCameUnderFinger()
  /* "Pick dates…" is a click-open popup: it closes on a click outside it (its button counting as inside) and on Escape, the keyboard back on its button
     (4 Sep 26; the scenario designer's 14).
     IT GOES AT THAT PRESS'S CLICK, NEVER AS THE PRESS LANDS (chat 666, 30 Dec 26: the cause of M4 and of every mend to it since). The calendar stands above the
     list, so its going moves every line. Closed as a press landed, the list moved under a finger still down, and the click the browser then made of that
     press was hit against lines that had not been there when he pressed. So the click had to be found and taken, and each way of finding it (so long from
     the press, from the lift, by the control each was on, by the app's record of presses) left an order of events in which it was missed, or another was
     taken for it: a key's click before it, no click at all, one later than the wait, a control that never moved. A click is the browser's own word that the
     press is over and was a tap. Until it comes nothing has moved, so it falls on what he pressed and nothing of that press is left to find: no listener
     here outlives the calendar, and none keeps a clock.
     - A PRESS THAT MAKES NO CLICK CLOSES NOTHING: a finger that scrolls the page from outside it (D1421: the list jumped under that very finger), a long
       press, the right button.
     - INSIDE IS WHERE THE PRESS WENT DOWN (ui/presses.ts), wherever its click falls: one dragged off the calendar leaves it up, and one that went down
       outside picks no day and does not open it again. A click no press here made is judged by where it falls.
     - A KEY'S CLICK IS NO PRESS OUTSIDE: Enter on a chip does the chip's job and leaves it up, as it always did. Of the keys only Escape closes it.
     - THE CLICK DOES ITS JOB WHERE NOTHING WILL MOVE (R2-2): the top bar's Undo, the bell, the Grid tab, a chip, "Approve all" need no second press. In the
       box the calendar shares with the list it only closes the calendar (M4, D1421): every line there is about to move.
     - THE LINES THAT THEN COME UP ARE THE LIST'S OWN TO GUARD, whatever closed it: this click, the last day, its own button, Escape; and so is whatever else
       the page brings under the finger, for its second tap (apprmotion.ts; D4036).
     - NO PRESS DECIDES A LEAVE IT DID NOT GO DOWN ON: a click that falls on a line, or on "Approve all" already asking, its press begun elsewhere, does
       nothing there (the page had moved between the two: read in the code, no way to press it known). ONLY THOSE: a browser moves a finger's tap that just
       missed a chip or a day to it, and that is the chip or the day he meant.
     WHY NOT THE POINTER'S DOWN, as the project's guide writes this rule (docs/guide-full.md, "A click-open popup closes on a click outside it"): his own word
     is a click outside it, and the guide's example lies over the page, so nothing moves as it goes. This calendar holds the list down.
     HIS IPHONE MAKES A CLICK OF A TAP ON BARE CARD: Safari does so where the thing tapped, or anything round it up to the document, listens for one (WebKit's
     nodeRespondingToClickEvents). React listens on #root, round the whole app (main.tsx); below the app's foot, where the page has only its own bottom pad,
     this listener on the document does. So nothing is added for it. */
  useEffect(() => {
    if (!picking) return
    /* (the calendar itself: its box runs on past its right side, and that strip is bare card) */
    const inside = (n: Node | null): boolean => !!n && (!!pickRef.current?.firstElementChild?.contains(n) || !!pickBtn.current?.contains(n))
    const click = (e: MouseEvent) => {
      if (e.detail === 0) return
      const t = e.target instanceof Node ? e.target : null, p = pressOf(e), sc = scrollRef.current
      const decides = e.target instanceof Element ? e.target.closest('.appr-line, .appr-aline, .appr-all.armed') : null, strayed = !!p && !!decides && !p.path.includes(decides)
      const stop = () => { e.preventDefault(); e.stopPropagation() }
      /* (a finger just beside a day of its last column, and the browser gives that day the click: inside) */
      if (p ? p.path.some(inside) || (inside(t) && p.path.includes(pickRef.current!)) : inside(t)) { if (strayed) { ignore(e); stop() } return }
      /* on a PC the calendar opens inside the box that scrolls (the walk's W3, below): a press on that box's own scroll bar, dragged to reach the
         calendar's last weeks on a short window, is not a press outside it */
      if (sc && t === sc && e.offsetX >= sc.clientWidth) return
      setPicking(false)
      if (strayed || inside(t) || (sc && t && sc.contains(t))) stop()
    }
    const offEsc = lwEscCloses(() => pickRef.current, () => { setPicking(false); pickBtn.current?.focus() }, pickBtn.current, { inPlace: true })
    /* (on the document, on the way down: after the window's guards, so a click one of them refused closes nothing, and before anything it falls on) */
    document.addEventListener('click', click, true)
    return () => { document.removeEventListener('click', click, true); offEsc() }
  }, [picking])
  /* "Approve all" asking: for which requests, and which asking it is, counted, for a press answers only the one it began on (apprmotion.ts) */
  const [armed, setArmed] = useState<{ sig: string; n: number } | null>(null)
  const asked = useRef(0)
  /* ANOTHER PERIOD STARTS THE PICK AFRESH (the D1444 read's F2): the rows already start afresh with the period (D1421), but the
     filter did not — "+2 in JAN - DEC 27 ›" with Feb picked opened the other period on the old Feb ("Nothing here for these
     dates", no chip lit, Approve all 0). The filter, the date picker and an armed Approve all go with the period. */
  /* …and so does another squadron's war (the fix read's A2, the re-walk's N1 — D2197): the visit is the war's squadron AND
     its period, since two squadrons' periods with the same dates share an id — kept by the period alone, a pick of the
     other squadron left the old one's rows, filter and armed Approve all on the page */
  const periodId = warKey(st.period.id)
  /* …and the box back to the new list's first request before the frame is drawn, never one frame at the old place (the fix
     read, 13 Nov 26). On the page's first showing this wipes nothing: the page is made anew for each visit (LeaveWarPage.tsx). */
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs only when the period changes: listTop reads the box and its place from refs and the PC/phone split as it stands then, so a re-run on those would throw away the list's place mid-visit
  useLayoutEffect(() => { listTop() }, [periodId])

  /* ON A PC THE PAGE FILLS THE SCREEN UNDER THE TAB ROW AND ONLY ITS LIST SCROLLS, AS THE BALANCES PAGE DOES (his D2006,
     12 Nov 26 — the drawings docs/superpowers/specs/2026-11-12-approvals-scroll-drawings.md, pictures 1–4): the title, the
     chips, Approve all and the column headings stay; the card reaches the foot of the screen however short the list, empty
     below its last request, so its edge stays put when a month is picked (his D2008, 13 Nov 26). Fitted by the Balances
     page's own rule — the screen's TRUE height (screenfit.ts; lesson 31) — and, while it is up, the window keeps no bottom
     pad to scroll by (`body.lw-appr-on`, approvals.css), as `body.lw-bal-on` does for Balances.
     ON A PHONE IT STAYS AS IT IS TODAY — the whole page scrolls, so more requests are seen at once (D2006's phone half, his
     choice B): no height, no pad dropped, no box of its own. "A phone" is the Leave War's own `(max-width: 700px)`
     (phone.ts) — the split the two pages already draw by; a tablet held either way, or any window wider than 700, is a PC.
     WHILE THE PAGE WAITS BEHIND THE GRID (the slim bar up — a request's dates tapped) it is hidden: its height and the
     dropped pad go, so the grid's own page keeps its pad, and come back with Back ▴. THE LIST KEEPS ITS OWN PLACE across
     that: the window's scroll, which LeaveWarPage.tsx `Body` gives back, is nothing on a PC now, and a box hidden from the
     screen may forget its place (or report a scroll to the top while hidden) — so its place is kept here, read only while
     the page is up, and handed back as it comes up (the drawings' finding, 12 Nov 26). */
  const pageRef = useRef<HTMLElement | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const listY = useRef(0)
  const fits = shown && !phone
  useLayoutEffect(() => {
    const el = pageRef.current
    if (!el || !fits) return
    document.body.classList.add('lw-appr-on')
    const fit = () => fitToScreen(el)
    fit()
    if (scrollRef.current) scrollRef.current.scrollTop = listY.current
    window.addEventListener('resize', fit)
    return () => { window.removeEventListener('resize', fit); el.style.height = ''; document.body.classList.remove('lw-appr-on') }
  }, [fits])
  /* ON A PC "Pick dates…" OPENS ITS CALENDAR AT THE TOP OF THE BOX THAT SCROLLS (the walk's W3, 13 Nov 26): between the chips
     and that box, in a card fixed to the screen's height, a short window squeezed the list to nothing and cut off the
     calendar's last weeks where nothing could scroll to them — on main the window scrolled to them. Inside the box the wheel
     reaches every day and the list under it, as on main the calendar pushed the list down the page; the box goes back to its
     top as the calendar opens, so the calendar is in view under the chip that opened it. */
  /* …and to its LEFT: on a narrow PC the box scrolls sideways too, and scrolled right to reach Approve and Refuse the calendar,
     at the box's left, would open out of sight (the fix read's finding, 13 Nov 26) */
  useLayoutEffect(() => { const sc = scrollRef.current; if (picking && fits && sc) { sc.scrollTop = 0; sc.scrollLeft = 0 } }, [picking, fits])
  /* …and from then until it closes only his own scroll moves it (D4794). Asked after the page is fitted and that box is at its top, above */
  useCalendarStays(picking && shown, fits, pickRef, scrollRef)
  /* the list back to its first request, from the box's left, and that kept as his place — new dates or another period
     (`setFilter`, the period's own reset above); on a phone there is no box of its own and the window is left as it was */
  function listTop() {
    listY.current = 0
    const sc = scrollRef.current
    if (fits && sc) { sc.scrollTop = 0; sc.scrollLeft = 0 }
  }
  const owed = useRef<{ top?: true; view?: { at: string; ids: ReadonlySet<string> } }>({})
  /* a line of the list brought into view where it is out of it: under the pinned headings or the top bar, past the foot or the note */
  function intoView(index: number) {
    const sc = scrollRef.current
    const el = sc?.querySelectorAll<HTMLElement>('.appr-line')[index]
    if (!sc || !el) return
    const top = (phone ? document.querySelector('.topbar') : sc.querySelector('.appr-cols'))?.getBoundingClientRect().bottom ?? 0
    const bottom = Math.min(phone ? window.innerHeight : sc.getBoundingClientRect().bottom, noteTop(window.innerHeight) ?? Infinity)
    if (!verticallyInView(el.getBoundingClientRect(), top, bottom)) el.scrollIntoView?.({ block: 'center', inline: 'nearest' })
  }
  const [ring, setRing] = useState<{ keys: Set<string>; center: boolean } | null>(null)
  /* A blocked press changes no record. Keep its reason only for this exact request. */
  const [blocked, setBlocked] = useState(new Map<string, Blocked>())
  const rowsRef = useRef<Row[]>([])
  const trip = useRef({ changed: false, ids: new Set<string>() })
  const fresh = useMemo(currentLines, [version, periodId])
  // D4091: remember months across the entire visit, including a trip to
  // the grid. A fresh filter starts with just the months pending now.
  const pendingMonths = useMemo(() => new Set(fresh.flatMap(l => l.parts.map(p => p.date.slice(0, 7)))), [fresh])
  const [keptMonths, setKeptMonths] = useState(pendingMonths)
  if ([...pendingMonths].some(m => !keptMonths.has(m))) setKeptMonths(new Set([...keptMonths, ...pendingMonths]))
  const step = apprStepAsked()
  const landing = shown && step?.warId === st.period.id ? step : null
  const people = st.people
  const rows = useMemo<Row[]>(() => {
    const byId = new Map<string, (typeof people)[number]>()
    for (const p of people) if (!byId.has(p.id)) byId.set(p.id, p)
    return fresh.map(line => {
      const reason = blocked.get(line.key)
      const msg = reason && reason.contents === JSON.stringify(line) ? reason.why : undefined
      return { key: line.key, line, msg, figs: figuresOf(line, byId.get(line.personId)) }
    })
  }, [fresh, people, blocked])
  useLayoutEffect(() => { rowsRef.current = rows }, [rows])
  // Reset the visit in this render. A layout update here forces a second
  // commit and flushes the sibling grid's effects while it is still hidden.
  const [visit, setVisit] = useState(periodId)
  if (visit !== periodId) {
    setVisit(periodId)
    setKeptMonths(pendingMonths)
    setFilterRaw({ kind: 'all' })
    setPicking(false)
    setArmed(null)
    setRing(null)
    setBlocked(new Map())
  }
  useLayoutEffect(() => { trip.current = { changed: false, ids: new Set() }; owed.current = {} }, [periodId])
  useLayoutEffect(() => {
    if (!shown) {
      setArmed(null)
      setRing(null)
      return
    }
    const { changed, ids } = trip.current
    if (!changed) return
    trip.current = { changed: false, ids: new Set() }
    const keys = rowsRef.current.filter(({ line }) => line.parts.some(p =>
      ids.has(JSON.stringify([line.warId, line.personId, p.recId])))).map(r => r.key)
    if (keys.length) {
      owed.current = {}
      setKeptMonths(pendingMonths)
      setFilterRaw({ kind: 'all' })
      setPicking(false)
      setRing({ keys: new Set(keys), center: true })
    }
    // Recheck only presses previously blocked on an unchanged request.
    const next = new Map<string, Blocked>()
    for (const { line, msg } of rowsRef.current) {
      if (!msg) continue
      const reason = blocked.get(line.key)!
      const why = decideWhy({ personId: line.personId, parts: line.parts, to: reason.to })
      if (why) next.set(line.key, { ...reason, why })
    }
    if (blocked.size) setBlocked(next)
  }, [shown, blocked, pendingMonths])

  const seen = prev ?? Number.MAX_SAFE_INTEGER
  const mePid = pid != null ? String(pid) : null
  const isNew = (r: Row) => isNewFor(r.line, seen, mePid)
  const newCount = rows.filter(isNew).length
  const pendingHere = rows.length
  useLayoutEffect(() => { tellVisit(newCount, pendingHere) }, [newCount, pendingHere])
  const shownRows = rows.filter(r => inFilter(r.line, filter, seen, mePid))
  // D4013: reveal the pending requests restored by this step and land on the first.
  const requests = new Set(landing?.requestIds)
  const targets = landing ? rows.filter(r => r.line.parts.some(p => p.recId && requests.has(p.recId))) : []
  const row = targets[0]
  if (filter.kind !== 'all' && targets.some(r => !inFilter(r.line, filter, seen, mePid))) {
    setFilterRaw({ kind: 'all' })
    setArmed(null)
  }
  if (landing && !row && ring) setRing(null)
  const landOn = useEffectEvent(intoView)
  useLayoutEffect(() => {
    if (!landing || (landing.switching && (filter.kind !== 'all' || picking))) return
    clearApprStep()
    owed.current.view = undefined
    if (!row) return
    const index = shownRows.indexOf(row)
    askApprRing({ personId: row.line.personId, date: row.line.from, stepKey: row.key })
    /* (Undo by the keys, the calendar of "Pick dates…" still up: its line is outlined, and nothing is scrolled under him: D4794. It is brought into
       view once the calendar has closed, below: D4013) */
    if (picking) { owed.current = { view: { at: periodId, ids: new Set(landing.requestIds) } }; return }
    landOn(index)
  }, [landing, filter.kind, picking, periodId, row, shownRows])
  /* WHAT THE LIST IS OWED ONCE THE CALENDAR HAS CLOSED, the later ask of the two: its top, where a chip was pressed by the keys while it was up; or the
     line holding a request an Undo brought back, if it still waits, outlined afresh (D4013: "outlined in blue and brought into view"). THE REQUEST ITSELF IS
     REMEMBERED, never its outline: that lasts 6 seconds and the calendar as long as he likes, and the line stayed out of view. A later Undo or another choice of
     dates takes its place. In this drawing, so before the lines are looked at where they stand (apprmotion.ts) */
  const calendarGone = useEffectEvent(() => {
    const { top, view } = owed.current
    if (picking || (!top && !view)) return
    owed.current = {}
    if (top) { listTop(); return }
    const index = view!.at === periodId ? shownRows.findIndex(r => r.line.parts.some(p => p.recId && view!.ids.has(p.recId))) : -1
    if (index < 0) return
    setRing({ keys: new Set([shownRows[index]!.key]), center: false })
    /* (an outline it still wears does not start over because it is asked for again: its own clock is put back, as the Inputs page does; never the row, nor its slide) */
    const line = scrollRef.current?.querySelectorAll('.appr-line')[index]
    for (const a of line?.getAnimations?.() ?? []) if ((a as CSSAnimation).animationName === 'lwring') a.currentTime = 0
    intoView(index)
  })
  useLayoutEffect(() => { calendarGone() }, [picking])
  const toApprove = shownRows
  const sig = coverage(shownRows.map(r => r.line))
  const isArmed = armed !== null && armed.sig === sig && shownRows.length > 0
  if (armed !== null && !isArmed) setArmed(null)

  const motion = useListMotion(pageRef, shown, periodId, filter, picking, () => setArmed(null))
  const { current: note, button: undoButton, show: showNote, take: takeNote, retire: dropNote } = useDecisionNote(
    JSON.stringify([periodId, pid]), shown && !isOilUp())
  const protectNote = useEffectEvent(() => { if (undoButton.current) motion.protect(undoButton.current) })
  useLayoutEffect(() => { if (note) protectNote() }, [note])
  const allButton = useRef<HTMLButtonElement | null>(null)
  const protectAll = useEffectEvent(() => { if (allButton.current) motion.protect(allButton.current) })
  useLayoutEffect(() => { if (isArmed) protectAll() }, [isArmed])
  const decisionStep = useRef<number | null>(null)

  const onWarCommit = useEffectEvent((env: CommitEnvelope) => {
    if (env.stamp?.lw && env.stamp.lw !== war) return
    if (env.type === 'lw.decide' && env.actor.personId === pid) decisionStep.current = env.seq
    if (shown && env.changes.some(c => c.collection === 'lw.cell' || c.collection === 'inputs')) motion.measure()
    if (!shown) {
      trip.current.changed = true
      if (pid && env.actor.personId === pid) collectPending(env, trip.current.ids)
    } else if (env.type === 'undo.restore' && env.origin === 'restore') {
      setArmed(null)
      setRing(null)
    }
    // Check every command, including two changes reversed before React paints.
    if (armed === null && !blocked.size) return
    const lines = currentLines()
    if (armed !== null && coverage(lines.filter(l => inFilter(l, filter, seen, mePid))) !== armed.sig) setArmed(null)
    if (blocked.size) {
      const byKey = new Map(lines.map(l => [l.key, l]))
      const changed = [...blocked].filter(([key, reason]) => JSON.stringify(byKey.get(key)) !== reason.contents)
      if (changed.length) setBlocked(previous => {
        const next = new Map(previous)
        for (const [key] of changed) next.delete(key)
        return next
      })
    }
  })
  useLayoutEffect(() => onCommit(env => onWarCommit(env)), [])
  const total = pendingCount()
  const elsewhere = pendingElsewhere()

  /* ON A PC the new list shows
     from its first request (the fresh code read's F2, 13 Nov 26): the box that scrolls kept its old place, cut to the new
     list's length, so pressing Feb at the list's foot hid February's first requests above the pinned headings, with nothing
     saying more stood above (on main the chips scrolled away with the page, so a new list always showed from its top).
     `keepPlace`: a range's first day pressed, the calendar still open — nothing moves under the finger (2 Sep 26); and where a chip is pressed by
     the keys while it is up, not before it closes (D4794). */
  /* THE CHIP ALREADY LIT, PRESSED AGAIN, LEAVES THE LIST AS IT IS (chat 666, 30 Dec 26; three readers): it asked for the list it has. It sent a PC's list
     to its top, so "All" again and at once an Approve decided another man's leave (D4798); and on a phone it dropped a month's dimmed button, which
     stays until he changes the filter (D4091). It still stops an "Approve all" that is asking, as it always did (D1420) */
  const setFilter = (f: Filter, keepPlace = false) => {
    setArmed(null)
    if (!keepPlace && JSON.stringify(f) === JSON.stringify(filter)) return
    setFilterRaw(f)
    owed.current = {}
    if (keepPlace) return
    setKeptMonths(pendingMonths)
    if (pickRef.current) owed.current = { top: true }
    else listTop()
  }

  const apply = (targets: Row[], to: Decision, e: ButtonClick<HTMLButtonElement>) => {
    const drawn = new Set(rowsRef.current)
    if (!targets.every(r => drawn.has(r))) return
    motion.measure()
    decisionStep.current = null
    dropNote()
    const out = decideRequests(targets.map(r => ({ personId: r.line.personId, parts: r.line.parts, to })))
    const done = targets.filter((_, i) => out[i]?.kind === 'done').map(r => r.line)
    if (done.length) {
      setRing(old => old?.center ? old : null)
      motion.decided(e.currentTarget, e.nativeEvent)
      if (decisionStep.current !== null) showNote(decisionStep.current, decisionWords(done, targets.length, to))
    }
    setBlocked(previous => {
      const next = new Map(previous)
      targets.forEach(({ key, line }, i) => {
        const o = out[i]!
        if (o.kind === 'refused') next.set(key, { contents: JSON.stringify(line), to, why: o.why })
        else next.delete(key)
      })
      return next
    })
    setArmed(null)
  }
  const press = (r: Row, to: Decision, e: ButtonClick<HTMLButtonElement>) => apply([r], to, e)
  const approveAll = (e: ButtonClick<HTMLButtonElement>) => {
    if (!isArmed) {
      motion.pressed(e.nativeEvent)
      setArmed({ sig, n: ++asked.current })
      return
    }
    apply(toApprove, 'approved', e)
  }
  /* A REQUEST RINGED ON ASK (his D1542 — the clash note's "Decide it in Approvals ›" for a man with no row on the grid): the
     line holding his request on that day wears the war's just-added ring (the cyan of D1449, as the grid's ringed day does)
     for six seconds and is brought into view; where the dates picked hide it, every line is shown first. Taken once, after
     the render that drew the rows has committed (the rows as drawn — `rowsRef`), never in a render React may throw away. */
  const navV = useSyncExternalStore(subscribeLwNav, lwNavVersion, lwNavVersion)
  useEffect(() => {
    if (!shown || !apprRingAsked()) return
    const a = takeApprRing()!
    /* his lines holding that day — the one of the clash's own bid first, where it names one (two bids of his on one day) */
    const onDay = rowsRef.current.filter(x => x.line.personId === a.personId && x.line.parts.some(p => p.date === a.date))
    /* …by the bid's own record first (the fixes' narrow read, its 1: the code names the bid only against work), then its code */
    const r = a.stepKey ? onDay.find(x => x.key === a.stepKey)
      : onDay.find(x => a.reqId != null && x.line.parts.some(p => p.date === a.date && p.recId === a.reqId))
      ?? onDay.find(x => a.code != null && x.line.parts.some(p => p.date === a.date && p.code === a.code)) ?? onDay[0]
    if (!r) return
    if (!inFilter(r.line, filter, seen, mePid)) {
      /* every line shown, as a press on All does (`setFilter`) */
      // eslint-disable-next-line react-doctor/no-adjust-state-on-prop-change -- the answer to an ask from outside the page (the clash note's link, taken once from lwnav), not to a prop: a render may not take the ask, so it is taken here after the rows it looks in have committed
      setFilterRaw({ kind: 'all' }); setArmed(null)
    }
    // Undo has already brought the line into view if needed (D672). Restart even on the same line.
    setRing({ keys: new Set([r.key]), center: !a.stepKey })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when an ask arrives (the nav's version) or the page comes up; the filter and the rows are read as they stand then
  }, [navV, shown])
  useEffect(() => {
    if (!ring) return
    if (ring.center) document.querySelector<HTMLElement>('#page-leavewar .appr-line.lw-ring, .appr-line.lw-ring')?.scrollIntoView?.({ block: 'center' })
    const t = setTimeout(() => setRing(null), 6000)
    return () => clearTimeout(t)
  }, [ring])
  /* a request's dates → the Grid, the day ringed, the slim bar up (8.5); a man with no row on the grid → his person window.
     The "also" lines' dates the same (D1231's reading): a withdrawn bid's day ringed, nothing in it. */
  const openAt = (personId: string, date: string) => {
    came()
    const onGrid = getState().people.some(p => p.id === personId)
    setApprMode('bar')
    if (onGrid) ringCell(personId, date, 76)
    else askLw({ kind: 'person', id: personId })
  }
  const openDates = (r: Row) => openAt(r.line.personId, r.line.parts[0]!.date)
  /* "ALSO SINCE YOU LAST LOOKED · nothing to decide" (8.4, P9 — drawn r22-2-desk): under the New choice only */
  const also = useMemo(() => (prev == null ? [] : alsoSince(prev, st.period.start, st.period.end, pid != null ? String(pid) : null)),
    [version, prev, st.period.id, st.period.start, st.period.end, pid])

  /* the period's months, as the "Open for bidding" window has them; a month with nothing pending is dimmed */
  const months = useMemo(() => {
    const out: string[] = []
    for (let y = +st.period.start.slice(0, 4), m = +st.period.start.slice(5, 7); ; ) {
      const ym = `${y}-${String(m).padStart(2, '0')}`
      if (ym > st.period.end.slice(0, 7)) break
      out.push(ym)
      if (++m > 12) { m = 1; y++ }
    }
    return out
  }, [st.period.start, st.period.end])
  const monthHas = (ym: string) => pendingMonths.has(ym)

  /* (each chip keyed by what it stands for — the month chips are drawn from a list; with D1444, 28 Oct 26) */
  const fchip = (on: boolean, label: React.ReactNode, onClick: () => void, opts: { dim?: boolean; testid?: string } = {}) => (
    <button key={opts.testid} type="button" className={`appr-f${on ? ' on' : ''}${opts.dim ? ' dim' : ''}`} aria-pressed={on} onClick={onClick} data-testid={opts.testid}>{label}</button>
  )
  /* HIS D1444 (28 Oct 26 — D1439 built as drawn, scripts/handpass/lw-m4-d1439-mock.mjs): on a phone only the months holding
     requests show on entry, on the row of New and All. D4091 keeps a newly empty chip dimmed until he picks dates.
     Pick dates… still reaches any date; the month he has picked stays while it is picked, so the
     choice he made never vanishes under him. The desktop keeps every month, a month with nothing pending dimmed (D1430). */
  const monthShown = (ym: string) => !phone || keptMonths.has(ym) || (filter.kind === 'month' && filter.ym === ym)
  const filterRow = (
    <div className="appr-filters" role="group" aria-label="Which requests to show">
      {fchip(filter.kind === 'new', <><span className={`appr-dot${newCount ? '' : ' none'}`} aria-hidden="true" />New {newCount}</>, () => setFilter({ kind: 'new' }), { testid: 'appr-new' })}
      {/* a thin upright line between New and the dates, as drawn (his D1430, r22-1-desk), so New never reads as one more date */}
      {!phone && <span className="appr-vs" aria-hidden="true" />}
      {!phone && <span className="appr-lab">Dates</span>}
      {fchip(filter.kind === 'all', 'All', () => setFilter({ kind: 'all' }), { testid: 'appr-all' })}
      {months.filter(monthShown).map(ym => fchip(filter.kind === 'month' && filter.ym === ym, MON[+ym.slice(5, 7) - 1], () => setFilter({ kind: 'month', ym }), { dim: !monthHas(ym), testid: `appr-m-${ym}` }))}
      <button ref={pickBtn} type="button" className={`appr-f${filter.kind === 'range' ? ' on' : ''}`} data-testid="appr-pick" aria-expanded={picking}
        onClick={() => setPicking(v => !v)}>{filter.kind === 'range' ? rangeWords(filter.from, filter.to) : 'Pick dates…'}</button>
      <span className="appr-spring" />
      <button ref={allButton} type="button" className={`appr-all${isArmed ? ' armed' : ''}`} data-testid="appr-approve-all" data-what={isArmed ? armed.n : undefined} disabled={!toApprove.length}
        aria-live="polite" onClick={approveAll}>{isArmed ? `Approve ${toApprove.length} — tap again` : `Approve all ${toApprove.length}`}</button>
    </div>
  )

  const head = (
    <div className="appr-head">
      <h2 className="appr-title">Approvals</h2>
      <span className="appr-sub" data-testid="appr-sub">
        {/* "· 3 new since you last looked, Wed 7 Jan 16:40" (his D1430, r22-2): the "since" words belong to the new count —
            with nothing new they would say the pending ones came since he last looked */}
        {rows.length} pending{newCount ? ` · ${newCount} new` : ''}{!phone && prev && newCount ? ` since you last looked, ${dow(isoOf(prev))} ${dm(isoOf(prev))} ${placedWords(prev).split(' ').pop()}` : ''}
      </span>
      {/* (asks first where "Selected days" or the Required panel, still up under this page, would lose two boxes — the
          period switched drops it: G1-fix3 item 4, sheetask.ts askWarSwitch, the card at this button; the period still one
          of the squadron's after his Discard, before the panel closes — G1-fix5 item 5, as the Period picker) */}
      {elsewhere.map(e => (
        <button key={e.warId} type="button" className="appr-elsewhere" data-testid="appr-elsewhere" onClick={ev => askWarSwitch({ differs: e.warId !== getState().period.id, at: ev.currentTarget, still: () => getState().wars.some(w => w.period.id === e.warId) }, () => { came(); selectWar(e.warId) })}>
          {/* on a phone "+2 in JAN – DEC 27 ›" — the period's own name, "pending" dropped — so it stands on the title's line
              (his D1444); the desktop keeps its words */}
          +{e.n}{phone ? '' : ' pending'} in {e.name} ›
        </button>
      ))}
    </div>
  )

  /* the column headings: on a phone the list's own first part, as today (D2006's phone half — the whole page scrolls); on a
     PC the first part of the box that scrolls, pinned at its top (approvals.css), so they stay over the lines AND over the
     "Also since you last looked" lines under them, which use the same columns */
  const cols = shownRows.length > 0 && (phone
    ? <div className="appr-cols ph" aria-hidden="true"><span>Days</span><span>LVE Bal</span><span>Lowest Avail</span><span className="appr-end">Placed</span></div>
    : (
      <div className="appr-cols" aria-hidden="true">
        <span>Name</span><span>Kind</span><span>Dates</span><span>Days</span><span>LVE Bal</span><span>Lowest Avail</span><span>Placed</span>
      </div>
    ))
  const body = (
    <>
      {total === 0 && rows.length === 0 && <div className="appr-empty" data-testid="appr-empty">Nothing waiting for a decision.</div>}
      {rows.length === 0 && elsewhere.length > 0 && <div className="appr-empty" data-testid="appr-empty">{emptyPeriodWords(st.period.name)}</div>}
      {rows.length > 0 && shownRows.length === 0 && !(filter.kind === 'new' && also.length) && <div className="appr-empty">Nothing here for these dates.</div>}
      {!phone && cols}
      {shownRows.length > 0 && (
        // eslint-disable-next-line react-doctor/prefer-tag-over-role -- on a phone the list holds its column-heading row, which is no request: a <ul> may hold only list items, and the browser's list margins and markers would change its look
        <div className="appr-list" role="list">
          {phone && cols}
          {shownRows.map(r => <Line key={r.key} r={r} phone={phone} fresh={isNew(r)} ringed={!!ring?.keys.has(r.key)} onPress={press} onDates={openDates} />)}
        </div>
      )}
      {filter.kind === 'new' && also.length > 0 && (
        // eslint-disable-next-line react-doctor/prefer-tag-over-role -- the list holds its own heading line, which is no list item: a <ul> may hold only list items, and the browser's list margins and markers would change its look
        <div className="appr-also" role="list" aria-label="Also since you last looked" data-testid="appr-also">
          <div className="appr-alsohead"><span className="appr-lab">Also since you last looked</span> · nothing to decide</div>
          {also.map(a => <AlsoRow key={a.key} a={a} phone={phone} onDates={openAt} />)}
        </div>
      )}
    </>
  )

  const pickPop = picking && (
    <div className="appr-pickpop" ref={pickRef}>
      <RangePicker testid="appr-range" min={st.period.start} max={st.period.end}
        value={filter.kind === 'range' ? { from: filter.from, to: filter.to } : null}
        onChange={(v: Range | null) => { if (v) { setFilter({ kind: 'range', from: v.from, to: v.to }, v.to === v.from); if (v.to !== v.from) setPicking(false) } }} />
    </div>
  )

  return (
    <section ref={pageRef} className={`appr-page${phone ? ' ph' : ''}`} hidden={!shown} data-testid="approvals-page" aria-label="Approvals">
      <div className="appr-card">
        {head}
        {filterRow}
        {/* ON A PC ONLY THIS SCROLLS (his D2006): the request lines, their column headings pinned at its top, the "New"
            filter's "Also since you last looked" and the empty words — inside the card, which fills the page. It keeps the
            wheel to itself at its ends (approvals.css), and its own place while the page waits behind the grid (`listY`).
            The date calendar, open, is its first part (the walk's W3 — see the effect above).
            ON A PHONE THE SAME BOX DRAWS NOTHING OF ITS OWN (`.appr-flow`, display: contents): its parts stand in the card as
            they always did. One box at both widths, so crossing 700 with the page up never makes the calendar or the lines
            anew — the calendar keeps the month he browsed to (the code read's finding, Astra, 13 Nov 26). */}
        <div className={phone ? 'appr-flow' : 'appr-scroll'} data-testid={phone ? undefined : 'appr-scroll'} ref={scrollRef}
          onScroll={phone ? undefined : e => { if (shown) listY.current = e.currentTarget.scrollTop }}>
          {pickPop}{body}
        </div>
      </div>
      {/* THE NOTE'S Undo TAKES ITSELF AWAY, and the list goes on under it: its second tap presses nothing there (`came`). The line it brings back, and
          those that line pushes down, have not stood (apprmotion.ts); one that did not move, tapped elsewhere, is his at once (D262) */}
      {note && <div className="appr-note" data-testid="appr-note" key={note.step}>
        <span data-testid="appr-note-words">{note.words}</span>
        <button type="button" ref={undoButton} className="appr-undo" data-testid="appr-note-undo"
          onClick={e => { came(); motion.pressed(e.nativeEvent); takeNote() }}>Undo</button>
      </div>}
    </section>
  )
}
const isoOf = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- one request's line, its phone and desktop layouts built from the same parts side by side; split, the two layouts could drift apart
function Line({ r, phone, fresh, ringed, onPress, onDates }: { r: Row; phone: boolean; fresh: boolean; ringed: boolean; onPress: (r: Row, to: Decision, e: ButtonClick<HTMLButtonElement>) => void; onDates: (r: Row) => void }) {
  const l = r.line
  const p = getState().people.find(x => x.id === l.personId)
  const cs = p?.callsign || rosterCallsign(l.personId) || l.personId
  const f = r.figs
  /* B12: his posting — "posting out 12 Mar" before it runs; once it has run, "posted out 14 Oct" */
  const po = postedOutBy(l.personId)
  const tag = po && po !== 'gone' ? `posted out ${dm(addOne(po))}` : postingPendingTag(l.personId)
  const by = l.placedBy && l.placedBy !== l.personId ? (getState().people.find(x => x.id === l.placedBy)?.callsign || rosterCallsign(l.placedBy) || '') : ''
  const puck = (
    <span className="appr-who">
      {fresh ? <span className="appr-dot" aria-label="New" /> : <span className="appr-dot none" aria-hidden="true" />}
      <span className="appr-puck" dangerouslySetInnerHTML={{ __html: puckHtml(l.personId, cs) }} />
      {tag && <span className="appr-tag" data-testid="appr-tag">{tag}</span>}
    </span>
  )
  /* Only waiting requests remain, with the grid's dashed box. */
  const box = <span className={`c k-${kindOf(l.code)} s-w appr-box`} data-testid="appr-box">{boxText(l.code)}</span>
  const dates = (
    <span className="appr-dates">
      <button type="button" className="appr-dlink" data-testid="appr-dates" onClick={() => onDates(r)}>{datesWords(l.code, l.from, l.to, phone)} ›</button>
      {r.msg && <span className="appr-why" role="status" data-testid="appr-why"><KeepWhole text={aloneWhy(r.msg)} /></span>}
    </span>
  )
  /* every figure reads from the left (his D1438): no right-aligned column — the list's old right-align class, `r`, was also the
     puck's own class for a rear seat, so a WSO's name stood at the right of its puck */
  const days = <span className="appr-days">{f ? daysWords(f.days) : ''}</span>
  const bal = (
    /* a balance never typed: the amber "–", never a figure counted from 0, never red, no words (D2746, his D2823) */
    <span className={`appr-bal${f?.bal && !f.bal.nt && f.bal.value < 0 ? ' neg' : ''}`}>
      {f?.bal ? <>{f.bal.label && <small>{f.bal.label} </small>}{f.bal.nt ? <span className="nt">–</span> : fig(f.bal.value)}</> : ''}
    </span>
  )
  const avail = (
    <span className="appr-avail">
      {f?.sans ? <span className="appr-av">SANS · not in Avail</span> : f?.avail
        ? <span className={`appr-av${f.avail.level ? ` ${f.avail.level}` : ''}`}><i>{f.avail.label.replace(/^Available\s+/i, '')}</i><span className="appr-n">{fig(f.avail.value)}</span></span> : null}
      {f?.turned.map(t => <span key={t.label} className={`appr-av ${t.level}`}><i>{t.label}</i><span className="appr-n">{fig(t.value)}</span></span>)}
    </span>
  )
  const placed = <span className="appr-placed">{placedWords(l.placedAt)}{by && <small> · by {by}</small>}</span>
  const clip = l.docIds.length > 0 && (
    <button type="button" className="appr-clip" data-testid="appr-clip" aria-label={`View ${l.docIds.length === 1 ? 'the document' : `${l.docIds.length} documents`}`}
      onClick={() => openRequestDocs({ personId: l.personId, code: l.code, from: l.from, to: l.to, docIds: l.docIds, remarks: l.remarks, placedBy: l.placedBy, placedAt: l.placedAt })}>
      <ClipIcon />{l.docIds.length > 1 && <span>{l.docIds.length}</span>}
    </button>
  )
  // D2881, D2921: desktop marks only. Keep the longer widths on both layouts.
  const btns = (
    <span className="appr-btns">
      <button type="button" className="appr-ok" data-testid="appr-approve"
        onClick={e => onPress(r, 'approved', e)}>{!phone && <DecideMark kind="approve" />}{word('Approve', 'Approved')}</button>
      <button type="button" className="appr-no" data-testid="appr-refuse"
        onClick={e => onPress(r, 'refused', e)}>{!phone && <DecideMark kind="refuse" />}{word('Refuse', 'Refused')}</button>
    </span>
  )
  if (phone) {
    return (
      // eslint-disable-next-line react-doctor/prefer-tag-over-role -- a line of the list above, which stays a role="list" box (it holds its column headings): an <li> outside a <ul> is not valid
      <div className={`appr-line ph${ringed ? ' lw-ring' : ''}`} role="listitem" data-testid={`appr-line-${l.personId}`} data-what={lineMark(l)}>
        <div className="appr-l1">{puck}{box}{dates}{clip}{btns}</div>
        <div className="appr-l2">{days}{bal}{avail}{placed}</div>
      </div>
    )
  }
  return (
    // eslint-disable-next-line react-doctor/prefer-tag-over-role -- a line of the list above, which stays a role="list" box (it holds its column headings): an <li> outside a <ul> is not valid
    <div className={`appr-line${ringed ? ' lw-ring' : ''}`} role="listitem" data-testid={`appr-line-${l.personId}`} data-what={lineMark(l)}>
      {puck}{box}{dates}{days}{bal}{avail}{placed}<span className="appr-cliphold">{clip}</span>{btns}
    </div>
  )
}
/* The longer hidden word preserves the approved button widths (D1435, D487). */
const word = (shown: string, longer: string) => (
  <span className="appr-word" data-long={longer}><span>{shown}</span></span>
)
/* one "also" line: the dot, his puck, the kind's box (a withdrawn bid struck through, a leave filed on the Inputs page
   approved), the dates (a link), what happened and when — nothing to decide, so no buttons */
function AlsoRow({ a, phone, onDates }: { a: AlsoLine; phone: boolean; onDates: (personId: string, date: string) => void }) {
  const cs = getState().people.find(x => x.id === a.personId)?.callsign || rosterCallsign(a.personId) || a.personId
  const byCs = a.by ? (getState().people.find(x => x.id === a.by)?.callsign || rosterCallsign(a.by) || '') : ''
  const what = a.what === 'withdrawn'
    ? `Bid withdrawn by ${byCs || cs}`
    : `Filed on the Inputs page${byCs && a.by !== a.personId ? ` by ${byCs}` : ''} · approved`
  return (
    // eslint-disable-next-line react-doctor/prefer-tag-over-role -- a line of the "Also since you last looked" list, which stays a role="list" box (it holds its heading): an <li> outside a <ul> is not valid
    <div className={`appr-aline${phone ? ' ph' : ''}`} role="listitem" data-testid={`appr-also-${a.what}`}>
      <span className="appr-who"><span className="appr-dot" aria-label="New" /><span className="appr-puck" dangerouslySetInnerHTML={{ __html: puckHtml(a.personId, cs) }} /></span>
      <span className={`c k-${kindOf(a.code)} ${a.what === 'withdrawn' ? 's-r' : 's-a'} appr-box`}>{boxText(a.code)}</span>
      <button type="button" className="appr-dlink" data-testid="appr-also-dates" onClick={() => onDates(a.personId, a.from)}>{datesWords(a.code, a.from, a.to, phone)} ›</button>
      <span className="appr-awhat">{what}</span>
      <span className="appr-placed">{placedWords(a.at)}</span>
    </div>
  )
}
const addOne = (iso: string) => { const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + 1)); return d.toISOString().slice(0, 10) }

/* THE SLIM BAR (8.5 — D1231 as D1254 narrows it; drawn r22-4-desk, r22-6-phone): at the foot of the Grid after a request's
   dates were tapped, on a desktop as on a phone. Back opens Approvals again exactly as he left it; ✕ drops the bar — he
   has left Approvals. */
export function SlimBar() {
  useVersion()
  useSyncExternalStore(subscribeLwNav, apprMode, apprMode)
  /* the page's own count — the period on view, as its header says it (17); the tab carries every period's */
  const visit = useSyncExternalStore(onVisit, visitNow, visitNow)
  const n = visit.pending >= 0 ? visit.pending : pendingCount()
  /* on a desktop the compact bar of his drawing (his D1432, r22-4-desk); a phone keeps its own until he rules on it */
  const phone = usePhone()
  return (
    <div className={`appr-slim${phone ? ' ph' : ''}`} role="region" aria-label="Back to Approvals" data-testid="appr-slim">
      <span className="appr-dot" aria-hidden="true" />
      <b>Approvals</b>
      {/* "15 pending · 3 new", as both drawings write it (r22-4-desk, r22-6-phone — his D1432, D1440) */}
      <span className="appr-slim-n">{n} pending{visit.newCount ? ` · ${visit.newCount} new` : ''}</span>
      <span className="appr-spring" />
      <button type="button" className="appr-back" data-testid="appr-back" onClick={() => setApprMode('page')}>Back ▴</button>
      <button type="button" className="appr-x" data-testid="appr-slim-x" aria-label="Close Approvals" onClick={() => setApprMode('off')}>✕</button>
    </div>
  )
}
