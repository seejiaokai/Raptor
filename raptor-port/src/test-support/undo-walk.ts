/* seat B: a random walk of real doors, over the picks a person can make, and a follower of the words */
import { ACCT, PID, signInAs, third } from './msq-world'
import { rawEnter } from './raw-entry'
import { PEOPLE } from '../engine/people'
import { globalRedo, globalUndo, undoState } from '../undo'
import { _timelineEntries } from '../undo/timeline'
import { ACCOUNTS_LIST, addAccount, linkablePeople, saveAccess, updateAccount } from '../state/accounts'
import { addUnit, grantsOf, homeOn, moveUnit, places, setPlace, todayIso, unitById, units } from '../state/units'
import { updatePersonField } from '../state/quals-write'
import { commitNewInput } from '../ui/inputedit'
import { UNIT } from '../engine/unitview'

export const rng = (a: number) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export type Dir = 'undo' | 'redo'
export const num = (u: string) => String(unitById(u)?.num ?? u)
export const cs = (pid: any) => String((PEOPLE as any)[pid]?.cs ?? pid)
export const text = (r: any) => (r.ok ? 'goes' : String(r.reason))
export const press = (d: Dir) => text(d === 'undo' ? globalUndo() : globalRedo())
export const GO = /^(Undo|Redo) your changes on (\S+?) first\./
export interface Found { cat: string; log: string[] }

