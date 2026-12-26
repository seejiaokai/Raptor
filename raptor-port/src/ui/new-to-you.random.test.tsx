// @vitest-environment jsdom
/* "N NEW" AGAINST A SECOND, PLAIN READING OF THE SAME RULE ([DRAFT-COUNT-HANDOVER]; his D4571, D4569, D3954, D3466, D4133, D4150).
   Two schedulers work on one Friday and its inputs at random, through the app's own doors: they add, fill, cancel, move,
   lengthen and delete, make and pick plans, press Undo and Redo, and mark; now and then an Undo's line names steps that have
   no line here, as one kept by several squadrons may. After every step the app's numbers and its NEW lines are set beside
   new-to-you.model.ts, for each of them and for a member who only looks. The seeds are fixed, so a red run is the same run
   again, and it says what they did and where the two part. */
import { describe, it, expect, vi } from 'vitest'
import { useMsqWorld, signInAs, PID, at } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, logAction, weekDates, type ELogRow } from '../engine/editlog'
import { curDraftId, dayDrafts, draftDup } from '../engine/drafts'
import { CURWEEK } from '../engine/waves'
import { ensureRowIds } from '../engine/rowids'
import { afterSchedMutate, writeText, writeSlot } from '../state/store'
import { globalUndo, globalRedo, _timelineEntries, endUndoSession } from '../undo/timeline'
import { INPUTS, idsOf } from '../engine/inputs'
import { setPage, setBoardDay, VWORK, DPREV } from '../state/view'
import { markSeen } from '../state/changes'
import { addWave, boardMbtn, cxCommit, switchDraft } from './board'
import { chgDayNew, linesFor, weekNew, weekRows } from './changesmodel'
import { writeSign } from './oilsign'
import { commitNewInput, commitInput, draftOf, removeInput } from './inputedit'
import { SCHED, dayApproved } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { setMe } from '../state/auth'
import { slotVal } from '../engine/slots'
import { PEOPLE } from '../engine/people'
import { Person, type Act, type Reading, type World } from './new-to-you.model'

const WEEK0 = JSON.stringify(DAYS)
useMsqWorld()

type Any = any // eslint-disable-line @typescript-eslint/no-explicit-any
type Row = Any
const FRI = 4
const D = () => DAYS[FRI] as Any
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const press = (data: Record<string, string>) => { const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b); boardMbtn({ target: b } as unknown as MouseEvent); b.remove() }
const rng = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const mine = () => (INPUTS as Any[]).filter(x => /^Zz/.test(x.title || ''))
const pick = <T,>(a: readonly T[], r: number): T => a[Math.floor(r * a.length)]!

