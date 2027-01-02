/* MADE-UP PUBLISHED DAYS FOR THE "N PENDING" TESTS ([DRAFT-COUNT-HANDOVER] step 2, 24 Dec 26). One Wednesday is filled
   from a seed (waves, programme, desks, sims, ground, notes, and inputs with and without a row), published through the
   engine's own door, then changed by a few random acts, the inputs' rows landed by the app's own working-out
   (engine/overlay.ts viewOfWeek). The same seed gives the same day on every machine, so what today's count said of it could
   be written down before the count was touched (testing/pendbefore.ts). Used by tests alone. */
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { ownInputOf } from '../engine/inputown'
import { viewOfWeek } from '../engine/overlay'
import { SCHED, dayApproved, dayCurVer, daySnapOf, setDayApproved, signOf } from '../engine/publish'
import { CURWEEK } from '../engine/waves'

export const WED = 2, TUE = 1
const FIRST = { days: JSON.stringify(DAYS), inputs: JSON.stringify(INPUTS) }
const HOOKED = { toast: HOOKS.toast, earns: HOOKS.oilEarningDay, crowd: HOOKS.oilSentinel, iso: HOOKS.oilDayISO }
const ISO = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19']
export const PEOPLE_IN = ['bane', 'pike', 'split', 'rocky', 'ignite', 'taipan', 'stiff', 'pump']
export const SPARE = ['yeti', 'ammo', 'glass', 'chaps']

