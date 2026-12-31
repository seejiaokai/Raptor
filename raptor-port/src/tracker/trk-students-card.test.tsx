// @vitest-environment jsdom
/* THE STUDENTS CARD AND THE GREY NAMES AS DRAWN (his D4901, 31 Dec 26: "build the two per row pucks, rest as drawn"; D4960,
   1 Jan 27 — [TRK-NO-TYPED-STUDENT]; docs/mock/2026-12-31-trk-roster-only/ way A, docs/mock/2027-01-01-trk-grey-name/). A
   student is his number, the app's own puck and the ✕; an archived or deleted man's puck fades and his name is grey wherever
   the Tracker draws it, no word after it, until he is restored. The word stays where grey cannot be drawn: the crew box's open
   list, questions, hovers, Undo. Colours, sizes and rows are a browser's: e2e/trk-students-card.spec.ts. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useSyncExternalStore } from 'react'
import * as core from './app/core.js'
import { setStorageImpl } from './storage.js'
import { wireTrackerPeople } from './peoplewire'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { notify } from '../state/store'
import { puck } from '../ui/html'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import SidePanel from './components/SidePanel.jsx'
import Header from './components/Header.jsx'
import Pop from './components/Pop.jsx'
import App from './App.jsx'

const C: any = core, P: any = PEOPLE
const A = 'zzpa', B = 'zzpb'
let board: HTMLDivElement
const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async () => { await C.whenLoaded(); for (let i = 0; i < 4; i++) await tick() }
const crossed = () => act(async () => { indexCallsigns(); notify(); await settle() })
const $ = (s: string) => document.querySelector(s) as HTMLElement
const $$ = (s: string) => [...document.querySelectorAll(s)] as HTMLElement[]
/* one job, each question answered as it comes */
async function job(go: () => any, ans: (m: string) => any = () => true) {
  const said: string[] = []; let over = false
  const p = (async () => go())().then(() => { over = true })
  for (let i = 0; i < 4000 && !over; i++) { if (C.dlg) { const m = String(C.dlg.msg); said.push(m); C.dlgClose(ans(m)) } await tick() }
  await p; await settle(); return said
}
const pick = (pid: string) => job(() => C.addStudent(), m => (/crew member/i.test(m) ? { pick: pid } : true))
const his = (pid: string) => C.roster.find((r: any) => r.pid === pid).id as string
const putList = async (l: any[]) => {
  await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:roster`, JSON.stringify(l))
  C.resetInitForTests(); await C.rehydrateForTests(); await C.init(); await settle()
}
const live = (Part: any) => {
  const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <Part zoom={1} /> }
  return act(async () => { render(<Live />) })
}
const chip = (id: string) => $(`.c-students .chip [data-rm="${id}"]`).closest('.chip') as HTMLElement
const archive = async (id: string, on = true) => { Object.assign(P[id], { archived: on, archivedBy: on ? 'admin' : undefined }); await crossed() }

const seed = { ...P }
beforeEach(async () => {
  P[A] = { cs: 'Raven', seat: 'FCP', q: 'OCU' }; P[B] = { cs: 'Merlin', seat: 'RCP', q: 'OCU' }
  try { localStorage.clear() } catch { /* none */ }
  setStorageImpl(trackerTarget(new Whiteboard()))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  C.resetInitForTests(); await C.rehydrateForTests(); wireTrackerPeople(); indexCallsigns(); notify(); await C.init(); await settle()
  await job(() => C.addCourse(), m => (/name/i.test(m) ? 'ZZ COURSE' : true)); await settle()
  await pick(A); await pick(B)
})
afterEach(async () => {
  cleanup(); C.closePop(); if (C.barHidden) C.toggleBar(); board.remove()
  for (const k of Object.keys(P)) delete P[k]
  Object.assign(P, seed); indexCallsigns(); notify(); await settle()
})

it('D4901: each student is his number, the app\'s own puck with his CAT, and the ✕; no blue dot, no pencil, no "On the squadron roster"', async () => {
  await live(SidePanel); const c = chip(his(A))
  expect([...c.querySelectorAll('b, .puck, .chipnm, .gonenm, .gonew, button')].map(x => x.className.split(' ')[0] || x.tagName)).toEqual(['B', 'puck', 'x'])
  expect(c.textContent, 'and nothing else in it').toBe('1RavenO')
  expect(c.querySelector('b')!.textContent).toBe('1')
  /* the app's own puck, never a copy: the same mark-up but for what makes it pressable */
  const own = document.createElement('div'); own.innerHTML = puck(A, false, true, false)
  const o = own.firstElementChild!; o.removeAttribute('data-person'); o.removeAttribute('tabindex')
  expect(c.querySelector('.puck')!.outerHTML).toBe(o.outerHTML)
  expect(c.querySelector('.puck .nm')!.textContent, 'the puck draws its own letters').toBe('Raven')
  expect(c.querySelector('.puck .role')!.textContent).toBe('O')
  expect($$('.c-students .linked, .c-students .ren')).toEqual([]); expect(c.getAttribute('title')).toBeNull()
})
it('D4901: pressing a puck does nothing: it carries nothing the app\'s presses, keys or highlights look for', async () => {
  await live(SidePanel); const p = chip(his(A)).querySelector('.puck') as HTMLElement, was = C.active, page = document.body.innerHTML
  for (const x of [p, ...p.querySelectorAll('*')]) for (const at of ['data-person', 'tabindex', 'data-slot', 'data-drag', 'role']) expect(x.hasAttribute(at), at).toBe(false)
  await act(async () => { fireEvent.pointerDown(p); fireEvent.pointerUp(p); fireEvent.click(p); await tick() })
  expect(C.active).toBe(was); expect(document.body.innerHTML).toBe(page)
})
it('D4901: his CAT, his seat, SANS or his callsign changed in the app is on his puck at once', async () => {
  await live(SidePanel); const p = () => chip(his(A)).querySelector('.puck') as HTMLElement
  P[A].q = 'D'; await crossed(); expect(p().querySelector('.role')!.textContent).toBe('D')
  P[A].seat = 'RCP'; await crossed(); expect(p().classList.contains('r')).toBe(true)
  P[A].san = true; await crossed(); expect(p().classList.contains('san')).toBe(true)
  P[A].cs = 'Osprey'; await crossed(); expect(p().querySelector('.nm')!.textContent).toBe('Osprey')
})
it('D4900: a person the app does not hold, and a demo student linked to nobody, show the plain name', async () => {
  await putList([{ id: his(A), name: 'RAVEN', pid: A }, { id: 'sfar', name: 'FARMAN', pid: 'nobodyhere' }, { id: 'sdemo', name: 'STUDENT 1' }])
  await live(SidePanel)
  for (const [id, name] of [['sfar', 'FARMAN'], ['sdemo', 'STUDENT 1']]) {
    expect(chip(id!).querySelector('.puck')).toBeNull(); expect(chip(id!).querySelector('.chipnm')!.textContent).toBe(name)
    expect(chip(id!).classList.contains('gone')).toBe(false)
  }
})
/* what the ball draws of a name: its letters, and whether they are grey */
const onBall = () => $$('.keyball text').map(x => [x.textContent, (x.getAttribute('style') || '').includes('var(--muted)')])
it('D4960: an archived student is grey on the card, the ball, every heading and in the closed crew box, no word anywhere drawn, and himself again once he is restored', async () => {
  await act(async () => { C.setActive(his(A)) }); await live(SidePanel); await live(Header)
  const heads = () => $$('.card h3 .who'), plain = onBall()
  expect($$('.gonenm, .gonew, .crewnow, .chip.gone')).toEqual([]); expect(plain.some(x => x[1])).toBe(false)
  await archive(A)
  expect(chip(his(A)).classList.contains('gone')).toBe(true); expect(chip(his(B)).classList.contains('gone')).toBe(false)
  expect(chip(his(A)).textContent, 'number, puck, CAT, and no word').toBe('1RavenO'); expect(chip(his(A)).querySelector('.puck'), 'still his puck').toBeTruthy()
  expect(heads().length).toBeGreaterThan(3)
  for (const h of heads()) { expect(h.textContent!.trim()).toBe('— RAVEN'); expect(h.querySelector('.gonenm')!.textContent).toBe('RAVEN') }
  expect(onBall(), 'picked, he keeps his blue, and there is no word').toEqual(plain)
  expect($$('#activeSel option').map(x => x.textContent), 'the open list cannot be counted on to show grey').toEqual(['RAVEN · archived', 'MERLIN'])
  expect($('.crewnow').textContent).toBe('RAVEN'); expect($('.crewnow').getAttribute('aria-hidden')).toBe('true')
  await act(async () => { C.setActive(his(B)) })
  expect(onBall().filter(x => x[1]), 'not picked: grey, he alone').toEqual([['RAVEN', true]]); expect(onBall().map(x => x[0])).toEqual(plain.map(x => x[0]))
  expect($('.crewnow')).toBeNull(); expect($$('.card h3 .gonenm')).toEqual([])
  await act(async () => { C.setActive(his(A)) }); await archive(A, false)
  expect($$('.gonenm, .gonew, .crewnow, .chip.gone')).toEqual([]); expect(onBall()).toEqual(plain)
  for (const h of heads()) expect(h.textContent!.trim()).toBe('— RAVEN')
  expect($$('#activeSel option').map(x => x.textContent)).toEqual(['RAVEN', 'MERLIN'])
})
it('D4960: a deleted student who had finished looks the same; a new man of his callsign is not grey', async () => {
  const a = his(A), b = his(B)
  Object.assign(P[A], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); P[B].cs = 'Raven'; await crossed()
  await putList([{ id: a, name: 'RAVEN', pid: A, goneKept: true }, { id: b, name: 'MERLIN', pid: B }])
  await act(async () => { C.setActive(a) }); await live(SidePanel); await live(Header)
  expect([a, b].map(x => [chip(x).classList.contains('gone'), chip(x).textContent])).toEqual([[true, '1RavenO'], [false, '2RavenO']])
  expect($('.crewnow').textContent).toBe('RAVEN'); expect($$('#activeSel option').map(x => x.textContent), 'told apart by the word there').toEqual(['RAVEN · deleted', 'RAVEN'])
  await act(async () => { C.setActive(b) }); expect($('.crewnow'), 'nothing over the box of a man of today').toBeNull()
  expect(onBall().filter(x => x[0] === 'RAVEN').map(x => x[1])).toEqual([true, false])
})
it('D4960: the ball, 6 to 12 students, two gone side by side, one deleted, a 14-letter name at its foot: each gone name grey, the picked one blue, no word, every other name where it was', async () => {
  const ids = Array.from({ length: 12 }, (_, k) => 'zzq' + k)
  ids.forEach((id, k) => { P[id] = { cs: k === 5 ? 'Fourteenletter' : 'Man' + k, seat: 'FCP', q: 'OCU' } }); await crossed()
  /* the course's name, in the middle, is drawn first */
  const read = (on: number) => { C.setActive('s' + on); const d = document.createElement('div'); d.innerHTML = C.renderKeyBall(); return [...d.querySelectorAll('text')].slice(1).map(x => ({ t: x.textContent, x: x.getAttribute('x'), y: +x.getAttribute('y')!, grey: (x.getAttribute('style') || '').includes('var(--muted)'), size: x.getAttribute('font-size'), fill: x.getAttribute('fill') })) }
  const all = Array.from({ length: 12 }, (_, k) => k)
  await putList(ids.map((id, k) => ({ id: 's' + k, name: 'X', pid: id, goneKept: true })))
  expect(C.roster).toHaveLength(12)
  for (const n of [12, 11, 10, 9, 8, 7, 6]) { C.roster.length = n; const clean = all.slice(0, n).map(read); for (const gone of [[0, 1], [4, 5], [n - 1, 0], [2]]) { gone.forEach((g, k) => Object.assign(P[ids[g]!], { archived: true, deleted: k === 1 })); await crossed(); for (const on of [3, gone[0]!]) {
    const was = clean[on]!; expect(was).toHaveLength(n)
    const now = read(on), at = `${n} students, ${gone} gone, ${on} picked`
    expect(now.map(x => x.t), at).toEqual(was.map(x => x.t)); expect(now.map((x, k) => (x.grey ? k : -1)).filter(k => k >= 0), at).toEqual(gone.filter(g => g !== on).sort((p, q) => p - q))
    now.forEach((x, k) => { const w = was[k]!; expect([x.x, x.size, x.fill], at).toEqual([w.x, w.size, w.fill]); if (!gone.includes(k)) expect(x.y, at).toBe(w.y); else expect(x.y - w.y, at + ': raised only at the ring\'s top').toBe(w.y < 40 ? -13 : 0) })
  } for (const g of gone) Object.assign(P[ids[g]!], { archived: false, deleted: false }); await crossed() } }
})
it('D4960: the marking window, the collapsed bar and an event\'s bubble grey his name; questions, Undo and hovers, which cannot, say the word', async () => {
  const a = his(A); await act(async () => { C.setActive(a) }); await archive(A); const id = C.SYL[0].id
  await act(async () => { C.openPop(id, { clientX: 1, clientY: 1 }) }); await live(Pop)
  expect($('#popTitle').textContent).toBe(`${id}  ·  RAVEN`); expect($('#popTitle .gonenm').textContent).toBe('RAVEN')
  expect($('#pop').getAttribute('aria-label')).toBe(`${id} · RAVEN · archived`)
  await act(async () => { await C.popGrade('dco'); await settle(); C.closePop() })
  expect(C.undoWhat()).toMatch(/ for RAVEN · archived$/); const rec = document.createElement('div'); rec.innerHTML = C.markHtml(a, id)
  expect(rec.querySelector('.gonenm')!.textContent).toBe('RAVEN'); expect(rec.textContent).toContain('RAVEN:'); expect(rec.textContent).not.toContain('archived')
  expect((await job(() => C.removeStudent(a), () => false))[0]).toMatch(/^Remove RAVEN · archived from /)
  cleanup(); await act(async () => { C.toggleBar(); render(<App />); await settle() })
  expect($('.barpeek-who').textContent).toBe('RAVEN'); expect($('.barpeek-who .gonenm')).toBeTruthy()
})
it('beside Z23: a change in the app that shows on no puck and in no name still draws nothing', async () => {
  let n = 0; const end = C.subscribe(() => { n++ })
  P[A].remarks = 'x'; await crossed(); end(); expect(n).toBe(0)
})
