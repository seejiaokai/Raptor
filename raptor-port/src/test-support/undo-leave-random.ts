/* TEST-ONLY — Ranger's leave pressed at random, and "may his own Undo or Redo go?" answered apart from the app (state/undo-leave-random.test.ts and
   state/undo-leave-random-list.test.ts; his D148, D4093, D4069, D4097, D4510). Never imported by the app (no-app-import.test.ts holds that).
   Every entry carries its own name as its remark ("N12"), which each road keeps: cut, moved, shared out, approved or refused, it is N12. The answer is worked
   out from what the days held, by those names, and never by the app's ids or its moments of placing. `unsure`: this file does not say; the app's answer stands. */
import { vi } from 'vitest'
import { commandStream, deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { INPUTS } from '../engine/inputs'
import { ownInputOf } from '../engine/inputown'
import { absencesAt } from '../leavewar/state/merge'
import { changeAbsenceById, clearRecordById, decideRequestById, moveRecords, openDates, placeApproved, recordsAt, setBidStates, setCell, setRequestWords } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { SESSION, setMe, setSession } from '../state/auth'
import { me } from '../state/perms'
import { writeInputs } from '../state/store'
import { globalRedo, globalUndo, undoState } from '../undo'
import { signInAs } from './msq-world'
import { rawEnter } from './raw-entry'

const R = 'bane', DAYS = ['2026-07-17', '2026-07-18', '2026-07-19', '2026-07-20', '2026-07-21', '2026-07-22'], MON = DAYS[3]!
type W = readonly [number, number]
type E = { n: string; kind: 'bid' | 'leave' | 'sick'; state: string; wins: readonly W[]; code: string; stamp: string }
type Snap = Record<string, E[]>
export type Told = string | null

/* ---- what the days hold ---- */
const base = (s: unknown) => String(s ?? '').replace(/!+$/, '')
const half = (code: string): W => (code.startsWith('*') ? [0, 720] : code.endsWith('*') ? [721, 1439] : [0, 1439])
const meet = (a: readonly W[], b: readonly W[]) => a.some(x => b.some(y => x[0] < y[1] && y[0] < x[1]))
const bidsOn = (d: string) => recordsAt(R, d).filter((r: any) => r.kind === 'request') as any[]
const snap = (): Snap => Object.fromEntries(DAYS.map(d => [d, [
  ...bidsOn(d).map((r): E => ({ n: base(r.remarks), kind: 'bid', state: r.state, wins: [half(r.code)], code: r.code.replace(/\*/g, ''), stamp: r.state === 'refused' ? `${r.decidedBy}|${r.decidedAt}` : '' })),
  ...absencesAt(R, d).filter(c => /^(LL|OL|ATTC)$/.test(c.code)).map((c): E => ({ n: base((INPUTS.find((x: any) => String(x.iid) === c.id) as any)?.remarks), kind: c.code === 'ATTC' ? 'sick' : 'leave', state: 'approved', wins: c.wins ?? [c.win], code: c.code, stamp: '' })),
]]))
const line = (e: E) => `${e.n} ${e.kind} ${e.state} ${e.code} ${e.wins.map(w => w.join('-')).join(',')}`
const show = (s: Snap) => DAYS.map(d => `${d.slice(8)}: ${(s[d] ?? []).map(line).sort().join('; ') || '-'}`).join(' / ')
/* every record of his, as kept (its place in a list aside) */
const canon = (v: any): any => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => [k, canon(v[k])])) : v)
type Raw = Map<string, string>
const raw = (): Raw => {
  const out: Raw = new Map()
  for (const x of INPUTS as any[]) if (x.people?.some((q: any) => q.p === R)) out.set(`i:${x.iid}`, JSON.stringify(canon({ ...x, ord: 0 })))
  for (const d of DAYS) for (const b of bidsOn(d)) out.set(`b:${d}:${b.id}`, JSON.stringify(canon({ ...b, ord: 0 })))
  return out
}
const text = (m: Raw) => JSON.stringify([...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)))
const nameOf = (v: string) => base(JSON.parse(v).remarks)
const differ = (a: Raw, b: Raw) => [...new Set([...a.keys(), ...b.keys()])].filter(k => a.get(k) !== b.get(k))

