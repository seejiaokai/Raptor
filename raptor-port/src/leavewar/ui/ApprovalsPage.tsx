/* APPROVALS — THE ADMIN'S LIST OF LEAVE WAITING FOR A DECISION (the Leave War overhaul's M4, batch 8 — D1152, D1197, D1184,
   D1189, D1192, D1180, D1181, D1178, D1254, D1420, D1421, D1231, D1361, D1330, D1246, D1175; the red team's A4, A11, B8, B12;
   the build spec docs/superpowers/plans/2026-10-27-lw-m4-build-spec.md §1; drawn full/r22-1-desk, r22-2-desk, r22-3-desk,
   r22-5-phone, r22-6-phone — D1420 "as drawn").

   A tab's page in the grid card's place (LeaveWarPage.tsx). One line a request — the days placed together (D1339, D1346):
   the "new" dot · his puck (the schedule's own — lesson 25) · the kind's box drawn pending (look F) · the dates (a link to
   the grid) · DAYS · LVE BAL · LOWEST AVAIL · PLACED · the paperclip · Approve · Refuse. Oldest first by when it was
   placed. On a phone two lines a request (A11). The figures come from `../approvals.ts`, worked out once per change of the
   war.

   DECIDING (D1361, D1330, D1421): Approve and Refuse rest grey, their words green and red. A tap decides that one request at
   once — one command, one Undo — and its button lights; the line STAYS where it is, lit, until he leaves Approvals or
   changes the dates, so a slip is put right by a second tap on the lit button and nothing moves under his finger. The
   count and "Approve all" count only what is still pending. A request the rules refuse says why, in red, under its dates,
   and stays pending; one drawn from a state since changed says what happened (B8). Every decision goes through the store's
   ONE writer, `decideRequests`, which answers per line with the ids the line now has (approving turns a request into an
   Input; a put-back mints a new request) — so the line follows them, and its own second tap is never read as stale.

   APPROVE ALL (A4): approves exactly what the list shows. One press arms it ("Approve 13 — tap again"); a second approves
   every pending line shown as ONE command and one Undo. Anything that changes what the list shows while it is armed — a
   filter, a line decided, an Undo, a request coming or going — disarms it, so the second tap never approves a number he
   did not read.

   NEW (D1231's reading, 8.4): the moment he OPENED the tab is stored (state/apprseen.ts) and the previous one kept for the
   visit: a request placed since wears the cyan dot, and "New N" shows only those. The dots go when he leaves Approvals. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { boxText, kindOf, overlaps, parseCell, requestWin, type RequestRec } from '../engine'
import { decideRequests, getState, getVersion, lineStale, postedOutBy, selectWar, worldUnit, type DecideTo } from '../state/store'
import { figuresOf, withPendingBids, linesOfWar, pendingCount, pendingElsewhere, type ApprFigures, type ApprLine } from '../approvals'
import { absencesInStep, alsoSince, openRequestDocs, postingPendingTag, puckHtml, rosterCallsign, type AlsoLine } from '../sync'
import { openApprovals } from '../../state/apprseen'
import { commandStream, type CommitEnvelope } from '../../command'
import { me } from '../../state/perms'
import { ClipIcon } from '../../ui/icons'
import { askLw, askApprRing, apprMode, apprRingAsked, apprStepAsked, clearApprStep, lwNavVersion, setApprMode, subscribeLwNav, takeApprRing, type ApprStep } from './lwnav'
import { ringCell, verticallyInView } from './cellring'
import { RangePicker, type Range } from './RangePicker'
import { DecideMark } from './SheetActions'
import { decideLook } from './bidhelpers'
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
interface Row {
  key: string
  line: ApprLine
  /** the bid ids by which a pending line can be found after Undo or its own second tap */
  ids: Set<string>
  lit?: Exclude<DecideTo, 'pending'>
  /** the decisions made here or brought back by a step, each with the parts it left — so after any Undo or Redo the
   *  line shows the one the record now holds (the scenario designer's ★1; the fixes' M3: a one-tap change of mind, D1428,
   *  is two decisions, and an Undo of the second must light the first again) */
  forms?: Array<{ lit: Exclude<DecideTo, 'pending'>; parts: ApprLine['parts']; figs?: ApprFigures }>
  msg?: { kind: 'refused' | 'stale'; why: string }
  figs?: ApprFigures
}
const recIds = (l: ApprLine) => l.parts.map(p => p.recId).filter((x): x is string => !!x)

/* Keep the two sides of each successful press with its command, across visits but
   outside the saved data. A cell can also lose an unrelated refusal in that press.
   Only the lines actually decided belong to this step (D4006, D1421). */
type Decision = { before: ApprLine; after: ApprLine['parts']; previous?: ApprFigures; figs?: ApprFigures }
const decisions = new WeakMap<CommitEnvelope, Decision[]>()

