// @vitest-environment jsdom
/* THE GROUND PROGRAMME'S ORDER, BY ANY ROAD (owner, D4882, D4785, D4780): two schedulers do twenty-five things at random to one published Friday, by the
   app's own controls. After each: only a drag, a sort, an input that came or went, another plan or a version may have
   turned two lines; one that came, the first time or again, stands where the ruling puts it; a drag moved one line and no other; a sorted list stands by the rule; Undo and Redo and a reload change nothing; a plan
   left and come back to is the day it was; 149 has its own Friday of the same date, and nothing done on 142's touches it; "Order changed" names nobody who never turned a line.
   ORDER_SEEDS=1-40 for more. */
import { beforeEach, describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { accept, as, file, FRI, friday, live, load, meeting, plainDay, plan, plans, publish, said, save, settle, two, type, useFriday, version } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { drawnGround } from '../engine/order'
import { INPUTS } from '../engine/inputs'
import { CURWEEK } from '../engine/waves'
import { weekDates } from '../engine/editlog'
import { setBoardDay, setPage } from '../state/view'
import { loadWeek } from '../state/store'
import { baseGroundDay } from '../state/holderbase'
import { globalRedo, globalUndo } from '../undo/timeline'
import { reqRowText } from './reqrow'

useMsqWorld(); useFriday()
const rows = () => drawnGround(friday()).map(x => x.row)
const ids = () => rows().map((r: any) => String(r.src || r.rid))
const at = (id: string) => friday().ground.findIndex((g: any) => String(g.src || g.rid) === id)
const order = () => said().filter(l => /order changed/i.test(`${l.where} ${l.what}`)).flatMap(l => l.who.split(', '))
const rand = (seed: number) => { let s = seed * 2654435761 % 4294967296; return (n: number) => { s = (s * 1664525 + 1013904223) % 4294967296; return Math.floor(s / 4294967296 * n) } }
const TIMES = ['08:00', '09:00', '09:00', '10:00', '11:00'], TITLES = ['Review', 'Lunch', 'Safety']
const [from, to] = (process.env.ORDER_SEEDS || "1-3").split('-').map(Number) as [number, number]
/* THE RULING WRITTEN OUT (D4882): by start; at one start typed lines as typed, then inputs as filed. One that comes goes to the gap where the fewest of the lines
   that show are against it, of equal gaps the lowest. (Typed: in the order their ids came to be, which this file keeps; filed: the list of inputs, newest first.) */
const typedAt = new Map<string, number>()
const turn = (g: any) => { const id = String(g.src || g.rid); if (g.src) return -(INPUTS as any[]).findIndex(r => String(r.iid) === id); if (!typedAt.has(id)) typedAt.set(id, typedAt.size); return typedAt.get(id)! }
const mins = (g: any) => { const m = /^(\d\d):?(\d\d)$/.exec(String(g.str || '')); return m ? +m[1]! * 60 + +m[2]! : Infinity }
const first = (a: any, b: any) => (mins(a) !== mins(b) ? mins(a) < mins(b) : !a.src !== !b.src ? !a.src : turn(a) < turn(b))
const comes = (on: any[], x: any): string[] => {
  let best = 0, least = Infinity
  for (let n = 0; n <= on.length; n++) { const bad = on.filter((y, j) => (j < n ? first(x, y) : first(y, x))).length; if (bad <= least) { least = bad; best = n } }
  return [...on.slice(0, best), x, ...on.slice(best)].map(g => String(g.src || g.rid))
}
/* two lists, less what is not in both: the pairs that stand the other way round */
const turned = (a: string[], b: string[]) => { const x = a.filter(i => b.includes(i)), y = b.filter(i => a.includes(i)); return x.join() === y.join() ? 0 : 1 }
beforeEach(() => { typedAt.clear(); plainDay(); friday().ground = []; as('saber', 7) })

describe('any road', () => {
  it.each(Array.from({ length: to - from + 1 }, (_, i) => from + i))('seed %i', async seed => {
    const r = rand(seed), pick = <T,>(l: T[]): T => l[r(l.length)]!
    let min = 0; const turners = new Set<string>()
    const line = async (p: string) => { press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1; await type(`gr:${FRI}.${i}.prog`, p); await type(`gr:${FRI}.${i}.str`, pick(TIMES)); await type(`gr:${FRI}.${i}.end`, '16:00'); turn(friday().ground[i]) }
    for (const p of ['ONE', 'TWO', 'TRI']) await line(p)
    await file(['pike'], 'Review'); await file(['badger'], 'Lunch'); await publish(); const v = version(); await two()
    /* (149's Friday: a line of its admin's, and its member's meeting beside it, on a day not saved with it since) */
    const its = async (who: 'kestrel' | 'osprey') => { signInAs(who); setPage('editsched'); setBoardDay(FRI); await settle() }
    await its('kestrel'); friday().ground = []; await line('KIT'); await its('osprey'); await file(['osp9'], 'Osmeet'); await its('kestrel')
    const theirs = (): string => JSON.stringify([ids(), meeting('Osmeet').came]), stands = theirs(), iso = weekDates(CURWEEK)
    const parked = new Map<string, string>(); let touched = 0
    for (let n = 0; n < 25; n++) {
      const who = pick(['saber', 'hunter'] as const), name = who === 'saber' ? 'Saber' : 'Hunter'; min += 3; as(who, 8 + Math.floor(min / 60), min % 60)
      const was = ids(), stood = rows().map((g: any) => ({ ...g })), day = JSON.stringify(friday().ground), act = r(15), title = pick(TITLES), inp = meeting(title), where = `seed ${seed}, step ${n}, act ${act}, ${was.length} rows`
      let may = false
      if (act < 3 && was.length > 1) {                                        // a drag: one line and no other
        const x = pick(was), y = pick(was.filter(i => i !== x)); arrow(`mv:g.${FRI}.${at(x)}`, `mv:g.${FRI}.${at(y)}`); await settle(); may = true; touched++
        expect(ids().filter(i => i !== x), where).toEqual(was.filter(i => i !== x)); expect(Math.abs(ids().indexOf(x) - was.indexOf(y)), where).toBe(0)
      } else if (act === 3) { press({ sortsec: `g.${FRI}` }); await settle(); may = true; touched++; const l = rows(); for (let i = 1; i < l.length; i++) expect(first(l[i - 1], l[i]), where).toBe(true) }
      else if (act < 6 && was.length) {                                        // a time typed on any row
        const x = pick(rows()), k = `gr:${FRI}.${at(String(x.src || x.rid))}.str`; if (x.src) { reqRowText(k, pick(TIMES)); await settle() } else await type(k, pick(TIMES)); touched++
        expect(ids(), where).toEqual(was)
      } else if (act === 6) {
        if (!inp) await file([pick(['pike', 'badger'])], title)
        else await accept(inp.acc === 'r' ? 'g' : 'x', title)
        /* WHERE ONE THAT COMES LANDS, filed or accepted again: at its time by the list as it stood */
        const row = rows().find((g: any) => g.src === meeting(title).iid)
        if (row && !was.includes(String(row.src))) expect(ids(), `${where}: where it lands`).toEqual(comes(stood, row))
        turners.add(name); touched++; expect(turned(was, ids()), where).toBe(0)
      }
      else if (act === 7 && inp) { await save({ sTime: pick(TIMES), eTime: '17:00' }, title); touched++; expect(ids(), where).toEqual(was) }
      else if (act === 8 && inp) { await save({ remarks: `ROOM ${n}` }, title); touched++; expect(ids(), where).toEqual(was) }
      else if (act === 9) {                                                    // another plan, and straight back: the very day it was
        const here = live(), next = pick(plans().filter(p => p !== here)); parked.set(here, day); await plan(next); await plan(here); expect(JSON.stringify(friday().ground), where).toBe(parked.get(here)); await plan(next); touched++
      } else if (act === 10 && r(3) === 0) { await load(v); may = true; touched++; expect(rows().filter((g: any) => !g.src).map((g: any) => g.prog).sort(), `${where}: the load was made`).toEqual(['ONE', 'TRI', 'TWO']) }
      else if (act === 11 && r(3) === 0) await line(pick(['ADD', 'NEW']))
      else if (act === 12 && inp) {
        /* ITS FIRST DAY MADE A DAY EARLIER AND BACK. A line its day was saved with stays. One that no day was saved with since it came (a filing, a move) is worked
           out on the day the input starts, so it goes there, and comes back to its time as a new one: older than this job, filed */
        const id = String(inp.iid), end = iso[FRI + r(2)], on = was.includes(id), kept = !on || (baseGroundDay(FRI)?.ground || []).some((g: any) => String(g.src) === id && (g.arr || '') === (inp.came?.t || ''))
        const less = was.filter(i => i !== id), rest = stood.filter((g: any) => String(g.src || g.rid) !== id), step = async (d: number) => { await save({ start: iso[d], end }, title); touched++ }
        await step(FRI - 1); expect(ids(), `${where}: a day earlier, ${kept ? 'it stands' : 'it goes there'}`).toEqual(kept ? was : less)
        await step(FRI); expect(ids(), `${where}: back, ${kept ? 'it stands' : 'at its time'}`).toEqual(kept ? was : comes(rest, rows().find((g: any) => String(g.src) === id)))
        turners.add(name)
      }
      /* AWAY TO THURSDAY, STRETCHED BACK OVER FRIDAY, THEN FRIDAY ALONE, with this week open or another: it is on Thursday till the last press, and comes to its time */
      else if (act === 14 && inp && was.includes(String(inp.iid))) {
        const id = String(inp.iid), away = r(2) === 1, here = String(CURWEEK), less = was.filter(i => i !== id), to = async (a: number, b: number) => { await save({ start: iso[FRI - a], end: iso[FRI - b] }, title) }
        if (away) { loadWeek('20/07/2026'); await settle() }
        await to(1, 1); if (!away) expect(ids(), `${where}: gone to Thursday`).toEqual(less)
        await to(1, 0); if (!away) expect(ids(), `${where}: its line is Thursday's`).toEqual(less)
        await to(0, 0); if (away) { loadWeek(here); setBoardDay(FRI); await settle() }
        const row = rows().find((g: any) => String(g.src) === id); expect(ids(), `${where}: back, week ${away ? 'closed' : 'open'}`).toEqual(comes(stood.filter((g: any) => String(g.src || g.rid) !== id), row)); turners.add(name); touched++
      }
      else if (act === 13) { const all = JSON.stringify(friday().ground); await its('kestrel'); expect(theirs(), `${where}: 149's Friday`).toBe(stands); as(who, 8 + Math.floor(min / 60), min % 60); expect(JSON.stringify(friday().ground), where).toBe(all) }
      /* (whoever puts an input on may be named for where it stands, on every plan; whoever gives it a time, or only picks a plan, never is) */
      if (may && turned(was, ids())) turners.add(name)
      const now = JSON.stringify(friday().ground)
      if (r(4) === 0) { globalUndo(); await settle(); globalRedo(); await settle(); expect(JSON.stringify(friday().ground), `${where}: undo, redo`).toBe(now) }
      if (r(6) === 0) { const w = String(CURWEEK); loadWeek('20/07/2026'); await settle(); loadWeek(w); await settle(); expect(ids(), `${where}: away and back`).toEqual((JSON.parse(now) as any[]).filter(g => ids().includes(String(g.src || g.rid))).map(g => String(g.src || g.rid))) }
      for (const o of order()) expect([...turners, 'earlier'], `${where}: ${o} named`).toContain(o)
    }
    expect(touched).toBeGreaterThan(5)
  }, 60_000)
})