const refill = (list: any[], json: string) => { list.length = 0; for (const x of JSON.parse(json)) list.push(x) }
export function resetPendWorld() {
  refill(DAYS as any[], FIRST.days)
  refill(INPUTS as any[], FIRST.inputs)
  Object.assign(SCHED, { al: 0, pending: {}, changes: {}, added: {}, als: [], dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {},
    drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  Object.assign(HOOKS, { toast: HOOKED.toast, oilEarningDay: HOOKED.earns, oilSentinel: HOOKED.crowd, oilDayISO: HOOKED.iso })
}
/* every input's row written afresh from its input, as the app does after each command */
/* as the board's ✕ and Reject do it, a rejected input's row goes with it: no button leaves one standing (D4781). A kept row (D363) is an item of its own. */
const rejectedOff = () => { for (const d of DAYS as any[]) if (d?.ground) d.ground = d.ground.filter((g: any) => !g?.src || g.kept || !(INPUTS as any[]).some(r => r.iid === g.src && r.acc === 'r')) }
export function land() {
  rejectedOff()
  viewOfWeek(String(CURWEEK), DAYS as any[], { loaded: true, issued: (dj: number) => {
    if (!dayApproved(dj)) return null
    const ver = dayCurVer(dj)
    return (ver != null ? daySnapOf(dj, ver) : null) || {}
  } } as any)
}
export const signAll = (di = WED) => Object.assign(signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
export function publishWed() { signAll(); setDayApproved(WED, true) }

export const input = (iid: string, people: string[], over: any = {}) => ({ iid, person: people[0], people: people.map(p => ({ p })), type: 'Meeting',
  date: 'Jul 15', yr: 2026, allday: false, s: 600, e: 660, remarks: '', title: 'Input ' + iid, acc: 'g', by: 'stiff', at: 1, ...over })
export const setPeople = (r: any, people: string[]) => { r.people = people.map(p => ({ p })); r.person = people[0] }
const jet = (rid: string, p = '', w = '') => ({ rid, p, w, rmks: '', area: null, atime: null, opts: {} })
const line = (rid: string, cs: string, aircraft: any[]) => ({ rid, cs, msn: 'BFM', to: '09:00', ld: '10:00', br: '07:40', rl: '', aircraft })

/* a full, plain Wednesday, the same every time */
export function plainDay(): any {
  const d: any = DAYS[WED]
  Object.assign(d, { notes: [{ rid: 'n1', t: 'Bring water' }, { rid: 'n2', t: 'Wet runway' }], simnotes: '', prognotes: 'Hall A', dutynotes: '', grndnotes: '',
    allhands: [{ rid: 'p1', prog: 'MASS BRIEF', str: '07:00', end: '07:30', rmks: '', who: ['chaps', 'ammo'] }, { rid: 'p2', prog: 'SAFETY', str: '08:00', end: '08:30', rmks: '', who: [] }],
    waves: [{ rid: 'w1', label: 'AM', night: false, intimes: ['VL 06:00', 'RU 07:00'], traffic: ['TANKER 0900', 'HELO 1100'],
      formations: [line('f1', 'VL', [jet('j1', 'glass', ''), jet('j2', '', 'yeti')]), line('f2', 'RU', [jet('j3', '', '')])] }, { rid: 'w2', label: 'PM', night: false, intimes: [], traffic: [], formations: [] }],
    dutywaves: [{ rid: 'b1', label: 'DUTIES', rows: [{ rid: 'd1', role: 'SOF', str: '08:00', end: '12:00', rmks: '', id: '', more: [] }, { rid: 'd2', role: 'ODO', str: '08:00', end: '12:00', rmks: '', id: '', more: [] }] }],
    sims: { amt: [{ rid: 's1', label: 'AMT 1', str: '08:00', end: '09:00', rmks: '', p: '', w: '', more: [] }], oft: [] },
    ground: [{ rid: 'g1', prog: 'Planning', str: '07:00', end: '08:00', rmks: '', who: '', more: [] }, { rid: 'g2', prog: 'Stores', str: '11:00', end: '12:00', rmks: '', who: '', more: [] }] })
  delete d.npub; delete d.oild; delete d.oilev
  return d
}
/* nobody else's rows or inputs: the two days the made-up inputs touch start empty */
export function clearWorld() {
  resetPendWorld()
  HOOKS.toast = () => {}
  INPUTS.length = 0
  for (const d of DAYS as any[]) Object.assign(d, { ground: [] })
}

export function source(seed: number) {
  let state = seed | 0
  const rnd = (n: number) => {
    state = (state + 0x6D2B79F5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) % n
  }
  const pick = <T,>(xs: T[]): T => xs[rnd(xs.length)]!
  const shuffled = <T,>(xs: T[]): T[] => { const out = [...xs]; for (let i = out.length - 1; i > 0; i--) { const j = rnd(i + 1); [out[i], out[j]] = [out[j]!, out[i]!] } return out }
  return { rnd, pick, shuffled }
}
/* where a person can stand on a day outside the inputs: read and write one box */
type Box = { get: () => string, set: (v: string) => void }
export function boxes(d: any): Box[] {
  const out: Box[] = [], seat = (o: any, f: string) => out.push({ get: () => o[f] || '', set: v => { o[f] = v } })
  for (const w of d.waves) for (const f of w.formations) for (const a of f.aircraft) { seat(a, 'p'); seat(a, 'w') }
  for (const b of d.dutywaves) for (const r of b.rows) seat(r, 'id')
  for (const r of d.sims.amt) { seat(r, 'p'); seat(r, 'w') }
  for (const r of d.ground) if (!r.src) seat(r, 'who')
  return out
}
const CLOCKS = ['06:10', '07:20', '08:30', '09:40', '10:50']
/* one act; inputs: only the acts on inputs. Every act leaves a day the app could hold. */
function act(d: any, s: ReturnType<typeof source>, n: number, onInputs: boolean) {
  const { rnd, pick } = s, ins = INPUTS as any[], live = ins.filter(r => r.iid !== 'moved')
  const r = live.length ? pick(live) : null, ids = r ? r.people.map((x: any) => x.p) : []
  if (onInputs) {
    if (!r) return
    switch (rnd(17)) {
      case 0: case 1: if (r.allday) { r.allday = false; r.s = 480; r.e = 540 } else r.s = 300 + 10 * rnd(12); break
      case 2: r.remarks = pick(['', 'Bring logbook', 'Room 4']); break
      case 3: r.title = pick(['Dentist', 'Review', 'Sports']); break
      case 4: case 5: { const p = pick(SPARE.concat(PEOPLE_IN).filter(x => !ids.includes(x))); if (p) setPeople(r, [...ids, p]); break }
      case 6: if (ids.length > 1) setPeople(r, ids.filter((x: string) => x !== pick(ids))); break
      case 7: { const p = pick(SPARE.concat(PEOPLE_IN).filter(x => !ids.includes(x))); setPeople(r, ids.map((x: string, i: number) => i ? x : p)); break }
      case 8: ins.splice(ins.indexOf(r), 1); break
      case 9: ins.push(input('new' + n, [pick(PEOPLE_IN), ...(rnd(2) ? [pick(SPARE)] : [])], rnd(2) ? { at: 9 + n } : { type: 'LL', allday: true, acc: '', title: '', at: 9 + n })); break
      case 10: if (r.type === 'Meeting') r.acc = pick(['g', 'r', 'u']); break
      case 11: if (r.cx) { delete r.cx; delete r.cxr } else { r.cx = true; r.cxr = 'WX' } break
      case 12: r.flag = !r.flag; break
      case 13: r.endDate = pick(['Jul 16', 'Jul 17']); break
      case 14: { /* dragged from an input to a box, whoever stood there going out, or into the input */
        const to = pick(boxes(d)), p = pick(ids) as string
        const there = to.get()
        if (ids.length < 2 && !there) return
        to.set(p); setPeople(r, rnd(2) && there && !ids.includes(there) ? ids.map((x: string) => x === p ? there : x) : ids.filter((x: string) => x !== p).concat(ids.length < 2 ? [there] : []))
        break
      }
      case 15: { /* from a box to an input */
        const from = pick(boxes(d)), p = from.get(); if (!p || ids.includes(p)) return
        from.set(''); setPeople(r, [...ids, p]); break
      }
      default: { /* from one input to another, or a part of his own */
        const p = pick(ids) as string; if (ids.length < 2) return
        const other = pick(live.filter(x => x !== r))
        if (rnd(2) && other && !other.people.some((x: any) => x.p === p)) setPeople(other, [...other.people.map((x: any) => x.p), p])
        else if (r.type === 'LL') ins.push({ ...structuredClone(r), iid: 'cut' + n, person: p, people: [{ p }], allday: false, s: 480, e: 720 })
        setPeople(r, ids.filter((x: string) => x !== p))
      }
    }
    return
  }
  const w = d.waves[0], rows = [d.allhands, d.dutywaves[0].rows, d.sims.amt]
  switch (rnd(15)) {
    case 0: case 1: { const b = pick(boxes(d)); b.set(pick([...SPARE, ''])); break }
    case 2: { const [x, y] = [pick(boxes(d)), pick(boxes(d))], a = x.get(); x.set(y.get()); y.set(a); break }
    case 3: { const x = pick(boxes(d)), y = pick(boxes(d)); if (x === y || !x.get() || y.get()) return; y.set(x.get()); x.set(''); break }
    case 4: if (w?.formations.length) { const f = pick(w.formations) as any; f.to = pick(CLOCKS); if (rnd(2)) f.br = pick(CLOCKS); if (rnd(2)) f.ld = pick(CLOCKS) } break
    case 5: { const x: any = pick(rows.flat().concat(d.ground.filter((g: any) => !g.src))); if (x) { x.str = pick(CLOCKS); if (rnd(2)) x.rmks = pick(['', 'Hall B', 'Late']) } break }
    case 6: if (w) { w.label = pick(['AM', 'EARLY']); w.night = !!rnd(2) } break
    case 7: { const list = d.waves[0]?.[rnd(2) ? 'intimes' : 'traffic']; if (list?.length) { const i = rnd(list.length); list[i] = list[i].slice(0, list[i].lastIndexOf(' ')) + ' ' + pick(CLOCKS) } } break
    case 8: { const x: any = pick(d.allhands); if (x) x.who = s.shuffled(x.who.concat(rnd(2) ? [pick(PEOPLE_IN)] : [])).filter((p, i, all) => all.indexOf(p) === i) } break
    case 9: d.waves.push({ rid: 'nw' + n, label: 'NEW', night: false, intimes: [], traffic: [], formations: [line('nf' + n, 'BM', [jet('nj' + n, pick(SPARE))])] }); break
    case 10: { const list: any[] = pick([...rows, d.waves, w?.formations || []]); if (list.length) list.splice(rnd(list.length), 1); break }
    case 11: pick([...rows, d.waves, w?.formations || []]).reverse(); break
    case 12: { const i = rnd(2); d.notes[i].t = pick([['Bring water', 'Bring two'], ['Wet runway', 'Dry']][i]!); break }
    case 13: d.prognotes = pick(['Hall A', 'Hall B', '']); break
    default: d.ground.push({ rid: 'ng' + n, prog: 'Extra', str: pick(CLOCKS), end: '', rmks: '', who: pick([...SPARE, '']), more: [] })
  }
}
/* the published day of one seed, changed. `earns`: the day earns OIL, with a crowd behind ALL AVAIL. */
export function randomDay(seed: number) {
  clearWorld()
  const s = source(seed), { rnd, pick, shuffled } = s, d = plainDay()
  const earns = rnd(4) === 0
  HOOKS.oilDayISO = (di: number) => ISO[di] as string
  HOOKS.oilEarningDay = (di: number) => earns && di === WED
  HOOKS.oilSentinel = () => ['yeti', 'ammo']
  for (const b of boxes(d)) if (rnd(3) === 0) b.set(pick([...PEOPLE_IN, ...SPARE]))
  const some = () => shuffled(PEOPLE_IN).slice(0, 1 + rnd(3)).concat(rnd(8) ? [] : ['allavail'])
  const ins = INPUTS as any[]
  ins.push(input('a', some()), input('b', some(), { s: 720, e: 780 }))
  if (rnd(2)) ins.push(input('c', some(), { date: 'Jul 14', endDate: 'Jul 16', s: 800, e: 860 }))   // its row stands on the Tuesday
  if (rnd(2)) ins.push(input('l', some().filter(p => p !== 'allavail'), { type: 'LL', allday: true, acc: '', title: '', endDate: 'Jul 16' }))
  if (rnd(3) === 0) ins.push(input('o', some().filter(p => p !== 'allavail'), { acc: 'r' }))
  land()
  publishWed()
  for (let n = 1 + rnd(4); n > 0; n--) act(d, s, n, rnd(5) < 3)
  land()
}

/* DAYS OF A LIST OF THEIR OWN, for people given a part of their own of a shared input (D736, D737): a meeting on the programme, one
   under Unavailable, a leave and an overseas duty on the Ground Programme. After the day goes out one or two people get their own
   part, on some days landing a row or rejected; they are put on a seat, taken off one or put into another input; and the shared
   input is re-timed, reworded, filed elsewhere, given another person, taken off, moved off the day or deleted. A quarter earn OIL.
   (randomDay's days are written down in testing/pendbefore.ts and never change.) */
export function ownPartDay(seed: number) {
  clearWorld()
  const s = source(seed), { rnd, pick, shuffled } = s, d = plainDay(), ins = INPUTS as any[]
  const earns = rnd(4) === 0
  HOOKS.oilDayISO = (di: number) => ISO[di] as string
  HOOKS.oilEarningDay = (di: number) => earns && di === WED
  HOOKS.oilSentinel = () => ['yeti', 'ammo']
  for (const b of boxes(d)) if (rnd(3) === 0) b.set(pick([...PEOPLE_IN, ...SPARE]))
  const some = () => shuffled(PEOPLE_IN).slice(0, 2 + rnd(3))
  ins.push(input('m', some(), { at: 11 }), input('u', some(), { s: 720, e: 780, acc: 'u', at: 12 }),
    input('l', some(), { type: 'LL', allday: true, acc: '', title: '', endDate: 'Jul 16', at: 13 }),
    input('o', some(), { type: 'OD', odGround: true, title: '', s: 840, e: 900, at: 14 }), input('x', [pick(PEOPLE_IN)], { s: 930, e: 960, at: 15 }))
  land()
  publishWed()
  const inNow = (r: any): string[] => r.people.map((x: any) => x.p)
  for (let n = 1 + rnd(2); n > 0; n--) {
    const shared = pick(ins.filter(r => 'mulo'.includes(r.iid))), kind = shared.iid, him = pick(inNow(shared)), own = ownInputOf(shared, him)
    if (own !== shared) own.iid = 'own' + n
    if (rnd(4)) Object.assign(own, { allday: false, s: 400 + 10 * rnd(9), e: 500 }); else own.remarks = pick(['Mine', 'By car'])
    if (kind === 'u' && rnd(3) === 0) own.acc = 'g'
    if (own !== shared && kind !== 'l' && rnd(8) === 0) own.acc = 'r'
    const empty = boxes(d).filter(b => !b.get()), his = boxes(d).find(b => b.get() === him)
    switch (rnd(6)) {
      case 0: if (empty.length) pick(empty).set(him); break
      case 1: pick(boxes(d)).set(him); break
      case 2: his?.set(''); break
      case 3: { const r = pick(ins.filter(x => x !== shared && x !== own && !inNow(x).includes(him))); if (r) setPeople(r, [...inNow(r), him]); break }
      case 4: ins.push(input('new' + n, [him], { s: 1000, e: 1030, at: 90 + n })); break
      default:
    }
    const free = [...SPARE, ...PEOPLE_IN].filter(p => !inNow(shared).includes(p) && p !== him)
    switch (rnd(10)) {
      case 0: Object.assign(shared, { allday: false, s: 300 + 10 * rnd(9), e: 600 }); break
      case 1: shared.remarks = pick(['Room 4', 'Hall B']); break
      case 2: if (kind !== 'l') shared.acc = 'r'; break
      case 3: ins.splice(ins.indexOf(shared), 1); break
      case 4: Object.assign(shared, { date: 'Jul 16', endDate: undefined }); break
      case 5: setPeople(shared, [...inNow(shared), pick(free)]); break
      case 6: if (inNow(shared).length > 1) setPeople(shared, inNow(shared).slice(1)); break
      case 7: if ('mu'.includes(kind)) shared.acc = kind === 'm' ? 'u' : 'g'; break
      default:
    }
    if (rnd(4) === 0) act(d, s, n, false)
  }
  land()
}

/* …AND DAYS OF EVERY OTHER WAY A PART OF HIS OWN CAN COME ABOUT OR FARE (D4540), a list of their own. A meeting, one under
   Unavailable, two leaves (on some days placed at one moment, on some at none), sick leave and an overseas duty go out. Then one or
   two of them have people cut out of them, the first person as often as any, or everyone, the shared one going as it does when the
   Leave War cuts it; the part, or the shared input before or after the cut, is made another kind; the part is filed elsewhere,
   rejected, or handed to someone else; its person is put back into the shared input too, or files more of his own; and the shared
   input goes on, is changed, taken off, moved off the day, deleted, filed again by hand (the same, shorter, or another kind, first or
   last in the list; for those still in it, for everyone it went out with, who have parts of their own among them, for all but one, for
   one more, the names picked in any order; or twice) or carried on under another id. On some days another input is deleted as well.
   A third of the days earn OIL. Gives what was done, in words. */
export function anyPartDay(seed: number): { did: string[], earns: boolean } {
  clearWorld()
  const s = source(seed), { rnd, pick, shuffled } = s, d = plainDay(), ins = INPUTS as any[], did: string[] = []
  const earns = rnd(3) === 0
  HOOKS.oilDayISO = (di: number) => ISO[di] as string
  HOOKS.oilEarningDay = (di: number) => earns && di === WED
  HOOKS.oilSentinel = () => ['yeti', 'ammo']
  for (const b of boxes(d)) if (rnd(4) === 0) b.set(pick([...PEOPLE_IN, ...SPARE]))
  const some = () => shuffled(PEOPLE_IN).slice(0, 2 + rnd(3)), leave = { type: 'LL', allday: true, acc: '', title: '', endDate: 'Jul 16' }
  const one = rnd(3) === 0, none = rnd(5) === 0, at = (n: number) => none ? undefined : n
  ins.push(input('m', some(), { at: at(11) }), input('u', some(), { s: 720, e: 780, acc: 'u', at: at(12) }), input('l', some(), { ...leave, at: at(13) }),
    input('k', some(), { ...leave, type: 'OL', at: at(one ? 13 : 16) }), input('s', some(), { ...leave, type: 'ATT C', at: at(17) }),
    input('o', some(), { type: 'OD', odGround: true, title: '', s: 840, e: 900, at: at(14), acc: pick(['g', none ? 'g' : '']) }))
  if (one) did.push('two of one moment')
  if (none) did.push('no moment')
  land()
  publishWed()
  const inNow = (r: any): string[] => r.people.map((x: any) => x.p), gone = (r: any) => { ins.splice(ins.indexOf(r), 1) }
  const kinds: Record<string, string> = { LL: 'OL', OL: 'LL', 'ATT C': 'ATT B', 'ATT B': 'ATT C', Meeting: 'Training', Training: 'Meeting', OD: 'OD' }
  const all = shuffled(['m', 'u', 'l', 'k', 's', 'o']), changed = all.slice(0, 1 + rnd(2))
  for (const id of changed) {
    const w = ins.find(r => r.iid === id), kind = w.type, note = (what: string) => { did.push(what) }
    if (rnd(6) === 0 && kinds[kind] !== kind) { w.type = kinds[kind]; note('shared kind first') }
    const everyone = rnd(6) === 0, was = inNow(w), cut = everyone ? was : rnd(2) ? [was[0]!] : shuffled(was).slice(0, 1 + rnd(2)).slice(0, was.length - 1)
    if (cut.includes(was[0]!)) note('first person')
    const parts = cut.map((p, i) => {
      const own = i === was.length - 1 ? { ...structuredClone(w), iid: '' } : ownInputOf(w, p)
      Object.assign(own, { iid: 'p' + id + i, person: p, people: [{ p }] }, rnd(4) ? { allday: false, s: 400 + 10 * rnd(9), e: 500 } : {})
      if (!ins.includes(own)) ins.push(own)
      return own
    })
    if (everyone) { gone(w); note('everyone') }
    for (const own of parts) {
      const p = inNow(own)[0]!
      switch (rnd(12)) {
        case 0: case 1: if (kinds[own.type] !== own.type) { own.type = kinds[own.type]; note('part kind') } break
        case 2: own.remarks = 'Mine'; break
        case 3: if (id === 'u' || id === 'm') { own.acc = own.acc === 'u' ? 'g' : 'u'; note('part place') } break
        case 4: if ('muo'.includes(id)) { own.acc = 'r'; note('part rejected') } break
        case 5: setPeople(own, [pick(SPARE)]); note('part handed on'); break
        case 6: if (!everyone && !inNow(w).includes(p)) { setPeople(w, [...inNow(w), p]); note('put back') } break
        case 7: ins.unshift(input('f' + id + p, [p], { s: 1000, e: 1030, at: 90, ...(rnd(2) ? { ...leave, s: 1000 } : {}) })); note('files his own'); break
        case 8: { const b = pick(boxes(d)); b.set(p); break }
        default:
      }
    }
    if (everyone) continue
    const rest = inNow(w), add = (r: any) => { if (rnd(2)) ins.unshift(r); else ins.push(r) }
    const again = (over: any = {}) => {
      const everybody = none ? rest : was
      const [how, people] = pick<[string, string[]]>([['for who is in it', rest], ['for everyone', everybody], ['for everyone', everybody], ['but for one', rest.length > 1 ? rest.slice(1) : rest], ['for one more', [...pick([rest, everybody]), pick(SPARE)]]])
      const r = { ...structuredClone(w), iid: 'again' + id, by: 'pump', at: 95, ...over }
      setPeople(r, [...new Set(rnd(3) ? people : shuffled(people))])
      gone(w); add(r); note(how)
      if (rnd(5) === 0) { add({ ...structuredClone(r), iid: 'twice' + id, at: 96, allday: false, s: 1040, e: 1100 }); note('twice') }
    }
    /* (one with a Ground row that nobody has a part of is not filed again: its old row and its new one read as two, known and left;
       [DRAFT-COUNT-HANDOVER] step 2. Nor for everyone where no moment says whose copy a part is.) */
    const cutUp = none ? was.some(p => !rest.includes(p)) : parts.some(r => r.acc !== 'r' && was.includes(inNow(r)[0]!))
    switch ('mo'.includes(id) && !cutUp ? pick([0, 1, 7, 8, 9, 10]) : rnd(12)) {
      case 0: gone(w); note('deleted'); break
      case 1: w.date = 'Jul 16'; note('moved off'); break
      case 2: case 3: again(); note('filed again the same'); break
      case 4: case 11: again(w.allday ? { endDate: undefined } : { s: 610, e: 700 }); note('filed again shorter'); break
      case 5: if (kinds[w.type] !== w.type) { again({ type: kinds[w.type] }); note('filed again another kind') } break
      case 6: gone(w); add({ ...structuredClone(w), iid: 'on' + id }); note('carried on'); break
      case 7: if (kinds[w.type] !== w.type) { w.type = kinds[w.type]; note('shared kind after') } break
      case 8: { const p = pick(SPARE); if (!rest.includes(p)) setPeople(w, [...rest, p]); note('someone put in'); break }
      case 9: if ('mu'.includes(id)) w.acc = pick(['r', id === 'm' ? 'u' : 'g']); else w.remarks = 'Room 4'; break
      default:
    }
  }
  if (rnd(6) === 0) { gone(ins.find(r => r.iid === all[5])); did.push('another deleted') }
  land()
  return { did, earns }
}
/* the list in another order: the same inputs, so the same day */
export function shuffleInputs(seed: number) { const ins = INPUTS as any[]; ins.splice(0, ins.length, ...source(seed).shuffled(ins)) }
/* the people of every input, as the day went out with them (`issued`) and now, in another order, one for them all: another person
   stands first, and nobody is in an input he was not in */
export function turnPeople(seed: number, issued: any[]) {
  const ranked = source(seed).shuffled([...PEOPLE_IN, ...SPARE, 'allavail'])
  for (const r of [...issued, ...(INPUTS as any[])]) setPeople(r, r.people.map((x: any) => x.p).sort((a: string, b: string) => ranked.indexOf(a) - ranked.indexOf(b)))
}