function decisionRows({ seq, changes, warId }: ApprStep): Row[] {
  if (!changes.length) return []
  const command = commandStream()[seq]
  const saved = command?.seq === seq && decisions.get(command)
  if (saved) return saved.map(({ before: line, after, previous, figs }) => {
    const forms: NonNullable<Row['forms']> = []
    const ids = new Set<string>()
    for (const parts of [line.parts, after]) {
      for (const p of parts) if (p.recId) ids.add(p.recId)
      const lit = parts[0]!.state
      if (lit !== 'pending') forms.push({ lit, parts, figs: parts === after ? figs : previous })
    }
    return { key: line.key, line, ids, forms }
  })

  // A decision made on the grid has no Approvals line. Read the step's own images.
  const recs: Record<string, Record<string, RequestRec[]>> = {}
  const refused = new Set<string>()
  const index = absencesInStep(changes)
  const requests = (value: unknown): RequestRec[] => Array.isArray(value) ? value.filter(r => r.kind === 'request') : []
  for (const c of changes) {
    if (c.collection !== 'lw.cell') continue
    // War ids may contain colons. The last two parts name the person and day.
    const parts = c.id.split(':')
    const day = parts.pop(), person = parts.pop()
    if (!day || !person || parts.join(':') !== warId) continue
    const before = requests(c.before), after = requests(c.after)
    for (const r of [...before, ...after]) {
      const same = (p: RequestRec) => p.id === r.id && p.state === r.state
      if (before.some(same) && after.some(same)) continue
      // Removing an earlier refusal alone does not decide it.
      if (r.state === 'refused' && !after.some(p => p.id === r.id)) {
        const code = parseCell(r.code)?.type
        if (!index.get(person)?.get(day)?.some(c => c.lw && c.code === code && overlaps(c.win, requestWin(r.code)))) continue
      }
      if (r.state === 'refused') refused.add(r.id)
      const list = (recs[person] ??= {})[day] ??= []
      if (!list.some(p => p.id === r.id)) list.push(r)
    }
  }
  // A run restored partly pending and partly refused needs a line for each state.
  const lines = linesOfWar({ period: { id: warId }, recs }, true)
  const bids = withPendingBids(lines)
  return lines.map(line => {
    const forms: NonNullable<Row['forms']> = []
    if (line.parts.every(p => refused.has(p.recId!))) {
      forms.push({ lit: 'refused', parts: line.parts.map(p => ({ ...p, state: 'refused' })) })
    }
    const leaves = index.get(line.personId)
    const parts = line.parts.map(p => {
      const leave = leaves?.get(p.date)?.find(c => c.lw && overlaps(c.win, requestWin(line.code)))
      return { date: p.date, code: line.code, iid: leave?.id, state: 'approved' as const }
    })
    if (parts.every(p => p.iid)) forms.push({ lit: 'approved', parts })
    const standing = forms.find(f => lineStale(line.personId, f.parts) === null)
    if (standing) standing.figs = figuresOf({ ...line, parts: standing.parts }, getState().people.find(p => p.id === line.personId), bids)
    return { key: line.key, line, ids: new Set(recIds(line)), forms }
  })
}

/* the visit's own facts the slim bar reads too (it lives outside the page) — `pending` the page's own count, the period
   on view, as its header says it (the scenario designer's 17); -1 before the page has drawn */
