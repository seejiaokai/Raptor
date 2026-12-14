/* THE APPROVALS LIST'S LINES AND FIGURES (the Leave War overhaul's M4, 8.1 and 8.2 — D1152, D1184, D1189, D1180, D1181,
   D1178, D1192, D1246, D1339, D1346; the build spec §1, §4).

   A LINE IS ONE REQUEST AS THE GRID TREATS IT: the days placed together (D1339, D1346) — one man, one war, the same code,
   state, words, till tick and documents, days in a row (the store's `reqRunKey`, the run one approval turns into one
   Input) — whatever their number: a five-day OL is one line. Oldest first by when it was placed; a request saved before M4
   has no "placed" and sorts first (its PLACED reads a dash). A line joined from next-door bids placed at different times or
   by different people shows the EARLIEST placed time and its "by".

   THE FIGURES are worked out from the war as it stands, ONE time per change of the war (the page memoises them on the
   store's version) — never per repaint of the grid:
   · DAYS — the request's OWN days, as its kind charges them (engine/charge.ts, the one charging rule, run on the
     request alone — `ownDays`): a weekend or a holiday inside it is not counted; a half day is 0.5 (D1246). My leave's
     "pending" is the sum of these (ui/myleave.ts — the M5a build spec's reading 14). Run on the request alone, not on
     his whole leave: a bid that lengthens a pilot's approved run past 15 days counts its own weekdays here, while the
     run's weekends it makes cost show in his tile's Pending (reading 24, §1.5 row 10 — the one case the two differ).
   · LVE BAL — his War bal of the kind the request spends (M5a: the one engine, engine/leaveyear.ts through the store's
     `leaveFiguresOf` — the figure beside his name on the grid and on My leave): a bid takes its leave off at once
     (D1153), so the figure already counts it. A CCL request shows its own kind's War bal, labelled; an OIL request the
     OIL tracker's balance (OIL is never a typed figure — D1209).
   · LOWEST AVAIL — his seat's Available row at its lowest over the request's days, then every Manning row the request
     turns amber or red (or lowers further while already there — D1345's rule, the bid bubble's), each in its colour. Read
     off the bid windows' own what-if (engine/whatif.ts dayWhatIf), on the day rebuilt WITHOUT just this request (the
     other half kept), so the answer is what THIS request does, never the day's every amber row (the survey §4). A man the
     Available rows never count (SANS) reads "SANS · not in Avail". */
import {
  addDays, availPointsOf, availVerdict, chargedDays, codeOf as leaveCodeOf, counterLabel, dayView,
  evaluateDay, fillRow, oilLedgerOf, parseCell, overlaps, requestWin,
  type Person, type RequestRec, type Views, type CounterName, type FigureCtx, type LeaveSource, type WarRec,
} from './engine'
import { AM, FULL, PM, type DayView } from './engine/dayview'
import { BAL_KINDS, KIND_COUNTER } from './engine/leaveyear'
import { dayWhatIf, type DayWhatIf, type WhatIfLevel, type WhatIfWar } from './engine/whatif'
import { availRules, figureCtxOf, getState, groupIdOf, leaveFiguresOf, peopleCountedFor, rawState, recordsAt, reqRunKey, lineStale, type DecidePart, type DecideTo } from './state/store'
import type { CommitEnvelope } from '../command'
import { cellParts } from './state/rows'
import { absencesInStep, flyAnswer, inputById, notationOf, rosterIsSans, rowDocIds } from './sync'

export interface ApprLine {
  /** steady for the visit: the man and his first request's id when the line was first drawn */
  key: string
  personId: string
  warId: string
  code: string
  parts: DecidePart[]
  from: string
  to: string
  placedAt?: number
  placedBy?: string
  remarks?: string
  docIds: string[]
}

export interface ApprFigures {
  days: number
  /** `nt`: that kind's balance was never typed — the column reads the amber "–", no words (D2746, D2823) */
  bal: { counter: CounterName; label: string; value: number; nt?: true } | null
  /** his seat's Available row at its lowest over the days, and its level; null where he is never counted */
  avail: { label: string; value: number; level: WhatIfLevel | null } | null
  /** each Manning row the request turns amber or red, at its lowest */
  turned: Array<{ label: string; value: number; level: WhatIfLevel }>
  sans: boolean
}