const PICKS = new Set<number>(), SWITCHED = new Set<number>()                // the switches of plans that stand, by their step
/* ---- the day as it stands, place by place (new-to-you.model.ts) ---- */
const CELLS = ['prog', 'str', 'end', 'rmks', 'role', 'label', 't', 'cs', 'msn', 'to', 'ld']
const world = (switched: Iterable<number> = SWITCHED): World => {
  const flat = new Map<string, string>(), up = new Map<string, string[]>(), wk = weekDates(CURWEEK), d = D()
  const row = (r: Row, ups: Row[], men: Record<string, unknown> = {}, cx = true) => {
    flat.set('R|' + r.rid, '1'); up.set(r.rid, ups.map(u => u.rid))
    for (const f of CELLS) if (typeof r[f] === 'string') flat.set(`C|${r.rid}|${f}`, r[f])
    if (cx) flat.set(`C|${r.rid}|cx`, r.cx ? 'x' + (r.cxr || '') : '')
    for (const [f, v] of Object.entries(men)) if (v || f[0] !== '#') flat.set(`W|${r.rid}|${f}`, String(v || ''))
  }
  d.ground.forEach((r: Row, i: number) => { if (!r.src) row(r, [], { who: slotVal(`g:${FRI}.${i}`) }) })
  d.allhands.forEach((r: Row, i: number) => row(r, [], Object.fromEntries([0, 1, 2, 3, 4, 5].map(k => ['#' + k, slotVal(`a:${FRI}.${i}.${k}`)]))))
  ;(d.notes || []).forEach((r: Row) => row(r, []))
  ;(d.dutywaves || []).forEach((b: Row, bi: number) => { row(b, []); b.rows.forEach((r: Row, i: number) => row(r, [b], { who: slotVal(`d:${FRI}.${bi}.${i}`) })) })
  for (const k of ['amt', 'oft']) (d.sims?.[k] || []).forEach((r: Row) => row(r, []))
  d.waves.forEach((w: Row, wi: number) => { row(w, []); w.formations.forEach((f: Row, fi: number) => { row(f, [w], {}, false); f.aircraft.forEach((a: Row, ai: number) => row(a, [w, f], { p: slotVal(`${FRI}.${wi}.${fi}.${ai}.p`) })) }) })
  for (const x of mine()) {
    const q = draftOf(x) as Any, s = wk.indexOf(q.start), e = wk.indexOf(q.end || q.start)
    flat.set('I|' + x.iid, '1')
    for (let i = s; i <= e; i++) if (x.acc !== 'r') flat.set(`D|${x.iid}|${i}`, '1')
    const f = { rem: x.remarks || '', time: JSON.stringify([x.s, x.e]), cx: x.cx ? 'x' + (x.cxr || '') : '', type: String(x.type), title: String(x.title), dates: JSON.stringify([s, e]), people: JSON.stringify(idsOf(x).map(String).sort()) }
    for (const [k, v] of Object.entries(f)) flat.set(`F|${x.iid}|${k}`, v)
  }
  for (const op of switched) flat.set('P|' + op, '1')
  return { flat, up, plan: String(curDraftId(FRI) || ''), plans: dayDrafts(FRI).map((p: Any) => String(p.id)) }
}
/* which place a line of the history is about, in the same words */
const isRid = (s: string) => /^r[a-z0-9]{8,}$/.test(s)
const about = (r: ELogRow): string => {
  if (r.rv) return '*'
  if (!r.pl && !r.key) return 'plan'
  if (r.pl?.startsWith('row:')) return 'row'
  if (r.pl?.startsWith('inp:')) { const [, i, f] = r.pl.split(':'); return f ? `F|${i}|${{ remarks: 'rem', times: 'time' }[f] ?? f}` : 'I|' + i }
  const parts = r.key.slice(r.key.indexOf(':') + 1).split('.'), rid = parts.filter(isRid).at(-1) ?? '', last = parts.at(-1)!
  if (r.pl?.startsWith('cx:')) return `C|${rid}|cx`
  if (r.pl?.startsWith('note:')) return `C|${r.pl.slice('note:'.length)}|t`
  const pfx = r.key.includes(':') ? r.key.slice(0, r.key.indexOf(':')) : ''
  if (pfx === 'g' || pfx === 'd') return `W|${rid}|who`
  if (pfx === 'a') return `W|${rid}|#${last}`
  if (pfx === '') return `W|${rid}|p`
  return `C|${rid}|${isRid(last) ? (pfx === 'wl' ? 'label' : 'rmks') : last}`
}