let VISIT = { prev: 0, newCount: 0, pending: -1 }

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

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the page's rows, their merge, the armed Approve all and the visit's facts share one set of state and refs; split, its hooks and the order its effects run in would move, on the page that decides leave
export function ApprovalsPage({ shown }: { shown: boolean }) {
  useVersion()
  const phone = usePhone()
  const st = getState()
  const version = getVersion()
  const pid = me()
  /* the moment he opened it — written now, the previous one kept for this visit (state/apprseen.ts) — ONE PER SQUADRON
     (batch 1's second half §3 item 7, R2): the moment of the war this page shows, so 142's visit leaves 149's "New" */
  const [prev, setPrev] = useState<number | null>(null)
  const war = worldUnit()
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-doctor/rendering-hydration-no-flicker -- once per visit of each squadron's war: opening writes the moment he opened it, so a re-run would move his "since you last looked" mark mid-visit — another squadron's war loaded under the page is a visit of its own; and that write to storage is a side effect no render may make — until it runs nothing is marked new, so nothing flashes
  useEffect(() => { setPrev(openApprovals(pid != null ? String(pid) : null, war)) }, [war])
  const [filter, setFilterRaw] = useState<Filter>({ kind: 'all' })
  const [picking, setPicking] = useState(false)
  const pickRef = useRef<HTMLDivElement | null>(null)
  const pickBtn = useRef<HTMLButtonElement | null>(null)
  /* "Pick dates…" is a click-open popup: it closes on a press outside it (its button counting as inside) and on Escape,
     the keyboard back on its button (4 Sep 26; the scenario designer's 14) */
  // eslint-disable-next-line react-doctor/effect-needs-cleanup -- a press's own listeners must outlive this effect (that press closes the picker, which ends it) to take the click it makes; each removes itself at that click, a cancel, the next press or 500 ms after the lift
  useEffect(() => {
    if (!picking) return
    const down = (e: Event) => {
      const t = e.target as Node | null
      if (t && (pickRef.current?.contains(t) || pickBtn.current?.contains(t))) return
      /* on a PC the calendar opens inside the box that scrolls (the walk's W3, below): a press on that box's own scroll bar,
         dragged to reach the calendar's last weeks on a short window, is not a press outside it */
      const sc = scrollRef.current
      if (sc && t === sc && (e as PointerEvent).offsetX >= sc.clientWidth) return
      setPicking(false)
      /* …AND THAT PRESS ONLY CLOSES IT (the fixes' M4 — the re-walk's B-F3): on a phone the calendar stands inline above the
         list, so closing it on the press moved the list up under the finger, and the click that ends the press landed on
         ANOTHER man's Approve — a decision he never made (D1421: nothing moves under his finger). The click this press
         makes is taken here, before anything under it can act — on a desktop by the mouse as on a phone by a finger: the
         click that follows THIS press's lift, and only that one; a press that makes no click (a scroll) leaves nothing
         waiting for the next.
         FROM THE LIFT, HOWEVER LONG THE PRESS (the fixes' round 2, R2-1): the taker was timed from the press, so a press held
         about a second — an iPhone fires the click at the lift — found nothing waiting and approved the line then under the
         finger. It is armed at this press's own lift and ends on a cancelled press, the next press, or half a second after
         the lift (the click follows the lift at once).
         ONLY WHERE THE PRESS WOULD MISS (R2-2): a click on what was pressed, which has not moved, does its job — the top
         bar's Undo, the bell, the Grid tab need no second press; one that lands elsewhere, or on a thing the calendar's
         closing moved, is taken.
         …MEASURED BY THE CONTROL EACH IS ON (the fixes' round 3, R3-1, R3-2): round 2 asked whether the press's target
         CONTAINED the click's — so a finger on the empty card beside or under the calendar (the card holds every line and
         never moves) let its click, landing on a line's Approve as the list moved up, act: M4 again; and an icon pressed and
         its button's edge lifted was taken, the icon not holding its own button. Now the press and the click each resolve to
         the nearest pressable thing; they must be the same one, and it must not have moved. */
      const PRESS = 'button, a[href], input, select, textarea, label, summary, [role="button"], [role="tab"], [role="link"], [role="option"], [tabindex]:not([tabindex="-1"])'
      const t0 = e.target instanceof Element ? e.target : null
      const a0 = t0 ? t0.closest(PRESS) : null
      const box = a0 ?? t0
      const r0 = box ? box.getBoundingClientRect() : null
      const pid = (e as PointerEvent).pointerId
      let timer = 0
      const moved = () => {
        if (!box || !r0 || !box.isConnected) return true
        const r = box.getBoundingClientRect()
        return Math.abs(r.top - r0.top) >= 1 || Math.abs(r.left - r0.left) >= 1
      }
      const eat = (c: Event) => {
        const a1 = c.target instanceof Element ? c.target.closest(PRESS) : null
        if (a1 !== a0 || moved()) { c.preventDefault(); c.stopPropagation() }
        done()
      }
      const lift = (u: Event) => {
        const up = (u as PointerEvent).pointerId
        if (pid !== undefined && up !== undefined && up !== pid) return
        document.removeEventListener('pointerup', lift, true)
        document.addEventListener('click', eat, true)
        timer = window.setTimeout(done, 500)
      }
      const done = () => {
        document.removeEventListener('pointerup', lift, true); document.removeEventListener('click', eat, true)
        document.removeEventListener('pointercancel', done, true); document.removeEventListener('pointerdown', done, true)
        clearTimeout(timer)
      }
      document.addEventListener('pointerup', lift, true)
      document.addEventListener('pointercancel', done, true)
      setTimeout(() => document.addEventListener('pointerdown', done, true), 0)
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setPicking(false); pickBtn.current?.focus() } }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key) }
  }, [picking])
  const [armed, setArmed] = useState<string | null>(null)
  /* ANOTHER PERIOD STARTS THE PICK AFRESH (the D1444 read's F2): the rows already start afresh with the period (D1421), but the
     filter did not — "+2 in JAN - DEC 27 ›" with Feb picked opened the other period on the old Feb ("Nothing here for these
     dates", no chip lit, Approve all 0). The filter, the date picker and an armed Approve all go with the period. */
  /* …and so does another squadron's war (the fix read's A2, the re-walk's N1 — D2197): the visit is the war's squadron AND
     its period, since two squadrons' periods with the same dates share an id — kept by the period alone, a pick of the
     other squadron left the old one's rows, filter and armed Approve all on the page */
  const periodId = `${war}|${st.period.id}`
  useEffect(() => { setFilterRaw({ kind: 'all' }); setPicking(false); setArmed(null) }, [periodId])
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
  /* the list back to its first request, from the box's left, and that kept as his place — new dates or another period
     (`setFilter`, the period's own reset above); on a phone there is no box of its own and the window is left as it was */
  function listTop() {
    listY.current = 0
    const sc = scrollRef.current
    if (fits && sc) { sc.scrollTop = 0; sc.scrollLeft = 0 }
  }
  /* a decision the rules refused changes nothing in the war — this repaints the line's reason */
  const [tick, setTick] = useState(0)
  const rowsRef = useRef<{ period: string; rows: Row[] }>({ period: periodId, rows: [] })

  /* THE ROWS — the pending lines of the period on view, merged with the lines decided here this visit (they stay lit where
     they were) and the ones gone since they were drawn (they say what happened). Changing the dates — another filter, or
     another period — starts the rows afresh (D1421). */
  const fresh = useMemo(() => {
    const war = getState().wars.find(w => w.period.id === getState().period.id)
    return war ? linesOfWar(war) : []
  }, [version, periodId])
  const step = apprStepAsked()
  const returning = useMemo(() => step && step.warId === st.period.id ? decisionRows(step) : [], [step, st.period.id])
  const rows = useMemo(() => {
    const cur = rowsRef.current
    const previous = cur.period === periodId ? cur.rows : []
    // Consecutive decisions may share only the approval's input id (putting it
    // back mints a new bid). Index both sides once, including for Approve all.
    const byBid = new Map<string, Row>(), byLeave = new Map<string, Row>()
    const unmatched = new Set(returning)
    for (const row of returning) {
      for (const id of row.ids) byBid.set(id, row)
      for (const f of row.forms ?? []) for (const p of f.parts) {
        if (p.iid) byLeave.set(`${row.line.personId}|${p.date}|${p.iid}`, row)
      }
    }
    const byId = new Map<string, ApprLine>()
    for (const l of fresh) for (const id of recIds(l)) byId.set(id, l)
    const used = new Set<ApprLine>()
    const out: Row[] = []
    const candidates = previous.map(prior => {
      let back: Row | undefined
      if (returning.length) for (const p of prior.line.parts) {
        back = p.iid ? byLeave.get(`${prior.line.personId}|${p.date}|${p.iid}`) : byBid.get(p.recId!)
        if (back) break
      }
      if (!back || !unmatched.delete(back)) return prior
      // Keep older, distinct decisions without accumulating another copy on each Redo.
      const forms = back.forms ?? []
      const older = prior.forms?.filter(old => !forms.some(f => f.lit === old.lit && f.parts.length === old.parts.length &&
        f.parts.every((p, i) => p.date === old.parts[i]?.date && p.iid === old.parts[i]?.iid && p.recId === old.parts[i]?.recId)))
      return { ...back, key: prior.key, forms: older?.length ? [...forms, ...older] : forms }
    })
    // Even a fresh visit has to show a restored decision. Never manufacture
    // a stale line if neither side of an unseen step still stands.
    for (const r of [...candidates, ...unmatched]) {
      let match: ApprLine | undefined
      for (const id of r.ids) { const l = byId.get(id); if (l && !used.has(l)) { match = l; break } }
      if (match) {
        used.add(match)
        /* pending again (an Undo of the decision made here, or one made elsewhere put back): the light goes — the decisions
           kept aside, so a Redo lights the right one again (★1, M3) */
        const ids = new Set([...r.ids, ...recIds(match)])
        out.push({ key: r.key, line: match, ids, ...(r.forms ? { forms: r.forms } : {}), ...(r.msg && r.msg.kind === 'refused' ? { msg: r.msg } : {}) })
        continue
      }
      /* NOT PENDING: the line shows the decision the record now holds — the newest made here whose every day still stands
         as it left them. A lit line is asked too, never kept on trust (the fixes' M3 and M7: an Undo of a one-tap change of
         mind left "Refused" lit over an approval standing again; a change on the grid left "Approved" lit over a bid). */
      const standing = r.forms?.find(f => lineStale(r.line.personId, f.parts) === null)
      if (standing) {
        out.push({ key: r.key, line: { ...r.line, parts: standing.parts }, ids: r.ids, lit: standing.lit, forms: r.forms, figs: standing.figs ?? r.figs })
        continue
      }
      if (unmatched.has(r)) continue
      /* …and decided here but put back to a bid ELSEWHERE (the grid's lit Approve — D1330): the new request is the same
         one, so it takes this line's place, pending, rather than standing beside a stale copy (M7) */
      if (r.forms?.length) {
        const again = fresh.find(l => !used.has(l) && l.personId === r.line.personId && l.code === r.line.code &&
          l.parts.map(p => p.date).join() === r.line.parts.map(p => p.date).join())
        if (again) {
          used.add(again)
          out.push({ key: r.key, line: again, ids: new Set([...r.ids, ...recIds(again)]), forms: r.forms })
          continue
        }
      }
      /* JOINED into a line another row already holds (a day placed between two drawn lines — D1339, D1346), every day of
         it still standing: that row is the line now, so this one simply goes — never a greyed "No longer there" (★8) */
      if ([...r.ids].some(id => byId.has(id)) && lineStale(r.line.personId, r.line.parts) === null) {
        const holder = out.find(x => { const xIds = new Set(recIds(x.line)); return [...r.ids].some(id => x.ids.has(id) || xIds.has(id)) })
        if (holder) r.ids.forEach(id => holder.ids.add(id))
        continue
      }
      /* gone from the pending list while on screen (B8), or its decision here no longer standing (M7): say what happened,
         unlit — a light says the record holds that decision, and it does not */
      const why = r.msg?.kind === 'stale' ? r.msg.why : lineStale(r.line.personId, r.line.parts) || 'No longer there'
      const { lit: _gone, ...rest } = r
      out.push({ ...rest, msg: { kind: 'stale', why } })
    }
    for (const l of fresh) if (!used.has(l)) out.push({ key: l.key, line: l, ids: new Set(recIds(l)) })
    out.sort((a, b) => (a.line.placedAt ?? -1) - (b.line.placedAt ?? -1) || (a.line.from < b.line.from ? -1 : a.line.from > b.line.from ? 1 : 0) || (a.key < b.key ? -1 : 1))
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh, periodId, tick, returning])
  /* the rows as drawn, kept for the next merge and for Approve / Refuse — written once the render that drew them has
     committed, never during a render React may throw away (the next merge, and every press, comes after it) */
  const periodNow = periodId
  useLayoutEffect(() => { rowsRef.current = { period: periodNow, rows } })

  /* the figures, once per change of the war, for the lines still pending (a lit line keeps the figures it was decided on) */
  const people = st.people
  const figs = useMemo(() => {
    const m = new Map<string, ApprFigures>()
    /* each man found once by his id (the first with it, as a search of the list would) */
    const byId = new Map<string, (typeof people)[number]>()
    for (const p of people) if (!byId.has(p.id)) byId.set(p.id, p)
    for (const r of rows) {
      if ((r.lit && r.figs) || r.msg?.kind === 'stale') continue
      m.set(r.key, figuresOf(r.line, byId.get(r.line.personId)))
    }
    return m
  }, [rows, people])
  for (const r of rows) { const f = figs.get(r.key); if (f) r.figs = f }

  const seen = prev ?? Number.MAX_SAFE_INTEGER
  const mePid = pid != null ? String(pid) : null
  const isNew = (r: Row) => isNewFor(r.line, seen, mePid)
  const pendingRows = rows.filter(r => !r.lit && r.msg?.kind !== 'stale')
  const newCount = pendingRows.filter(isNew).length
  VISIT = { prev: seen, newCount, pending: pendingRows.length }
  const shownRows = rows.filter(r => inFilter(r.line, filter, seen, mePid))
  const [ring, setRing] = useState<{ key: string; center: boolean } | null>(null)
  // Search the whole visit first. A filter that hides the target must give
  // way before measuring the list, without dropping other decisions (D672).
  const landing = shown && step?.warId === st.period.id ? step : null
  const ids = landing && (returning[0]?.ids ?? landing.requestIds)
  const row = ids && rows.find(r => r.msg?.kind !== 'stale' && [...ids].some(id => r.ids.has(id)))
  if (row && filter.kind !== 'all' && !shownRows.includes(row)) {
    setFilterRaw({ kind: 'all' })
    setArmed(null)
  }
  if (landing && !row && ring) setRing(null)
  useLayoutEffect(() => {
    if (!landing || (landing.switching && (filter.kind !== 'all' || picking))) return
    clearApprStep()
    if (!row) return
    const index = shownRows.indexOf(row)
    askApprRing({ personId: row.line.personId, date: row.line.from, stepKey: row.key })
    const sc = scrollRef.current
    const el = sc?.querySelectorAll<HTMLElement>('.appr-line')[index]
    if (!sc || !el) return
    const top = (phone ? document.querySelector('.topbar') : sc.querySelector('.appr-cols'))?.getBoundingClientRect().bottom ?? 0
    const bottom = phone ? window.innerHeight : sc.getBoundingClientRect().bottom
    const r = el.getBoundingClientRect()
    if (!verticallyInView(r, top, bottom)) el.scrollIntoView?.({ block: 'center', inline: 'nearest' })
  }, [landing, filter.kind, picking, row, shownRows, phone])
  const toApprove = shownRows.filter(r => !r.lit && r.msg?.kind !== 'stale')
  /* ARMED for exactly the lines shown when it was pressed — anything else and it is not armed (A4) */
  const sig = toApprove.map(r => `${r.key}:${recIds(r.line).join(',')}`).join('|')
  const isArmed = armed !== null && armed === sig && toApprove.length > 0
  const total = pendingCount()
  const elsewhere = pendingElsewhere()

  /* changing the dates starts the rows afresh: the lit lines and the gone ones leave (D1421) — and ON A PC the new list shows
     from its first request (the fresh code read's F2, 13 Nov 26): the box that scrolls kept its old place, cut to the new
     list's length, so pressing Feb at the list's foot hid February's first requests above the pinned headings, with nothing
     saying more stood above (on main the chips scrolled away with the page, so a new list always showed from its top).
     `keepPlace`: a range's first day pressed, the calendar still open — nothing moves under the finger (2 Sep 26). */
  const setFilter = (f: Filter, keepPlace = false) => {
    rowsRef.current = { period: periodId, rows: rowsRef.current.rows.filter(r => !r.lit && r.msg?.kind !== 'stale') }
    setFilterRaw(f); setArmed(null); setTick(t => t + 1)
    if (!keepPlace) listTop()
  }

  const apply = (targets: Row[], to: DecideTo) => {
    // A change of mind is a new decision. Read the figures before writing
    // anything, keeping the previous light's own figures for Undo.
    const bids = withPendingBids(targets.map(r => r.line))
    const figures = targets.map(r => r.lit ? figuresOf(r.line, people.find(p => p.id === r.line.personId), bids) : r.figs)
    const at = commandStream().length
    const out = decideRequests(targets.map(r => ({ personId: r.line.personId, parts: r.line.parts, to })))
    const decided: Decision[] = []
    const next = rowsRef.current.rows.slice()
    targets.forEach((r, i) => {
      const o = out[i]!
      const ix = next.findIndex(x => x.key === r.key)
      if (ix < 0) return
      const row = { ...next[ix]! }
      if (o.kind === 'done') {
        const figs = figures[i]
        decided.push({ before: r.line, after: o.parts, previous: r.figs, figs })
        row.figs = figs
        row.line = { ...row.line, parts: o.parts }
        row.ids = new Set([...row.ids, ...o.parts.map(p => p.recId).filter((x): x is string => !!x)])
        if (to === 'pending') delete row.lit; else row.lit = to
        /* the decision and the parts it left, newest first — what an Undo or Redo is read against (M3). EVERY one is kept,
           not one a light (the fixes' round 2, R2-3): each approval is a leave of its own, so Approve, Refuse, Approve lost
           the first approval, and two Undos found no decision standing though the record held it. An older one stands only
           where the record holds exactly its records again. */
        if (to !== 'pending') row.forms = [{ lit: to, parts: o.parts, figs }, ...(row.forms ?? [])]
        delete row.msg
      } else row.msg = { kind: o.kind, why: o.why }
      next[ix] = row
    })
    const command = commandStream()[at]
    if (command?.type === 'lw.decide' && decided.length) decisions.set(command, decided)
    rowsRef.current = { period: periodId, rows: next }
    setArmed(null); setTick(t => t + 1)
  }
  const press = (r: Row, to: Exclude<DecideTo, 'pending'>) => apply([r], r.lit === to ? 'pending' : to)
  const approveAll = () => {
    if (!isArmed) { setArmed(sig); return }
    apply(toApprove, 'approved')
  }
  /* A REQUEST RINGED ON ASK (his D1542 — the clash note's "Decide it in Approvals ›" for a man with no row on the grid): the
     line holding his request on that day wears the war's just-added ring (the cyan of D1449, as the grid's ringed day does)
     for six seconds and is brought into view; where the dates picked hide it, every line is shown first. Taken once, after
     the render that drew the rows has committed (the rows as drawn — `rowsRef`), never in a render React may throw away. */
  const navV = useSyncExternalStore(subscribeLwNav, lwNavVersion, lwNavVersion)
  const ringKey = ring?.key
  useEffect(() => {
    if (!shown || !apprRingAsked()) return
    const a = takeApprRing()!
    /* his lines holding that day — the one of the clash's own bid first, where it names one (two bids of his on one day) */
    const onDay = rowsRef.current.rows.filter(x => x.msg?.kind !== 'stale' && x.line.personId === a.personId && x.line.parts.some(p => p.date === a.date))
    /* …by the bid's own record first (the fixes' narrow read, its 1: the code names the bid only against work), then its code */
    const r = a.stepKey ? onDay.find(x => x.key === a.stepKey)
      : onDay.find(x => a.reqId != null && x.line.parts.some(p => p.date === a.date && p.recId === a.reqId))
      ?? onDay.find(x => a.code != null && x.line.parts.some(p => p.date === a.date && p.code === a.code)) ?? onDay[0]
    if (!r) return
    if (!inFilter(r.line, filter, seen, mePid)) {
      /* every line shown, as a press on All does (`setFilter`) */
      rowsRef.current = { period: periodId, rows: rowsRef.current.rows.filter(x => !x.lit && x.msg?.kind !== 'stale') }
      // eslint-disable-next-line react-doctor/no-adjust-state-on-prop-change -- the answer to an ask from outside the page (the clash note's link, taken once from lwnav), not to a prop: a render may not take the ask, so it is taken here after the rows it looks in have committed
      setFilterRaw({ kind: 'all' }); setArmed(null); setTick(t => t + 1)
    }
    // Undo has already brought the line into view if needed (D672). Restart even on the same line.
    setRing({ key: r.key, center: !a.stepKey })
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
  const monthHas = (ym: string) => pendingRows.some(r => r.line.parts.some(p => p.date.slice(0, 7) === ym))

  /* (each chip keyed by what it stands for — the month chips are drawn from a list; with D1444, 28 Oct 26) */
  const fchip = (on: boolean, label: React.ReactNode, onClick: () => void, opts: { dim?: boolean; testid?: string } = {}) => (
    <button key={opts.testid} type="button" className={`appr-f${on ? ' on' : ''}${opts.dim ? ' dim' : ''}`} aria-pressed={on} onClick={onClick} data-testid={opts.testid}>{label}</button>
  )
  /* HIS D1444 (28 Oct 26 — D1439 built as drawn, scripts/handpass/lw-m4-d1439-mock.mjs): on a phone only the months holding
     requests show, on the row of New and All in the grid's own columns — a month's chip comes with its first request and
     goes with its last, and Pick dates… still reaches any date; the month he has picked stays while it is picked, so the
     choice he made never vanishes under him. The desktop keeps every month, a month with nothing pending dimmed (D1430). */
  /* …AND A MONTH WHOSE LINE STILL STANDS ON THE PAGE KEEPS ITS CHIP (the D1444 read's F1; the host's reading, to be named to
     him): deciding a month's only request took its chip away at once, and where that emptied a row of chips the lit line and
     everything under it jumped up 42px under his finger — against D1421 (nothing moves under his finger) and D672 (an Undo
     leaves the screen where it is). So a chip stays, dimmed as a month with nothing pending is, while any line of its month
     stands on the page — pending, decided here, or gone — and goes when the rows start afresh: another filter, another
     period, leaving Approvals. (`rows` holds every line of the period whatever the filter.) */
  const monthOnPage = (ym: string) => rows.some(r => r.line.parts.some(p => p.date.slice(0, 7) === ym))
  const monthShown = (ym: string) => !phone || monthOnPage(ym) || (filter.kind === 'month' && filter.ym === ym)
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
      <button type="button" className={`appr-all${isArmed ? ' armed' : ''}`} data-testid="appr-approve-all" disabled={!toApprove.length}
        aria-live="polite" onClick={approveAll}>{isArmed ? `Approve ${toApprove.length} — tap again` : `Approve all ${toApprove.length}`}</button>
    </div>
  )

  const head = (
    <div className="appr-head">
      <h2 className="appr-title">Approvals</h2>
      <span className="appr-sub" data-testid="appr-sub">
        {/* "· 3 new since you last looked, Wed 7 Jan 16:40" (his D1430, r22-2): the "since" words belong to the new count —
            with nothing new they would say the pending ones came since he last looked */}
        {pendingRows.length} pending{newCount ? ` · ${newCount} new` : ''}{!phone && prev && newCount ? ` since you last looked, ${dow(isoOf(prev))} ${dm(isoOf(prev))} ${placedWords(prev).split(' ').pop()}` : ''}
      </span>
      {/* (asks first where "Selected days" or the Required panel, still up under this page, would lose two boxes — the
          period switched drops it: G1-fix3 item 4, sheetask.ts askWarSwitch, the card at this button; the period still one
          of the squadron's after his Discard, before the panel closes — G1-fix5 item 5, as the Period picker) */}
      {elsewhere.map(e => (
        <button key={e.warId} type="button" className="appr-elsewhere" data-testid="appr-elsewhere" onClick={ev => askWarSwitch({ differs: e.warId !== getState().period.id, at: ev.currentTarget, still: () => getState().wars.some(w => w.period.id === e.warId) }, () => selectWar(e.warId))}>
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
      {rows.length > 0 && shownRows.length === 0 && !(filter.kind === 'new' && also.length) && <div className="appr-empty">Nothing here for these dates.</div>}
      {!phone && cols}
      {shownRows.length > 0 && (
        // eslint-disable-next-line react-doctor/prefer-tag-over-role -- on a phone the list holds its column-heading row, which is no request: a <ul> may hold only list items, and the browser's list margins and markers would change its look
        <div className="appr-list" role="list">
          {phone && cols}
          {shownRows.map(r => <Line key={r.key} r={r} phone={phone} fresh={isNew(r)} ringed={r.key === ringKey} onPress={press} onDates={openDates} />)}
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
    </section>
  )
}
const isoOf = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- one request's line, its phone and desktop layouts built from the same parts side by side; split, the two layouts could drift apart
function Line({ r, phone, fresh, ringed, onPress, onDates }: { r: Row; phone: boolean; fresh: boolean; ringed: boolean; onPress: (r: Row, to: 'approved' | 'refused') => void; onDates: (r: Row) => void }) {
  const l = r.line
  const p = getState().people.find(x => x.id === l.personId)
  const cs = p?.callsign || rosterCallsign(l.personId) || l.personId
  const f = r.figs
  /* B12: his posting — "posting out 12 Mar" before it runs; once it has run, "posted out 14 Oct" */
  const po = postedOutBy(l.personId)
  const tag = po && po !== 'gone' ? `posted out ${dm(addOne(po))}` : postingPendingTag(l.personId)
  const stale = r.msg?.kind === 'stale'
  const by = l.placedBy && l.placedBy !== l.personId ? (getState().people.find(x => x.id === l.placedBy)?.callsign || rosterCallsign(l.placedBy) || '') : ''
  const puck = (
    <span className="appr-who">
      {fresh && !r.lit ? <span className="appr-dot" aria-label="New" /> : <span className="appr-dot none" aria-hidden="true" />}
      <span className="appr-puck" dangerouslySetInnerHTML={{ __html: puckHtml(l.personId, cs) }} />
      {tag && <span className="appr-tag" data-testid="appr-tag">{tag}</span>}
    </span>
  )
  /* a decided line's box shows the decision as the grid draws it — filled once approved, grey and struck through once
     refused (his D1430, r22-3-desk); waiting, the dashed box */
  const box = <span className={`c k-${kindOf(l.code)} ${r.lit === 'approved' ? 's-a' : r.lit === 'refused' ? 's-r' : 's-w'} appr-box`} data-testid="appr-box">{boxText(l.code)}</span>
  const dates = (
    <span className="appr-dates">
      <button type="button" className="appr-dlink" data-testid="appr-dates" onClick={() => onDates(r)}>{datesWords(l.code, l.from, l.to, phone)} ›</button>
      {r.msg && <span className="appr-why" role="status" data-testid="appr-why">{r.msg.why}</span>}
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
  /* a decided line keeps its OTHER button pressable (his D1428, as drawn r22-3): one tap changes his mind either way; a
     second tap on the lit one sends it back to pending (D1421); only a line drawn from a state since changed has both off.
     THE WAR'S ONE DECIDED LOOK (his D2881): the lit one wears the window's cyan ring, the other turns grey; each its drawn
     tick or cross (bidhelpers.ts decideLook, SheetActions.tsx DecideMark) — his drawings' colours kept (D1427).
     ON A PHONE NO TICK OR CROSS (his D2921, 28 Nov 26, "4:1"): the marks took the room a half-day date needs — "23 Jan AM ›"
     broke onto a second line at 390 wide and a third at 360, the row growing (D1441 keeps it one line); the ring and the
     grey stay (docs/mock/2026-11-28-appr-phone-tick/) */
  const btns = (
    <span className="appr-btns">
      <button type="button" className={`appr-ok${decideLook(r.lit, 'approved')}`} aria-pressed={r.lit === 'approved'} data-testid="appr-approve"
        disabled={stale} onClick={() => onPress(r, 'approved')}>{!phone && <DecideMark kind="approve" />}{word(r.lit === 'approved' ? 'Approved' : 'Approve', 'Approved')}</button>
      <button type="button" className={`appr-no${decideLook(r.lit, 'refused')}`} aria-pressed={r.lit === 'refused'} data-testid="appr-refuse"
        disabled={stale} onClick={() => onPress(r, 'refused')}>{!phone && <DecideMark kind="refuse" />}{word(r.lit === 'refused' ? 'Refused' : 'Refuse', 'Refused')}</button>
    </span>
  )
  if (phone) {
    return (
      // eslint-disable-next-line react-doctor/prefer-tag-over-role -- a line of the list above, which stays a role="list" box (it holds its column headings): an <li> outside a <ul> is not valid
      <div className={`appr-line ph${r.lit ? ` lit-${r.lit}` : ''}${stale ? ' stale' : ''}${ringed ? ' lw-ring' : ''}`} role="listitem" data-testid={`appr-line-${l.personId}`}>
        <div className="appr-l1">{puck}{box}{dates}{clip}{btns}</div>
        <div className="appr-l2">{days}{bal}{avail}{placed}</div>
      </div>
    )
  }
  return (
    // eslint-disable-next-line react-doctor/prefer-tag-over-role -- a line of the list above, which stays a role="list" box (it holds its column headings): an <li> outside a <ul> is not valid
    <div className={`appr-line${r.lit ? ` lit-${r.lit}` : ''}${stale ? ' stale' : ''}${ringed ? ' lw-ring' : ''}`} role="listitem" data-testid={`appr-line-${l.personId}`}>
      {puck}{box}{dates}{days}{bal}{avail}{placed}<span className="appr-cliphold">{clip}</span>{btns}
    </div>
  )
}
/* a decide button's words, kept the width of its LONGER word whether lit or not (his D1435): the longer word stands hidden
   in the same place, so "Approve" → "Approved" never moves the button's edge under the finger, whatever the phone's letters */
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
  const n = VISIT.pending >= 0 ? VISIT.pending : pendingCount()
  /* on a desktop the compact bar of his drawing (his D1432, r22-4-desk); a phone keeps its own until he rules on it */
  const phone = usePhone()
  return (
    <div className={`appr-slim${phone ? ' ph' : ''}`} role="region" aria-label="Back to Approvals" data-testid="appr-slim">
      <span className="appr-dot" aria-hidden="true" />
      <b>Approvals</b>
      {/* "15 pending · 3 new", as both drawings write it (r22-4-desk, r22-6-phone — his D1432, D1440) */}
      <span className="appr-slim-n">{n} pending{VISIT.newCount ? ` · ${VISIT.newCount} new` : ''}</span>
      <span className="appr-spring" />
      <button type="button" className="appr-back" data-testid="appr-back" onClick={() => setApprMode('page')}>Back ▴</button>
      <button type="button" className="appr-x" data-testid="appr-slim-x" aria-label="Close Approvals" onClick={() => setApprMode('off')}>✕</button>
    </div>
  )
}
