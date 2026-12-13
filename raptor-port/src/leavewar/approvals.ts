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
  evaluateDay, fillRow, oilLedgerOf, parseCell, overlaps, requestWin, isLeaveCode,
  type Person, type RequestRec, type Views, type CounterName, type FigureCtx, type LeaveSource, type WarRec,
} from './engine'
import { AM, FULL, PM, type DayView } from './engine/dayview'
import { BAL_KINDS, KIND_COUNTER, personFigures } from './engine/leaveyear'
import { dayWhatIf, type DayWhatIf, type WhatIfLevel, type WhatIfWar } from './engine/whatif'
import { availRules, leaveWorldOf, figureCtxOf, getState, groupIdOf, leaveFiguresOf, peopleCountedFor, rawState, reqRunKey, lineStale, type DecidePart, type DecideTo } from './state/store'
import { activeEnvelope, commandStream, deferEffect, type CommitEnvelope } from '../command'
import type { ApprStep } from './ui/lwnav'
import { cellParts } from './state/rows'
import { absencesInStep, flyAnswer, notationOf, rosterIsSans } from './sync'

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

/** Read a refusal with all the bids of that press still pending (D1189, D1192).
 * Keep other requests, absences and the other half of the day untouched. */
export function withPendingBids(lines: readonly ApprLine[]): Views | undefined {
  const views = getState().views
  let copy: Views | undefined
  for (const { personId, parts } of lines) for (const { date, recId } of parts) {
    const day = (copy ?? views)[personId]?.[date]
    if (!day?.all.some(c => c.kind === 'request' && c.id === recId && c.state === 'refused')) continue
    copy ??= { ...views }
    if (copy[personId] === views[personId]) copy[personId] = { ...views[personId] }
    copy[personId]![date] = dayView(day.all.map(c => c.kind === 'request' && c.id === recId ? { ...c, state: 'pending' } : c))
  }
  return copy
}

/** One line's figures, on the war on screen (the list shows the period on view — D1184). */
export function figuresOf(line: ApprLine, who: Person | undefined, bids?: Views): ApprFigures {
  return figuresAtPress(line, who, bids)(line.parts)
}

/** Freeze the shared position before any write. A bulk press can skip days,
 * so measure only the run that actually succeeded once its dates are known. */
