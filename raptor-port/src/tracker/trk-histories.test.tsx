// @vitest-environment jsdom
/* ANY ORDER OF PRESSES ON TWO CHARTS OF ONE COURSE (his D4900, 31 Dec 26 — [TRK-NO-TYPED-STUDENT]): picked, graded, taken off, a
   backup made and brought in, the app opened again, callsigns exchanged, a man archived and his callsign given on. The people are
   Raptor's own (PEOPLE through peoplewire.ts), as in trk-who.test.tsx, whose set-up this is. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render } from '@testing-library/react'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl } from './storage.js'
import { getPeople } from './people.js'
import { endTrackerSession } from './role.js'
import { wireTrackerPeople } from './peoplewire'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { notify } from '../state/store'
import { setHomeResolver } from '../engine/roster'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import SidePanel from './components/SidePanel.jsx'
import Header from './components/Header.jsx'
import { OrdModal } from './components/Modals.jsx'

const C: any = core, F: any = FMT, P: any = PEOPLE
const A = 'zzpa', B = 'zzpb', N = 'zzpn', M = 'zzpm'
let wb: Whiteboard, board: HTMLDivElement
const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async () => { await C.whenLoaded(); for (let i = 0; i < 4; i++) await tick() }
const crossed = async () => { indexCallsigns(); notify(); await settle() }
const man = (id: string, cs: string) => { P[id] = { cs, seat: 'FCP', q: 'OCU' } }
const callsign = async (o: Record<string, string>) => { for (const k in o) P[k].cs = o[k]; await crossed() }
const archive = async (id: string) => { Object.assign(P[id], { archived: true, archivedBy: 'admin' }); await crossed() }
const del = async (id: string) => { Object.assign(P[id], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); await crossed() }
const restart = async () => { C.resetInitForTests(); await C.rehydrateForTests(); await C.init(); await settle() }
/* one job, each question answered as it comes */
async function job(go: () => any, ans: (m: string) => any = () => true) {
  const said: string[] = []; let over = false, err: any = null
  const p = (async () => go())().catch(e => { err = e }).then(() => { over = true })
  for (let i = 0; i < 4000 && !over; i++) { if (C.dlg) { const m = String(C.dlg.msg); said.push(m); C.dlgClose(ans(m)) } await tick() }
  if (!over) throw new Error('it never ended'); await p; if (err) throw err
  await settle(); while (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true); await tick() }
  return said
}
const pick = (pid: string) => job(() => C.addStudent(), m => (/crew member/i.test(m) ? { pick: pid } : true))
const all = (pid: string) => C.roster.filter((r: any) => (C.pidOf(r.id) || r.pid) === pid)
const his = (pid: string) => { const l = all(pid); expect(l.length, pid + ' is on this chart, once').toBe(1); return l[0].id as string }
const off = (pid: string) => job(() => C.removeStudent(his(pid)))
const go = async (y: string) => { await C.switchSyllabus(y); await settle(); expect(C.curSylId()).toBe(y) }
const ev = (i = 0) => C.SYL[i].id as string
async function grade(id: string, g: string, i = 0) { C.setActive(id); C.openPop(ev(i), { clientX: 1, clientY: 1 }); await C.popGrade(g); await settle(); C.closePop(); expect(C.gradeOf(id, ev(i)) || '0').toBe(g) }
const has = (pid: string, i = 0) => C.gradeOf(his(pid), ev(i))
const charts = () => C.orderedSylIds() as string[]
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file
const file = async () => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', students: await C.collectStudents() })))
async function bring(f: any) { (window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); try { return await job(() => C.importClick()) } finally { delete (window as any).__pickOpenForTests } }
const OK = /students & marks restored/i
const course = async (name = 'ZZ COURSE') => { await job(() => C.addCourse(), m => (/name/i.test(m) ? name : true)); await settle(); expect(C.roster).toEqual([]); return C.course as string }
const chips = () => { const d = document.createElement('div'); d.innerHTML = renderToStaticMarkup(createElement(SidePanel as any)); return [...d.querySelectorAll('.chips .chip')].map(x => (x.textContent || '').trim()) }
const drop = () => { const d = document.createElement('div'); d.innerHTML = renderToStaticMarkup(createElement(Header as any)); return [...d.querySelectorAll('option')].map(x => (x.textContent || '').trim()) }
const rows = () => { const t = (wb.snapshot() as any).tracker as Record<string, string>; return Object.fromEntries(Object.entries(t).sort()) }
/* the store's list of a chart, a row put in by hand (a state only a file or old data can bring today) */
const list = async (c: string, y: string) => JSON.parse((await C.storedRecordForTests(`v3:${c}:${y}:roster`)) || '[]')
const putList = async (c: string, y: string, l: any[]) => { await C.storeRecordForTests(`v3:${c}:${y}:roster`, JSON.stringify(l)); await restart() }

const seed = { ...P }
beforeEach(async () => {
  for (const k of [A, B, N, M]) delete P[k]
  man(A, 'Raven'); man(B, 'Merlin'); man(N, 'Newman'); man(M, 'Fourth')
  try { localStorage.clear() } catch { /* none */ }
  wb = new Whiteboard(); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  while (C.dlg) C.dlgClose(null)
  wireTrackerPeople(); await crossed(); await restart()
})
afterEach(() => { setHomeResolver(null); cleanup(); board.remove(); for (const k of Object.keys(P)) if (!(k in seed)) delete P[k]; document.body.innerHTML = '' })

