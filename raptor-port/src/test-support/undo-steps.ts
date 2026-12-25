import { ACCT, PID, signInAs, third } from './msq-world'
import { rawEnter } from './raw-entry'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { globalRedo, globalUndo, undoState } from '../undo'
import { _timelineEntries } from '../undo/timeline'
import { ACCOUNTS_LIST, isAdminAccount, accountById, accountsLoad, addAccount, linkablePeople, saveAccess, seedAccounts, updateAccount } from '../state/accounts'
import { addUnit, moveUnit, places, setPlace, unitById, unitRows, units, unitsLoad } from '../state/units'
import { updatePersonField } from '../state/quals-write'
import { commitNewInput } from '../ui/inputedit'
import { pageUnit } from '../state/perms'
import { notify } from '../state/store'
import type { rng } from './undo-rng'

export const said = (r: any): string => (r.ok ? 'goes' : String(r.reason))
export const undo = () => said(globalUndo())
export const redo = () => said(globalRedo())
const nowOn = (): string => String(pageUnit('own') ?? '')
export const here = () => unitById(nowOn())?.num ?? nowOn()
const acc = (a: any) => a ? JSON.stringify([a.name, a.role, !!a.master, a.pid, a.on !== false]) : 'none'
const gr = (g: any) => g ? JSON.stringify([g.account, g.unit, g.level]) : 'none'
/* the saved record, normalised (no dates) */
export function snap(): Record<string, string> {
  const o: Record<string, string> = {}
  for (const a of ACCOUNTS_LIST as any[]) o['account:' + a.id] = acc(a)
  const r: any = unitRows()
  for (const g of r.grants) o['grant:' + g.id] = gr(g)
  for (const u of r.units) o['unit:' + u.id] = JSON.stringify([u.num, u.slot])
  for (const p of r.places) o['place:' + p.id] = JSON.stringify([p.name, p.tz])
  for (const p of r.unitplaces) o['unitplace:' + (p.id ?? `${p.unit}|${p.from}`)] = JSON.stringify([p.unit, p.place])
  for (const [k, p] of Object.entries(PEOPLE as any) as any) if (!p.deleted) o['people:' + k] = String(p.cs)
  for (const i of INPUTS as any[]) o['input:' + i.id] = JSON.stringify([i.person, i.remarks, i.start])
  return o
}
/* compared by what stands, not by row id */
export function facts(): string[] {
  const s = snap(), out: string[] = []
  for (const [k, v] of Object.entries(s)) {
    if (k.startsWith('grant:')) out.push('grant ' + v); else if (k.startsWith('unitplace:')) out.push('unitplace ' + v)
    else if (k.startsWith('input:')) out.push('input ' + v); else out.push(k + ' ' + v)
  }
  return out.sort()
}
export const diff = (a: string[], b: string[]) => { const A = new Set(a), B = new Set(b); return { lost: a.filter(x => !B.has(x)), extra: b.filter(x => !A.has(x)) } }
export const reloaded = (): string[] => { unitsLoad(); accountsLoad(); return facts() }
/* what a taken step should have left of each record of it */
function want(e: any, dir: 'undo' | 'redo'): Record<string, string> {
  const o: Record<string, string> = {}
  const ch = dir === 'undo' ? [...e.forward].reverse() : e.forward
  for (const c of ch) {
    const id = String(c.id), v = dir === 'undo' ? c.before : (c.op === 'delete' ? null : c.after)
    if (c.collection === 'settings') {
      if (id.startsWith('account:')) { const a = v ?? seedAccounts().find(x => x.id === id.slice(8)); o[id] = acc(a) }
      else if (id.startsWith('grant:')) o[id] = gr(v)
      else if (id.startsWith('unit:')) o[id] = v ? JSON.stringify([v.num, v.slot]) : 'none'
      else if (id.startsWith('place:')) o[id] = v ? JSON.stringify([v.name, v.tz]) : 'none'
    } else if (c.collection === 'people') o['people:' + id] = v && !v.deleted ? String(v.cs) : 'none'
  }
  return o
}
export function broken(): string[] {
  const out: string[] = [], names = new Map<string, string>(), css = new Map<string, string>()
  for (const a of ACCOUNTS_LIST as any[]) { if (names.has(a.name)) out.push(`two sign-ins named ${a.name}`); names.set(a.name, a.id) }
  for (const [k, p] of Object.entries(PEOPLE as any) as any) if (!p.deleted && !p.archived) { const c = String(p.cs).toLowerCase(); if (css.has(c)) out.push(`two men called ${c}`); css.set(c, k) }
  const held = new Set<string>()
  for (const g of (unitRows() as any).grants) {
    const a: any = accountById(g.account)
    if (!a) out.push(`a right on no sign-in ${g.account}`)
    else if (a.id === ACCT.mako) continue   // (Mako's old Plan of 150, retired by his move in the set-up)
    else if (a.master) out.push(`a right on a master admin ${a.name}`)
    else if (g.level === 'admin' && !isAdminAccount(a)) out.push(`a Plan on a member ${a.name}`)
    if (!unitById(g.unit)) out.push(`a right to no squadron ${g.unit}`)
    const k = g.account + ':' + g.unit
    if (held.has(k)) out.push(`two rights of one man to one squadron ${k}`)
    held.add(k)
  }
  const nums = new Set<string>()
  for (const u of units() as any[]) { if (nums.has(u.num)) out.push('two squadrons ' + u.num); nums.add(u.num) }
  return out
}
/* one press, held to the record */
export function press(dir: 'undo' | 'redo', bad: string[], log: string[]): string {
  const was = snap(), broke = broken().length
  const r: any = dir === 'undo' ? globalUndo() : globalRedo()
  const now = snap(), t = said(r)
  log.push(`${here()} ${dir}: ${r.ok ? 'goes ' + r.entry.label : t}`)
  const w = r.ok ? want(r.entry, dir) : {}
  for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) {
    if (k in w) continue
    if (k.startsWith('input:') || k.startsWith('unitplace:')) { if (!r.ok && was[k] !== now[k]) bad.push(`refused, yet ${k} changed`); continue }
    if (was[k] !== now[k]) bad.push(`${dir} of ${r.ok ? r.entry.label : 'nothing'} changed ${k}, not its own: ${was[k]} -> ${now[k]}`)
  }
  for (const [k, v] of Object.entries(w)) if ((now[k] ?? 'none') !== v) bad.push(`${dir} of ${r.entry.label}: ${k} is ${now[k] ?? 'none'}, should be ${v}`)
  const b = broken()
  if (b.length > broke) bad.push(`after ${dir}: ${b.join('; ')}`)
  const live = facts(), d = diff(live, reloaded())
  if (d.lost.length || d.extra.length) bad.push(`a reload differs after ${dir}: ${JSON.stringify(d)}`)
  return t
}
export const picks = () => ['u142', 'u149', third.u150, ...units().filter(u => u.num === '151' || u.num === '152').map(u => String(u.id))]
/* press one way over every squadron until nothing more goes */
export function drain(dir: 'undo' | 'redo', bad: string[], log: string[]): string[] {
  let last: string[] = []
  for (let round = 0; round < 40; round++) {
    let went = false
    last = []
    for (const u of picks()) {
      if (!unitById(u)) continue
      rawEnter(u)
      for (let i = 0; i < 60; i++) {
        const t = press(dir, bad, log)
        if (t === 'goes') { went = true; if (!unitById(u)) break; continue }
        if (/Press (Undo|Redo) again for/.test(t)) continue
        last.push(`${here()}: ${t}`)
        break
      }
    }
    if (!went) return last
  }
  return [...last, 'NEVER SETTLED']
}
export const left = (dir: 'undo' | 'redo') => _timelineEntries().filter((e: any) => dir === 'undo' ? !e.undone : e.undone && !e.abandoned)
  .map((e: any) => `${unitById(e.madeOn)?.num ?? e.madeOn} ${e.label}${e.told ? ' [told ' + JSON.stringify(e.told) + ']' : ''}`)