function figuresAtPress(line: Pick<ApprLine, 'personId' | 'code' | 'warId'>, who: Person | undefined, bids?: Views) {
  const st = getState()
  const viewsAtDecision = bids ?? st.views
  const ctx = figureCtxOf()
  /* LVE BAL — his War bal of the kind it spends, as it stands (it already counts this request — D1153); OIL the tracker's */
  const spends = leaveCodeOf(line.code)?.spends ?? null
  let bal: ApprFigures['bal'] = null
  if (spends) {
    const kind = BAL_KINDS.find(k => KIND_COUNTER[k] === spends.counter)
    // All the bids refused together stood against the balance at once. An
    // approval already counts in the merged day and must never be added again.
    let value: number | null = null
    if (spends.counter === 'oil') {
      const sources = bids ? ctx.sources.map(s => s.period?.id === line.warId ? { ...s, views: bids } : s) : ctx.sources
      value = oilLedgerOf({ ...ctx, sources }, line.personId).balance
    } else if (kind && bids) {
      const { world, days } = leaveWorldOf(line.personId)
      const pending = new Map(days)
      for (const [date, day] of Object.entries(bids[line.personId] ?? {})) {
        if (day !== st.views[line.personId]?.[date]) pending.set(date, day.all)
      }
      value = personFigures(world, line.personId, pending).kinds[kind].war
    } else if (kind) value = leaveFiguresOf(line.personId).kinds[kind].war
    /* OIL is counted from its awards, never typed; any other kind may never have been typed (D2746) */
    const nt = spends.counter !== 'oil' && !!kind && leaveFiguresOf(line.personId).kinds[kind].notTyped
    if (value !== null) bal = { counter: spends.counter, label: spends.counter === 'annual' ? '' : counterLabel(spends.counter), value, ...(nt ? { nt: true as const } : {}) }
  }
  /* LOWEST AVAIL — this request's own what-if, day by day */
  /* a SANS man — drawn in the SANS group, or not on the war at all while SANS is off it (D1215, D1221): then the war's
     roster has no row for him and the roster is asked (the scenario designer's ★10) */
  const sans = who ? groupIdOf(who) === 'SANS' : rosterIsSans(line.personId)
  const war: WhatIfWar = { people: st.people, grid: st.grid, states: st.states, requirements: st.requirements, views: st.views, avail: availRules() }
  return (parts: DecidePart[]): ApprFigures => {
    const days = ownDays(line.personId, parts, ctx)
    let avail: ApprFigures['avail'] = null
    const turned = new Map<string, { label: string; value: number; level: WhatIfLevel }>()
    for (const p of parts) {
      const row = viewsAtDecision[line.personId] ?? {}
      const day = row[p.date]
      /* the day WITHOUT just this request — the other half and everything else kept */
      const without = day ? dayView(day.all.filter(c => c.id !== (p.iid ?? p.recId))) : undefined
      const views: Views = { ...viewsAtDecision, [line.personId]: { ...row, ...(without ? { [p.date]: without } : {}) } }
      const w: DayWhatIf = dayWhatIf({ ...war, views }, line.personId, p.date, line.code, judge)
      if (w.avail && (!avail || w.avail.after < avail.value)) avail = { label: w.avail.label, value: w.avail.after, level: w.avail.level }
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
}

export interface ApprRow {
  key: string
  line: ApprLine
  /** Day owning the key after a join. Defaults to the original first day. */
  owner?: string
  /** The other side of a step. Used once to match its old records. */
  other?: DecidePart[]
  splitBalance?: ApprFigures['bal']
  lit?: Exclude<DecideTo, 'pending'>
  /** the decisions made here or brought back by a step, each with the parts it left — so after any Undo or Redo the
   *  line shows the one the record now holds (the scenario designer's ★1; the fixes' M3: a one-tap change of mind, D1428,
   *  is two decisions, and an Undo of the second must light the first again) */
  forms?: Array<{ lit: Exclude<DecideTo, 'pending'>; parts: ApprLine['parts']; figs?: ApprFigures }>
  msg?: { kind: 'refused' | 'stale'; why: string }
  figs?: ApprFigures
}
/** A leave may cover several days. A request may be replaced by an input and
 * later come back with a new id. Only the two sides of that decision link them. */
export const partKey = (person: string, p: DecidePart) =>
  p.iid ? `${person}|${p.date}|leave|${p.iid}` : `${person}|bid|${p.recId}`

/** A step can change just the middle of a lit run. Keep each uninterrupted
 * piece still standing, with the original balance and its own dates. */
function remainingPieces(prior: ApprRow, keep: (p: DecidePart) => boolean): ApprRow[] {
  const { line, lit } = prior
  if (!lit || line.parts.length < 2) return []
  const pieces: DecidePart[][] = []
  let run: DecidePart[] | undefined
  for (const p of line.parts) {
    if (!keep(p)) { run = undefined; continue }
    if (!run) { run = []; pieces.push(run) }
    run.push(p)
  }
  return pieces.map(parts => {
    const first = parts[0]!
    const key = first.recId ? line.personId + '|' + first.recId : partKey(line.personId, first)
    return { key, line: { ...line, key, parts, from: first.date, to: parts[parts.length - 1]!.date },
      lit, forms: [{ lit, parts }], splitBalance: prior.figs?.bal }
  })
}

/** Draw one visit (D1421). First assemble the runs that actually stand. Then
 * hand each old key to the run containing its owner. In particular a day
 * prepended to a run never acquires that run's key when it splits again. */
export function visitRows(previous: ApprRow[], fresh: ApprLine[], returning: ApprRow[],
  stale: (person: string, parts: DecidePart[]) => string | null): ApprRow[] {
  const rows: ApprRow[] = []
  const byPart = new Map<string, ApprRow>()
  const add = (r: ApprRow) => {
    rows.push(r)
    for (const p of r.line.parts) byPart.set(partKey(r.line.personId, p), r)
  }
  for (const line of fresh) add({ key: line.key, line })
  for (const r of returning) {
    if (r.lit) add({ ...r, other: undefined })
    // Link an input to the exact bid(s) this step replaced, day by day.
    for (const p of r.line.parts) {
      const target = byPart.get(partKey(r.line.personId, p))
      if (!target) continue
      const other = r.other?.find(x => x.date === p.date)
      if (other) byPart.set(partKey(r.line.personId, other), target)
    }
  }

  const inherited = new Set<ApprRow>()
  const used = new Set<string>()
  for (const prior of previous) {
    const { line } = prior
    const owner = prior.owner ?? line.from
    const match = (p: DecidePart) => byPart.get(partKey(line.personId, p))
    if (prior.lit && (line.parts.some(match) || stale(line.personId, line.parts))) {
      for (const piece of remainingPieces(prior, p => !match(p) && !stale(line.personId, [p]))) add(piece)
    }
    const matches = line.parts.map(match)
    let target = matches[line.parts.findIndex(p => p.date === owner)]
    // Standalone visits can also see a store restore without a landing ask.
    if (!matches.some(Boolean) && prior.forms?.length) {
      const form = prior.forms.find(f => !stale(line.personId, f.parts))
      if (form) {
        target = { ...prior, line: { ...line, parts: form.parts }, lit: form.lit, figs: form.figs ?? prior.figs, msg: undefined }
        add(target)
      } else {
        // A put-back on the grid creates a new request id (D1330).
        target = rows.find(r => !r.lit && r.line.personId === line.personId && r.line.code === line.code &&
          r.line.from === line.from && r.line.to === line.to)
      }
    }
    if (!target && !matches.some(Boolean)) {
      const why = prior.msg?.kind === 'stale' ? prior.msg.why : stale(line.personId, line.parts) || 'No longer there'
      target = { ...prior, lit: undefined, msg: { kind: 'stale', why } }
      rows.push(target)
    }
    if (!target || inherited.has(target)) continue
    inherited.add(target)
    target.key = prior.key
    target.owner = owner
    used.add(prior.key)
    if (target.line.from !== line.from || target.line.to !== line.to) continue
    if (!target.forms && prior.forms) target.forms = prior.forms
    if (!target.lit && !target.msg && prior.msg?.kind === 'refused') target.msg = prior.msg
  }
  // Reserve inherited keys first, even when a new part sorts before its owner.
  for (const r of rows) {
    if (inherited.has(r)) continue
    const base = r.line.key
    let n = 0
    while (used.has(r.key)) r.key = `${base}|${++n}`
    used.add(r.key)
  }
  return rows.sort((a, b) => (a.line.placedAt ?? -1) - (b.line.placedAt ?? -1) ||
    a.line.from.localeCompare(b.line.from) || (a.key < b.key ? -1 : 1))
}

/** The two sides of a decision belong to its command, never to the saved
 * record. A refusal replaced on the same half is not itself a decision. */
export type Decision = { before: ApprLine; after: DecidePart[]; previous?: ApprFigures; figs?: ApprFigures }
export const decisions = new WeakMap<CommitEnvelope, Decision[]>()

/** The grid may approve only part of a run, or both halves of one day.
 * Group the actual transitions, keeping different starting states apart. */
function gridDecisions(command: CommitEnvelope, warId: string): Decision[] {
  const leaves = absencesInStep(command.changes)
  const requests = (v: unknown): RequestRec[] => Array.isArray(v) ? v.filter(r => r.kind === 'request') : []
  const groups = new Map<string, Record<string, Record<string, RequestRec[]>>>()
  const pairs = new Map<string, [DecidePart, DecidePart]>()
  for (const c of command.changes) {
    if (c.collection !== 'lw.cell') continue
    const { warId: war, pid, date } = cellParts(c.id)
    if (war !== warId) continue
    const before = requests(c.before), after = requests(c.after)
    const bid = (r: RequestRec): DecidePart => ({ date, recId: r.id, code: r.code, state: r.state })
    for (const r of [...before, ...after.filter(x => !before.some(y => x.id === y.id))]) {
      const was = before.find(x => x.id === r.id), now = after.find(x => x.id === r.id)
      if (was?.state === now?.state) continue
      const leave = leaves.get(pid)?.get(date)?.find(x => x.lw && x.code === parseCell(r.code)?.type && overlaps(x.win, requestWin(r.code)))
      if ((!was || !now) && !leave) continue
      if (command.type === 'lw.placeApproved' && (was?.state !== 'pending' || now)) continue
      const approved: DecidePart = { date, iid: leave?.id, code: r.code, state: 'approved' }
      const from = was ? bid(was) : approved, to = now ? bid(now) : approved
      const group = from.state + '>' + to.state
      if (!groups.has(group)) groups.set(group, {})
      const recs = groups.get(group)!
      const list = (recs[pid] ??= {})[date] ??= []
      list.push(r)
      pairs.set(r.id, [from, to])
    }
  }
  return [...groups.values()].flatMap(recs => linesOfWar({ period: { id: warId }, recs }, true).map(line => {
    const sides = line.parts.map(p => pairs.get(p.recId!)!)
    return { before: { ...line, parts: sides.map(pair => pair[0]) }, after: sides.map(pair => pair[1]) }
  }))
}

type GridCell = { personId: string; date: string; recId?: string; iid?: string }
/** Read all the selected bids before the first write, even inside a Selected
 * days command. Only successful decisions are retained (D1189, D1192). */
export function captureGrid(cells: readonly GridCell[], code?: string) {
  const command = activeEnvelope()
  if (!command) return
  const st = getState()
  const war = st.wars.find(w => w.period.id === st.currentId)
  if (!war) return
  const recs: Record<string, Record<string, RequestRec[]>> = {}
  const approved: Pick<ApprLine, 'personId' | 'warId' | 'code'>[] = []
  for (const { personId, date, recId, iid } of cells) {
    const onDay = (war.recs[personId]?.[date] ?? []).filter((r): r is RequestRec => r.kind === 'request')
    const selected = onDay.filter(r => !iid && (!code || (r.code === code && r.state === 'pending')) &&
      (recId ? r.id === recId : r.state === 'pending' || !onDay.some(x => x.state === 'pending')))
    if (selected.length) (recs[personId] ??= {})[date] = selected
    if (code || recId || selected.length) continue
    for (const c of st.views[personId]?.[date]?.all ?? []) {
      if (!c.lw || (iid && c.id !== iid) || !isLeaveCode(c.code)) continue
      approved.push({ personId, warId: war.period.id, code: notationOf(c.code, c.win) })
    }
  }
  const lines = linesOfWar({ period: war.period, recs }, true)
  if (!lines.length && !approved.length) return
  const bids = withPendingBids(lines)
  const atPress = new Map<string, ReturnType<typeof figuresAtPress>>()
  const balanceKey = (l: Pick<ApprLine, 'personId' | 'code'>) => l.personId + '|' + l.code
  const people = new Map(st.people.map(p => [p.id, p]))
  for (const line of [...lines, ...approved]) {
    const key = balanceKey(line)
    if (!atPress.has(key)) atPress.set(key, figuresAtPress(line, people.get(line.personId), bids))
  }
  deferEffect(() => {
    const saved = gridDecisions(command, war.period.id)
    for (const d of saved) {
      const { personId, parts } = d.before
      const key = partKey(personId, parts[0]!)
      d.figs = atPress.get(balanceKey(d.before))?.(parts)
      // A change of mind must also keep the earlier decision's own figures.
      if (parts[0]!.state === 'pending') continue
      const stream = commandStream()
      for (let i = stream.length - 1; i >= 0 && !d.previous; i--) {
        const prior = decisions.get(stream[i]!)?.find(x => x.before.personId === personId &&
          x.after.some(p => p.state === parts[0]!.state && partKey(personId, p) === key))
        if (prior?.figs) {
          // A decision being put back may be just one day of an earlier run.
          d.previous = d.figs && prior.after.length !== parts.length ? { ...d.figs, bal: prior.figs.bal } : prior.figs
        }
      }
    }
    decisions.set(command, saved)
  })
}

/** Resolve the step against the restored record before drawing any visit
 * rows. Ignore a side that no longer stands (D4006). */
export function decisionRows({ seq, changes, warId }: ApprStep): ApprRow[] {
  const command = commandStream()[seq]
  if (!changes.length || !command || command.seq !== seq) return []
  const saved = decisions.get(command) ?? gridDecisions(command, warId)
  return saved.flatMap(({ before, after, previous, figs }) => {
    const back = !lineStale(before.personId, before.parts)
    const parts = back ? before.parts : after
    if (!back && lineStale(before.personId, parts)) return []
    const line = { ...before, parts }
    const state = parts[0]!.state
    const row: ApprRow = { key: line.key, line, other: back ? after : before.parts }
    if (state !== 'pending') {
      row.lit = state
      row.figs = (back ? previous : figs) ?? figuresOf(line, getState().people.find(p => p.id === line.personId), withPendingBids([line]))
      row.forms = [{ lit: state, parts, figs: row.figs }]
    }
    return [row]
  })
}
