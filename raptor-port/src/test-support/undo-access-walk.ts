/* Test-only: RANDOM WALKS of the real doors, on every squadron the man can pick, with presses of Undo and Redo between them. What must hold at every point:
   A. all his access changes that can still be undone or redone were made on one squadron, and no two other changes of two squadrons write one record;
   B. no refusal is said twice running on a lit arrow, unless its words name a press that clears it, and following those words ends in a press that goes; the refusals
      that stand on one squadron as they did before D4590 are let through by name (HELD: his 25 Dec 26 word, [UNDO-LIST-MOVES-ON]);
   C. a press that goes writes nothing over a later change that stands, and leaves every fact of an ended change as it is (unless the step taken is a later change of that fact);
   D. the save gate never refuses what the rules let through ("couldn’t be completed");
   E. two squadrons are never named alike, no two sign-ins or men share a name, no right stands where none may (undo-steps.ts broken);
   F. at the end, everything pressed back: what is left was said, and only for a reason that stands;
   G. a press that is refused leaves his page, his squadron and every saved record as they were, a step only the save gate refuses included (a squadron's move whose
      day has begun since; a member's bid on a day an admin has closed since);
   H. with D4613's fallback switched on, no access change is ever undone or redone. */
import { expect } from 'vitest'
import { mem, pastMidnight, signInAs } from './msq-world'
import { act } from './by-whom'
import { commandStream } from '../command'
import { rng } from './undo-walk'
import { broken } from './undo-steps'
import { _resetTimeline, _timelineEntries, undoMark, undoState, globalUndo, globalRedo } from '../undo/timeline'
import { accessFacts, standsNow, type Fact } from '../state/access-change'
import { ACCOUNTS_LIST, addPersonAndAccount } from '../state/accounts'
import { grantsOf, homeOn, todayIso, units } from '../state/units'
import { archivePerson } from '../leavewar/sync'
import { closeDates, createWar, getState, openDates, setCell, setRole } from '../leavewar/state/store'
import { installGlobalUndo } from '../state/undo-wire'
import { setPage } from '../state/store'
import { CURPAGE } from '../state/view'
import { UNIT } from '../engine/unitview'
import { removeInput } from '../ui/inputedit'
import { setFlyRule } from '../state/flyplan'
import { ACCT, INPUTS, PEOPLE, PID, addAccount, addUnit, commitSetDayApproved, commitUnpublish, dayApproved, linkablePeople, moveUnit, note, places, rawEnter, tryFile, saveAccess, setPlace, sign, start, unitById, updateAccount, updatePersonField } from './undo-access-kit'