/* ANY ORDER OF PRESSES, judged by the person alone. The book is written from the rules, never from the code: who is on which chart
   with which grade; Remove and a chart's delete take his grades there; an import gives each man the file lists the file's grades
   on that chart and touches nobody else; everyone is shown by the callsign he has in the app. `still`: no callsign ever moves
   (the judge itself is sound if today's code passes it). ZZ_NAMES=0 leaves the name shown unasked: whose grades alone. ZZ_RUNS and ZZ_FROM pick how many and the first seed. */
const env = (globalThis as any).process?.env || {}
const RUNS = Number(env.ZZ_RUNS || 6), FROM = Number(env.ZZ_FROM || 1), LEN = Number(env.ZZ_LEN || 14)
const rng = (s: number) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
type Book = Record<string, Record<string, string>>   /* chart → person → grade of the first event ('' none) */
async function history(seedNo: number, still: boolean) {
  const r = rng(seedNo * 7919), one = <T,>(l: T[]) => l[Math.floor(r() * l.length)]!, log: string[] = [], men = [A, B, N, M]
  await course('HISTORY ' + seedNo); const [x, y] = charts() as [string, string]; await go(x)
  let book: Book = { [x]: {}, [y]: {} }, backup: { f: any; book: Book } | null = null, fresh = 0
  const judge = async (say: string) => {
    log.push(say); const here = C.curSylId()
    for (const k of [here, here === x ? y : x]) {
      if (C.curSylId() !== k) await go(k)
      const want = Object.keys(book[k]!).sort(), got = C.roster.map((e: any) => C.pidOf(e.id) || '?').sort()
      const why = `seed ${seedNo}, chart ${k === x ? 'X' : 'Y'}, after: ${log.join(' ; ')}`
      expect(got, why).toEqual(want)
      for (const p of want) { const id = his(p); expect(String(C.gradeOf(id, ev()) || ''), p + ' grade, ' + why).toBe(book[k]![p]); if (env.ZZ_NAMES !== '0') expect(C.nameOf(id).toUpperCase(), p + ' name, ' + why).toBe(P[p].cs.toUpperCase()) }
    }
    const ids: Record<string, Set<string>> = {}; for (const k of [x, y]) for (const e of await list(C.course, k)) (ids[e.pid] ??= new Set()).add(e.id)
    for (const p in ids) expect(ids[p]!.size, p + ' one enrolment a course, seed ' + seedNo + ': ' + log.join(' ; ')).toBe(1)
    await go(here)
  }
  for (let i = 0; i < LEN; i++) {
    const k = C.curSylId() as string, on = Object.keys(book[k]!), away = men.filter(p => !on.includes(p) && !P[p].archived), d = r()
    if (d < 0.25 && away.length) { const p = one(away); await pick(p); book[k]![p] = ''; await judge(`pick ${p}`) }
    else if (d < 0.42 && on.length) { const p = one(on), g = one(['dco', 'dpco', 'marg'].filter(q => q !== book[k]![p])); await grade(his(p), g); book[k]![p] = g; await judge(`${p} ${g}`) }
    else if (d < 0.52 && on.length) { const p = one(on); await off(p); delete book[k]![p]; await judge(`${p} off`) }
    else if (d < 0.6) { await go(k === x ? y : x); await judge('other chart') }
    else if (d < 0.7) { backup = { f: await file(), book: structuredClone(book) }; await judge('backup') }
    else if (d < 0.82 && backup) { const said = (await bring(backup.f)).join('|'); for (const c of [x, y]) book[c] = { ...book[c], ...backup.book[c] }; if (C.curSylId() !== k) await go(k); expect(said, `seed ${seedNo}: taken, after: ${log.join(' ; ')} ; import`).toMatch(OK); await judge('import') }
    else if (d < 0.86) { await restart(); if (C.course !== undefined && C.curSylId() !== k) await go(k); await judge('restart') }
    else if (!still && d < 0.93) { const l = men.filter(p => !P[p].archived); if (l.length > 1) { const p = one(l), q = one(l.filter(z => z !== p)); await callsign({ [p]: P[q].cs, [q]: P[p].cs }); await judge(`${p} and ${q} exchange callsigns`) } }
    else if (!still) { const p = one(men), old = P[p].cs; if (P[p].archived) continue; if (men.filter(z => !P[z].archived).length > 2) { await archive(p); const q = one(men.filter(z => !P[z].archived)); await callsign({ [q]: old }); await judge(`${p} archived, his callsign to ${q}`) } else { await callsign({ [p]: 'Fresh' + ++fresh }); await judge(`${p} renamed`) } }
  }
}
const seeds = Array.from({ length: RUNS }, (_, i) => FROM + i)
it.each(seeds)('H1 history %i, no callsign moved', async s => { await history(s, true) }, 60_000)
it.each(seeds)('H2 history %i, callsigns moved, men archived', async s => { await history(s, false) }, 60_000)