const NAMES = ['zulu', 'us', 'us9', 'ad2', 'xray'], CS = ['Quokka', 'Zed']
let FILED = 0
export function act(r: ReturnType<typeof rng>, log: string[]): void {
  const man = r.of([ACCT.ranger, ACCT.osprey, ACCT.hunter, ACCT.kestrel, ACCT.mako]), nm = accountById(man)?.name
  const un = r.of(units().map(u => String(u.id))), num = unitById(un)?.num
  const k = r.n(11)
  let t = '', res: any = null
  if (k <= 2) { const l = r.of(['none', 'view', 'plan'] as const); t = `give ${nm} ${l} of ${num}`; res = saveAccess(man, { grants: { [un]: l } }) }
  else if (k === 3) { const x = isAdminAccount(accountById(man)) ? 'main' : 'admin'; t = `${nm} role ${x}`; res = updateAccount(man, { role: x as any }) }
  else if (k === 4) { const m = !(accountById(man) as any).master; t = `${nm} master ${m}`; res = saveAccess(man, { role: 'admin', master: m }) }
  else if (k === 5) { const n = r.of(NAMES); t = `${nm} named ${n}`; res = saveAccess(man, { name: n }) }
  else if (k === 6) { const p = r.of([PID.ranger, PID.osprey, PID.hunter, PID.kestrel]), c = r.of([...CS, 'Ranger7', 'Osprey7']); t = `${p} called ${c}`; res = updatePersonField(p, { callsign: c } as any) }
  else if (k === 7) {
    const n = 'In' + (++FILED); t = 'input ' + n
    commitNewInput({ person: r.of([PID.ranger, PID.osprey]), type: 'Duty', allday: true, half: '', start: '2026-07-20', end: '2026-07-20', sTime: '', eTime: '', remarks: n, sans: null, docIds: [] } as any)
  } else if (k === 8) { const n = r.of(['151', '152']); t = `add ${n}`; const x: any = addUnit(n, 'p1', r.of([ACCT.kestrel, ACCT.hunter])); res = x.ok ? null : JSON.stringify(x) }
  else if (k === 9) {
    if (places().length < 3) { t = 'place'; const x: any = setPlace({ name: 'Pl' + r.n(99), tz: 'Asia/Singapore' }); res = x.ok ? null : JSON.stringify(x) }
    else { const p = r.of(places()); t = `${num} at ${p.name}`; const x: any = moveUnit(un, String(p.id)); res = x.ok ? null : JSON.stringify(x) }
  } else { const v = linkablePeople()[0]; const n = r.of(['newa', 'newb']); t = `sign-in ${n}`; res = v ? addAccount(n, v, 'main') : 'nobody' }
  notify()
  log.push(`${here()} ${t}${res ? ' REFUSED ' + String(res).slice(0, 60) : ''}`)
}
export const start = () => { signInAs('saber'); rawEnter('u142') }
export { undoState }