const WAY = /^(Undo|Redo) your changes on (\S+?)(’s Tracker)? first\.|^Switch back to|^Pick |Open a different week first/
const HELD = /is taken on the roster now|^A later change to a person \(added|^A day on this week was published after that change/
type E = ReturnType<typeof _timelineEntries>[number]
const keysOf = (e: E) => new Set(e.forward.map(c => `${c.collection}/${String(c.id)}`))
const share = (a: E, b: E) => { const k = keysOf(b); for (const x of keysOf(a)) if (k.has(x) && !x.startsWith('notices/') && !/\/__order$/.test(x)) return true; return false }
const isAcc = (e: E) => !!e.access
const at = (f: Fact) => `${f.kind} ${f.of} ${f.at ?? ''}`

type Walker = 'saber' | 'hunter' | 'ranger'
const MONDAY = '2026-07-20', DAYS5 = [0, 1, 2, 3, 4].map(d => `2026-07-${20 + d}`)
/* (an admin at the same PC opens or closes the week for bidding, his Undo list kept: by-whom.ts) */
const bidding = (open: boolean) => act('by another admin', () => { const r = getState().role; setRole('admin'); (open ? openDates : closeDates)(MONDAY, DAYS5[4]!); setRole(r) })
function walk(seed: number, who: Walker, len: number, tally: Record<string, number>, kindsOnly?: string[], fallback = false) {
  const R = rng(seed), log: string[] = [], pick = <T,>(l: readonly T[]): T => l[Math.floor(R() * l.length)]!
  const bad = (s: string) => { throw new Error(`walk ${who} ${seed}: ${s}\n   ${log.join('\n   ')}`) }
  start(who === 'ranger' ? 'saber' : who)
  if (who === 'ranger') { openDates(MONDAY, DAYS5[4]!); signInAs('ranger'); _resetTimeline(); installGlobalUndo() }
  let nights = 0
  const mePid = PID[who], sq = () => (who === 'saber' ? units().map(u => u.id) : who === 'hunter' ? ['u142', 'u149'] : ['u142']), n = (u: string) => String(unitById(u)?.num ?? u)
  const say = (s: string) => log.push(`${n(UNIT)}: ${s}`)
  const men = () => ['prowler', 'bane', 'kes9', 'osp9', PID.mako].filter(p => p !== mePid && homeOn(p, todayIso()) === UNIT && !(PEOPLE as any)[p]?.archived)
  const accts = () => ACCOUNTS_LIST.filter(a => men().includes(String(a.pid)))
  const NAMES = ['us', 'us9', 'n1', 'n2', 'n3'], CS = ['Ranger', 'Osprey', 'Quokka', 'Zulu', 'Rex']
  let k = 0
  const OPS: Record<string, () => unknown> = {
    note: () => note(pick([0, 1, 2]), 't' + ++k),
    file: () => { const p = pick(men()); return p && tryFile(p, 'f' + ++k, pick(['2026-07-13', '2026-07-20'])) },
    drop: () => { const l = INPUTS.filter((x: any) => men().includes(String(x.person)) && String(x.remarks).startsWith('f')); return l.length && removeInput(pick(l)) },
    tick: () => { const p = pick(men()); return p && updatePersonField(p, { tick: pick(['sxo', 'daar', 'naar']) } as any) },
    remark: () => { const p = pick(men()); return p && updatePersonField(p, { remarks: pick(['', 'x', 'y']) } as any) },
    call: () => { const p = pick(men()); return p && updatePersonField(p, { callsign: pick(CS) } as any) },
    right: () => { const a = pick(who === 'saber' ? ACCOUNTS_LIST.filter(x => !x.master && ['prowler', 'bane', 'kes9', 'osp9', PID.mako].includes(String(x.pid))) : accts()), u = pick(sq()); return a && saveAccess(a.id, { grants: { [u]: pick(['none', 'view', 'plan'] as const) } }) },
    role: () => { const a = pick(accts()); return a && updateAccount(a.id, { role: pick(['main', 'admin'] as const) }) },
    master: () => { const a = pick(accts()); return who === 'saber' && a && saveAccess(a.id, { role: 'admin', master: !a.master }) },
    both: () => { const a = pick(accts()), u = pick(sq()); return a && saveAccess(a.id, { name: pick(NAMES), role: pick(['main', 'admin'] as const), grants: { [u]: pick(['none', 'view', 'plan'] as const) } }) },
    name: () => { const a = pick(accts()); return a && saveAccess(a.id, { name: pick(NAMES) }) },
    off: () => { const a = pick(accts()); return a && updateAccount(a.id, { on: !a.on }) },
    unit: () => who === 'saber' && addUnit(pick(['151', '152']), R() < 0.3 ? { name: 'New ' + k, tz: 'Asia/Singapore' } : pick(places()).id, pick([ACCT.kestrel, ACCT.hunter, ACCT.osprey, ACCT.ranger])),
    move: () => who === 'saber' && moveUnit(pick(units()).id, R() < 0.5 ? { name: 'Bravo', tz: 'Asia/Singapore' } : pick(places()).id),
    place: () => { const p: any = pick(places()); return who === 'saber' && setPlace({ id: p.id, name: pick(['Alpha', 'Bravo', 'Charlie']), tz: p.tz }) },
    signin: () => { const l = linkablePeople(undefined, UNIT).slice(0, 3); return l.length && addAccount(pick(NAMES), pick(l), pick(['main', 'admin'] as const)) },
    man: () => addPersonAndAccount(pick(['m1', 'm2']), { cs: pick(CS), ini: 'NM', seat: 'FCP', cat: 'C' } as any, 'main'),
    archive: () => { const p = pick(men()); return p && R() < 0.4 && archivePerson(p) },
    war: () => createWar('W' + ++k, `20${30 + (k % 30)}-01-01`, `20${30 + (k % 30)}-03-31`),
    rule: () => setFlyRule({ wd: pick([1, 2]), cls: pick(['none', 'night'] as const), from: '2026-07-20' } as any),
    publish: () => { const d = pick([0, 1]); if (dayApproved(d)) return commitUnpublish(d); sign(d); return commitSetDayApproved(d, true) },
  }
  /* a member's own: his bids and his inputs, beside an admin who opens and closes the week */
  const MINE: Record<string, () => unknown> = {
    bid: () => setCell(mePid, pick(DAYS5), pick(['LL', '*LL', 'LL*', 'OL'])),
    unbid: () => setCell(mePid, pick(DAYS5), ''),
    own: () => tryFile(mePid, 'f' + ++k, pick(['2026-07-15', '2026-07-22'])),
    undo1: () => { const l = INPUTS.filter((x: any) => String(x.person) === mePid && String(x.remarks).startsWith('f')); return l.length && removeInput(pick(l)) },
  }
  if (who === 'ranger') { for (const o of Object.keys(OPS)) delete OPS[o]; Object.assign(OPS, MINE) }
  const names = kindsOnly ?? Object.keys(OPS)
  const live = () => _timelineEntries() as readonly E[]
  const checkA = () => {
    const on = (l: E[]) => new Set(l.filter(isAcc).map(e => e.madeOn))
    const can = live().filter(e => !e.endedBy && !(e.undone && e.abandoned))
    if (on(can).size > 1) bad('A: access changes of two squadrons can still be undone or redone')
    /* …and no other two changes of different squadrons write one record: what the words "first" would be needed for */
    for (const a of can) for (const b of can) if (a.seq < b.seq && a.madeOn !== b.madeOn && share(a, b)) bad(`A: ${a.type} of ${n(a.madeOn)} and ${b.type} of ${n(b.madeOn)} write one record`)
  }
  const t1 = performance.now()
  const press = (dir: 'undo' | 'redo'): string => {
    if (performance.now() - t1 > 60000) bad('the walk never ends')
    const endedFacts = live().filter(e => e.endedBy && !e.abandoned).flatMap(e => accessFacts(e.forward).map(f => [f, standsNow(f)] as const))
    const picture = () => [CURPAGE, UNIT, commandStream().length, JSON.stringify(Object.entries(mem).sort(([a], [b]) => (a < b ? -1 : 1)))], stood = picture()
    const t0 = performance.now(), r: any = dir === 'undo' ? globalUndo() : globalRedo(), took = performance.now() - t0
    tally.presses = (tally.presses ?? 0) + 1; tally.slowest = Math.max(tally.slowest ?? 0, Math.round(took))
    const text = r.ok ? 'goes' : String(r.reason); say(`${dir} => ${text}`)
    if (/couldn’t be completed/.test(text)) { tally.gate = (tally.gate ?? 0) + 1; bad('D: the save gate refused what the rules let through') }
    if (r.ok) {
      tally.goes = (tally.goes ?? 0) + 1
      const e = r.entry as E; if (fallback && isAcc(e)) bad(`H: ${dir} of ${e.type}, an access change`)
      const mine = new Set(accessFacts(e.forward).map(at))
      for (const o of live()) if (o !== e && !o.undone && o.seq > e.seq && share(o, e)) bad(`C: ${dir} of ${e.type} went over a later ${o.type}`)
      for (const [f, was] of endedFacts) if (!mine.has(at(f)) && standsNow(f) !== was) bad(`C: ${dir} of ${e.type} changed ${at(f)}, of an ended change, from ${was} to ${standsNow(f)}`)
    } else { tally.refused = (tally.refused ?? 0) + 1; const now = picture(); if (now.some((x, i) => x !== stood[i])) bad(`G: refused, and ${stood.slice(0, 3).join(', ')} became ${now.slice(0, 3).join(', ')}${now[3] === stood[3] ? '' : ', a saved record changed'}`) }
    if (/^(Something else changed this|Bidding is closed)/.test(text)) tally.gateNo = (tally.gateNo ?? 0) + 1
    const b = broken(); if (b.length) bad('E: ' + b.join('; '))
    return text
  }
  const lit = (dir: 'undo' | 'redo') => { const s = undoState(); return dir === 'undo' ? s.canUndo : s.canRedo }
  /* press till it goes or is grey; the way followed where one is named */
  const settle = (dir: 'undo' | 'redo', depth = 0): string => {
    let last = ''
    for (let i = 0; i < 40; i++) {
      if (!lit(dir)) return 'grey'
      const step = dir === 'undo' ? undoMark() : -1, r0 = press(dir), r = r0 === 'goes' ? r0 : `${r0}${step < 0 ? '' : ` [step ${step}]`}`
      if (r === 'goes') return r
      const m = /^(Undo|Redo) your changes on (\S+?) first\./.exec(r)
      if (m) {
        tally.ways = (tally.ways ?? 0) + 1
        const from = UNIT, to = units().find(u => u.num === m[2])?.id, d = m[1]!.toLowerCase() as 'undo' | 'redo'
        // eslint-disable-next-line react-doctor/js-set-map-lookups -- the squadrons of a walk, two or three
        if (!to || to === from || !sq().includes(to)) bad(`B: the way leads nowhere: ${r}`)
        if (depth > 6) bad(`B: the way never ends: ${r}`)
        rawEnter(to!); const got = settle(d, depth + 1); if (got === 'held') { rawEnter(from); return got } if (got !== 'goes') bad(`B: sent to ${n(to!)}, and there it is ${got}`); rawEnter(from); last = ''; continue
      }
      if (r === last && HELD.test(r)) { tally.held = (tally.held ?? 0) + 1; return 'held' }
      if (r === last) bad(`B: said twice running on a lit arrow: ${r}`)
      last = r
    }
    bad(`B: 40 presses`); return ''
  }
  for (let i = 0; i < len; i++) {
    const x = R()
    if (x < 0.15) { rawEnter(pick(sq())); setPage(pick(who === 'ranger' ? ['inputs', 'leavewar'] : ['editsched', 'inputs', 'quals'])); continue }
    if (who === 'ranger' && x < 0.25) { const open = R() < 0.5; bidding(open); log.push(`an admin ${open ? 'opens' : 'closes'} the week`); continue }
    if (who === 'saber' && x < 0.17 && nights < 2) { nights++; pastMidnight(); log.push('midnight'); continue }
    if (x < 0.72) {
      /* (a door that refuses, or finds nothing to change, is no change: another is tried) */
      for (let t = 0; t < 6; t++) {
        const was = live().length, op = pick(names)
        try { OPS[op]!() } catch (e) { bad(`the door ${op} threw: ${e}`) }
        if (live().length > was) { say(`${op}: ${live()[live().length - 1]!.label}`); tally.steps = (tally.steps ?? 0) + 1; break }
      }
      checkA(); continue
    }
    press(x < 0.9 ? 'undo' : 'redo'); checkA()
    if (R() < 0.15) settle(R() < 0.7 ? 'undo' : 'redo')
  }
  for (const dir of ['undo', 'redo'] as const) {
    say(`--- everything: ${dir}`)
    for (let round = 0; round < 60; round++) { let went = false; for (const u of sq()) { if (!unitById(u)) continue; rawEnter(u); if (settle(dir) === 'goes') went = true } if (!went) break }
    const held = new Set<string>()   // (the squadrons whose list a held refusal stops: what is behind it he has not reached)
    for (const u of sq()) { rawEnter(u); if (lit(dir)) { if (settle(dir) !== 'held') bad(`F: ${dir} still lit on ${n(u)}`); held.add(u); continue } const why = undoState()[dir === 'undo' ? 'undoWhy' : 'redoWhy']; if (/^Pick /.test(String(why)) && !held.size) bad(`F: grey on ${n(u)} says ${why}, and nothing is left there`) }
    for (const e of live()) {
      if ((dir === 'undo' ? e.undone : !e.undone || e.abandoned) || held.has(e.madeOn) || e.actor.personId !== mePid) continue
      const only = !!e.endedBy && live().filter(o => o.endedBy && !o.told && !o.abandoned && !!o.undone === !!e.undone && o.madeOn === e.madeOn && !/^(person\.|account\.addNew)/.test(o.type)).length === 1
      const told = (e.told as any)?.[dir]?.text ?? (only ? 'the last ended change left on its squadron: the grey arrow says it' : /^(person\.|account\.addNew)/.test(e.type) ? 'not undone here' : null)
      if (!told) bad(`F: ${e.type} left after every ${dir}, and he was never told why`)
      const kind = `left(${dir}): ` + String(told).replace(/because you’ve .*/, '…').replace(/Already undone.*/, 'Already undone …').replace(/\b\d{3}\b/g, 'NNN').replace(/^\S+ is already taken/, 'X is already taken'); tally[kind] = (tally[kind] ?? 0) + 1
    }
  }
}
export const run = (label: string, who: Walker, from: number, count: number, len: number, only?: string[], fallback = false) => {
  const tally: Record<string, number> = {}, bads: string[] = []
  const end = performance.now() + Number(process.env.WALK_MS ?? 12000); let did = 0
  for (let s = from; s < from + count && performance.now() < end; s++) { did++; try { walk(s, who, len, tally, only, fallback) } catch (e) { bads.push(String((e as Error).message)); if (bads.length > 40) break } }
  const by = new Map<string, string[]>(); for (const b of bads) { const k = b.split('\n')[0]!.replace(/walk \w+ \d+: /, '').replace(/\b\d{3}\b/g, 'NNN').slice(0, 160); by.set(k, [...(by.get(k) ?? []), b]) }
  const report = [...by].map(([k, l]) => `#${l.length} ${k}\n${l.sort((a, b) => a.length - b.length)[0]}`).join('\n\n')
  console.log(`WALK ${label}: ${did} walks, ${JSON.stringify(tally, null, 1)}`)
  expect(bads.length, report).toBe(0)
}
export const ACCESS = ['right', 'right', 'role', 'master', 'both', 'name', 'off', 'call', 'unit', 'move', 'place', 'signin', 'tick', 'file', 'note']
/* (WALKS: how many of each; the seeds are fixed, so a red walk is the same walk again) */
export const N = Number(process.env.WALKS ?? 60), S = Number(process.env.WALK_FROM ?? 0), T = Number(process.env.WALK_MS ?? 12000) + 48000