/* ---- what one of them does: `x` — who, which kind of act, and three throws of the dice ---- */
type Step = [who: number, kind: number, a: number, b: number, c: number]
const FAMS: Record<string, string[]> = {
  cancel: ['cancel'], ground: ['ground'], lists: ['ground', 'allhands', 'notes'], desk: ['duty', 'sim'], air: ['waves'], inputs: ['inputs'], saves: ['saves'], saveday: ['saves', 'saves', 'inputs', 'ground', 'notes', 'plans'], plans: ['ground', 'ground', 'allhands', 'plans'], planday: ['ground', 'waves', 'duty', 'sim', 'notes', 'inputs', 'plans'], all: ['ground', 'allhands', 'duty', 'sim', 'notes', 'waves', 'inputs', 'inputs'],
}
const TIMES = ['07:10', '07:20'], WORDS = ['A', 'B', '']
let MEN: string[] = [], n0 = 0
const change = (fam: string[], a: number, b: number, c: number): string => {
  const kind = pick(fam, a), d = D(), i2 = (a * 97) % 1
  const cx = (r: Row, data: Record<string, string>) => { press(data); cxCommit(!r.cx, r.cx ? '' : 'WX') }
  const seat = (key: string, was: unknown) => { const p = was ? '' : pick(MEN.slice(0, 2), c); writeSlot(key, p); return `${key} = ${p || 'nobody'}` }
  if (kind === 'plans') {
    const l = dayDrafts(FRI)
    if (!l.length || (b < .2 && l.length < 3)) { const t = draftDup(FRI)!; logAction(FRI, `Plan "${t.name}" created — a copy of the day as it stood`); afterSchedMutate(); return 'makes ' + t.name }
    const t = pick(l.filter((p: Any) => p.id !== curDraftId(FRI)), c); switchDraft(FRI, t.id); return 'picks ' + t.name
  }
  if (kind === 'inputs') {
    const wk = weekDates(CURWEEK), xs = mine(), x = xs.length ? pick(xs, i2) : null, sp = pick([[4, 4], [3, 3], [3, 4], [2, 4], [4, 5]], c)
    if (!x || b < .12) { commitNewInput({ ...draftOf({ person: PID.ranger, type: 'Meeting', title: 'Zz' + ++n0, date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' } as Any), start: wk[sp[0]!]!, end: wk[sp[1]!]! }); return `files Zz${n0} ${sp}` }
    if (b < .24) { removeInput(x); return `deletes ${x.title}` }
    const save = (patch: object, people = idsOf(x).map(String)) => { commitInput(x, { ...draftOf(x), ...patch } as Any, people) }
    const at1 = d.ground.findIndex((r: Row) => r.src === x.iid), one = draftOf(x) as Any
    if (b < .32 && at1 >= 0 && (one.end || one.start) === one.start) { press({ grdel: `${FRI}.${at1}` }); return `takes ${x.title}'s row off the programme` }
    if (b < .38 && at1 >= 0) { cx(d.ground[at1], { grcx: `${FRI}.${at1}` }); return `cancels or restores ${x.title}'s row` }
    if (b < .48) { const p = MEN[2 + (+x.title.slice(2) % 4)]!, ids = idsOf(x).map(String); save({}, ids.includes(p) ? ids.filter(q => q !== p) : [...ids, p]); return `${x.title}: ${p} in or out` }
    if (b < .62) { const v = pick(WORDS, c); save({ remarks: v }); return `${x.title} remarks "${v}"` }
    if (b < .68) { const t = pick([{ s: 540, e: 600, sTime: '09:00', eTime: '10:00' }, { s: 600, e: 660, sTime: '10:00', eTime: '11:00' }], c); save(t); return `${x.title} time ${t.sTime}` }
    const dates = { start: wk[sp[0]!]!, end: wk[sp[1]!]! }
    if (b < .74) { save({ ...dates, remarks: pick(WORDS, i2) }); return `${x.title} to ${sp} and its remarks` }
    save(dates); return `${x.title} to ${sp}`
  }
  /* ONE SAVE OF THE INPUT'S WINDOW THAT CHANGES SEVERAL THINGS (his D4580: a meeting moved and given a man in one Save, then
     the man taken off, read nothing new): its dates four times in five, and each of its people, kind, title, time and remarks
     as the dice fall. (A cancel is a press on its row, never part of a Save: 'inputs' has it, before a move and after) */
  if (kind === 'saves') {
    const wk = weekDates(CURWEEK), xs = mine(), x = xs.length ? pick(xs, i2) : null, sp = pick([[4, 4], [3, 3], [3, 4], [2, 4], [4, 5]], c)
    if (!x || b < .06) { commitNewInput({ ...draftOf({ person: PID.ranger, type: 'Meeting', title: 'Zz' + ++n0, date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' } as Any), start: wk[sp[0]!]!, end: wk[sp[1]!]! }); return `files Zz${n0} ${sp}` }
    if (b < .1) { removeInput(x); return `deletes ${x.title}` }
    const dice = (i: number) => (b * 1000 * (i + 1) + c * 7919 * (i + 3)) % 1, ids = idsOf(x).map(String), no = parseInt(x.title.slice(2), 10), man = MEN[2 + no % 4]!
    const patch: Any = {}, said: string[] = []
    if (dice(0) < .8) { Object.assign(patch, { start: wk[sp[0]!]!, end: wk[sp[1]!]! }); said.push('to ' + sp) }
    if (dice(1) < .35) { patch.type = pick(['Meeting', 'Event', 'Training'], dice(6)); said.push('kind ' + patch.type) }
    if (dice(2) < .35) { patch.title = 'Zz' + no + pick(['', ' B', ' C'], dice(7)); said.push('title ' + patch.title) }
    if (dice(3) < .35) { Object.assign(patch, pick([{ sTime: '09:00', eTime: '10:00' }, { sTime: '10:00', eTime: '11:00' }], dice(8))); said.push('time ' + patch.sTime) }
    if (dice(4) < .35) { patch.remarks = pick(WORDS, dice(9)); said.push(`remarks "${patch.remarks}"`) }
    const swap = dice(5) < .45
    if (swap) said.push(man + ' in or out')
    commitInput(x, { ...draftOf(x), ...patch } as Any, !swap ? ids : ids.includes(man) ? ids.filter(q => q !== man) : [...ids, man])
    return `Zz${no}, one Save: ${said.join(', ') || 'nothing'}`
  }
  if (kind === 'cancel') { const i = d.ground.findIndex((r: Row) => !r.src); cx(d.ground[i], { grcx: `${FRI}.${i}` }); return 'cancels or restores the one row' }
  if (kind === 'waves') {
    const ws = d.waves, wi = Math.floor(i2 * ws.length), w = ws[wi]
    if (!w || b < .08) { addWave(FRI, null); return 'adds a wave' }
    const fi = Math.floor(c * w.formations.length), f = w.formations[fi]
    if (b < .16) { press({ gdel: `${FRI}.${wi}` }); return `deletes wave ${wi}` }
    if (!f || b < .26) { press({ gline: `${FRI}.${wi}` }); return `adds a line to wave ${wi}` }
    const ai = Math.floor(((c * 31) % 1) * f.aircraft.length), k = `${FRI}.${wi}.${fi}.${ai}`
    if (b < .36) { press({ lac: `${FRI}.${wi}.${fi}` }); return `adds a jet to ${wi}.${fi}` }
    if (b < .5) { press({ ldel: k }); return `deletes jet ${k}` }
    if (b < .6) { cx(f.aircraft[ai], { lcx: k }); return `cancels or restores jet ${k}` }
    if (b < .72) return seat(k + '.p', slotVal(k + '.p'))
    if (b < .9) { const g = pick(['to', 'cs'], i2), v = g === 'to' ? pick(TIMES, c) : pick(['VL', 'RU'], c); if (f[g] !== v) writeText(`ff:${FRI}.${wi}.${fi}.${g}`, v); return `ff ${wi}.${fi}.${g} = ${v}` }
    const v = pick(WORDS, i2); if ((f.aircraft[ai].rmks || '') !== v) writeText('fr:' + k, v); return `fr ${k} = ${v}`
  }
  const L: Record<string, { rows: Row[]; add: Record<string, string>; del: string; at: string; txt: string; cx?: string; man?: string; f: string[] }> = {
    ground: { rows: d.ground.filter((r: Row) => !r.src), add: { gradd: `${FRI}` }, del: 'grdel', at: `${FRI}.`, txt: 'gr', cx: 'grcx', man: 'g', f: ['str', 'rmks'] },
    allhands: { rows: d.allhands, add: { padd: `${FRI}` }, del: 'pdel', at: `${FRI}.`, txt: 'ap', cx: 'pcx', f: ['str', 'rmks'] },
    notes: { rows: d.notes, add: { nadd: `${FRI}` }, del: 'ndel', at: `${FRI}.`, txt: 'dn', f: [''] },
    duty: { rows: d.dutywaves[0].rows, add: { dradd: `${FRI}.0` }, del: 'drdel', at: `${FRI}.0.`, txt: 'dr', man: 'd', f: ['str', 'role'] },
    sim: { rows: d.sims.amt, add: c < .5 ? { sblkadd: `${FRI}` } : { sradd: `${FRI}.amt` }, del: 'srdel', at: `${FRI}.amt.`, txt: 'sr', cx: 'srcx', f: ['str', 'label'] },
  }
  const l = L[kind]!, r = l.rows.length ? pick(l.rows, i2) : null
  if (!r || b < .2) { press(l.add); return `adds to ${kind}` }
  const all: Row[] = kind === 'ground' ? d.ground : l.rows, i = all.indexOf(r)
  if (b < .4) { press({ [l.del]: l.at + i }); return `deletes ${kind} ${i}` }
  if (b < .52 && l.cx) { cx(r, { [l.cx]: l.at + i }); return `cancels or restores ${kind} ${i}` }
  if (b < .66 && kind === 'allhands') {
    const at1 = [0, 1, 2, 3, 4, 5].map(k => String(slotVal(`a:${FRI}.${i}.${k}`) || '')), free = MEN.slice(0, 3).filter(p => !at1.includes(p)), k = at1.map(Boolean).lastIndexOf(true)
    if (k >= 0 && (c < .5 || !free.length)) { const j = Math.floor(c * 2 * (k + 1)) % (k + 1); if (at1[j]) writeSlot(`a:${FRI}.${i}.${j}`, ''); return `takes ${at1[j] || 'nobody'} off allhands ${i}` }
    const p = pick(free, (c * 5) % 1), j = at1.indexOf('') < k ? at1.indexOf('') : k + 1; writeSlot(`a:${FRI}.${i}.${j}`, p); return `puts ${p} on allhands ${i}`
  }
  if (b < .66 && l.man) return seat(`${l.man}:${l.at}${i}`, slotVal(`${l.man}:${l.at}${i}`))
  const f = pick(l.f, c), v = f === 'str' ? pick(TIMES, (c * 7) % 1) : pick(['A', 'B', 'C'], (c * 7) % 1), now = f ? r[f] : r.t
  if (now !== v) writeText(`${l.txt}:${l.at}${i}${f ? '.' + f : ''}`, v)
  return `${kind} ${i}${f ? '.' + f : ''} = ${v}`
}

/* ---- one run ---- */
const WHO = [PID.saber, PID.hunter, PID.ranger] as const, NAME: Record<string, string> = { [PID.saber]: 'Saber', [PID.hunter]: 'Hunter', [PID.ranger]: 'Ranger' }
let CLOCK = 0
/* two seconds between acts: lines a moment apart are drawn as one move */
const tick = () => { at('2026-07-15', 0, 10); vi.setSystemTime(Date.now() + ++CLOCK * 2000) }
type Bad = { log: string[]; at: string }
const run = async (steps: Step[], fam: string[], pub: boolean): Promise<Bad | null> => {
  /* the week as it began, and nothing of the run before */
  signInAs('saber'); setPage('editsched'); setBoardDay(FRI)
  for (const x of mine()) removeInput(x)
  await settle()
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  Object.assign(SCHED, { dayOK: {}, orig: {}, cur: {}, sign: {}, signBind: {}, als: [], pending: {}, changes: {}, added: {}, drafts: {}, curDraft: {} })
  VWORK.clear(); DPREV.clear(); SWITCHED.clear(); PICKS.clear(); n0 = 0
  const jet = () => ({ p: '', w: '', area: '', rmks: '', opts: {} })
  Object.assign(D(), {
    waves: [{ label: 'AM', night: false, intimes: [], traffic: [], formations: [{ cs: 'VL', msn: 'BFM', to: '14:00', ld: '15:00', aircraft: [jet(), jet()] }] }],
    dutywaves: [{ label: 'SC DAY', rows: [{ role: 'SDO', id: '', str: '13:00', end: '19:00' }] }], sims: { amt: [], oft: [] }, notes: [],
    allhands: [{ prog: 'SODB', str: '10:00', end: '11:00', who: '' }], ground: [{ prog: 'PLANNING', str: '11:00', end: '12:00', who: '' }, { prog: 'ACADEMICS', str: '09:00', end: '10:00', who: '' }], gman: true,
  })
  ensureRowIds(DAYS); afterSchedMutate(); await settle()
  MEN = Object.keys(PEOPLE).filter(p => !(WHO as readonly string[]).includes(p)).slice(0, 6)
  if (pub) { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber); commitSetDayApproved(FRI, true); await settle(); expect(dayApproved(FRI)).toBe(true) }
  ELOG.rows.length = 0; endUndoSession()
  const people = WHO.map(w => new Person(w, FRI, world())), ops = new Map<unknown, number>(), from: number[] = [], log: string[] = []
  for (const [w, k, a, b, c] of steps) {
    tick()
    const who = WHO[w < .46 ? 0 : w < .92 ? 1 : 2]!, before = world(), top = _timelineEntries().at(-1), n = from.length
    if (who === PID.ranger && k >= .1) continue
    setMe(who); from.push(ELOG.next)
    const act: Act = { who, kind: 'do', op: 0, n, before, after: before }
    let said = ''
    if (k < .1) { act.kind = 'mark'; markSeen(weekRows()); said = 'marks' }
    else if (k < .45) {
      act.kind = k < .34 ? 'undo' : 'redo'; said = act.kind
      const r = (act.kind === 'undo' ? globalUndo() : globalRedo()) as { ok: boolean; entry?: unknown }
      await settle(); act.after = world()
      if (!r.ok) { from.pop(); continue }
      act.op = ops.get(r.entry) ?? -1
      const l = ELOG.rows.length - 1, line = ELOG.rows[l]
      if (c < .35 && line?.rv) ELOG.rows[l] = { ...line, steps: ['another squadron\'s', ...(line.steps || []), 'one that wrote no line'] }
      if (PICKS.has(act.op)) { if (act.kind === 'undo') SWITCHED.delete(act.op); else SWITCHED.add(act.op) }
      act.after = world(); said += ' of ' + act.op
    } else {
      said = change(fam, a, b, c); await settle(); act.after = world()
      const e = _timelineEntries().at(-1)
      if (e !== top || !ops.has(e)) ops.set(e, n)
      act.op = ops.get(e)!
      if (said.startsWith('picks')) { PICKS.add(act.op); SWITCHED.add(act.op); act.after = world() }
    }
    log.push(`${n}. ${NAME[who]} ${said}`)
    for (const p of people) p.see(act)
    const now = world()
    for (const p of people) {
      setMe(p.who)
      const wk = weekDates(CURWEEK), actOf = (r: ELogRow) => { let i = from.length - 1; while (i > 0 && from[i]! > r.seq) i--; return i }
      const app: Reading = { days: wk.map((_, i) => chgDayNew(i)), week: weekNew(), news: wk.map(d => [...new Set(linesFor([d]).filter(l => l.fresh).flatMap(l => l.rows).map(r => `${actOf(r)}#${about(r)}`))].sort()) }
      const model = p.reads(now)
      if (JSON.stringify(app) !== JSON.stringify(model)) return { log, at: `${NAME[p.who]} reads ${[...app.days, app.week]}, by the rule ${[...model.days, model.week]}; NEW ${JSON.stringify(app.news)}, by the rule ${JSON.stringify(model.news)}` }
    }
  }
  return null
}
const seeded = (seed: number, len: number): Step[] => { const R = rng(seed); return Array.from({ length: len }, () => [R(), R(), R(), R(), R()] as Step) }

describe('"N new" and its lines are what a plain reading of the rule says, whatever two people do', () => {
  /* every one a run the count before this one got wrong (chat 595, 25 Dec 26: 55 in 688, inputs and plans the most); every
     fifth seed is a published Friday */
  const SEEDS: Record<string, number[]> = {
    cancel: [18, 1273, 1291], ground: [304], lists: [30130], desk: [482], air: [3, 59, 163],
    inputs: [30020, 30084, 70031, 70026, 30108, 30132, 30224, 100034, 100157, 100169], plans: [45, 61, 93], planday: [30015, 30107, 30267], all: [655],
  }
  /* a wider run by hand, before a change to the count is trusted: NEWS_SWEEP="saves:1:300" (which acts, the first seed, how many) */
  const [fam1, from1, n1] = (process.env.NEWS_SWEEP || '').split(':')
  if (fam1) { for (const f of Object.keys(SEEDS)) delete SEEDS[f]; SEEDS[fam1] = Array.from({ length: +n1! }, (_, i) => +from1! + i) }
  it.each(Object.entries(SEEDS).flatMap(([fam, seeds]) => seeds.map(s => [fam, s] as const)))('D4571, D4569, D3954, D3466: %s, seed %i', async (fam, s) => {
    const bad = await run(seeded(s, 14), FAMS[fam]!, s % 5 === 0)
    expect(bad, bad ? [...bad.log, bad.at].join('\n') : '').toBeNull()
  })
})