export function world(seed: number, who: 'saber' | 'hunter', steps: number, only?: string[]) {
  const R = rng(seed), log: string[] = [], found: Found[] = []
  const pick = <T,>(l: readonly T[]): T => l[Math.floor(R() * l.length)]!
  const me = PID[who], FIVE = () => ['prowler', 'bane', 'kes9', 'osp9', PID.mako]
  signInAs(who); rawEnter('u142')
  const say = (s: string) => { log.push(`${num(UNIT)}: ${s}`) }
  const add = (cat: string) => { found.push({ cat, log: log.slice() }) }
  const picks = () => (who === 'saber' ? units().map(u => u.id) : ['u142', 'u149'])
  const canPick = (u: string) => picks().includes(u)
  const enter = (u: string) => { if (UNIT !== u) rawEnter(u) }
  const NAMES = ['us', 'us9', 'ad9', 'mako', 'n1', 'n2'], CS = [cs(PID.ranger), cs(PID.osprey), cs(PID.kestrel), 'Quokka', 'Zulu']
  let files = 0
  const home = (a: any) => homeOn(String(a.pid), todayIso())
  const others = () => units().filter(v => v.id !== UNIT)
  const LV = ['none', 'view', 'plan'] as const
  const op = () => {
    const X = UNIT, his = ACCOUNTS_LIST.filter(a => home(a) === X && a.pid !== me && FIVE().includes(String(a.pid))),
      out = ACCOUNTS_LIST.filter(a => home(a) !== X && a.pid !== me && !a.master && FIVE().includes(String(a.pid)))
    const tell = (bad: string | null, s: string) => { if (!bad) say(s); return bad }
    const kinds: Record<string, () => string | null> = {
      grantHere: () => { if (!out.length) return 'x'; const a = pick(out), l = pick(LV), w = grantsOf(a.id).length; void w; const n = log.length; void n; const had = grantsOf(a.id).find(g => g.unit === X)?.level ?? 'none'; if ((had === 'admin' ? 'plan' : had) === l) return 'x'; return tell(saveAccess(a.id, { grants: { [X]: l } }), `${cs(a.pid)}'s line of ${num(X)}: ${had} -> ${l}`) },
      grantHome: () => { if (!his.length) return 'x'; const a = pick(his), u = pick(others()).id, l = pick(LV), had = grantsOf(a.id).find(g => g.unit === u)?.level ?? 'none'; if ((had === 'admin' ? 'plan' : had) === l) return 'x'; return tell(saveAccess(a.id, { grants: { [u]: l } }), `${cs(a.pid)} (row) line of ${num(u)}: ${had} -> ${l}`) },
      role: () => { const l0 = his.filter(q => q.pid !== PID.mako); if (!l0.length) return 'x'; const a = pick(l0), r = pick(['main', 'admin', 'master'] as const), was = a.master ? 'master' : a.role; if (was === r) return 'x'; return tell(saveAccess(a.id, r === 'master' ? { role: 'admin', master: true } : { role: r, ...(a.master ? { master: false } : {}) }), `${cs(a.pid)} role ${was} -> ${r}`) },
      both: () => { const l0 = his.filter(q => q.pid !== PID.mako); if (!l0.length) return 'x'; const a = pick(l0), u = pick(others()).id, l = pick(LV), r = pick(['main', 'admin'] as const), w = a.name, n = R() < 0.4 ? pick(NAMES) : a.name, was = a.master ? 'master' : a.role; return tell(saveAccess(a.id, { role: r, ...(a.master ? { master: false } : {}), name: n, grants: { [u]: l } }), `${cs(a.pid)} one Save: role ${was} -> ${r}, name ${w} -> ${n}, ${num(u)} -> ${l}`) },
      name: () => { if (!his.length) return 'x'; const a = pick(his), n = pick(NAMES), w = a.name; if (n === w) return 'x'; return tell(saveAccess(a.id, { name: n }), `${cs(a.pid)} sign-in name ${w} -> ${n}`) },
      off: () => { if (!his.length) return 'x'; const a = pick(his), to = !a.on; return tell(updateAccount(a.id, { on: to }), `${cs(a.pid)} ${to ? 'enabled' : 'suspended'}`) },
      callsign: () => { const men = FIVE().filter(p => p !== me && homeOn(p, todayIso()) === X); if (!men.length) return 'x'; const p = pick(men), n = pick(CS), w = cs(p); if (n === w) return 'x'; return tell(updatePersonField(p, { callsign: n } as any), `${p} callsign ${w} -> ${n}`) },
      addUnit: () => { if (who !== 'saber') return 'x'; const n = pick(['151', '152']), fa = pick([ACCT.kestrel, ACCT.hunter, ACCT.mako, ACCT.osprey, ACCT.ranger]), pl: any = R() < 0.3 ? { name: 'Alpha', tz: 'Asia/Singapore' } : pick(places()).id; const r: any = addUnit(n, pl, fa); return tell(r.ok ? null : 'x', `+ New squadron ${n}, first admin ${fa}, at ${typeof pl === 'string' ? pl : 'a new place'}`) },
      moveUnit: () => { const u = pick(units()).id, pl: any = R() < 0.5 ? { name: 'Bravo', tz: 'Asia/Singapore' } : pick(places()).id; const r: any = moveUnit(u, pl); return tell(r.ok ? null : 'x', `${num(u)} moves to ${typeof pl === 'string' ? pl : 'a new place'}`) },
      place: () => { const l = places().filter((x: any) => x.id !== 'p1'); if (!l.length) return 'x'; const p: any = pick(l); const r: any = setPlace({ id: p.id, name: pick(['Alpha', 'Bravo', 'Charlie']), tz: p.tz }); return tell(r.ok ? null : 'x', `place ${p.id} renamed`) },
      signin: () => { const l = linkablePeople(undefined, X).slice(0, 2); if (!l.length) return 'x'; const p = pick(l), n = pick(NAMES), r = pick(['main', 'admin'] as const); return tell(addAccount(n, p, r), `${cs(p)} given the sign-in ${n}, ${r}`) },
      newMan: () => { const l = ACCOUNTS_LIST.filter(a => !['stiff', ...FIVE()].includes(String(a.pid)) && a.pid !== me); if (!l.length) return 'x'; const a = pick(l), u = home(a) === X ? pick(others()).id : X, lv = pick(LV), had = grantsOf(a.id).find(g => g.unit === u)?.level ?? 'none'; if ((had === 'admin' ? 'plan' : had) === lv) return 'x'; return tell(saveAccess(a.id, { grants: { [u]: lv } }), `${cs(a.pid)} (new sign-in) line of ${num(u)}: ${had} -> ${lv}`) },
      file: () => { const men = ['bane', 'osp9', 'kes9'].filter(p => homeOn(p, todayIso()) === X); if (!men.length) return 'x'; const r = commitNewInput({ person: pick(men), type: 'Duty', allday: true, half: '', start: '2026-07-20', end: '2026-07-20', sTime: '', eTime: '', remarks: `f${++files}`, sans: null, docIds: [] } as any); return tell(r ? null : 'x', `input f${files}`) },
    }
    const w = only ?? ['grantHere', 'grantHere', 'grantHome', 'grantHome', 'role', 'role', 'both', 'name', 'off', 'callsign', 'callsign', 'addUnit', 'moveUnit', 'place', 'signin', 'newMan', 'file']
    for (let i = 0; i < 12; i++) if (!kinds[pick(w)]!()) return
  }
  /* follow the words until a press of `d` on `u` goes, or nothing is left */
  const follow = (u: string, d: Dir): string => {
    const stack: { u: string; d: Dir; at: number }[] = [{ u, d, at: 0 }]
    let progress = 0
    for (let n = 0; n < 90; n++) {
      const top = stack[stack.length - 1]!
      if (!unitById(top.u)) return 'the squadron to pick is gone'
      enter(top.u); const r = press(top.d); say(`${top.d} => ${r}`)
      if (r === 'goes') { progress++; stack.pop(); if (!stack.length) return 'goes'; continue }
      const m = GO.exec(r)
      if (m) {
        const to = units().find(x => x.num === m[2])?.id, dir = m[1]!.toLowerCase() as Dir
        if (!to) return `CAT names a squadron that is not there: ${r}`
        if (to === top.u) return `CAT names the squadron he is on: ${r}`
        if (!canPick(to)) return `CAT names a squadron he cannot pick: ${r}`
        const was = stack.find(s => s.u === to && s.d === dir)
        if (was && was.at === progress) return `CAT circle: ${r}`
        if (was) { stack.splice(stack.indexOf(was) + 1); was.at = progress; continue }
        stack.push({ u: to, d: dir, at: progress }); continue
      }
      if (/Press (Undo|Redo) again for/.test(r)) continue
      if (/^(Nothing to|Pick |Adding, archiving)/.test(r)) { if (stack.length > 1) return `CAT sent there, but there: ${r}`; return 'nothing' }
      const s = press(top.d); say(`${top.d} => ${s}`)
      if (s === r) {
        const grey = !(top.d === 'undo' ? undoState().canUndo : undoState().canRedo)
        const cat = `${stack.length > 1 ? 'CAT sent there, then stuck' : grey ? 'grey' : 'CAT stuck'}: ${top.d}: ${r}`
        if (!grey) { /* is there a way elsewhere? */
          for (const p of picks().filter(x => x !== top.u)) for (const e of ['undo', 'redo'] as Dir[]) for (let i = 0; i < 10; i++) {
            enter(p); const q = press(e); say(`try ${e} => ${q}`); if (q !== 'goes' && !/again for/.test(q)) break
            enter(top.u); const z = press(top.d); say(`${top.d} => ${z}`); if (z === 'goes') return `${cat} || BUT ${e} elsewhere opened it`
          }
          return `${cat} || nothing elsewhere opened it`
        }
        return cat
      }
      if (s === 'goes') { progress++; stack.pop(); if (!stack.length) return 'goes' }
    }
    return 'CAT endless (90 presses)'
  }
  const norm = (s: string) => s.replace(/Press (Undo|Redo) again for:[^|]*/, 'Press again. ')
  const run = () => {
    for (let i = 0; i < steps; i++) {
      const x = R()
      if (x < 0.25) { const l = picks(); enter(pick(l)) }
      else if (x < 0.7) op()
      else {
        const d: Dir = x < 0.88 ? 'undo' : 'redo', r = press(d); say(`${d} => ${r}`)
        if (/couldn’t be completed/.test(r)) add('gate: ' + r)
        if (GO.test(r) && R() < 0.4) { const f = follow(UNIT, d); if (/CAT/.test(f)) { add(norm(f)); return } }
      }
    }
    for (const d of ['undo', 'redo'] as Dir[]) {
      say(`--- everything: ${d}`)
      for (let k = 0; k < 40; k++) {
        let went = false
        for (const u of picks()) {
          if (!unitById(u)) continue
          enter(u); if (!(d === 'undo' ? undoState().canUndo : undoState().canRedo)) continue
          const f = follow(u, d); if (/CAT/.test(f)) { add(norm(f)); return }
          if (f === 'goes') went = true
        }
        if (!went) break
      }
      const left = _timelineEntries().filter(e => (d === 'undo' ? !e.undone : e.undone && !e.abandoned))
      if (left.some(e => !/^(Undo|Redo) your changes on/.test(String((e as any).told?.[d]?.text ?? (d === 'redo' ? 'Undo your changes on' : ''))))) add(`left after every ${d}: ${left.map(e => `${e.type} [${String((e as any).told?.[d]?.text ?? 'no mark').slice(0, 70)}]`).join(' ; ')}`)
      /* the grey words, on each squadron */
      for (const u of picks()) {
        enter(u); const s = undoState(), why = d === 'undo' ? s.undoWhy : s.redoWhy
        if (why && /^Nothing to/.test(why)) for (const v of picks()) { enter(v); const t = undoState(); if (d === 'undo' ? t.canUndo : t.canRedo) { add(`grey says "${why}" though ${d} is lit elsewhere`); break } }
      }
    }
  }
  return { run, log, found, third }
}
/* one line a kind, its count and its shortest log */
export function summary(all: Found[], cap = 6): string {
  const by = new Map<string, Found[]>()
  for (const f of all) { const k = f.cat.replace(/\b\d{3}\b/g, 'NNN'); by.set(k, [...(by.get(k) ?? []), f]) }
  return [...by].sort((a, b) => b[1].length - a[1].length).slice(0, 16).map(([k, l], i) => {
    const s = l.sort((a, b) => a.log.length - b.log.length)[0]!
    return `\n#${l.length} ${k}` + (i < cap ? '\n     ' + s.log[0] + '\n     ' + s.log.slice(1).slice(-160).join('\n     ') : '')
  }).join('\n')
}
/* the whole of both sides, never cut short by the runner */
export const same = (a: unknown, b: unknown) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`SEEN ${x} EXPECTED ${y}`) }