/** Pending lines, oldest first. A grid decision also needs its refused runs, grouped separately. */
export function linesOfWar(war: { period: { id: string }; recs: Record<string, Record<string, readonly WarRec[]>> }, includeRefused = false): ApprLine[] {
  const out: ApprLine[] = []
  for (const [personId, byDate] of Object.entries(war.recs)) {
    const dates = Object.keys(byDate).sort()
    /* the runs: a pending request continues the line of the day before when its run key matches */
    const open = new Map<string, ApprLine>()          // run key → the line the day before ended
    let prevDate = ''
    for (const date of dates) {
      const reqs = (byDate[date] ?? []).filter((r): r is RequestRec => r && r.kind === 'request' && (includeRefused || r.state === 'pending'))
      const next = new Map<string, ApprLine>()
      for (const r of reqs) {
        const k = reqRunKey(r)
        const line = prevDate && addDays(prevDate, 1) === date ? open.get(k) : undefined
        if (line) {
          line.to = date
          line.parts.push({ date, recId: r.id, code: r.code, state: r.state })
          if (typeof r.placedAt === 'number' && (line.placedAt === undefined || r.placedAt < line.placedAt)) { line.placedAt = r.placedAt; line.placedBy = r.placedBy }
          next.set(k, line)
          continue
        }
        const l: ApprLine = {
          key: `${personId}|${r.id}`, personId, warId: war.period.id, code: r.code, from: date, to: date,
          parts: [{ date, recId: r.id, code: r.code, state: r.state }],
          ...(typeof r.placedAt === 'number' ? { placedAt: r.placedAt } : {}), ...(r.placedBy ? { placedBy: r.placedBy } : {}),
          ...(r.remarks ? { remarks: r.remarks } : {}), docIds: [...(r.docIds ?? [])],
        }
        out.push(l)
        next.set(k, l)
      }
      open.clear()
      for (const [k, l] of next) open.set(k, l)
      prevDate = date
    }
  }
  /* oldest placed first; one saved before M4 (no "placed") first of all; then by date, so the order never wobbles */
  return out.sort((a, b) => (a.placedAt ?? -1) - (b.placedAt ?? -1) || (a.from < b.from ? -1 : a.from > b.from ? 1 : 0) || (a.key < b.key ? -1 : 1))
}

/** The tab's count (8.1): every pending request in EVERY period — the only sign that anything waits (D1208, D1219). */
export function pendingCount(): number {
  let n = 0
  for (const w of rawState().wars) n += linesOfWar(w).length
  return n
}
/** where other periods hold pending lines: "+4 pending in JAN – DEC 27 ›" (8.1, the fresh read's finding 5) */
export function pendingElsewhere(): Array<{ warId: string; name: string; n: number }> {
  const st = rawState()
  return st.wars.filter(w => w.period.id !== st.currentId).map(w => ({ warId: w.period.id, name: w.period.name, n: linesOfWar(w).length })).filter(x => x.n > 0)
}

/* the Available judge — the bid windows' own (sync.ts bidDayLine): the figure against that day's Required, by the row's points */
function judge(seat: 'p' | 'w', have: number, iso: string): '' | WhatIfLevel {
  const rules = availRules()
  const a = flyAnswer(iso)
  return availVerdict(have, a.reqFrom[seat] === 'nf' ? null : a.req[seat], availPointsOf(rules[seat])) as '' | WhatIfLevel
}

/** THE DAYS OF ONE REQUEST, AS ITS KIND CHARGES THEM — the request alone (its days, its codes, their halves), under the
 *  wars' periods and holidays and the pilots' 15-day rule (engine/charge.ts chargedDays): a weekend or a holiday 0, a
 *  half .5. Approvals' DAYS for a line, and, summed over his lines, My leave's "pending" (ui/myleave.ts). */
export function ownDays(personId: string, parts: ReadonlyArray<{ date: string; code?: string }>, ctx: FigureCtx = figureCtxOf()): number {
  const row: Record<string, DayView> = {}
  const held = new Map<string, Array<{ code: string; win: typeof FULL }>>()
  for (const p of parts) {
    const cell = parseCell(p.code)
    if (!cell) continue
    const win = cell.portion === 'am' ? AM : cell.portion === 'pm' ? PM : FULL
    held.set(p.date, [...(held.get(p.date) ?? []), { code: cell.type, win }])
  }
  /* asked of the people the engine asks of him (the store's `peopleCountedFor`): a pilot with no row — a SANS man while
     SANS is off — is still a pilot, so his own 15-day run counts every day here as on his tile (the code read's 5) */
  if (!ctx.people?.some(p => p.id === personId)) ctx = { ...ctx, people: peopleCountedFor(personId) }
  for (const [date, list] of held) row[date] = dayView(list.map((x, i) => ({ id: `own:${date}:${i}`, kind: 'request' as const, code: x.code, win: x.win, state: 'pending' as const })))
  /* the wars only for their periods (which days are holidays), never their leave; the request is the one row */
  const sources: LeaveSource[] = [...ctx.sources.map(w => ({ grid: {}, states: {}, views: {}, ...(w.period ? { period: w.period } : {}) })), { grid: {}, states: {}, views: { [personId]: row } }]
  let days = 0
  for (const list of chargedDays(sources, personId, ctx).values()) for (const t of list) days += t.amount
  return Math.round(days * 2) / 2
}

