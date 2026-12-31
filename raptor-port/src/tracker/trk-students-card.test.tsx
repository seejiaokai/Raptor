// @vitest-environment jsdom
/* THE STUDENTS CARD AND THE GREY WORDS AS DRAWN (his D4901, 31 Dec 26: "build the two per row pucks, rest as drawn"; D4610 and
   D4611, 26 Dec 26 — [TRK-NO-TYPED-STUDENT]; docs/mock/2026-12-31-trk-roster-only/ way A, docs/mock/2026-12-26-five-drawings/
   3a to 3c). A student is his number, the app's own puck and the ✕; an archived or deleted man's name is followed by the grey
   word wherever the Tracker names him, until he is restored. Sizes and rows are a browser's: e2e/trk-students-card.spec.ts. */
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
  expect([...c.querySelectorAll('b, .puck, .chipnm, .gonew, button')].map(x => x.className.split(' ')[0] || x.tagName)).toEqual(['B', 'puck', 'x'])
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
    expect(chip(id!).querySelector('.gonew')).toBeNull()
  }
})
it('D4610: a grey "archived" follows an archived student on the card, the ball, every heading and the crew box, and is gone once he is restored', async () => {
  await act(async () => { C.setActive(his(A)) }); await live(SidePanel); await live(Header)
  const heads = () => $$('.card h3 .who').map(x => x.textContent), ball = () => $$('.keyball text').map(x => x.textContent)
  expect($$('.gonew')).toEqual([]); expect(ball()).not.toContain('archived')
  await archive(A)
  expect(chip(his(A)).classList.contains('gone')).toBe(true); expect(chip(his(A)).querySelector('.gonew')!.textContent).toBe('archived')
  expect(chip(his(A)).querySelector('.puck'), 'still his puck').toBeTruthy(); expect(chip(his(B)).querySelector('.gonew')).toBeNull()
  expect(heads().length).toBeGreaterThan(3)
  for (const h of heads()) expect(h!.trim()).toBe('— RAVEN · archived')
  expect(ball()).toContain('RAVEN'); expect(ball().filter(x => x === 'archived').length, 'the word under his name alone').toBe(1)
  expect($$('#activeSel option').map(x => x.textContent)).toEqual(['RAVEN · archived', 'MERLIN'])
  expect($('.crewnow').textContent, 'closed, the word is short').toBe('RAVEN · arch'); expect($('.crewnow').getAttribute('aria-hidden')).toBe('true')
  await archive(A, false)
  expect($$('.gonew, .crewnow, .chip.gone')).toEqual([]); expect(ball()).not.toContain('archived')
  for (const h of heads()) expect(h!.trim()).toBe('— RAVEN')
  expect($$('#activeSel option').map(x => x.textContent)).toEqual(['RAVEN', 'MERLIN'])
})
it('D4611: "deleted" follows a deleted student who had finished, "del" in the closed crew box; a new man of his callsign wears no word', async () => {
  const a = his(A), b = his(B)
  Object.assign(P[A], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); P[B].cs = 'Raven'; await crossed()
  await putList([{ id: a, name: 'RAVEN', pid: A, goneKept: true }, { id: b, name: 'MERLIN', pid: B }])
  await act(async () => { C.setActive(a) }); await live(SidePanel); await live(Header)
  expect(chip(a).querySelector('.gonew')!.textContent).toBe('deleted'); expect(chip(b).querySelector('.gonew')).toBeNull()
  expect($('.crewnow').textContent).toBe('RAVEN · del'); expect($$('#activeSel option').map(x => x.textContent)).toEqual(['RAVEN · deleted', 'RAVEN'])
  await act(async () => { C.setActive(b) }); expect($('.crewnow'), 'nothing over the box of a man of today').toBeNull()
})
it('D4610: the marking window and the collapsed bar name him with the word; questions, Undo and hovers say it in full', async () => {
  const a = his(A); await act(async () => { C.setActive(a) }); await archive(A); const id = C.SYL[0].id
  await act(async () => { C.openPop(id, { clientX: 1, clientY: 1 }) }); await live(Pop)
  expect($('#popTitle').textContent).toBe(`${id}  ·  RAVEN · archived`); expect($('#popTitle .gonew').textContent).toBe(' · archived')
  expect($('#pop').getAttribute('aria-label')).toBe(`${id} · RAVEN · archived`)
  await act(async () => { await C.popGrade('dco'); await settle(); C.closePop() })
  expect(C.undoWhat()).toMatch(/ for RAVEN · archived$/); const rec = document.createElement('div'); rec.innerHTML = C.markHtml(a, id); expect(rec.textContent).toContain('RAVEN · archived:')
  expect((await job(() => C.removeStudent(a), () => false))[0]).toMatch(/^Remove RAVEN · archived from /)
  cleanup(); await act(async () => { C.toggleBar(); render(<App />); await settle() })
  expect($('.barpeek-who').textContent).toBe('RAVEN · archived'); expect($('.barpeek-who .gonew')).toBeTruthy()
})
it('beside Z23: a change in the app that shows on no puck and in no name still draws nothing', async () => {
  let n = 0; const end = C.subscribe(() => { n++ })
  P[A].remarks = 'x'; await crossed(); end(); expect(n).toBe(0)
})