/* ---- the answer: would it put on the same hours two entries the rules keep apart, that stood together neither when he pressed nor now? ---- */
const live = (e: E) => e.kind !== 'sick' && e.state !== 'refused'
const apart = (a: E, b: E) => meet(a.wins, b.wins) && ((live(a) && (live(b) || b.kind === 'sick')) || (live(b) && a.kind === 'sick') || (live(a) && b.state === 'refused') || (live(b) && a.state === 'refused'))
const alike = (list: readonly E[], e: E) => list.some(x => line(x) === line(e) && x.stamp === e.stamp)
/* `own`: the records of his step; `touched`: the records others have written since, put back as they were or not; `goal`: his entries as the press would leave them */
function answer(own: readonly string[], touched: ReadonlySet<string>, names: ReadonlySet<string>, named: ReadonlySet<string>, goal: Snap, then: Snap, now: Snap): 'goes' | 'refused' | 'unsure' {
  /* (a day's own list of bids is one record: he changed it, and so has another since) */
  const listOf = (ks: Iterable<string>) => new Set([...ks].filter(k => k.startsWith('b:')).map(k => k.split(':')[1])), his = listOf(own)
  if (own.some(k => touched.has(k)) || [...listOf(touched)].some(d => his.has(d))) return 'refused'
  if ([...named].some(n => names.has(n))) return 'unsure'
  let out: 'goes' | 'unsure' = 'goes'
  for (const d of DAYS) for (const m of goal[d]!) if (names.has(m.n)) for (const n of now[d]!) {
    if (names.has(n.n) || !apart(m, n)) continue
    const stood = then[d]!.filter(x => x.n === n.n), here = now[d]!.filter(x => x.n === m.n)
    if (alike(here, m) || alike(stood, n)) continue                            // they stand together now, or did when he pressed, exactly so
    if (!here.length && (!stood.length || n.state === 'refused')) return 'refused'   // new to the day, or refused since, and his is not on it now
    out = 'unsure'
  }
  return out
}