/** Pending and lit rows use the same current figures (D4013). */
export function figuresOf(line: ApprLine, who: Person | undefined): ApprFigures {
  const st = getState()
  const parts = line.parts
  const ctx = figureCtxOf()
  /* LVE BAL — his War bal of the kind it spends, as it stands (it already counts this request — D1153); OIL the tracker's */
  const spends = leaveCodeOf(line.code)?.spends ?? null
  let bal: ApprFigures['bal'] = null
  if (spends) {
    const kind = BAL_KINDS.find(k => KIND_COUNTER[k] === spends.counter)
    const value = spends.counter === 'oil' ? oilLedgerOf(ctx, line.personId).balance
      : kind ? leaveFiguresOf(line.personId).kinds[kind].war : null
    /* OIL is counted from its awards, never typed; any other kind may never have been typed (D2746) */
    const nt = spends.counter !== 'oil' && !!kind && leaveFiguresOf(line.personId).kinds[kind].notTyped
    if (value !== null) bal = { counter: spends.counter, label: spends.counter === 'annual' ? '' : counterLabel(spends.counter), value, ...(nt ? { nt: true as const } : {}) }
  }
  /* LOWEST AVAIL — this request's own what-if, day by day */
  /* a SANS man — drawn in the SANS group, or not on the war at all while SANS is off it (D1215, D1221): then the war's
     roster has no row for him and the roster is asked (the scenario designer's ★10) */
  const sans = who ? groupIdOf(who) === 'SANS' : rosterIsSans(line.personId)
  const war: WhatIfWar = { people: st.people, grid: st.grid, states: st.states, requirements: st.requirements, views: st.views, avail: availRules() }
  const days = ownDays(line.personId, parts, ctx)
  let avail: ApprFigures['avail'] = null
  const turned = new Map<string, { label: string; value: number; level: WhatIfLevel }>()
  for (const p of parts) {
    const row = st.views[line.personId] ?? {}
    const day = row[p.date]
    /* the day WITHOUT just this request — the other half and everything else kept */
    const without = day ? dayView(day.all.filter(c => c.id !== (p.iid ?? p.recId))) : undefined
    const views: Views = { ...st.views, [line.personId]: { ...row, ...(without ? { [p.date]: without } : {}) } }
    const w: DayWhatIf = dayWhatIf({ ...war, views }, line.personId, p.date, line.code, judge)
    // A refusal costs no availability and turns no Manning row amber or red.
    if (w.avail) {
      const { seat, label, before, after, level } = w.avail
      const value = p.state === 'refused' ? before : after
      if (!avail || value < avail.value) avail = { label, value, level: p.state === 'refused' ? judge(seat, value, p.date) || null : level }
    }
    if (p.state === 'refused') continue
    /* the Manning rows, by the bubble's rule (D1345): a row the request turns amber or red, or one already there whose
       figure it lowers further */
    const after: Views = { ...views, [line.personId]: fillRow(views[line.personId] ?? {}, [p.date], line.code) }
    const was = evaluateDay(st.people, st.grid, st.states, st.requirements, p.date, views)
    const now = evaluateDay(st.people, st.grid, st.states, st.requirements, p.date, after)
    const RANK = { ok: 0, amber: 1, red: 2 } as const
    for (const r of now.results) {
      if (r.verdict === 'ok') continue
      const b = was.results.find(x => x.ruleId === r.ruleId)
      if (b && RANK[r.verdict] <= RANK[b.verdict] && r.have >= b.have) continue
      const t = turned.get(r.ruleId)
      if (!t || r.have < t.value || (r.verdict === 'red' && t.level !== 'red')) turned.set(r.ruleId, { label: r.label, value: r.have, level: r.verdict })
    }
  }
  return { days, bal, avail, turned: [...turned.values()], sans }
}

export interface ApprRow {
  key: string
  line: ApprLine
  lit?: Exclude<DecideTo, 'pending'>
  msg?: { kind: 'refused' | 'stale'; why: string }
  figs?: ApprFigures
}

/** Keep the visit's place and dates, but read what the button will decide.
 * In particular, an approval can carry papers and words the bid never had. */
function currentLine(line: ApprLine): ApprLine {
  const part = line.parts[0]!
  if (part.iid) {
    const leave = inputById(part.iid)
    if (leave) return { ...line, code: part.code!, docIds: rowDocIds(leave), remarks: leave.remarks ?? '' }
  } else {
    const bid = recordsAt(line.personId, part.date).find((r): r is RequestRec => r.kind === 'request' && r.id === part.recId)
    if (bid) return { ...line, code: bid.code, docIds: bid.docIds ?? [], remarks: bid.remarks }
  }
  return line
}

export type DecisionStep = Pick<CommitEnvelope, 'type' | 'changes'>
const requests = (v: unknown): RequestRec[] => Array.isArray(v) ? v.filter(r => r.kind === 'request') : []

/** D1421. A neighbouring decision can split a leave, or join two by
 * approving the day between them. Follow only a proven continuation on
 * BOTH sides of this decision. When replaying this visit's own decision
 * at the bar, replace just its former parts with the restored ones. */
export function followDecision(rows: ApprRow[], step: DecisionStep, replayWar?: string): ApprRow[] {
  if (!replayWar && !rows.some(r => r.lit === 'approved')) return rows
  const before = absencesInStep(step.changes, 'before')
  const after = absencesInStep(step.changes, 'after')
  const changed = new Set<string>()
  if (replayWar) for (const c of step.changes) {
    if (c.collection !== 'lw.cell' || cellParts(c.id).warId !== replayWar) continue
    const now = requests(c.after)
    for (const r of requests(c.before)) if (!now.some(n => n.id === r.id && n.state === r.state)) changed.add(r.id)
  }
  const kept: ApprRow[] = []
  for (const row of rows) {
    const { line } = row
    if (line.parts.some(p => p.recId && changed.has(p.recId))) continue
    if (row.lit !== 'approved') { kept.push(row); continue }
    let removed = false
    const parts = line.parts.map(p => {
      const was = before.get(line.personId)?.get(p.date)?.some(c => c.lw && c.id === p.iid && notationOf(c.code, c.win) === p.code)
      if (!was) return p
      const now = after.get(line.personId)?.get(p.date)?.find(c => c.lw && notationOf(c.code, c.win) === p.code)
      if (!now) removed = true
      return now ? { ...p, iid: now.id } : p
    })
    if (!replayWar || !removed) kept.push({ ...row, line: { ...line, parts } })
  }
  return replayWar ? kept.concat(decisionRows(step, replayWar, [])) : kept
}

/** A trip Back can have shown a grid decision grey, or a new pending
 * bid instead of a lit approval. Undo at the bar can recover that visit
 * line only when its exact original records are back, all dates included.
 * Pending runs outside those dates are always rebuilt by visitRows. */
export function restoredVisitRows(rows: ApprRow[], displaced: ApprLine[]): ApprRow[] {
  for (const line of displaced) {
    const lit = line.parts[0]!.state
    if (lit === 'pending' || lineStale(line.personId, line.parts)) continue
    rows = rows.filter(({ line: l }) => l.personId !== line.personId || l.code !== line.code ||
      l.to < line.from || l.from > line.to)
    rows.push({ key: line.key, line, lit })
  }
  return rows
}

/** A grid decision can take just the middle of a line. Leave its grey
 * explanation on those dates alone (D1467). The surviving runs have
 * independent buttons, even when they shared one Input before the cut. */
function visitPieces(row: ApprRow, pending: ReadonlyMap<string, ApprRow>): ApprRow[] {
  const { line } = row
  if (line.parts.length === 1 || line.parts.every(p => p.recId && pending.has(p.recId))) return [row]
  const pieces: ApprRow[] = []
  let start = 0
  let reason = lineStale(line.personId, [line.parts[0]!])
  for (let i = 1; i <= line.parts.length; i++) {
    const next = line.parts[i]
    const why = next ? lineStale(line.personId, [next]) : null
    if (next && why === reason && next.iid === line.parts[start]!.iid) continue
    if (!start && !next) return [row]
    const parts = line.parts.slice(start, i)
    const from = parts[0]!.date, to = parts[parts.length - 1]!.date
    const key = start ? `${row.key}|${from}` : row.key
    pieces.push({ ...row, key, line: { ...line, key, parts, from, to } })
    start = i
    reason = why
  }
  return pieces
}