/* ---- the presses ---- */
const rng = (seed: number) => { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
type Rnd = () => number
const pick = <T,>(r: Rnd, l: readonly T[]): T => l[Math.floor(r() * l.length)]!
const label = (d: string) => `Jul ${+d.slice(8)}`, isoOf = (l: string) => `2026-07-${l.slice(4).padStart(2, '0')}`
const next = (d: string, by: number) => `2026-07-${String(+d.slice(8) + by).padStart(2, '0')}`
/* short ones, some across noon, a long one, a night's */
const HOURS: W[] = [[480, 540], [600, 660], [570, 630], [510, 570], [690, 720], [840, 900], [900, 960], [660, 840], [600, 840], [360, 720], [750, 1000], [1200, 120]]
const SICK: (W | null)[] = [null, null, [0, 360], [570, 690], [600, 780], [780, 900], ...HOURS.slice(0, 6)]
let N = 0
const later = () => vi.setSystemTime(new Date(Date.now() + 60_000))
const his = () => (INPUTS as any[]).filter(x => x.people?.some((q: any) => q.p === R) && ['LL', 'OL', 'ATT C'].includes(x.type) && /^N\d/.test(String(x.remarks)))
const spanOf = (x: any): string[] => { const a = isoOf(x.date), b = x.endDate ? isoOf(x.endDate) : a; return DAYS.filter(d => d >= a && d <= b) }
const setSpan = (x: any, from: string, to: string) => { x.date = label(from); if (to > from) x.endDate = label(to); else delete x.endDate }
const setHours = (x: any, h: W | null) => { delete x.half; x.allday = !h; if (h) { x.s = h[0]; x.e = h[1] } else { delete x.s; delete x.e } }
function file(type: string, from: string, to: string, h: W | null, shared = false): string {
  const n = `N${++N}`, x: any = { iid: `x${n}`, people: shared ? [{ p: R }, { p: 'prowler' }] : [{ p: R }], by: R, at: Date.now(), type, yr: 2026, remarks: n }
  setSpan(x, from, to); setHours(x, h); writeInputs(() => { INPUTS.unshift(x) })
  return `file ${type} ${n} ${from.slice(8)}-${to.slice(8)}${shared ? ' shared' : ''} ${h ?? 'all day'}`
}
const EVERY = ['refuse', 'refuse', 'refuse', 'wait', 'wait', 'approve', 'approve', 'delete', 'delete', 'word', 'time', 'time', 'move', 'file', 'file', 'filelong', 'share', 'sick', 'bid', 'bid', 'kind', 'type', 'own', 'window', 'placed', 'range']
/* the roads on which a leave gets a new id on a day it still stands */
const ROADS = ['cut', 'cut', 'cut', 'slide', 'slide', 'ownpart', 'ownpart', 'sickon', 'sickon', 'sickon', 'span', 'join', 'retype']
const DECIDE = ['refuse', 'refuse', 'refuse', 'wait']
/* what a press is held to: a kind of press, a day, one entry by its name, the hours of what is filed */
type Aim = { from?: readonly string[]; on?: string; only?: string; hours?: W }
/** one press at random; its words */
function random(r: Rnd, admin: boolean, { from = EVERY, on, only, hours }: Aim = {}): string {
  later()
  const d = on ?? pick(r, [MON, MON, MON, MON, DAYS[2]!, DAYS[4]!]), meant = (x: any) => !only || base(x.remarks) === only
  const one = <T,>(l: T[]): T | null => (l.length ? pick(r, l) : null)
  const x = one((leaveInputsAt(R, d) as any[]).filter(meant)), b = one(bidsOn(d).filter(meant)), all = his().filter(meant), a = one(all), long = one(all.filter(q => spanOf(q).length > 1)), what = pick(r, from)
  const say = (e: any, more = '') => (e ? `${what} ${e.remarks} ${more}` : 'nothing'), to = what === 'wait' ? 'pending' : 'refused'
  switch (what) {
    case 'refuse': case 'wait': if (!admin) return 'nothing'; if (b && (!x || r() < 0.5)) { decideRequestById(R, d, b.id, to); return say(b, d.slice(8)) } if (x) changeAbsenceById(R, d, String(x.iid), to); return say(x, d.slice(8))
    case 'approve': if (b && admin) decideRequestById(R, d, b.id, 'approved'); return say(b, d.slice(8))
    case 'delete': if (b && (!a || r() < 0.5)) { clearRecordById(R, d, b.id); return say(b, d.slice(8)) } if (a) writeInputs(() => { INPUTS.splice(INPUTS.indexOf(a), 1) }); return say(a)
    case 'word': if (b && (!a || r() < 0.5)) { setRequestWords(R, d, b.id, { remarks: `${b.remarks}!` }); return say(b, d.slice(8)) } if (a) writeInputs(() => { a.remarks = `${a.remarks}!` }); return say(a)
    case 'time': { const h = pick(r, HOURS); if (a) writeInputs(() => setHours(a, h)); return say(a, String(h)) }
    case 'move': { const by = pick(r, [1, -1, 2]); if (b && (!x || r() < 0.5)) { moveRecords([{ personId: R, date: d, id: b.id, kind: 'request' }] as any, by); return say(b, `${d.slice(8)} by ${by}`) } if (x) moveRecords([{ personId: R, date: d, id: String(x.iid), kind: 'absence' }] as any, by); return say(x, `${d.slice(8)} by ${by}`) }
    case 'file': return file(pick(r, ['LL', 'OL']), d, d, hours ?? pick(r, HOURS))
    case 'filelong': { const s = pick(r, DAYS.slice(0, 4)); return file(pick(r, ['LL', 'OL']), s, pick(r, DAYS.filter(q => q > s)), pick(r, HOURS)) }
    case 'share': return file('OL', d, r() < 0.4 ? next(d, 1) : d, pick(r, HOURS), true)
    case 'sick': return file('ATT C', d, d, hours ?? pick(r, HOURS))
    case 'bid': { const n = `N${++N}`, c = pick(r, ['*LL', 'LL*', 'LL', '*OL']); setCell(R, d, c, { remarks: n }); return `bid ${n} ${c} ${d.slice(8)}` }
    case 'placed': case 'range': { const n = `N${++N}`, c = pick(r, ['*LL', 'LL*']); if (!admin) return 'nothing'; placeApproved((what === 'range' ? [DAYS[2]!, MON, DAYS[4]!] : [d]).map(date => ({ personId: R, date })), c, { remarks: n }); return `${what} ${n} ${c} ${what === 'range' ? '19-21' : d.slice(8)}` }
    case 'kind': if (b) setCell(R, d, b.code.includes('LL') ? b.code.replace('LL', 'OL') : b.code.replace('OL', 'LL')); return say(b, d.slice(8))
    case 'type': if (a) writeInputs(() => { a.type = pick(r, ['OL', 'LL', 'ATT C']) }); return say(a, a?.type)
    case 'own': if (a) writeInputs(() => { const o = ownInputOf(a, R); o.remarks = `${o.remarks}!` }); return say(a)
    case 'window': { const w = pick(r, ['refused', 'pending', 'approved'] as const), ds = r() < 0.5 ? [MON] : [DAYS[2]!, MON, DAYS[4]!]; if (admin) setBidStates(ds.map(date => ({ personId: R, date })), w); return `window ${w} ${ds.length}` }
    /* one day of a longer leave refused, sent back or deleted */
    case 'cut': { if (!long || !admin) return 'nothing'; const day = pick(r, spanOf(long)), w = pick(r, ['refused', 'pending', 'removed'] as const); changeAbsenceById(R, day, String(long.iid), w); return say(long, `${day.slice(8)} ${w}`) }
    /* one day of it, or all of it, moved */
    case 'slide': { if (!long) return 'nothing'; const days = r() < 0.5 ? [pick(r, spanOf(long))] : spanOf(long), by = pick(r, [1, 1, 2, -1, 4]); moveRecords(days.map(date => ({ personId: R, date, id: String(long.iid), kind: 'absence' })) as any, by); return say(long, `${days.map(q => q.slice(8))} by ${by}`) }
    /* his own part of a shared leave: other words, other hours, another kind */
    case 'ownpart': { const s = one(all.filter(q => q.people.length > 1)); if (!s) return 'nothing'; const k = pick(r, ['words', 'hours', 'kind']), h = pick(r, HOURS); writeInputs(() => { const o = ownInputOf(s, R); if (k === 'words') o.remarks = `${o.remarks}!`; else if (k === 'hours') setHours(o, h); else o.type = 'LL' }); return say(s, `${k} ${k === 'hours' ? h : ''}`) }
    /* a medical at the front, in the middle or at the end of a leave, over noon, or over the tail of its last night */
    case 'sickon': { const l = long ?? a; if (!l) return 'nothing'; const day = pick(r, [...spanOf(l), next(spanOf(l).at(-1) ?? MON, 1)]), end = r() < 0.3 ? next(day, 1) : day; return `${file('ATT C', day, end, pick(r, SICK))} on ${l.remarks}` }
    /* a leave made longer or shorter, at either end */
    case 'span': { if (!a || !spanOf(a).length) return 'nothing'; const s = spanOf(a), p = s[0]!, q = s.at(-1)!, by = pick(r, [1, 1, -1]); writeInputs(() => (r() < 0.5 ? setSpan(a, p, next(q, by) < p ? p : next(q, by)) : setSpan(a, next(p, -by) > q ? q : next(p, -by), q))); return say(a, `${a.date}-${a.endDate ?? ''}`) }
    /* a waiting bid approved next to leave of the same name: they become one */
    case 'join': { const w = one(DAYS.flatMap(day => bidsOn(day).filter(q => q.state === 'pending').map(q => ({ day, q })))); if (!w || !admin) return 'nothing'; decideRequestById(R, w.day, w.q.id, 'approved'); return say(w.q, w.day.slice(8)) }
    case 'retype': if (long) writeInputs(() => { long.type = pick(r, ['OL', 'LL', 'ATT C']) }); return say(long, long?.type)
  }
  return 'nothing'
}
/** a press the app does not take is no press; one that broke half way is told */
function tried(f: () => string): string {
  const was = text(raw())
  try { return f() } catch (e: any) { if (text(raw()) !== was) throw new Error(`it threw and left something behind: ${e?.message}`); return 'nothing' }
}

let hunter: ReturnType<typeof deriveActor>, ranger: ReturnType<typeof deriveActor>
type Who = 'saber' | 'ranger'
/* a longer leave of the war's, or a shared one, across the Monday, and one to three others on it; without `roads`, any five presses */
function start(r: Rnd, who: Who, roads: boolean): string[] {
  INPUTS.splice(0, INPUTS.length, ...INPUTS.filter((x: any) => !x.people?.some((q: any) => q.p === R)))
  signInAs('hunter'); hunter = deriveActor(); signInAs('ranger'); ranger = deriveActor(); signInAs('saber'); openDates('2026-07-13', '2026-07-31')
  const words: string[] = [], go = (f: () => string) => { const w = tried(f); if (w !== 'nothing') words.push(w) }
  if (!roads) for (let i = 0; i < 5; i++) go(() => random(r, true))
  else {
    let spare = 31
    const from = () => pick(r, DAYS.slice(0, 4)), to = () => pick(r, DAYS.slice(3))
    /* (approved on a spare day, then given its days and its hours) */
    const war = (s: string, e: string) => () => { later(); const n = `N${++N}`, day = `2026-07-${spare--}`, h = pick(r, HOURS); placeApproved([{ personId: R, date: day }], '*LL', { remarks: n }); writeInputs(() => { const x = his().find(q => q.remarks === n); setHours(x, h); setSpan(x, s, e) }); return `${n} LL ${s.slice(8)}-${e.slice(8)} ${h}` }
    const k = r()
    if (k < 0.55) go(war(from(), to()))
    else if (k < 0.85) go(() => file('OL', from(), to(), pick(r, HOURS), true))
    else { const n = `N${++N}`, c = pick(r, ['*LL', 'LL*']); go(() => { later(); placeApproved([DAYS[2]!, DAYS[4]!].map(date => ({ personId: R, date })), c, { remarks: n }); setCell(R, MON, c, { remarks: n }); return `${n} ${c} 19, 21, and its bid 20` }) }
    for (let i = 1 + Math.floor(r() * 3); i > 0; i--) go(r() < 0.8 ? war(MON, MON) : () => random(r, true, { from: ['file', 'bid', 'sick', 'placed'], on: MON }))
    if (r() < 0.3) go(() => random(r, true, { from: DECIDE, on: MON }))
  }
  if (who === 'ranger') signInAs('ranger')
  return words
}
/* the entries that share a half of a day with one of these names, by day: what others press on most, for there the answer hangs */
const halves = (e: E) => e.wins.flatMap(([s, t]) => [...(s < 720 ? [0] : []), ...(t > 720 || t < s ? [1] : [])])
const neighbours = (names: ReadonlySet<string>): Aim[] => Object.entries(snap()).flatMap(([on, l]) => l.filter(n => !names.has(n.n) && n.kind !== 'sick' && l.some(m => names.has(m.n) && halves(m).some(h => halves(n).includes(h)))).map(n => ({ on, only: n.n, from: DECIDE })))
/* someone else's press, from his own device, or at the same PC (`here`: his Undo list is kept, as the tables do) */
function other(r: Rnd, here: boolean, aim?: Aim | null): string {
  const who = aim || r() < 0.65 ? 'Hunter' : 'Ranger', seed = Math.floor(r() * 1e9)
  let words = 'nothing'
  const press = (admin: boolean) => { words = random(rng(seed), admin, aim ?? {}) }
  if (here) {
    const was = SESSION, h = me(); setSession({ user: 'ad2', role: 'admin' } as any); setMe('prowler')
    try { tried(() => { press(true); return words }) } finally { setSession(was); setMe(h) }
    return `Hunter here: ${words}`
  }
  /* (which door it was is known only after: an 'lw' command writes the war, an 'inputs' one the Inputs page. A refusal from another device is not stamped here) */
  for (const module of ['lw', 'inputs']) {
    const apply = () => { press(who === 'Hunter'); for (const d of DAYS) for (const b of bidsOn(d)) if (b.state === 'refused') b.decidedBy ??= 'prowler' }
    if ((commitAs({ type: module === 'lw' ? 'lw.decide' : 'inputs.batch', scope: { module }, apply } as any, { actor: who === 'Hunter' ? hunter : ranger, origin: 'remote' }) as any).ok) return `${who}: ${words}`
  }
  return `${who}: nothing`
}

export type Tally = Record<string, number>
/** One story: a morning, his press, others' presses, his Undo, others' presses, his Redo. What is wrong with it, or null. `away`: he looks at 149 when he
 *  presses Undo and Redo. */
export function story(seed: number, tally: Tally, { who = 'saber' as Who, here = false, away = false, roads = true } = {}): Told {
  const r = rng(seed), told = [`seed ${seed}`, ...start(r, who, roads)], s0 = snap(), r0 = raw()
  let r1 = r0
  for (let i = 0; i < 12 && !differ(r0, r1).length; i++) { const w = tried(() => random(r, who === 'saber', { from: roads && i < 8 ? ROADS : EVERY })); r1 = raw(); if (differ(r0, r1).length) told.push(`HE: ${w}`) }
  const own = differ(r0, r1), s1 = snap()
  if (!own.length || (away && own.some(k => k.startsWith('b:')))) return null
  const names = new Set(own.map(k => nameOf(r1.get(k) ?? r0.get(k)!)))
  const count = (k: string) => { tally[k] = (tally[k] ?? 0) + 1 }
  /* others press; what they wrote, and whose names it carried */
  const between = (n: number) => {
    const touched = new Set<string>(), named = new Set<string>()
    for (let i = 0; i < n; i++) { const was = raw(), near = r() < 0.7 ? neighbours(names) : []; told.push(other(r, here, near.length ? pick(r, near) : null)); const now = raw(); for (const k of differ(was, now)) { touched.add(k); named.add(nameOf(now.get(k) ?? was.get(k)!)) } }
    return { touched, named }
  }
  const judge = (dir: 'Undo' | 'Redo', since: ReturnType<typeof between>, goal: Snap, goalRaw: Raw, then: Snap): { wrong: Told; went: boolean } => {
    const before = raw(), now = snap(), want = answer(own, since.touched, names, since.named, goal, then, now)
    if (away) rawEnter('u149'); const res = (dir === 'Undo' ? globalUndo : globalRedo)() as any; if (away) rawEnter('u142')
    const after = raw(), got = res.ok ? 'goes' : 'refused', went = !!res.ok
    count(`${dir} ${want}/${got}`)
    const tell = (w: string) => ({ wrong: `${w}\n   ${told.join(' | ')}\n   goal: ${show(goal)}\n   then: ${show(then)}\n   now: ${show(now)}\n   after: ${show(snap())}\n   says: ${res.ok ? 'done' : res.reason}`, went })
    if (!went && text(before) !== text(after)) return tell(`${dir} refused, and yet something changed`)
    if (!went && !String(res.reason ?? '').trim()) return tell(`${dir} refused without a word`)
    if (want !== 'unsure' && want !== got) return tell(`${dir} should be ${want}, was ${got}`)
    if (went) {
      const wanted = new Map(before); for (const k of own) { const v = goalRaw.get(k); if (v === undefined) wanted.delete(k); else wanted.set(k, v) }
      if (text(wanted) !== text(after)) return tell(`${dir} went, and did not give back his step's records and nothing else: ${differ(wanted, after).join()}`)
    }
    return { wrong: null, went }
  }
  const u = judge('Undo', between(r() < 0.15 && !here ? 0 : 1 + Math.floor(r() * 2)), s0, r0, s1); if (u.wrong || !u.went) return u.wrong
  const s2 = snap(); told.push('UNDONE')
  return judge('Redo', between(r() < 0.25 ? 0 : 1 + Math.floor(r() * 2)), s1, r1, s2).wrong
}

/** Nobody else presses: up to five presses of his, then Undo and Redo back and forth. Each goes, and gives back exactly what stood. */
export function alone(seed: number, who: Who = 'saber'): Told {
  const r = rng(seed + 7_000_000), told = [`seed ${seed}`, ...start(r, who, r() < 0.6)], stood = [text(raw())], shown = [show(snap())]
  for (let i = 0; i < 10 && stood.length < 6; i++) { const w = tried(() => random(r, who === 'saber', { from: r() < 0.5 ? ROADS : EVERY })), now = text(raw()); if (now !== stood.at(-1)) { told.push(`HE: ${w}`); stood.push(now); shown.push(show(snap())) } }
  let at = stood.length - 1
  for (let i = 0; i < 12 && stood.length > 1; i++) {
    const back = at === stood.length - 1 || (at > 0 && r() < 0.6), res = (back ? globalUndo : globalRedo)() as any; at += back ? -1 : 1; told.push(back ? 'Undo' : 'Redo')
    if (!res.ok || text(raw()) !== stood[at]) return `${told.at(-1)}: ${res.ok ? `gave ${show(snap())}` : res.reason}\n   ${told.join(' | ')}\n   wanted: ${shown[at]}`
  }
  return null
}

/** Presses of his and of others from their own devices, his Undo and Redo among them; then Undo again and again. None of it was his own doing elsewhere, and
 *  no day is published: every step is taken back, or refused once and passed over. What sticks, or null.
 *  One way in is known and is not judged (`known`): a step of his redone after a newer press of his stands in the newer one's way
 *  (OUTSTANDING.md [UNDO-LIST-MOVES-ON]). */
export function listMoves(seed: number, tally: Tally): Told {
  const r = rng(seed + 9_000_000), told = [`seed ${seed}`, ...start(r, 'saber', r() < 0.6)]
  const count = (k: string) => { tally[k] = (tally[k] ?? 0) + 1 }
  let newest = -1, behind = false
  const he = (aim: Aim) => { const was = text(raw()), w = tried(() => random(r, true, aim)); if (text(raw()) !== was) { told.push(`HE: ${w}`); newest = commandStream().at(-1)!.seq } }
  const step = (redo: boolean) => { const res = (redo ? globalRedo : globalUndo)() as any; told.push(`${redo ? 'Redo' : 'Undo'}: ${res.ok ? 'went' : String(res.reason).slice(0, 40)}`); if (redo && res.ok && res.entry.seq < newest) behind = true }
  const any = (k: number) => { for (let i = 0; i < k; i++) { const p = r(); if (p < 0.4) he({ from: r() < 0.4 ? ROADS : EVERY }); else if (p < 0.7) told.push(other(r, false)); else step(p >= 0.92) } }
  any(Math.floor(r() * 3))
  /* most runs: he takes one entry away, another person puts something on its hours, he changes that too and takes his change back */
  const e = snap()[MON]!.filter(q => q.kind !== 'sick')
  if (e.length && r() < 0.7) {
    const gone = pick(r, e), [s, t] = gone.wins[0]!
    he({ from: ['delete', 'delete', 'time', 'move'], on: MON, only: gone.n })
    told.push(other(r, false, { from: [pick(r, ['file', 'file', 'bid', 'sick'])], on: MON, hours: [s === 0 ? 540 : s, t > 1400 ? 1020 : t] })); const theirs = `N${N}`
    if (r() < 0.3) any(1)
    for (let k = r() < 0.3 ? 2 : 1; k > 0; k--) he({ from: ['word', 'delete', 'time', 'move', 'refuse', 'wait', 'type'], on: MON, only: theirs })
    step(false); if (r() < 0.3) step(false); if (r() < 0.2) { step(true); step(false) }
  }
  any(Math.floor(r() * 4))
  for (let last = '', same = 0, i = 0; undoState().canUndo; i++) {
    const res = globalUndo() as any, said = res.ok ? '' : String(res.reason); count(res.ok ? 'went' : 'refused')
    same = said && said === last ? same + 1 : 0; last = said; told.push(`Undo: ${said || 'went'}`)
    if (same < 2 && i < 60) continue
    if (behind) { count('known'); return null }
    return `the list sticks: ${said}\n   ${told.join(' | ')}\n   ${show(snap())}`
  }
  count('ended')
  return null
}