/** Ordinary visit (D1421). A pending run comes from the records, even when
 * a new bid joins two lines. Keep decisions and explanations until a reset. */
export function visitRows(previous: ApprRow[], fresh: ApprLine[]): ApprRow[] {
  const rows: ApprRow[] = fresh.map(line => ({ key: line.key, line }))
  const pending = new Map(fresh.flatMap((line, i) => line.parts.map(p => [p.recId!, rows[i]!] as const)))
  for (const prior of previous.flatMap(row => visitPieces(row, pending))) {
    const { line } = prior
    const match = line.parts.find(p => p.recId && pending.has(p.recId))
    if (match) {
      const row = pending.get(match.recId!)!
      if (prior.msg?.kind === 'refused' && row.line.from === line.from && row.line.to === line.to) row.msg = prior.msg
      continue
    }
    const why = lineStale(line.personId, line.parts)
    if (prior.lit && !why) rows.push({ ...prior, line: currentLine(line) })
    // Putting an approved leave back on the grid makes a new bid id (D1330).
    else if (!prior.lit || !fresh.some(l => l.personId === line.personId && l.code === line.code &&
      l.from <= line.from && l.to >= line.to)) {
      rows.push({ ...prior, lit: undefined, msg: { kind: 'stale', why: why || 'No longer there' } })
    }
  }
  return rows.sort((a, b) => (a.line.placedAt ?? -1) - (b.line.placedAt ?? -1) ||
    a.line.from.localeCompare(b.line.from) || (a.key < b.key ? -1 : 1))
}

/** The changes are in the direction actually taken, including on Undo.
 * The former bids tell us which dates were decided together. Only the
 * resulting record supplies the kind, half and id of each decided day. */
export function decisionRows(command: DecisionStep, warId: string, requestIds: readonly string[]): ApprRow[] {
  const decision = command.type === 'lw.decide' || command.type === 'lw.placeApproved'
  if (!decision && !requestIds.length) return []
  const former = absencesInStep(command.changes, 'before')
  const leaves = absencesInStep(command.changes, 'after')
  const ids = new Set(requestIds)
  const groups = new Map<string, Record<string, Record<string, RequestRec[]>>>()
  const decided = new Map<string, DecidePart>()
  for (const c of command.changes) {
    if (c.collection !== 'lw.cell') continue
    const { warId: war, pid, date } = cellParts(c.id)
    if (war !== warId) continue
    const before = requests(c.before), after = requests(c.after)
    const add = (group: string, r: RequestRec, part: DecidePart) => {
      if (!groups.has(group)) groups.set(group, {})
      const recs = groups.get(group)!
      const list = (recs[pid] ??= {})[date] ??= []
      list.push(r)
      decided.set(r.id, part)
    }
    // Undo of a refusal may also put back older refusals it displaced.
    // Only the bid that changed state or traded places with an approved
    // leave was decided. A non-decision (clear, move) uses the returned ids.
    for (const r of after) {
      if (r.state !== 'refused') continue
      const was = before.find(x => x.id === r.id)
      const transitioned = was ? was.state !== r.state
        : former.get(pid)?.get(date)?.some(x => x.lw && notationOf(x.code, x.win) === r.code)
      if (decision ? !transitioned : !ids.has(r.id)) continue
      add(was?.state ?? 'restored', r, { date, recId: r.id, code: r.code, state: r.state })
    }
    if (!decision) continue
    // Iterate the leaves, not the bids. One whole day can replace two
    // halves. An Auto-approve on an empty day decided no existing request.
    for (const leave of leaves.get(pid)?.get(date) ?? []) {
      if (!leave.lw) continue
      const code = notationOf(leave.code, leave.win)
      const bid = before.find(r => !after.some(x => x.id === r.id) &&
        (command.type === 'lw.placeApproved' ? overlaps(leave.win, requestWin(r.code)) : r.code === code))
      if (!bid) continue
      add('approved:' + leave.id, bid, { date, iid: leave.id, code, state: 'approved' })
    }
  }
  const rows: ApprRow[] = []
  for (const recs of groups.values()) for (const line of linesOfWar({ period: { id: warId }, recs }, true)) {
    const parts = line.parts.map(p => decided.get(p.recId!)!)
    const lit = parts[0]!.state
    if (lit !== 'pending' && !lineStale(line.personId, parts)) {
      rows.push({ key: line.key, line: currentLine({ ...line, parts }), lit })
    }
  }
  return rows
}
